import uuid
from datetime import date, datetime, timedelta, timezone

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.auth import get_current_user_id
from app.db.helpers import first_row
from app.db.supabase_client import get_supabase_admin, get_supabase_for_user
from app.schemas import (
    AnalyticsSummary,
    DayCalories,
    DayNutrition,
    MealCalorieEstimate,
    MealCreate,
    MealDescriptionEstimateRequest,
    MealResponse,
    MealTypeBreakdown,
    MealUpdate,
    TodayNutritionSummary,
    WeeklySummary,
)
from app.services.meal_estimate import estimate_meal_from_description_async
from app.services.vision import estimate_meal_from_image_async

router = APIRouter(prefix="/meals", tags=["meals"])
security = HTTPBearer()

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/jpg"}
EXT_TO_CONTENT_TYPE = {
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "png": "image/png",
    "webp": "image/webp",
}
MAX_IMAGE_BYTES = 5 * 1024 * 1024
STORAGE_BUCKET = "food-images"

MEAL_TYPE_LABELS: dict[str, str] = {
    "breakfast": "Breakfast",
    "lunch": "Lunch",
    "dinner": "Dinner",
    "snack": "Snack",
    "other": "Other",
}


def _meal_type_from_name(name: str) -> str:
    for key, label in MEAL_TYPE_LABELS.items():
        if key != "other" and label in name:
            return key
    return "other"


def _resolve_content_type(content_type: str | None, filename: str | None) -> str:
    ct = (content_type or "").strip()
    if ct == "image/jpg":
        ct = "image/jpeg"
    if ct in ALLOWED_IMAGE_TYPES:
        return ct
    if filename and "." in filename:
        ext = filename.rsplit(".", 1)[-1].lower()
        if ext in EXT_TO_CONTENT_TYPE:
            return EXT_TO_CONTENT_TYPE[ext]
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Image must be JPEG, PNG, or WebP",
    )


@router.get("", response_model=list[MealResponse])
async def list_meals(
    day: date | None = None,
    user_id: str = Depends(get_current_user_id),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    db = get_supabase_for_user(credentials.credentials)
    query = db.table("meals").select("*").eq("user_id", user_id).order("logged_at", desc=True)

    if day:
        start = datetime.combine(day, datetime.min.time(), tzinfo=timezone.utc)
        end = datetime.combine(day, datetime.max.time(), tzinfo=timezone.utc)
        query = query.gte("logged_at", start.isoformat()).lte("logged_at", end.isoformat())

    result = query.execute()
    return result.data


@router.get("/summary/today", response_model=TodayNutritionSummary)
async def today_summary(
    user_id: str = Depends(get_current_user_id),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    db = get_supabase_for_user(credentials.credentials)
    today = date.today()

    profile = db.table("profiles").select("daily_calorie_goal").eq("id", user_id).single().execute()
    goal = profile.data["daily_calorie_goal"]

    start = datetime.combine(today, datetime.min.time(), tzinfo=timezone.utc)
    end = datetime.combine(today, datetime.max.time(), tzinfo=timezone.utc)
    meals = (
        db.table("meals")
        .select("calories, protein_g, carbs_g, fat_g")
        .eq("user_id", user_id)
        .gte("logged_at", start.isoformat())
        .lte("logged_at", end.isoformat())
        .execute()
    )

    total = sum(m["calories"] for m in meals.data)
    protein = sum(float(m["protein_g"] or 0) for m in meals.data)
    carbs = sum(float(m["carbs_g"] or 0) for m in meals.data)
    fat = sum(float(m["fat_g"] or 0) for m in meals.data)

    return TodayNutritionSummary(
        date=today,
        total_calories=total,
        daily_goal=goal,
        remaining_calories=max(0, goal - total),
        meal_count=len(meals.data),
        protein_g=round(protein, 1),
        carbs_g=round(carbs, 1),
        fat_g=round(fat, 1),
    )


@router.get("/summary/today/nutrition", response_model=TodayNutritionSummary, include_in_schema=False)
async def today_nutrition_summary(
    user_id: str = Depends(get_current_user_id),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    return await today_summary(user_id=user_id, credentials=credentials)


@router.get("/summary/week", response_model=WeeklySummary)
async def week_summary(
    user_id: str = Depends(get_current_user_id),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    db = get_supabase_for_user(credentials.credentials)
    today = date.today()
    week_start = today - timedelta(days=6)

    profile = db.table("profiles").select("daily_calorie_goal").eq("id", user_id).single().execute()
    goal = profile.data["daily_calorie_goal"]

    start = datetime.combine(week_start, datetime.min.time(), tzinfo=timezone.utc)
    end = datetime.combine(today, datetime.max.time(), tzinfo=timezone.utc)
    meals = (
        db.table("meals")
        .select("calories, logged_at")
        .eq("user_id", user_id)
        .gte("logged_at", start.isoformat())
        .lte("logged_at", end.isoformat())
        .execute()
    )

    by_day: dict[date, list[int]] = {}
    for m in meals.data:
        logged = datetime.fromisoformat(m["logged_at"].replace("Z", "+00:00"))
        day = logged.date()
        by_day.setdefault(day, []).append(m["calories"])

    days: list[DayCalories] = []
    for offset in range(6, -1, -1):
        d = today - timedelta(days=offset)
        cals = by_day.get(d, [])
        total = sum(cals)
        days.append(DayCalories(date=d, total_calories=total, meal_count=len(cals)))

    streak_days = 0
    for offset in range(0, 7):
        d = today - timedelta(days=offset)
        if sum(by_day.get(d, [])) > 0:
            streak_days += 1
        else:
            break

    totals = [d.total_calories for d in days]
    active_days = [t for t in totals if t > 0]
    avg = round(sum(active_days) / len(active_days)) if active_days else 0

    return WeeklySummary(
        days=days,
        average_calories=avg,
        streak_days=streak_days,
        total_meals=len(meals.data),
        goal=goal,
    )


def _build_analytics_summary(
    db,
    user_id: str,
    days: int,
) -> AnalyticsSummary:
    today = date.today()
    period_start = today - timedelta(days=days - 1)

    profile = db.table("profiles").select("daily_calorie_goal").eq("id", user_id).single().execute()
    goal = profile.data["daily_calorie_goal"]

    start = datetime.combine(period_start, datetime.min.time(), tzinfo=timezone.utc)
    end = datetime.combine(today, datetime.max.time(), tzinfo=timezone.utc)
    meals = (
        db.table("meals")
        .select("name, calories, protein_g, carbs_g, fat_g, logged_at")
        .eq("user_id", user_id)
        .gte("logged_at", start.isoformat())
        .lte("logged_at", end.isoformat())
        .execute()
    )

    by_day: dict[date, list[dict]] = {}
    type_stats: dict[str, dict[str, int]] = {
        k: {"meal_count": 0, "total_calories": 0} for k in MEAL_TYPE_LABELS
    }

    for m in meals.data:
        logged = datetime.fromisoformat(m["logged_at"].replace("Z", "+00:00"))
        day = logged.date()
        by_day.setdefault(day, []).append(m)
        mtype = _meal_type_from_name(m["name"])
        type_stats[mtype]["meal_count"] += 1
        type_stats[mtype]["total_calories"] += m["calories"]

    day_rows: list[DayNutrition] = []
    days_logged = 0
    days_on_goal = 0
    days_over_goal = 0
    total_protein = 0.0
    total_carbs = 0.0
    total_fat = 0.0

    for offset in range(days - 1, -1, -1):
        d = today - timedelta(days=offset)
        day_meals = by_day.get(d, [])
        cal = sum(x["calories"] for x in day_meals)
        protein = sum(float(x["protein_g"] or 0) for x in day_meals)
        carbs = sum(float(x["carbs_g"] or 0) for x in day_meals)
        fat = sum(float(x["fat_g"] or 0) for x in day_meals)
        day_rows.append(
            DayNutrition(
                date=d,
                total_calories=cal,
                protein_g=round(protein, 1),
                carbs_g=round(carbs, 1),
                fat_g=round(fat, 1),
                meal_count=len(day_meals),
            )
        )
        if cal > 0:
            days_logged += 1
            if cal <= goal:
                days_on_goal += 1
            elif cal > goal:
                days_over_goal += 1
        total_protein += protein
        total_carbs += carbs
        total_fat += fat

    active_cals = [d.total_calories for d in day_rows if d.total_calories > 0]
    avg = round(sum(active_cals) / len(active_cals)) if active_cals else 0

    meal_types = [
        MealTypeBreakdown(
            type=key,
            label=MEAL_TYPE_LABELS[key],
            meal_count=type_stats[key]["meal_count"],
            total_calories=type_stats[key]["total_calories"],
        )
        for key in ("breakfast", "lunch", "dinner", "snack", "other")
        if type_stats[key]["meal_count"] > 0
    ]

    return AnalyticsSummary(
        period_days=days,
        days=day_rows,
        goal=goal,
        average_calories=avg,
        total_meals=len(meals.data),
        days_logged=days_logged,
        days_on_goal=days_on_goal,
        days_over_goal=days_over_goal,
        total_protein_g=round(total_protein, 1),
        total_carbs_g=round(total_carbs, 1),
        total_fat_g=round(total_fat, 1),
        meal_types=meal_types,
    )


@router.get("/summary/analytics", response_model=AnalyticsSummary)
async def analytics_summary(
    days: int = Query(30, ge=7, le=90),
    user_id: str = Depends(get_current_user_id),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    db = get_supabase_for_user(credentials.credentials)
    return _build_analytics_summary(db, user_id, days)


@router.get("/analytics", response_model=AnalyticsSummary, include_in_schema=False)
async def analytics_summary_legacy(
    days: int = Query(30, ge=7, le=90),
    user_id: str = Depends(get_current_user_id),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    db = get_supabase_for_user(credentials.credentials)
    return _build_analytics_summary(db, user_id, days)


@router.post("", response_model=MealResponse, status_code=status.HTTP_201_CREATED)
async def create_meal(
    body: MealCreate,
    user_id: str = Depends(get_current_user_id),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    db = get_supabase_for_user(credentials.credentials)
    logged_at = body.logged_at or datetime.now(timezone.utc)

    row = {
        "user_id": user_id,
        "name": body.name,
        "calories": body.calories,
        "protein_g": body.protein_g,
        "carbs_g": body.carbs_g,
        "fat_g": body.fat_g,
        "notes": body.notes,
        "logged_at": logged_at.isoformat(),
    }

    result = db.table("meals").insert(row).select("*").execute()
    return first_row(result, detail="Failed to save meal")


@router.post("/estimate-calories", response_model=MealCalorieEstimate)
async def estimate_calories(
    image: UploadFile = File(...),
    _user_id: str = Depends(get_current_user_id),
):
    content_type = _resolve_content_type(image.content_type, image.filename)
    data = await image.read()
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image must be under 5 MB",
        )
    return await estimate_meal_from_image_async(data, content_type)


@router.post("/estimate-from-description", response_model=MealCalorieEstimate)
async def estimate_from_description(
    body: MealDescriptionEstimateRequest,
    _user_id: str = Depends(get_current_user_id),
):
    return await estimate_meal_from_description_async(body.description)


@router.post("/with-photo", response_model=MealResponse, status_code=status.HTTP_201_CREATED)
async def create_meal_with_photo(
    name: str = Form(...),
    calories: int = Form(...),
    protein_g: float | None = Form(None),
    carbs_g: float | None = Form(None),
    fat_g: float | None = Form(None),
    notes: str | None = Form(None),
    image: UploadFile = File(...),
    user_id: str = Depends(get_current_user_id),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    content_type = _resolve_content_type(image.content_type, image.filename)

    data = await image.read()
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image must be under 5 MB",
        )

    ext = image.filename.rsplit(".", 1)[-1].lower() if image.filename and "." in image.filename else "jpg"
    path = f"{user_id}/{uuid.uuid4()}.{ext}"

    admin = get_supabase_admin()
    try:
        admin.storage.from_(STORAGE_BUCKET).upload(
            path,
            data,
            file_options={"content-type": content_type},
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Image upload failed: {exc}",
        ) from exc
    public_url = admin.storage.from_(STORAGE_BUCKET).get_public_url(path)

    db = get_supabase_for_user(credentials.credentials)
    row = {
        "user_id": user_id,
        "name": name,
        "calories": calories,
        "protein_g": protein_g,
        "carbs_g": carbs_g,
        "fat_g": fat_g,
        "notes": notes,
        "image_url": public_url,
        "logged_at": datetime.now(timezone.utc).isoformat(),
    }

    try:
        result = db.table("meals").insert(row).select("*").execute()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save meal: {exc}",
        ) from exc
    return first_row(result, detail="Failed to save meal")


@router.patch("/{meal_id}", response_model=MealResponse)
async def update_meal(
    meal_id: str,
    body: MealUpdate,
    user_id: str = Depends(get_current_user_id),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    db = get_supabase_for_user(credentials.credentials)
    updates = body.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields to update")

    result = (
        db.table("meals")
        .update(updates)
        .eq("id", meal_id)
        .eq("user_id", user_id)
        .select("*")
        .execute()
    )
    return first_row(result, detail="Meal not found")


@router.delete("/{meal_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_meal(
    meal_id: str,
    user_id: str = Depends(get_current_user_id),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    db = get_supabase_for_user(credentials.credentials)
    db.table("meals").delete().eq("id", meal_id).eq("user_id", user_id).execute()

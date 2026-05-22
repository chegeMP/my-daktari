from datetime import date, datetime, timezone

from fastapi import APIRouter, Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.auth import get_current_user_id
from app.db.supabase_client import get_supabase_for_user
from app.schemas import MealRecommendation
from app.services.recommendations import suggest_meals

router = APIRouter(prefix="/recommendations", tags=["recommendations"])
security = HTTPBearer()


@router.get("/meals", response_model=list[MealRecommendation])
async def get_meal_recommendations(
    user_id: str = Depends(get_current_user_id),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    db = get_supabase_for_user(credentials.credentials)
    today = date.today()

    profile = (
        db.table("profiles")
        .select("daily_calorie_goal, dietary_preferences")
        .eq("id", user_id)
        .single()
        .execute()
    )
    goal = profile.data["daily_calorie_goal"]
    prefs = profile.data.get("dietary_preferences") or []

    start = datetime.combine(today, datetime.min.time(), tzinfo=timezone.utc)
    end = datetime.combine(today, datetime.max.time(), tzinfo=timezone.utc)
    meals = (
        db.table("meals")
        .select("calories")
        .eq("user_id", user_id)
        .gte("logged_at", start.isoformat())
        .lte("logged_at", end.isoformat())
        .execute()
    )

    total = sum(m["calories"] for m in meals.data)
    remaining = max(0, goal - total)
    ideas = suggest_meals(remaining, prefs)
    return ideas

import json
import re

from fastapi import HTTPException, status
from openai import AsyncOpenAI

from app.config import get_settings

GROQ_BASE_URL = "https://api.groq.com/openai/v1"
GROQ_TEXT_MODEL = "llama-3.1-8b-instant"
GROQ_TIMEOUT_SEC = 20

FOOD_TEXT_PROMPT = (
    "The user described a meal they ate. Reply with JSON only: "
    '{"name":"short title","calories":0,"protein_g":0,"carbs_g":0,"fat_g":0,'
    '"confidence":"low|medium|high","notes":"optional portion context"}. '
    "calories=integer kcal; macros=numbers; be conservative; Kenyan/home-cooked portions are common."
)


def _parse_meal_estimate_json(raw: str) -> dict:
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        if not match:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Could not parse AI response",
            ) from exc
        data = json.loads(match.group())

    calories = int(data.get("calories", 0))
    if calories < 0 or calories > 10000:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI returned invalid calorie estimate",
        )

    def _optional_g(key: str) -> float | None:
        val_raw = data.get(key)
        if val_raw is None:
            return None
        try:
            val = float(val_raw)
            return val if val >= 0 else None
        except (TypeError, ValueError):
            return None

    notes = data.get("notes")
    notes_str = str(notes).strip()[:500] if notes else None

    return {
        "name": str(data.get("name", "Meal")).strip()[:200] or "Meal",
        "calories": calories,
        "protein_g": _optional_g("protein_g"),
        "carbs_g": _optional_g("carbs_g"),
        "fat_g": _optional_g("fat_g"),
        "notes": notes_str,
        "confidence": str(data.get("confidence", "medium")).lower(),
    }


async def estimate_meal_from_description_async(description: str) -> dict:
    settings = get_settings()
    if not settings.groq_api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Calorie estimation is not configured. Add GROQ_API_KEY to .env",
        )

    client = AsyncOpenAI(
        api_key=settings.groq_api_key,
        base_url=GROQ_BASE_URL,
        timeout=GROQ_TIMEOUT_SEC,
    )
    model = GROQ_TEXT_MODEL

    try:
        response = await client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": FOOD_TEXT_PROMPT},
                {"role": "user", "content": description.strip()[:2000]},
            ],
            response_format={"type": "json_object"},
            max_tokens=160,
            temperature=0.2,
        )
    except Exception as exc:
        msg = str(exc).lower()
        if "timeout" in msg or "timed out" in msg:
            raise HTTPException(
                status_code=status.HTTP_504_GATEWAY_TIMEOUT,
                detail="Analysis timed out — try again or enter calories manually.",
            ) from exc
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Estimation error: {exc}",
        ) from exc

    raw = response.choices[0].message.content or "{}"
    return _parse_meal_estimate_json(raw)

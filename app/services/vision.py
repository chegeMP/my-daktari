import base64
import json
import re

from fastapi import HTTPException, status
from openai import AsyncOpenAI

from app.config import get_settings
from app.services.image_utils import prepare_image_for_vision

GROQ_BASE_URL = "https://api.groq.com/openai/v1"
GROQ_VISION_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct"
GROQ_TIMEOUT_SEC = 20
GROQ_MAX_IMAGE_BYTES = 2 * 1024 * 1024

FOOD_VISION_PROMPT = (
    'Food photo. JSON only: {"name":"short title","calories":0,'
    '"protein_g":0,"carbs_g":0,"fat_g":0,"confidence":"low|medium|high"}. '
    "calories=integer kcal; protein_g/carbs_g/fat_g=numbers (estimate from visible food); be conservative."
)


async def estimate_meal_from_image_async(image_bytes: bytes, content_type: str) -> dict:
    settings = get_settings()
    if not settings.groq_api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Calorie estimation is not configured. Add GROQ_API_KEY to .env",
        )

    image_bytes, content_type = prepare_image_for_vision(image_bytes, content_type)

    if len(image_bytes) > GROQ_MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image too large after compression. Try a smaller photo.",
        )

    client = AsyncOpenAI(
        api_key=settings.groq_api_key,
        base_url=GROQ_BASE_URL,
        timeout=GROQ_TIMEOUT_SEC,
    )
    model = settings.groq_vision_model or GROQ_VISION_MODEL
    b64 = base64.standard_b64encode(image_bytes).decode("ascii")

    try:
        response = await client.chat.completions.create(
            model=model,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": FOOD_VISION_PROMPT},
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:{content_type};base64,{b64}",
                                "detail": "low",
                            },
                        },
                    ],
                }
            ],
            response_format={"type": "json_object"},
            max_tokens=140,
            temperature=0.1,
        )
    except Exception as exc:
        msg = str(exc).lower()
        if "timeout" in msg or "timed out" in msg:
            raise HTTPException(
                status_code=status.HTTP_504_GATEWAY_TIMEOUT,
                detail="Analysis timed out — try a smaller photo or enter calories manually.",
            ) from exc
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Groq vision error: {exc}",
        ) from exc

    raw = response.choices[0].message.content or "{}"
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
        raw = data.get(key)
        if raw is None:
            return None
        try:
            val = float(raw)
            return val if val >= 0 else None
        except (TypeError, ValueError):
            return None

    return {
        "name": str(data.get("name", "Meal")).strip()[:200] or "Meal",
        "calories": calories,
        "protein_g": _optional_g("protein_g"),
        "carbs_g": _optional_g("carbs_g"),
        "fat_g": _optional_g("fat_g"),
        "notes": None,
        "confidence": str(data.get("confidence", "medium")).lower(),
    }

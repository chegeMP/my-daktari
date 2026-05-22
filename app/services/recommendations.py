"""Rule-based meal suggestions from remaining daily calories and preferences."""

MEAL_IDEAS: list[dict] = [
    {
        "title": "Grilled chicken salad",
        "description": "Lean protein with mixed greens, light dressing.",
        "estimated_calories": 350,
        "tags": ["high-protein", "low-carb"],
    },
    {
        "title": "Ugali with sukuma wiki",
        "description": "Classic Kenyan plate; watch portion for calorie control.",
        "estimated_calories": 400,
        "tags": ["local", "balanced"],
    },
    {
        "title": "Oatmeal with banana",
        "description": "Filling breakfast with fiber; easy to prep.",
        "estimated_calories": 300,
        "tags": ["breakfast", "vegetarian"],
    },
    {
        "title": "Beans and brown rice",
        "description": "Plant-based protein and steady energy.",
        "estimated_calories": 450,
        "tags": ["vegetarian", "budget"],
    },
    {
        "title": "Fish with steamed vegetables",
        "description": "Light dinner, omega-3s, low oil.",
        "estimated_calories": 380,
        "tags": ["dinner", "high-protein"],
    },
    {
        "title": "Greek yogurt and fruit",
        "description": "Quick snack under 200 kcal if portion is modest.",
        "estimated_calories": 180,
        "tags": ["snack", "high-protein"],
    },
    {
        "title": "Chapati with lentil stew (small portion)",
        "description": "Comfort meal; smaller chapati keeps calories in check.",
        "estimated_calories": 420,
        "tags": ["local", "vegetarian"],
    },
    {
        "title": "Egg white omelette with spinach",
        "description": "Low-calorie, high-protein start to the day.",
        "estimated_calories": 220,
        "tags": ["breakfast", "low-carb"],
    },
]


def suggest_meals(
    remaining_calories: int,
    dietary_preferences: list[str] | None = None,
    limit: int = 5,
) -> list[dict]:
    prefs = {p.lower() for p in (dietary_preferences or [])}
    candidates = []

    for idea in MEAL_IDEAS:
        if idea["estimated_calories"] > remaining_calories:
            continue
        if prefs and not prefs.intersection({t.lower() for t in idea["tags"]}):
            continue
        candidates.append(idea)

    if not candidates:
        for idea in sorted(MEAL_IDEAS, key=lambda x: x["estimated_calories"]):
            if idea["estimated_calories"] <= remaining_calories:
                candidates.append(idea)

    candidates.sort(key=lambda x: x["estimated_calories"], reverse=True)
    return candidates[:limit]

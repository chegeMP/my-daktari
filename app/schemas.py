from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, Field


class ProfileUpdate(BaseModel):
    display_name: str | None = None
    daily_calorie_goal: int | None = Field(None, ge=500, le=10000)
    dietary_preferences: list[str] | None = None


class ProfileResponse(BaseModel):
    id: UUID
    display_name: str | None
    daily_calorie_goal: int
    dietary_preferences: list[str]


class MealCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    calories: int = Field(..., ge=0, le=10000)
    protein_g: float | None = Field(None, ge=0)
    carbs_g: float | None = Field(None, ge=0)
    fat_g: float | None = Field(None, ge=0)
    notes: str | None = Field(None, max_length=1000)
    logged_at: datetime | None = None


class MealResponse(BaseModel):
    id: UUID
    name: str
    calories: int
    protein_g: float | None
    carbs_g: float | None
    fat_g: float | None
    notes: str | None
    image_url: str | None
    logged_at: datetime
    created_at: datetime


class DailySummary(BaseModel):
    date: date
    total_calories: int
    daily_goal: int
    remaining_calories: int
    meal_count: int


class TodayNutritionSummary(DailySummary):
    protein_g: float = 0
    carbs_g: float = 0
    fat_g: float = 0


class DayCalories(BaseModel):
    date: date
    total_calories: int
    meal_count: int


class WeeklySummary(BaseModel):
    days: list[DayCalories]
    average_calories: int
    streak_days: int
    total_meals: int
    goal: int


class DayNutrition(BaseModel):
    date: date
    total_calories: int
    protein_g: float
    carbs_g: float
    fat_g: float
    meal_count: int


class MealTypeBreakdown(BaseModel):
    type: str
    label: str
    meal_count: int
    total_calories: int


class AnalyticsSummary(BaseModel):
    period_days: int
    days: list[DayNutrition]
    goal: int
    average_calories: int
    total_meals: int
    days_logged: int
    days_on_goal: int
    days_over_goal: int
    total_protein_g: float
    total_carbs_g: float
    total_fat_g: float
    meal_types: list[MealTypeBreakdown]


class MealUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=200)
    calories: int | None = Field(None, ge=0, le=10000)
    protein_g: float | None = Field(None, ge=0)
    carbs_g: float | None = Field(None, ge=0)
    fat_g: float | None = Field(None, ge=0)
    notes: str | None = Field(None, max_length=1000)


class BlogPostListItem(BaseModel):
    id: UUID
    title: str
    slug: str
    excerpt: str | None
    cover_image_url: str | None
    published_at: datetime | None
    created_at: datetime
    read_minutes: int = 5


class BlogPostResponse(BlogPostListItem):
    content: str


class MealRecommendation(BaseModel):
    title: str
    description: str
    estimated_calories: int
    tags: list[str]


class MealCalorieEstimate(BaseModel):
    name: str
    calories: int
    protein_g: float | None = None
    carbs_g: float | None = None
    fat_g: float | None = None
    notes: str | None = None
    confidence: str = "medium"


class MealDescriptionEstimateRequest(BaseModel):
    description: str = Field(..., min_length=3, max_length=2000)

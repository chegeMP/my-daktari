export interface Profile {
  id: string;
  display_name: string | null;
  daily_calorie_goal: number;
  dietary_preferences: string[];
}

export interface Meal {
  id: string;
  name: string;
  calories: number;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  notes: string | null;
  image_url: string | null;
  logged_at: string;
  created_at: string;
}

export interface MealCalorieEstimate {
  name: string;
  calories: number;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  notes: string | null;
  confidence: string;
}

export interface DailySummary {
  date: string;
  total_calories: number;
  daily_goal: number;
  remaining_calories: number;
  meal_count: number;
}

export interface TodayNutritionSummary extends DailySummary {
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export interface DayCalories {
  date: string;
  total_calories: number;
  meal_count: number;
}

export interface WeeklySummary {
  days: DayCalories[];
  average_calories: number;
  streak_days: number;
  total_meals: number;
  goal: number;
}

export interface DayNutrition {
  date: string;
  total_calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  meal_count: number;
}

export interface MealTypeBreakdown {
  type: string;
  label: string;
  meal_count: number;
  total_calories: number;
}

export interface AnalyticsSummary {
  period_days: number;
  days: DayNutrition[];
  goal: number;
  average_calories: number;
  total_meals: number;
  days_logged: number;
  days_on_goal: number;
  days_over_goal: number;
  total_protein_g: number;
  total_carbs_g: number;
  total_fat_g: number;
  meal_types: MealTypeBreakdown[];
}

export interface BlogPostListItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image_url: string | null;
  published_at: string | null;
  created_at: string;
  read_minutes: number;
}

export interface BlogPost extends BlogPostListItem {
  content: string;
}

export interface MealRecommendation {
  title: string;
  description: string;
  estimated_calories: number;
  tags: string[];
}

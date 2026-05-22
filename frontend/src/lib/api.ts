import type {
  AnalyticsSummary,
  BlogPost,
  BlogPostListItem,
  Meal,
  MealCalorieEstimate,
  MealRecommendation,
  Profile,
  TodayNutritionSummary,
  WeeklySummary,
} from "../types";
import { getSupabase } from "./supabase";

const API_BASE = import.meta.env.VITE_API_URL || "";

async function resolveAccessToken(token: string | null): Promise<string | null> {
  if (token) return token;
  const { data } = await getSupabase().auth.getSession();
  return data.session?.access_token ?? null;
}

async function request<T>(
  path: string,
  token: string | null,
  options: RequestInit = {},
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  const accessToken = token ? await resolveAccessToken(token) : null;
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const err = await res.json();
      detail = err.detail ?? JSON.stringify(err);
    } catch {
      /* ignore */
    }
    const message = typeof detail === "string" ? detail : "Request failed";
    throw new Error(`${res.status} ${message}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  getProfile: (token: string) => request<Profile>("/api/profile", token),

  updateProfile: (token: string, data: Partial<Profile>) =>
    request<Profile>("/api/profile", token, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  listMeals: (token: string, day?: string) => {
    const q = day ? `?day=${day}` : "";
    return request<Meal[]>(`/api/meals${q}`, token);
  },

  todaySummary: (token: string) =>
    request<TodayNutritionSummary>("/api/meals/summary/today", token),

  /** Same data as todaySummary — kept for older callers. */
  todayNutrition: (token: string) =>
    request<TodayNutritionSummary>("/api/meals/summary/today", token),

  weekSummary: (token: string) =>
    request<WeeklySummary>("/api/meals/summary/week", token),

  analytics: (token: string, days = 30) =>
    request<AnalyticsSummary>(`/api/meals/summary/analytics?days=${days}`, token),

  createMeal: (
    token: string,
    data: {
      name: string;
      calories: number;
      protein_g?: number;
      carbs_g?: number;
      fat_g?: number;
      notes?: string;
    },
  ) =>
    request<Meal>("/api/meals", token, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  estimateCalories: (token: string, image: File, signal?: AbortSignal) => {
    const form = new FormData();
    form.append("image", image);
    return request<MealCalorieEstimate>("/api/meals/estimate-calories", token, {
      method: "POST",
      body: form,
      signal,
    });
  },

  estimateCaloriesFromDescription: (
    token: string,
    description: string,
    signal?: AbortSignal,
  ) =>
    request<MealCalorieEstimate>("/api/meals/estimate-from-description", token, {
      method: "POST",
      body: JSON.stringify({ description }),
      signal,
    }),

  createMealWithPhoto: (token: string, form: FormData) =>
    request<Meal>("/api/meals/with-photo", token, {
      method: "POST",
      body: form,
    }),

  updateMeal: (
    token: string,
    mealId: string,
    data: {
      name?: string;
      calories?: number;
      protein_g?: number;
      carbs_g?: number;
      fat_g?: number;
      notes?: string;
    },
  ) =>
    request<Meal>(`/api/meals/${mealId}`, token, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteMeal: (token: string, mealId: string) =>
    request<void>(`/api/meals/${mealId}`, token, { method: "DELETE" }),

  listBlogs: () => request<BlogPostListItem[]>("/api/blogs", null),

  getBlog: (slug: string) => request<BlogPost>(`/api/blogs/${slug}`, null),

  getRecommendations: (token: string) =>
    request<MealRecommendation[]>("/api/recommendations/meals", token),
};

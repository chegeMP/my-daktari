/** Curated Unsplash IDs — widths/format applied by `imageOptimize` + `AppImage`. */
export const IMAGES = {
  heroDashboard:
    "https://images.unsplash.com/photo-1490645935967-10de6ba17061",
  heroLogin: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c",
  heroBlogs: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd",
  heroInsights: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50e",
  heroAnalytics: "https://images.unsplash.com/photo-1551288049-bebda4e38f71",
  heroLog: "https://images.unsplash.com/photo-1504674900247-0877df9cc836",
  heroProfile: "https://images.unsplash.com/photo-1498837167922-ddd27525fac3",
  heroMeals: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543",
  heroSetup: "https://images.unsplash.com/photo-1511690745158-f978e9202592",
  mealPlaceholder: "https://images.unsplash.com/photo-1547592180-85f173990554",
  snack: "https://images.unsplash.com/photo-1606312619070-d48b4c652a52",
  breakfast: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666",
  lunch: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe",
  dinner: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0",
  wellness: "https://images.unsplash.com/photo-1490645935967-10de6ba17061",
  vegetables: "https://images.unsplash.com/photo-1540420773420-3366772f4999",
  hydration: "https://images.unsplash.com/photo-1556670213-1adba2a72fbc",
  active: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50e",
} as const;

/** Rotating gallery for dashboards and empty states. */
export const FOOD_GALLERY = [
  IMAGES.heroLog,
  IMAGES.breakfast,
  IMAGES.lunch,
  IMAGES.dinner,
  IMAGES.snack,
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38",
  "https://images.unsplash.com/photo-1565958011703-44f9829ba187",
] as const;

/** Short labels paired with FOOD_GALLERY slices for mosaics. */
export const FOOD_GALLERY_LABELS = [
  "Fresh meals",
  "Breakfast",
  "Lunch",
  "Dinner",
  "Snacks",
  "Home cooking",
  "Balanced plates",
  "Colourful bowls",
] as const;

export const DASHBOARD_MOSAIC = [
  IMAGES.wellness,
  IMAGES.breakfast,
  IMAGES.lunch,
  IMAGES.vegetables,
] as const;

/** Bento grid on dashboard (6 tiles). */
export const DASHBOARD_BENTO = [
  IMAGES.heroDashboard,
  IMAGES.breakfast,
  IMAGES.lunch,
  IMAGES.dinner,
  IMAGES.vegetables,
  IMAGES.hydration,
] as const;

export const DASHBOARD_BENTO_LABELS = [
  "Your day",
  "Breakfast",
  "Lunch",
  "Dinner",
  "Fresh greens",
  "Hydration",
] as const;

/** Horizontal strip on dashboard. */
export const DASHBOARD_GALLERY = [
  ...FOOD_GALLERY,
  IMAGES.heroMeals,
  IMAGES.heroLog,
  IMAGES.wellness,
  IMAGES.active,
] as const;

export const DASHBOARD_STAT_IMAGES = {
  green: IMAGES.breakfast,
  blue: IMAGES.hydration,
  amber: IMAGES.lunch,
  rose: IMAGES.heroDashboard,
} as const;

export const INSIGHTS_MOSAIC = [
  IMAGES.active,
  IMAGES.heroInsights,
  IMAGES.dinner,
  IMAGES.hydration,
] as const;

export const ANALYTICS_MOSAIC = [
  IMAGES.heroAnalytics,
  IMAGES.heroDashboard,
  IMAGES.snack,
  IMAGES.heroMeals,
] as const;

export const PROFILE_SIDE_IMAGE = IMAGES.heroProfile;

/** Rotating backgrounds for sign-in splash and auth panel. */
export const AUTH_SPLASH_IMAGES = [
  IMAGES.heroLogin,
  IMAGES.heroDashboard,
  IMAGES.heroBlogs,
  IMAGES.vegetables,
  IMAGES.breakfast,
  IMAGES.lunch,
] as const;

export const IDEA_IMAGES = [
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd",
  "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe",
  "https://images.unsplash.com/photo-1498837167922-ddd27525fac3",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836",
  "https://images.unsplash.com/photo-1484727817374-40f77f9c0e42",
  "https://images.unsplash.com/photo-1476224207861-165dfed748b8",
] as const;

/** One distinct Unsplash photo per blog slug (no duplicates). */
export const BLOG_COVERS: Record<string, string> = {
  "daily-calorie-budget":
    "https://images.unsplash.com/photo-1490645935967-10de6ba17061",
  "kenyan-meal-portions":
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1",
  "smart-snacking": "https://images.unsplash.com/photo-1606312619070-d48b4c652a52",
  "protein-on-a-budget":
    "https://images.unsplash.com/photo-1484727817374-40f77f9c0e42",
  "eating-out-nairobi":
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0",
  "building-balanced-plate":
    "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe",
  "hydration-and-tea": IMAGES.hydration,
  "sustainable-weight-loss":
    "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50e",
  "iron-and-energy-kenya":
    "https://images.unsplash.com/photo-1540420773420-3366772f4999",
  "blood-sugar-everyday":
    "https://images.unsplash.com/photo-1498837167922-ddd27525fac3",
  "healthy-breakfast-kenya":
    "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666",
  "fibre-gut-health":
    "https://images.unsplash.com/photo-1511690745158-f978e9202592",
};

/** Unique pool for error fallbacks (same URLs as BLOG_COVERS). */
export const BLOG_COVER_POOL = [...new Set(Object.values(BLOG_COVERS))];

/** Unsplash IDs that 404 — ignore stale DB values so fallbacks apply. */
const BROKEN_UNSPLASH_IDS = [
  "photo-1604329760661-e71dc83f1266",
  "photo-1495474472287-4d489214ca8e",
];

function isBrokenCoverUrl(url: string | null | undefined): boolean {
  if (!url) return true;
  return BROKEN_UNSPLASH_IDS.some((id) => url.includes(id));
}

/** Prefer curated per-slug covers; DB URLs only when we have no local mapping. */
export function blogCoverUrl(slug: string, dbUrl: string | null, index = 0): string {
  const mapped = BLOG_COVERS[slug];
  if (mapped) return mapped;
  if (dbUrl && !isBrokenCoverUrl(dbUrl)) return dbUrl;
  return BLOG_COVER_POOL[index % BLOG_COVER_POOL.length] ?? IMAGES.heroBlogs;
}

export function mealImageUrl(meal: { image_url: string | null }, index = 0): string {
  return meal.image_url || FOOD_GALLERY[index % FOOD_GALLERY.length];
}

export function ideaImageUrl(index: number): string {
  return IDEA_IMAGES[index % IDEA_IMAGES.length];
}

export const MEAL_TYPE_OPTIONS = [
  { id: "breakfast", label: "Breakfast", image: IMAGES.breakfast },
  { id: "lunch", label: "Lunch", image: IMAGES.lunch },
  { id: "dinner", label: "Dinner", image: IMAGES.dinner },
  { id: "snack", label: "Snack", image: IMAGES.snack },
] as const;

export type MealTypeId = (typeof MEAL_TYPE_OPTIONS)[number]["id"];

export function mealTypePrefix(type: MealTypeId | ""): string {
  if (!type) return "";
  const opt = MEAL_TYPE_OPTIONS.find((o) => o.id === type);
  return opt ? `${opt.label} · ` : "";
}

export type BlogCategoryAccent = "teal" | "green" | "coral" | "sky";

export type BlogCardVariant = "hero" | "standard" | "accent" | "trending";

const SLUG_META: Record<string, { label: string; accent: BlogCategoryAccent }> = {
  "daily-calorie-budget": { label: "Nutrition", accent: "sky" },
  "kenyan-meal-portions": { label: "Local food", accent: "green" },
  "smart-snacking": { label: "Snacking", accent: "coral" },
  "protein-on-a-budget": { label: "Protein", accent: "teal" },
  "eating-out-nairobi": { label: "Dining out", accent: "coral" },
  "building-balanced-plate": { label: "Meal planning", accent: "green" },
  "hydration-and-tea": { label: "Hydration", accent: "sky" },
  "sustainable-weight-loss": { label: "Wellness", accent: "teal" },
  "iron-and-energy-kenya": { label: "Health", accent: "coral" },
  "blood-sugar-everyday": { label: "Blood sugar", accent: "sky" },
  "healthy-breakfast-kenya": { label: "Breakfast", accent: "green" },
  "fibre-gut-health": { label: "Gut health", accent: "teal" },
};

const VARIANT_CYCLE: BlogCardVariant[] = ["hero", "trending", "standard", "accent"];

export function blogCategory(slug: string): { label: string; accent: BlogCategoryAccent } {
  return SLUG_META[slug] ?? { label: "Nutrition", accent: "sky" };
}

export function blogCardVariant(index: number): BlogCardVariant {
  return VARIANT_CYCLE[index % VARIANT_CYCLE.length];
}

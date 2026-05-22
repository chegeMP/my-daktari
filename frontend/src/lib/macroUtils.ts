/** Calories from macros (standard 4/4/9 kcal per gram). */
export function macroCaloriesFromGrams(
  protein: number,
  carbs: number,
  fat: number,
): { protein: number; carbs: number; fat: number; total: number } {
  const proteinCal = protein * 4;
  const carbsCal = carbs * 4;
  const fatCal = fat * 9;
  return {
    protein: proteinCal,
    carbs: carbsCal,
    fat: fatCal,
    total: proteinCal + carbsCal + fatCal,
  };
}

export type NutrientSlice = {
  key: "protein" | "carbs" | "fat";
  label: string;
  grams: number;
  calories: number;
  percent: number;
};

/** Balanced default when only total calories are known (25% P / 45% C / 30% F by kcal). */
export function estimateNutrientGramsFromCalories(calories: number): {
  protein: number;
  carbs: number;
  fat: number;
} {
  if (calories <= 0) return { protein: 0, carbs: 0, fat: 0 };
  return {
    protein: Math.round(((calories * 0.25) / 4) * 10) / 10,
    carbs: Math.round(((calories * 0.45) / 4) * 10) / 10,
    fat: Math.round(((calories * 0.3) / 9) * 10) / 10,
  };
}

export function resolveNutrients(
  protein: number,
  carbs: number,
  fat: number,
  calories?: number,
): { protein: number; carbs: number; fat: number; estimated: boolean } {
  if (protein > 0 || carbs > 0 || fat > 0) {
    return { protein, carbs, fat, estimated: false };
  }
  if (calories != null && calories > 0) {
    return { ...estimateNutrientGramsFromCalories(calories), estimated: true };
  }
  return { protein: 0, carbs: 0, fat: 0, estimated: false };
}

export function buildNutrientDistribution(
  protein: number,
  carbs: number,
  fat: number,
): NutrientSlice[] | null {
  if (protein <= 0 && carbs <= 0 && fat <= 0) return null;

  const cals = macroCaloriesFromGrams(protein, carbs, fat);
  if (cals.total <= 0) return null;

  const items = (
    [
      { key: "protein" as const, label: "Protein", grams: protein, calories: cals.protein, percent: 0 },
      { key: "carbs" as const, label: "Carbs", grams: carbs, calories: cals.carbs, percent: 0 },
      { key: "fat" as const, label: "Fat", grams: fat, calories: cals.fat, percent: 0 },
    ] satisfies NutrientSlice[]
  ).filter((i) => i.grams > 0);

  let allocated = 0;
  for (let i = 0; i < items.length; i++) {
    const pct =
      i === items.length - 1
        ? 100 - allocated
        : Math.round((items[i].calories / cals.total) * 100);
    items[i].percent = pct;
    allocated += pct;
  }

  return items;
}

/** @deprecated Use buildNutrientDistribution */
export const buildMacroDistribution = buildNutrientDistribution;

/** @deprecated Use NutrientSlice */
export type MacroDistributionSlice = NutrientSlice;

export function parseMacroInput(value: string): number {
  const n = parseFloat(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

const NUTRIENT_COLORS: Record<NutrientSlice["key"], string> = {
  protein: "#3d8f6a",
  carbs: "#d4a012",
  fat: "#c45c8a",
};

export function nutrientDonutGradient(slices: NutrientSlice[]): string {
  let cursor = 0;
  const stops = slices.map((s) => {
    const start = cursor;
    cursor += s.percent;
    return `${NUTRIENT_COLORS[s.key]} ${start}% ${cursor}%`;
  });
  return `conic-gradient(${stops.join(", ")})`;
}

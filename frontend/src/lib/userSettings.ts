import type { MealTypeId } from "./images";

export type MacroSplit = {
  protein: number;
  carbs: number;
  fat: number;
};

export type UserSettings = {
  macroSplit: MacroSplit;
  defaultMealType: MealTypeId;
  showMacroHints: boolean;
};

const KEY = "my-daktari-user-settings";

const DEFAULTS: UserSettings = {
  macroSplit: { protein: 30, carbs: 40, fat: 30 },
  defaultMealType: "lunch",
  showMacroHints: true,
};

export function loadUserSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      macroSplit: normalizeMacroSplit(parsed.macroSplit),
      defaultMealType: isMealType(parsed.defaultMealType)
        ? parsed.defaultMealType
        : DEFAULTS.defaultMealType,
      showMacroHints:
        typeof parsed.showMacroHints === "boolean"
          ? parsed.showMacroHints
          : DEFAULTS.showMacroHints,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveUserSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}

function normalizeMacroSplit(split?: Partial<MacroSplit>): MacroSplit {
  const p = clampPct(split?.protein ?? DEFAULTS.macroSplit.protein);
  const c = clampPct(split?.carbs ?? DEFAULTS.macroSplit.carbs);
  const f = clampPct(split?.fat ?? DEFAULTS.macroSplit.fat);
  const total = p + c + f;
  if (total === 0) return { ...DEFAULTS.macroSplit };
  return {
    protein: Math.round((p / total) * 100),
    carbs: Math.round((c / total) * 100),
    fat: 100 - Math.round((p / total) * 100) - Math.round((c / total) * 100),
  };
}

function clampPct(n: number): number {
  return Math.min(100, Math.max(0, Math.round(n)));
}

function isMealType(v: unknown): v is MealTypeId {
  return v === "breakfast" || v === "lunch" || v === "dinner" || v === "snack";
}

export function macroGramsFromCalories(
  calories: number,
  split: MacroSplit,
): { protein: number; carbs: number; fat: number } {
  if (calories <= 0) return { protein: 0, carbs: 0, fat: 0 };
  const total = split.protein + split.carbs + split.fat || 100;
  return {
    protein: Math.round((calories * (split.protein / total)) / 4),
    carbs: Math.round((calories * (split.carbs / total)) / 4),
    fat: Math.round((calories * (split.fat / total)) / 9),
  };
}

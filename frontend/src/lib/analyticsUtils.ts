import type { DayNutrition } from "../types";

export function halfPeriodTrend(
  days: DayNutrition[],
  pick: (d: DayNutrition) => number,
  unit: string,
): string | undefined {
  const mid = Math.floor(days.length / 2);
  if (mid < 1 || days.length - mid < 1) return undefined;
  const first = days.slice(0, mid);
  const second = days.slice(mid);
  const avgFirst = first.reduce((s, d) => s + pick(d), 0) / first.length;
  const avgSecond = second.reduce((s, d) => s + pick(d), 0) / second.length;
  const diff = Math.round(avgSecond - avgFirst);
  if (diff === 0) return `Stable ${unit} this period`;
  const sign = diff > 0 ? "+" : "";
  return `${sign}${diff} ${unit} vs earlier in period`;
}

export function onGoalPercent(onGoal: number, logged: number): number {
  if (logged <= 0) return 0;
  return Math.round((onGoal / logged) * 100);
}

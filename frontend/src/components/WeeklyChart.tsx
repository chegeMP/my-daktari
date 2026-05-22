import { CalorieTrendChart } from "./CalorieTrendChart";
import type { DayCalories } from "../types";

export function WeeklyChart({ days, goal }: { days: DayCalories[]; goal: number }) {
  return <CalorieTrendChart days={days} goal={goal} />;
}

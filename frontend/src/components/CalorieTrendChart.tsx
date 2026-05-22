import type { DayCalories } from "../types";

type DayPoint = Pick<DayCalories, "date" | "total_calories">;

export function CalorieTrendChart({
  days,
  goal,
  compact = false,
}: {
  days: DayPoint[];
  goal: number;
  compact?: boolean;
}) {
  const max = Math.max(goal, ...days.map((d) => d.total_calories), 1);

  return (
    <div
      className={`calorie-trend${compact ? " calorie-trend--compact" : ""}`}
      role="img"
      aria-label={`Calories per day, ${days.length} day period`}
    >
      <div className="calorie-trend-goal-line" aria-hidden>
        <span className="calorie-trend-goal-label">{goal} kcal goal</span>
      </div>
      <div className="calorie-trend-bars">
        {days.map((d) => {
          const pct = Math.min(100, Math.round((d.total_calories / max) * 100));
          const weekday = new Date(d.date + "T12:00:00").toLocaleDateString(undefined, {
            weekday: compact ? "narrow" : "short",
          });
          const label = d.date.slice(5);
          return (
            <div key={d.date} className="calorie-trend-col" title={`${d.total_calories} kcal`}>
              <div className="calorie-trend-bar-wrap">
                <div
                  className={`calorie-trend-bar${d.total_calories > goal ? " over" : ""}${
                    d.total_calories === 0 ? " empty" : ""
                  }`}
                  style={{ height: `${Math.max(pct, d.total_calories > 0 ? 8 : 3)}%` }}
                />
              </div>
              {!compact && (
                <span className="calorie-trend-kcal">{d.total_calories || "—"}</span>
              )}
              <span className="calorie-trend-day">{weekday}</span>
              {!compact && <span className="calorie-trend-date muted small">{label}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

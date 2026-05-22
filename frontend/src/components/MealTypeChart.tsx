import type { MealTypeBreakdown } from "../types";

export function MealTypeChart({ items }: { items: MealTypeBreakdown[] }) {
  if (items.length === 0) {
    return <p className="muted">No meals in this period yet.</p>;
  }

  const max = Math.max(...items.map((i) => i.total_calories), 1);

  return (
    <ul className="meal-type-chart" aria-label="Calories by meal type">
      {items.map((item) => {
        const pct = Math.round((item.total_calories / max) * 100);
        return (
          <li key={item.type} className="meal-type-row">
            <div className="meal-type-head">
              <span className="meal-type-label">{item.label}</span>
              <span className="meal-type-meta muted small">
                {item.meal_count} meal{item.meal_count === 1 ? "" : "s"} · {item.total_calories} kcal
              </span>
            </div>
            <div className="meal-type-track">
              <div
                className={`meal-type-fill meal-type-fill--${item.type}`}
                style={{ width: `${Math.max(pct, item.total_calories > 0 ? 6 : 0)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

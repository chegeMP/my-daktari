import type { DayNutrition } from "../types";

export function MacroTrendChart({ days }: { days: DayNutrition[] }) {
  const active = days.filter((d) => d.meal_count > 0);
  if (active.length === 0) {
    return <p className="muted">Log meals with macros to see this chart.</p>;
  }

  const max = Math.max(
    ...active.flatMap((d) => [d.protein_g, d.carbs_g, d.fat_g]),
    1,
  );

  return (
    <div className="macro-trend" role="img" aria-label="Daily protein, carbs, and fat">
      <ul className="macro-trend-legend" aria-hidden>
        <li className="macro-trend-legend-protein">Protein</li>
        <li className="macro-trend-legend-carbs">Carbs</li>
        <li className="macro-trend-legend-fat">Fat</li>
      </ul>
      <div className="macro-trend-grid">
        {days.map((d) => {
          const weekday = new Date(d.date + "T12:00:00").toLocaleDateString(undefined, {
            weekday: "narrow",
          });
          const h = (v: number) => `${Math.max(3, Math.round((v / max) * 100))}%`;
          return (
            <div
              key={d.date}
              className="macro-trend-col"
              title={`${weekday}: P ${d.protein_g}g · C ${d.carbs_g}g · F ${d.fat_g}g`}
            >
              <div className="macro-trend-group">
                <div className="macro-trend-seg macro-protein" style={{ height: h(d.protein_g) }} />
                <div className="macro-trend-seg macro-carbs" style={{ height: h(d.carbs_g) }} />
                <div className="macro-trend-seg macro-fat" style={{ height: h(d.fat_g) }} />
              </div>
              <span className="macro-trend-day">{weekday}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import {
  buildNutrientDistribution,
  macroCaloriesFromGrams,
  nutrientDonutGradient,
  resolveNutrients,
} from "../lib/macroUtils";

export function MacroDistribution({
  protein,
  carbs,
  fat,
  calories,
  title = "Nutrient distribution",
  compact = false,
}: {
  protein: number;
  carbs: number;
  fat: number;
  calories?: number;
  title?: string;
  compact?: boolean;
}) {
  const resolved = resolveNutrients(protein, carbs, fat, calories);
  const slices = buildNutrientDistribution(
    resolved.protein,
    resolved.carbs,
    resolved.fat,
  );

  if (!slices || slices.length === 0) {
    return (
      <div className={`nutrient-dist nutrient-dist--empty${compact ? " nutrient-dist--compact" : ""}`}>
        {!compact && <p className="nutrient-dist-title">{title}</p>}
        <p className="muted small">Enter calories or protein, carbs, and fat to see nutrient breakdown.</p>
      </div>
    );
  }

  const macroCals = macroCaloriesFromGrams(
    resolved.protein,
    resolved.carbs,
    resolved.fat,
  );
  const centerLabel =
    calories != null && calories > 0 ? `${calories}` : `${macroCals.total}`;
  const centerUnit = "kcal";

  const calNote = resolved.estimated
    ? "Estimated split from total calories (25% protein · 45% carbs · 30% fat). Edit grams to refine."
    : calories != null &&
        calories > 0 &&
        Math.abs(macroCals.total - calories) > Math.max(15, calories * 0.15)
      ? `Macro calories ≈ ${macroCals.total} kcal · total entered ${calories} kcal`
      : null;

  return (
    <div
      className={`nutrient-dist${compact ? " nutrient-dist--compact" : ""}${
        resolved.estimated ? " nutrient-dist--estimated" : ""
      }`}
      role="img"
      aria-label={`${title}: ${slices.map((s) => `${s.label} ${s.percent}%`).join(", ")}`}
    >
      {!compact && <p className="nutrient-dist-title">{title}</p>}

      <div className="nutrient-dist-body">
        <div
          className="nutrient-donut"
          style={{ background: nutrientDonutGradient(slices) }}
          aria-hidden
        >
          <div className="nutrient-donut-hole">
            <span className="nutrient-donut-value">{centerLabel}</span>
            <span className="nutrient-donut-unit">{centerUnit}</span>
          </div>
        </div>

        <ul className="nutrient-dist-legend">
          {slices.map((s) => (
            <li key={s.key} className={`nutrient-dist-item nutrient-dist-item--${s.key}`}>
              <span className="nutrient-dist-dot" aria-hidden />
              <span className="nutrient-dist-label">{s.label}</span>
              <span className="nutrient-dist-pct">{s.percent}%</span>
              {!compact && (
                <span className="nutrient-dist-detail muted small">
                  {s.grams}g · {s.calories} kcal
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="nutrient-dist-stack" aria-hidden>
        {slices.map((s) => (
          <span
            key={s.key}
            className={`nutrient-dist-seg nutrient-dist-seg--${s.key}`}
            style={{ width: `${s.percent}%` }}
          />
        ))}
      </div>

      {calNote && !compact && <p className="nutrient-dist-note muted small">{calNote}</p>}
    </div>
  );
}

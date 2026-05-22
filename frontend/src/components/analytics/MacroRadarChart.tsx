export function MacroRadarChart({
  protein,
  carbs,
  fat,
}: {
  protein: number;
  carbs: number;
  fat: number;
}) {
  const total = protein + carbs + fat;
  if (total <= 0) {
    return <p className="muted">No macro data for this period.</p>;
  }

  const cx = 120;
  const cy = 110;
  const r = 72;
  const scale = (v: number) => Math.max(0.15, v / Math.max(protein, carbs, fat, 1));

  const p1 = { x: cx, y: cy - r * scale(protein) };
  const p2 = { x: cx + r * 0.866 * scale(carbs), y: cy + r * 0.5 * scale(carbs) };
  const p3 = { x: cx - r * 0.866 * scale(fat), y: cy + r * 0.5 * scale(fat) };
  const poly = `${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`;

  return (
    <div className="radar-chart">
      <svg viewBox="0 0 240 220" className="radar-chart__svg" role="img" aria-label="Macro distribution radar">
        {[0.33, 0.66, 1].map((level) => (
          <polygon
            key={level}
            points={`${cx},${cy - r * level} ${cx + r * 0.866 * level},${cy + r * 0.5 * level} ${cx - r * 0.866 * level},${cy + r * 0.5 * level}`}
            className="radar-chart__grid"
          />
        ))}
        <polygon points={poly} className="radar-chart__fill" />
        <circle cx={p1.x} cy={p1.y} r="4" className="radar-chart__point" />
        <circle cx={p2.x} cy={p2.y} r="4" className="radar-chart__point" />
        <circle cx={p3.x} cy={p3.y} r="4" className="radar-chart__point" />
        <text x={cx} y={18} className="radar-chart__label" textAnchor="middle">
          Protein {Math.round(protein)}g
        </text>
        <text x={218} y={128} className="radar-chart__label" textAnchor="end">
          Carbs {Math.round(carbs)}g
        </text>
        <text x={22} y={128} className="radar-chart__label" textAnchor="start">
          Fat {Math.round(fat)}g
        </text>
      </svg>
    </div>
  );
}

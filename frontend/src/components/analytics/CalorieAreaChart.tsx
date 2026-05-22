import type { DayNutrition } from "../../types";

export function CalorieAreaChart({
  days,
  goal,
}: {
  days: DayNutrition[];
  goal: number;
}) {
  const active = days.filter((d) => d.meal_count > 0 || d.total_calories > 0);
  if (active.length === 0) {
    return <p className="muted">Log meals to see your calorie trend.</p>;
  }

  const w = 640;
  const h = 240;
  const pad = { t: 24, r: 16, b: 36, l: 44 };
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;
  const maxY = Math.max(goal * 1.15, ...days.map((d) => d.total_calories), 1);

  const pts = days.map((d, i) => {
    const x = pad.l + (i / Math.max(days.length - 1, 1)) * innerW;
    const y = pad.t + innerH - (d.total_calories / maxY) * innerH;
    return { x, y, d };
  });

  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const baseY = pad.t + innerH;
  const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;

  const goalY = pad.t + innerH - (goal / maxY) * innerH;
  const peak = pts.reduce((best, p) => (p.d.total_calories > best.d.total_calories ? p : best), pts[0]);

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const val = Math.round(maxY * t);
    const y = pad.t + innerH - t * innerH;
    return { val, y };
  });

  return (
    <div className="area-chart">
      <svg viewBox={`0 0 ${w} ${h}`} className="area-chart__svg" role="img" aria-label="Daily calories area chart">
        <defs>
          <linearGradient id="calAreaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c5cfc" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#7c5cfc" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="calLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7c5cfc" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
        </defs>
        {yTicks.map((tick) => (
          <g key={tick.val}>
            <line
              x1={pad.l}
              y1={tick.y}
              x2={w - pad.r}
              y2={tick.y}
              className="area-chart__grid"
            />
            <text x={pad.l - 8} y={tick.y + 4} className="area-chart__axis" textAnchor="end">
              {tick.val >= 1000 ? `${Math.round(tick.val / 1000)}k` : tick.val}
            </text>
          </g>
        ))}
        <line
          x1={pad.l}
          y1={goalY}
          x2={w - pad.r}
          y2={goalY}
          className="area-chart__goal-line"
        />
        <path d={area} fill="url(#calAreaFill)" />
        <path d={line} fill="none" stroke="url(#calLine)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p) =>
          p.d.total_calories > 0 ? (
            <circle key={p.d.date} cx={p.x} cy={p.y} r="3.5" className="area-chart__dot" />
          ) : null,
        )}
        <g className="area-chart__tooltip" transform={`translate(${Math.min(peak.x, w - 120)} ${Math.max(peak.y - 36, 8)})`}>
          <rect x="0" y="0" width="108" height="28" rx="8" className="area-chart__tooltip-bg" />
          <text x="12" y="18" className="area-chart__tooltip-text">
            Peak {peak.d.total_calories} kcal
          </text>
        </g>
        {pts.filter((_, i) => i % Math.ceil(pts.length / 8) === 0 || i === pts.length - 1).map((p) => (
          <text
            key={p.d.date}
            x={p.x}
            y={h - 10}
            className="area-chart__axis"
            textAnchor="middle"
          >
            {new Date(p.d.date + "T12:00:00").toLocaleDateString(undefined, { weekday: "narrow" })}
          </text>
        ))}
      </svg>
      <div className="area-chart__legend" aria-hidden>
        <span className="area-chart__legend-item area-chart__legend-item--cal">Calories eaten</span>
        <span className="area-chart__legend-item area-chart__legend-item--goal">Daily goal ({goal} kcal)</span>
      </div>
    </div>
  );
}

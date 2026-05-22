export type DonutSegment = {
  value: number;
  color: string;
  label: string;
  detail?: string;
};

export function DonutChart({
  segments,
  centerTop,
  centerBottom,
}: {
  segments: DonutSegment[];
  centerTop: string;
  centerBottom: string;
}) {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  if (total <= 0) {
    return <p className="muted">No data for this period.</p>;
  }

  let cursor = 0;
  const stops = segments
    .filter((s) => s.value > 0)
    .map((seg) => {
      const pct = (seg.value / total) * 100;
      const start = cursor;
      cursor += pct;
      return `${seg.color} ${start}% ${cursor}%`;
    })
    .join(", ");

  return (
    <div className="donut-chart">
      <div className="donut-chart__visual">
        <div
          className="donut-chart__ring"
          style={{ background: `conic-gradient(${stops})` }}
          role="img"
          aria-label={segments.map((s) => `${s.label} ${s.value}`).join(", ")}
        />
        <div className="donut-chart__center">
          <span className="donut-chart__center-top">{centerTop}</span>
          <span className="donut-chart__center-bottom">{centerBottom}</span>
        </div>
      </div>
      <ul className="donut-chart__legend">
        {segments.map((seg) => (
          <li key={seg.label}>
            <span className="donut-chart__dot" style={{ background: seg.color }} aria-hidden />
            <span className="donut-chart__legend-text">
              <span className="donut-chart__legend-label">{seg.label}</span>
              {seg.detail && <span className="donut-chart__legend-detail">{seg.detail}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

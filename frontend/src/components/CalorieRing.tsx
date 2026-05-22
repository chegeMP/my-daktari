export function CalorieRing({
  total,
  goal,
  label,
}: {
  total: number;
  goal: number;
  label: string;
}) {
  const pct = goal > 0 ? Math.min(100, Math.round((total / goal) * 100)) : 0;
  const remaining = Math.max(0, goal - total);
  const over = total > goal;

  return (
    <div className="calorie-ring">
      <div
        className="ring"
        style={
          {
            "--pct": pct,
            "--color": over ? "var(--danger)" : "var(--accent)",
          } as React.CSSProperties
        }
      >
        <div className="ring-inner">
          <span className="ring-value">{total}</span>
          <span className="ring-unit">kcal</span>
        </div>
      </div>
      <p className="ring-label">{label}</p>
      <p className="ring-sub">
        {over ? (
          <span className="text-danger">{total - goal} over goal</span>
        ) : (
          <span>{remaining} kcal remaining</span>
        )}
      </p>
    </div>
  );
}

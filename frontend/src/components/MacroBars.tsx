export function MacroBars({
  protein,
  carbs,
  fat,
}: {
  protein: number;
  carbs: number;
  fat: number;
}) {
  const max = Math.max(protein, carbs, fat, 1);
  const items = [
    { label: "Protein", value: protein, unit: "g", className: "macro-protein" },
    { label: "Carbs", value: carbs, unit: "g", className: "macro-carbs" },
    { label: "Fat", value: fat, unit: "g", className: "macro-fat" },
  ];

  return (
    <div className="macro-bars">
      {items.map((item) => (
        <div key={item.label} className="macro-bar-row">
          <div className="macro-bar-head">
            <span>{item.label}</span>
            <span className="macro-bar-val">
              {item.value}
              {item.unit}
            </span>
          </div>
          <div className="macro-bar-track">
            <div
              className={`macro-bar-fill ${item.className}`}
              style={{ width: `${Math.min(100, (item.value / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

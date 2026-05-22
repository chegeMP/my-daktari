import { AppImage } from "./AppImage";

export function StatCard({
  label,
  value,
  hint,
  accent,
  image,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "green" | "amber" | "blue" | "rose";
  image?: string;
}) {
  return (
    <dl
      className={`stat-card stat-card--${accent ?? "green"}${image ? " stat-card--visual" : ""}`}
    >
      {image && (
        <>
          <AppImage
            src={image}
            alt=""
            variant="gallery"
            className="stat-card__media"
            imgClassName="stat-card__img"
            decorative
          />
          <div className="stat-card__scrim" aria-hidden />
        </>
      )}
      <dt className="stat-card-label">{label}</dt>
      <dd className="stat-card-value">{value}</dd>
      {hint && <dd className="stat-card-hint">{hint}</dd>}
    </dl>
  );
}

export function Skeleton({
  className = "",
  lines = 1,
}: {
  className?: string;
  lines?: number;
}) {
  if (lines <= 1) {
    return <div className={`skeleton ${className}`.trim()} aria-hidden />;
  }
  return (
    <div className={`skeleton-stack ${className}`.trim()} aria-hidden>
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="skeleton" style={{ width: i === lines - 1 ? "70%" : "100%" }} />
      ))}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="card skeleton-card" aria-busy="true" aria-label="Loading">
      <Skeleton className="skeleton-title" />
      <Skeleton lines={2} />
    </div>
  );
}

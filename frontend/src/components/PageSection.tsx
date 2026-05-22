export function PageSection({
  id,
  title,
  description,
  children,
  className = "",
}: {
  id?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const headingId = id ? `${id}-heading` : undefined;
  return (
    <section
      id={id}
      className={`page-section ${className}`.trim()}
      aria-labelledby={headingId}
    >
      <header className="page-section-header">
        <h2 id={headingId}>{title}</h2>
        {description && <p className="page-section-desc muted">{description}</p>}
      </header>
      {children}
    </section>
  );
}

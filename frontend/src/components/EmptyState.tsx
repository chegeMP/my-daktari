import { AppImage } from "./AppImage";

export function EmptyState({
  title,
  description,
  action,
  image,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  image?: string;
}) {
  return (
    <div className="empty-state card">
      {image ? (
        <AppImage
          src={image}
          variant="empty"
          className="empty-state-media"
          decorative
        />
      ) : (
        <div className="empty-state-icon" aria-hidden>
          <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 8h16M6 8v2a6 6 0 0012 0V8M9 20h6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      )}
      <h3>{title}</h3>
      <p className="muted">{description}</p>
      {action}
    </div>
  );
}

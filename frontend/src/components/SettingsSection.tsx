import type { ReactNode } from "react";

export function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="settings-section panel">
      <header className="settings-section__head">
        <h2 className="settings-section__title">{title}</h2>
        {description && <p className="settings-section__desc muted small">{description}</p>}
      </header>
      <div className="settings-section__body form">{children}</div>
    </section>
  );
}

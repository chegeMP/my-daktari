import type { ReactNode } from "react";

type IconName = "calories" | "meals" | "days" | "goal";

const ICONS: Record<IconName, ReactNode> = {
  calories: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M4 8h16M6 8v10a2 2 0 002 2h8a2 2 0 002-2V8" strokeLinecap="round" />
      <path d="M9 12h6" strokeLinecap="round" />
    </svg>
  ),
  meals: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M7 7h10l-1 10H8L7 7z" strokeLinejoin="round" />
      <path d="M9 4h6v3H9z" strokeLinejoin="round" />
    </svg>
  ),
  days: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75">
      <circle cx="12" cy="8" r="3" />
      <path d="M5 20c0-3.3 3.1-6 7-6s7 2.7 7 6" strokeLinecap="round" />
    </svg>
  ),
  goal: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M12 3l2.4 4.8 5.4.8-3.9 3.8.9 5.3L12 15.8 7.2 17.7l.9-5.3L4.2 8.6l5.4-.8L12 3z" strokeLinejoin="round" />
    </svg>
  ),
};

export function AnalyticsMetricCard({
  icon,
  label,
  value,
  trend,
  tone = "purple",
}: {
  icon: IconName;
  label: string;
  value: string | number;
  trend?: string;
  tone?: "purple" | "blue" | "pink" | "amber";
}) {
  return (
    <article className={`dash-metric dash-metric--${tone}`}>
      <span className="dash-metric__icon" aria-hidden>
        {ICONS[icon]}
      </span>
      <div className="dash-metric__body">
        <p className="dash-metric__value">{value}</p>
        <p className="dash-metric__label">{label}</p>
        {trend && <p className="dash-metric__trend">{trend}</p>}
      </div>
    </article>
  );
}

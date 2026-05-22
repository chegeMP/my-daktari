import type { ReactNode } from "react";

type IconName =
  | "dashboard"
  | "log"
  | "meals"
  | "blogs"
  | "ideas"
  | "insights"
  | "analytics"
  | "profile"
  | "settings"
  | "support"
  | "moon"
  | "sun"
  | "logout"
  | "chevron";

const stroke = {
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const paths: Record<IconName, ReactNode> = {
  dashboard: (
    <>
      <path d="M4 11h6V4H4v7zm10 9h6v-7h-6v7zM4 20h6v-7H4v7zm10-9h6V4h-6v7z" {...stroke} />
    </>
  ),
  log: <path d="M12 5v14M5 12h14" {...stroke} />,
  meals: (
    <>
      <path d="M6 4h12M6 9h12M6 14h8" {...stroke} />
    </>
  ),
  blogs: (
    <>
      <path d="M8 4h8a2 2 0 012 2v12a2 2 0 01-2 2H8a2 2 0 01-2-2V6a2 2 0 012-2z" {...stroke} />
      <path d="M8 9h8M8 13h8" {...stroke} />
    </>
  ),
  ideas: (
    <>
      <path d="M9 18h6M10 22h4" {...stroke} />
      <path d="M12 3a5 5 0 00-2 9.7V14h4v-1.3A5 5 0 0012 3z" {...stroke} />
    </>
  ),
  insights: <path d="M5 18V10h3v8H5zm5 0V6h3v12h-3zm5 0v-5h3v5h-3z" {...stroke} />,
  analytics: <path d="M4 19V5M8 19v-8m4 8V9m4 10V7m4 12V4" {...stroke} />,
  profile: (
    <>
      <circle cx="12" cy="8" r="3.5" {...stroke} />
      <path d="M5 20a7 7 0 0114 0" {...stroke} />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="2.5" {...stroke} />
      <path
        d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4l1.4-1.4M17 7l1.4-1.4"
        {...stroke}
      />
    </>
  ),
  support: (
    <>
      <path d="M4 14a8 8 0 0116 0" {...stroke} />
      <path d="M8 18v2a2 2 0 002 2h1" {...stroke} />
    </>
  ),
  moon: <path d="M14 4a6 6 0 108 8 8 8 0 01-8-8z" {...stroke} />,
  sun: (
    <>
      <circle cx="12" cy="12" r="3.5" {...stroke} />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2" {...stroke} />
    </>
  ),
  logout: (
    <>
      <path d="M10 7V5a2 2 0 012-2h5v16h-5a2 2 0 01-2-2v-2" {...stroke} />
      <path d="M4 12h10m0 0l-3-3m3 3l-3 3" {...stroke} />
    </>
  ),
  chevron: <path d="M14 8l-4 4 4 4" {...stroke} />,
};

export function NavIcon({ name }: { name: IconName }) {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden>
      {paths[name]}
    </svg>
  );
}

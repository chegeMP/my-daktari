import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ConfirmDialog } from "./ConfirmDialog";
import { useAuth } from "../context/AuthContext";
import { useDisplayName } from "../context/ProfileContext";
import { useTheme } from "../context/ThemeContext";
import { BRAND_LOGO } from "../lib/brand";
import { NavIcon } from "./NavIcon";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `sidebar-link${isActive ? " is-active" : ""}`;

const PRIMARY_NAV = [
  { to: "/", end: true, icon: "dashboard" as const, label: "Dashboard" },
  { to: "/log", icon: "log" as const, label: "Log meal" },
  { to: "/meals", icon: "meals" as const, label: "History" },
  { to: "/insights", icon: "insights" as const, label: "Insights" },
  { to: "/analytics", icon: "analytics" as const, label: "Analytics" },
  { to: "/recommendations", icon: "ideas" as const, label: "Ideas" },
  { to: "/blogs", icon: "blogs" as const, label: "Blogs" },
] as const;

const SECONDARY_NAV = [{ to: "/profile", icon: "settings" as const, label: "Settings" }] as const;

function userInitials(name: string, email: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return email.slice(0, 2).toUpperCase();
}

export function AppSidebar({
  collapsed,
  onToggleCollapsed,
}: {
  collapsed: boolean;
  onToggleCollapsed: () => void;
}) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const displayName = useDisplayName();
  const email = user?.email ?? "";
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function confirmSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      navigate("/login");
    } finally {
      setSigningOut(false);
      setSignOutOpen(false);
    }
  }

  return (
    <aside className={`sidebar${collapsed ? " sidebar--collapsed" : ""}`} id="app-sidebar">
      <div className="sidebar__head">
        <Link to="/" className="sidebar-brand" title="My Daktari home">
          <img src={BRAND_LOGO} alt="My Daktari" className="sidebar-brand__logo" />
        </Link>
        <button
          type="button"
          className="sidebar-collapse"
          onClick={onToggleCollapsed}
          aria-expanded={!collapsed}
          aria-controls="app-sidebar"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <NavIcon name="chevron" />
        </button>
      </div>

      <nav className="sidebar-nav sidebar-nav--primary" aria-label="Main">
        {PRIMARY_NAV.map((item) => (
          <NavLink
            key={item.to + item.label}
            to={item.to}
            end={"end" in item ? item.end : false}
            className={linkClass}
            title={collapsed ? item.label : undefined}
          >
            <NavIcon name={item.icon} />
            <span className="sidebar-link__label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__bottom">
        <nav className="sidebar-nav sidebar-nav--secondary" aria-label="Settings">
          {SECONDARY_NAV.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={linkClass}
              title={collapsed ? item.label : undefined}
            >
              <NavIcon name={item.icon} />
              <span className="sidebar-link__label">{item.label}</span>
            </NavLink>
          ))}
          <button
            type="button"
            className="sidebar-link sidebar-link--button"
            onClick={toggleTheme}
            title={collapsed ? (theme === "dark" ? "Light mode" : "Dark mode") : undefined}
          >
            <NavIcon name={theme === "dark" ? "sun" : "moon"} />
            <span className="sidebar-link__label">
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </span>
          </button>
        </nav>

        <div className="sidebar-user">
          <span className="sidebar-user__avatar" aria-hidden>
            {userInitials(displayName, email)}
          </span>
          <div className="sidebar-user__info">
            <span className="sidebar-user__name">{displayName}</span>
            <span className="sidebar-user__email">{email}</span>
          </div>
          <button
            type="button"
            className="sidebar-user__logout"
            onClick={() => setSignOutOpen(true)}
            aria-label="Sign out"
            title="Sign out"
          >
            <NavIcon name="logout" />
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={signOutOpen}
        title="Sign out?"
        description="You will need to sign in again to access your meals and dashboard."
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
        busy={signingOut}
        onConfirm={confirmSignOut}
        onCancel={() => setSignOutOpen(false)}
      />
    </aside>
  );
}

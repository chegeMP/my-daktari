import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { useAuth } from "../context/AuthContext";
import { ProfileProvider } from "../context/ProfileContext";
import { TodayNutritionProvider } from "../context/TodayNutritionContext";
import { useTheme } from "../context/ThemeContext";
import { BRAND_LOGO } from "../lib/brand";
import { NavIcon } from "./NavIcon";

const SIDEBAR_KEY = "my-daktari-sidebar-collapsed";

const guestLinkClass = ({ isActive }: { isActive: boolean }) =>
  `guest-link${isActive ? " is-active" : ""}`;

export function Layout() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const isGuestBlogRoute = pathname === "/blogs" || pathname.startsWith("/blogs/");
  const isLoginRoute = pathname === "/login";
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, String(collapsed));
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  if (!user) {
    return (
      <div
        className={`app-shell app-shell--guest${isLoginRoute ? " app-shell--login" : ""}`}
      >
        {!isLoginRoute && (
          <header className="guest-header">
            <Link to="/" className="guest-brand">
              <img src={BRAND_LOGO} alt="My Daktari" className="guest-brand__logo" />
            </Link>
            <nav className="guest-nav" aria-label="Main">
              <NavLink to="/blogs" className={guestLinkClass}>
                Blogs
              </NavLink>
              <button
                type="button"
                className="guest-icon-btn"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              >
                <NavIcon name={theme === "dark" ? "sun" : "moon"} />
              </button>
              <NavLink to="/login" className="btn btn-primary btn-sm">
                Sign in
              </NavLink>
            </nav>
          </header>
        )}
        <main
          id="main-content"
          className={`main${isGuestBlogRoute ? " main--guest-blogs" : ""}${isLoginRoute ? " main--login" : ""}`}
          tabIndex={-1}
        >
          <Outlet />
        </main>
      </div>
    );
  }

  return (
    <ProfileProvider>
      <TodayNutritionProvider>
        <div className={`app-shell app-shell--auth${collapsed ? " sidebar-is-collapsed" : ""}`}>
          <div className="sidebar-wrapper">
            <AppSidebar collapsed={collapsed} onToggleCollapsed={() => setCollapsed((c) => !c)} />
          </div>
          <div className="content-area">
            <main id="main-content" className="main" tabIndex={-1}>
              <Outlet />
            </main>
          </div>
        </div>
      </TodayNutritionProvider>
    </ProfileProvider>
  );
}

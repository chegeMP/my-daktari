import { FormEvent, useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Navigate, useNavigate } from "react-router-dom";
import { AuthIntroSplash } from "../components/AuthIntroSplash";
import { AuthSplashVisual } from "../components/AuthSplashVisual";
import { BRAND_LOGO } from "../lib/brand";
import { useAuth } from "../context/AuthContext";

function IconMail() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 6h16v12H4V6zm0 0l8 7 8-7"
      />
    </svg>
  );
}

function IconLock() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 11V8a5 5 0 0110 0v3M6 11h12v10H6V11z"
      />
    </svg>
  );
}

function IconUser() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="8" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        d="M5 20a7 7 0 0114 0"
      />
    </svg>
  );
}

function IconEye({ open }: { open: boolean }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"
      />
      <circle cx="12" cy="12" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        d="M3 3l18 18M10.5 10.7A4 4 0 0012 16a4 4 0 004.3-1.5M7.8 7.8C9.2 6.9 10.5 6.4 12 6.4c6.5 0 10 5.6 10 5.6a18.2 18.2 0 01-4.1 4.8M6.2 6.2C4.4 7.5 2.9 9.2 2 12s3.5 7 10 7c1.8 0 3.3-.5 4.6-1.2"
      />
    </svg>
  );
}

export function LoginPage() {
  const { user, signIn, signUp, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [showIntro, setShowIntro] = useState(true);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const finishIntro = useCallback(() => {
    setShowIntro(false);
  }, []);

  useEffect(() => {
    if (showIntro) {
      document.documentElement.classList.add("auth-splash-active");
      return () => document.documentElement.classList.remove("auth-splash-active");
    }
  }, [showIntro]);

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      if (mode === "login") {
        await signIn(email, password);
        navigate("/");
      } else {
        await signUp(email, password, displayName || undefined);
        setMessage("Check your email to confirm your account, then sign in.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword() {
    setError(null);
    setMessage(null);
    if (!email.trim()) {
      setError("Enter your email above, then tap Forgot password.");
      return;
    }
    setBusy(true);
    try {
      await resetPassword(email.trim());
      setMessage("Password reset link sent — check your inbox.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send reset email");
    } finally {
      setBusy(false);
    }
  }

  const splash =
    showIntro &&
    createPortal(<AuthIntroSplash onDone={finishIntro} />, document.body);

  const isLogin = mode === "login";

  return (
    <>
      {splash}
      <div className="auth-page auth-page--inspo">
        <div className="auth-page__backdrop" aria-hidden>
          <AuthSplashVisual
            className="auth-page__visual"
            imageClassName="auth-page__img"
            frameClassName="auth-page__frame"
          />
          <div className="auth-page__scrim" />
          <div className="auth-page__rings" />
        </div>

        <div className="auth-page__center">
          <div className="auth-glass-card">
            <div className="auth-glass-card__brand">
              <img src={BRAND_LOGO} alt="My Daktari" className="auth-glass-card__logo" />
            </div>

            <h1 className="auth-glass-card__title">
              {isLogin ? "Sign in with email" : "Sign up with email"}
            </h1>
            <p className="auth-glass-card__subtitle">
              {isLogin
                ? "Track meals with photos, read nutrition blogs, and get ideas that fit your goals."
                : "Create your free account to log meals, set calorie goals, and explore health tips."}
            </p>

            <form onSubmit={handleSubmit} className="auth-glass-form">
              {!isLogin && (
                <div className="auth-field">
                  <span className="auth-field__icon">
                    <IconUser />
                  </span>
                  <input
                    id="displayName"
                    className="auth-field__input"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Display name"
                    autoComplete="name"
                  />
                </div>
              )}

              <div className="auth-field">
                <span className="auth-field__icon">
                  <IconMail />
                </span>
                <input
                  id="email"
                  className="auth-field__input"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                />
              </div>

              <div className="auth-field">
                <span className="auth-field__icon">
                  <IconLock />
                </span>
                <input
                  id="password"
                  className="auth-field__input"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                />
                <button
                  type="button"
                  className="auth-field__toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <IconEye open={showPassword} />
                </button>
              </div>

              {isLogin && (
                <div className="auth-forgot-row">
                  <button
                    type="button"
                    className="auth-forgot-link"
                    onClick={handleForgotPassword}
                    disabled={busy}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {error && (
                <p className="alert alert-error auth-glass-alert" role="alert">
                  {error}
                </p>
              )}
              {message && (
                <p className="alert alert-success auth-glass-alert" role="status">
                  {message}
                </p>
              )}

              <button type="submit" className="auth-glass-submit" disabled={busy}>
                {busy ? "Please wait…" : isLogin ? "Get started" : "Create account"}
              </button>
            </form>

            <p className="auth-switch auth-glass-switch">
              {isLogin ? (
                <>
                  New here?{" "}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      setMode("signup");
                      setError(null);
                      setMessage(null);
                    }}
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      setMode("login");
                      setError(null);
                      setMessage(null);
                    }}
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

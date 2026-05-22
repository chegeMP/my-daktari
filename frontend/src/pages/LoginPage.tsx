import { FormEvent, useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Navigate, useNavigate } from "react-router-dom";
import { AuthIntroSplash } from "../components/AuthIntroSplash";
import { AuthSplashVisual } from "../components/AuthSplashVisual";
import { BRAND_LOGO } from "../lib/brand";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { user, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [showIntro, setShowIntro] = useState(true);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  const splash =
    showIntro &&
    createPortal(<AuthIntroSplash onDone={finishIntro} />, document.body);

  return (
    <>
      {splash}
    <div className="auth-page">
      <div className="auth-split">
        <div className="auth-split-visual">
          <AuthSplashVisual />
          <div className="auth-split-overlay">
            <div className="auth-brand-block">
              <img src={BRAND_LOGO} alt="My Daktari" className="auth-brand-logo" />
            </div>
            <h2>Eat well. Track smart.</h2>
            <p>Photo logging, Kenyan meal tips, and ideas that fit your calorie budget.</p>
          </div>
        </div>

        <div className="auth-split-form">
          <div className="auth-card card">
            <h1>{mode === "login" ? "Welcome back" : "Create account"}</h1>
            <p className="muted">
              Track meals with photos, read nutrition blogs, and get meal ideas.
            </p>

            <form onSubmit={handleSubmit} className="form">
              {mode === "signup" && (
                <label>
                  Display name
                  <input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                  />
                </label>
              )}
              <label>
                Email
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </label>

              {error && (
                <p className="alert alert-error" role="alert">
                  {error}
                </p>
              )}
              {message && (
                <p className="alert alert-success" role="status">
                  {message}
                </p>
              )}

              <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Sign up"}
              </button>
            </form>

            <p className="auth-switch">
              {mode === "login" ? (
                <>
                  New here?{" "}
                  <button type="button" className="link-btn" onClick={() => setMode("signup")}>
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button type="button" className="link-btn" onClick={() => setMode("login")}>
                    Sign in
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}

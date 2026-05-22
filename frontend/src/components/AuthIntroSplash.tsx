import { useEffect, useState } from "react";
import { BRAND_LOGO } from "../lib/brand";
import { AUTH_SPLASH_IMAGES } from "../lib/images";
import { optimizeImageUrl } from "../lib/imageOptimize";

const SPLASH_MS = 3200;
const ROTATE_MS = 2400;

export function AuthIntroSplash({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const rotate = window.setInterval(() => {
      setIndex((i) => (i + 1) % AUTH_SPLASH_IMAGES.length);
    }, ROTATE_MS);
    return () => window.clearInterval(rotate);
  }, []);

  useEffect(() => {
    const done = window.setTimeout(() => {
      setExiting(true);
      window.setTimeout(onDone, 500);
    }, SPLASH_MS);
    return () => window.clearTimeout(done);
  }, [onDone]);

  function skip() {
    setExiting(true);
    window.setTimeout(onDone, 400);
  }

  return (
    <div
      className={`auth-intro-splash${exiting ? " auth-intro-splash--exit" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to My Daktari"
    >
      {AUTH_SPLASH_IMAGES.map((src, i) => (
        <img
          key={src}
          src={optimizeImageUrl(src, 1280, 78)}
          alt=""
          className={`auth-intro-bg${i === index ? " auth-intro-bg--active" : ""}`}
          decoding="async"
          fetchPriority={i === 0 ? "high" : "low"}
        />
      ))}
      <div className="auth-intro-scrim" />
      <div className="auth-intro-content">
        <div className="auth-brand-block auth-brand-block--splash">
          <img src={BRAND_LOGO} alt="My Daktari" className="auth-brand-logo" />
        </div>
        <p className="auth-intro-tagline">Eat well. Track smart.</p>
        <div className="auth-intro-progress" aria-hidden>
          <span className="auth-intro-progress-bar" />
        </div>
      </div>
      <button type="button" className="auth-intro-skip btn btn-ghost" onClick={skip}>
        Skip
      </button>
    </div>
  );
}

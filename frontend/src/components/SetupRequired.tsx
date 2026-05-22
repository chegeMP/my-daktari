import { AppImage } from "./AppImage";
import { BRAND_LOGO } from "../lib/brand";
import { IMAGES } from "../lib/images";

export function SetupRequired() {
  return (
    <div className="setup-page setup-page--visual">
      <div className="setup-visual">
        <AppImage
          src={IMAGES.heroSetup}
          variant="auth"
          className="setup-visual-media"
          imgClassName="setup-visual-img"
          decorative
        />
        <div className="setup-visual-overlay">
          <img src={BRAND_LOGO} alt="My Daktari" className="setup-logo" />
          <p>Your calorie companion — almost ready.</p>
        </div>
      </div>
      <div className="setup-body">
        <div className="card setup-card">
          <h1>Setup required</h1>
          <p>
            The app needs Supabase credentials in <code>frontend/.env</code>. Without them,
            sign-in and meal tracking cannot run.
          </p>

          <ol className="setup-steps">
            <li>
              In <code>frontend</code>, copy the example file:
              <pre>copy .env.example .env</pre>
            </li>
            <li>
              Open Supabase → <strong>Project Settings → API</strong> and copy:
              <ul>
                <li>Project URL → <code>VITE_SUPABASE_URL</code></li>
                <li>anon public key → <code>VITE_SUPABASE_ANON_KEY</code></li>
              </ul>
            </li>
            <li>
              Paste into <code>frontend/.env</code> (same values as backend <code>.env</code>,
              but with <code>VITE_</code> prefixes).
            </li>
            <li>
              Restart the dev server (<kbd>Ctrl+C</kbd>, then <code>npm run dev</code>).
            </li>
          </ol>

          <p className="muted small">Example <code>frontend/.env</code>:</p>
          <pre className="setup-example">{`VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_API_URL=`}</pre>
        </div>
      </div>
    </div>
  );
}

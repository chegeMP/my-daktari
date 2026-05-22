import { FormEvent, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SettingsSection } from "../components/SettingsSection";
import { useAuth } from "../context/AuthContext";
import { useProfile } from "../context/ProfileContext";
import { useTheme, type ThemeMode } from "../context/ThemeContext";
import { api } from "../lib/api";
import {
  loadUserSettings,
  macroGramsFromCalories,
  saveUserSettings,
  type MacroSplit,
  type UserSettings,
} from "../lib/userSettings";
const GOAL_PRESETS = [1500, 1800, 2000, 2200, 2500, 3000];

const PRESET_TAGS = [
  "vegetarian",
  "high-protein",
  "low-carb",
  "local",
  "halal",
  "dairy-free",
  "gluten-free",
  "low-sugar",
  "budget",
  "breakfast",
];

function userInitials(name: string, email: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return email.slice(0, 2).toUpperCase();
}

function formatMemberSince(iso: string | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

export function ProfilePage() {
  const { accessToken, user, signOut } = useAuth();
  const { profile, loading: profileLoading, updateProfile } = useProfile();
  const { themeMode, setThemeMode } = useTheme();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [goal, setGoal] = useState("2000");
  const [prefs, setPrefs] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [userSettings, setUserSettings] = useState<UserSettings>(loadUserSettings);
  const [macroSplit, setMacroSplit] = useState<MacroSplit>(userSettings.macroSplit);
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const email = user?.email ?? "";

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.display_name ?? "");
    setGoal(String(profile.daily_calorie_goal));
    setPrefs(profile.dietary_preferences ?? []);
  }, [profile]);

  const goalNum = parseInt(goal, 10);
  const macroPreview = useMemo(
    () =>
      Number.isFinite(goalNum) && goalNum > 0
        ? macroGramsFromCalories(goalNum, macroSplit)
        : null,
    [goalNum, macroSplit],
  );

  function persistLocalSettings(next: UserSettings) {
    setUserSettings(next);
    saveUserSettings(next);
  }

  function togglePref(tag: string) {
    setPrefs((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  function addCustomTag() {
    const tag = customTag.trim().toLowerCase().replace(/\s+/g, "-");
    if (!tag || prefs.includes(tag)) {
      setCustomTag("");
      return;
    }
    setPrefs((prev) => [...prev, tag]);
    setCustomTag("");
  }

  function updateMacroSplit(key: keyof MacroSplit, value: number) {
    setMacroSplit((prev) => {
      const next = { ...prev, [key]: value };
      const total = next.protein + next.carbs + next.fat;
      if (total === 0) return prev;
      const normalized = {
        protein: Math.round((next.protein / total) * 100),
        carbs: Math.round((next.carbs / total) * 100),
        fat:
          100 -
          Math.round((next.protein / total) * 100) -
          Math.round((next.carbs / total) * 100),
      };
      persistLocalSettings({ ...userSettings, macroSplit: normalized });
      return normalized;
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!accessToken) return;
    setError(null);
    setMessage(null);
    setBusy(true);

    try {
      const cal = parseInt(goal, 10);
      if (Number.isNaN(cal) || cal < 500 || cal > 10000) {
        throw new Error("Calorie goal must be between 500 and 10,000");
      }

      await updateProfile({
        display_name: displayName.trim() || undefined,
        daily_calorie_goal: cal,
        dietary_preferences: prefs,
      });
      setMessage("Settings saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleExportMeals() {
    if (!accessToken) return;
    setExporting(true);
    setError(null);
    try {
      const meals = await api.listMeals(accessToken);
      const blob = new Blob([JSON.stringify(meals, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `my-daktari-meals-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage(`Exported ${meals.length} meals.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    } finally {
      setExporting(false);
    }
  }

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

  if (profileLoading && !profile) return <div className="loading">Loading settings…</div>;
  if (!profile) return <div className="loading">Could not load profile.</div>;

  return (
    <div className="page page--flush-top settings-page">
      <header className="settings-page__header">
        <h1 className="settings-page__title">Settings</h1>
        <p className="settings-page__subtitle muted">
          Manage your account, nutrition goals, and how My Daktari works for you.
        </p>
      </header>

      <div className="page-content settings-page__stack">
        <form onSubmit={handleSubmit} className="settings-page__form form">
          <SettingsSection
            title="Account"
            description="Your name and sign-in details."
          >
            <div className="settings-account">
              <span className="settings-account__avatar" aria-hidden>
                {userInitials(displayName, email)}
              </span>
              <div className="settings-account__fields">
                <label>
                  Display name
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    maxLength={80}
                    autoComplete="name"
                  />
                </label>
                <div className="settings-readonly">
                  <span className="settings-readonly__label">Email</span>
                  <span className="settings-readonly__value">{email}</span>
                </div>
                <div className="settings-readonly">
                  <span className="settings-readonly__label">Member since</span>
                  <span className="settings-readonly__value">
                    {formatMemberSince(user?.created_at)}
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-ghost settings-signout"
              onClick={() => setSignOutOpen(true)}
            >
              Sign out
            </button>
          </SettingsSection>

          <SettingsSection
            title="Nutrition goals"
            description="Used on your dashboard and insights."
          >
            <label>
              Daily calorie goal (kcal)
              <input
                type="number"
                min={500}
                max={10000}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g. 2000"
              />
            </label>
            <div className="goal-presets">
              <span className="goal-presets__label muted small">Quick presets</span>
              <div className="chip-group">
                {GOAL_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`chip${goalNum === preset ? " active" : ""}`}
                    onClick={() => setGoal(String(preset))}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="macro-split-settings">
              <p className="macro-split-settings__label">Target macro split</p>
              <div className="macro-split-sliders">
                <label>
                  Protein {macroSplit.protein}%
                  <input
                    type="range"
                    min={10}
                    max={50}
                    value={macroSplit.protein}
                    onChange={(e) => updateMacroSplit("protein", Number(e.target.value))}
                  />
                </label>
                <label>
                  Carbs {macroSplit.carbs}%
                  <input
                    type="range"
                    min={10}
                    max={60}
                    value={macroSplit.carbs}
                    onChange={(e) => updateMacroSplit("carbs", Number(e.target.value))}
                  />
                </label>
                <label>
                  Fat {macroSplit.fat}%
                  <input
                    type="range"
                    min={15}
                    max={50}
                    value={macroSplit.fat}
                    onChange={(e) => updateMacroSplit("fat", Number(e.target.value))}
                  />
                </label>
              </div>
              {macroPreview && (
                <p className="macro-split-preview muted small">
                  At {goalNum} kcal: ~{macroPreview.protein}g protein, ~{macroPreview.carbs}g
                  carbs, ~{macroPreview.fat}g fat
                </p>
              )}
            </div>
          </SettingsSection>

          <SettingsSection
            title="Dietary preferences"
            description="Shapes meal ideas and recommendations."
          >
            <div className="chip-group">
              {PRESET_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`chip ${prefs.includes(tag) ? "active" : ""}`}
                  onClick={() => togglePref(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
            <div className="settings-custom-tag">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                placeholder="Add custom tag"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomTag();
                  }
                }}
              />
              <button type="button" className="btn btn-secondary btn-sm" onClick={addCustomTag}>
                Add
              </button>
            </div>
          </SettingsSection>

          <SettingsSection title="Appearance" description="How the app looks on your device.">
            <div className="theme-picker" role="radiogroup" aria-label="Theme">
              {(["light", "dark", "system"] as ThemeMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  role="radio"
                  aria-checked={themeMode === mode}
                  className={`theme-picker__btn${themeMode === mode ? " is-active" : ""}`}
                  onClick={() => setThemeMode(mode)}
                >
                  {mode === "light" ? "Light" : mode === "dark" ? "Dark" : "System"}
                </button>
              ))}
            </div>
          </SettingsSection>

          <SettingsSection title="Data" description="Your meal history stays in your account.">
            <button
              type="button"
              className="btn btn-secondary btn-block"
              disabled={exporting}
              onClick={() => handleExportMeals()}
            >
              {exporting ? "Exporting…" : "Export meal history (JSON)"}
            </button>
          </SettingsSection>

          {error && <p className="alert alert-error">{error}</p>}
          {message && <p className="alert alert-success">{message}</p>}

          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? "Saving…" : "Save changes"}
          </button>
        </form>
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
    </div>
  );
}

import { FormEvent, useEffect, useRef, useState } from "react";
import { AppImage } from "../components/AppImage";
import { useNavigate } from "react-router-dom";
import { MacroDistribution } from "../components/MacroDistribution";
import { MealTypeImagePicker } from "../components/MealTypeImagePicker";
import { PageHero } from "../components/PageHero";
import { useAuth } from "../context/AuthContext";
import { useTodayNutrition } from "../context/TodayNutritionContext";
import { api } from "../lib/api";
import { compressImageForUpload } from "../lib/compressImage";
import {
  IMAGES,
  mealTypePrefix,
  type MealTypeId,
} from "../lib/images";
import { parseMacroInput } from "../lib/macroUtils";
import { loadUserSettings } from "../lib/userSettings";
import type { MealCalorieEstimate } from "../types";

const ANALYZE_TIMEOUT_MS = 30_000;

type LogMode = "photo" | "describe";

function applyEstimate(
  result: MealCalorieEstimate,
  setters: {
    setEstimate: (v: MealCalorieEstimate) => void;
    setName: (v: string) => void;
    setCalories: (v: string) => void;
    setProtein: (v: string) => void;
    setCarbs: (v: string) => void;
    setFat: (v: string) => void;
    setNotes: (v: string) => void;
  },
  extraNotes?: string,
) {
  setters.setEstimate(result);
  setters.setName(result.name);
  setters.setCalories(String(result.calories));
  setters.setProtein(result.protein_g != null ? String(result.protein_g) : "");
  setters.setCarbs(result.carbs_g != null ? String(result.carbs_g) : "");
  setters.setFat(result.fat_g != null ? String(result.fat_g) : "");
  const parts = [result.notes, extraNotes].filter(Boolean);
  setters.setNotes(parts.join(" — "));
}

export function LogMealPage() {
  const { accessToken } = useAuth();
  const { invalidateTodaySummary } = useTodayNutrition();
  const navigate = useNavigate();
  const [logMode, setLogMode] = useState<LogMode>("photo");
  const [description, setDescription] = useState("");
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [notes, setNotes] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<MealCalorieEstimate | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [mealType, setMealType] = useState<MealTypeId | "">(
    () => loadUserSettings().defaultMealType,
  );
  const analyzeId = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const setters = {
    setEstimate,
    setName,
    setCalories,
    setProtein,
    setCarbs,
    setFat,
    setNotes,
  };

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function cancelAnalysis() {
    abortRef.current?.abort();
    abortRef.current = null;
    setAnalyzing(false);
    setCompressing(false);
  }

  function switchMode(mode: LogMode) {
    if (mode === logMode) return;
    cancelAnalysis();
    setLogMode(mode);
    setError(null);
    setEstimate(null);
    setManualMode(mode === "describe");
    if (mode === "describe") {
      setImage(null);
      if (preview) URL.revokeObjectURL(preview);
      setPreview(null);
    }
  }

  async function onImageChange(file: File | null) {
    cancelAnalysis();
    setImage(file);
    setEstimate(null);
    setManualMode(false);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);

    if (!file || !accessToken) return;

    const id = ++analyzeId.current;
    setError(null);
    const quickPreview = URL.createObjectURL(file);
    setPreview(quickPreview);
    setCompressing(true);

    let compressed: File;
    try {
      compressed = await compressImageForUpload(file);
      if (id !== analyzeId.current) {
        URL.revokeObjectURL(quickPreview);
        return;
      }
      setImage(compressed);
      URL.revokeObjectURL(quickPreview);
      setPreview(URL.createObjectURL(compressed));
    } catch {
      setError("Could not process image. Try another photo or describe your meal instead.");
      setCompressing(false);
      return;
    }

    if (id !== analyzeId.current) return;
    setCompressing(false);
    setAnalyzing(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), ANALYZE_TIMEOUT_MS);

    try {
      const result = await api.estimateCalories(accessToken, compressed, controller.signal);
      if (id !== analyzeId.current) return;
      applyEstimate(result, setters);
    } catch (err) {
      if (id !== analyzeId.current) return;
      if (err instanceof Error && err.name === "AbortError") {
        setError("Analysis cancelled or timed out. Enter details manually or describe your meal.");
      } else {
        setError(err instanceof Error ? err.message : "Could not estimate calories");
      }
      setManualMode(true);
    } finally {
      window.clearTimeout(timeout);
      if (id === analyzeId.current) {
        setAnalyzing(false);
        abortRef.current = null;
      }
    }
  }

  async function onDescribeEstimate() {
    if (!accessToken) return;
    const text = description.trim();
    if (text.length < 3) {
      setError("Describe your meal in a few words (e.g. ugali, sukuma, and grilled chicken).");
      return;
    }

    cancelAnalysis();
    const id = ++analyzeId.current;
    setError(null);
    setAnalyzing(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), ANALYZE_TIMEOUT_MS);

    try {
      const result = await api.estimateCaloriesFromDescription(
        accessToken,
        text,
        controller.signal,
      );
      if (id !== analyzeId.current) return;
      applyEstimate(result, setters, text);
      setManualMode(true);
    } catch (err) {
      if (id !== analyzeId.current) return;
      if (err instanceof Error && err.name === "AbortError") {
        setError("Estimation timed out. Adjust your description or enter calories manually.");
      } else {
        const msg = err instanceof Error ? err.message : "Could not estimate from description";
        setError(
          msg.includes("405") || msg.toLowerCase().includes("method not allowed")
            ? "API needs a restart. Stop the old server on port 8001, then run: .venv\\Scripts\\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001"
            : msg,
        );
      }
    } finally {
      window.clearTimeout(timeout);
      if (id === analyzeId.current) {
        setAnalyzing(false);
        abortRef.current = null;
      }
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!accessToken) return;
    setError(null);
    setBusy(true);

    try {
      const cal = parseInt(calories, 10);
      if (Number.isNaN(cal) || cal < 0) throw new Error("Enter a valid calorie amount");
      const mealName = `${mealTypePrefix(mealType)}${name.trim()}`;
      if (!name.trim()) throw new Error("Enter a meal name");

      const proteinVal = protein ? parseFloat(protein) : undefined;
      const carbsVal = carbs ? parseFloat(carbs) : undefined;
      const fatVal = fat ? parseFloat(fat) : undefined;

      let mealNotes = notes.trim() || undefined;
      if (logMode === "describe" && description.trim() && !mealNotes?.includes(description.trim())) {
        mealNotes = mealNotes
          ? `${mealNotes} — ${description.trim()}`
          : description.trim();
      }

      if (image && logMode === "photo") {
        const form = new FormData();
        form.append("name", mealName);
        form.append("calories", String(cal));
        if (proteinVal != null && !Number.isNaN(proteinVal)) form.append("protein_g", String(proteinVal));
        if (carbsVal != null && !Number.isNaN(carbsVal)) form.append("carbs_g", String(carbsVal));
        if (fatVal != null && !Number.isNaN(fatVal)) form.append("fat_g", String(fatVal));
        if (mealNotes) form.append("notes", mealNotes);
        form.append("image", image);
        await api.createMealWithPhoto(accessToken, form);
      } else {
        await api.createMeal(accessToken, {
          name: mealName,
          calories: cal,
          protein_g: proteinVal,
          carbs_g: carbsVal,
          fat_g: fatVal,
          notes: mealNotes,
        });
      }
      invalidateTodaySummary();
      navigate("/", {
        state: {
          mealLogged: {
            name: mealName,
            calories: cal,
            protein_g: proteinVal ?? 0,
            carbs_g: carbsVal ?? 0,
            fat_g: fatVal ?? 0,
          },
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save meal");
    } finally {
      setBusy(false);
    }
  }

  const showFields =
    logMode === "describe" || manualMode || estimate != null || !image;
  const proteinG = parseMacroInput(protein);
  const carbsG = parseMacroInput(carbs);
  const fatG = parseMacroInput(fat);
  const caloriesNum = parseInt(calories, 10);
  const hasMacroPreview = proteinG > 0 || carbsG > 0 || fatG > 0;
  const showMacroHints = loadUserSettings().showMacroHints;
  const canSave = showFields && (logMode === "describe" ? name.trim() && calories : true);

  return (
    <div className="page page--flush-top log-meal-page">
      <PageHero
        title="Log a meal"
        subtitle="Add a photo for a quick estimate, or describe what you ate — no camera needed."
        image={IMAGES.heroLog}
      />

      <div className="page-content log-meal-layout">
      <form onSubmit={handleSubmit} className="panel form log-form">
        <MealTypeImagePicker
          value={mealType}
          onChange={(id) => setMealType(id)}
        />

        <div className="log-mode-tabs" role="tablist" aria-label="How to log">
          <button
            type="button"
            role="tab"
            aria-selected={logMode === "photo"}
            className={`log-mode-tab${logMode === "photo" ? " is-active" : ""}`}
            onClick={() => switchMode("photo")}
          >
            Photo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={logMode === "describe"}
            className={`log-mode-tab${logMode === "describe" ? " is-active" : ""}`}
            onClick={() => switchMode("describe")}
          >
            Describe meal
          </button>
        </div>

        {logMode === "photo" ? (
          <label className={`upload-zone${preview ? "" : " upload-zone--empty"}`}>
            {preview ? (
              <AppImage
                src={preview}
                alt="Meal photo preview"
                variant="preview"
                className="upload-preview-frame"
                imgClassName="upload-preview"
              />
            ) : (
              <>
                <AppImage
                  src={IMAGES.mealPlaceholder}
                  alt=""
                  variant="preview"
                  className="upload-zone-bg-frame"
                  imgClassName="upload-zone-bg"
                  decorative
                />
                <span className="upload-zone-prompt">
                  <span className="upload-zone-label">Add a photo</span>
                  <span className="muted small">Optional — or switch to Describe meal</span>
                </span>
              </>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={analyzing || compressing}
              onChange={(e) => onImageChange(e.target.files?.[0] ?? null)}
            />
          </label>
        ) : (
          <div className="describe-meal-block">
            <label>
              What did you eat?
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="e.g. Two chapati, half plate of beef stew with sukuma, and black tea with milk"
                disabled={analyzing}
              />
            </label>
            <p className="muted small">
              Be specific about portions — we&apos;ll estimate calories and macros from your description.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-block"
              disabled={analyzing || description.trim().length < 3}
              onClick={() => onDescribeEstimate()}
            >
              {analyzing ? "Estimating…" : "Estimate from description"}
            </button>
          </div>
        )}

        {(compressing || analyzing) && (
          <div
            className="estimate-banner analyzing"
            role="status"
            aria-live="polite"
            aria-busy="true"
          >
            <span className="spinner" aria-hidden />
            <div>
              <p className="analyzing-title">
                {compressing
                  ? "Preparing photo…"
                  : logMode === "describe"
                    ? "Estimating from your description…"
                    : "Estimating calories…"}
              </p>
              <p className="muted small">
                {logMode === "describe"
                  ? "Usually a few seconds."
                  : "Usually 3–12 seconds with a clear photo."}
              </p>
            </div>
            {analyzing && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={cancelAnalysis}>
                Cancel
              </button>
            )}
          </div>
        )}

        {estimate && !analyzing && !compressing && (
          <div className="estimate-banner">
            <p className="estimate-kcal">
              <strong>{estimate.calories}</strong> kcal estimated
            </p>
            <p className="muted small">
              AI confidence: {estimate.confidence}
              {estimate.notes ? ` — ${estimate.notes}` : ""}
            </p>
            <MacroDistribution
              protein={estimate.protein_g ?? 0}
              carbs={estimate.carbs_g ?? 0}
              fat={estimate.fat_g ?? 0}
              calories={estimate.calories}
              title="Nutrient distribution"
              compact
            />
          </div>
        )}

        {showFields && (
          <>
            <label>
              Meal name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Lunch — ugali & sukuma"
              />
            </label>

            <label>
              Calories (kcal)
              <input
                type="number"
                required
                min={0}
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                placeholder="400"
              />
            </label>

            <div className="macro-row">
              <label>
                Protein (g)
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  placeholder="—"
                />
              </label>
              <label>
                Carbs (g)
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                  placeholder="—"
                />
              </label>
              <label>
                Fat (g)
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={fat}
                  onChange={(e) => setFat(e.target.value)}
                  placeholder="—"
                />
              </label>
            </div>

            {showMacroHints &&
              (hasMacroPreview || (Number.isFinite(caloriesNum) && caloriesNum > 0)) && (
              <div className="macro-preview-panel">
                <MacroDistribution
                  protein={proteinG}
                  carbs={carbsG}
                  fat={fatG}
                  calories={Number.isFinite(caloriesNum) ? caloriesNum : undefined}
                  title="Nutrient distribution"
                />
              </div>
            )}

            <label>
              Notes (optional)
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="Portion size, restaurant, etc."
              />
            </label>
          </>
        )}

        {!showFields && image && logMode === "photo" && (
          <p className="muted small center">Waiting for AI estimate…</p>
        )}

        {error && (
          <p className="alert alert-error" role="alert">
            {error}
          </p>
        )}

        {canSave && (
          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={busy || analyzing || compressing}
          >
            {busy ? "Saving…" : "Save meal"}
          </button>
        )}

        {logMode === "photo" && !manualMode && image && !estimate && !analyzing && !compressing && (
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => setManualMode(true)}
          >
            Skip AI — enter manually
          </button>
        )}

        {logMode === "describe" && !estimate && !analyzing && (
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => setManualMode(true)}
          >
            Enter calories manually
          </button>
        )}
      </form>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { AppImage } from "../components/AppImage";
import { EmptyState } from "../components/EmptyState";
import { PageHero } from "../components/PageHero";
import { Skeleton } from "../components/Skeleton";
import { useAuth } from "../context/AuthContext";
import { useTodayNutrition } from "../context/TodayNutritionContext";
import { api } from "../lib/api";
import { FoodGallery } from "../components/FoodGallery";
import { FOOD_GALLERY, IMAGES, mealImageUrl } from "../lib/images";
import type { Meal } from "../types";

export function MealsPage() {
  const { accessToken } = useAuth();
  const { invalidateTodaySummary } = useTodayNutrition();
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Meal | null>(null);
  const [editName, setEditName] = useState("");
  const [editCal, setEditCal] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      setMeals(await api.listMeals(accessToken));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load meals");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [accessToken]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return meals;
    return meals.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        (m.notes?.toLowerCase().includes(q) ?? false),
    );
  }, [meals, query]);

  async function remove(id: string) {
    if (!accessToken || !confirm("Delete this meal?")) return;
    await api.deleteMeal(accessToken, id);
    invalidateTodaySummary();
    setMeals((prev) => prev.filter((m) => m.id !== id));
    if (editing?.id === id) setEditing(null);
  }

  function openEdit(m: Meal) {
    setEditing(m);
    setEditName(m.name);
    setEditCal(String(m.calories));
  }

  async function saveEdit() {
    if (!accessToken || !editing) return;
    setSaving(true);
    try {
      const cal = parseInt(editCal, 10);
      if (Number.isNaN(cal)) throw new Error("Invalid calories");
      const updated = await api.updateMeal(accessToken, editing.id, {
        name: editName.trim(),
        calories: cal,
      });
      setMeals((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      invalidateTodaySummary();
      setEditing(null);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (error) return <p className="alert alert-error">{error}</p>;

  return (
    <div className="page page--flush-top">
      <PageHero
        title="Meal history"
        subtitle="Search, edit, or remove meals you've logged."
        image={IMAGES.heroMeals}
      />

      <div className="page-content">
        <div className="toolbar panel">
          <label className="search-label">
            <span className="sr-only">Search meals</span>
            <input
              type="search"
              className="search-input"
              placeholder="Search by name or notes…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <span className="muted small">
            {filtered.length} meal{filtered.length === 1 ? "" : "s"}
          </span>
        </div>

        {meals.length > 0 && (
          <FoodGallery
            images={FOOD_GALLERY.slice(0, 5)}
            title="Your food log"
            className="food-gallery-wrap--in-content"
          />
        )}

        {loading ? (
          <ul className="history-list history-list--loading" aria-busy="true" aria-label="Loading meals">
            {Array.from({ length: 5 }, (_, i) => (
              <li key={i} className="panel history-row history-row--skeleton">
                <Skeleton className="history-skeleton-thumb" />
                <div className="history-row-body">
                  <Skeleton className="history-skeleton-title" />
                  <Skeleton className="history-skeleton-meta" />
                  <Skeleton lines={2} />
                </div>
              </li>
            ))}
          </ul>
        ) : filtered.length === 0 ? (
          <EmptyState
            title={meals.length === 0 ? "No meals yet" : "No matches"}
            description={
              meals.length === 0
                ? "Your logged meals will appear here with photos when you add them."
                : "Try a different search term."
            }
            image={meals.length === 0 ? IMAGES.heroMeals : undefined}
          />
        ) : (
          <ul className="history-list">
            {filtered.map((m, i) => (
              <li key={m.id} className="panel history-row">
                <AppImage
                  src={mealImageUrl(m, i)}
                  alt={m.name}
                  variant="thumbLg"
                  className="meal-thumb-frame history-thumb history-thumb--lg"
                  decorative={!m.image_url}
                />
                <div className="history-row-body">
                <div className="history-row-main">
                  <strong className="history-row-name">{m.name}</strong>
                  <span className="history-row-kcal">{m.calories} kcal</span>
                </div>
                <time className="muted small">{new Date(m.logged_at).toLocaleString()}</time>
                {m.notes && <p className="muted small history-row-notes">{m.notes}</p>}
                <div className="history-row-actions">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => openEdit(m)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm danger-text"
                    onClick={() => remove(m.id)}
                  >
                    Delete
                  </button>
                </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {editing && (
        <div className="modal-backdrop" role="presentation" onClick={() => setEditing(null)}>
          <div className="modal panel" role="dialog" onClick={(e) => e.stopPropagation()}>
            <h2>Edit meal</h2>
            <label>
              Name
              <input value={editName} onChange={(e) => setEditName(e.target.value)} />
            </label>
            <label>
              Calories
              <input
                type="number"
                min={0}
                value={editCal}
                onChange={(e) => setEditCal(e.target.value)}
              />
            </label>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" disabled={saving} onClick={saveEdit}>
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

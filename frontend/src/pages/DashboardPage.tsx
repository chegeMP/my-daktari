import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AppImage } from "../components/AppImage";
import { CalorieRing } from "../components/CalorieRing";
import { MacroBars } from "../components/MacroBars";
import { MacroDistribution } from "../components/MacroDistribution";
import { PageHero } from "../components/PageHero";
import { Skeleton } from "../components/Skeleton";
import { StatCard } from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import { useDisplayName } from "../context/ProfileContext";
import { api } from "../lib/api";
import { FoodGallery } from "../components/FoodGallery";
import { ImageMosaic } from "../components/ImageMosaic";
import { EmptyState } from "../components/EmptyState";
import {
  DASHBOARD_BENTO,
  DASHBOARD_BENTO_LABELS,
  DASHBOARD_GALLERY,
  DASHBOARD_STAT_IMAGES,
  IMAGES,
  mealImageUrl,
} from "../lib/images";
import type { Meal, TodayNutritionSummary } from "../types";

type LoggedMealFlash = {
  name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function DashboardPage() {
  const { accessToken } = useAuth();
  const displayName = useDisplayName();
  const location = useLocation();
  const [loggedFlash] = useState<LoggedMealFlash | null>(() => {
    const s = location.state as { mealLogged?: LoggedMealFlash } | null;
    return s?.mealLogged ?? null;
  });
  const [summary, setSummary] = useState<TodayNutritionSummary | null>(null);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingMeals, setLoadingMeals] = useState(true);

  useEffect(() => {
    if (!accessToken) return;
    setError(null);
    setLoadingSummary(true);
    setLoadingMeals(true);

    api
      .todayNutrition(accessToken)
      .then((s) => setSummary(s))
      .catch((e) => {
        const msg = e instanceof Error ? e.message : "Failed to load";
        if (msg.includes("token") || msg.includes("401")) {
          setError(`${msg} Try signing out and signing in again.`);
        } else if (
          msg.toLowerCase().includes("not found") ||
          msg.toLowerCase().includes("network") ||
          msg.toLowerCase().includes("fetch") ||
          msg.toLowerCase().includes("failed to fetch")
        ) {
          setError(
            "Cannot reach the API. In the project folder run: .venv\\Scripts\\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001",
          );
        } else {
          setError(msg);
        }
      })
      .finally(() => setLoadingSummary(false));

    api
      .listMeals(accessToken, todayIsoDate())
      .then(setMeals)
      .catch(() => setMeals([]))
      .finally(() => setLoadingMeals(false));
  }, [accessToken]);

  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error card" role="alert">
          {error}
          <p className="muted small">Check that the API is running and .env is configured.</p>
        </div>
      </div>
    );
  }

  const goal = summary?.daily_goal ?? 2000;
  const total = summary?.total_calories ?? 0;
  const mealCount = summary?.meal_count ?? 0;
  const remaining = summary?.remaining_calories ?? goal;

  return (
    <div className="page page--flush-top dashboard-page">
      <PageHero
        title={`Good day, ${displayName}`}
        subtitle="Meals you logged today."
        image={IMAGES.heroDashboard}
      />

      <div className="page-content dashboard-page__content">
        {loggedFlash && loggedFlash.calories > 0 && (
          <div className="panel meal-logged-flash dashboard-flash" role="status">
            <div className="dashboard-flash__visual" aria-hidden>
              <AppImage
                src={IMAGES.lunch}
                variant="gallery"
                className="dashboard-flash__img-frame"
                imgClassName="dashboard-flash__img"
                decorative
              />
            </div>
            <div className="dashboard-flash__body">
              <p className="meal-logged-flash-title">
                <strong>{loggedFlash.name}</strong> saved · {loggedFlash.calories} kcal
              </p>
              <MacroDistribution
                protein={loggedFlash.protein_g}
                carbs={loggedFlash.carbs_g}
                fat={loggedFlash.fat_g}
                calories={loggedFlash.calories}
                title="Nutrient distribution"
                compact
              />
            </div>
          </div>
        )}

        <section className="stats-row dashboard-stats" aria-label="Today's summary">
          {loadingSummary ? (
            <>
              <Skeleton className="skeleton-stat" />
              <Skeleton className="skeleton-stat" />
              <Skeleton className="skeleton-stat" />
              <Skeleton className="skeleton-stat" />
            </>
          ) : (
            <>
              <StatCard
                label="Eaten today"
                value={`${total} kcal`}
                accent="green"
                image={DASHBOARD_STAT_IMAGES.green}
              />
              <StatCard
                label="Remaining"
                value={`${remaining} kcal`}
                accent="blue"
                image={DASHBOARD_STAT_IMAGES.blue}
              />
              <StatCard
                label="Meals logged"
                value={mealCount}
                accent="amber"
                image={DASHBOARD_STAT_IMAGES.amber}
              />
              <StatCard
                label="Daily goal"
                value={`${goal} kcal`}
                accent="rose"
                image={DASHBOARD_STAT_IMAGES.rose}
              />
            </>
          )}
        </section>

        <ImageMosaic
          images={DASHBOARD_BENTO}
          labels={DASHBOARD_BENTO_LABELS}
          layout="bento"
          className="dashboard-bento"
        />

        <section className="dashboard-visual-strip" aria-label="Wellness">
          <AppImage
            src={IMAGES.active}
            variant="hero"
            className="dashboard-visual-strip__media"
            imgClassName="dashboard-visual-strip__img"
            decorative
          />
          <div className="dashboard-visual-strip__overlay">
            <p className="dashboard-visual-strip__title">Fuel your day with intention</p>
            <p className="dashboard-visual-strip__sub">
              Log meals, watch your macros, and build habits that stick.
            </p>
          </div>
        </section>

        <FoodGallery
          images={DASHBOARD_GALLERY}
          title="Today's inspiration"
          className="food-gallery-wrap--dashboard"
        />

        <div className="dashboard-grid dashboard-grid--meals">
          <section
            className="panel highlight-card dashboard-panel-visual dashboard-panel-visual--ring"
            aria-labelledby="calorie-ring-heading"
          >
            <div className="dashboard-panel-visual__bg" aria-hidden>
              <AppImage
                src={IMAGES.vegetables}
                variant="gallery"
                className="dashboard-panel-visual__frame"
                imgClassName="dashboard-panel-visual__img"
                decorative
              />
            </div>
            <div className="dashboard-panel-visual__content">
              <h2 id="calorie-ring-heading" className="card-heading">
                Calorie progress
              </h2>
              {loadingSummary ? (
                <div className="skeleton-ring-wrap" aria-busy="true">
                  <Skeleton className="skeleton-ring" />
                </div>
              ) : (
                <CalorieRing
                  total={total}
                  goal={goal}
                  label={`Goal: ${goal} kcal · ${mealCount} meals`}
                />
              )}
            </div>
          </section>

          <section
            className="panel dashboard-panel-visual dashboard-panel-visual--macros"
            aria-labelledby="macros-heading"
          >
            <div className="dashboard-panel-visual__bg" aria-hidden>
              <AppImage
                src={IMAGES.snack}
                variant="gallery"
                className="dashboard-panel-visual__frame"
                imgClassName="dashboard-panel-visual__img"
                decorative
              />
            </div>
            <div className="dashboard-panel-visual__content">
              <h2 id="macros-heading" className="card-heading">
                Today&apos;s macros
              </h2>
              {loadingSummary ? (
                <Skeleton lines={3} />
              ) : (
                <>
                  <MacroDistribution
                    protein={summary?.protein_g ?? 0}
                    carbs={summary?.carbs_g ?? 0}
                    fat={summary?.fat_g ?? 0}
                    calories={total}
                    title="Nutrient distribution"
                  />
                  <MacroBars
                    protein={summary?.protein_g ?? 0}
                    carbs={summary?.carbs_g ?? 0}
                    fat={summary?.fat_g ?? 0}
                  />
                </>
              )}
            </div>
          </section>

          <section
            className="panel dashboard-meals-panel dashboard-meals-panel--visual"
            aria-labelledby="today-meals-heading"
          >
            <div className="dashboard-meals-panel__head">
              <h2 id="today-meals-heading" className="card-heading">
                Today&apos;s meals
              </h2>
              {!loadingMeals && meals.length > 0 && (
                <div className="dashboard-meals-panel__thumbs" aria-hidden>
                  {meals.slice(0, 4).map((m, i) => (
                    <AppImage
                      key={m.id}
                      src={mealImageUrl(m, i)}
                      variant="thumbLg"
                      className="dashboard-meals-panel__thumb"
                      decorative
                    />
                  ))}
                </div>
              )}
            </div>

            {loadingMeals ? (
              <Skeleton lines={4} />
            ) : meals.length === 0 ? (
              <EmptyState
                title="No meals logged today"
                description="Use Log meal in the sidebar to add breakfast, lunch, dinner, or a snack."
                image={IMAGES.mealPlaceholder}
              />
            ) : (
              <ul className="meal-list meal-list--dashboard">
                {meals.map((m, i) => (
                  <li key={m.id} className="meal-item meal-item--detail meal-item--visual">
                    <AppImage
                      src={mealImageUrl(m, i)}
                      alt={m.name}
                      variant="thumbLg"
                      className="meal-thumb-frame meal-thumb-frame--dashboard"
                      decorative={!m.image_url}
                    />
                    <div className="meal-item-body">
                      <div className="meal-item-head">
                        <strong className="meal-item-name">{m.name}</strong>
                        <span className="meal-item-kcal">{m.calories} kcal</span>
                      </div>
                      <time className="muted small meal-item-time">
                        {new Date(m.logged_at).toLocaleTimeString(undefined, {
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </time>
                      {(m.protein_g != null || m.carbs_g != null || m.fat_g != null) && (
                        <p className="muted small meal-item-macros">
                          P {m.protein_g ?? 0}g · C {m.carbs_g ?? 0}g · F {m.fat_g ?? 0}g
                        </p>
                      )}
                      {m.notes && <p className="muted small meal-item-notes">{m.notes}</p>}
                      <MacroDistribution
                        protein={m.protein_g ?? 0}
                        carbs={m.carbs_g ?? 0}
                        fat={m.fat_g ?? 0}
                        calories={m.calories}
                        compact
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

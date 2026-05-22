import { useEffect, useState } from "react";
import { FoodGallery } from "../components/FoodGallery";
import { ImageMosaic } from "../components/ImageMosaic";
import { PageHero } from "../components/PageHero";
import { PageSection } from "../components/PageSection";
import { StatCard } from "../components/StatCard";
import { WeeklyChart } from "../components/WeeklyChart";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { FOOD_GALLERY, IMAGES, INSIGHTS_MOSAIC } from "../lib/images";
import type { WeeklySummary } from "../types";

export function InsightsPage() {
  const { accessToken } = useAuth();
  const [week, setWeek] = useState<WeeklySummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!accessToken) return;
    api
      .weekSummary(accessToken)
      .then(setWeek)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"));
  }, [accessToken]);

  if (error) return <p className="alert alert-error card">{error}</p>;
  if (!week) {
    return (
      <div className="page">
        <div className="loading" aria-busy="true">
          Loading insights…
        </div>
      </div>
    );
  }

  return (
    <div className="page page--flush-top">
      <PageHero
        title="Your week"
        subtitle="Track patterns, streaks, and daily totals at a glance."
        image={IMAGES.heroInsights}
      />

      <div className="page-content">
        <section className="stats-row" aria-label="Weekly summary">
          <StatCard label="7-day average" value={`${week.average_calories} kcal`} accent="green" />
          <StatCard
            label="Logging streak"
            value={`${week.streak_days} day${week.streak_days === 1 ? "" : "s"}`}
            hint="Consecutive days with meals logged"
            accent="amber"
          />
          <StatCard label="Meals this week" value={week.total_meals} accent="blue" />
          <StatCard label="Daily goal" value={`${week.goal} kcal`} accent="rose" />
        </section>

        <ImageMosaic
          images={INSIGHTS_MOSAIC}
          labels={["Stay active", "Your week", "Evening meals", "Hydrate"]}
          className="page-visual-mosaic"
        />

        <FoodGallery
          images={FOOD_GALLERY.slice(0, 6)}
          title="Foods you've been tracking"
          className="food-gallery-wrap--in-content"
        />

        <PageSection
          id="weekly-chart"
          title="Calories by day"
          description="Coral bars mean you went over your daily goal."
        >
          <div className="panel chart-panel">
            <WeeklyChart days={week.days} goal={week.goal} />
          </div>
        </PageSection>
      </div>
    </div>
  );
}

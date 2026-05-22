import { useEffect, useState } from "react";
import { CalorieAreaChart } from "../components/analytics/CalorieAreaChart";
import { AnalyticsMetricCard } from "../components/analytics/AnalyticsMetricCard";
import { DonutChart } from "../components/analytics/DonutChart";
import { MacroRadarChart } from "../components/analytics/MacroRadarChart";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { halfPeriodTrend, onGoalPercent } from "../lib/analyticsUtils";
import type { AnalyticsSummary } from "../types";

const PERIODS = [
  { days: 7, label: "Last 7 days" },
  { days: 14, label: "Last 14 days" },
  { days: 30, label: "Last 30 days" },
] as const;

const MEAL_COLORS: Record<string, string> = {
  breakfast: "#7c5cfc",
  lunch: "#60a5fa",
  dinner: "#f472b6",
  snack: "#fbbf24",
  other: "#94a3b8",
};

export function AnalyticsPage() {
  const { accessToken } = useAuth();
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["days"]>(30);
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    api
      .analytics(accessToken, period)
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load analytics"))
      .finally(() => setLoading(false));
  }, [accessToken, period]);

  if (error) {
    return (
      <div className="page page-content">
        <p className="alert alert-error card">{error}</p>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="page analytics-dashboard analytics-dashboard--loading page-content">
        <div className="loading" aria-busy="true">
          Loading analytics…
        </div>
      </div>
    );
  }

  const daysNoLog = data.period_days - data.days_logged;
  const logged = data.days_on_goal + data.days_over_goal;
  const successPct = onGoalPercent(data.days_on_goal, logged);
  const periodLabel = PERIODS.find((p) => p.days === period)?.label ?? `${period} days`;

  const mealSegments = data.meal_types
    .filter((m) => m.total_calories > 0)
    .map((m) => ({
      value: m.total_calories,
      color: MEAL_COLORS[m.type] ?? MEAL_COLORS.other,
      label: m.label,
      detail: `${m.meal_count} meals · ${m.total_calories} kcal`,
    }));

  return (
    <div className="page analytics-dashboard page-content">
      <header className="analytics-dashboard__header">
        <div>
          <h1 className="analytics-dashboard__title">Analytics</h1>
          <p className="analytics-dashboard__subtitle muted">
            Calorie trends, goal adherence, and meal patterns
          </p>
        </div>
        <label className="dash-select-wrap">
          <span className="sr-only">Time period</span>
          <select
            className="dash-select"
            value={period}
            onChange={(e) => setPeriod(Number(e.target.value) as (typeof PERIODS)[number]["days"])}
          >
            {PERIODS.map((p) => (
              <option key={p.days} value={p.days}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </header>

      <section className="dash-metrics" aria-label="Summary">
        <AnalyticsMetricCard
          icon="calories"
          tone="purple"
          label="Daily average"
          value={`${data.average_calories} kcal`}
          trend={halfPeriodTrend(data.days, (d) => d.total_calories, "kcal")}
        />
        <AnalyticsMetricCard
          icon="meals"
          tone="blue"
          label="Meals logged"
          value={data.total_meals}
          trend={`${data.days_logged} active days in ${periodLabel.toLowerCase()}`}
        />
        <AnalyticsMetricCard
          icon="days"
          tone="pink"
          label="Days logged"
          value={data.days_logged}
          trend={halfPeriodTrend(data.days, (d) => d.meal_count, "meals")}
        />
        <AnalyticsMetricCard
          icon="goal"
          tone="amber"
          label="On track"
          value={`${successPct}%`}
          trend={`${data.days_on_goal} of ${logged} logged days at or under goal`}
        />
      </section>

      <div className="analytics-dashboard__grid">
        <section className="dash-widget" aria-labelledby="goal-donut-title">
          <div className="dash-widget__head">
            <h2 id="goal-donut-title">Goal adherence</h2>
            <span className="dash-widget__badge">{periodLabel}</span>
          </div>
          <DonutChart
            centerTop={`${successPct}%`}
            centerBottom="On track"
            segments={[
              {
                value: data.days_on_goal,
                color: "#7c5cfc",
                label: "On or under goal",
                detail: `${data.days_on_goal} days`,
              },
              {
                value: data.days_over_goal,
                color: "#f472b6",
                label: "Over goal",
                detail: `${data.days_over_goal} days`,
              },
              {
                value: daysNoLog,
                color: "#e2e8f0",
                label: "No meals logged",
                detail: `${daysNoLog} days`,
              },
            ]}
          />
        </section>

        <section className="dash-widget" aria-labelledby="meal-mix-title">
          <div className="dash-widget__head">
            <h2 id="meal-mix-title">Calories by meal type</h2>
            <span className="dash-widget__badge">Distribution</span>
          </div>
          {mealSegments.length > 0 ? (
            <DonutChart
              centerTop={`${data.total_meals}`}
              centerBottom="Meals"
              segments={mealSegments}
            />
          ) : (
            <p className="muted">Log meals with types to see distribution.</p>
          )}
        </section>

        <section className="dash-widget dash-widget--wide" aria-labelledby="calorie-area-title">
          <div className="dash-widget__head">
            <div>
              <h2 id="calorie-area-title">Calorie trend</h2>
              <p className="dash-widget__desc muted">Daily intake vs your {data.goal} kcal goal</p>
            </div>
            <span className="dash-widget__badge">{periodLabel}</span>
          </div>
          <CalorieAreaChart days={data.days} goal={data.goal} />
        </section>

        <section className="dash-widget" aria-labelledby="macro-radar-title">
          <div className="dash-widget__head">
            <h2 id="macro-radar-title">Macro balance</h2>
            <span className="dash-widget__badge">Period total</span>
          </div>
          <MacroRadarChart
            protein={data.total_protein_g}
            carbs={data.total_carbs_g}
            fat={data.total_fat_g}
          />
          <ul className="dash-macro-summary">
            <li>
              <span className="dash-macro-summary__dot protein" /> Protein{" "}
              <strong>{Math.round(data.total_protein_g)}g</strong>
            </li>
            <li>
              <span className="dash-macro-summary__dot carbs" /> Carbs{" "}
              <strong>{Math.round(data.total_carbs_g)}g</strong>
            </li>
            <li>
              <span className="dash-macro-summary__dot fat" /> Fat{" "}
              <strong>{Math.round(data.total_fat_g)}g</strong>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}

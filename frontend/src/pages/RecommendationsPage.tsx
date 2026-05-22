import { useEffect, useState } from "react";
import { AppImage } from "../components/AppImage";
import { PageHero } from "../components/PageHero";
import { Skeleton } from "../components/Skeleton";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { FoodGallery } from "../components/FoodGallery";
import { FOOD_GALLERY, IMAGES, ideaImageUrl } from "../lib/images";
import type { MealRecommendation } from "../types";

export function RecommendationsPage() {
  const { accessToken } = useAuth();
  const [ideas, setIdeas] = useState<MealRecommendation[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    api
      .getRecommendations(accessToken)
      .then(setIdeas)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, [accessToken]);

  if (error) return <p className="alert alert-error">{error}</p>;

  return (
    <div className="page page--flush-top">
      <PageHero
        title="Meal ideas"
        subtitle="Suggestions based on how many calories you have left today."
        image={IMAGES.heroLog}
      />

      <div className="page-content">
        {!loading && ideas.length > 0 && (
          <FoodGallery
            images={FOOD_GALLERY.slice(2, 7)}
            title="Ideas for your next meal"
            className="food-gallery-wrap--in-content"
          />
        )}

        <ul className="recommendation-list recommendation-list--visual">
          {loading ? (
            Array.from({ length: 4 }, (_, i) => (
              <li key={i} className="panel recommendation-item recommendation-item--skeleton" aria-hidden>
                <Skeleton className="recommendation-skeleton-thumb" />
                <div className="recommendation-body">
                  <Skeleton className="recommendation-skeleton-title" />
                  <Skeleton lines={2} />
                  <div className="recommendation-skeleton-tags">
                    <Skeleton className="recommendation-skeleton-tag" />
                    <Skeleton className="recommendation-skeleton-tag" />
                  </div>
                </div>
              </li>
            ))
          ) : (
            ideas.map((idea, i) => (
              <li key={idea.title} className="panel recommendation-item">
                <AppImage
                  src={ideaImageUrl(i)}
                  alt=""
                  variant="thumbLg"
                  className="recommendation-thumb recommendation-thumb--lg"
                  decorative
                />
                <div className="recommendation-body">
                  <div className="recommendation-head">
                    <h2>{idea.title}</h2>
                    <span className="kcal-pill">~{idea.estimated_calories} kcal</span>
                  </div>
                  <p className="recommendation-desc">{idea.description}</p>
                  {idea.tags.length > 0 && (
                    <ul className="tag-row" aria-label="Tags">
                      {idea.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}

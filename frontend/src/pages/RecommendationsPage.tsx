import { useEffect, useState } from "react";
import { AppImage } from "../components/AppImage";
import { PageHero } from "../components/PageHero";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { FoodGallery } from "../components/FoodGallery";
import { FOOD_GALLERY, IMAGES, ideaImageUrl } from "../lib/images";
import type { MealRecommendation } from "../types";

export function RecommendationsPage() {
  const { accessToken } = useAuth();
  const [ideas, setIdeas] = useState<MealRecommendation[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!accessToken) return;
    api
      .getRecommendations(accessToken)
      .then(setIdeas)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"));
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
        <FoodGallery
          images={FOOD_GALLERY.slice(2, 7)}
          title="Ideas for your next meal"
          className="food-gallery-wrap--in-content"
        />

        <ul className="recommendation-list recommendation-list--visual">
          {ideas.map((idea, i) => (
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
          ))}
        </ul>
      </div>
    </div>
  );
}

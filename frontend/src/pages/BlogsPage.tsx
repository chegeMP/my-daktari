import { useEffect, useState } from "react";
import { BlogMagazineCard } from "../components/BlogMagazineCard";
import { PageHero } from "../components/PageHero";
import { api } from "../lib/api";
import { IMAGES } from "../lib/images";
import type { BlogPostListItem } from "../types";

export function BlogsPage() {
  const [posts, setPosts] = useState<BlogPostListItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .listBlogs()
      .then(setPosts)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load blogs"))
      .finally(() => setLoading(false));
  }, []);

  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error card">
          {error}
          <p className="muted small">Run the Supabase migrations and ensure the API .env is set.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page page--flush-top blogs-page blogs-page--magazine">
      <PageHero
        title="Nutrition blogs"
        subtitle="Evidence-informed guides on calories, Kenyan meals, weight wellness, and everyday eating."
        image={IMAGES.heroBlogs}
      />

      <section className="blogs-page__content page-content" aria-label="Articles">
        {loading ? (
          <p className="muted loading">Loading articles…</p>
        ) : posts.length === 0 ? (
          <div className="panel">
            <p className="muted">
              No articles published yet. Run{" "}
              <code>supabase/migrations/004_health_blogs.sql</code> in the Supabase SQL Editor.
            </p>
          </div>
        ) : (
          <ul className="blog-masonry">
            {posts.map((post, index) => (
              <li key={post.id} className="blog-masonry__item">
                <BlogMagazineCard post={post} index={index} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

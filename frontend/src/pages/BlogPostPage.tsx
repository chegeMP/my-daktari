import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AppImage } from "../components/AppImage";
import { api } from "../lib/api";
import { blogReadMinutes, renderBlogParagraph, splitBlogContent } from "../lib/blogContent";
import { blogCoverUrl } from "../lib/images";
import type { BlogPost } from "../types";

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    api
      .getBlog(slug)
      .then(setPost)
      .catch((e) => setError(e instanceof Error ? e.message : "Post not found"));
  }, [slug]);

  if (error) return <p className="alert alert-error">{error}</p>;
  if (!post) return <div className="loading">Loading…</div>;

  const blocks = splitBlogContent(post.content);
  const cover = blogCoverUrl(post.slug, post.cover_image_url);

  return (
    <article className="page page--flush-top">
      <div className="article-hero">
        <AppImage
          src={cover}
          alt={post.title}
          variant="cover"
          className="article-hero-media"
          imgClassName="article-hero-img"
          priority
        />
        <div className="article-hero-overlay">
          <Link to="/blogs" className="text-link text-link--light">
            ← Back to blogs
          </Link>
          <h1>{post.title}</h1>
          {post.excerpt && <p className="article-hero-excerpt">{post.excerpt}</p>}
          <p className="article-meta">
            {post.published_at && (
              <time className="article-date" dateTime={post.published_at}>
                {new Date(post.published_at).toLocaleDateString(undefined, {
                  dateStyle: "long",
                })}
              </time>
            )}
            <span className="article-read-time">{blogReadMinutes(post.content)} min read</span>
          </p>
        </div>
      </div>

      <div className="card article-body article-body--rich">
        {blocks.map((block, i) => renderBlogParagraph(block, i))}
      </div>
    </article>
  );
}

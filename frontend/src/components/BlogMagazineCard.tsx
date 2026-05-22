import { Link } from "react-router-dom";
import { BRAND_LOGO } from "../lib/brand";
import { BlogCardCover } from "./BlogCardCover";
import { blogCardVariant, blogCategory, type BlogCardVariant } from "../lib/blogCategories";
import type { BlogPostListItem } from "../types";

function CardFooter({ post }: { post: BlogPostListItem }) {
  return (
    <footer className="blog-magazine-card__footer">
      <span className="blog-magazine-card__author">
        <img src={BRAND_LOGO} alt="My Daktari" className="blog-magazine-card__avatar" />
      </span>
      <span className="blog-magazine-card__read">
        <span className="blog-magazine-card__clock" aria-hidden>
          ◷
        </span>
        {post.read_minutes} min read
      </span>
    </footer>
  );
}

function CategoryTag({
  label,
  accent,
  trending,
}: {
  label: string;
  accent: string;
  trending?: boolean;
}) {
  if (trending) {
    return (
      <span className="blog-magazine-card__trending">
        <span className="blog-magazine-card__trending-icon" aria-hidden>
          ↗
        </span>
        Trending
      </span>
    );
  }
  return (
    <span className={`blog-magazine-card__tag blog-magazine-card__tag--${accent}`}>{label}</span>
  );
}

export function BlogMagazineCard({
  post,
  index,
  variant: variantProp,
}: {
  post: BlogPostListItem;
  index: number;
  variant?: BlogCardVariant;
}) {
  const variant = variantProp ?? blogCardVariant(index);
  const { label, accent } = blogCategory(post.slug);
  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  if (variant === "hero") {
    return (
      <Link
        to={`/blogs/${post.slug}`}
        className={`blog-magazine-card blog-magazine-card--hero blog-magazine-card--${accent}`}
      >
        <div className="blog-magazine-card__media blog-magazine-card__media--tall">
          <BlogCardCover slug={post.slug} coverUrl={post.cover_image_url} index={index} />
          <div className="blog-magazine-card__overlay">
            <CategoryTag label={label} accent={accent} />
            <h2 className="blog-magazine-card__title blog-magazine-card__title--overlay">
              {post.title}
            </h2>
          </div>
        </div>
        {post.excerpt && <p className="blog-magazine-card__excerpt">{post.excerpt}</p>}
        <CardFooter post={post} />
      </Link>
    );
  }

  if (variant === "accent") {
    return (
      <Link
        to={`/blogs/${post.slug}`}
        className={`blog-magazine-card blog-magazine-card--accent blog-magazine-card--accent-visual blog-magazine-card--${accent}`}
      >
        <div className="blog-magazine-card__media blog-magazine-card__media--accent">
          <BlogCardCover slug={post.slug} coverUrl={post.cover_image_url} index={index} />
          <div className="blog-magazine-card__overlay blog-magazine-card__overlay--accent">
            <span className="blog-magazine-card__tag blog-magazine-card__tag--on-dark">{label}</span>
            <h2 className="blog-magazine-card__title blog-magazine-card__title--quote">{post.title}</h2>
            {post.excerpt && (
              <p className="blog-magazine-card__excerpt blog-magazine-card__excerpt--light">
                {post.excerpt}
              </p>
            )}
            <span className="blog-magazine-card__btn">Read article</span>
            {date && <time className="blog-magazine-card__date">{date}</time>}
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "trending") {
    return (
      <Link
        to={`/blogs/${post.slug}`}
        className={`blog-magazine-card blog-magazine-card--trending blog-magazine-card--${accent}`}
      >
        <div className="blog-magazine-card__media">
          <BlogCardCover slug={post.slug} coverUrl={post.cover_image_url} index={index} />
        </div>
        <CategoryTag label={label} accent={accent} trending />
        <h2 className="blog-magazine-card__title">{post.title}</h2>
        <CardFooter post={post} />
      </Link>
    );
  }

  return (
    <Link
      to={`/blogs/${post.slug}`}
      className={`blog-magazine-card blog-magazine-card--standard blog-magazine-card--${accent}`}
    >
      <div className="blog-magazine-card__media">
        <BlogCardCover slug={post.slug} coverUrl={post.cover_image_url} index={index} />
      </div>
      <CategoryTag label={label} accent={accent} />
      <h2 className="blog-magazine-card__title">{post.title}</h2>
      {post.excerpt && <p className="blog-magazine-card__excerpt">{post.excerpt}</p>}
      <CardFooter post={post} />
    </Link>
  );
}

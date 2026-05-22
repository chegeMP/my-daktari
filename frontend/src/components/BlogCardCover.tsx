import { useEffect, useState } from "react";
import { blogCoverUrl, BLOG_COVERS, IMAGES } from "../lib/images";
import { optimizeImageUrl } from "../lib/imageOptimize";

function coverSrc(slug: string, dbUrl: string | null): string {
  return optimizeImageUrl(blogCoverUrl(slug, dbUrl), 560, 75);
}

function coverFallback(slug: string): string {
  return optimizeImageUrl(BLOG_COVERS[slug] || IMAGES.heroBlogs, 560, 75);
}

export function BlogCardCover({
  slug,
  coverUrl,
}: {
  slug: string;
  coverUrl: string | null;
}) {
  const primary = coverSrc(slug, coverUrl);
  const fallback = coverFallback(slug);
  const [src, setSrc] = useState(primary);

  useEffect(() => {
    setSrc(primary);
  }, [primary]);

  return (
    <div className="blog-card-cover-wrap blog-magazine-card__cover">
      <img
        src={src}
        alt=""
        className="blog-card-cover blog-magazine-card__cover-img"
        loading="lazy"
        decoding="async"
        onError={() => {
          if (src !== fallback) setSrc(fallback);
        }}
      />
    </div>
  );
}

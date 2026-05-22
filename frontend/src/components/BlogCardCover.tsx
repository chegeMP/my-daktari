import { useEffect, useMemo, useState } from "react";
import { blogCoverUrl, BLOG_COVER_POOL } from "../lib/images";
import { optimizeImageUrl } from "../lib/imageOptimize";

function coverSrc(slug: string, coverUrl: string | null, index: number): string {
  return optimizeImageUrl(blogCoverUrl(slug, coverUrl, index), 560, 75);
}

function fallbackChain(slug: string, index: number, primary: string): string[] {
  const start = index % BLOG_COVER_POOL.length;
  const rotated = [
    ...BLOG_COVER_POOL.slice(start),
    ...BLOG_COVER_POOL.slice(0, start),
  ];
  return rotated
    .map((url) => optimizeImageUrl(url, 560, 75))
    .filter((url) => url !== primary);
}

export function BlogCardCover({
  slug,
  coverUrl,
  index = 0,
}: {
  slug: string;
  coverUrl: string | null;
  index?: number;
}) {
  const primary = useMemo(() => coverSrc(slug, coverUrl, index), [slug, coverUrl, index]);
  const fallbacks = useMemo(() => fallbackChain(slug, index, primary), [slug, index, primary]);
  const [srcIndex, setSrcIndex] = useState(0);

  const srcList = useMemo(() => {
    const list = [primary, ...fallbacks.filter((u) => u !== primary)];
    return [...new Set(list)];
  }, [primary, fallbacks]);

  const src = srcList[srcIndex] ?? primary;

  useEffect(() => {
    setSrcIndex(0);
  }, [slug, coverUrl, index, primary]);

  return (
    <div className="blog-card-cover-wrap blog-magazine-card__cover">
      <img
        src={src}
        alt=""
        className="blog-card-cover blog-magazine-card__cover-img"
        loading="lazy"
        decoding="async"
        onError={() => {
          setSrcIndex((i) => (i < srcList.length - 1 ? i + 1 : i));
        }}
      />
    </div>
  );
}

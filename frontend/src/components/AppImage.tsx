import { useMemo, useState } from "react";
import {
  getImageSources,
  type ImageSources,
  type ImageVariant,
} from "../lib/imageOptimize";

type AppImageProps = {
  src: string;
  alt?: string;
  variant?: ImageVariant;
  className?: string;
  imgClassName?: string;
  /** LCP / above-the-fold — eager load + high fetch priority */
  priority?: boolean;
  /** Decorative — empty alt */
  decorative?: boolean;
};

export function AppImage({
  src,
  alt = "",
  variant = "card",
  className = "",
  imgClassName = "",
  priority = false,
  decorative = false,
}: AppImageProps) {
  const sources = useMemo(() => getImageSources(src, variant), [src, variant]);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const frameClass = [
    "img-frame",
    `img-frame--${variant}`,
    loaded ? "is-loaded" : "",
    failed ? "is-error" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const imgClass = ["app-image", imgClassName].filter(Boolean).join(" ");

  return (
    <div className={frameClass}>
      {sources.placeholder && !failed && (
        <img
          src={sources.placeholder}
          alt=""
          aria-hidden
          className="app-image-placeholder"
          decoding="async"
        />
      )}
      <AppImageTag
        sources={sources}
        alt={decorative ? "" : alt}
        className={imgClass}
        priority={priority}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
      {failed && <span className="app-image-fallback" aria-hidden />}
    </div>
  );
}

function AppImageTag({
  sources,
  alt,
  className,
  priority,
  onLoad,
  onError,
}: {
  sources: ImageSources;
  alt: string;
  className: string;
  priority: boolean;
  onLoad: () => void;
  onError: () => void;
}) {
  return (
    <img
      src={sources.src}
      srcSet={sources.srcSet}
      sizes={sources.sizes}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      onLoad={onLoad}
      onError={onError}
    />
  );
}

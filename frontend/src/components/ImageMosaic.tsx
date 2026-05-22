import { AppImage } from "./AppImage";

export function ImageMosaic({
  images,
  labels,
  className = "",
  layout = "grid",
}: {
  images: readonly string[];
  labels?: readonly string[];
  className?: string;
  layout?: "grid" | "bento";
}) {
  return (
    <div
      className={`image-mosaic image-mosaic--${layout}${className ? ` ${className}` : ""}`}
      role="img"
      aria-label="Healthy meal inspiration"
    >
      {images.map((src, i) => (
        <div key={`${src}-${i}`} className="image-mosaic-cell">
          <AppImage
            src={src}
            alt={labels?.[i] ?? ""}
            variant="gallery"
            className="image-mosaic-frame"
            imgClassName="image-mosaic-img"
            decorative={!labels?.[i]}
          />
          {labels?.[i] && <span className="image-mosaic-label">{labels[i]}</span>}
        </div>
      ))}
    </div>
  );
}

import { AppImage } from "./AppImage";

export function FoodGallery({
  images,
  title,
  className = "",
}: {
  images: readonly string[];
  title?: string;
  className?: string;
}) {
  return (
    <section className={`food-gallery-wrap${className ? ` ${className}` : ""}`}>
      {title && <h2 className="food-gallery-title">{title}</h2>}
      <div className="food-gallery" aria-label={title ? undefined : "Food photos"}>
        {images.map((src, i) => (
          <AppImage
            key={`${src}-${i}`}
            src={src}
            variant="gallery"
            className="food-gallery-cell"
            imgClassName="food-gallery-item"
            decorative
          />
        ))}
      </div>
    </section>
  );
}

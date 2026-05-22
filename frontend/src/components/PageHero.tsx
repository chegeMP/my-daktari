import { AppImage } from "./AppImage";

export function PageHero({
  title,
  subtitle,
  image,
  children,
}: {
  title: string;
  subtitle?: string;
  image: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="page-hero" aria-label={title}>
      <AppImage
        src={image}
        variant="hero"
        className="page-hero-media"
        imgClassName="page-hero-bg"
        priority
        decorative
      />
      <div className="page-hero-overlay" />
      <div className="page-hero-content">
        <h1>{title}</h1>
        {subtitle && <p className="page-hero-sub">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}

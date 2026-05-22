export type ImageVariant =
  | "hero"
  | "thumb"
  | "thumbLg"
  | "card"
  | "cover"
  | "auth"
  | "gallery"
  | "empty"
  | "preview";

const PRESETS: Record<
  ImageVariant,
  { widths: number[]; sizes: string; quality: number }
> = {
  hero: { widths: [640, 960, 1280, 1600], sizes: "100vw", quality: 75 },
  thumb: { widths: [48, 96], sizes: "48px", quality: 72 },
  thumbLg: { widths: [72, 144], sizes: "72px", quality: 72 },
  card: { widths: [280, 560], sizes: "(max-width: 640px) 100vw, 280px", quality: 75 },
  cover: { widths: [640, 960, 1280], sizes: "100vw", quality: 78 },
  auth: { widths: [480, 720, 1080], sizes: "(max-width: 900px) 100vw, 50vw", quality: 75 },
  gallery: { widths: [140, 280], sizes: "140px", quality: 72 },
  empty: { widths: [200, 400], sizes: "200px", quality: 70 },
  preview: { widths: [400, 800], sizes: "(max-width: 560px) 100vw, 400px", quality: 80 },
};

export function isOptimizableRemote(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host === "images.unsplash.com";
  } catch {
    return false;
  }
}

/** Resize/compress params for Unsplash (and similar CDN query APIs). */
export function optimizeImageUrl(
  url: string,
  width: number,
  quality = 75,
): string {
  if (!isOptimizableRemote(url)) return url;
  try {
    const parsed = new URL(url);
    parsed.searchParams.set("w", String(Math.round(width)));
    parsed.searchParams.set("q", String(quality));
    parsed.searchParams.set("auto", "format");
    parsed.searchParams.set("fit", "crop");
    parsed.searchParams.set("fm", "webp");
    return parsed.toString();
  } catch {
    return url;
  }
}

export type ImageSources = {
  src: string;
  srcSet?: string;
  sizes?: string;
  placeholder?: string;
};

export function getImageSources(
  src: string,
  variant: ImageVariant = "card",
): ImageSources {
  const preset = PRESETS[variant];
  const mainW = preset.widths[preset.widths.length - 1];

  if (!isOptimizableRemote(src)) {
    return { src };
  }

  const srcSet = preset.widths
    .map((w) => `${optimizeImageUrl(src, w, preset.quality)} ${w}w`)
    .join(", ");

  return {
    src: optimizeImageUrl(src, mainW, preset.quality),
    srcSet,
    sizes: preset.sizes,
    placeholder: optimizeImageUrl(src, 32, 35),
  };
}

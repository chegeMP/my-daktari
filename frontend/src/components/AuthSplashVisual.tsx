import { useEffect, useState } from "react";
import { AppImage } from "./AppImage";
import { AUTH_SPLASH_IMAGES } from "../lib/images";

const ROTATE_MS = 5500;

type Props = {
  className?: string;
  imageClassName?: string;
  frameClassName?: string;
};

export function AuthSplashVisual({
  className = "",
  imageClassName = "auth-split-img",
  frameClassName = "auth-split-media",
}: Props) {
  const images = AUTH_SPLASH_IMAGES;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % images.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [images.length]);

  return (
    <div className={`auth-dynamic-visual${className ? ` ${className}` : ""}`} aria-hidden>
      {images.map((src, i) => (
        <AppImage
          key={src}
          src={src}
          variant="auth"
          className={`${frameClassName} auth-dynamic-slide${
            i === index ? " auth-dynamic-slide--active" : ""
          }`}
          imgClassName={imageClassName}
          priority={i === 0}
          decorative
        />
      ))}
    </div>
  );
}

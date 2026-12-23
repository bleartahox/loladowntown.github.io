import Image from "next/image";
import type { ArtKey } from "@/types/content";

/** URL of a static placeholder scene (scripts/build-art.mjs) */
export const artSrc = (art?: ArtKey | null) => `/art/${art ?? "checker"}.svg`;

/**
 * Real photographs of Lola (cut from the owner's Instagram, public/images/)
 * that stand in for each placeholder scene. Swap for full-resolution originals when available.
 */
export const ART_PHOTOS: Record<ArtKey, string> = {
  "arch-day": "/images/interior/bar-day.jpg",
  "arch-night": "/images/night/speaker-lamp.jpg",
  "door-day": "/images/entrance/yellow-door-day.jpg",
  "door-night": "/images/night/bar-through-door.jpg",
  "cocktail-pink": "/images/cocktails/pink-highball.jpg",
  "cocktail-red": "/images/cocktails/pink-and-red.jpg",
  "food-flash": "/images/food/night-bites.jpg",
  "food-brunch": "/images/food/salads-overhead.jpg",
  "food-plate": "/images/food/tacos-lamp.jpg",
  mosaic: "/images/interior/mosaics.jpg",
  speaker: "/images/night/door-night.jpg",
  takeaway: "/images/takeaway/bag-yellow-door.jpg",
  checker: "/images/interior/bar-day.jpg",
  "event-sax": "/images/night/speaker-lamp.jpg",
  "event-dj": "/images/night/bar-through-door.jpg",
  "event-live": "/images/night/door-night.jpg",
};

/** Real photo for a scene key, falling back to the bar interior. */
export const artPhoto = (art?: ArtKey | null) => ART_PHOTOS[art ?? "checker"];

interface PhotoProps {
  src?: string | null;
  art?: ArtKey | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Start loading right away (no lazy-load) without the high fetch priority of `priority`. */
  eager?: boolean;
  /** Shown on placeholder artwork so nobody mistakes it for photography */
  placeholderLabel?: string;
  zoom?: boolean;
  parallax?: boolean;
}

/**
 * Photograph frame. Renders an optimised next/image when a photo exists;
 * otherwise an art-directed SVG scene (static file), clearly tagged as a placeholder.
 */
export function Photo({
  src,
  art,
  alt,
  className = "",
  sizes = "100vw",
  priority = false,
  eager = false,
  placeholderLabel,
  zoom = false,
  parallax = false,
}: PhotoProps) {
  const inner = parallax ? "parallax" : "";
  src = src || (art ? artPhoto(art) : null);
  return (
    <div className={`frame ${zoom ? "frame-zoom" : ""} ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} loading={priority ? undefined : eager ? "eager" : undefined} className={`object-cover ${inner}`} quality={80} />
      ) : (
        <>
          {/* Placeholder art is a cached static SVG file: no DOM or hydration cost */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={artSrc(art)}
            alt={alt}
            decoding="async"
            loading={priority || eager ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            className={`art absolute inset-0 h-full w-full object-cover ${inner}`}
          />
          {placeholderLabel && <span className="placeholder-tag">{placeholderLabel}</span>}
        </>
      )}
    </div>
  );
}

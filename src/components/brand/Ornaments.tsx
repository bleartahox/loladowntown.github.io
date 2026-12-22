/**
 * Small Mediterranean ornaments (30–80px): sprig, lemon, leaf, star,
 * crescent, sun, glasses, shell, arrow. Linework uses currentColor so they
 * follow Lola (ink) and Lolita (cream). Every stroked element has
 * pathLength=1 for the [data-draw] reveal.
 */
import { leafPath, star4, svgBase, type ArtProps } from "./art-geometry";

export { Seashell as Shell, MartiniOlive as Martini, WineGlass, Sun, Moon, HandArrow } from "./Illustrations";

/** Olive sprig: one bent stem, five leaves, two olives. */
export function Sprig({ className, title }: ArtProps) {
  const leaves = [
    [34, 70, -120],
    [40, 62, -30],
    [50, 52, -125],
    [58, 44, -35],
    [68, 34, -110],
  ] as const;
  return (
    <svg viewBox="0 0 100 100" strokeWidth={2} {...svgBase(className, title)}>
      <path pathLength={1} d="M18 88 C 34 70, 52 50, 82 18" />
      {leaves.map(([x, y, a]) => (
        <path key={`${x}${y}`} pathLength={1} d={leafPath(x, y, a, 22, 6)} />
      ))}
      <ellipse cx="44" cy="78" rx="5" ry="6.5" transform="rotate(-25 44 78)" style={{ fill: "var(--art-olive, #626749)" }} stroke="none" />
      <ellipse cx="62" cy="60" rx="4.5" ry="6" transform="rotate(-25 62 60)" style={{ fill: "var(--art-olive, #626749)" }} stroke="none" />
    </svg>
  );
}

/** Lemon with a leaf. */
export function Lemon({ className, title }: ArtProps) {
  return (
    <svg viewBox="0 0 100 100" strokeWidth={2} {...svgBase(className, title)}>
      <path
        style={{ fill: "var(--art-yellow, #E9B900)" }}
        pathLength={1}
        d="M14 58 C 12 50, 18 46, 24 44 C 34 28, 62 24, 78 38 C 84 40, 90 44, 88 52 C 92 62, 82 74, 66 78 C 48 84, 26 78, 20 66 C 14 66, 12 62, 14 58 Z"
      />
      <path pathLength={1} d="M30 56 C 40 62, 58 64, 72 56" opacity=".55" />
      <path pathLength={1} d="M70 34 C 74 22, 84 14, 96 14 C 92 26, 82 34, 70 34 Z" style={{ fill: "var(--art-olive, #626749)" }} />
    </svg>
  );
}

/** Single botanical leaf with a curved midrib. */
export function Leaf({ className, title }: ArtProps) {
  return (
    <svg viewBox="0 0 100 100" strokeWidth={2} {...svgBase(className, title)}>
      <path pathLength={1} d="M14 86 C 18 46, 46 16, 88 12 C 84 54, 56 84, 14 86 Z" />
      <path pathLength={1} d="M14 86 C 36 64, 56 42, 80 20" />
      <path pathLength={1} d="M34 66 L 30 50 M46 54 L 44 36 M58 42 L 58 26 M42 62 L 58 62 M54 50 L 70 48" opacity=".6" />
    </svg>
  );
}

/** Four-point hand-drawn star. Filled: it twinkles with the .twinkle class. */
export function Star({ className, title, color }: ArtProps & { color?: string }) {
  return (
    <svg viewBox="0 0 40 40" {...svgBase(className, title)} stroke="none">
      <path d={star4(20, 20, 18, 0.16)} style={{ fill: color ?? "currentColor" }} />
    </svg>
  );
}

/** Thin crescent moon. */
export function Crescent({ className, title }: ArtProps) {
  return (
    <svg viewBox="0 0 60 60" strokeWidth={2} {...svgBase(className, title)}>
      <path pathLength={1} d="M34 6 A 24 24 0 1 0 54 40 A 19 19 0 1 1 34 6 Z" style={{ fill: "var(--art-yellow, #E9B900)" }} />
    </svg>
  );
}

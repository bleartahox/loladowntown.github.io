/** Geometry helpers shared by the original Lola illustrations. */

export type ArtProps = { className?: string; title?: string };

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Accessible SVG defaults: decorative (aria-hidden) unless a title is given. */
export const svgBase = (className = "", title?: string) => ({
  className,
  fill: "none" as const,
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  ...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const, focusable: "false" as const }),
});

/** Almond-shaped leaf from (x, y) pointing at `deg`, `len` long, `w` half-width. */
export function leafPath(x: number, y: number, deg: number, len: number, w: number): string {
  const a = (deg * Math.PI) / 180;
  const tx = x + Math.cos(a) * len;
  const ty = y + Math.sin(a) * len;
  const mx = x + Math.cos(a) * len * 0.5;
  const my = y + Math.sin(a) * len * 0.5;
  const nx = -Math.sin(a) * w;
  const ny = Math.cos(a) * w;
  return `M${r1(x)} ${r1(y)} Q${r1(mx + nx)} ${r1(my + ny)} ${r1(tx)} ${r1(ty)} Q${r1(mx - nx)} ${r1(my - ny)} ${r1(x)} ${r1(y)}Z`;
}

/** Four-point sparkle. `pinch` (0–0.5) controls how thin the arms are. */
export function star4(cx: number, cy: number, r: number, pinch = 0.14): string {
  const p = r * pinch;
  return (
    `M${r1(cx)} ${r1(cy - r)} Q${r1(cx + p)} ${r1(cy - p)} ${r1(cx + r)} ${r1(cy)} ` +
    `Q${r1(cx + p)} ${r1(cy + p)} ${r1(cx)} ${r1(cy + r)} ` +
    `Q${r1(cx - p)} ${r1(cy + p)} ${r1(cx - r)} ${r1(cy)} ` +
    `Q${r1(cx - p)} ${r1(cy - p)} ${r1(cx)} ${r1(cy - r)}Z`
  );
}

/** Deterministic pseudo-random sequence (stable between server and client). */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Jagged starburst polygon, like a screen-printed poster sticker. */
export function burstPath(cx: number, cy: number, spikes: number, inner: number, outer: number, seed = 7): string {
  const rnd = seeded(seed);
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2 + (rnd() - 0.5) * 0.08;
    const r = i % 2 === 0 ? outer * (0.82 + rnd() * 0.3) : inner * (0.9 + rnd() * 0.2);
    pts.push(`${r1(cx + Math.cos(a) * r)} ${r1(cy + Math.sin(a) * r)}`);
  }
  return `M${pts.join(" L")}Z`;
}

/** A loose olive-tree canopy: leaves scattered around a centre. */
export function canopy(cx: number, cy: number, rx: number, ry: number, count: number, seed: number): string[] {
  const rnd = seeded(seed);
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const t = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd());
    const x = cx + Math.cos(t) * rx * d;
    const y = cy + Math.sin(t) * ry * d;
    out.push(leafPath(x, y, (t * 180) / Math.PI + (rnd() - 0.5) * 50, 10 + rnd() * 6, 3.2));
  }
  return out;
}

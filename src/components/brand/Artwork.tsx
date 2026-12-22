/**
 * LOLA ARTWORK: original editorial illustrations, drawn for the site.
 *
 *  LolaWoman     day muse: continuous-line portrait, closed eyes, olive branch
 *  LolitaWoman   night muse: profile, coupe glass, crescent moon, stars
 *  Muse          the two muses in one frame; crossfades with Lola/Lolita mode
 *  YellowDoor    the entrance: yellow frame, circle-metal leaf, olive trees, chairs
 *  CocktailArt   vintage coupe, lemon peel, olive, stars
 *  EspressoSun   espresso cup, saucer, steam and a Mediterranean sun
 *  NightPoster   screen-printed saxophone collage (no dates, no names)
 *  BarArch       the lit bottle arch behind the bar
 *
 * Linework is currentColor (ink by day, cream by night). Paper/accent fills
 * use --art-* custom properties with fallbacks (globals.css) so the art adapts
 * to both modes. Every stroked element has pathLength=1 for [data-draw].
 * Static copies are exported to public/illustrations/ by
 * scripts/build-illustrations.mjs.
 */
import { burstPath, canopy, leafPath, seeded, star4, svgBase, type ArtProps } from "./art-geometry";

const C = {
  yellow: "var(--art-yellow, #E9B900)",
  ivory: "var(--art-paper, #F5F1E8)",
  blush: "var(--art-blush, #F2DED1)",
  midnight: "#111110",
  amber: "#EAA329",
  blue: "#254DF5",
  olive: "var(--art-olive, #626749)",
  pink: "#EEA8BD",
  cream: "#F5F1E8",
};
const fill = (f: string) => ({ style: { fill: f } });
const stroke = (s: string) => ({ style: { stroke: s } });

/* ───────────────────────────── 01 · THE LOLA WOMAN ───────────────────────────── */
export function LolaWoman({ className, title, framed = true }: ArtProps & { framed?: boolean }) {
  const branchLeaves = [
    [168, 94, -100],
    [182, 90, 15],
    [204, 82, -95],
    [220, 74, 10],
    [242, 64, -90],
    [260, 54, 5],
    [284, 40, -80],
  ] as const;
  return (
    <svg viewBox="0 0 400 520" strokeWidth={2.2} {...svgBase(className, title)}>
      {framed && <path d="M20 520 V200 A180 180 0 0 1 380 200 V520 Z" stroke="none" {...fill(C.blush)} />}
      <circle cx="88" cy="128" r="22" stroke="none" {...fill(C.yellow)} />
      {/* hair */}
      <path pathLength={1} d="M112 172 C104 112 150 64 210 62 C268 60 312 100 314 160 C316 214 296 262 300 312 C304 352 330 380 352 404" />
      <path pathLength={1} d="M128 162 C150 122 196 106 238 118 C270 128 290 152 292 186" />
      <path pathLength={1} d="M112 172 C96 232 86 300 62 350 C50 378 46 406 58 432" />
      <path pathLength={1} d="M150 86 C120 100 104 130 106 160" />
      <path pathLength={1} d="M232 72 C236 38 278 22 306 40 C332 58 324 98 296 102 C276 104 262 90 270 74 C278 60 298 64 298 78" />
      {/* olive branch tucked in the hair */}
      <path pathLength={1} d="M146 102 C196 86 248 62 306 24" />
      {branchLeaves.map(([x, y, a]) => (
        <path key={`${x}`} pathLength={1} d={leafPath(x, y, a, 28, 7)} />
      ))}
      <ellipse cx="200" cy="102" rx="7" ry="9" transform="rotate(-20 200 102)" stroke="none" {...fill(C.olive)} />
      <ellipse cx="246" cy="82" rx="6.5" ry="8.5" transform="rotate(-20 246 82)" stroke="none" {...fill(C.olive)} />
      {/* brow line into the nose: one gesture */}
      <path pathLength={1} d="M128 194 C146 178 172 176 190 188 C196 208 198 238 192 260 C189 270 197 276 208 272" />
      <path pathLength={1} d="M222 186 C238 176 262 178 276 192" />
      {/* closed eyes */}
      <path pathLength={1} d="M140 216 C150 226 170 227 180 216" />
      <path pathLength={1} d="M146 222 L141 229 M157 226 L155 234 M169 226 L170 234 M177 221 L181 228" strokeWidth={1.6} />
      <path pathLength={1} d="M222 216 C232 227 252 227 262 216" />
      <path pathLength={1} d="M227 221 L223 228 M237 226 L236 234 M249 226 L250 234 M258 222 L263 229" strokeWidth={1.6} />
      <ellipse cx="156" cy="262" rx="18" ry="9" stroke="none" {...fill(C.pink)} opacity=".45" />
      <ellipse cx="252" cy="262" rx="18" ry="9" stroke="none" {...fill(C.pink)} opacity=".45" />
      {/* lips */}
      <path pathLength={1} d="M178 298 C188 291 196 293 202 297 C208 293 218 291 228 298" />
      <path pathLength={1} d="M183 300 C192 312 215 312 225 301" />
      {/* face, ear, earring */}
      <path pathLength={1} d="M112 172 C104 222 112 282 140 320 C160 346 184 356 204 356 C232 354 262 330 280 296 C292 270 296 232 292 200" />
      <path pathLength={1} d="M292 236 C306 238 308 270 294 284" />
      <circle pathLength={1} cx="296" cy="302" r="12" strokeWidth={2.6} {...stroke("#E9B900")} />
      {/* neck and shoulders */}
      <path pathLength={1} d="M172 350 C174 382 168 412 150 442 C118 456 82 472 50 500" />
      <path pathLength={1} d="M250 340 C248 372 256 404 276 434 C312 448 348 466 374 496" />
      <path pathLength={1} d="M170 458 C198 470 228 468 254 452" />
    </svg>
  );
}

/* ──────────────────────────── 02 · THE LOLITA WOMAN ──────────────────────────── */
export function LolitaWoman({ className, title, framed = true }: ArtProps & { framed?: boolean }) {
  return (
    <svg viewBox="0 0 400 520" strokeWidth={2.2} {...svgBase(className, title)} style={{ color: C.cream }}>
      {framed && <path d="M20 520 V200 A180 180 0 0 1 380 200 V520 Z" stroke="none" fill={C.midnight} />}
      <path pathLength={1} d="M80 340 A150 150 0 0 1 290 130" strokeWidth={5} {...stroke(C.blue)} />
      <path d="M318 84 A26 26 0 0 0 318 136 A36 36 0 0 1 318 84 Z" stroke="none" fill="#E9B900" />
      <path className="twinkle" d={star4(250, 70, 10)} stroke="none" fill={C.cream} />
      <path d={star4(356, 176, 6)} stroke="none" fill={C.cream} />
      <path className="twinkle" d={star4(362, 250, 9)} stroke="none" fill="#E9B900" />
      <path d={star4(56, 236, 6)} stroke="none" fill={C.cream} />
      <path className="twinkle" d={star4(62, 420, 9)} stroke="none" fill={C.blue} />
      {/* hair: waves and curls */}
      <path pathLength={1} d="M214 150 C192 116 148 106 116 124 C78 146 72 200 92 242 C106 270 128 290 136 336" />
      <path pathLength={1} d="M204 132 C174 120 136 132 118 168" />
      <path pathLength={1} d="M116 124 C92 100 56 112 50 146 C46 174 68 194 90 184" />
      <path pathLength={1} d="M92 242 C70 252 60 280 74 300" />
      <path pathLength={1} d="M110 200 C100 222 104 250 120 268" opacity=".6" />
      {/* profile, head tilted back */}
      <path pathLength={1} d="M214 150 C240 158 258 180 262 206 C264 220 270 230 284 244 C288 250 282 256 272 256 C276 264 274 270 266 272 C274 278 270 288 260 288 C262 298 258 310 244 316 C232 322 218 320 208 330 C200 360 204 400 218 440" />
      <path pathLength={1} d="M226 190 C236 184 250 184 258 190" />
      <path pathLength={1} d="M230 208 C238 216 250 216 256 210" />
      <path pathLength={1} d="M234 213 L229 221 M242 216 L240 225 M250 215 L251 223" strokeWidth={1.6} />
      <path pathLength={1} d="M176 230 C164 234 164 258 176 264" />
      <circle pathLength={1} cx="176" cy="280" r="9" strokeWidth={2.6} {...stroke("#E9B900")} />
      <path pathLength={1} d="M136 336 C146 372 146 410 126 450 C100 470 70 490 46 520" />
      <path pathLength={1} d="M218 440 C250 456 300 470 340 500" />
      {/* the coupe, raised */}
      <path d="M292 306 C300 328 342 328 350 306 C336 310 306 310 292 306 Z" stroke="none" fill={C.pink} />
      <path pathLength={1} d="M288 300 C300 294 342 294 354 300 C342 306 300 306 288 300 Z" />
      <path pathLength={1} d="M288 300 C294 334 348 334 354 300" />
      <path pathLength={1} d="M321 330 L321 386 M298 390 C310 384 332 384 344 390" />
      <circle cx="338" cy="292" r="6" stroke="none" fill="#E9B900" />
    </svg>
  );
}

/**
 * The recurring muse: Lola by day, Lolita by night. Both drawings share one
 * frame and crossfade when the mode changes (CSS: .muse in globals.css).
 */
export function Muse({ className = "", dayTitle, nightTitle }: { className?: string; dayTitle?: string; nightTitle?: string }) {
  return (
    <div className={`muse relative ${className}`} style={{ aspectRatio: "400 / 520" }}>
      <LolaWoman className="muse-day absolute inset-0 h-full w-full text-[#151513]" title={dayTitle} />
      <LolitaWoman className="muse-night absolute inset-0 h-full w-full" title={nightTitle} />
    </div>
  );
}

/* ───────────────────────────── 03 · THE YELLOW DOOR ──────────────────────────── */
function Chair({ x, flip = false }: { x: number; flip?: boolean }) {
  const s = flip ? -1 : 1;
  const X = (v: number) => x + v * s;
  return (
    <g strokeWidth={2.6} {...stroke("#E9B900")}>
      <path pathLength={1} d={`M${X(2)} 386 C${X(-2)} 356 ${X(30)} 352 ${X(32)} 384`} />
      <path pathLength={1} d={`M${X(-4)} 412 H${X(36)} M${X(4)} 388 L${X(2)} 412 M${X(30)} 386 L${X(34)} 412 M${X(0)} 412 L${X(-4)} 446 M${X(32)} 412 L${X(38)} 446`} />
    </g>
  );
}

export function YellowDoor({ className, title }: ArtProps) {
  const circles: [number, number][] = [];
  for (const cx of [356, 388]) {
    const top = 150 - ((cx - 340) * 18) / 66;
    for (let cy = top + 34; cy < 430; cy += 26) circles.push([cx, cy]);
  }
  return (
    <svg viewBox="0 0 600 470" strokeWidth={1.8} {...svgBase(className, title)}>
      <path pathLength={1} d="M10 446 H590" />
      <path pathLength={1} d="M40 60 C 200 54, 420 54, 560 60" opacity=".35" />
      {/* frame + dark interior with the bar arch glowing inside */}
      <path pathLength={1} d="M250 446 V110 H390 V446" {...fill(C.yellow)} />
      <path pathLength={1} d="M266 446 V150 H340 V446 Z" fill="#151513" />
      <path pathLength={1} d="M278 446 V262 A25 25 0 0 1 328 262 V446" {...stroke(C.amber)} />
      <path pathLength={1} d="M284 300 H322 M284 330 H322" {...stroke(C.amber)} opacity=".7" />
      <path pathLength={1} d="M250 140 H390" />
      {/* LOLA on the lintel */}
      <path pathLength={1} d="M287 118 V134 H297 M321 118 V134 H331 M336 134 L343 118 L350 134 M339 128 H347" strokeWidth={2} />
      <ellipse pathLength={1} cx="308" cy="126" rx="6" ry="8" strokeWidth={2} />
      {/* open leaf with circular metalwork */}
      <path pathLength={1} d="M340 150 L406 132 V462 L340 446 Z" {...fill(C.yellow)} />
      {circles.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} pathLength={1} cx={cx} cy={cy} r="10" strokeWidth={1.2} opacity=".7" />
      ))}
      <path pathLength={1} d="M346 290 V306" strokeWidth={3} />
      {/* olive trees in terracotta pots */}
      {[
        [190, 11],
        [470, 23],
      ].map(([tx, seed]) => (
        <g key={tx} className="sway" style={{ transformOrigin: `${tx}px 404px` }}>
          <path pathLength={1} d={`M${tx - 2} 404 C${tx - 6} 370 ${tx + 6} 344 ${tx - 4} 310 M${tx - 2} 362 C${tx + 6} 342 ${tx + 18} 332 ${tx + 26} 320`} />
          {canopy(tx, 282, 52, 38, 78, seed).map((d, i) => (
            <path key={i} pathLength={1} d={d} strokeWidth={1.3} {...fill(i % 5 === 0 ? C.olive : "none")} />
          ))}
        </g>
      ))}
      <path pathLength={1} d="M164 446 L158 404 H222 L216 446 Z" fill={C.amber} />
      <path pathLength={1} d="M444 446 L438 404 H502 L496 446 Z" fill={C.amber} />
      {/* bistro table and chairs */}
      <Chair x={22} />
      <ellipse pathLength={1} cx="92" cy="404" rx="30" ry="5" />
      <path pathLength={1} d="M92 409 V440 M78 446 C84 440 100 440 106 446" />
      <Chair x={150} flip />
      <Chair x={540} />
    </svg>
  );
}

/* ─────────────────────────── 04 · MEDITERRANEAN COCKTAIL ─────────────────────── */
export function CocktailArt({ className, title }: ArtProps) {
  return (
    <svg viewBox="0 0 300 360" strokeWidth={2.6} {...svgBase(className, title)}>
      <path d="M78 132 C92 178 208 178 222 132 C190 140 110 140 78 132 Z" stroke="none" fill={C.pink} opacity=".9" />
      <path pathLength={1} d="M70 120 C100 108 200 108 230 120 C200 132 100 132 70 120 Z" />
      <path pathLength={1} d="M70 120 C80 190 220 190 230 120" />
      <path pathLength={1} d="M150 176 C148 210 152 250 150 290" />
      <ellipse pathLength={1} cx="150" cy="296" rx="50" ry="9" />
      {/* lemon peel twist over the rim */}
      <path pathLength={1} d="M200 118 C214 96 236 92 246 104 C256 116 244 132 232 126 C222 120 228 108 238 110" strokeWidth={6} {...stroke("#E9B900")} />
      <path pathLength={1} d="M200 118 C214 96 236 92 246 104" strokeWidth={1.2} />
      {/* olive on a pick */}
      <path pathLength={1} d="M104 52 L164 150" strokeWidth={2} />
      <ellipse cx="136" cy="102" rx="13" ry="10" transform="rotate(58 136 102)" stroke="none" {...fill(C.olive)} />
      <circle cx="131" cy="96" r="3.5" stroke="none" fill={C.pink} />
      <path className="twinkle" d={star4(60, 70, 13)} stroke="none" fill="#E9B900" />
      <path d={star4(252, 52, 8)} stroke="none" fill="currentColor" />
      <path d={star4(40, 206, 7)} stroke="none" fill="currentColor" />
      <path className="twinkle" d={star4(262, 222, 11)} stroke="none" fill={C.pink} />
      <path pathLength={1} d="M30 330 C 90 318, 210 318, 270 330" strokeWidth={1.4} opacity=".5" />
    </svg>
  );
}

/* ─────────────────────────── 05 · ESPRESSO AND SUNSHINE ──────────────────────── */
export function EspressoSun({ className, title }: ArtProps) {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const x1 = 228 + Math.cos(a) * 50;
    const y1 = 82 + Math.sin(a) * 50;
    const x2 = 228 + Math.cos(a) * 66;
    const y2 = 82 + Math.sin(a) * 66;
    const mx = (x1 + x2) / 2 + Math.cos(a + Math.PI / 2) * 4;
    const my = (y1 + y2) / 2 + Math.sin(a + Math.PI / 2) * 4;
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 320 300" strokeWidth={2.4} {...svgBase(className, title)}>
      <g className="spin-slow" style={{ transformOrigin: "228px 82px" }}>
        <circle cx="228" cy="82" r="38" stroke="none" {...fill(C.yellow)} />
        <path pathLength={1} d={rays} strokeWidth={2.2} />
      </g>
      <path pathLength={1} d="M110 150 C98 132 124 120 112 100 C104 88 114 78 120 72" strokeWidth={1.8} />
      <path pathLength={1} d="M134 146 C124 128 148 118 138 96" strokeWidth={1.8} />
      <path pathLength={1} d="M156 150 C146 134 168 124 160 106" strokeWidth={1.8} />
      <ellipse pathLength={1} cx="130" cy="254" rx="96" ry="16" {...fill(C.ivory)} />
      <path pathLength={1} d="M64 254 C100 264 160 264 196 254" opacity=".6" />
      <path pathLength={1} d="M70 170 H190 C188 222 160 246 130 246 C100 246 72 222 70 170 Z" {...fill(C.ivory)} />
      <path pathLength={1} d="M70 170 C96 182 164 182 190 170 C164 160 96 160 70 170 Z" fill="#34291f" />
      <path pathLength={1} d="M188 186 C214 182 220 210 196 216 C190 218 184 216 180 212" />
      <path pathLength={1} d="M84 200 C92 194 100 206 108 200 C116 194 124 206 132 200 C140 194 148 206 156 200 C164 194 172 206 178 200" strokeWidth={2} {...stroke(C.blue)} />
      <path d={star4(52, 92, 9)} stroke="none" fill="currentColor" />
      <path d={leafPath(266, 238, -40, 30, 8)} stroke="none" {...fill(C.olive)} />
      <path d={leafPath(266, 238, -100, 24, 7)} stroke="none" {...fill(C.olive)} />
    </svg>
  );
}

/* ───────────────────────────── 06 · THE NIGHT POSTER ─────────────────────────── */
export function NightPoster({ className, title }: ArtProps) {
  const rnd = seeded(3);
  const keys = [
    [237, 150],
    [233, 180],
    [229, 210],
    [224, 240],
    [219, 270],
    [213, 300],
  ].map(([x, y]) => [x + (rnd() - 0.5) * 1.5, y] as const);
  return (
    <svg viewBox="0 0 400 500" strokeWidth={2.4} {...svgBase(className, title)} style={{ color: C.cream }}>
      <defs>
        <pattern id="lola-halftone" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="1.3" fill="#111110" opacity=".55" />
        </pattern>
        <clipPath id="lola-poster-clip">
          <rect width="400" height="500" />
        </clipPath>
      </defs>
      <g clipPath="url(#lola-poster-clip)">
        <rect width="400" height="500" fill="#111110" />
        <circle cx="330" cy="92" r="64" fill={C.cream} opacity=".92" />
        <circle cx="330" cy="92" r="64" fill="url(#lola-halftone)" />
        <path d={burstPath(200, 260, 17, 92, 196, 11)} fill={C.blue} />
        <path d={burstPath(200, 260, 17, 92, 196, 11)} fill="url(#lola-halftone)" />
        <path pathLength={1} d={burstPath(200, 260, 17, 92, 196, 11)} strokeWidth={1.6} />
        {/* saxophone */}
        <path pathLength={1} d="M232 96 C226 170 210 270 194 336 C184 380 200 414 232 414 C262 414 280 392 284 362 L292 300" strokeWidth={3} />
        <path pathLength={1} d="M250 100 C244 176 228 276 214 336 C206 368 214 392 232 392 C250 392 262 378 266 358 L272 300" strokeWidth={3} />
        <path pathLength={1} d="M272 300 L258 290 M292 300 L306 290" strokeWidth={3} />
        <ellipse pathLength={1} cx="282" cy="288" rx="25" ry="9" transform="rotate(-6 282 288)" strokeWidth={3} fill="#E9B900" />
        <path pathLength={1} d="M232 96 C228 72 212 60 192 62 L176 66 M250 100 C246 66 222 50 194 52 L174 56 M174 56 L158 62 L176 66" strokeWidth={3} />
        {keys.map(([x, y]) => (
          <circle key={y} pathLength={1} cx={x} cy={y} r="6.5" fill="#111110" strokeWidth={2} />
        ))}
        <path pathLength={1} d="M246 152 L262 146 M238 212 L256 208 M228 272 L246 268 M228 330 C240 326 252 330 258 340" strokeWidth={2} />
        {/* yellow tape strips (left blank on purpose: no invented names or dates) */}
        <g transform="rotate(-6 110 400)">
          <rect x="34" y="388" width="170" height="30" fill="#E9B900" />
          <path pathLength={1} d="M48 404 C 70 396, 92 410, 114 402 S 156 398, 188 404" strokeWidth={2} stroke="#111110" />
        </g>
        <g transform="rotate(4 120 446)">
          <rect x="58" y="434" width="120" height="26" fill="#E9B900" />
          <path pathLength={1} d="M70 448 C 90 442, 110 454, 130 446 S 156 444, 166 448" strokeWidth={2} stroke="#111110" />
        </g>
        <path className="twinkle" d={star4(64, 78, 16)} fill="#E9B900" stroke="none" />
        <path d={star4(98, 132, 7)} fill={C.cream} stroke="none" />
        <path d={star4(356, 452, 10)} fill={C.cream} stroke="none" />
        <path pathLength={1} d="M40 470 L360 470" strokeWidth={1} opacity=".4" />
      </g>
    </svg>
  );
}

/* ───────────────────────────── 07 · THE BAR ARCH ─────────────────────────────── */
export function BarArch({ className, title }: ArtProps) {
  const R = 128;
  const cx = 180;
  const cy = 190;
  const shelves = [150, 196, 242, 288, 334];
  const bottles: string[] = [];
  for (const y of shelves) {
    const half = y < cy ? Math.sqrt(R * R - (cy - y) ** 2) - 10 : R - 10;
    const n = Math.max(3, Math.floor((half * 2) / 26));
    const step = (half * 2) / n;
    for (let i = 0; i < n; i++) {
      const x = cx - half + step * (i + 0.5);
      bottles.push(`M${(x - 5).toFixed(1)} ${y} V${y - 15} C${(x - 5).toFixed(1)} ${y - 20} ${(x - 2).toFixed(1)} ${y - 21} ${(x - 2).toFixed(1)} ${y - 25} V${y - 29} H${(x + 2).toFixed(1)} V${y - 25} C${(x + 2).toFixed(1)} ${y - 21} ${(x + 5).toFixed(1)} ${y - 20} ${(x + 5).toFixed(1)} ${y - 15} V${y} Z`);
    }
  }
  return (
    <svg viewBox="0 0 360 420" strokeWidth={1.8} {...svgBase(className, title)}>
      <defs>
        <linearGradient id="lola-arch-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EAA329" stopOpacity=".55" />
          <stop offset="1" stopColor="#EAA329" stopOpacity=".12" />
        </linearGradient>
      </defs>
      <path d={`M${cx - R} 380 V${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy} V380 Z`} fill="url(#lola-arch-glow)" stroke="none" />
      <path pathLength={1} d={`M${cx - R - 12} 380 V${cy} A${R + 12} ${R + 12} 0 0 1 ${cx + R + 12} ${cy} V380`} />
      <path pathLength={1} d={`M${cx - R} 380 V${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy} V380`} strokeWidth={1.2} />
      {shelves.map((y) => {
        const half = y < cy ? Math.sqrt(R * R - (cy - y) ** 2) : R;
        return <path key={y} pathLength={1} d={`M${(cx - half).toFixed(1)} ${y} H${(cx + half).toFixed(1)}`} {...stroke(C.amber)} strokeWidth={2.2} />;
      })}
      <path d={bottles.join(" ")} stroke="none" fill="currentColor" opacity=".85" />
      <path pathLength={1} d="M14 380 C 100 360, 260 360, 346 380 L346 392 C 260 374, 100 374, 14 392 Z" {...fill(C.ivory)} />
      {[96, 180, 264].map((x) => (
        <path key={x} pathLength={1} d={`M${x - 14} 404 C${x - 8} 398 ${x + 8} 398 ${x + 14} 404 M${x} 404 V420`} />
      ))}
      <path className="twinkle" d={star4(48, 70, 10)} fill={C.amber} stroke="none" />
      <path d={star4(318, 96, 7)} fill="currentColor" stroke="none" />
    </svg>
  );
}

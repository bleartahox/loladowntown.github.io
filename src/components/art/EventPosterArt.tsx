import { useId } from "react";

/**
 * Electric-blue duotone poster artwork with halftone and a black
 * silhouette, inspired by the Sax Night graphic language.
 */
export function EventPosterArt({ variant = "sax" }: { variant?: "sax" | "dj" | "live" }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="art">
      <defs>
        <pattern id={`${uid}dots`} width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="6" r="2.6" fill="#0b1f8f" />
        </pattern>
        <pattern id={`${uid}dotsL`} width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="6" r="1.4" fill="#0b1f8f" />
        </pattern>
        <radialGradient id={`${uid}spot`} cx="0.5" cy="0.38" r="0.55">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${uid}fade`}>
          <rect width="600" height="800" fill="#fff" />
          <circle cx="300" cy="300" r="260" fill="#000" />
        </mask>
      </defs>
      <rect width="600" height="800" fill="#254df5" />
      <rect width="600" height="800" fill={`url(#${uid}dots)`} mask={`url(#${uid}fade)`} />
      <rect width="600" height="800" fill={`url(#${uid}dotsL)`} opacity="0.7" />
      <circle cx="300" cy="300" r="270" fill={`url(#${uid}spot)`} />

      {variant === "sax" && (
        <g fill="#101010">
          {/* figure */}
          <circle cx="250" cy="250" r="62" />
          <path d="M140 800 C 140 520, 190 380, 260 360 C 340 360, 400 420, 420 520 L 440 800 Z" />
          {/* saxophone */}
          <path
            d="M330 210 L 352 222 L 340 260 C 330 300, 330 360, 344 420 C 360 490, 372 540, 350 600 C 330 650, 280 660, 262 616 C 250 586, 268 560, 300 566 L 312 572 C 300 520, 300 470, 296 420 C 290 350, 300 290, 318 240 Z"
            fill="#e9b900"
            stroke="#101010"
            strokeWidth="6"
          />
          <ellipse cx="282" cy="606" rx="34" ry="24" fill="#101010" />
          {[300, 350, 400, 450, 500].map((y) => (
            <circle key={y} cx={330 + (y - 300) * 0.05} cy={y} r="9" fill="#101010" />
          ))}
        </g>
      )}
      {variant === "dj" && (
        <g>
          <circle cx="300" cy="420" r="230" fill="#101010" />
          {[200, 170, 140, 110].map((r) => (
            <circle key={r} cx="300" cy="420" r={r} fill="none" stroke="#3a3a3a" strokeWidth="2" />
          ))}
          <circle cx="300" cy="420" r="70" fill="#e9b900" />
          <circle cx="300" cy="420" r="8" fill="#101010" />
          <path d="M520 120 L 560 160 L 380 420 L 360 410 Z" fill="#f7f4eb" stroke="#101010" strokeWidth="4" />
        </g>
      )}
      {variant === "live" && (
        <g fill="#101010">
          <rect x="285" y="330" width="30" height="470" />
          <rect x="250" y="210" width="100" height="160" rx="50" />
          <g stroke="#254df5" strokeWidth="5">
            {[240, 270, 300, 330].map((y) => (
              <line key={y} x1="256" y1={y} x2="344" y2={y} />
            ))}
          </g>
          <path d="M210 300 C 210 410, 390 410, 390 300" fill="none" stroke="#101010" strokeWidth="14" />
        </g>
      )}
    </svg>
  );
}

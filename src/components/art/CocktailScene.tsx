import { useId } from "react";

/** Crystal glassware, pink and red cocktails, citrus, mint and hard flash light. */
export function CocktailScene({ variant = "pink" }: { variant?: "pink" | "red" }) {
  const uid = useId().replace(/:/g, "");
  const pink = variant === "pink";
  const liquidTop = pink ? "#f7b6c9" : "#e2453d";
  const liquidBottom = pink ? "#e77d9f" : "#a5161c";

  return (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="art">
      <defs>
        <linearGradient id={`${uid}bg`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={pink ? "#f6e6db" : "#f4dcc0"} />
          <stop offset="1" stopColor={pink ? "#efd3c3" : "#ecc39d"} />
        </linearGradient>
        <linearGradient id={`${uid}liq`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={liquidTop} />
          <stop offset="1" stopColor={liquidBottom} />
        </linearGradient>
        <linearGradient id={`${uid}glass`} x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.2" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="0.8" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      <rect width="600" height="800" fill={`url(#${uid}bg)`} />
      {/* window light stripes */}
      <g opacity="0.35" fill="#fffaf0">
        <polygon points="-40,120 140,-40 210,-40 30,120" />
        <polygon points="40,220 260,-40 330,-40 110,220" />
      </g>

      {/* printed menu on the table */}
      <g transform="rotate(-9 300 700)">
        <rect x="70" y="560" width="440" height="300" fill="#faf8f2" />
        <rect x="70" y="560" width="440" height="56" fill={pink ? "#254df5" : "#626749"} />
        <rect x="100" y="640" width="180" height="10" fill="#151513" opacity="0.8" />
        <rect x="100" y="664" width="250" height="6" fill="#151513" opacity="0.35" />
        <rect x="100" y="680" width="210" height="6" fill="#151513" opacity="0.35" />
        <rect x="100" y="712" width="150" height="10" fill="#151513" opacity="0.8" />
        <rect x="100" y="736" width="240" height="6" fill="#151513" opacity="0.35" />
        <circle cx="440" cy="690" r="34" fill="#e9b900" />
      </g>

      {/* flash shadow */}
      <path d={pink ? "M328 640 L470 640 L560 760 L380 760 Z" : "M300 650 L470 650 L560 760 L360 760 Z"} fill="#151513" opacity="0.18" />

      {pink ? (
        <g>
          {/* highball */}
          <rect x="196" y="250" width="160" height="400" rx="10" fill={`url(#${uid}liq)`} opacity="0.92" />
          {[290, 350, 420].map((y, i) => (
            <rect key={y} x={214 + i * 20} y={y} width="62" height="58" rx="10" fill="#ffffff" opacity="0.32" transform={`rotate(${i * 12 - 10} ${244 + i * 20} ${y + 29})`} />
          ))}
          <rect x="190" y="210" width="172" height="446" rx="12" fill={`url(#${uid}glass)`} stroke="#ffffff" strokeOpacity="0.8" strokeWidth="3" />
          <path d="M190 600 h172" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="2" />
          {/* crystal cut lines */}
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={206 + i * 34} y1="520" x2={222 + i * 34} y2="650" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" />
          ))}
          {/* citrus wheel */}
          <g transform="translate(356 230)">
            <circle r="58" fill="#f5d33a" />
            <circle r="50" fill="#fbe98a" />
            {Array.from({ length: 8 }).map((_, i) => (
              <line key={i} x1="0" y1="0" x2={Math.cos((i * Math.PI) / 4) * 48} y2={Math.sin((i * Math.PI) / 4) * 48} stroke="#f2c21a" strokeWidth="3" />
            ))}
            <circle r="6" fill="#f2c21a" />
          </g>
          {/* mint */}
          <g fill="#4f7a3a">
            <ellipse cx="236" cy="196" rx="16" ry="34" transform="rotate(-30 236 196)" />
            <ellipse cx="264" cy="186" rx="14" ry="30" transform="rotate(14 264 186)" fill="#6a9a4a" />
            <ellipse cx="214" cy="214" rx="12" ry="26" transform="rotate(-62 214 214)" fill="#3e6a2e" />
          </g>
        </g>
      ) : (
        <g>
          {/* rocks glass */}
          <rect x="180" y="420" width="240" height="230" rx="14" fill={`url(#${uid}liq)`} opacity="0.95" />
          <rect x="214" y="440" width="96" height="96" rx="14" fill="#ffffff" opacity="0.3" transform="rotate(-8 262 488)" />
          <rect x="170" y="380" width="260" height="280" rx="16" fill={`url(#${uid}glass)`} stroke="#ffffff" strokeOpacity="0.85" strokeWidth="3" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1={186 + i * 44} y1="560" x2={196 + i * 44} y2="656" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="2" />
          ))}
          {/* orange slice */}
          <g transform="translate(250 400) rotate(-12)">
            <path d="M-80 0 A80 80 0 0 1 80 0 Z" fill="#f08a1c" />
            <path d="M-70 0 A70 70 0 0 1 70 0 Z" fill="#f7b04a" />
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={i} x1="0" y1="0" x2={Math.cos(Math.PI + (i + 0.5) * (Math.PI / 5)) * 66} y2={Math.sin(Math.PI + (i + 0.5) * (Math.PI / 5)) * 66} stroke="#f08a1c" strokeWidth="3" />
            ))}
          </g>
        </g>
      )}
    </svg>
  );
}

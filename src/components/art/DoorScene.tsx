import { useId } from "react";

/** The yellow entrance: double doors, circular metalwork, yellow chairs, plants. */
export function DoorScene({ variant = "day" }: { variant?: "day" | "night" }) {
  const uid = useId().replace(/:/g, "");
  const night = variant === "night";

  const chair = (x: number, flip = false) => (
    <g transform={`translate(${x} 0) ${flip ? "scale(-1 1)" : ""}`} fill="#e9b900" stroke="#9a7a00" strokeWidth="1.5">
      <rect x="-4" y="430" width="8" height="120" rx="3" />
      <rect x="-30" y="490" width="66" height="10" rx="3" />
      <rect x="-30" y="498" width="6" height="58" rx="2" />
      <rect x="30" y="498" width="6" height="58" rx="2" />
      <rect x="-14" y="430" width="36" height="8" rx="3" />
      <rect x="-14" y="452" width="36" height="6" rx="3" />
    </g>
  );

  const plant = (x: number, scale = 1) => (
    <g transform={`translate(${x} 560) scale(${scale})`}>
      <rect x="-34" y="-62" width="68" height="62" fill={night ? "#2a2622" : "#cdc4b3"} />
      {[
        [-30, -120, -30],
        [-4, -150, 8],
        [22, -112, 38],
        [-14, -95, -60],
        [12, -86, 64],
        [0, -128, -8],
      ].map(([dx, dy, rot], i) => (
        <ellipse
          key={i}
          cx={dx}
          cy={dy}
          rx="15"
          ry="42"
          transform={`rotate(${rot} ${dx} ${dy})`}
          fill={i % 2 ? (night ? "#2c3320" : "#626749") : night ? "#232a19" : "#4e5a33"}
        />
      ))}
    </g>
  );

  return (
    <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="art">
      <defs>
        <pattern id={`${uid}rings`} width="44" height="44" patternUnits="userSpaceOnUse">
          <circle cx="22" cy="22" r="17" fill="none" stroke="#151513" strokeOpacity="0.3" strokeWidth="1.2" />
          <circle cx="22" cy="22" r="9" fill="none" stroke="#151513" strokeOpacity="0.24" strokeWidth="1" />
          <circle cx="22" cy="22" r="2" fill="#151513" fillOpacity="0.25" />
        </pattern>
        <linearGradient id={`${uid}wall`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={night ? "#0f0e0c" : "#ddd6c8"} />
          <stop offset="1" stopColor={night ? "#1b1814" : "#cfc7b6"} />
        </linearGradient>
        <radialGradient id={`${uid}lamp`} cx="0.5" cy="0.12" r="0.75">
          <stop offset="0" stopColor="#ffcf6a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffcf6a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}door`} x1="0" x2="1">
          <stop offset="0" stopColor={night ? "#c99c00" : "#e2b200"} />
          <stop offset="0.5" stopColor={night ? "#e9b900" : "#f0c312"} />
          <stop offset="1" stopColor={night ? "#a88400" : "#dcae00"} />
        </linearGradient>
      </defs>

      <rect width="800" height="600" fill={`url(#${uid}wall)`} />
      {night && <rect width="800" height="600" fill={`url(#${uid}lamp)`} />}

      {/* transom */}
      <rect x="236" y="40" width="328" height="60" fill={night ? "#08080a" : "#2b2a28"} />
      <rect x="236" y="40" width="328" height="60" fill="none" stroke="#e9b900" strokeWidth="10" />

      {/* doors */}
      <rect x="236" y="100" width="164" height="460" fill={`url(#${uid}door)`} />
      <rect x="400" y="100" width="164" height="460" fill={`url(#${uid}door)`} />
      <rect x="254" y="122" width="128" height="416" fill={`url(#${uid}rings)`} />
      <rect x="418" y="122" width="128" height="416" fill={`url(#${uid}rings)`} />
      <rect x="254" y="122" width="128" height="416" fill="none" stroke="#151513" strokeOpacity="0.22" />
      <rect x="418" y="122" width="128" height="416" fill="none" stroke="#151513" strokeOpacity="0.22" />
      <line x1="400" y1="100" x2="400" y2="560" stroke="#151513" strokeOpacity="0.5" strokeWidth="2" />
      <rect x="386" y="300" width="5" height="70" rx="2" fill="#151513" />
      <rect x="409" y="300" width="5" height="70" rx="2" fill="#151513" />
      <rect x="226" y="90" width="348" height="470" fill="none" stroke="#e9b900" strokeWidth="12" />

      {/* lamp */}
      {night && (
        <g>
          <rect x="390" y="10" width="20" height="16" fill="#151513" />
          <circle cx="400" cy="30" r="9" fill="#ffe7a8" />
        </g>
      )}

      {/* ground */}
      <rect x="0" y="560" width="800" height="40" fill={night ? "#0b0a09" : "#b8afa0"} />
      {night && <ellipse cx="400" cy="566" rx="300" ry="18" fill="#eaa329" opacity="0.25" />}

      {plant(130, 1.05)}
      {plant(680, 0.95)}
      {chair(205)}
      {chair(600, true)}

      {!night && (
        <polygon points="0,0 300,0 800,420 800,600 640,600" fill="#fffbea" opacity="0.18" />
      )}
    </svg>
  );
}

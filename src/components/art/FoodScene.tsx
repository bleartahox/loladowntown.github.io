import { useId } from "react";

/** Flash-lit food on stainless steel / natural table, overhead angles. */
export function FoodScene({ variant = "flash" }: { variant?: "flash" | "brunch" | "plate" }) {
  const uid = useId().replace(/:/g, "");

  if (variant === "brunch") {
    return (
      <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="art">
        <defs>
          <linearGradient id={`${uid}wood`} x1="0" x2="1">
            <stop offset="0" stopColor="#b98a5e" />
            <stop offset="1" stopColor="#a5754b" />
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill={`url(#${uid}wood)`} />
        {Array.from({ length: 14 }).map((_, i) => (
          <path key={i} d={`M0 ${i * 46 + 10} C 200 ${i * 46 + 20}, 600 ${i * 46}, 800 ${i * 46 + 14}`} stroke="#7a5230" strokeOpacity="0.25" fill="none" />
        ))}
        {/* plate + toast */}
        <circle cx="330" cy="320" r="200" fill="#151513" opacity="0.18" transform="translate(16 14)" />
        <circle cx="330" cy="320" r="200" fill="#f5f1e8" />
        <circle cx="330" cy="320" r="170" fill="none" stroke="#151513" strokeOpacity="0.08" strokeWidth="3" />
        <g transform="rotate(-14 330 320)">
          <rect x="200" y="230" width="260" height="180" rx="34" fill="#d59a52" />
          <rect x="214" y="244" width="232" height="152" rx="26" fill="#e9b97a" />
          <path d="M228 300 C 260 250, 330 262, 360 250 S 440 270, 432 320 C 428 370, 340 380, 300 372 S 220 350, 228 300 Z" fill="#8aa04a" />
          <path d="M250 300 C 280 280, 330 286, 360 276 S 420 290, 414 322" stroke="#c4d27a" strokeWidth="8" fill="none" strokeLinecap="round" />
          {[
            [270, 330],
            [310, 300],
            [352, 340],
            [392, 302],
            [330, 352],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="5" fill="#c4281c" />
          ))}
        </g>
        {/* coffee */}
        <circle cx="640" cy="150" r="96" fill="#151513" opacity="0.18" transform="translate(12 10)" />
        <circle cx="640" cy="150" r="96" fill="#f5f1e8" />
        <circle cx="640" cy="150" r="64" fill="#faf8f2" stroke="#151513" strokeOpacity="0.1" strokeWidth="2" />
        <circle cx="640" cy="150" r="48" fill="#6b3f1f" />
        <path d="M612 150 C 625 130, 655 130, 668 150 C 655 170, 625 170, 612 150 Z" fill="#c8915a" />
        <rect x="700" y="140" width="56" height="20" rx="10" fill="#faf8f2" />
        {/* lemon */}
        <circle cx="640" cy="470" r="50" fill="#f5d33a" />
        <circle cx="640" cy="470" r="42" fill="#fbe98a" />
        <polygon points="0,0 260,0 800,460 800,600 660,600" fill="#fffbea" opacity="0.14" />
      </svg>
    );
  }

  if (variant === "plate") {
    return (
      <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="art">
        <rect width="800" height="600" fill="#f2ded1" />
        <rect x="0" y="0" width="800" height="600" fill="none" />
        <circle cx="400" cy="300" r="220" fill="#151513" opacity="0.2" transform="translate(22 18)" />
        <circle cx="400" cy="300" r="220" fill="#faf8f2" />
        <circle cx="400" cy="300" r="220" fill="none" stroke="#254df5" strokeWidth="6" />
        <circle cx="400" cy="300" r="196" fill="none" stroke="#254df5" strokeWidth="1.5" />
        {/* pasta swirl */}
        {Array.from({ length: 9 }).map((_, i) => (
          <path
            key={i}
            d={`M${400 - 120 + i * 6} ${300} C ${330 + i * 8} ${200 + i * 4}, ${470 - i * 6} ${210 + i * 6}, ${470 - i * 10} ${300} S ${360 + i * 4} ${400 - i * 6}, ${330 + i * 8} ${330}`}
            fill="none"
            stroke={i % 2 ? "#e8c068" : "#f0cf7e"}
            strokeWidth="9"
            strokeLinecap="round"
          />
        ))}
        {[
          [350, 250],
          [450, 270],
          [420, 350],
          [340, 340],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 40})`}>
            <path d="M-20 0 C -18 -18, 18 -18, 20 0 C 14 10, -14 10, -20 0 Z" fill="#f08060" />
            <path d="M-14 -2 C -8 -10, 8 -10, 14 -2" stroke="#fbd0c0" strokeWidth="3" fill="none" />
          </g>
        ))}
        <g fill="#4f7a3a">
          <ellipse cx="400" cy="290" rx="9" ry="16" transform="rotate(30 400 290)" />
          <ellipse cx="380" cy="300" rx="8" ry="14" transform="rotate(-40 380 300)" />
        </g>
      </svg>
    );
  }

  // flash: stainless steel, skewers, tacos, dips
  return (
    <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="art">
      <defs>
        <linearGradient id={`${uid}steel`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#d9dbdc" />
          <stop offset="0.45" stopColor="#b5b8ba" />
          <stop offset="1" stopColor="#8d9093" />
        </linearGradient>
        <pattern id={`${uid}brush`} width="800" height="6" patternUnits="userSpaceOnUse">
          <rect width="800" height="1" fill="#ffffff" opacity="0.18" />
          <rect y="3" width="800" height="1" fill="#000000" opacity="0.05" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill={`url(#${uid}steel)`} />
      <rect width="800" height="600" fill={`url(#${uid}brush)`} />

      {/* taco plate */}
      <ellipse cx="270" cy="260" rx="210" ry="190" fill="#000" opacity="0.28" transform="translate(18 16)" />
      <ellipse cx="270" cy="260" rx="210" ry="190" fill="#faf8f2" />
      {[
        [190, 220, -20],
        [300, 180, 10],
        [280, 320, 30],
      ].map(([x, y, rot], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <path d="M-90 20 A90 90 0 0 1 90 20 Z" fill="#e7c46a" />
          <path d="M-74 18 C -50 -40, 50 -40, 74 18 Z" fill="#8c3b1e" />
          {[-50, -24, 4, 30, 54].map((dx, j) => (
            <circle key={j} cx={dx} cy={-6 - (j % 2) * 10} r="8" fill={j % 2 ? "#5d8f3a" : "#e94f37"} />
          ))}
          <path d="M-60 -2 C -20 -22, 20 -22, 60 -2" stroke="#f5f1e8" strokeWidth="6" fill="none" strokeLinecap="round" />
        </g>
      ))}

      {/* skewers */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(560 ${120 + i * 70}) rotate(-8)`}>
          <line x1="-120" y1="0" x2="160" y2="0" stroke="#d8b98a" strokeWidth="5" />
          {[-80, -36, 8, 52, 96].map((dx, j) => (
            <g key={j}>
              <rect x={dx - 20} y="-18" width="40" height="36" rx="10" fill={j % 2 ? "#6b2d14" : "#8c4220"} />
              <rect x={dx - 14} y="-14" width="10" height="6" rx="3" fill="#2b1206" opacity="0.6" />
            </g>
          ))}
        </g>
      ))}

      {/* dips */}
      {[
        [560, 430, "#e9b900"],
        [690, 470, "#c8402e"],
        [600, 540, "#7aa04a"],
      ].map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={Number(x) + 8} cy={Number(y) + 8} r="52" fill="#000" opacity="0.25" />
          <circle cx={x as number} cy={y as number} r="52" fill="#f5f1e8" />
          <circle cx={x as number} cy={y as number} r="40" fill={c as string} />
          <path d={`M${Number(x) - 22} ${y} q 22 -18 44 0`} stroke="#ffffff" strokeOpacity="0.5" strokeWidth="4" fill="none" />
        </g>
      ))}
      {/* flash hot-spot */}
      <ellipse cx="330" cy="200" rx="260" ry="200" fill="#ffffff" opacity="0.12" />
    </svg>
  );
}

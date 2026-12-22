import { useId } from "react";

/** Art Nouveau-inspired mosaic: botanical lines, flowers, Mediterranean colours. */
export function MosaicScene() {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="art">
      <defs>
        <pattern id={`${uid}tiles`} width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="13" height="13" fill="#e7dcc4" />
        </pattern>
        <pattern id={`${uid}tilesB`} width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="13" height="13" fill="#2f6f73" />
        </pattern>
      </defs>
      <rect width="600" height="600" fill="#cfc2a6" />
      <rect width="600" height="600" fill={`url(#${uid}tiles)`} />
      <path d="M60 600 V260 A240 240 0 0 1 540 260 V600 Z" fill={`url(#${uid}tilesB)`} />
      <path d="M60 600 V260 A240 240 0 0 1 540 260 V600" fill="none" stroke="#b4862b" strokeWidth="10" />
      <path d="M86 600 V264 A214 214 0 0 1 514 264 V600" fill="none" stroke="#e9b900" strokeWidth="3" />
      {/* whiplash stems */}
      <g fill="none" stroke="#e9d9a8" strokeWidth="4" strokeLinecap="round">
        <path d="M300 600 C 300 480, 220 440, 230 340 S 320 220, 300 150" />
        <path d="M300 600 C 310 500, 400 450, 380 360 S 300 260, 350 190" />
        <path d="M300 560 C 240 520, 160 520, 140 430" />
        <path d="M300 560 C 360 520, 450 510, 460 420" />
      </g>
      {[
        [300, 150, "#e46a6a"],
        [350, 190, "#eea8bd"],
        [140, 430, "#e9b900"],
        [460, 420, "#e46a6a"],
        [230, 340, "#eea8bd"],
        [380, 360, "#e9b900"],
      ].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {Array.from({ length: 6 }).map((_, j) => (
            <ellipse key={j} cx="0" cy="-18" rx="11" ry="20" fill={c as string} transform={`rotate(${j * 60})`} />
          ))}
          <circle r="9" fill="#b4862b" />
        </g>
      ))}
      <g fill="#7f9a52">
        {[
          [262, 470, -40],
          [340, 480, 40],
          [210, 300, -20],
          [400, 300, 30],
          [180, 500, -70],
          [420, 500, 70],
        ].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx="12" ry="30" transform={`rotate(${r} ${x} ${y})`} />
        ))}
      </g>
    </svg>
  );
}

/** The vintage red speaker and lamp. */
export function SpeakerScene() {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="art">
      <defs>
        <radialGradient id={`${uid}lamp`} cx="0.72" cy="0.18" r="0.6">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${uid}grille`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="3" fill="#5a0d0d" />
        </pattern>
      </defs>
      <rect width="600" height="800" fill="#2a2622" />
      <rect width="600" height="800" fill={`url(#${uid}lamp)`} />
      {/* lamp */}
      <path d="M380 40 L520 40 L560 170 L340 170 Z" fill="#f5f1e8" />
      <ellipse cx="450" cy="170" rx="110" ry="14" fill="#ffe7a8" />
      <rect x="444" y="170" width="12" height="260" fill="#151513" />
      {/* cabinet */}
      <rect x="70" y="300" width="380" height="460" rx="10" fill="#151513" opacity="0.35" transform="translate(14 10)" />
      <rect x="70" y="300" width="380" height="460" rx="10" fill="#b51f1f" />
      <rect x="70" y="300" width="380" height="20" fill="#d63a2e" />
      <rect x="96" y="340" width="328" height="396" rx="6" fill="#8e1414" />
      <circle cx="260" cy="470" r="110" fill={`url(#${uid}grille)`} />
      <circle cx="260" cy="470" r="110" fill="none" stroke="#e9b900" strokeWidth="5" />
      <circle cx="260" cy="650" r="52" fill={`url(#${uid}grille)`} />
      <circle cx="260" cy="650" r="52" fill="none" stroke="#e9b900" strokeWidth="4" />
      <rect x="0" y="760" width="600" height="40" fill="#1a1714" />
    </svg>
  );
}

/** Branded paper takeaway bag on the black car, yellow door behind. */
export function TakeawayScene() {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="art">
      <defs>
        <linearGradient id={`${uid}car`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3a3a3c" />
          <stop offset="0.25" stopColor="#111" />
          <stop offset="1" stopColor="#050505" />
        </linearGradient>
        <linearGradient id={`${uid}bag`} x1="0" x2="1">
          <stop offset="0" stopColor="#c9a173" />
          <stop offset="0.6" stopColor="#d8b487" />
          <stop offset="1" stopColor="#b98f61" />
        </linearGradient>
      </defs>
      {/* yellow door, out of focus */}
      <rect width="600" height="800" fill="#ddd5c6" />
      <rect x="120" y="0" width="360" height="560" fill="#e9b900" opacity="0.9" />
      <line x1="300" y1="0" x2="300" y2="560" stroke="#151513" strokeOpacity="0.25" strokeWidth="4" />
      <rect x="0" y="0" width="600" height="560" fill="#ffffff" opacity="0.12" />
      {/* car roof */}
      <path d="M-20 520 Q 300 470 620 520 V800 H-20 Z" fill={`url(#${uid}car)`} />
      <path d="M-20 522 Q 300 474 620 522" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="3" fill="none" />
      {/* bag */}
      <rect x="200" y="260" width="220" height="300" fill="#000" opacity="0.35" transform="translate(16 10)" />
      <path d="M200 270 L420 270 L420 560 L200 560 Z" fill={`url(#${uid}bag)`} />
      <path d="M200 270 L230 240 L390 240 L420 270 Z" fill="#b48a5c" />
      <path d="M200 270 l20 -8 l20 8 l20 -8 l20 8 l20 -8 l20 8 l20 -8 l20 8 l20 -8 l20 8 l20 -8 l20 8" stroke="#a37a4e" strokeWidth="2" fill="none" />
      <text x="310" y="440" textAnchor="middle" fill="#151513" style={{ fontFamily: "Caveat, 'Segoe Print', 'Bradley Hand', cursive", fontWeight: 700 }} fontSize="96">
        lola.
      </text>
      <text x="310" y="380" textAnchor="middle" fill="#151513" style={{ fontFamily: "Caveat, 'Segoe Print', 'Bradley Hand', cursive", fontWeight: 600 }} fontSize="28" letterSpacing="6">
        KING
      </text>
      {/* drinks */}
      <g>
        <rect x="70" y="420" width="90" height="140" rx="6" fill="#eea8bd" />
        <rect x="70" y="420" width="90" height="140" rx="6" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" />
        <rect x="104" y="360" width="8" height="70" fill="#151513" transform="rotate(10 108 395)" />
        <rect x="460" y="430" width="86" height="130" rx="6" fill="#f08a1c" />
        <rect x="460" y="430" width="86" height="130" rx="6" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" />
        <rect x="496" y="372" width="8" height="70" fill="#e9b900" transform="rotate(-8 500 407)" />
      </g>
    </svg>
  );
}

/** Generic checkerboard fallback. */
export function CheckerScene() {
  return (
    <svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="art">
      <rect width="600" height="600" fill="#f5f1e8" />
      {Array.from({ length: 100 }).map((_, i) => {
        const x = i % 10;
        const y = Math.floor(i / 10);
        return (x + y) % 2 ? <rect key={i} x={x * 60} y={y * 60} width="60" height="60" fill="#151513" /> : null;
      })}
    </svg>
  );
}

import { useId } from "react";
import { r1, seeded } from "./util";

/**
 * The illuminated arched bottle display behind the bar.
 * Placeholder artwork until original interior photography is supplied.
 */
export function ArchScene({ variant = "night" }: { variant?: "day" | "night" }) {
  const uid = useId().replace(/:/g, "");
  const night = variant === "night";
  const rand = seeded(night ? 7 : 11);

  const shelves = [250, 336, 422, 508, 594];
  const bottles: { x: number; y: number; w: number; h: number; neck: number; tone: number }[] = [];
  shelves.forEach((y, i) => {
    // usable width shrinks toward the top of the arch
    const inset = i === 0 ? 70 : i === 1 ? 22 : 8;
    let x = 128 + inset;
    while (x < 472 - inset) {
      const w = 13 + rand() * 12;
      const h = 34 + rand() * 34;
      if (x + w > 472 - inset) break;
      bottles.push({ x, y, w, h, neck: 4 + rand() * 4, tone: rand() });
      x += w + 3 + rand() * 7;
    }
  });

  const wall = night ? "#141210" : "#e6e0d3";
  const wallDeep = night ? "#0c0b0a" : "#d6cfbf";

  return (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="art">
      <defs>
        <linearGradient id={`${uid}wall`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={wallDeep} />
          <stop offset="0.55" stopColor={wall} />
          <stop offset="1" stopColor={wallDeep} />
        </linearGradient>
        <radialGradient id={`${uid}glow`} cx="0.5" cy="0.42" r="0.62">
          <stop offset="0" stopColor={night ? "#ffd98a" : "#f3d9a2"} />
          <stop offset="0.45" stopColor={night ? "#eaa329" : "#e2b46a"} />
          <stop offset="1" stopColor={night ? "#6b350c" : "#b8823f"} />
        </radialGradient>
        <radialGradient id={`${uid}halo`} cx="0.5" cy="0.45" r="0.5">
          <stop offset="0" stopColor="#eaa329" stopOpacity={night ? 0.55 : 0.12} />
          <stop offset="1" stopColor="#eaa329" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}pipe`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={night ? "#3a3936" : "#f4f4f2"} />
          <stop offset="0.45" stopColor={night ? "#8b8984" : "#b9b8b3"} />
          <stop offset="0.55" stopColor={night ? "#55534f" : "#8f8e89"} />
          <stop offset="1" stopColor={night ? "#2a2927" : "#dedcd6"} />
        </linearGradient>
        <linearGradient id={`${uid}sun`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fffbea" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fffbea" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${uid}archclip`}>
          <path d="M110 640 V300 A190 190 0 0 1 490 300 V640 Z" />
        </clipPath>
      </defs>

      <rect width="600" height="800" fill={`url(#${uid}wall)`} />
      {/* exposed concrete seams */}
      <g stroke={night ? "#ffffff" : "#151513"} strokeOpacity={night ? 0.04 : 0.07} strokeWidth="1">
        <line x1="0" y1="168" x2="600" y2="168" />
        <line x1="0" y1="336" x2="600" y2="336" />
        <line x1="0" y1="504" x2="600" y2="504" />
        <line x1="200" y1="0" x2="200" y2="168" />
        <line x1="420" y1="168" x2="420" y2="336" />
      </g>

      <circle cx="300" cy="330" r="330" fill={`url(#${uid}halo)`} />

      {/* industrial ventilation pipe */}
      <rect x="-10" y="40" width="620" height="34" fill={`url(#${uid}pipe)`} />
      {[60, 230, 400, 560].map((x) => (
        <rect key={x} x={x} y="36" width="10" height="42" fill={`url(#${uid}pipe)`} opacity="0.9" />
      ))}
      <rect x="512" y="74" width="30" height="58" fill={`url(#${uid}pipe)`} />

      {/* the arch */}
      <path d="M102 648 V300 A198 198 0 0 1 498 300 V648 Z" fill={night ? "#090807" : "#2a2420"} />
      <g clipPath={`url(#${uid}archclip)`}>
        <rect x="110" y="100" width="380" height="560" fill={`url(#${uid}glow)`} />
        {shelves.map((y) => (
          <g key={y}>
            <rect x="110" y={y} width="380" height="7" fill={night ? "#2b1607" : "#4a3420"} />
            <rect x="110" y={y + 7} width="380" height="10" fill="#000" opacity={night ? 0.18 : 0.1} />
          </g>
        ))}
        {bottles.map((b, i) => {
          const fill = b.tone > 0.7 ? (night ? "#3b1d08" : "#5a3a1c") : b.tone > 0.35 ? (night ? "#1c0e05" : "#3b2a1a") : night ? "#6e3a10" : "#7a5228";
          const top = b.y - b.h;
          return (
            <g key={i}>
              <rect x={r1(b.x)} y={r1(top + 14)} width={r1(b.w)} height={r1(b.h - 14)} rx="3" fill={fill} />
              <rect x={r1(b.x + b.w / 2 - b.neck / 2)} y={r1(top)} width={r1(b.neck)} height="18" rx="1.5" fill={fill} />
              <rect x={r1(b.x + 2)} y={r1(top + 20)} width="2.5" height={r1(b.h - 30)} fill="#fff" opacity={night ? 0.28 : 0.18} />
            </g>
          );
        })}
      </g>
      <path d="M110 640 V300 A190 190 0 0 1 490 300 V640" fill="none" stroke={night ? "#f3c46a" : "#8a6a3a"} strokeOpacity="0.55" strokeWidth="2" />

      {/* bar counter */}
      <rect x="0" y="640" width="600" height="80" fill={night ? "#1b1511" : "#2d2723"} />
      <rect x="0" y="638" width="600" height="6" fill={night ? "#eaa329" : "#cfc6b4"} opacity={night ? 0.55 : 0.9} />

      {/* checkerboard floor */}
      <g>
        <rect x="0" y="720" width="600" height="80" fill={night ? "#2a2723" : "#f5f1e8"} />
        {Array.from({ length: 30 }).map((_, i) => (
          <rect
            key={i}
            x={(i % 15) * 40 + (Math.floor(i / 15) % 2 ? 20 : 0)}
            y={720 + Math.floor(i / 15) * 40}
            width="20"
            height="40"
            fill={night ? "#0b0a09" : "#151513"}
          />
        ))}
      </g>

      {/* black bar stools */}
      {[150, 255, 360, 465].map((x) => (
        <g key={x} fill="#0d0c0b">
          <rect x={x - 26} y="620" width="52" height="12" rx="6" />
          <rect x={x - 3} y="630" width="6" height="140" />
          <rect x={x - 22} y="712" width="44" height="4" />
          <rect x={x - 18} y="766" width="36" height="5" rx="2" />
        </g>
      ))}

      {night ? (
        <rect width="600" height="800" fill="#000" opacity="0.08" />
      ) : (
        <polygon points="0,0 230,0 600,620 600,800 420,800" fill={`url(#${uid}sun)`} opacity="0.55" />
      )}
    </svg>
  );
}

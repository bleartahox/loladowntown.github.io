/**
 * Original thin-stroke line illustrations (Mediterranean menu-cover
 * language). All paths use pathLength="1" so they can be drawn in
 * with the [data-draw] reveal.
 */
type P = { className?: string; strokeWidth?: number; title?: string };

const svgProps = (className = "", title?: string) => ({
  className,
  fill: "none" as const,
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  ...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true }),
});

export function OliveBranch({ className, strokeWidth = 1.4, title }: P) {
  return (
    <svg viewBox="0 0 120 120" strokeWidth={strokeWidth} {...svgProps(className, title)}>
      <path pathLength={1} d="M18 104 C 40 84, 60 62, 102 18" />
      <path pathLength={1} d="M34 88 C 26 78, 24 68, 28 60 C 36 66, 38 78, 34 88 Z" />
      <path pathLength={1} d="M46 76 C 56 70, 66 70, 72 74 C 64 80, 54 80, 46 76 Z" />
      <path pathLength={1} d="M56 64 C 50 54, 50 44, 54 36 C 60 44, 62 54, 56 64 Z" />
      <path pathLength={1} d="M70 50 C 80 46, 90 46, 96 50 C 88 56, 78 56, 70 50 Z" />
      <path pathLength={1} d="M82 36 C 78 28, 80 20, 84 14 C 88 22, 88 30, 82 36 Z" />
      <ellipse pathLength={1} cx="44" cy="96" rx="6" ry="8" transform="rotate(-30 44 96)" />
      <ellipse pathLength={1} cx="66" cy="84" rx="5" ry="7" transform="rotate(-30 66 84)" />
    </svg>
  );
}

export function Seashell({ className, strokeWidth = 1.4, title }: P) {
  return (
    <svg viewBox="0 0 120 120" strokeWidth={strokeWidth} {...svgProps(className, title)}>
      <path pathLength={1} d="M60 100 C 30 98, 14 76, 16 54 C 18 30, 40 16, 60 16 C 80 16, 102 30, 104 54 C 106 76, 90 98, 60 100 Z" />
      <path pathLength={1} d="M60 100 L 60 18" />
      <path pathLength={1} d="M60 100 C 48 80, 40 50, 42 20" />
      <path pathLength={1} d="M60 100 C 72 80, 80 50, 78 20" />
      <path pathLength={1} d="M60 100 C 38 84, 24 62, 24 38" />
      <path pathLength={1} d="M60 100 C 82 84, 96 62, 96 38" />
      <path pathLength={1} d="M48 100 L 44 110 L 76 110 L 72 100" />
    </svg>
  );
}

export function MartiniOlive({ className, strokeWidth = 1.4, title }: P) {
  return (
    <svg viewBox="0 0 120 120" strokeWidth={strokeWidth} {...svgProps(className, title)}>
      <path pathLength={1} d="M20 24 L 100 24 L 60 66 Z" />
      <path pathLength={1} d="M32 36 L 88 36" />
      <path pathLength={1} d="M60 66 L 60 102" />
      <path pathLength={1} d="M40 104 C 52 100, 68 100, 80 104" />
      <path pathLength={1} d="M46 14 L 74 52" />
      <circle pathLength={1} cx="66" cy="42" r="7" />
      <circle pathLength={1} cx="68" cy="41" r="2" />
    </svg>
  );
}

export function Sun({ className, strokeWidth = 1.5, title }: P) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth={strokeWidth} {...svgProps(className, title)}>
      <circle cx="12" cy="12" r="4.2" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <line key={a} x1="12" y1="2.6" x2="12" y2="5" transform={`rotate(${a} 12 12)`} />
      ))}
    </svg>
  );
}

export function Moon({ className, strokeWidth = 1.5, title }: P) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth={strokeWidth} {...svgProps(className, title)}>
      <path d="M19.5 14.6 A8 8 0 1 1 9.4 4.5 A6.4 6.4 0 0 0 19.5 14.6 Z" />
      <circle cx="17.6" cy="5.4" r="0.6" fill="currentColor" />
    </svg>
  );
}

export function Fork({ className, strokeWidth = 1.4, title }: P) {
  return (
    <svg viewBox="0 0 60 120" strokeWidth={strokeWidth} {...svgProps(className, title)}>
      <path pathLength={1} d="M18 8 V 40 C 18 50, 42 50, 42 40 V 8" />
      <path pathLength={1} d="M26 8 V 38 M 34 8 V 38" />
      <path pathLength={1} d="M30 48 C 28 70, 26 96, 30 112 C 34 96, 32 70, 30 48" />
    </svg>
  );
}

export function WineGlass({ className, strokeWidth = 1.4, title }: P) {
  return (
    <svg viewBox="0 0 80 120" strokeWidth={strokeWidth} {...svgProps(className, title)}>
      <path pathLength={1} d="M18 10 H 62 C 66 40, 56 60, 40 62 C 24 60, 14 40, 18 10 Z" />
      <path pathLength={1} d="M20 34 C 32 30, 48 38, 60 34" />
      <path pathLength={1} d="M40 62 V 104" />
      <path pathLength={1} d="M22 108 C 32 104, 48 104, 58 108" />
    </svg>
  );
}

export function BistroTable({ className, strokeWidth = 1.4, title }: P) {
  return (
    <svg viewBox="0 0 160 120" strokeWidth={strokeWidth} {...svgProps(className, title)}>
      <ellipse pathLength={1} cx="80" cy="50" rx="38" ry="7" />
      <path pathLength={1} d="M80 57 V 104 M 64 108 L 80 104 L 96 108" />
      <path pathLength={1} d="M20 30 V 108 M 20 70 H 44 V 108 M 20 30 C 22 22, 36 22, 40 30 V 70" />
      <path pathLength={1} d="M140 30 V 108 M 140 70 H 116 V 108 M 140 30 C 138 22, 124 22, 120 30 V 70" />
      <path pathLength={1} d="M70 42 V 30 C 70 24, 76 22, 76 30 V 42" />
    </svg>
  );
}

export function HandArrow({ className, strokeWidth = 1.6 }: P) {
  return (
    <svg viewBox="0 0 120 60" strokeWidth={strokeWidth} {...svgProps(className)}>
      <path pathLength={1} d="M6 12 C 30 48, 70 54, 108 30" />
      <path pathLength={1} d="M96 22 L 110 29 L 100 42" />
    </svg>
  );
}

export function HandCircle({ className, strokeWidth = 1.6 }: P) {
  return (
    <svg viewBox="0 0 200 120" strokeWidth={strokeWidth} preserveAspectRatio="none" {...svgProps(className)}>
      <path pathLength={1} d="M150 14 C 90 2, 14 20, 10 62 C 6 104, 120 120, 176 92 C 206 76, 196 26, 128 16" />
    </svg>
  );
}

export function StreetMap({ className }: P) {
  return (
    <svg viewBox="0 0 400 300" {...svgProps(className)} strokeWidth={1.2}>
      <g opacity="0.55">
        <path d="M0 210 C 90 196, 180 170, 400 120" />
        <path d="M30 0 C 60 90, 110 190, 140 300" />
        <path d="M250 0 C 236 100, 250 200, 300 300" />
        <path d="M0 90 C 120 96, 260 70, 400 40" />
        <path d="M0 270 L 400 236" />
        <path d="M360 0 L 330 300" />
      </g>
      <path pathLength={1} d="M60 280 C 110 250, 140 210, 180 190 S 222 160, 228 142" strokeDasharray="4 6" />
      <circle cx="232" cy="134" r="11" fill="#e9b900" stroke="currentColor" />
      <circle cx="232" cy="134" r="20" strokeOpacity="0.5" />
    </svg>
  );
}

export function Starburst({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`burst inline-block bg-[var(--color-poster-yellow)] ${className}`} />;
}

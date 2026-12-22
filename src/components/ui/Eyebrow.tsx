/** Editorial section label: "THE PLACE". No rule: sections breathe through spacing. */
export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <span className="t-label whitespace-nowrap">{children}</span>
    </div>
  );
}

/** Buttons and links carry no arrow; kept so existing call sites stay valid. */
export function Arrow() {
  return null;
}

export function DemoBadge({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 border border-current px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-[0.14em] ${className}`}
    >
      {label}
    </span>
  );
}

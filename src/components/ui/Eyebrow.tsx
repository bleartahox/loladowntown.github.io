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

/** "Example" badges are hidden at the owner's request; the demo banner and demo notes still say the content is a sample. */
export function DemoBadge(_props: { label: string; className?: string }) {
  return null;
}


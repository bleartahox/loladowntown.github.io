import { Logo } from "@/components/brand/Logo";

/**
 * The yellow doors. Pure CSS animation (see globals.css "ENTRANCE").
 * Activated by the head script on every full page load (src/lib/theme-script.ts).
 * pointer-events: none: it never blocks interaction.
 */
export function Intro() {
  return (
    <div className="intro" aria-hidden="true">
      <div className="intro-door left" />
      <div className="intro-door right" />
      <div className="intro-logo text-[clamp(48px,9vw,96px)]">
        <Logo title="" />
      </div>
    </div>
  );
}

export function DemoBanner({ text }: { text: string }) {
  return (
    <div className="demo-banner relative z-[55] bg-ink px-4 py-1.5 text-center text-[11.5px] font-semibold tracking-[0.06em] text-cream">
      {text}
    </div>
  );
}

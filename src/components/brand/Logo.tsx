import { siteConfig } from "@/config/site";

/**
 * KING lola. wordmark.
 * Renders the ORIGINAL logo file when configured (siteConfig.brand.logoSrc).
 * Until then: a TEMPORARY hand-lettered placeholder that keeps the
 * irregular, handwritten character and the final period of the mark.
 * Never replace with a generic serif wordmark (see ASSETS.md).
 */
export function Logo({ className = "", title = "KING lola." }: { className?: string; title?: string }) {
  if (siteConfig.brand.logoSrc) {
    // The original mark, drawn as a mask so it takes the current text colour (ink by day, cream by night).
    // A logo uploaded in the dashboard arrives as --logo-url / --logo-aspect on <html> (see [locale]/layout.tsx).
    const url = `var(--logo-url, url(${siteConfig.brand.logoSrc}))`;
    const height = /(^|\s)h-/.test(className) ? "" : "h-[1.4em]";
    return (
      <span
        role={title ? "img" : undefined}
        aria-label={title || undefined}
        aria-hidden={title ? undefined : true}
        className={`inline-block bg-current align-middle ${height} ${className}`}
        style={{
          aspectRatio: `var(--logo-aspect, ${siteConfig.brand.logoAspect})`,
          maskImage: url,
          WebkitMaskImage: url,
          maskSize: "contain",
          WebkitMaskSize: "contain",
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
          maskPosition: "left center",
          WebkitMaskPosition: "left center",
        }}
      />
    );
  }
  const letters = [
    { c: "l", r: -4, y: 0.02 },
    { c: "o", r: 3, y: -0.02 },
    { c: "l", r: -2, y: 0.03 },
    { c: "a", r: 5, y: 0 },
  ];
  return (
    <span role="img" aria-label={title} className={`inline-flex items-baseline gap-[0.12em] leading-none ${className}`}>
      <span aria-hidden="true" className="t-hand text-[0.46em] tracking-[0.06em]" style={{ transform: "rotate(-3deg) translateY(-0.1em)" }}>
        KING
      </span>
      <span aria-hidden="true" className="t-hand inline-flex font-bold">
        {letters.map((l, i) => (
          <span key={i} className="inline-block" style={{ transform: `rotate(${l.r}deg) translateY(${l.y}em)` }}>
            {l.c}
          </span>
        ))}
        <span className="inline-block" style={{ transform: "translate(0.02em, 0.02em) scale(1.25)" }}>
          .
        </span>
      </span>
    </span>
  );
}

import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

/**
 * A link whose destination can be changed in the dashboard.
 * Internal paths ("/menu") keep the locale-aware Link exactly as before;
 * an external https:// link opens in a new tab.
 */
export function CmsLink({ href, className, children, newTabLabel }: { href: string; className?: string; children: ReactNode; newTabLabel?: string }) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  const external = href.startsWith("https://");
  return (
    <a href={href} className={className} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
      {external && newTabLabel && <span className="sr-only"> {newTabLabel}</span>}
    </a>
  );
}

import type { ReactNode } from "react";

/** Page transition: a short fade/rise on every navigation (300–500ms). */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}

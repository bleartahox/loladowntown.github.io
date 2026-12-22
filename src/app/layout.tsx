import type { ReactNode } from "react";
import "./globals.css";

// The <html> element is rendered by src/app/[locale]/layout.tsx (public
// site) and src/app/admin/layout.tsx (dashboard).
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}

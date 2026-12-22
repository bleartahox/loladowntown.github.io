import Link from "next/link";
import "./globals.css";

// Fallback for requests outside a locale (rare: the proxy adds one).
export default function GlobalNotFound() {
  return (
    <html lang="sq">
      <body style={{ background: "#f5f1e8", color: "#151513", fontFamily: "Georgia, serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <div style={{ textAlign: "center", padding: 24 }}>
          <p style={{ fontSize: 64, fontStyle: "italic", margin: 0 }}>Derë e gabuar.</p>
          <p>Wrong door.</p>
          <Link href="/sq" style={{ display: "inline-block", marginTop: 24, background: "#e9b900", color: "#151513", padding: "14px 24px", fontFamily: "sans-serif", fontWeight: 700, textDecoration: "none" }}>
            Lola
          </Link>
        </div>
      </body>
    </html>
  );
}

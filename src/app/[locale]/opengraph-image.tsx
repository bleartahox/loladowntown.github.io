import { ImageResponse } from "next/og";

export const alt = "Lola Downtown, Prishtina: Lola by day, Lolita by night";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Branded share image: yellow door half / midnight half. */
export default async function OgImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const sq = locale === "sq";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", fontFamily: "serif" }}>
        <div style={{ width: "50%", height: "100%", background: "#E9B900", color: "#151513", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64 }}>
          <div style={{ fontSize: 22, letterSpacing: 6, fontFamily: "sans-serif", fontWeight: 700 }}>{sq ? "PRISHTINË, KOSOVË" : "DOWNTOWN PRISHTINA"}</div>
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 0.9 }}>
            <div style={{ fontSize: 150, letterSpacing: -6 }}>lola</div>
            <div style={{ fontSize: 64, fontStyle: "italic" }}>{sq ? "ditën." : "by day."}</div>
          </div>
        </div>
        <div style={{ width: "50%", height: "100%", background: "#111110", color: "#F5F1E8", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64 }}>
          <div style={{ fontSize: 22, letterSpacing: 6, fontFamily: "sans-serif", fontWeight: 700, color: "#EAA329" }}>LOLA DOWNTOWN</div>
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 0.9 }}>
            <div style={{ fontSize: 150, letterSpacing: -6, fontStyle: "italic", fontWeight: 800 }}>lolita</div>
            <div style={{ fontSize: 64, fontStyle: "italic", color: "#EAA329" }}>{sq ? "natën." : "by night."}</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}

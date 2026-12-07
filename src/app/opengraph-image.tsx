import { ImageResponse } from "next/og";

export const alt = "Alphacentauric Studio — AI automation, agents and web design";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default social share card for every page (graphite + lime studio theme). */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0c0d0c",
          color: "#f4f5f2",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 14,
              background: "#9dff3a",
              color: "#0c0d0c",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 800,
            }}
          >
            AC
          </div>
          <div style={{ fontSize: 32, fontWeight: 700, letterSpacing: -0.5 }}>Alphacentauric Studio</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>
            AI agents, automation and websites that run your business.
          </div>
          <div style={{ fontSize: 28, color: "#a3a69f" }}>
            For startups and small businesses worldwide · Quoted in USD
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#9dff3a" }}>
          <span>alphacentauric.com</span>
          <span style={{ color: "#a3a69f" }}>Templates · SaaS kits · AI workflows</span>
        </div>
      </div>
    ),
    size,
  );
}

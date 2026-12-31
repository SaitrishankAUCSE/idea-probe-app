import { ImageResponse } from "next/og";
export const alt = "IdeaProbe — Validate before you build";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#eaeae7", padding: 70, fontFamily: "sans-serif" }}>
      <div style={{ width: "100%", display: "flex", flexDirection: "column", background: "#fafaf7", borderRadius: 36, padding: 50, border: "2px solid rgba(0,0,0,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div style={{ width: 110, height: 110, borderRadius: 999, background: "linear-gradient(135deg,#2b2e31 0%,#c9ccce 60%,#f1f1ee 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 42, height: 66, borderRadius: 999, background: "#f4f4f1" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 58, fontWeight: 800, color: "#111111" }}>IdeaProbe</div>
            <div style={{ fontSize: 32, color: "#5a5e62" }}>Validate before you build</div>
          </div>
        </div>
        <div style={{ display: "flex", marginTop: 48, justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: "#111111" }}>Get a clear startup idea report</div>
            <div style={{ fontSize: 29, color: "#373a3e" }}>Score · Competitors · Risks · Roadmap</div>
            <div style={{ fontSize: 29, color: "#15803d", fontWeight: 700 }}>3 free validations every day</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", background: "#111111", borderRadius: 28, padding: 34, width: 220 }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: "white" }}>68/100</div>
            <div style={{ fontSize: 22, color: "#bec3c8", marginTop: 10 }}>Sample score</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#7cc9b0", marginTop: 12 }}>Pivot</div>
          </div>
        </div>
      </div>
    </div>,
    size
  );
}

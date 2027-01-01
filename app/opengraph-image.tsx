import { ImageResponse } from "next/og";
import { LogoMark } from "@/lib/og-logo";

export const alt = "IdeaProbe — Validate before you build";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#eaeae7",
          fontFamily: "sans-serif",
          padding: 56,
        }}
      >
        {/* Main logo, big and centred */}
        <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
          <LogoMark size={168} />
          <div style={{ display: "flex", fontSize: 118, letterSpacing: -3 }}>
            <span style={{ color: "#141414", fontWeight: 500 }}>Idea</span>
            <span style={{ color: "#383b3e", fontWeight: 300 }}>Probe</span>
          </div>
        </div>
        <div style={{ fontSize: 40, color: "#111111", fontWeight: 700, marginTop: 44 }}>
          Validate before you build
        </div>
        <div style={{ fontSize: 29, color: "#5a5e62", marginTop: 14 }}>
          Score · Competitors · Risks · Roadmap
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginTop: 36,
            background: "#111111",
            borderRadius: 999,
            padding: "14px 30px",
          }}
        >
          <span style={{ fontSize: 27, color: "white", fontWeight: 700 }}>
            3 free lifetime validations
          </span>
          <span style={{ fontSize: 27, color: "#7cc9b0", fontWeight: 800 }}>68/100 sample</span>
        </div>
      </div>
    ),
    size
  );
}

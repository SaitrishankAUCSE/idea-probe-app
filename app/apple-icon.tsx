import { ImageResponse } from "next/og";
export const size = { width: 512, height: 512 };
export const contentType = "image/png";
export default function Icon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#111111", borderRadius: 112 }}>
      <div style={{ width: 330, height: 330, borderRadius: 999, background: "linear-gradient(135deg,#3a3d40 0%,#c9ccce 55%,#f1f1ee 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 120, height: 190, borderRadius: 999, background: "#f4f4f1" }} />
      </div>
    </div>,
    size
  );
}

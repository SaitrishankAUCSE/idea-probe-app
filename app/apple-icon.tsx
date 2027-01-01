import { ImageResponse } from "next/og";
import { LogoMark } from "@/lib/og-logo";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#111111",
          borderRadius: 112,
        }}
      >
        <LogoMark size={392} />
      </div>
    ),
    size
  );
}

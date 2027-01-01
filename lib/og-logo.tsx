/**
 * IdeaProbe logo mark for share image / favicon / app icon.
 * Matches the website header logo: silver disc, dark crescent on the left,
 * fine rays from the hub. This is the main logo used everywhere.
 * Built from divs because next/og (Satori) renders these reliably.
 */
export function LogoMark({ size = 110 }: { size?: number }) {
  const rays = Array.from({ length: 18 }, (_, i) => {
    const angle = i * 20;
    const alpha = 0.25 + 0.55 * ((Math.cos(((angle - 20) * Math.PI) / 180) + 1) / 2);
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: size * 0.44,
          top: size / 2 - Math.max(1.5, size * 0.012),
          width: size * 0.42,
          height: Math.max(2, size * 0.024),
          borderRadius: 999,
          background: `rgba(42,45,48,${alpha.toFixed(2)})`,
          transform: `rotate(${angle}deg)`,
          transformOrigin: "left center",
        }}
      />
    );
  });

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        borderRadius: 999,
        overflow: "hidden",
        display: "flex",
        background:
          "radial-gradient(circle at 62% 48%, #f1f1ee 0%, #c8cbce 55%, #808488 88%, #4a4d50 100%)",
        border: `${Math.max(1, size * 0.012)}px solid rgba(0,0,0,0.16)`,
        flexShrink: 0,
      }}
    >
      {/* dark crescent on the left, like the site header logo */}
      <div
        style={{
          position: "absolute",
          left: -size * 0.34,
          top: size * 0.04,
          width: size * 0.72,
          height: size * 0.92,
          borderRadius: 999,
          background: "rgba(43,46,49,0.78)",
        }}
      />
      {rays}
      {/* hub */}
      <div
        style={{
          position: "absolute",
          left: size * 0.44 - size * 0.155,
          top: size / 2 - size * 0.155,
          width: size * 0.31,
          height: size * 0.31,
          borderRadius: 999,
          background: "rgba(232,234,231,0.92)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: size * 0.13,
            height: size * 0.13,
            borderRadius: 999,
            background: "#f4f4f1",
          }}
        />
      </div>
    </div>
  );
}

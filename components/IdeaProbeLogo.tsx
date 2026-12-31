export function IdeaProbeLogo({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  const rays = Array.from({ length: 18 }, (_, i) => {
    const angle = (i * 20 * Math.PI) / 180;
    const hubX = 14;
    const hubY = 16;
    const r1 = 5.4;
    const r2 = 13.8;
    const x1 = hubX + Math.cos(angle) * r1;
    const y1 = hubY + Math.sin(angle) * r1;
    const x2 = 16 + Math.cos(angle + 0.25) * r2;
    const y2 = 16 + Math.sin(angle + 0.25) * r2;
    const alpha = 0.22 + 0.58 * ((Math.cos(angle - 0.35) + 1) / 2);

    return (
      <line
        key={i}
        x1={x1.toFixed(2)}
        y1={y1.toFixed(2)}
        x2={x2.toFixed(2)}
        y2={y2.toFixed(2)}
        stroke={`rgba(42, 45, 48, ${alpha.toFixed(2)})`}
        strokeWidth="0.95"
        strokeLinecap="round"
      />
    );
  });

  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="ideaProbeHeaderDisc" cx="62%" cy="48%" r="60%">
          <stop offset="0%" stopColor="#F1F1EE" />
          <stop offset="55%" stopColor="#C8CBCE" />
          <stop offset="88%" stopColor="#808488" />
          <stop offset="100%" stopColor="#4A4D50" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="14.5" fill="url(#ideaProbeHeaderDisc)" />
      <path
        d="M14.5 3.2C8.8 4.2 4.8 9.5 4.8 16c0 6.5 4 11.8 9.7 12.8-3.1-1.9-5-6.9-5-12.8 0-5.9 1.9-10.9 5-12.8Z"
        fill="#2B2E31"
        opacity="0.72"
      />
      {rays}
      <circle cx="13.5" cy="16" r="5" fill="#D8D9D6" opacity="0.7" />
      <circle cx="16" cy="16" r="14.2" fill="none" stroke="rgba(0,0,0,0.14)" strokeWidth="0.7" />
    </svg>
  );
}

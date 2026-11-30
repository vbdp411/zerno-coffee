/** Иллюстрации к «Пути зерна». Линии — currentColor, чтобы работать на любом фоне шага. */

const svgProps = {
  viewBox: "0 0 240 180",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export function FarmArt({ className }: { className?: string }) {
  return (
    <svg {...svgProps} className={className}>
      <circle cx="182" cy="44" r="20" fill="#D9A441" />
      <path d="M0 150 C 40 100, 80 96, 120 128 S 200 110, 240 132 V180 H0Z" fill="#5B6B3A" stroke="none" opacity="0.55" />
      <path d="M0 162 C 50 128, 110 132, 150 152 S 220 146, 240 156" />
      {/* куст кофе */}
      <path d="M88 160 V70" />
      {[
        [88, 82, -1],
        [88, 100, 1],
        [88, 118, -1],
        [88, 136, 1],
      ].map(([x, y, s], i) => (
        <g key={i}>
          <path d={`M${x} ${y} q ${s * 26} -18 ${s * 44} -4 q ${s * -20} 16 ${s * -44} 4z`} fill="#2F4A3A" />
          <circle cx={x + s * 12} cy={y + 10} r="5" fill="#C8402A" />
          <circle cx={x + s * 22} cy={y + 12} r="5" fill="#C8402A" />
        </g>
      ))}
      <path d="M150 160 V96" />
      <path d="M150 112 q 20 -14 34 -2 q -16 12 -34 2z" fill="#2F4A3A" />
      <path d="M150 128 q -20 -14 -34 -2 q 16 12 34 2z" fill="#2F4A3A" />
    </svg>
  );
}

export function HarvestArt({ className }: { className?: string }) {
  return (
    <svg {...svgProps} className={className}>
      {/* корзина */}
      <path d="M50 92 H190 L172 166 H68Z" fill="#D8C3A0" stroke="#1E1A17" />
      <path d="M58 112 H182 M64 136 H176 M90 92 L96 166 M120 92 V166 M150 92 L144 166" stroke="#1E1A17" strokeWidth="2" opacity="0.5" />
      <path d="M70 92 C 70 40, 170 40, 170 92" />
      {/* ягоды */}
      {[
        [76, 84], [92, 78], [108, 84], [124, 76], [140, 82], [156, 78], [168, 86],
        [84, 70], [116, 66], [148, 68], [100, 62],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="9" fill={i % 3 === 0 ? "#6E3B4E" : "#E8694E"} stroke="#1E1A17" strokeWidth="2" />
          <circle cx={cx - 3} cy={cy - 3} r="2" fill="#F3EBDD" stroke="none" opacity="0.8" />
        </g>
      ))}
    </svg>
  );
}

export function RoastArt({ className }: { className?: string }) {
  return (
    <svg {...svgProps} className={className}>
      {/* воронка загрузки */}
      <path d="M86 14 H138 L122 44 H102Z" fill="#D8C3A0" stroke="#1E1A17" />
      {/* барабан */}
      <circle cx="112" cy="90" r="44" fill="#2B1D16" />
      <circle cx="112" cy="90" r="28" />
      <circle cx="112" cy="90" r="8" fill="#E2712B" stroke="none" />
      <path d="M112 44 V36 M68 130 L60 164 M156 130 L164 164" />
      <path d="M52 164 H172" />
      {/* лоток остывания */}
      <ellipse cx="196" cy="146" rx="34" ry="10" fill="#D8C3A0" stroke="#1E1A17" />
      {[[184, 142], [198, 140], [210, 145], [192, 148]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="4" ry="6" fill="#4A2C1A" stroke="none" transform={`rotate(${i * 30} ${x} ${y})`} />
      ))}
      {/* жар */}
      <path d="M100 164 q4 -10 8 0 q4 -10 8 0" stroke="#E2712B" />
    </svg>
  );
}

export function CupArt({ className }: { className?: string }) {
  return (
    <svg {...svgProps} className={className}>
      <g className="steam">
        <path d="M100 56 c -10 -14 10 -22 0 -40" />
        <path d="M122 56 c -10 -14 10 -22 0 -40" />
        <path d="M144 56 c -10 -14 10 -22 0 -40" />
      </g>
      <ellipse cx="122" cy="154" rx="78" ry="14" fill="#D8C3A0" stroke="#F3EBDD" />
      <path d="M70 70 H174 L164 140 Q160 152 146 152 H98 Q84 152 80 140Z" fill="#F3EBDD" stroke="#F3EBDD" />
      <path d="M172 84 q 30 0 24 26 q -6 20 -30 18" stroke="#F3EBDD" strokeWidth="6" />
      <ellipse cx="122" cy="72" rx="50" ry="8" fill="#6B3F24" stroke="#F3EBDD" />
    </svg>
  );
}

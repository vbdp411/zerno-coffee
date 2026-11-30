import { useId } from "react";

/** Круглый штемпель «Обжарено во вторник» — символ свежести, который проходит через весь сайт. */
export function Stamp({ className, color = "#C8402A" }: { className?: string; color?: string }) {
  const id = `ring-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true" focusable="false">
      <defs>
        <path id={id} d="M80 80 m-58 0 a58 58 0 1 1 116 0 a58 58 0 1 1 -116 0" />
      </defs>
      <g fill="none" stroke={color} strokeWidth="3">
        <circle cx="80" cy="80" r="76" />
        <circle cx="80" cy="80" r="44" strokeWidth="2" />
      </g>
      {/* Длина окружности r=58 ≈ 364: textLength растягивает надпись ровно на весь круг. */}
      <text fill={color} style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 500 }}>
        <textPath href={`#${id}`} textLength="356" lengthAdjust="spacing">
          СВЕЖАЯ ОБЖАРКА ✦ ЗЕРНО ✦ ВТОРНИК ✦
        </textPath>
      </text>
      <text x="80" y="78" textAnchor="middle" fill={color} style={{ fontFamily: "var(--font-display), var(--font-display-lat)", fontSize: 10 }}>
        ОБЖАРЕНО
      </text>
      <text x="80" y="94" textAnchor="middle" fill={color} style={{ fontFamily: "var(--font-mono)", fontSize: 8.5, letterSpacing: "0.1em" }}>
        ВО ВТОРНИК
      </text>
    </svg>
  );
}

/** Кофейное зерно с бороздкой. */
export function Bean({ className, color = "#4A2C1A" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 40 56" className={className} aria-hidden="true" focusable="false">
      <ellipse cx="20" cy="28" rx="17" ry="25" fill={color} stroke="#1E1A17" strokeWidth="2" />
      <path d="M20 5 C 10 18, 30 36, 20 51" fill="none" stroke="#F3EBDD" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

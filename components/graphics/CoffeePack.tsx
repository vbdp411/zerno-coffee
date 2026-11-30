import { useId } from "react";
import type { LabelPattern, Product, Roast } from "@/data/products";

const INK = "#1E1A17";
const PAPER = "#F3EBDD";

/** Узоры этикеток: каждый — плитка 12×12 (топография — 24×24). */
function PatternTile({ id, pattern, color, stroke }: { id: string; pattern: LabelPattern; color: string; stroke: string }) {
  const s = { stroke, strokeWidth: 1.6, fill: "none" } as const;
  const size = pattern === "topo" ? 24 : 12;
  let content: React.ReactNode;
  switch (pattern) {
    case "waves":
      content = <path d="M0 6 Q3 1 6 6 T12 6" {...s} />;
      break;
    case "stripes":
      content = <path d="M-3 3 L3 -3 M0 12 L12 0 M9 15 L15 9" {...s} strokeWidth={2.4} />;
      break;
    case "diamonds":
      content = <path d="M6 1.5 L10.5 6 L6 10.5 L1.5 6Z" fill={stroke} />;
      break;
    case "dots":
      content = <circle cx="6" cy="6" r="2.1" fill={stroke} />;
      break;
    case "topo":
      content = (
        <g {...s} strokeWidth={1.2}>
          <circle cx="12" cy="12" r="3.5" />
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="12" cy="12" r="11.5" />
        </g>
      );
      break;
    case "zigzag":
      content = <polyline points="0,9 3,3 6,9 9,3 12,9" {...s} />;
      break;
    case "triangles":
      content = <path d="M0 11 L6 2 L12 11Z" fill={stroke} />;
      break;
    case "grid":
      content = <path d="M0 0.5 H12 M0.5 0 V12" {...s} strokeWidth={1.2} />;
      break;
    case "rays":
      content = (
        <g fill={stroke}>
          <rect x="0" y="0" width="3.2" height="12" />
          <rect x="7" y="0" width="1.2" height="12" />
        </g>
      );
      break;
    case "crosses":
      content = <path d="M6 2.5 V9.5 M2.5 6 H9.5" {...s} strokeWidth={2} />;
      break;
  }
  return (
    <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
      <rect width={size} height={size} fill={color} />
      {content}
    </pattern>
  );
}

const ROAST_DOTS: Record<Roast, number> = { light: 1, medium: 2, dark: 3 };

export interface CoffeePackProps {
  product: Pick<Product, "name" | "country" | "region" | "roast" | "notes" | "label" | "lot">;
  /** Показывать вкусовые ноты на этикетке при наведении на родителя с классом group. */
  notesOnHover?: boolean;
  className?: string;
  /** Декоративная пачка (рядом есть текст) — скрыть от скринридеров. */
  decorative?: boolean;
}

export function CoffeePack({ product, notesOnHover = false, className, decorative = true }: CoffeePackProps) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9]/g, "");
  const patternId = `pt-${uid}`;
  const shadeId = `sh-${uid}`;
  const { color, pattern, ink } = product.label;
  const lineColor = ink === "paper" ? PAPER : INK;
  const country = product.country.toUpperCase();
  const countrySize = Math.min(24, 116 / (country.length * 0.98));

  return (
    <svg
      viewBox="0 0 240 320"
      className={className}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `Пачка кофе ${product.country}, ${product.name}`}
      focusable="false"
    >
      <defs>
        <PatternTile id={patternId} pattern={pattern} color={color} stroke={lineColor} />
        <linearGradient id={shadeId} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={INK} stopOpacity="0.28" />
          <stop offset="0.12" stopColor={INK} stopOpacity="0" />
          <stop offset="0.7" stopColor={PAPER} stopOpacity="0.1" />
          <stop offset="0.88" stopColor={INK} stopOpacity="0" />
          <stop offset="1" stopColor={INK} stopOpacity="0.3" />
        </linearGradient>
      </defs>

      {/* тень от пачки на бумаге */}
      <ellipse cx="122" cy="312" rx="98" ry="7" fill={INK} opacity="0.18" />

      {/* корпус пачки */}
      <path d="M30 40 H210 L222 296 Q222 308 210 308 H30 Q18 308 18 296 Z" fill={color} />
      <path d="M30 40 H210 L222 296 Q222 308 210 308 H30 Q18 308 18 296 Z" fill={`url(#${shadeId})`} />
      <path
        d="M30 40 H210 L222 296 Q222 308 210 308 H30 Q18 308 18 296 Z"
        fill="none"
        stroke={INK}
        strokeWidth="2.5"
      />

      {/* запаянный верх с насечкой */}
      <rect x="26" y="16" width="188" height="28" rx="2" fill={color} stroke={INK} strokeWidth="2.5" />
      <rect x="26" y="16" width="188" height="28" rx="2" fill={INK} opacity="0.14" />
      <path
        d={Array.from({ length: 30 }, (_, i) => `M${33 + i * 6} 22 V38`).join(" ")}
        stroke={INK}
        strokeWidth="1"
        opacity="0.35"
      />

      {/* клапан дегазации */}
      <circle cx="190" cy="70" r="8" fill={PAPER} stroke={INK} strokeWidth="2" />
      <circle cx="190" cy="70" r="3" fill={INK} />

      {/* этикетка */}
      <g>
        <rect x="50" y="92" width="140" height="176" fill={PAPER} stroke={INK} strokeWidth="2" />
        <rect x="50" y="92" width="140" height="44" fill={`url(#${patternId})`} />
        <line x1="50" y1="136" x2="190" y2="136" stroke={INK} strokeWidth="2" />

        <text
          x="120"
          y="156"
          textAnchor="middle"
          fill={INK}
          style={{ fontFamily: "var(--font-mono)", fontSize: 8, letterSpacing: "0.16em" }}
        >
          ЗЕРНО · ОБЖАРОЧНАЯ
        </text>
        <text
          x="120"
          y={186}
          textAnchor="middle"
          fill={INK}
          style={{ fontFamily: "var(--font-display), var(--font-display-lat)", fontSize: countrySize }}
        >
          {country}
        </text>
        <text
          x="120"
          y="206"
          textAnchor="middle"
          fill={INK}
          style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.08em" }}
        >
          {product.name.toUpperCase()}
        </text>
        <line x1="62" y1="220" x2="178" y2="220" stroke={INK} strokeWidth="1.5" strokeDasharray="4 3" />

        {/* степень обжарки: 1–3 точки */}
        <g>
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={70 + i * 14}
              cy="242"
              r="4.5"
              fill={i < ROAST_DOTS[product.roast] ? INK : "none"}
              stroke={INK}
              strokeWidth="1.5"
            />
          ))}
        </g>
        <text
          x="178"
          y="246"
          textAnchor="end"
          fill={INK}
          style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.1em" }}
        >
          ЛОТ {product.lot}
        </text>

        {notesOnHover && (
          <g className="pack-notes">
            <rect x="50" y="136" width="140" height="132" fill={color} stroke={INK} strokeWidth="2" />
            <text
              x="120"
              y="162"
              textAnchor="middle"
              fill={lineColor}
              style={{ fontFamily: "var(--font-mono)", fontSize: 8, letterSpacing: "0.2em" }}
            >
              ВКУСОВЫЕ НОТЫ
            </text>
            {product.notes.map((note, i) => (
              <text
                key={note}
                x="120"
                y={192 + i * 24}
                textAnchor="middle"
                fill={lineColor}
                style={{ fontFamily: "var(--font-display), var(--font-display-lat)", fontSize: note.length > 13 ? 11 : 14 }}
              >
                {note.toUpperCase()}
              </text>
            ))}
          </g>
        )}
      </g>

      {/* сгиб дна */}
      <path d="M24 284 H216" stroke={INK} strokeWidth="1.2" opacity="0.35" />
    </svg>
  );
}

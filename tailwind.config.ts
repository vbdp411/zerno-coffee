import type { Config } from "tailwindcss";

/**
 * ЗЕРНО — дизайн-система «Этикетка обжарщика».
 *
 * Принцип: сайт — это крафтовая пачка. Бумага, типографская краска,
 * красный штемпель с датой обжарки и машинописные данные лота.
 *
 * Контраст (WCAG):
 *  ink на paper          ≈ 15.8 : 1  — основной текст
 *  ink на kraft          ≈ 10.0 : 1  — текст на карточках
 *  stamp-ink на paper    ≈  5.0 : 1  — акцентный текст и кнопки (AA)
 *  olive на paper        ≈  4.9 : 1  — вкусовые ноты (AA)
 *  stamp (#C8402A)       ≈  4.2 : 1  — только крупный текст, иконки, штампы
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx}",
  ],
  theme: {
    // Mobile-first: базовые стили — для 375px, дальше расширяем.
    screens: {
      sm: "480px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      colors: {
        paper: {
          DEFAULT: "#F3EBDD", // фон: светлый крафт
          deep: "#EADFCB", // разделители, подложки полей
        },
        ink: {
          DEFAULT: "#1E1A17", // типографская краска
          soft: "#4A423B", // второстепенный текст (≈ 8.9 : 1 на paper)
        },
        stamp: {
          DEFAULT: "#C8402A", // штемпель: крупное, декор
          ink: "#A3341F", // текст и кнопки (AA)
          light: "#E8694E", // акцент на тёмном фоне (≈ 5 : 1 на ink)
        },
        kraft: {
          DEFAULT: "#D8C3A0", // крафт-пакет: карточки, поверхности
          dark: "#BFA57B",
        },
        olive: {
          DEFAULT: "#5B6B3A", // вкусовые ноты, «успех»
          light: "#8C9A63",
          dark: "#4A5730", // на крафте: 4.5 : 1 даже на сплошном kraft
        },
        // Палитра этикеток: у каждого сорта свой цвет пачки.
        label: {
          sky: "#7FA3B8",
          rust: "#B5532F",
          mustard: "#D9A441",
          plum: "#6E3B4E",
          moss: "#6F7F4A",
          clay: "#C7805C",
          night: "#2F3A4A",
          rose: "#D79A8E",
          sand: "#E3CFA4",
          forest: "#2F4A3A",
        },
      },
      fontFamily: {
        // Переменные задаются в app/layout.tsx через next/font/google.
        display: ["var(--font-display)", "var(--font-display-lat)", "Impact", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Плавная шкала: от 375px до 1440px без скачков.
        "display-xl": ["clamp(2.5rem, 0.9rem + 6.6vw, 7.5rem)", { lineHeight: "0.92", letterSpacing: "-0.01em" }],
        "display-l": ["clamp(2rem, 1.1rem + 4vw, 5rem)", { lineHeight: "0.95", letterSpacing: "-0.005em" }],
        "display-m": ["clamp(1.75rem, 1.3rem + 2vw, 3.25rem)", { lineHeight: "1", letterSpacing: "0" }],
        "display-s": ["clamp(1.375rem, 1.15rem + 1vw, 2rem)", { lineHeight: "1.1" }],
        marquee: ["clamp(2rem, 1.2rem + 3.6vw, 4.5rem)", { lineHeight: "1" }],
        lead: ["clamp(1.0625rem, 1rem + 0.35vw, 1.3125rem)", { lineHeight: "1.5" }],
        body: ["1rem", { lineHeight: "1.6" }],
        small: ["0.875rem", { lineHeight: "1.5" }],
        // Машинописные «данные лота»: всегда капс, с разрядкой.
        label: ["0.75rem", { lineHeight: "1.3", letterSpacing: "0.12em" }],
      },
      spacing: {
        gutter: "clamp(1.25rem, 0.8rem + 2vw, 3rem)", // поля страницы
        section: "clamp(4.5rem, 2.5rem + 8vw, 10rem)", // ритм между секциями
        tap: "2.75rem", // 44px — минимальная зона нажатия
      },
      minHeight: { tap: "2.75rem" },
      minWidth: { tap: "2.75rem" },
      maxWidth: {
        shell: "90rem", // 1440px — ширина «листа»
        prose: "38rem",
      },
      borderWidth: { 3: "3px" },
      borderRadius: {
        label: "2px", // этикетки почти без скругления
        pill: "999px",
      },
      boxShadow: {
        // «Оттиск» — жёсткая смещённая тень вместо мягкой: как печать.
        print: "4px 4px 0 0 #1E1A17",
        "print-sm": "2px 2px 0 0 #1E1A17",
        "print-stamp": "4px 4px 0 0 #A3341F",
      },
      transitionTimingFunction: {
        stamp: "cubic-bezier(0.2, 1.3, 0.4, 1)", // короткий «удар» с отдачей
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      transitionDuration: {
        quick: "180ms",
        stamp: "450ms",
      },
      zIndex: {
        header: "40",
        drawer: "60",
        cursor: "90",
      },
      keyframes: {
        "spin-slow": { to: { transform: "rotate(360deg)" } },
      },
      animation: {
        "spin-slow": "spin-slow 24s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;

import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Manrope } from "next/font/google";
import localFont from "next/font/local";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Cursor } from "@/components/motion/Cursor";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

/*
 * Dela Gothic One — японский шрифт: через next/font/google он приносит
 * 120+ @font-face (раздувая CSS до 130 КБ). Берём только кириллицу
 * и латиницу локально (OFL, см. app/fonts/DelaGothicOne-OFL.txt):
 * два семейства в одном стеке, браузер берёт глиф из нужного.
 */
const display = localFont({
  src: "./fonts/dela-gothic-one-cyrillic-400-normal.woff2",
  variable: "--font-display",
  display: "swap",
  // Без своего fallback: цифры и знаки должны браться из латинского файла, а не из Arial.
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" }],
});
const displayLatin = localFont({
  src: "./fonts/dela-gothic-one-latin-400-normal.woff2",
  variable: "--font-display-lat",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin", "cyrillic"],
  variable: "--font-mono",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-sans",
  display: "swap",
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ЗЕРНО — свежая обжарка каждый вторник",
    template: "%s · ЗЕРНО",
  },
  description:
    "Небольшая обжарочная: 10 сортов из 9 стран, обжарка по вторникам, доставка по России. Демо-проект для портфолио.",
  applicationName: "ЗЕРНО",
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "ЗЕРНО",
    title: "ЗЕРНО — свежая обжарка каждый вторник",
    description: "Кофе, который обжарили во вторник. Демо-проект интернет-магазина для портфолио.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#F3EBDD",
  width: "device-width",
  initialScale: 1,
};

/** Ставится до первой отрисовки: прятать блоки для анимации можно только с JS и без reduced-motion. */
const motionScript = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion-ok')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${display.variable} ${displayLatin.variable} ${mono.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body>
        <CartProvider>
          <MotionProvider>
            <div className="relative z-[1] flex min-h-dvh flex-col">
              <Header />
              <main id="main" className="flex-1 focus:outline-none" tabIndex={-1}>
                {children}
              </main>
              <Footer />
            </div>
            <CartDrawer />
            <Cursor />
          </MotionProvider>
        </CartProvider>
      </body>
    </html>
  );
}

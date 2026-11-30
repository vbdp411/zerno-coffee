"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

/**
 * Плавная прокрутка (Lenis) + общий «проявитель» секций.
 *
 * Lenis и GSAP подгружаются, когда страница загружена и браузер свободен. Lenis крутится на тикере
 * GSAP: один rAF на всё, ScrollTrigger видит каждый кадр прокрутки.
 * При prefers-reduced-motion ни то ни другое не создаётся.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const pathname = usePathname();
  const lastPath = useRef(pathname);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    // Lenis — после GSAP: тоже не нужен до первого экрана.
    loadGsap()
      .then((m) => import("lenis").then(({ default: LenisCtor }) => ({ ...m, LenisCtor })))
      .then(({ LenisCtor, gsap, ScrollTrigger }) => {
        if (cancelled) return;
        const instance = new LenisCtor({ autoRaf: false, lerp: 0.12 });
        instance.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => instance.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        setLenis(instance);
        cleanup = () => {
          gsap.ticker.remove(tick);
          instance.destroy();
        };
      });
    return () => {
      cancelled = true;
      cleanup?.();
      setLenis(null);
    };
  }, []);

  // Новая страница — наверх (Lenis хранит свою позицию прокрутки).
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    lenis?.scrollTo(0, { immediate: true, force: true });
  }, [pathname, lenis]);

  /*
   * Появление блоков [data-reveal]: сдвиг + прозрачность, по очереди.
   * Сделано на IntersectionObserver + CSS-переходе, без GSAP: блоки
   * не ждут загрузки библиотеки, а анимируются только opacity и transform.
   * Если прокрутка «перепрыгнула» блоки (End, якорь), показываем и всё,
   * что выше пересёкшегося блока, — ничего не остаётся невидимым.
   */
  useEffect(() => {
    if (!document.documentElement.classList.contains("motion-ok")) return;
    const pending = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)"));
    if (!pending.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const hits = entries.filter((e) => e.isIntersecting).map((e) => pending.indexOf(e.target as HTMLElement));
        if (!hits.length) return;
        const upTo = Math.max(...hits);
        let i = 0;
        pending.forEach((el, idx) => {
          if (idx > upTo || el.classList.contains("is-in")) return;
          el.style.setProperty("--rd", `${Math.min(i++, 6) * 80}ms`);
          el.classList.add("is-in");
          io.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    pending.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

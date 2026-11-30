"use client";

import { useEffect, useRef, useState } from "react";
import { loadGsap, MQ_FINE_POINTER, prefersReducedMotion } from "@/lib/gsap";

const INTERACTIVE = 'a, button, [role="button"], label, select, summary, [data-cursor]';

/**
 * Кружок-курсор. Системный курсор остаётся: кружок только подсказывает,
 * что под ним можно нажать. На тач-экранах и при reduced-motion не рендерится.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(MQ_FINE_POINTER);
    const update = () => setEnabled(mq.matches && !prefersReducedMotion());
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    loadGsap().then(({ gsap }) => {
      const el = dot.current;
      if (cancelled || !el) return;
      gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0 });
      const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
      let active = false;
      let visible = false;

      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        x(e.clientX);
        y(e.clientY);
        if (!visible) {
          visible = true;
          gsap.set(el, { x: e.clientX, y: e.clientY });
          gsap.to(el, { opacity: 1, duration: 0.2 });
        }
        const target = e.target as Element | null;
        const over = !!target?.closest?.(INTERACTIVE);
        if (over !== active) {
          active = over;
          gsap.to(el, { scale: active ? 2.6 : 1, duration: 0.35, ease: "expo.out" });
          el.dataset.active = String(active);
        }
      };
      const leave = () => {
        visible = false;
        gsap.to(el, { opacity: 0, duration: 0.2 });
      };
      const down = () => gsap.to(el, { scale: active ? 2.2 : 0.7, duration: 0.15 });
      const up = () => gsap.to(el, { scale: active ? 2.6 : 1, duration: 0.3, ease: "expo.out" });

      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      window.addEventListener("pointerdown", down);
      window.addEventListener("pointerup", up);
      cleanup = () => {
        window.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", leave);
        window.removeEventListener("pointerdown", down);
        window.removeEventListener("pointerup", up);
        gsap.killTweensOf(el);
      };
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={dot} aria-hidden="true" className="cursor-dot" />;
}

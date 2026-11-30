"use client";

import { useEffect, type DependencyList, type RefObject } from "react";
import type { gsap as GsapType } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";

export const MQ_REDUCED = "(prefers-reduced-motion: reduce)";
export const MQ_MOTION = "(prefers-reduced-motion: no-preference)";
export const MQ_FINE_POINTER = "(hover: hover) and (pointer: fine)";

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(MQ_REDUCED).matches;
}

export interface Motion {
  gsap: typeof GsapType;
  ScrollTrigger: typeof ScrollTriggerType;
}

let loading: Promise<Motion> | null = null;

/**
 * Ждём загрузки страницы, ещё 1,5 с и свободного браузера,
 * либо первого действия посетителя: прокрутка или касание сразу запускают
 * загрузку, чтобы анимации не опаздывали за пальцем.
 */
function whenIdle(): Promise<void> {
  return new Promise((resolve) => {
    const events = ["scroll", "wheel", "pointerdown", "keydown", "touchstart"] as const;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      events.forEach((e) => window.removeEventListener(e, go));
      resolve();
    };
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    // Пауза после load: на быстром соединении load наступает раньше первой
    // отрисовки, и без неё GSAP разбирался бы в одно время с первым экраном.
    const idle = () =>
      setTimeout(() => {
        if ("requestIdleCallback" in window) window.requestIdleCallback(go, { timeout: 1000 });
        else go();
      }, 1500);
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
  });
}

/**
 * GSAP грузится отдельным чанком, когда страница уже загружена и браузер свободен:
 * ~70 КБ анимационного JS не должны конкурировать с первой отрисовкой (LCP).
 * Все компоненты получают один и тот же экземпляр.
 */
export function loadGsap(): Promise<Motion> {
  if (!loading) {
    loading = whenIdle()
      .then(() => Promise.all([import("gsap"), import("gsap/ScrollTrigger")]))
      .then(([g, s]) => {
        g.gsap.registerPlugin(s.ScrollTrigger);
        return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger };
      });
  }
  return loading;
}

/**
 * Аналог useGSAP с ленивой загрузкой: всё, что создано в setup
 * (твины, ScrollTrigger, matchMedia), откатывается при размонтировании.
 */
export function useMotion(
  setup: (m: Motion) => void | (() => void),
  deps: DependencyList = [],
  scope?: RefObject<Element | null>,
) {
  useEffect(() => {
    let cancelled = false;
    let revert: (() => void) | undefined;
    loadGsap().then((m) => {
      if (cancelled) return;
      let cleanup: void | (() => void);
      const ctx = m.gsap.context(() => {
        cleanup = setup(m);
      }, scope?.current ?? undefined);
      revert = () => {
        if (typeof cleanup === "function") cleanup();
        ctx.revert();
      };
    });
    return () => {
      cancelled = true;
      revert?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

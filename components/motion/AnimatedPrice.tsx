"use client";

import { useEffect, useRef } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";
import { formatRub } from "@/lib/format";

/**
 * Цена, которая «докручивается» до нового значения.
 * Сама цифра скрыта от скринридера: итог объявляет aria-live-подпись рядом.
 */
export function AnimatedPrice({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || shown.current === value) return;
    if (prefersReducedMotion()) {
      shown.current = value;
      el.textContent = formatRub(value);
      return;
    }
    let cancelled = false;
    let kill: (() => void) | undefined;
    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const goingUp = value > shown.current;
      const state = { n: shown.current };
      const tween = gsap.to(state, {
        n: value,
        duration: 0.5,
        ease: "power3.out",
        onUpdate: () => {
          shown.current = state.n;
          el.textContent = formatRub(state.n);
        },
        onComplete: () => {
          shown.current = value;
        },
      });
      const bump = gsap.fromTo(el, { y: goingUp ? 8 : -8 }, { y: 0, duration: 0.45, ease: "expo.out" });
      kill = () => {
        tween.kill();
        bump.kill();
      };
    });
    return () => {
      cancelled = true;
      kill?.();
    };
  }, [value]);

  return (
    <span ref={ref} aria-hidden="true" className={`inline-block tabular-nums ${className ?? ""}`}>
      {formatRub(value)}
    </span>
  );
}

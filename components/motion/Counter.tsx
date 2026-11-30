"use client";

import { useEffect, useRef } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Счётчик: досчитывает до value, когда появляется на экране.
 *
 * Момент появления ловит IntersectionObserver, а не ScrollTrigger: позиции
 * триггеров сдвигаются, когда «Путь зерна» добавляет высоту под пин, а
 * наблюдатель смотрит на реальное положение блока и не может «промахнуться».
 * Число в разметке — итоговое: без JS, при reduced-motion и если что-то
 * пошло не так, видно правильное значение, а не 0.
 */
export function Counter({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    // Уже на экране — не «обнуляем» видимое число.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    let tween: { kill: () => void } | undefined;
    let cancelled = false;
    el.textContent = "0";

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        loadGsap()
          .then(({ gsap }) => {
            if (cancelled) return;
            const state = { n: 0 };
            tween = gsap.to(state, {
              n: value,
              duration: 1.6,
              ease: "power2.out",
              onUpdate: () => {
                el.textContent = String(Math.round(state.n));
              },
              onComplete: () => {
                el.textContent = String(value);
              },
            });
          })
          .catch(() => {
            el.textContent = String(value);
          });
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);

    return () => {
      cancelled = true;
      io.disconnect();
      tween?.kill();
      el.textContent = String(value);
    };
  }, [value]);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      {value}
    </span>
  );
}

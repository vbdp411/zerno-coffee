"use client";

import { useRef } from "react";
import { useMotion, MQ_MOTION } from "@/lib/gsap";

/** Счётчик: досчитывает до value, когда появляется на экране. */
export function Counter({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useMotion(({ gsap }) => {
    const mm = gsap.matchMedia();
    mm.add(MQ_MOTION, () => {
      const el = ref.current!;
      // Уже на экране к моменту загрузки — не «обнуляем» видимое число.
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      const state = { n: 0 };
      el.textContent = "0";
      gsap.to(state, {
        n: value,
        duration: 1.6,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = String(Math.round(state.n));
        },
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
      return () => {
        el.textContent = String(value);
      };
    });
    return () => mm.revert();
  });

  // Без JS и при reduced-motion сразу видно итоговое число.
  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      {value}
    </span>
  );
}

"use client";

import { useRef } from "react";
import { useMotion, MQ_MOTION } from "@/lib/gsap";

interface MarqueeProps {
  items: string[];
  /** −1: едет влево, 1: вправо. */
  direction?: -1 | 1;
  /** Секунд на один полный круг. */
  duration?: number;
  /** Ускоряться от скорости прокрутки. */
  scrollBoost?: boolean;
  className?: string;
  itemClassName?: string;
  label: string;
}

/**
 * Бесконечная строка без рывка: дорожка из двух одинаковых половин
 * сдвигается на −50% своей ширины и начинает сначала, стык совпадает до пикселя.
 * Двигается только transform (xPercent), скорость меняется через timeScale.
 */
export function Marquee({
  items,
  direction = -1,
  duration = 30,
  scrollBoost = false,
  className = "",
  itemClassName = "",
  label,
}: MarqueeProps) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useMotion(
    ({ gsap, ScrollTrigger }) => {
      const mm = gsap.matchMedia();
      mm.add(MQ_MOTION, () => {
        const from = direction === -1 ? 0 : -50;
        const tween = gsap.fromTo(
          track.current,
          { xPercent: from },
          { xPercent: from === 0 ? -50 : 0, duration, ease: "none", repeat: -1 },
        );

        let base = 1;
        let boost = 0;
        let current = 1;
        const el = root.current!;
        const slow = () => {
          base = 0.25;
        };
        const normal = () => {
          base = 1;
        };
        el.addEventListener("pointerenter", slow);
        el.addEventListener("pointerleave", normal);

        let st: ReturnType<typeof ScrollTrigger.create> | undefined;
        if (scrollBoost) {
          st = ScrollTrigger.create({
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            onUpdate: (self) => {
              boost = Math.max(boost, Math.min(Math.abs(self.getVelocity()) / 400, 5));
            },
          });
        }
        const tick = () => {
          boost *= 0.93;
          const target = base * (1 + boost);
          current += (target - current) * 0.12;
          tween.timeScale(current);
        };
        gsap.ticker.add(tick);

        // Не крутим строку, когда её не видно: экономим кадры.
        const io = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) tween.play();
          else tween.pause();
        });
        io.observe(el);

        return () => {
          gsap.ticker.remove(tick);
          el.removeEventListener("pointerenter", slow);
          el.removeEventListener("pointerleave", normal);
          io.disconnect();
          st?.kill();
        };
      });
    },
    [direction, duration, scrollBoost],
    root,
  );

  // Половина повторяет список трижды, чтобы быть шире любого экрана.
  const half = [...items, ...items, ...items];
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {half.map((item, i) => (
        <span
          key={i}
          aria-hidden={!hidden && i >= items.length ? true : undefined}
          className={`flex shrink-0 items-center whitespace-nowrap ${itemClassName}`}
        >
          {item}
          <span className="px-[0.6em] text-[0.6em]" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div ref={root} className={`overflow-hidden ${className}`} aria-label={label} role="region">
      <div ref={track} className="flex w-max will-change-transform">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

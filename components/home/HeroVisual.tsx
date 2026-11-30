"use client";

import { useRef } from "react";
import { useMotion, MQ_MOTION, MQ_FINE_POINTER } from "@/lib/gsap";
import { CoffeePack } from "@/components/graphics/CoffeePack";
import { Bean, Stamp } from "@/components/graphics/Stamp";
import type { Product } from "@/data/products";

const BEANS = [
  { cls: "left-[2%] top-[12%] w-[9%] rotate-[24deg]", speed: -40, depth: 1.8, color: "#4A2C1A" },
  { cls: "right-[4%] top-[30%] w-[7%] -rotate-[30deg]", speed: -60, depth: 2.4, color: "#6B3F24" },
  { cls: "left-[8%] bottom-[16%] w-[8%] rotate-[70deg]", speed: -25, depth: 1.2, color: "#6B3F24" },
  { cls: "right-[18%] top-[2%] w-[6%] rotate-[10deg]", speed: -70, depth: 2.8, color: "#2B1D16" },
];

/**
 * Пачка на первом экране. Два независимых слоя движения:
 * внешний — параллакс от прокрутки (yPercent), внутренний — от мыши (x/y/rotation).
 * Разные «глубины» у пачки, зёрен и штампа создают объём без 3D.
 */
export function HeroVisual({ product }: { product: Product }) {
  const root = useRef<HTMLDivElement>(null);

  useMotion(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add(MQ_MOTION, () => {
        gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
          gsap.to(el, {
            yPercent: Number(el.dataset.speed),
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 20%", end: "bottom top", scrub: true },
          });
        });
      });
      mm.add(`${MQ_MOTION} and ${MQ_FINE_POINTER}`, () => {
        const layers = gsap.utils.toArray<HTMLElement>("[data-depth]").map((el) => ({
          d: Number(el.dataset.depth),
          x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
          r: gsap.quickTo(el, "rotation", { duration: 0.9, ease: "power3.out" }),
        }));
        const onMove = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          layers.forEach((l) => {
            l.x(nx * l.d * 28);
            l.y(ny * l.d * 20);
            l.r(nx * l.d * 3);
          });
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
      });
    },
    [],
    root,
  );

  return (
    <div ref={root} className="relative mx-auto aspect-[5/6] w-full max-w-[22rem] md:max-w-[34rem]">
      <div data-speed="10" className="absolute inset-[6%] rounded-full bg-kraft" aria-hidden="true">
        <div className="absolute inset-[10%] rounded-full border-2 border-dashed border-ink/30" />
      </div>

      {BEANS.map((b, i) => (
        <div key={i} data-speed={b.speed} className={`absolute ${b.cls}`}>
          <div data-depth={b.depth}>
            <div className="fade-up" style={{ "--d": `${300 + i * 80}ms` } as React.CSSProperties}>
              <Bean color={b.color} />
            </div>
          </div>
        </div>
      ))}

      <div data-speed="-8" className="absolute inset-x-[16%] top-[4%]">
        <div data-depth="0.7">
          <div className="fade-up" style={{ "--d": "150ms" } as React.CSSProperties}>
            <CoffeePack product={product} className="w-full -rotate-[5deg] drop-shadow-none" decorative={false} />
          </div>
        </div>
      </div>

      <div data-speed="-20" className="absolute bottom-[6%] right-[2%] w-[34%] md:right-0">
        <div data-depth="1.3">
          <div className="stamp-in" style={{ "--d": "650ms" } as React.CSSProperties}>
            <Stamp className="w-full animate-spin-slow mix-blend-multiply" />
          </div>
        </div>
      </div>
    </div>
  );
}

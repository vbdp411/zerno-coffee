"use client";

import { useRef } from "react";
import { useMotion } from "@/lib/gsap";
import { CupArt, FarmArt, HarvestArt, RoastArt } from "@/components/graphics/JourneyArt";

const STEPS = [
  {
    n: "01",
    title: "Ферма",
    text: "Кофе растёт на склонах на высоте от 1100 до 2100 метров. Чем выше, тем медленнее зреют ягоды и тем сложнее получается вкус.",
    fact: "Высота: 1100–2100 м",
    Art: FarmArt,
    bg: "#8C9A63",
    fg: "#1E1A17",
  },
  {
    n: "02",
    title: "Сбор",
    text: "Спелые красные ягоды собирают вручную в несколько проходов. Потом зерно отмывают от мякоти (мытая обработка) или сушат прямо в ягоде (натуральная).",
    fact: "Обработка: мытая или натуральная",
    Art: HarvestArt,
    bg: "#A3341F",
    fg: "#F3EBDD",
  },
  {
    n: "03",
    title: "Обжарка",
    text: "Каждый вторник обжариваем небольшие партии и записываем профиль каждой. Светлая обжарка сохраняет кислинку, тёмная даёт шоколад и плотность.",
    fact: "10–14 минут в барабане",
    Art: RoastArt,
    bg: "#6B3F24",
    fg: "#F3EBDD",
  },
  {
    n: "04",
    title: "Чашка",
    text: "Через 48 часов после обжарки пачка уже едет к вам. Вкус раскрывается полнее всего в первые 2–6 недель: успеете выпить кофе на пике.",
    fact: "От обжарки до отправки — 48 ч",
    Art: CupArt,
    bg: "#1E1A17",
    fg: "#F3EBDD",
  },
];

/**
 * «Путь зерна». На десктопе секция закрепляется, а шаги едут горизонтально:
 * вертикальная прокрутка становится движением по пути. Цвет фона шагов
 * темнеет от зелёного зерна к чашке, так процесс видно, а не только читаемо.
 * На телефоне и при reduced-motion это обычный вертикальный список.
 */
export function BeanJourney() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useMotion(
    ({ gsap, ScrollTrigger }) => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top 64px",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
        gsap.fromTo(
          bar.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section.current,
              start: "top 64px",
              end: () => `+=${distance()}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
        // Внутри шага иллюстрация едет чуть медленнее текста: лёгкая глубина.
        gsap.utils.toArray<HTMLElement>("[data-step-art]").forEach((art) => {
          gsap.fromTo(
            art,
            { xPercent: 18 },
            {
              xPercent: -18,
              ease: "none",
              scrollTrigger: {
                trigger: art,
                containerAnimation: tween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });

        // Пин добавляет под секцией высоту, равную горизонтальному пути.
        // Триггеры ниже (бегущая строка и др.) могли посчитать позиции до неё,
        // в том числе созданные раньше этой секции. Сортируем по месту на
        // странице и пересчитываем — в следующем кадре, когда все компоненты
        // уже создали свои триггеры.
        const raf = requestAnimationFrame(() => {
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
        });
        return () => cancelAnimationFrame(raf);
      });
    },
    [],
    section,
  );

  return (
    <section ref={section} id="path" aria-labelledby="path-title" className="relative scroll-mt-16 overflow-hidden border-y-2 border-ink">
      <div
        ref={track}
        className="flex flex-col md:motion-safe:h-[calc(100svh-4rem)] md:motion-safe:w-max md:motion-safe:flex-row"
      >
        <div className="flex shrink-0 flex-col justify-between gap-10 bg-paper px-gutter py-16 md:motion-safe:w-[42vw] md:motion-safe:py-12">
          <p className="lot text-stamp-ink">Как это устроено</p>
          <div>
            <h2 id="path-title" className="text-display-xl">
              Путь
              <br />
              зерна
            </h2>
            <p className="mt-6 max-w-prose text-lead text-ink-soft">
              Четыре шага от ягоды на склоне до вашей чашки. Мы контролируем последние два и честно
              рассказываем о первых.
            </p>
          </div>
          <p className="lot hidden text-ink-soft md:motion-safe:block">Прокручивайте вниз →</p>
        </div>

        {STEPS.map(({ n, title, text, fact, Art, bg, fg }) => (
          <article
            key={n}
            className="relative flex shrink-0 flex-col gap-8 overflow-hidden px-gutter py-14 md:motion-safe:w-[64vw] md:motion-safe:flex-row md:motion-safe:items-center md:motion-safe:gap-12 md:motion-safe:py-12 lg:motion-safe:w-[56vw]"
            style={{ backgroundColor: bg, color: fg }}
          >
            <div className="flex-1">
              <p className="outline-num font-display text-display-l" style={{ WebkitTextStrokeColor: fg }} aria-hidden="true">
                {n}
              </p>
              <h3 className="mt-2 text-display-l">{title}</h3>
              <p className="mt-5 max-w-[32rem] text-lead">{text}</p>
              <p className="lot mt-6 inline-block border-2 border-current px-3 py-2">{fact}</p>
            </div>
            <div data-step-art className="w-full max-w-[22rem] flex-1 md:motion-safe:max-w-none">
              <Art className="w-full" />
            </div>
          </article>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-0 hidden h-1.5 bg-ink/20 md:motion-safe:block" aria-hidden="true">
        <div ref={bar} className="h-full origin-left bg-stamp" style={{ transform: "scaleX(0)" }} />
      </div>
    </section>
  );
}

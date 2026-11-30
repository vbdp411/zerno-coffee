"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { loadGsap, prefersReducedMotion, type Motion } from "@/lib/gsap";
import { QUESTIONS, BREW_GRIND, recommend, type Answers, type Match } from "@/lib/quiz";
import { useCart } from "@/components/cart/CartProvider";
import { CoffeePack } from "@/components/graphics/CoffeePack";
import { ArrowIcon } from "@/components/ui/Icons";
import { GRIND_LABEL, PROCESS_LABEL, ROAST_LABEL } from "@/data/products";
import { formatRub } from "@/lib/format";

/**
 * Квиз: 4 экрана + результат. Переход — уход влево и появление справа
 * (при «Назад» наоборот), так направление движения совпадает с прогрессом.
 * После перехода фокус на заголовке вопроса: скринридер сразу его читает.
 */
export function Quiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const stage = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const dir = useRef(1);
  const busy = useRef(false);
  const mounted = useRef(false);
  // GSAP приходит лениво; пока не загрузился, шаги переключаются без анимации.
  const gsapRef = useRef<Motion["gsap"] | null>(null);
  useEffect(() => {
    loadGsap().then((m) => {
      gsapRef.current = m.gsap;
    });
  }, []);

  const total = QUESTIONS.length;
  const done = step >= total;
  const q = QUESTIONS[step];

  const go = (next: number) => {
    if (busy.current) return;
    dir.current = next > step ? 1 : -1;
    const gsap = gsapRef.current;
    if (prefersReducedMotion() || !stage.current || !gsap) {
      setStep(next);
      return;
    }
    busy.current = true;
    gsap.to(stage.current, {
      opacity: 0,
      x: -dir.current * 48,
      duration: 0.22,
      ease: "power2.in",
      onComplete: () => setStep(next),
    });
  };

  useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    heading.current?.focus({ preventScroll: true });
    const gsap = gsapRef.current;
    if (prefersReducedMotion() || !stage.current || !gsap) return;
    const t = gsap.fromTo(
      stage.current,
      { opacity: 0, x: dir.current * 48 },
      {
        opacity: 1,
        x: 0,
        duration: 0.45,
        ease: "expo.out",
        onComplete: () => {
          busy.current = false;
        },
      },
    );
    return () => {
      t.kill();
      busy.current = false;
    };
  }, [step]);

  const choose = (value: string) => {
    setAnswers((a) => ({ ...a, [q.key]: value }));
    go(step + 1);
  };

  // Ответы не стираем: на первом шаге видно прошлый выбор, его легко поменять.
  const restart = () => go(0);

  const matches = done ? recommend(answers as Required<Answers>) : [];

  return (
    <div className="shell pb-8 pt-10">
      <div className="mx-auto max-w-3xl">
        <p className="lot text-stamp-ink">Подбор кофе</p>
        <div className="mt-4 flex items-center gap-4">
          <div
            className="h-3 flex-1 overflow-hidden rounded-label border-2 border-ink"
            role="progressbar"
            aria-label="Прогресс подбора"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={Math.min(step, total)}
          >
            <div
              className="h-full origin-left bg-stamp transition-transform duration-stamp ease-out-expo"
              style={{ transform: `scaleX(${Math.min(step, total) / total})` }}
            />
          </div>
          <span className="lot tabular-nums">{done ? "Готово" : `${step + 1} / ${total}`}</span>
        </div>

        <div ref={stage} className="mt-10">
          {!done ? (
            <section aria-labelledby="q-title">
              <h1 id="q-title" ref={heading} tabIndex={-1} className="text-display-l focus:outline-none">
                {q.title}
              </h1>
              <p className="mt-4 text-lead text-ink-soft">{q.hint}</p>
              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {q.options.map((o, i) => {
                  const selected = answers[q.key] === o.value;
                  return (
                    <li key={o.value}>
                      <button
                        type="button"
                        onClick={() => choose(o.value)}
                        aria-pressed={selected}
                        className={`group flex min-h-[5.5rem] w-full items-center gap-4 rounded-label border-2 border-ink p-4 text-left shadow-print-sm transition-transform duration-quick hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
                          selected ? "bg-ink text-paper" : "bg-paper hover:bg-kraft/60"
                        }`}
                      >
                        <span className="lot grid h-9 w-9 shrink-0 place-items-center rounded-pill border-2 border-current" aria-hidden="true">
                          {String.fromCharCode(1040 + i)}
                        </span>
                        <span>
                          <span className="block font-display uppercase">{o.label}</span>
                          <span className={`lot mt-1 block ${selected ? "text-paper/80" : "text-ink-soft"}`}>{o.note}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {step > 0 && (
                <button type="button" onClick={() => go(step - 1)} className="btn btn-ghost mt-8">
                  ← Назад
                </button>
              )}
            </section>
          ) : (
            <Result matches={matches} answers={answers as Required<Answers>} headingRef={heading} onRestart={restart} />
          )}
        </div>
      </div>
    </div>
  );
}

function Result({
  matches,
  answers,
  headingRef,
  onRestart,
}: {
  matches: Match[];
  answers: Required<Answers>;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onRestart: () => void;
}) {
  const { add, open } = useCart();
  const grind = BREW_GRIND[answers.brew];

  return (
    <section aria-labelledby="r-title">
      <h1 id="r-title" ref={headingRef} tabIndex={-1} className="text-display-l focus:outline-none">
        {matches.length > 1 ? "Вам подойдут два сорта" : "Вам подойдёт этот сорт"}
      </h1>
      <p className="mt-4 text-lead text-ink-soft">
        Подобрали по вашим ответам. Смелем {GRIND_LABEL[grind].toLowerCase()}, но помол можно поменять на странице сорта.
      </p>

      <ul className="mt-8 grid gap-6">
        {matches.map(({ product, reasons }, i) => (
          <li
            key={product.slug}
            className="stamp-in grid gap-6 rounded-label border-2 border-ink bg-paper p-5 shadow-print sm:grid-cols-[10rem_1fr] sm:p-6"
            style={{ "--d": `${120 + i * 140}ms` } as React.CSSProperties}
          >
            <div
              className="grid place-items-center rounded-label border-2 border-ink p-4"
              style={{ backgroundColor: `${product.label.color}40` }}
            >
              <CoffeePack product={product} className="w-28 sm:w-full" />
            </div>
            <div>
              <p className="lot text-stamp-ink">
                {i === 0 ? "Лучшее совпадение" : "Тоже отлично подойдёт"} · {product.country}
              </p>
              <h2 className="mt-2 text-display-m">{product.name}</h2>
              <p className="lot mt-2 text-ink-soft">
                {PROCESS_LABEL[product.process]} · {ROAST_LABEL[product.roast]} обжарка · {product.notes.join(", ")}
              </p>
              <p className="lot mt-5 font-medium">Почему он:</p>
              <ul className="mt-2 space-y-1.5">
                {reasons.map((r) => (
                  <li key={r} className="flex gap-2">
                    <span className="text-olive" aria-hidden="true">
                      ✦
                    </span>
                    {r}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    add({ slug: product.slug, weight: 250, grind, subscription: false });
                    open();
                  }}
                >
                  В корзину · {formatRub(product.price[250])}
                </button>
                <Link href={`/coffee/${product.slug}`} className="btn btn-ghost">
                  Подробнее <ArrowIcon />
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <button type="button" onClick={onRestart} className="btn btn-ghost mt-8">
        Пройти заново
      </button>
    </section>
  );
}

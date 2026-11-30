import Link from "next/link";
import { HeroVisual } from "@/components/home/HeroVisual";
import { BeanJourney } from "@/components/home/BeanJourney";
import { Subscribe } from "@/components/home/Subscribe";
import { Marquee } from "@/components/motion/Marquee";
import { Counter } from "@/components/motion/Counter";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ArrowIcon } from "@/components/ui/Icons";
import { POPULAR_SLUGS, getProduct, products, type Product } from "@/data/products";

const HERO_LINES = ["Кофе,", "который", "обжарили", "во вторник"];

const TICKER = [
  "Свежая обжарка каждый вторник",
  "Доставка по России",
  "Бесплатно от 3000 ₽",
  "Отправка через 48 часов",
  "Подписка −10%",
];

const NOTES = [
  "шоколад",
  "вишня",
  "карамель",
  "жасмин",
  "фундук",
  "бергамот",
  "чёрная смородина",
  "мёд",
  "апельсиновая цедра",
];

export default function HomePage() {
  const hero = getProduct("kolumbiya-uila")!;
  const popular = POPULAR_SLUGS.map(getProduct).filter(Boolean) as Product[];
  const countries = new Set(products.map((p) => p.country)).size;

  return (
    <>
      {/* Первый экран */}
      <section className="shell grid items-center gap-8 pb-12 pt-8 md:min-h-[calc(100svh-4rem)] md:grid-cols-[1.1fr_1fr] md:py-10">
        <div>
          <p className="lot fade-up flex flex-wrap items-center gap-x-3 gap-y-1 text-stamp-ink">
            <span>Лот № 052</span>
            <span aria-hidden="true">✦</span>
            <span>Обжарочная ЗЕРНО</span>
          </p>
          <h1 className="mt-5 text-display-xl" aria-label="Кофе, который обжарили во вторник">
            {HERO_LINES.map((line, i) => (
              <span key={line} className="line-mask" aria-hidden="true">
                <span style={{ "--i": i } as React.CSSProperties} className={i === 3 ? "text-stamp-ink" : undefined}>
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p className="fade-up mt-6 max-w-prose text-lead text-ink-soft" style={{ "--d": "350ms" } as React.CSSProperties}>
            Маленькая обжарочная: жарим небольшими партиями раз в неделю и отправляем, пока зерно на пике
            вкуса. На каждой пачке есть дата и всё о лоте.
          </p>
          <div className="fade-up mt-8 flex flex-wrap gap-3" style={{ "--d": "450ms" } as React.CSSProperties}>
            <Link href="/quiz" className="btn btn-primary">
              Подобрать кофе за 4 вопроса
            </Link>
            <Link href="/catalog" className="btn btn-ghost">
              Каталог <ArrowIcon />
            </Link>
          </div>
        </div>
        <HeroVisual product={hero} />
      </section>

      {/* Бегущая строка №1 */}
      <Marquee
        label="Свежая обжарка каждый вторник, доставка по России, бесплатно от 3000 рублей"
        items={TICKER}
        duration={38}
        className="border-y-2 border-ink bg-stamp-ink py-4 text-paper"
        itemClassName="font-display text-marquee uppercase"
      />

      {/* О нас в цифрах */}
      <section aria-labelledby="about-title" className="shell py-section">
        <div className="grid gap-10 md:grid-cols-[1fr_1.2fr]">
          <div data-reveal>
            <p className="lot text-stamp-ink">Почему свежесть</p>
            <h2 id="about-title" className="mt-3 text-display-l">
              Обжариваем мало, зато часто
            </h2>
          </div>
          <p className="text-lead text-ink-soft md:pt-10" data-reveal>
            Через месяц после обжарки зерно теряет аромат. Поэтому мы не делаем запасов: обжариваем столько,
            сколько заказали за неделю, и отправляем за два дня. Вы получаете тот же вкус, что и на нашей
            дегустации.
          </p>
        </div>
        <dl className="mt-14 grid gap-px overflow-hidden rounded-label border-2 border-ink bg-ink sm:grid-cols-3">
          {[
            { value: 12, unit: "стран", label: "в меню за год: лоты меняются по сезону урожая" },
            { value: 48, unit: "часов", label: "от обжарки до отправки, а не месяцы на складе" },
            { value: countries, unit: "стран", label: `сейчас в каталоге: ${products.length} сортов из ${countries} стран` },
          ].map((s) => (
            <div key={s.label} className="flex flex-col bg-paper p-6" data-reveal>
              <dt className="lot order-2 mt-3 text-ink-soft">{s.label}</dt>
              <dd className="flex items-baseline gap-3">
                <Counter value={s.value} className="font-display text-display-xl text-stamp-ink" />
                <span className="font-display text-display-s uppercase">{s.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <BeanJourney />

      {/* Бегущая строка №2: ноты, едет обратно и ускоряется от прокрутки */}
      <div className="overflow-hidden py-10">
        <Marquee
          label="Вкусовые ноты наших сортов"
          items={NOTES}
          direction={1}
          duration={46}
          scrollBoost
          className="-mx-4 -rotate-2 border-y-2 border-ink bg-kraft py-3 text-ink"
          itemClassName="font-display text-marquee uppercase"
        />
      </div>

      {/* Популярные сорта */}
      <section aria-labelledby="popular-title" className="shell pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4" data-reveal>
          <div>
            <p className="lot text-stamp-ink">Чаще всего берут</p>
            <h2 id="popular-title" className="mt-3 text-display-l">
              Три сорта для начала
            </h2>
          </div>
          <Link href="/catalog" className="btn btn-ghost">
            Все {products.length} сортов <ArrowIcon />
          </Link>
        </div>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((p) => (
            <li key={p.slug} data-reveal>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </section>

      {/* Квиз */}
      <section aria-labelledby="quiz-cta" className="shell mt-section">
        <div
          className="relative overflow-hidden rounded-label border-2 border-ink bg-ink p-6 text-paper shadow-print-stamp sm:p-10 md:flex md:items-center md:justify-between md:gap-10"
          data-reveal
        >
          <div>
            <p className="lot text-stamp-light">Не знаете, с чего начать?</p>
            <h2 id="quiz-cta" className="mt-3 max-w-[18ch] text-display-m">
              Подберём кофе за 4 вопроса
            </h2>
            <p className="mt-3 max-w-prose text-paper/80">
              Как вы завариваете, любите ли кислинку и пьёте ли с молоком. Ответы займут минуту.
            </p>
          </div>
          <Link href="/quiz" className="btn mt-6 shrink-0 border-paper bg-paper text-ink md:mt-0">
            Пройти подбор <ArrowIcon />
          </Link>
        </div>
      </section>

      <Subscribe />
    </>
  );
}

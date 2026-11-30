import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CoffeePack } from "@/components/graphics/CoffeePack";
import { ProductConfigurator } from "@/components/product/ProductConfigurator";
import { ProductCard } from "@/components/catalog/ProductCard";
import { BREW_LABEL, PROCESS_LABEL, ROAST_LABEL, getProduct, products } from "@/data/products";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const title = `${p.country}, ${p.name}`;
  const description = `${p.notes.join(", ")}. ${PROCESS_LABEL[p.process]} обработка, ${ROAST_LABEL[p.roast].toLowerCase()} обжарка, ${p.altitude}.`;
  return { title, description, openGraph: { title: `${title} · ЗЕРНО`, description } };
}

const PROFILE = [
  ["acidity", "Кислотность"],
  ["body", "Плотность"],
  ["sweetness", "Сладость"],
] as const;

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const related = products
    .filter((p) => p.slug !== product.slug)
    .map((p) => ({
      p,
      score:
        (p.roast === product.roast ? 2 : 0) +
        p.tags.filter((t) => product.tags.includes(t)).length -
        Math.abs(p.profile.acidity - product.profile.acidity) * 0.5,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.p);

  return (
    <div className="shell pt-6">
      <nav aria-label="Хлебные крошки" className="lot text-ink-soft">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="inline-flex min-h-tap items-center hover:text-ink hover:underline">
              Главная
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/catalog" className="inline-flex min-h-tap items-center hover:text-ink hover:underline">
              Каталог
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="mt-4 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div
            className="group relative grid aspect-square place-items-center overflow-hidden rounded-label border-2 border-ink"
            style={{ backgroundColor: `${product.label.color}40` }}
          >
            <span className="lot absolute left-4 top-4">Лот {product.lot}</span>
            <span className="lot absolute bottom-4 right-4 text-ink-soft [@media(hover:none)]:hidden">Наведите на этикетку</span>
            <div className="pack-tilt stamp-in w-[58%]">
              <CoffeePack product={product} notesOnHover className="w-full" decorative={false} />
            </div>
          </div>
        </div>

        <div>
          <p className="lot text-stamp-ink">
            {product.country} · {product.region}
          </p>
          <h1 className="mt-3 text-display-l">{product.name}</h1>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Вкусовые ноты">
            {product.notes.map((n) => (
              <li key={n} className="lot rounded-pill border-2 border-olive px-3 py-1.5 text-olive">
                {n}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-lead text-ink-soft">{product.description}</p>

          <dl className="lot mt-8 grid grid-cols-[auto_1fr] gap-x-6 border-y-2 border-ink">
            {[
              ["Высота", product.altitude],
              ["Обработка", PROCESS_LABEL[product.process]],
              ["Обжарка", ROAST_LABEL[product.roast]],
              ["Разновидность", product.variety],
              ["Регион", product.region],
              ["Заваривать", product.brew.map((b) => BREW_LABEL[b]).join(", ")],
            ].map(([k, v], i) => (
              <div key={k} className={`col-span-2 grid grid-cols-subgrid py-3 ${i > 0 ? "border-t border-dashed border-ink/40" : ""}`}>
                <dt className="text-ink-soft">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 space-y-3" aria-label="Вкусовой профиль" role="group">
            {PROFILE.map(([key, label]) => (
              <div key={key} className="grid grid-cols-[8.5rem_1fr_auto] items-center gap-3">
                <span className="lot">{label}</span>
                <span className="flex gap-1" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <span
                      key={i}
                      className={`h-3 flex-1 rounded-label border-2 border-ink ${i <= product.profile[key] ? "bg-ink" : "bg-paper"}`}
                    />
                  ))}
                </span>
                <span className="lot tabular-nums">{product.profile[key]}/5</span>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <ProductConfigurator product={product} />
          </div>
        </div>
      </div>

      <section aria-labelledby="related" className="mt-section">
        <h2 id="related" className="text-display-m" data-reveal>
          Похожие по вкусу
        </h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((p) => (
            <li key={p.slug} data-reveal>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

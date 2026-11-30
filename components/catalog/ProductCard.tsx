import Link from "next/link";
import { CoffeePack } from "@/components/graphics/CoffeePack";
import { PROCESS_LABEL, ROAST_LABEL, type Product } from "@/data/products";
import { formatRub } from "@/lib/format";

interface Props {
  product: Product;
  headingLevel?: "h2" | "h3";
  className?: string;
  style?: React.CSSProperties;
  reveal?: boolean;
}

/**
 * Карточка сорта. При наведении пачка наклоняется, а на этикетке
 * появляются вкусовые ноты: так каталог можно «прочитать» без кликов.
 * На тач-экранах ноты сразу написаны под пачкой.
 */
export function ProductCard({ product, headingLevel: H = "h3", className = "", style, reveal }: Props) {
  return (
    <Link
      href={`/coffee/${product.slug}`}
      data-reveal={reveal ? "" : undefined}
      style={style}
      className={`group flex h-full flex-col rounded-label border-2 border-ink bg-paper shadow-print transition-transform duration-quick hover:-translate-x-0.5 hover:-translate-y-0.5 ${className}`}
    >
      <div
        className="relative grid aspect-[5/5] place-items-center overflow-hidden border-b-2 border-ink"
        style={{ backgroundColor: `${product.label.color}33` }}
      >
        <span className="lot absolute left-3 top-3">Лот {product.lot}</span>
        <div className="pack-tilt w-[58%]">
          <CoffeePack product={product} notesOnHover className="w-full" />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="lot text-ink-soft">
          {product.country} · {PROCESS_LABEL[product.process]} · {ROAST_LABEL[product.roast]}
        </p>
        <H className="text-display-s">{product.name}</H>
        <p className="lot text-olive">{product.notes.join(" ✦ ")}</p>
        <p className="mt-auto flex items-baseline justify-between pt-3">
          <span className="font-mono text-lead font-medium tabular-nums">{formatRub(product.price[250])}</span>
          <span className="lot text-ink-soft">за 250 г</span>
        </p>
      </div>
    </Link>
  );
}

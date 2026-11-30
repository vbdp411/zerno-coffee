"use client";

import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { AnimatedPrice } from "@/components/motion/AnimatedPrice";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { BREW_LABEL, GRINDS, GRIND_LABEL, WEIGHTS, type Grind, type Product, type Weight } from "@/data/products";
import { unitPrice } from "@/lib/pricing";
import { formatRub, formatWeight } from "@/lib/format";

export function ProductConfigurator({ product }: { product: Product }) {
  const { add, open } = useCart();
  const [weight, setWeight] = useState<Weight>(250);
  const [grind, setGrind] = useState<Grind>("beans");
  const [subscription, setSubscription] = useState(false);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const unit = unitPrice(product, weight, subscription);
  const full = product.price[weight];
  const total = unit * qty;
  const perKg = Math.round((unit / weight) * 1000);

  const addToCart = () => {
    add({ slug: product.slug, weight, grind, subscription }, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
    open();
  };

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="lot mb-3 font-medium">Вес</legend>
        <div className="grid grid-cols-2 gap-2">
          {WEIGHTS.map((w) => (
            <label key={w} className="chip w-full">
              <input
                type="radio"
                name="weight"
                className="peer sr-only"
                checked={weight === w}
                onChange={() => setWeight(w)}
              />
              <span className="chip-face w-full justify-between rounded-label py-2">
                <span className="font-display text-body">{formatWeight(w)}</span>
                <span className="tabular-nums opacity-80">{formatRub(unitPrice(product, w, subscription))}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="lot mb-3 font-medium">Помол</legend>
        <div className="flex flex-wrap gap-2">
          {GRINDS.map((g) => (
            <label key={g} className="chip">
              <input
                type="radio"
                name="grind"
                className="peer sr-only"
                checked={grind === g}
                onChange={() => setGrind(g)}
              />
              <span className="chip-face">{GRIND_LABEL[g]}</span>
            </label>
          ))}
        </div>
        <p className="lot mt-3 text-ink-soft">
          Советуем заваривать: {product.brew.map((b) => BREW_LABEL[b]).join(", ")}
        </p>
      </fieldset>

      <div className="flex items-center justify-between gap-4 rounded-label border-2 border-ink bg-kraft/50 p-4">
        <div id="sub-label">
          <p className="font-display uppercase">Подписка: каждые 2 недели</p>
          <p className="lot mt-1 text-olive-dark">−10% на каждую пачку · пауза в любой момент</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={subscription}
          aria-labelledby="sub-label"
          onClick={() => setSubscription((v) => !v)}
          className="relative flex h-tap w-[4.75rem] shrink-0 items-center rounded-pill border-2 border-ink bg-paper p-1"
        >
          <span
            className={`absolute inset-0.5 rounded-pill bg-olive transition-opacity duration-quick ${subscription ? "opacity-100" : "opacity-0"}`}
            aria-hidden="true"
          />
          <span
            aria-hidden="true"
            className={`relative h-8 w-8 rounded-pill border-2 border-ink bg-paper transition-transform duration-stamp ease-stamp ${
              subscription ? "translate-x-[1.95rem]" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      <div className="border-t-2 border-ink pt-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="lot text-ink-soft">Итого</p>
            <p className="mt-1 flex items-baseline gap-3">
              <AnimatedPrice value={total} className="font-display text-display-m" />
              {subscription && (
                <s className="font-mono text-ink-soft tabular-nums" aria-hidden="true">
                  {formatRub(full * qty)}
                </s>
              )}
            </p>
            <p className="lot mt-1 text-ink-soft">{formatRub(perKg)} за кг</p>
            <p className="sr-only" aria-live="polite">
              Цена: {formatRub(total)}
              {subscription ? `, со скидкой по подписке, без скидки ${formatRub(full * qty)}` : ""}
            </p>
          </div>
          <QtyStepper value={qty} onChange={setQty} label="Количество пачек" />
        </div>
        <button type="button" onClick={addToCart} className="btn btn-primary mt-6 w-full text-body">
          {added ? "Добавлено ✦" : "Добавить в корзину"}
        </button>
      </div>
    </div>
  );
}

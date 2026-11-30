"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCart, MAX_QTY } from "./CartProvider";
import { FreeShippingBar } from "./FreeShippingBar";
import { CoffeePack } from "@/components/graphics/CoffeePack";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { CloseIcon, TrashIcon } from "@/components/ui/Icons";
import { useLenis } from "@/components/motion/MotionProvider";
import { GRIND_LABEL } from "@/data/products";
import { formatRub, formatWeight, plural } from "@/lib/format";

/**
 * Выезжающая корзина. Открыта: Lenis на паузе, фокус внутри панели,
 * Esc закрывает, фокус возвращается на кнопку, которая открыла панель.
 * Закрыта: панель inert, клавиатура и скринридер её не видят.
 */
export function CartDrawer() {
  const { lines, count, subtotal, isOpen, close, setQty, remove } = useCart();
  const lenis = useLenis();
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      returnTo.current = document.activeElement as HTMLElement | null;
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
      // Фокус после начала анимации: панель уже не inert.
      const t = window.setTimeout(() => closeBtn.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
    lenis?.start();
    document.documentElement.style.overflow = "";
    returnTo.current?.focus?.();
    returnTo.current = null;
  }, [isOpen, lenis]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !panel.current) return;
      const focusable = panel.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={close}
        className={`fixed inset-0 z-drawer bg-ink/50 transition-opacity duration-stamp ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        inert={!isOpen}
        data-lenis-prevent
        className={`fixed inset-y-0 right-0 z-drawer flex w-full max-w-[28rem] flex-col border-l-2 border-ink bg-paper transition-transform duration-stamp ease-out-expo ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b-2 border-ink px-5 py-3">
          <h2 id="cart-title" className="text-display-s">
            Корзина
            {count > 0 && (
              <span className="lot ml-3 align-middle text-ink-soft">
                {count} {plural(count, ["пачка", "пачки", "пачек"])}
              </span>
            )}
          </h2>
          <button
            ref={closeBtn}
            type="button"
            onClick={close}
            className="grid h-tap w-tap place-items-center rounded-label border-2 border-ink hover:bg-kraft"
            aria-label="Закрыть корзину"
          >
            <CloseIcon />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-5 px-5">
            <p className="text-display-s">Здесь пока пусто</p>
            <p className="text-ink-soft">
              Пачки обжариваем по вторникам. Выберите сорт в каталоге или пройдите короткий подбор.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/catalog" className="btn btn-primary" onClick={close}>
                В каталог
              </Link>
              <Link href="/quiz" className="btn btn-ghost" onClick={close}>
                Подобрать кофе
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="border-b-2 border-ink px-5 py-4">
              <FreeShippingBar subtotal={subtotal} />
            </div>
            <ul className="flex-1 divide-y-2 divide-ink/15 overflow-y-auto px-5">
              {lines.map((line) => (
                <li key={line.id} className="flex gap-4 py-4">
                  <CoffeePack product={line.product} className="h-24 w-[4.5rem] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          href={`/coffee/${line.slug}`}
                          onClick={close}
                          className="font-display text-body uppercase hover:text-stamp-ink"
                        >
                          {line.product.country}, {line.product.name}
                        </Link>
                        <p className="lot mt-1 text-ink-soft">
                          {formatWeight(line.weight)} · {GRIND_LABEL[line.grind]}
                          {line.subscription && <span className="block text-olive">Подписка, −10%</span>}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(line.id)}
                        className="-mr-2 -mt-2 grid h-tap w-tap shrink-0 place-items-center text-ink-soft hover:text-stamp-ink"
                        aria-label={`Удалить ${line.product.country}, ${line.product.name} из корзины`}
                      >
                        <TrashIcon />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <QtyStepper
                        value={line.qty}
                        max={MAX_QTY}
                        onChange={(n) => setQty(line.id, n)}
                        label={`Количество: ${line.product.name}`}
                      />
                      <span className="font-mono font-medium tabular-nums">{formatRub(line.total)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="border-t-2 border-ink px-5 py-4">
              <div className="flex items-baseline justify-between">
                <span className="lot">Итого</span>
                <span className="font-display text-display-s tabular-nums">{formatRub(subtotal)}</span>
              </div>
              <p className="lot mt-1 text-ink-soft">Стоимость доставки посчитаем при оформлении</p>
              <Link href="/checkout" onClick={close} className="btn btn-primary mt-4 w-full">
                Оформить заказ
              </Link>
            </footer>
          </>
        )}
      </div>
    </>
  );
}

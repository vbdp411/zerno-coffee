"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart, type CartLine } from "@/components/cart/CartProvider";
import { FreeShippingBar } from "@/components/cart/FreeShippingBar";
import { CoffeePack } from "@/components/graphics/CoffeePack";
import { Stamp } from "@/components/graphics/Stamp";
import { useLenis } from "@/components/motion/MotionProvider";
import { GRIND_LABEL } from "@/data/products";
import { DELIVERY, deliveryPrice, type DeliveryMethod } from "@/lib/pricing";
import { formatRub, formatWeight, makeOrderNumber, plural } from "@/lib/format";
import { formatPhone, validateCheckout, type CheckoutErrors, type CheckoutValues } from "@/lib/validation";

interface Order {
  number: string;
  lines: CartLine[];
  total: number;
  values: CheckoutValues;
}

const INITIAL: CheckoutValues = { name: "", phone: "", delivery: "courier", address: "", comment: "" };
const FIELD_ORDER: (keyof CheckoutValues)[] = ["name", "phone", "delivery", "address", "comment"];

export function Checkout() {
  const { lines, subtotal, hydrated, clear } = useCart();
  const lenis = useLenis();
  const [values, setValues] = useState<CheckoutValues>(INITIAL);
  const [touched, setTouched] = useState<Partial<Record<keyof CheckoutValues, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  const allErrors = validateCheckout(values);
  // Ошибку показываем после ухода из поля или попытки отправить: не ругаемся, пока человек печатает.
  const errors: CheckoutErrors = {};
  for (const k of FIELD_ORDER) if ((touched[k] || submitted) && allErrors[k]) errors[k] = allErrors[k];

  const shipping = deliveryPrice(values.delivery, subtotal);
  const total = subtotal + shipping;
  const needsAddress = DELIVERY[values.delivery].needsAddress;

  const set = <K extends keyof CheckoutValues>(k: K, v: CheckoutValues[K]) => setValues((s) => ({ ...s, [k]: v }));
  const blur = (k: keyof CheckoutValues) => () => setTouched((t) => ({ ...t, [k]: true }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const firstBad = FIELD_ORDER.find((k) => allErrors[k]);
    if (firstBad) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }
    setOrder({ number: makeOrderNumber(), lines, total, values });
    clear();
  };

  useEffect(() => {
    if (!order) return;
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    successRef.current?.focus();
  }, [order, lenis]);

  if (order) return <OrderSuccess order={order} headingRef={successRef} />;

  if (!hydrated) {
    return <div className="shell min-h-[60vh] pt-10" aria-busy="true" />;
  }

  if (lines.length === 0) {
    return (
      <div className="shell flex min-h-[60vh] flex-col items-start justify-center gap-5 pt-10">
        <p className="lot text-stamp-ink">Оформление</p>
        <h1 className="text-display-l">Корзина пуста</h1>
        <p className="max-w-prose text-lead text-ink-soft">
          Добавьте пару пачек, и здесь появится форма заказа. Не знаете, что выбрать? Пройдите подбор.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/catalog" className="btn btn-primary">
            В каталог
          </Link>
          <Link href="/quiz" className="btn btn-ghost">
            Подобрать кофе
          </Link>
        </div>
      </div>
    );
  }

  const errorCount = Object.keys(errors).length;

  return (
    <div className="shell pt-10">
      <p className="lot text-stamp-ink">Шаг 1 из 1 · без оплаты на сайте</p>
      <h1 className="mt-3 text-display-l">Оформление</h1>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16">
        <form ref={formRef} onSubmit={submit} noValidate className="space-y-7" aria-describedby="form-note">
          {submitted && errorCount > 0 && (
            <div role="alert" className="rounded-label border-2 border-stamp-ink bg-[#F8E4DC] p-4 text-stamp-ink">
              <p className="font-medium">
                Проверьте {errorCount} {plural(errorCount, ["поле", "поля", "полей"])}: мы подсветили, что поправить.
              </p>
            </div>
          )}

          <Field id="name" label="Имя" error={errors.name}>
            <input
              id="name"
              name="name"
              autoComplete="name"
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              onBlur={blur("name")}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-err" : undefined}
              className="field"
            />
          </Field>

          <Field id="phone" label="Телефон" hint="Позвоним только чтобы подтвердить заказ" error={errors.phone}>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+7 (900) 000-00-00"
              value={values.phone}
              onChange={(e) => set("phone", formatPhone(e.target.value))}
              onBlur={blur("phone")}
              aria-invalid={!!errors.phone}
              aria-describedby={["phone-hint", errors.phone ? "phone-err" : ""].filter(Boolean).join(" ")}
              className="field"
            />
          </Field>

          <fieldset>
            <legend className="lot mb-3 font-medium">Способ доставки</legend>
            <div className="grid gap-2">
              {(Object.keys(DELIVERY) as DeliveryMethod[]).map((m) => {
                const price = deliveryPrice(m, subtotal);
                return (
                  <label key={m} className="chip w-full">
                    <input
                      type="radio"
                      name="delivery"
                      className="peer sr-only"
                      checked={values.delivery === m}
                      onChange={() => set("delivery", m)}
                    />
                    <span className="chip-face w-full justify-between gap-3 rounded-label py-3">
                      <span>
                        <span className="block font-sans font-semibold normal-case">{DELIVERY[m].label}</span>
                        <span className="block opacity-75">{DELIVERY[m].hint}</span>
                      </span>
                      <span className="shrink-0 tabular-nums">{price === 0 ? "бесплатно" : formatRub(price)}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {needsAddress && (
            <Field
              id="address"
              label={values.delivery === "courier" ? "Адрес доставки" : "Адрес пункта выдачи"}
              hint="Город, улица, дом и квартира"
              error={errors.address}
            >
              <textarea
                id="address"
                name="address"
                rows={2}
                autoComplete="street-address"
                value={values.address}
                onChange={(e) => set("address", e.target.value)}
                onBlur={blur("address")}
                aria-invalid={!!errors.address}
                aria-describedby={["address-hint", errors.address ? "address-err" : ""].filter(Boolean).join(" ")}
                className="field resize-y"
              />
            </Field>
          )}

          <Field id="comment" label="Комментарий (необязательно)" error={errors.comment}>
            <textarea
              id="comment"
              name="comment"
              rows={2}
              value={values.comment}
              onChange={(e) => set("comment", e.target.value)}
              onBlur={blur("comment")}
              aria-invalid={!!errors.comment}
              aria-describedby={errors.comment ? "comment-err" : undefined}
              className="field resize-y"
            />
          </Field>

          <div>
            <button type="submit" className="btn btn-primary w-full text-body sm:w-auto">
              Оформить заказ на {formatRub(total)}
            </button>
            <p id="form-note" className="lot mt-3 text-ink-soft">
              Это демо-проект: заказ никуда не отправляется, оплаты нет.
            </p>
          </div>
        </form>

        <aside aria-labelledby="summary-title" className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-label border-2 border-ink bg-paper shadow-print">
            <h2 id="summary-title" className="border-b-2 border-ink px-5 py-4 text-display-s">
              Ваш заказ
            </h2>
            <ul className="divide-y divide-ink/15 px-5">
              {lines.map((l) => (
                <li key={l.id} className="flex items-center gap-3 py-3">
                  <CoffeePack product={l.product} className="h-14 w-11 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-small uppercase">{l.product.name}</p>
                    <p className="lot text-ink-soft">
                      {l.qty} × {formatWeight(l.weight)} · {GRIND_LABEL[l.grind]}
                    </p>
                  </div>
                  <span className="font-mono text-small tabular-nums">{formatRub(l.total)}</span>
                </li>
              ))}
            </ul>
            <div className="space-y-2 border-t-2 border-ink px-5 py-4">
              <FreeShippingBar subtotal={subtotal} />
              <dl className="lot space-y-1 pt-2">
                <div className="flex justify-between">
                  <dt>Товары</dt>
                  <dd className="tabular-nums">{formatRub(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Доставка</dt>
                  <dd className="tabular-nums">{shipping === 0 ? "бесплатно" : formatRub(shipping)}</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-dashed border-ink/40 pt-2">
                  <dt>Итого</dt>
                  <dd className="font-display text-display-s tabular-nums">{formatRub(total)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="lot block font-medium">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-small text-ink-soft">
          {hint}
        </p>
      )}
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-err`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

function OrderSuccess({ order, headingRef }: { order: Order; headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  const d = DELIVERY[order.values.delivery];
  return (
    <div className="shell pt-10">
      <div className="relative mx-auto max-w-2xl overflow-hidden rounded-label border-2 border-ink bg-paper p-6 shadow-print sm:p-10">
        <div className="stamp-in absolute -right-6 -top-6 w-36 opacity-90 sm:w-44" style={{ "--d": "250ms" } as React.CSSProperties}>
          <Stamp className="w-full" />
        </div>
        <p className="lot text-olive">Готово ✦</p>
        <h1 ref={headingRef} tabIndex={-1} className="mt-3 max-w-[14ch] text-display-l focus:outline-none">
          Заказ оформлен
        </h1>
        <p className="mt-6 font-mono text-lead">
          Номер заказа: <strong className="text-stamp-ink">{order.number}</strong>
        </p>
        <p className="mt-4 text-ink-soft">
          {order.values.name.trim()}, спасибо! В настоящем магазине мы бы позвонили на {order.values.phone} и
          обжарили ваш кофе в ближайший вторник. {d.label}: {d.hint}.
        </p>
        <div className="perforation my-8" />
        <ul className="lot space-y-2">
          {order.lines.map((l) => (
            <li key={l.id} className="flex justify-between gap-4">
              <span>
                {l.product.country}, {l.product.name} · {l.qty} × {formatWeight(l.weight)}
              </span>
              <span className="tabular-nums">{formatRub(l.total)}</span>
            </li>
          ))}
          <li className="flex justify-between gap-4 border-t border-dashed border-ink/40 pt-2 font-medium">
            <span>Итого с доставкой</span>
            <span className="tabular-nums">{formatRub(order.total)}</span>
          </li>
        </ul>
        <p className="mt-8 rounded-label border-2 border-dashed border-ink p-4 text-small">
          Это демо-проект для портфолио: заказ не отправлен, деньги не списаны, данные никуда не ушли.
        </p>
        <Link href="/catalog" className="btn btn-primary mt-8">
          Вернуться в каталог
        </Link>
      </div>
    </div>
  );
}

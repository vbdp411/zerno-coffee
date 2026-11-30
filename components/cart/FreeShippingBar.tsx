import { FREE_SHIPPING_FROM } from "@/lib/pricing";
import { formatRub } from "@/lib/format";

/** Полоска «до бесплатной доставки»: заполняется через scaleX, без пересчёта раскладки. */
export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const left = Math.max(0, FREE_SHIPPING_FROM - subtotal);
  const progress = Math.min(1, subtotal / FREE_SHIPPING_FROM);
  return (
    <div>
      <p className="lot" aria-live="polite">
        {left > 0 ? (
          <>
            До бесплатной доставки осталось <strong className="text-stamp-ink">{formatRub(left)}</strong>
          </>
        ) : (
          <span className="text-olive">Доставка бесплатная ✦</span>
        )}
      </p>
      <div
        className="mt-2 h-3 overflow-hidden rounded-label border-2 border-ink bg-paper"
        role="progressbar"
        aria-label="Прогресс до бесплатной доставки"
        aria-valuemin={0}
        aria-valuemax={FREE_SHIPPING_FROM}
        aria-valuenow={Math.min(subtotal, FREE_SHIPPING_FROM)}
      >
        <div
          className={`h-full origin-left transition-transform duration-stamp ease-out-expo ${left > 0 ? "bg-stamp" : "bg-olive"}`}
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  );
}

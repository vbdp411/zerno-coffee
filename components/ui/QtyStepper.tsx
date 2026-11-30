"use client";

import { MinusIcon, PlusIcon } from "./Icons";

interface Props {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  label: string;
}

/** Количество: кнопки 44×44, число объявляется скринридеру. */
export function QtyStepper({ value, onChange, min = 1, max = 20, label }: Props) {
  return (
    <div className="inline-flex items-center rounded-label border-2 border-ink bg-paper" role="group" aria-label={label}>
      <button
        type="button"
        className="grid h-tap w-tap place-items-center transition-colors hover:bg-kraft disabled:opacity-40"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Уменьшить количество"
      >
        <MinusIcon />
      </button>
      <output className="lot min-w-[2.5ch] text-center text-small" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className="grid h-tap w-tap place-items-center transition-colors hover:bg-kraft disabled:opacity-40"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Увеличить количество"
      >
        <PlusIcon />
      </button>
    </div>
  );
}

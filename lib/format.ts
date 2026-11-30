const rub = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });

/** 3190 → «3 190 ₽» (неразрывные пробелы, чтобы цена не переносилась). */
export function formatRub(value: number): string {
  return `${rub.format(Math.round(value))} ₽`;
}

export function formatWeight(grams: number): string {
  return grams >= 1000 ? `${grams / 1000} кг` : `${grams} г`;
}

/** Склонение: plural(3, ["пачка", "пачки", "пачек"]) → «пачки». */
export function plural(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
  return forms[2];
}

/** Номер заказа вида «ЗР-240117»: читается по телефону и не похож на реальный. */
export function makeOrderNumber(): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `ЗР-${n}`;
}

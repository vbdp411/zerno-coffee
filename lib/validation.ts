import { DELIVERY, type DeliveryMethod } from "./pricing";

export interface CheckoutValues {
  name: string;
  phone: string;
  delivery: DeliveryMethod;
  address: string;
  comment: string;
}
export type CheckoutErrors = Partial<Record<keyof CheckoutValues, string>>;

/** Оставляем 10 цифр номера: ведущие 7 или 8 считаем кодом страны. */
export function phoneDigits(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d[0] === "7" || d[0] === "8") d = d.slice(1);
  return d.slice(0, 10);
}

/** «9161234567» → «+7 (916) 123-45-67», по мере ввода. */
export function formatPhone(raw: string): string {
  const d = phoneDigits(raw);
  if (!d) return "";
  let out = "+7 (" + d.slice(0, 3);
  // Скобку закрываем только когда пошла следующая цифра: иначе Backspace «застревает» на ней.
  if (d.length > 3) out += ") " + d.slice(3, 6);
  if (d.length > 6) out += "-" + d.slice(6, 8);
  if (d.length > 8) out += "-" + d.slice(8, 10);
  return out;
}

/** Ошибки написаны так, чтобы было понятно, что именно исправить. */
export function validateCheckout(v: CheckoutValues): CheckoutErrors {
  const e: CheckoutErrors = {};
  const name = v.name.trim();
  if (!name) e.name = "Укажите имя, чтобы курьер знал, кого спросить";
  else if (name.length < 2) e.name = "Имя слишком короткое: нужно хотя бы 2 буквы";
  else if (!/^[\p{L}\s'-]+$/u.test(name)) e.name = "В имени могут быть только буквы, пробел и дефис";

  const digits = phoneDigits(v.phone);
  if (!digits) e.phone = "Укажите телефон, по нему мы подтвердим заказ";
  else if (digits.length < 10) e.phone = `Не хватает цифр: введено ${digits.length} из 10 после +7`;
  else if (!"3489".includes(digits[0])) e.phone = "Проверьте код: после +7 номер начинается с 3, 4, 8 или 9";

  if (DELIVERY[v.delivery].needsAddress) {
    const a = v.address.trim();
    if (!a) e.address = "Укажите адрес: город, улицу и дом";
    else if (a.length < 10 || !/\d/.test(a)) e.address = "Похоже, адрес неполный: добавьте номер дома";
  }
  if (v.comment.length > 300) e.comment = "Комментарий длиннее 300 символов, сократите его";
  return e;
}

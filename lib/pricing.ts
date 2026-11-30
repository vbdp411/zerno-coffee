import type { Product, Weight } from "@/data/products";

export const SUBSCRIPTION_DISCOUNT = 0.1;
export const FREE_SHIPPING_FROM = 3000;

export type DeliveryMethod = "courier" | "pickup-point" | "roastery";

export const DELIVERY: Record<DeliveryMethod, { label: string; hint: string; price: number; needsAddress: boolean }> = {
  courier: { label: "Курьер", hint: "1–3 дня, до двери", price: 390, needsAddress: true },
  "pickup-point": { label: "Пункт выдачи", hint: "2–5 дней, по всей России", price: 250, needsAddress: true },
  roastery: { label: "Самовывоз из обжарочной", hint: "в день обжарки, бесплатно", price: 0, needsAddress: false },
};

export function unitPrice(product: Product, weight: Weight, subscription: boolean): number {
  const base = product.price[weight];
  return subscription ? Math.round(base * (1 - SUBSCRIPTION_DISCOUNT)) : base;
}

export function deliveryPrice(method: DeliveryMethod, subtotal: number): number {
  if (method === "roastery") return 0;
  return subtotal >= FREE_SHIPPING_FROM ? 0 : DELIVERY[method].price;
}

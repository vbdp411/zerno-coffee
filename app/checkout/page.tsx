import type { Metadata } from "next";
import { Checkout } from "@/components/checkout/Checkout";

export const metadata: Metadata = {
  title: "Оформление заказа",
  description: "Оформление заказа в демо-магазине ЗЕРНО. Оплаты нет, заказы не принимаются.",
  robots: { index: false },
};

export default function CheckoutPage() {
  return <Checkout />;
}

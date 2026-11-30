"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { GRINDS, WEIGHTS, getProduct, type Grind, type Product, type Weight } from "@/data/products";
import { unitPrice } from "@/lib/pricing";

const STORAGE_KEY = "zerno-cart-v1";
const MAX_QTY = 20;

export interface CartItem {
  id: string;
  slug: string;
  weight: Weight;
  grind: Grind;
  subscription: boolean;
  qty: number;
}

export interface CartLine extends CartItem {
  product: Product;
  unit: number;
  total: number;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  hydrated: boolean;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (item: Omit<CartItem, "id" | "qty">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart должен вызываться внутри CartProvider");
  return ctx;
}

const makeId = (i: Omit<CartItem, "id" | "qty">) => `${i.slug}|${i.weight}|${i.grind}|${i.subscription ? 1 : 0}`;

/** Данные из localStorage могли устареть или быть испорчены: принимаем только валидное. */
function parseStored(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.flatMap((x): CartItem[] => {
      if (!x || typeof x !== "object") return [];
      const { slug, weight, grind, subscription, qty } = x as Record<string, unknown>;
      if (typeof slug !== "string" || !getProduct(slug)) return [];
      if (!WEIGHTS.includes(weight as Weight) || !GRINDS.includes(grind as Grind)) return [];
      const q = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(qty) || 1)));
      const item = { slug, weight: weight as Weight, grind: grind as Grind, subscription: subscription === true };
      return [{ ...item, id: makeId(item), qty: q }];
    });
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setOpen] = useState(false);

  // Читаем корзину после монтирования: на сервере localStorage нет,
  // и первый рендер должен совпасть с серверным HTML.
  useEffect(() => {
    setItems(parseStored(window.localStorage.getItem(STORAGE_KEY)));
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setItems(parseStored(e.newValue));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* приватный режим или переполнение: корзина живёт до перезагрузки */
    }
  }, [items, hydrated]);

  const add = useCallback<CartContextValue["add"]>((item, qty = 1) => {
    const id = makeId(item);
    setItems((prev) => {
      const existing = prev.find((x) => x.id === id);
      if (existing) {
        return prev.map((x) => (x.id === id ? { ...x, qty: Math.min(MAX_QTY, x.qty + qty) } : x));
      }
      return [...prev, { ...item, id, qty: Math.min(MAX_QTY, qty) }];
    });
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setItems((prev) =>
      qty <= 0 ? prev.filter((x) => x.id !== id) : prev.map((x) => (x.id === id ? { ...x, qty: Math.min(MAX_QTY, qty) } : x)),
    );
  }, []);

  const remove = useCallback((id: string) => setItems((prev) => prev.filter((x) => x.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  const value = useMemo<CartContextValue>(() => {
    const lines = items.flatMap((item): CartLine[] => {
      const product = getProduct(item.slug);
      if (!product) return [];
      const unit = unitPrice(product, item.weight, item.subscription);
      return [{ ...item, product, unit, total: unit * item.qty }];
    });
    return {
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal: lines.reduce((s, l) => s + l.total, 0),
      hydrated,
      isOpen,
      open,
      close,
      add,
      setQty,
      remove,
      clear,
    };
  }, [items, hydrated, isOpen, open, close, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export { MAX_QTY };

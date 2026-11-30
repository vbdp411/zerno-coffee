"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { BagIcon, CloseIcon, MenuIcon } from "@/components/ui/Icons";

const NAV = [
  { href: "/catalog", label: "Каталог" },
  { href: "/quiz", label: "Подбор кофе" },
  { href: "/#path", label: "Путь зерна" },
];

export function Header() {
  const { count, hydrated, open } = useCart();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-header border-b-2 border-ink bg-paper">
      <a
        href="#main"
        className="btn btn-primary absolute left-gutter top-2 -translate-y-[200%] focus:translate-y-0"
      >
        К содержанию
      </a>
      <div className="shell flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group flex min-h-tap items-center gap-3" aria-label="ЗЕРНО — на главную">
          <span className="font-display text-[1.6rem] leading-none tracking-wide">ЗЕРНО</span>
          <span className="lot hidden text-ink-soft sm:inline">обжарочная кофе</span>
        </Link>

        <nav aria-label="Основная навигация" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => {
              const active = item.href === pathname;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`lot inline-flex min-h-tap items-center px-4 text-small underline-offset-[6px] hover:underline ${
                      active ? "underline decoration-2 decoration-stamp" : ""
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={open}
            className="relative inline-flex min-h-tap min-w-tap items-center justify-center gap-2 rounded-label border-2 border-ink bg-paper px-3 shadow-print-sm transition-transform duration-quick hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            aria-label={hydrated && count > 0 ? `Корзина, товаров: ${count}` : "Корзина"}
          >
            <BagIcon />
            <span className="lot hidden sm:inline">Корзина</span>
            {hydrated && count > 0 && (
              <span
                key={count}
                className="badge-pop grid h-6 min-w-6 place-items-center rounded-pill bg-stamp-ink px-1.5 font-mono text-[0.75rem] font-medium text-paper"
              >
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            className="grid h-tap w-tap place-items-center rounded-label border-2 border-ink md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Мобильная навигация"
        hidden={!menuOpen}
        className="border-t-2 border-ink bg-paper md:hidden"
      >
        <ul className="shell py-2">
          {NAV.map((item, i) => (
            <li key={item.href} className={i > 0 ? "border-t border-ink/20" : ""}>
              <Link
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[3.5rem] items-center justify-between font-display text-display-s uppercase"
              >
                {item.label}
                <span className="lot text-ink-soft">0{i + 1}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

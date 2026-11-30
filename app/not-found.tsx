import type { Metadata } from "next";
import Link from "next/link";
import { CoffeePack } from "@/components/graphics/CoffeePack";

export const metadata: Metadata = {
  title: "Страница не найдена",
  robots: { index: false },
};

const BURNT = {
  name: "Не найдено",
  country: "404",
  region: "",
  roast: "dark" as const,
  notes: ["уголь", "дым", "пустота"],
  label: { color: "#2B1D16", pattern: "crosses" as const, ink: "paper" as const },
  lot: "404",
};

export default function NotFound() {
  return (
    <div className="shell grid min-h-[70vh] items-center gap-10 py-12 md:grid-cols-[1fr_auto]">
      <div>
        <p className="lot text-stamp-ink">Ошибка 404</p>
        <h1 className="mt-3 text-display-l sm:text-display-xl">Пережарили</h1>
        <p className="mt-6 max-w-prose text-lead text-ink-soft">
          Такой страницы нет: возможно, ссылка устарела или лот уже закончился. Зато свежая обжарка этой недели
          на месте.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/catalog" className="btn btn-primary">
            В каталог
          </Link>
          <Link href="/" className="btn btn-ghost">
            На главную
          </Link>
        </div>
      </div>
      <div className="group mx-auto w-48 md:w-64">
        <div className="pack-tilt stamp-in rotate-[8deg]">
          <CoffeePack product={BURNT} notesOnHover className="w-full" />
        </div>
      </div>
    </div>
  );
}

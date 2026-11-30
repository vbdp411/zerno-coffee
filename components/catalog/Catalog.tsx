"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ProductCard } from "./ProductCard";
import { Bean } from "@/components/graphics/Stamp";
import {
  COUNTRIES,
  NOTE_TAGS,
  PROCESS_LABEL,
  ROAST_LABEL,
  products,
  type NoteTag,
  type Process,
  type Product,
  type Roast,
} from "@/data/products";
import { plural } from "@/lib/format";

type Sort = "default" | "price-asc" | "price-desc";
interface Filters {
  country: string[];
  process: Process[];
  roast: Roast[];
  tags: NoteTag[];
}
type Group = keyof Filters;

const EMPTY: Filters = { country: [], process: [], roast: [], tags: [] };

/** Внутри группы — «или», между группами — «и». */
function matches(p: Product, f: Filters, skip?: Group) {
  if (skip !== "country" && f.country.length && !f.country.includes(p.country)) return false;
  if (skip !== "process" && f.process.length && !f.process.includes(p.process)) return false;
  if (skip !== "roast" && f.roast.length && !f.roast.includes(p.roast)) return false;
  if (skip !== "tags" && f.tags.length && !f.tags.some((t) => p.tags.includes(t))) return false;
  return true;
}

function valueOf(p: Product, group: Group): string[] {
  if (group === "country") return [p.country];
  if (group === "process") return [p.process];
  if (group === "roast") return [p.roast];
  return p.tags;
}

const GROUPS: { key: Group; title: string; options: { value: string; label: string }[] }[] = [
  { key: "country", title: "Страна", options: COUNTRIES.map((c) => ({ value: c, label: c })) },
  {
    key: "process",
    title: "Обработка",
    options: (Object.keys(PROCESS_LABEL) as Process[]).map((v) => ({ value: v, label: PROCESS_LABEL[v] })),
  },
  {
    key: "roast",
    title: "Степень обжарки",
    options: (Object.keys(ROAST_LABEL) as Roast[]).map((v) => ({ value: v, label: ROAST_LABEL[v] })),
  },
  { key: "tags", title: "Вкусовые ноты", options: NOTE_TAGS.map((t) => ({ value: t, label: t })) },
];

export function Catalog() {
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [sort, setSort] = useState<Sort>("default");
  const [panelOpen, setPanelOpen] = useState(false);

  const activeCount = Object.values(filters).reduce((s, arr) => s + arr.length, 0);

  const result = useMemo(() => {
    const list = products.filter((p) => matches(p, filters));
    if (sort === "price-asc") return [...list].sort((a, b) => a.price[250] - b.price[250]);
    if (sort === "price-desc") return [...list].sort((a, b) => b.price[250] - a.price[250]);
    return list;
  }, [filters, sort]);

  /** Сколько сортов останется, если отметить вариант: видно заранее, не нужно гадать. */
  const facet = (group: Group, value: string) =>
    products.filter((p) => matches(p, filters, group) && valueOf(p, group).includes(value)).length;

  const toggle = (group: Group, value: string) =>
    setFilters((f) => {
      const arr = f[group] as string[];
      const next = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
      return { ...f, [group]: next };
    });

  const reset = () => setFilters(EMPTY);

  return (
    <div className="shell pb-8 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-6">
        <div>
          <p className="lot text-stamp-ink">
            Обжарка этой недели · {products.length} {plural(products.length, ["сорт", "сорта", "сортов"])}
          </p>
          <h1 className="mt-3 text-display-l">Каталог</h1>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <button
            type="button"
            className="btn btn-ghost lg:hidden"
            aria-expanded={panelOpen}
            aria-controls="filters"
            onClick={() => setPanelOpen((v) => !v)}
          >
            Фильтры{activeCount > 0 ? ` (${activeCount})` : ""}
          </button>
          <div>
            <label htmlFor="sort" className="lot block text-ink-soft">
              Сортировка
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="field mt-1 w-auto cursor-pointer py-2 pr-10 font-mono text-small"
            >
              <option value="default">Сначала популярные</option>
              <option value="price-asc">Сначала дешевле</option>
              <option value="price-desc">Сначала дороже</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[15rem_1fr]">
        <aside
          id="filters"
          aria-label="Фильтры"
          className={`${panelOpen ? "block" : "hidden"} rounded-label border-2 border-ink p-5 lg:block lg:self-start lg:border-0 lg:p-0`}
        >
          <div className="space-y-7">
            {GROUPS.map((g) => (
              <fieldset key={g.key}>
                <legend className="lot mb-3 font-medium">{g.title}</legend>
                <div className="flex flex-wrap gap-2">
                  {g.options.map((o) => {
                    const checked = (filters[g.key] as string[]).includes(o.value);
                    const count = facet(g.key, o.value);
                    return (
                      <label key={o.value} className={`chip ${count === 0 && !checked ? "opacity-45" : ""}`}>
                        <input
                          type="checkbox"
                          className="peer sr-only"
                          checked={checked}
                          onChange={() => toggle(g.key, o.value)}
                        />
                        <span className="chip-face">
                          {o.label}
                          <span className="ml-1.5 tabular-nums opacity-60">{count}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
          {activeCount > 0 && (
            <button type="button" onClick={reset} className="btn btn-ghost mt-8 w-full">
              Сбросить фильтры
            </button>
          )}
        </aside>

        <div>
          <p className="lot mb-5 text-ink-soft" aria-live="polite">
            {result.length > 0
              ? `Найдено: ${result.length} ${plural(result.length, ["сорт", "сорта", "сортов"])}`
              : "Ничего не найдено"}
          </p>

          {result.length === 0 ? (
            <div className="card-in flex flex-col items-center rounded-label border-2 border-dashed border-ink px-6 py-14 text-center">
              <div className="flex gap-3" aria-hidden="true">
                <Bean className="w-8 rotate-[20deg]" />
                <Bean className="w-8 -rotate-[30deg]" color="#6B3F24" />
                <Bean className="w-8 rotate-[80deg]" />
              </div>
              <h2 className="mt-6 text-display-s">Такого сочетания сейчас нет</h2>
              <p className="mt-3 max-w-prose text-ink-soft">
                Ни один сорт этой недели не подходит под все фильтры сразу. Снимите один-два фильтра или
                пройдите подбор: подскажем, что близко к вашему вкусу.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={reset} className="btn btn-primary">
                  Сбросить фильтры
                </button>
                <Link href="/quiz" className="btn btn-ghost">
                  Подобрать кофе
                </Link>
              </div>
            </div>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {result.map((p, i) => (
                <li key={p.slug} className="card-in" style={{ "--d": `${Math.min(i, 8) * 45}ms` } as React.CSSProperties}>
                  <ProductCard product={p} headingLevel="h2" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

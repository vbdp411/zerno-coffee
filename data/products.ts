export type Process = "washed" | "natural";
export type Roast = "light" | "medium" | "dark";
export type NoteTag =
  | "шоколад"
  | "орех"
  | "карамель"
  | "ягоды"
  | "фрукты"
  | "цитрус"
  | "цветы"
  | "специи";
export type BrewMethod = "espresso" | "turka" | "filter" | "french";
export type Weight = 250 | 1000;
export type Grind = "beans" | "turka" | "espresso" | "filter" | "french";
export type LabelPattern =
  | "waves"
  | "stripes"
  | "diamonds"
  | "dots"
  | "topo"
  | "zigzag"
  | "triangles"
  | "grid"
  | "rays"
  | "crosses";

export interface Product {
  slug: string;
  name: string;
  country: string;
  region: string;
  process: Process;
  roast: Roast;
  /** Ноты, которые печатаются на этикетке. */
  notes: string[];
  /** Обобщённые ноты для фильтра каталога. */
  tags: NoteTag[];
  altitude: string;
  variety: string;
  description: string;
  /** Цена за пачку в рублях. */
  price: Record<Weight, number>;
  /** Вкусовой профиль 1–5: используется в квизе и на странице товара. */
  profile: { acidity: number; body: number; sweetness: number };
  brew: BrewMethod[];
  label: { color: string; pattern: LabelPattern; ink: "paper" | "ink" };
  lot: string;
}

export const PROCESS_LABEL: Record<Process, string> = {
  washed: "Мытая",
  natural: "Натуральная",
};

export const ROAST_LABEL: Record<Roast, string> = {
  light: "Светлая",
  medium: "Средняя",
  dark: "Тёмная",
};

export const GRIND_LABEL: Record<Grind, string> = {
  beans: "В зёрнах",
  turka: "Для турки",
  espresso: "Для эспрессо",
  filter: "Для фильтра",
  french: "Для френч-пресса",
};

export const BREW_LABEL: Record<BrewMethod, string> = {
  espresso: "эспрессо",
  turka: "турка",
  filter: "фильтр",
  french: "френч-пресс",
};

export const WEIGHTS: Weight[] = [250, 1000];
export const GRINDS: Grind[] = ["beans", "turka", "espresso", "filter", "french"];
export const NOTE_TAGS: NoteTag[] = [
  "шоколад",
  "орех",
  "карамель",
  "ягоды",
  "фрукты",
  "цитрус",
  "цветы",
  "специи",
];

export const products: Product[] = [
  {
    slug: "efiopiya-irgacheffe",
    name: "Иргачеффе",
    country: "Эфиопия",
    region: "Иргачеффе",
    process: "washed",
    roast: "light",
    notes: ["жасмин", "бергамот", "персик"],
    tags: ["цветы", "цитрус", "фрукты"],
    altitude: "1900–2100 м",
    variety: "Местные эфиопские сорта",
    description:
      "Лёгкий и прозрачный кофе, похожий на чёрный чай с цветами. Мы обжариваем его светло, чтобы сохранить аромат жасмина и сочную кислинку цитруса.",
    price: { 250: 890, 1000: 3190 },
    profile: { acidity: 5, body: 2, sweetness: 3 },
    brew: ["filter"],
    label: { color: "#7FA3B8", pattern: "waves", ink: "ink" },
    lot: "047",
  },
  {
    slug: "kolumbiya-uila",
    name: "Уила",
    country: "Колумбия",
    region: "Уила",
    process: "washed",
    roast: "medium",
    notes: ["карамель", "красное яблоко", "какао"],
    tags: ["карамель", "фрукты", "шоколад"],
    altitude: "1700 м",
    variety: "Кастильо, Катурра",
    description:
      "Сладкий и понятный кофе на каждый день. Карамель и спелое яблоко хорошо держатся и в фильтре, и в эспрессо, а с молоком появляется вкус какао.",
    price: { 250: 790, 1000: 2790 },
    profile: { acidity: 3, body: 3, sweetness: 4 },
    brew: ["espresso", "filter", "french", "turka"],
    label: { color: "#D9A441", pattern: "stripes", ink: "ink" },
    lot: "052",
  },
  {
    slug: "braziliya-serrado",
    name: "Серрадо",
    country: "Бразилия",
    region: "Серрадо-Минейро",
    process: "natural",
    roast: "dark",
    notes: ["молочный шоколад", "фундук", "карамель"],
    tags: ["шоколад", "орех", "карамель"],
    altitude: "1100 м",
    variety: "Жёлтый катуаи, Мундо Ново",
    description:
      "Плотный кофе почти без кислинки, со вкусом орехового пралине. Хорошо подходит для капучино, турки и тех, кто любит классический кофейный вкус.",
    price: { 250: 690, 1000: 2390 },
    profile: { acidity: 1, body: 5, sweetness: 4 },
    brew: ["espresso", "turka", "french"],
    label: { color: "#B5532F", pattern: "diamonds", ink: "paper" },
    lot: "039",
  },
  {
    slug: "keniya-nyeri",
    name: "Ньери",
    country: "Кения",
    region: "Ньери",
    process: "washed",
    roast: "light",
    notes: ["чёрная смородина", "грейпфрут", "тростниковый сахар"],
    tags: ["ягоды", "цитрус"],
    altitude: "1800 м",
    variety: "SL28, SL34",
    description:
      "Яркий и сочный кофе: смородина и грейпфрут, а в послевкусии тростниковый сахар. Для тех, кто пьёт фильтр-кофе и любит кислинку.",
    price: { 250: 990, 1000: 3490 },
    profile: { acidity: 5, body: 3, sweetness: 3 },
    brew: ["filter"],
    label: { color: "#6E3B4E", pattern: "dots", ink: "paper" },
    lot: "055",
  },
  {
    slug: "gvatemala-antigua",
    name: "Антигуа",
    country: "Гватемала",
    region: "Антигуа",
    process: "washed",
    roast: "medium",
    notes: ["тёмный шоколад", "апельсиновая цедра", "корица"],
    tags: ["шоколад", "цитрус", "специи"],
    altitude: "1500 м",
    variety: "Бурбон, Катурра",
    description:
      "Плотный кофе с тёмным шоколадом, в котором чувствуется цедра апельсина. Вкус собранный, с мягкой пряностью, хорош и в эспрессо, и во френч-прессе.",
    price: { 250: 820, 1000: 2890 },
    profile: { acidity: 3, body: 4, sweetness: 3 },
    brew: ["espresso", "french", "turka"],
    label: { color: "#2F4A3A", pattern: "topo", ink: "paper" },
    lot: "044",
  },
  {
    slug: "efiopiya-gudzhi",
    name: "Гуджи",
    country: "Эфиопия",
    region: "Гуджи",
    process: "natural",
    roast: "light",
    notes: ["клубника", "черника", "молочный шоколад"],
    tags: ["ягоды", "фрукты", "шоколад"],
    altitude: "2000 м",
    variety: "Местные эфиопские сорта",
    description:
      "Натуральная обработка даёт кофе вкус ягодного варенья. Клубника и черника сразу, в послевкусии молочный шоколад. Попробуйте его, если никогда не пили фруктовый кофе.",
    price: { 250: 950, 1000: 3350 },
    profile: { acidity: 4, body: 3, sweetness: 5 },
    brew: ["filter", "french"],
    label: { color: "#D79A8E", pattern: "zigzag", ink: "ink" },
    lot: "058",
  },
  {
    slug: "ruanda-nyungve",
    name: "Нюнгве",
    country: "Руанда",
    region: "Нюнгве",
    process: "washed",
    roast: "medium",
    notes: ["вишня", "чёрный чай", "гибискус"],
    tags: ["ягоды", "цветы"],
    altitude: "1800 м",
    variety: "Красный бурбон",
    description:
      "Деликатный кофе, похожий на ягодный чай: вишня, гибискус и терпкость чёрного чая. Средняя обжарка добавляет сладости, но вкус остаётся лёгким.",
    price: { 250: 880, 1000: 3090 },
    profile: { acidity: 4, body: 2, sweetness: 3 },
    brew: ["filter", "french"],
    label: { color: "#C7805C", pattern: "triangles", ink: "ink" },
    lot: "050",
  },
  {
    slug: "peru-kusko",
    name: "Куско",
    country: "Перу",
    region: "Куско",
    process: "washed",
    roast: "dark",
    notes: ["какао", "жареный миндаль", "патока"],
    tags: ["шоколад", "орех"],
    altitude: "1600 м",
    variety: "Типика, Бурбон",
    description:
      "Насыщенный кофе с горчинкой: какао и жареный миндаль, а в послевкусии тянущаяся сладость патоки. Для турки и молочных напитков.",
    price: { 250: 720, 1000: 2490 },
    profile: { acidity: 1, body: 4, sweetness: 3 },
    brew: ["espresso", "turka", "french"],
    label: { color: "#2F3A4A", pattern: "grid", ink: "paper" },
    lot: "041",
  },
  {
    slug: "kosta-rika-tarrazu",
    name: "Тарразу",
    country: "Коста-Рика",
    region: "Тарразу",
    process: "natural",
    roast: "medium",
    notes: ["спелая вишня", "мёд", "тёмный шоколад"],
    tags: ["ягоды", "карамель", "шоколад"],
    altitude: "1700 м",
    variety: "Катуаи, Катурра",
    description:
      "Медовая сладость и спелая вишня, а в конце тёмный шоколад. Сладкий и спокойный кофе, хорош и в фильтре, и в эспрессо.",
    price: { 250: 920, 1000: 3250 },
    profile: { acidity: 3, body: 3, sweetness: 5 },
    brew: ["espresso", "filter", "french"],
    label: { color: "#E3CFA4", pattern: "rays", ink: "ink" },
    lot: "053",
  },
  {
    slug: "gonduras-markala",
    name: "Маркала",
    country: "Гондурас",
    region: "Маркала",
    process: "natural",
    roast: "dark",
    notes: ["молочный шоколад", "изюм", "корица"],
    tags: ["шоколад", "специи", "фрукты"],
    altitude: "1450 м",
    variety: "Пакас, Катуаи",
    description:
      "Наша основа для эспрессо: сухофрукты и корица в шоколаде. С молоком хорошо держит вкус, а в турке получается густым, как в кофейне.",
    price: { 250: 740, 1000: 2590 },
    profile: { acidity: 2, body: 5, sweetness: 4 },
    brew: ["espresso", "turka", "french"],
    label: { color: "#6F7F4A", pattern: "crosses", ink: "paper" },
    lot: "046",
  },
];

export const POPULAR_SLUGS = ["kolumbiya-uila", "efiopiya-irgacheffe", "braziliya-serrado"];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export const COUNTRIES = Array.from(new Set(products.map((p) => p.country))).sort((a, b) =>
  a.localeCompare(b, "ru"),
);

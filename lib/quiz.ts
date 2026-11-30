import { products, type BrewMethod, type Grind, type Product } from "@/data/products";

export type Taste = "acid" | "choco" | "balance";
export type Milk = "yes" | "sometimes" | "no";
export type Strength = "light" | "medium" | "strong";

export interface Answers {
  brew?: BrewMethod;
  taste?: Taste;
  milk?: Milk;
  strength?: Strength;
}

export interface Question<K extends keyof Answers = keyof Answers> {
  key: K;
  title: string;
  hint: string;
  options: { value: NonNullable<Answers[K]>; label: string; note: string }[];
}

export const QUESTIONS: Question[] = [
  {
    key: "brew",
    title: "Как вы завариваете кофе?",
    hint: "От способа зависят помол и то, какая обжарка раскроется лучше.",
    options: [
      { value: "espresso", label: "Кофемашина или гейзер", note: "эспрессо, капучино" },
      { value: "turka", label: "Турка", note: "густо и крепко" },
      { value: "filter", label: "Воронка или аэропресс", note: "фильтр-кофе" },
      { value: "french", label: "Френч-пресс", note: "или просто в чашке" },
    ],
  },
  {
    key: "taste",
    title: "Что вам ближе во вкусе?",
    hint: "Здесь нет правильного ответа, только ваш вкус.",
    options: [
      { value: "acid", label: "Яркая кислинка", note: "ягоды, цитрус, цветы" },
      { value: "choco", label: "Шоколад и орехи", note: "сладко, без кислинки" },
      { value: "balance", label: "Что-то посередине", note: "фрукты и карамель" },
    ],
  },
  {
    key: "milk",
    title: "Добавляете молоко?",
    hint: "Молоко приглушает лёгкие сорта, а плотные с ним только раскрываются.",
    options: [
      { value: "yes", label: "Да, почти всегда", note: "капучино, латте, флэт уайт" },
      { value: "sometimes", label: "Иногда", note: "по настроению" },
      { value: "no", label: "Нет, пью чёрный", note: "чтобы чувствовать вкус зерна" },
    ],
  },
  {
    key: "strength",
    title: "Какой крепости любите кофе?",
    hint: "Имеем в виду ощущение плотности и насыщенности, а не кофеин.",
    options: [
      { value: "light", label: "Мягкий и лёгкий", note: "как чай" },
      { value: "medium", label: "Средний", note: "универсальный" },
      { value: "strong", label: "Насыщенный", note: "плотный, бодрящий" },
    ],
  },
];

const BREW_REASON: Record<BrewMethod, string> = {
  espresso: "хорошо работает в эспрессо и кофемашине",
  turka: "получается густым и сладким в турке",
  filter: "раскрывается в воронке и аэропрессе",
  french: "хорош во френч-прессе",
};

export const BREW_GRIND: Record<BrewMethod, Grind> = {
  espresso: "espresso",
  turka: "turka",
  filter: "filter",
  french: "french",
};

const CHOCO_NOTES = /шоколад|какао|фундук|миндал|орех|карамел|патока|мёд/;

export interface Match {
  product: Product;
  score: number;
  reasons: string[];
}

/**
 * Простая модель баллов: каждый ответ добавляет очки за совпадение с профилем
 * сорта и сразу формулирует объяснение. Объяснение собирается из тех же
 * правил, что и баллы, так «почему» всегда честное.
 */
export function recommend(a: Required<Answers>): Match[] {
  const scored = products.map((p): Match => {
    const { acidity, body, sweetness } = p.profile;
    let score = 0;
    const reasons: { w: number; text: string }[] = [];

    if (p.brew.includes(a.brew)) {
      score += 4;
      reasons.push({ w: 4, text: `${cap(BREW_REASON[a.brew])}` });
    } else score -= 3;

    if (a.taste === "acid") {
      score += acidity * 1.4;
      if (acidity >= 4) reasons.push({ w: acidity, text: `Яркая кислинка: ${p.notes.slice(0, 2).join(" и ")}` });
      else if (acidity === 3) reasons.push({ w: 2, text: `Мягкая фруктовая кислинка: ${p.notes[1]}` });
    } else if (a.taste === "choco") {
      const choc = p.notes.filter((n) => CHOCO_NOTES.test(n));
      score += (6 - acidity) * 1.2 + choc.length * 1.2;
      if (choc.length) reasons.push({ w: 3 + choc.length, text: `Шоколадно-ореховый вкус: ${choc.join(", ")}` });
    } else {
      score += 5 - Math.abs(acidity - 3) * 1.6 + sweetness * 0.6;
      if (Math.abs(acidity - 3) <= 1 && sweetness >= 4)
        reasons.push({ w: 4, text: `Баланс: кислинка ${acidity} из 5 и сладость ${sweetness} из 5` });
    }

    if (a.milk === "yes") {
      score += body * 1.2 + (p.roast === "light" ? -3 : 1);
      if (body >= 4) reasons.push({ w: body, text: "Плотное тело: вкус не теряется в молоке" });
    } else if (a.milk === "no") {
      score += p.roast === "light" ? 2 : 0;
      if (p.roast === "light") reasons.push({ w: 2, text: "Светлая обжарка лучше всего раскрывается без молока" });
    } else {
      score += body * 0.5 + (p.roast === "medium" ? 1.5 : 0);
      if (p.roast === "medium") reasons.push({ w: 2, text: "Средняя обжарка: хорош и чёрным, и с молоком" });
    }

    if (a.strength === "light") {
      score += (6 - body) * 1.1;
      if (body <= 2) reasons.push({ w: 3, text: "Лёгкий и мягкий, без горечи" });
    } else if (a.strength === "strong") {
      score += body * 1.1 + (p.roast === "dark" ? 1.5 : 0);
      if (body >= 4) reasons.push({ w: 3, text: `Насыщенный: плотность ${body} из 5` });
    } else {
      score += 4 - Math.abs(body - 3) * 1.4;
      if (body === 3) reasons.push({ w: 2, text: "Средняя плотность: не тяжёлый и не водянистый" });
    }

    const top = reasons.sort((x, y) => y.w - x.w).map((r) => r.text);
    if (!top.length) top.push(`Ноты: ${p.notes.join(", ")}`);
    return { product: p, score, reasons: top.slice(0, 3) };
  });

  scored.sort((x, y) => y.score - x.score);
  const [first, second] = scored;
  // Второй сорт показываем, только если он почти так же хорош, иначе советуем один.
  return second && second.score >= first.score * 0.85 ? [first, second] : [first];
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

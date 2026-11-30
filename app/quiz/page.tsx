import type { Metadata } from "next";
import { Quiz } from "@/components/quiz/Quiz";

export const metadata: Metadata = {
  title: "Подберём кофе за 4 вопроса",
  description: "Ответьте на 4 вопроса: как вы завариваете, что любите во вкусе, пьёте ли с молоком. Подскажем 1–2 сорта.",
  openGraph: { title: "Подберём кофе за 4 вопроса · ЗЕРНО" },
};

export default function QuizPage() {
  return <Quiz />;
}

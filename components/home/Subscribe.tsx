"use client";

import Link from "next/link";
import { useId, useState } from "react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Subscribe() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!value) return setError("Введите адрес почты");
    if (!EMAIL_RE.test(value)) return setError("Похоже, в адресе опечатка. Пример: name@mail.ru");
    setError(null);
    setDone(true);
  };

  return (
    <section aria-labelledby="sub-title" className="shell mt-section">
      <div className="grid overflow-hidden rounded-label border-2 border-ink shadow-print md:grid-cols-2">
        <div className="bg-kraft p-6 sm:p-10" data-reveal>
          <p className="lot text-stamp-ink">Подписка</p>
          <h2 id="sub-title" className="mt-3 text-display-m">
            Свежая пачка каждые 2 недели на 10% дешевле
          </h2>
          <ol className="mt-8 space-y-4">
            {[
              "Выберите сорт, вес и помол",
              "Включите переключатель «Подписка» на странице сорта",
              "Получайте кофе из каждой вторничной обжарки и меняйте сорт, когда захотите",
            ].map((t, i) => (
              <li key={t} className="flex gap-4">
                <span className="lot grid h-8 w-8 shrink-0 place-items-center rounded-pill border-2 border-ink">{i + 1}</span>
                <span className="pt-1">{t}</span>
              </li>
            ))}
          </ol>
          <Link href="/catalog" className="btn btn-primary mt-8">
            Выбрать сорт
          </Link>
        </div>

        <div className="border-t-2 border-ink bg-paper p-6 sm:p-10 md:border-l-2 md:border-t-0" data-reveal>
          <p className="lot text-stamp-ink">Письмо по вторникам</p>
          <h3 className="mt-3 text-display-s">Что обжарили на этой неделе</h3>
          <p className="mt-3 text-ink-soft">
            Одно короткое письмо в неделю: новые лоты, остатки и рецепт заваривания.
          </p>
          {done ? (
            <p role="status" className="mt-6 rounded-label border-2 border-olive p-4 text-olive">
              Готово! Это демо, поэтому письма не придут, но спасибо, что проверили форму.
            </p>
          ) : (
            <form onSubmit={submit} noValidate className="mt-6">
              <label htmlFor={`${id}-email`} className="lot block">
                Электронная почта
              </label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <input
                  id={`${id}-email`}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  aria-invalid={!!error}
                  aria-describedby={error ? `${id}-err` : undefined}
                  className="field flex-1"
                  placeholder="name@mail.ru"
                />
                <button type="submit" className="btn btn-primary">
                  Подписаться
                </button>
              </div>
              {error && (
                <p id={`${id}-err`} className="field-error" role="alert">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

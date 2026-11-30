import Link from "next/link";

export function Footer() {
  return (
    <footer className="relative mt-section border-t-2 border-ink bg-ink text-paper">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-display-l leading-none">ЗЕРНО</p>
          <p className="mt-4 max-w-prose text-paper/80">
            Небольшая обжарочная. Обжариваем по вторникам и отправляем в течение 48 часов,
            пока кофе на пике вкуса.
          </p>
        </div>
        <nav aria-label="Разделы сайта">
          <p className="lot text-paper/60">Разделы</p>
          <ul className="mt-3 space-y-1">
            {[
              ["/catalog", "Каталог"],
              ["/quiz", "Подбор кофе"],
              ["/#path", "Путь зерна"],
              ["/checkout", "Оформление заказа"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="inline-flex min-h-tap items-center hover:text-stamp-light hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="lot text-paper/60">Доставка</p>
          <ul className="mt-3 space-y-2 text-paper/80">
            <li>По всей России курьером и в пункты выдачи</li>
            <li>Бесплатно от 3000 ₽</li>
            <li>Подписка каждые 2 недели: −10%</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/20">
        <div className="shell flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="lot text-stamp-light">Демо-проект для портфолио, заказы не принимаются</p>
          <p className="lot text-paper/60">Графика и тексты созданы для этого концепта</p>
        </div>
      </div>
    </footer>
  );
}

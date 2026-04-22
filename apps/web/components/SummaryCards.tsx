import { ReactNode } from 'react';

type SummaryCardItem = {
  title: string;
  value: ReactNode;
  hint?: ReactNode;
};

type SummaryCardsProps = {
  items: SummaryCardItem[];
};

export function SummaryCards({ items }: SummaryCardsProps) {
  return (
    <section className="summary-grid" aria-label="Summary">
      {items.map((item) => (
        <article className="summary-card" key={item.title}>
          <p className="summary-card__label">{item.title}</p>
          <p className="summary-card__value">{item.value}</p>
          {item.hint ? <p className="summary-card__hint">{item.hint}</p> : null}
        </article>
      ))}
    </section>
  );
}

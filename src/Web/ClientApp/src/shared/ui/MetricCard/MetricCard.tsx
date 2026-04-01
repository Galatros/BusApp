import { type ReactNode } from 'react';

import { cx } from '../../lib/cx';
import styles from './MetricCard.module.css';

type MetricTone = 'primary' | 'secondary' | 'accent' | 'neutral';

type MetricCardProps = {
  title: string;
  value: string;
  detail: string;
  icon: ReactNode;
  tone?: MetricTone;
};

export function MetricCard({ title, value, detail, icon, tone = 'primary' }: MetricCardProps) {
  return (
    <article className={cx(styles.card, styles[tone])}>
      <div className={styles.icon}>{icon}</div>
      <div className={styles.copy}>
        <span>{title}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </article>
  );
}

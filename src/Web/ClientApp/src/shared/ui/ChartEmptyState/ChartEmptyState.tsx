import type { ReactNode } from 'react';

import styles from './ChartEmptyState.module.css';

type ChartEmptyStateProps = {
  title: string;
  description: string;
  icon?: ReactNode;
};

export function ChartEmptyState({ title, description, icon }: ChartEmptyStateProps) {
  return (
    <div className={styles.emptyState}>
      {icon ? <div className={styles.icon}>{icon}</div> : null}
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}

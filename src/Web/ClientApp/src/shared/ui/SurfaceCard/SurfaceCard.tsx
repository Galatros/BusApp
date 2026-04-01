import { type ReactNode } from 'react';

import { cx } from '../../lib/cx';
import styles from './SurfaceCard.module.css';

type SurfaceCardProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  headerAside?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
};

export function SurfaceCard({
  eyebrow,
  title,
  subtitle,
  headerAside,
  children,
  className,
  bodyClassName
}: SurfaceCardProps) {
  return (
    <section className={cx(styles.card, className)}>
      <header className={styles.header}>
        <div>
          {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
          <h2>{title}</h2>
          {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
        </div>
        {headerAside ? <div className={styles.aside}>{headerAside}</div> : null}
      </header>
      <div className={cx(styles.body, bodyClassName)}>{children}</div>
    </section>
  );
}

import type { DelayedRoutesRankingChart as DelayedRoutesRankingChartType } from '../model/types';
import { formatCompactNumber, formatDelayMinutes, formatPercent } from '../../../shared/lib/format';
import styles from './DelayedRoutesRanking.module.css';

type DelayedRoutesRankingProps = {
  dataset: DelayedRoutesRankingChartType;
};

export function DelayedRoutesRanking({ dataset }: DelayedRoutesRankingProps) {
  const maxAverageDelay = Math.max(...dataset.data.map((route) => route.avgDelayMinutes));

  return (
    <ol className={styles.list}>
      {dataset.data.map((route, index) => (
        <li className={styles.item} key={route.routeId}>
          <div className={styles.rank}>{index + 1}</div>

          <div className={styles.copy}>
            <div className={styles.titleRow}>
              <strong>{route.routeName}</strong>
              <span>{formatDelayMinutes(route.avgDelayMinutes)}</span>
            </div>

            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{ width: `${(route.avgDelayMinutes / maxAverageDelay) * 100}%` }}
              />
            </div>

            <div className={styles.meta}>
              <small>{formatPercent(route.delayedTripsPercent)} kursow opoznionych</small>
              <small>{formatCompactNumber(route.sampleSize)} probek</small>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

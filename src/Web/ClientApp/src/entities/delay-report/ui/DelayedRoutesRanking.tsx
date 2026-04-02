import type { DelayedRoutesRankingChart as DelayedRoutesRankingChartType } from '../model/types';
import { formatCompactNumber, formatDelayMinutes, formatPercent } from '../../../shared/lib/format';
import { ChartEmptyState } from '../../../shared/ui/ChartEmptyState/ChartEmptyState';
import styles from './DelayedRoutesRanking.module.css';

type DelayedRoutesRankingProps = {
  dataset: DelayedRoutesRankingChartType;
};

export function DelayedRoutesRanking({ dataset }: DelayedRoutesRankingProps) {
  if (dataset.data.length === 0) {
    return (
      <ChartEmptyState
        description="Ranking pokazuje tylko linie, które mają dane po przejściu przez filtry. Obecnie lista jest pusta."
        title="Brak danych dla rankingu"
      />
    );
  }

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
              <small>{formatPercent(route.delayedTripsPercent)} kursów opóźnionych</small>
              <small>{formatCompactNumber(route.sampleSize)} próbek</small>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

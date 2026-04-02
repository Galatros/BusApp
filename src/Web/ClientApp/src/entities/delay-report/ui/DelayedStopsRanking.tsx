import type { DelayedStopsRankingChart as DelayedStopsRankingChartType } from '../model/types';
import { formatCompactNumber, formatDelayMinutes, formatPercent } from '../../../shared/lib/format';
import { ChartEmptyState } from '../../../shared/ui/ChartEmptyState/ChartEmptyState';
import styles from './DelayedStopsRanking.module.css';

type DelayedStopsRankingProps = {
  dataset: DelayedStopsRankingChartType;
};

export function DelayedStopsRanking({ dataset }: DelayedStopsRankingProps) {
  if (dataset.data.length === 0) {
    return (
      <ChartEmptyState
        description="Ranking przystankow pokazuje tylko te wezly, dla ktorych po filtrach zostaly obserwacje."
        title="Brak danych dla rankingu przystankow"
      />
    );
  }

  const maxAverageDelay = Math.max(...dataset.data.map((stop) => stop.avgDelayMinutes));

  return (
    <ol className={styles.list}>
      {dataset.data.map((stop, index) => (
        <li className={styles.item} key={stop.stopId}>
          <div className={styles.rank}>{index + 1}</div>

          <div className={styles.copy}>
            <div className={styles.titleRow}>
              <strong>{stop.stopName}</strong>
              <span>{formatDelayMinutes(stop.avgDelayMinutes)}</span>
            </div>

            <div className={styles.tagRow}>
              <small>{stop.district}</small>
              <small>{stop.interchangeType}</small>
            </div>

            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{ width: `${(stop.avgDelayMinutes / maxAverageDelay) * 100}%` }}
              />
            </div>

            <div className={styles.meta}>
              <small>{formatPercent(stop.delayedTripsPercent)} kursow opoznionych</small>
              <small>{formatCompactNumber(stop.sampleSize)} probek</small>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

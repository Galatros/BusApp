import type { DelayHistogramChart as DelayHistogramChartType } from '../model/types';
import { formatCompactNumber } from '../../../shared/lib/format';
import styles from './DelayHistogramChart.module.css';

type DelayHistogramChartProps = {
  dataset: DelayHistogramChartType;
};

const BIN_COLORS = ['#4f8cff', '#0f9e9a', '#8ad57d', '#f2d46d', '#f7a652', '#f76f51', '#e2574c', '#d83f3f'];

export function DelayHistogramChart({ dataset }: DelayHistogramChartProps) {
  const maxCount = Math.max(...dataset.bins.map((bin) => bin.count));
  const totalCount = dataset.bins.reduce((sum, bin) => sum + bin.count, 0);

  return (
    <div className={styles.wrapper}>
      <div className={styles.summary}>
        <strong>{formatCompactNumber(totalCount)}</strong>
        <span>wszystkich obserwacji opoznien i przyspieszen</span>
      </div>

      <div className={styles.chart}>
        {dataset.bins.map((bin, index) => (
          <div className={styles.bin} key={bin.range}>
            <span className={styles.count}>{formatCompactNumber(bin.count)}</span>
            <div className={styles.barTrack}>
              <div
                className={styles.barFill}
                style={{
                  background: BIN_COLORS[index % BIN_COLORS.length],
                  height: `${(bin.count / maxCount) * 100}%`
                }}
              />
            </div>
            <small>{bin.range}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

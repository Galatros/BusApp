import type { WeekHourHeatmapChart as WeekHourHeatmapChartType } from '../model/types';
import { formatDelayMinutes } from '../../../shared/lib/format';
import { getHeatColor } from '../../../shared/lib/colorScale';
import { ChartEmptyState } from '../../../shared/ui/ChartEmptyState/ChartEmptyState';
import styles from './WeekHeatmapChart.module.css';

type WeekHeatmapChartProps = {
  dataset: WeekHourHeatmapChartType;
};

export function WeekHeatmapChart({ dataset }: WeekHeatmapChartProps) {
  if (dataset.values.length === 0) {
    return (
      <ChartEmptyState
        description="Po zmianie filtrów żaden rekord nie trafił do macierzy. Wybierz inne linie albo szerszy przedział dat."
        title="Brak danych dla heatmapy tygodniowej"
      />
    );
  }

  const maxValue = Math.max(...dataset.values.map((cell) => cell.value));
  const peakCell = [...dataset.values].sort((left, right) => right.value - left.value)[0];
  const valueMap = new Map(dataset.values.map((cell) => [`${cell.day}-${cell.hourRange}`, cell.value]));

  return (
    <div className={styles.wrapper}>
      <div className={styles.legendRow}>
        <p>
          Najgorętsze okno: <strong>{peakCell.day}</strong> <strong>{peakCell.hourRange}</strong> z wynikiem{' '}
          <strong>{formatDelayMinutes(peakCell.value)}</strong>
        </p>
        <div className={styles.legendScale}>
          <small>niskie</small>
          <div className={styles.legendGradient} />
          <small>wysokie</small>
        </div>
      </div>

      <div
        className={styles.grid}
        style={{ gridTemplateColumns: `6.4rem repeat(${dataset.days.length}, minmax(0, 1fr))` }}
      >
        <div className={styles.corner}>
          <span>slot 2h</span>
        </div>

        {dataset.days.map((day) => (
          <div className={styles.dayHeader} key={day}>
            {day}
          </div>
        ))}

        {dataset.hourRanges.flatMap((hourRange) => [
          <div className={styles.hourLabel} key={`label-${hourRange}`}>
            {hourRange}
          </div>,
          ...dataset.days.map((day) => {
            const cellValue = valueMap.get(`${day}-${hourRange}`) ?? 0;
            const backgroundColor = getHeatColor(cellValue, maxValue);
            const intenseCell = cellValue / maxValue > 0.58;

            return (
              <div
                className={styles.cell}
                key={`${day}-${hourRange}`}
                style={{
                  backgroundColor,
                  color: intenseCell ? '#08111f' : '#132033'
                }}
                title={`${day} ${hourRange}: ${formatDelayMinutes(cellValue)}`}
              >
                <strong>{cellValue.toFixed(1)}</strong>
              </div>
            );
          })
        ])}
      </div>
    </div>
  );
}

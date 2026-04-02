import type { DelayLineChart as DelayLineChartType, DelayLineSeries } from '../model/types';
import { formatDelayMinutes, formatShortTime } from '../../../shared/lib/format';
import { getSeriesColor, withAlpha } from '../../../shared/lib/colorScale';
import { ChartEmptyState } from '../../../shared/ui/ChartEmptyState/ChartEmptyState';
import styles from './DelayLineChart.module.css';

type DelayLineChartProps = {
  dataset: DelayLineChartType;
};

type Point = {
  x: number;
  y: number;
};

const VIEWBOX_WIDTH = 760;
const VIEWBOX_HEIGHT = 320;
const PADDING = { top: 24, right: 18, bottom: 42, left: 46 };

function buildSeriesPath(points: Point[]) {
  return points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
}

function getPointCoordinates(series: DelayLineSeries, maxDelay: number) {
  const chartWidth = VIEWBOX_WIDTH - PADDING.left - PADDING.right;
  const chartHeight = VIEWBOX_HEIGHT - PADDING.top - PADDING.bottom;

  return series.data.map((point, index) => {
    const x = PADDING.left + (chartWidth / (series.data.length - 1 || 1)) * index;
    const y = PADDING.top + chartHeight - (point.delayMinutes / maxDelay) * chartHeight;

    return { x, y };
  });
}

export function DelayLineChart({ dataset }: DelayLineChartProps) {
  if (dataset.series.length === 0) {
    return (
      <ChartEmptyState
        description="Wykres liniowy pokazuje tylko aktywne linie z filtra. Teraz nie ma żadnej serii do narysowania."
        title="Brak danych dla trendu linii"
      />
    );
  }

  const allValues = dataset.series.flatMap((series) => series.data.map((point) => point.delayMinutes));
  const maxDelay = Math.ceil(Math.max(...allValues, 1) + 1);
  const tickValues = Array.from({ length: 5 }, (_, index) => Number(((maxDelay / 4) * index).toFixed(0)));
  const xLabels = dataset.series[0]?.data.map((point) => point.timestamp) ?? [];

  return (
    <div className={styles.wrapper}>
      <svg
        aria-label={dataset.title}
        className={styles.chart}
        role="img"
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
      >
        {tickValues.map((tickValue) => {
          const chartHeight = VIEWBOX_HEIGHT - PADDING.top - PADDING.bottom;
          const y = PADDING.top + chartHeight - (tickValue / maxDelay) * chartHeight;

          return (
            <g key={tickValue}>
              <line className={styles.gridLine} x1={PADDING.left} x2={VIEWBOX_WIDTH - PADDING.right} y1={y} y2={y} />
              <text className={styles.axisLabel} x={12} y={y + 4}>
                {tickValue}m
              </text>
            </g>
          );
        })}

        {xLabels.map((timestamp, index) => {
          const chartWidth = VIEWBOX_WIDTH - PADDING.left - PADDING.right;
          const x = PADDING.left + (chartWidth / (xLabels.length - 1 || 1)) * index;

          return (
            <text className={styles.axisLabel} key={timestamp} textAnchor="middle" x={x} y={VIEWBOX_HEIGHT - 12}>
              {formatShortTime(timestamp)}
            </text>
          );
        })}

        {dataset.series.map((series, index) => {
          const color = getSeriesColor(index);
          const coordinates = getPointCoordinates(series, maxDelay);
          const lastPoint = coordinates[coordinates.length - 1];
          const firstPoint = coordinates[0];

          return (
            <g key={series.routeId}>
              <path
                className={styles.seriesArea}
                d={`${buildSeriesPath(coordinates)} L ${lastPoint?.x ?? 0} ${VIEWBOX_HEIGHT - PADDING.bottom} L ${firstPoint?.x ?? 0} ${VIEWBOX_HEIGHT - PADDING.bottom} Z`}
                fill={withAlpha(color, 0.06)}
              />
              <path className={styles.seriesLine} d={buildSeriesPath(coordinates)} stroke={color} />
              {coordinates.map((coordinate, pointIndex) => (
                <circle
                  className={styles.point}
                  cx={coordinate.x}
                  cy={coordinate.y}
                  fill={color}
                  key={`${series.routeId}-${series.data[pointIndex]?.timestamp ?? pointIndex}`}
                  r="4.5"
                />
              ))}
            </g>
          );
        })}
      </svg>

      <div className={styles.legend}>
        {dataset.series.map((series, index) => {
          const averageDelay =
            series.data.reduce((sum, point) => sum + point.delayMinutes, 0) / series.data.length;

          return (
            <div className={styles.legendItem} key={series.routeId}>
              <span className={styles.swatch} style={{ backgroundColor: getSeriesColor(index) }} />
              <div>
                <strong>{series.routeName}</strong>
                <small>Średnio {formatDelayMinutes(averageDelay)}</small>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

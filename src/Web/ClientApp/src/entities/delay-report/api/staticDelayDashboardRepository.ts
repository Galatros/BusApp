import histogramData from '../../../shared/mocks/krakow/histogram.json';
import lineChartData from '../../../shared/mocks/krakow/line-chart.json';
import rankingData from '../../../shared/mocks/krakow/ranking.json';
import stopHeatmapData from '../../../shared/mocks/krakow/stop-heatmap.json';
import weekHeatmapData from '../../../shared/mocks/krakow/week-hour-heatmap.json';

import type { DelayDashboardSnapshot } from '../model/types';

const snapshot: DelayDashboardSnapshot = {
  city: 'Krakow',
  scopeLabel: 'Raport dzienny',
  reportDateLabel: '31 marca 2026',
  stopHeatmap: stopHeatmapData,
  weekHeatmap: weekHeatmapData,
  lineChart: lineChartData,
  histogram: histogramData,
  ranking: rankingData
};

export function getStaticDelayDashboardSnapshot() {
  return snapshot;
}

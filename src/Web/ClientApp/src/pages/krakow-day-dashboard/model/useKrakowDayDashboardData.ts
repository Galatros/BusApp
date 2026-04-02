import { useDeferredValue } from 'react';

import type { DashboardFilters } from '../../../entities/delay-report/model/types';
import {
  useHistogramChart,
  useLineChart,
  useRoutesRankingChart,
  useStopsRankingChart,
  useStopHeatmapChart,
  useWeekHeatmapChart
} from '../../../entities/delay-report/api/useDelayChartData';

export function useKrakowDayDashboardData(filters: DashboardFilters | null) {
  const deferredFilters = useDeferredValue(filters);

  const charts = {
    histogram: useHistogramChart(deferredFilters),
    lineChart: useLineChart(deferredFilters),
    routesRanking: useRoutesRankingChart(deferredFilters),
    stopHeatmap: useStopHeatmapChart(deferredFilters),
    stopsRanking: useStopsRankingChart(deferredFilters),
    weekHeatmap: useWeekHeatmapChart(deferredFilters)
  };

  return {
    charts,
    isRefreshing:
      deferredFilters !== filters ||
      charts.histogram.isRefreshing ||
      charts.lineChart.isRefreshing ||
      charts.routesRanking.isRefreshing ||
      charts.stopHeatmap.isRefreshing ||
      charts.stopsRanking.isRefreshing ||
      charts.weekHeatmap.isRefreshing
  };
}

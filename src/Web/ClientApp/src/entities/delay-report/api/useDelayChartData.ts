import type {
  DashboardFilters,
  DelayHistogramChart,
  DelayLineChart,
  DelayedRoutesRankingChart,
  DelayedStopsRankingChart,
  StopHeatmapChart,
  WeekHourHeatmapChart
} from '../model/types';
import { useAsyncQuery } from '../../../shared/lib/useAsyncQuery';
import {
  getHistogramChart,
  getLineChart,
  getRoutesRankingChart,
  getStopsRankingChart,
  getStopHeatmapChart,
  getWeekHeatmapChart
} from './delayReportsApi';

function createFiltersKey(filters: DashboardFilters | null) {
  if (!filters) {
    return 'no-filters';
  }

  const selectedRouteIds = [...filters.selectedRouteIds].sort().join(',');
  return `${filters.dateRange.start}|${filters.dateRange.end}|${selectedRouteIds}`;
}

function useDelayChartQuery<T>(
  filters: DashboardFilters | null,
  chartKey: string,
  fallbackErrorMessage: string,
  load: (filters: DashboardFilters, signal?: AbortSignal) => Promise<T>
) {
  return useAsyncQuery<T>({
    enabled: filters !== null,
    queryKey: `${chartKey}|${createFiltersKey(filters)}`,
    fallbackErrorMessage,
    load: (signal) => load(filters as DashboardFilters, signal)
  });
}

export function useStopHeatmapChart(filters: DashboardFilters | null) {
  return useDelayChartQuery<StopHeatmapChart>(
    filters,
    'stop-heatmap',
    'Nie udalo sie zaladowac mapy ciepla.',
    getStopHeatmapChart
  );
}

export function useWeekHeatmapChart(filters: DashboardFilters | null) {
  return useDelayChartQuery<WeekHourHeatmapChart>(
    filters,
    'week-heatmap',
    'Nie udalo sie zaladowac heatmapy tygodniowej.',
    getWeekHeatmapChart
  );
}

export function useLineChart(filters: DashboardFilters | null) {
  return useDelayChartQuery<DelayLineChart>(
    filters,
    'line-chart',
    'Nie udalo sie zaladowac trendu opoznien.',
    getLineChart
  );
}

export function useHistogramChart(filters: DashboardFilters | null) {
  return useDelayChartQuery<DelayHistogramChart>(
    filters,
    'histogram',
    'Nie udalo sie zaladowac histogramu opoznien.',
    getHistogramChart
  );
}

export function useRoutesRankingChart(filters: DashboardFilters | null) {
  return useDelayChartQuery<DelayedRoutesRankingChart>(
    filters,
    'routes-ranking',
    'Nie udalo sie zaladowac rankingu linii.',
    getRoutesRankingChart
  );
}

export function useStopsRankingChart(filters: DashboardFilters | null) {
  return useDelayChartQuery<DelayedStopsRankingChart>(
    filters,
    'stops-ranking',
    'Nie udalo sie zaladowac rankingu przystankow.',
    getStopsRankingChart
  );
}

import type {
  DelayHistogramChart,
  DelayedRouteRankingEntry,
  DelayedRoutesRankingChart,
  StopHeatmapChart,
  StopHeatmapDatum,
  WeekHourHeatmapCell,
  WeekHourHeatmapChart
} from './types';

const EMPTY_ROUTE: DelayedRouteRankingEntry = {
  routeId: 'empty',
  routeName: 'Brak danych',
  avgDelayMinutes: 0,
  delayedTripsPercent: 0,
  sampleSize: 0
};

const EMPTY_STOP: StopHeatmapDatum = {
  stopId: 'empty',
  stopName: 'Brak danych',
  lat: 50.0619,
  lon: 19.9368,
  value: 0,
  sampleSize: 0
};

const EMPTY_WEEK_CELL: WeekHourHeatmapCell = {
  day: '-',
  hourRange: '-',
  value: 0
};

export function getWorstRoute(chart: DelayedRoutesRankingChart | null) {
  return chart?.data[0] ?? EMPTY_ROUTE;
}

export function getHottestStop(chart: StopHeatmapChart | null) {
  return [...(chart?.data ?? [])].sort((left, right) => right.value - left.value)[0] ?? EMPTY_STOP;
}

export function getPeakWeekCell(chart: WeekHourHeatmapChart | null) {
  return [...(chart?.values ?? [])].sort((left, right) => right.value - left.value)[0] ?? EMPTY_WEEK_CELL;
}

export function getTopStops(chart: StopHeatmapChart | null, count = 3) {
  return [...(chart?.data ?? [])].sort((left, right) => right.value - left.value).slice(0, count);
}

export function getTotalObservations(chart: DelayHistogramChart | null) {
  return chart?.bins.reduce((totalCount, bin) => totalCount + bin.count, 0) ?? 0;
}

export function getAverageRankingDelay(chart: DelayedRoutesRankingChart | null) {
  if (!chart || chart.data.length === 0) {
    return 0;
  }

  const totalDelay = chart.data.reduce((sum, route) => sum + route.avgDelayMinutes, 0);
  return totalDelay / chart.data.length;
}

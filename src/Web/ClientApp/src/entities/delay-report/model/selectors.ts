import type {
  DelayDashboardSnapshot,
  DelayedRouteRankingEntry,
  StopHeatmapDatum,
  WeekHourHeatmapCell
} from './types';

export function getWorstRoute(snapshot: DelayDashboardSnapshot): DelayedRouteRankingEntry {
  return [...snapshot.ranking.data].sort((left, right) => right.avgDelayMinutes - left.avgDelayMinutes)[0];
}

export function getHottestStop(snapshot: DelayDashboardSnapshot): StopHeatmapDatum {
  return [...snapshot.stopHeatmap.data].sort((left, right) => right.value - left.value)[0];
}

export function getPeakWeekCell(snapshot: DelayDashboardSnapshot): WeekHourHeatmapCell {
  return [...snapshot.weekHeatmap.values].sort((left, right) => right.value - left.value)[0];
}

export function getTopStops(snapshot: DelayDashboardSnapshot, count = 3) {
  return [...snapshot.stopHeatmap.data].sort((left, right) => right.value - left.value).slice(0, count);
}

export function getTotalObservations(snapshot: DelayDashboardSnapshot) {
  return snapshot.histogram.bins.reduce((totalCount, bin) => totalCount + bin.count, 0);
}

export function getAverageRankingDelay(snapshot: DelayDashboardSnapshot) {
  const totalDelay = snapshot.ranking.data.reduce((sum, route) => sum + route.avgDelayMinutes, 0);
  return totalDelay / snapshot.ranking.data.length;
}

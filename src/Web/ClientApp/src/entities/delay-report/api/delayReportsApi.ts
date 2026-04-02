import type {
  DashboardFilters,
  DelayDashboardCatalog,
  DelayHistogramChart,
  DelayLineChart,
  DelayedRoutesRankingChart,
  DelayedStopsRankingChart,
  StopHeatmapChart,
  WeekHourHeatmapChart
} from '../model/types';
import { fetchJson } from '../../../shared/lib/http';

const API_BASE_URL = '/api/reports/delays';

function createFilterRequestInit(filters: DashboardFilters, signal?: AbortSignal): RequestInit {
  return {
    body: JSON.stringify(filters),
    headers: {
      'Content-Type': 'application/json'
    },
    method: 'POST',
    signal
  };
}

export function getDelayDashboardCatalog(signal?: AbortSignal) {
  return fetchJson<DelayDashboardCatalog>(`${API_BASE_URL}/catalog`, { signal });
}

export function getStopHeatmapChart(filters: DashboardFilters, signal?: AbortSignal) {
  return fetchJson<StopHeatmapChart>(
    `${API_BASE_URL}/charts/stop-heatmap`,
    createFilterRequestInit(filters, signal)
  );
}

export function getWeekHeatmapChart(filters: DashboardFilters, signal?: AbortSignal) {
  return fetchJson<WeekHourHeatmapChart>(
    `${API_BASE_URL}/charts/week-heatmap`,
    createFilterRequestInit(filters, signal)
  );
}

export function getLineChart(filters: DashboardFilters, signal?: AbortSignal) {
  return fetchJson<DelayLineChart>(`${API_BASE_URL}/charts/line-chart`, createFilterRequestInit(filters, signal));
}

export function getHistogramChart(filters: DashboardFilters, signal?: AbortSignal) {
  return fetchJson<DelayHistogramChart>(
    `${API_BASE_URL}/charts/histogram`,
    createFilterRequestInit(filters, signal)
  );
}

export function getRoutesRankingChart(filters: DashboardFilters, signal?: AbortSignal) {
  return fetchJson<DelayedRoutesRankingChart>(
    `${API_BASE_URL}/charts/routes-ranking`,
    createFilterRequestInit(filters, signal)
  );
}

export function getStopsRankingChart(filters: DashboardFilters, signal?: AbortSignal) {
  return fetchJson<DelayedStopsRankingChart>(
    `${API_BASE_URL}/charts/stops-ranking`,
    createFilterRequestInit(filters, signal)
  );
}

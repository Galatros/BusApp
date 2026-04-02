import type {
  DashboardChartFilterPolicy,
  DashboardChartPolicies,
  DashboardFilters,
  DelayDashboardSnapshot,
  DelayDashboardSource,
  DelayHistogramChart,
  DelayLineChart,
  DelayedStopRankingEntry,
  DelayedStopsRankingChart,
  DelayedRouteRankingEntry,
  DelayedRoutesRankingChart,
  DelayObservation,
  DelayRoute,
  StopHeatmapChart,
  StopHeatmapDatum,
  WeekHourHeatmapCell,
  WeekHourHeatmapChart
} from './types';

const DEFAULT_CHART_POLICY: DashboardChartFilterPolicy = {
  routes: 'apply',
  dateRange: 'apply'
};

const MAX_RANKING_ROUTES = 5;
const MAX_LINE_CHART_ROUTES = 5;
const MAX_STOP_RANKING_STOPS = 5;

const HISTOGRAM_BINS = [
  { label: '< -2', min: Number.NEGATIVE_INFINITY, max: -2 },
  { label: '-2 do 0', min: -2, max: 0 },
  { label: '0 do 2', min: 0, max: 2 },
  { label: '2 do 4', min: 2, max: 4 },
  { label: '4 do 6', min: 4, max: 6 },
  { label: '6 do 8', min: 6, max: 8 },
  { label: '8 do 10', min: 8, max: 10 },
  { label: '> 10', min: 10, max: Number.POSITIVE_INFINITY }
];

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
  day: '—',
  hourRange: '—',
  value: 0
};

function roundToSingleDecimal(value: number) {
  return Math.round(value * 10) / 10;
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function median(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  const sortedValues = [...values].sort((left, right) => left - right);
  const middleIndex = Math.floor(sortedValues.length / 2);

  if (sortedValues.length % 2 === 0) {
    return (sortedValues[middleIndex - 1] + sortedValues[middleIndex]) / 2;
  }

  return sortedValues[middleIndex];
}

function groupBy<TValue>(values: TValue[], keySelector: (value: TValue) => string) {
  return values.reduce((groups, value) => {
    const key = keySelector(value);
    const currentGroup = groups.get(key);

    if (currentGroup) {
      currentGroup.push(value);
      return groups;
    }

    groups.set(key, [value]);
    return groups;
  }, new Map<string, TValue[]>());
}

function sortRoutesByCatalogOrder(routes: DelayRoute[], routeIds: string[]) {
  const routeIdSet = new Set(routeIds);
  return routes.filter((route) => routeIdSet.has(route.routeId));
}

export function normalizeDashboardFilters(source: DelayDashboardSource, filters?: Partial<DashboardFilters>): DashboardFilters {
  const allRouteIds = source.routes.map((route) => route.routeId);
  const selectedRouteIds = (filters?.selectedRouteIds ?? allRouteIds).filter((routeId) => allRouteIds.includes(routeId));

  const start = filters?.dateRange?.start ?? source.defaultDateRange.start;
  const end = filters?.dateRange?.end ?? source.defaultDateRange.end;
  const normalizedDateRange = start <= end ? { start, end } : { start: end, end: start };

  return {
    selectedRouteIds,
    dateRange: {
      start: normalizedDateRange.start < source.availableDateRange.start ? source.availableDateRange.start : normalizedDateRange.start,
      end: normalizedDateRange.end > source.availableDateRange.end ? source.availableDateRange.end : normalizedDateRange.end
    }
  };
}

function applyObservationFilters(
  source: DelayDashboardSource,
  observations: DelayObservation[],
  filters: DashboardFilters,
  policy?: DashboardChartFilterPolicy
) {
  const resolvedPolicy = policy ?? DEFAULT_CHART_POLICY;
  const activeRouteIds =
    resolvedPolicy.routes === 'ignore' ? source.routes.map((route) => route.routeId) : filters.selectedRouteIds;
  const activeDateRange = resolvedPolicy.dateRange === 'ignore' ? source.availableDateRange : filters.dateRange;
  const routeIdSet = new Set(activeRouteIds);

  return observations.filter(
    (observation) =>
      routeIdSet.has(observation.routeId) &&
      observation.date >= activeDateRange.start &&
      observation.date <= activeDateRange.end
  );
}

function getRouteIdsForPolicy(
  source: DelayDashboardSource,
  filters: DashboardFilters,
  policy?: DashboardChartFilterPolicy
) {
  const resolvedPolicy = policy ?? DEFAULT_CHART_POLICY;
  return resolvedPolicy.routes === 'ignore'
    ? source.routes.map((route) => route.routeId)
    : filters.selectedRouteIds;
}

function buildStopHeatmap(source: DelayDashboardSource, observations: DelayObservation[]): StopHeatmapChart {
  const observationsByStopId = groupBy(observations, (observation) => observation.stopId);

  return {
    chart: 'stop-heatmap',
    title: 'Heatmapa opóźnień na przystankach w Krakowie',
    metric: 'medianDelayMinutes',
    center: {
      lat: 50.0619,
      lon: 19.9368,
      zoom: 12
    },
    data: source.stops
      .map((stop) => {
        const stopObservations = observationsByStopId.get(stop.stopId) ?? [];
        if (stopObservations.length === 0) {
          return null;
        }

        return {
          stopId: stop.stopId,
          stopName: stop.stopName,
          lat: stop.lat,
          lon: stop.lon,
          value: roundToSingleDecimal(median(stopObservations.map((observation) => observation.delayMinutes))),
          sampleSize: stopObservations.length
        };
      })
      .filter((stop): stop is StopHeatmapDatum => stop !== null)
  };
}

function buildWeekHeatmap(source: DelayDashboardSource, observations: DelayObservation[]): WeekHourHeatmapChart {
  if (observations.length === 0) {
    return {
      chart: 'week-hour-heatmap',
      title: 'Opóźnienia według dnia tygodnia i pory dnia',
      days: ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Ndz'],
      hourRanges: source.timeSlots.map((slot) => slot.label),
      values: []
    };
  }

  const valuesByKey = groupBy(observations, (observation) => `${observation.dayShortLabel}-${observation.hourRange}`);
  const orderedDays = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Ndz'];

  return {
    chart: 'week-hour-heatmap',
    title: 'Opóźnienia według dnia tygodnia i pory dnia',
    days: orderedDays,
    hourRanges: source.timeSlots.map((slot) => slot.label),
    values: source.timeSlots.flatMap((slot) =>
      orderedDays.map((day) => {
        const cellValues = valuesByKey.get(`${day}-${slot.label}`) ?? [];

        return {
          day,
          hourRange: slot.label,
          value: roundToSingleDecimal(average(cellValues.map((observation) => observation.delayMinutes)))
        };
      })
    )
  };
}

function buildLineChart(
  source: DelayDashboardSource,
  observations: DelayObservation[],
  selectedRoutes: DelayRoute[],
  referenceDate: string
): DelayLineChart {
  const timeSlots = source.timeSlots;
  const limitedRoutes = selectedRoutes.slice(0, MAX_LINE_CHART_ROUTES);

  return {
    chart: 'line',
    title: 'Średnie opóźnienie wybranych linii w ciągu dnia',
    series: limitedRoutes
      .map((route) => {
        const routeObservations = observations.filter((observation) => observation.routeId === route.routeId);

        if (routeObservations.length === 0) {
          return null;
        }

        return {
          routeId: route.routeId,
          routeName: route.routeName,
          data: timeSlots.map((slot) => {
            const slotObservations = routeObservations.filter((observation) => observation.hourRange === slot.label);

            return {
              timestamp: `${referenceDate}T${String(slot.startHour).padStart(2, '0')}:00:00`,
              delayMinutes: roundToSingleDecimal(average(slotObservations.map((observation) => observation.delayMinutes)))
            };
          })
        };
      })
      .filter((series): series is DelayLineChart['series'][number] => series !== null)
  };
}

function buildHistogram(observations: DelayObservation[]): DelayHistogramChart {
  return {
    chart: 'histogram',
    title: 'Rozkład opóźnień dla wszystkich obserwacji',
    bins: HISTOGRAM_BINS.map((bin) => ({
      range: bin.label,
      count: observations.filter((observation) => observation.delayMinutes >= bin.min && observation.delayMinutes < bin.max).length
    }))
  };
}

function buildRanking(source: DelayDashboardSource, observations: DelayObservation[]): DelayedRoutesRankingChart {
  const observationsByRouteId = groupBy(observations, (observation) => observation.routeId);

  return {
    chart: 'ranking',
    title: 'Najbardziej opóźnione linie',
    data: source.routes
      .map((route) => {
        const routeObservations = observationsByRouteId.get(route.routeId) ?? [];
        if (routeObservations.length === 0) {
          return null;
        }

        const delayedTripsPercent =
          (routeObservations.filter((observation) => observation.delayMinutes > 2).length / routeObservations.length) * 100;

        return {
          routeId: route.routeId,
          routeName: route.routeName,
          avgDelayMinutes: roundToSingleDecimal(average(routeObservations.map((observation) => observation.delayMinutes))),
          delayedTripsPercent: roundToSingleDecimal(delayedTripsPercent),
          sampleSize: routeObservations.length
        };
      })
      .filter((route): route is DelayedRouteRankingEntry => route !== null)
      .sort((left, right) => right.avgDelayMinutes - left.avgDelayMinutes)
      .slice(0, MAX_RANKING_ROUTES)
  };
}

function buildStopRanking(source: DelayDashboardSource, observations: DelayObservation[]): DelayedStopsRankingChart {
  const observationsByStopId = groupBy(observations, (observation) => observation.stopId);

  return {
    chart: 'stop-ranking',
    title: source.stopRankingSeed.title,
    data: source.stopRankingSeed.data
      .map((stopSeed) => {
        const stopObservations = observationsByStopId.get(stopSeed.stopId) ?? [];
        if (stopObservations.length === 0) {
          return null;
        }

        const delayedTripsPercent =
          (stopObservations.filter((observation) => observation.delayMinutes > 2).length / stopObservations.length) * 100;

        return {
          stopId: stopSeed.stopId,
          stopName: stopSeed.stopName,
          district: stopSeed.district,
          interchangeType: stopSeed.interchangeType,
          avgDelayMinutes: roundToSingleDecimal(average(stopObservations.map((observation) => observation.delayMinutes))),
          delayedTripsPercent: roundToSingleDecimal(delayedTripsPercent),
          sampleSize: stopObservations.length,
          referenceDelayMinutes: stopSeed.referenceDelayMinutes
        };
      })
      .filter(
        (
          stop
        ): stop is DelayedStopRankingEntry & {
          referenceDelayMinutes: number;
        } => stop !== null
      )
      .sort((left, right) => {
        if (right.avgDelayMinutes !== left.avgDelayMinutes) {
          return right.avgDelayMinutes - left.avgDelayMinutes;
        }

        return right.referenceDelayMinutes - left.referenceDelayMinutes;
      })
      .slice(0, MAX_STOP_RANKING_STOPS)
      .map(({ referenceDelayMinutes: _referenceDelayMinutes, ...stop }) => stop)
  };
}

export function buildDelayDashboardSnapshot(
  source: DelayDashboardSource,
  filters: DashboardFilters,
  chartPolicies: DashboardChartPolicies
): DelayDashboardSnapshot {
  const normalizedFilters = normalizeDashboardFilters(source, filters);
  const selectedRoutes = sortRoutesByCatalogOrder(source.routes, normalizedFilters.selectedRouteIds);

  const stopHeatmapObservations = applyObservationFilters(source, source.observations, normalizedFilters, chartPolicies.stopHeatmap);
  const weekHeatmapObservations = applyObservationFilters(source, source.observations, normalizedFilters, chartPolicies.weekHeatmap);
  const lineChartObservations = applyObservationFilters(source, source.observations, normalizedFilters, chartPolicies.lineChart);
  const histogramObservations = applyObservationFilters(source, source.observations, normalizedFilters, chartPolicies.histogram);
  const rankingObservations = applyObservationFilters(source, source.observations, normalizedFilters, chartPolicies.ranking);
  const stopRankingObservations = applyObservationFilters(
    source,
    source.observations,
    normalizedFilters,
    chartPolicies.stopRanking
  );
  const lineChartRoutes = sortRoutesByCatalogOrder(
    source.routes,
    getRouteIdsForPolicy(source, normalizedFilters, chartPolicies.lineChart)
  );

  return {
    city: source.city,
    scopeLabel: source.scopeLabel,
    reportDateLabel:
      normalizedFilters.dateRange.start === normalizedFilters.dateRange.end
        ? normalizedFilters.dateRange.start
        : `${normalizedFilters.dateRange.start} – ${normalizedFilters.dateRange.end}`,
    availableDateRange: source.availableDateRange,
    appliedFilters: normalizedFilters,
    selectedRoutes,
    stopHeatmap: buildStopHeatmap(source, stopHeatmapObservations),
    weekHeatmap: buildWeekHeatmap(source, weekHeatmapObservations),
    lineChart: buildLineChart(source, lineChartObservations, lineChartRoutes, normalizedFilters.dateRange.end),
    histogram: buildHistogram(histogramObservations),
    ranking: buildRanking(source, rankingObservations),
    stopRanking: buildStopRanking(source, stopRankingObservations)
  };
}

export function getWorstRoute(snapshot: DelayDashboardSnapshot): DelayedRouteRankingEntry {
  return [...snapshot.ranking.data].sort((left, right) => right.avgDelayMinutes - left.avgDelayMinutes)[0] ?? EMPTY_ROUTE;
}

export function getHottestStop(snapshot: DelayDashboardSnapshot): StopHeatmapDatum {
  return [...snapshot.stopHeatmap.data].sort((left, right) => right.value - left.value)[0] ?? EMPTY_STOP;
}

export function getPeakWeekCell(snapshot: DelayDashboardSnapshot): WeekHourHeatmapCell {
  return [...snapshot.weekHeatmap.values].sort((left, right) => right.value - left.value)[0] ?? EMPTY_WEEK_CELL;
}

export function getTopStops(snapshot: DelayDashboardSnapshot, count = 3) {
  return [...snapshot.stopHeatmap.data].sort((left, right) => right.value - left.value).slice(0, count);
}

export function getTotalObservations(snapshot: DelayDashboardSnapshot) {
  return snapshot.histogram.bins.reduce((totalCount, bin) => totalCount + bin.count, 0);
}

export function getAverageRankingDelay(snapshot: DelayDashboardSnapshot) {
  if (snapshot.ranking.data.length === 0) {
    return 0;
  }

  const totalDelay = snapshot.ranking.data.reduce((sum, route) => sum + route.avgDelayMinutes, 0);
  return totalDelay / snapshot.ranking.data.length;
}

export type DateRange = {
  start: string;
  end: string;
};

export type DelayRoute = {
  routeId: string;
  routeName: string;
  shortName: string;
  badgeLabel: string;
  color: string;
  mode: 'tram' | 'bus';
  serviceType: 'regular' | 'night' | 'agglomeration';
};

export type DelayRouteGroup = {
  groupId: string;
  label: string;
  description: string;
  routes: DelayRoute[];
};

export type DelayStop = {
  stopId: string;
  stopName: string;
  lat: number;
  lon: number;
  hotspotWeight: number;
  servedRouteIds: string[];
};

export type DelayTimeSlot = {
  label: string;
  startHour: number;
  trafficLoad: number;
};

export type DelayDateProfile = {
  date: string;
  dayLabel: string;
  dayShortLabel: string;
  networkPressure: number;
  note: string;
};

export type RouteDelayProfile = {
  routeId: string;
  baseDelayMinutes: number;
  slotSensitivity: number;
  stopSensitivity: number;
  daySensitivity: number;
  weekendModifier: number;
  volatility: number;
  slotBoosts: Record<string, number>;
  stopBoosts: Record<string, number>;
};

export type DelayDashboardSeed = {
  city: string;
  scopeLabel: string;
  availableDateRange: DateRange;
  defaultDateRange: DateRange;
  routeGroups: DelayRouteGroup[];
  stops: DelayStop[];
  timeSlots: DelayTimeSlot[];
  dateProfiles: DelayDateProfile[];
  routeProfiles: RouteDelayProfile[];
};

export type DelayedStopRankingSeedEntry = {
  stopId: string;
  stopName: string;
  district: string;
  interchangeType: string;
  referenceDelayMinutes: number;
  referenceDelayedTripsPercent: number;
  referenceSampleSize: number;
};

export type DelayedStopsRankingSeed = {
  chart: 'stop-ranking';
  title: string;
  data: DelayedStopRankingSeedEntry[];
};

export type DelayObservation = {
  routeId: string;
  stopId: string;
  date: string;
  timestamp: string;
  dayLabel: string;
  dayShortLabel: string;
  hourRange: string;
  delayMinutes: number;
};

export type DelayDashboardSource = DelayDashboardSeed & {
  routes: DelayRoute[];
  observations: DelayObservation[];
  stopRankingSeed: DelayedStopsRankingSeed;
};

export type DashboardFilters = {
  selectedRouteIds: string[];
  dateRange: DateRange;
};

export type FilterApplicability = 'apply' | 'ignore';

export type DashboardChartFilterPolicy = {
  routes: FilterApplicability;
  dateRange: FilterApplicability;
};

export type DashboardChartPolicies = {
  stopHeatmap: DashboardChartFilterPolicy;
  weekHeatmap: DashboardChartFilterPolicy;
  lineChart: DashboardChartFilterPolicy;
  histogram: DashboardChartFilterPolicy;
  ranking: DashboardChartFilterPolicy;
  stopRanking: DashboardChartFilterPolicy;
};

export type StopHeatmapDatum = {
  stopId: string;
  stopName: string;
  lat: number;
  lon: number;
  value: number;
  sampleSize: number;
};

export type StopHeatmapChart = {
  chart: 'stop-heatmap';
  title: string;
  metric: string;
  center: {
    lat: number;
    lon: number;
    zoom: number;
  };
  data: StopHeatmapDatum[];
};

export type WeekHourHeatmapCell = {
  day: string;
  hourRange: string;
  value: number;
};

export type WeekHourHeatmapChart = {
  chart: 'week-hour-heatmap';
  title: string;
  days: string[];
  hourRanges: string[];
  values: WeekHourHeatmapCell[];
};

export type DelayLinePoint = {
  timestamp: string;
  delayMinutes: number;
};

export type DelayLineSeries = {
  routeId: string;
  routeName: string;
  data: DelayLinePoint[];
};

export type DelayLineChart = {
  chart: 'line';
  title: string;
  series: DelayLineSeries[];
};

export type HistogramBin = {
  range: string;
  count: number;
};

export type DelayHistogramChart = {
  chart: 'histogram';
  title: string;
  bins: HistogramBin[];
};

export type DelayedRouteRankingEntry = {
  routeId: string;
  routeName: string;
  avgDelayMinutes: number;
  delayedTripsPercent: number;
  sampleSize: number;
};

export type DelayedRoutesRankingChart = {
  chart: 'ranking';
  title: string;
  data: DelayedRouteRankingEntry[];
};

export type DelayedStopRankingEntry = {
  stopId: string;
  stopName: string;
  district: string;
  interchangeType: string;
  avgDelayMinutes: number;
  delayedTripsPercent: number;
  sampleSize: number;
};

export type DelayedStopsRankingChart = {
  chart: 'stop-ranking';
  title: string;
  data: DelayedStopRankingEntry[];
};

export type DelayDashboardSnapshot = {
  city: string;
  scopeLabel: string;
  reportDateLabel: string;
  availableDateRange: DateRange;
  appliedFilters: DashboardFilters;
  selectedRoutes: DelayRoute[];
  stopHeatmap: StopHeatmapChart;
  weekHeatmap: WeekHourHeatmapChart;
  lineChart: DelayLineChart;
  histogram: DelayHistogramChart;
  ranking: DelayedRoutesRankingChart;
  stopRanking: DelayedStopsRankingChart;
};

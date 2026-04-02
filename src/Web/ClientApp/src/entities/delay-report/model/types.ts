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

export type DelayDashboardCatalog = {
  city: string;
  scopeLabel: string;
  availableDateRange: DateRange;
  defaultDateRange: DateRange;
  routeGroups: DelayRouteGroup[];
};

export type DashboardFilters = {
  selectedRouteIds: string[];
  dateRange: DateRange;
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

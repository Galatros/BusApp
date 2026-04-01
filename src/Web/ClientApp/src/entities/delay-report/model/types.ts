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

export type DelayDashboardSnapshot = {
  city: string;
  scopeLabel: string;
  reportDateLabel: string;
  stopHeatmap: StopHeatmapChart;
  weekHeatmap: WeekHourHeatmapChart;
  lineChart: DelayLineChart;
  histogram: DelayHistogramChart;
  ranking: DelayedRoutesRankingChart;
};

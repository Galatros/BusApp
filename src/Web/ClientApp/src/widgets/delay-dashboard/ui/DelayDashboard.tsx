import type { ReactNode } from 'react';
import { Clock3, Database, MapPinned, Route } from 'lucide-react';

import { useThemeMode } from '../../../features/theme/model/ThemeContext';
import {
  getAverageRankingDelay,
  getHottestStop,
  getPeakWeekCell,
  getTopStops,
  getTotalObservations,
  getWorstRoute
} from '../../../entities/delay-report/model/summary';
import type {
  DashboardFilters,
  DelayDashboardCatalog,
  DelayHistogramChart as DelayHistogramChartType,
  DelayLineChart as DelayLineChartType,
  DelayedRoutesRankingChart,
  DelayedStopsRankingChart,
  StopHeatmapChart,
  WeekHourHeatmapChart
} from '../../../entities/delay-report/model/types';
import { DelayHistogramChart } from '../../../entities/delay-report/ui/DelayHistogramChart';
import { DelayLineChart } from '../../../entities/delay-report/ui/DelayLineChart';
import { DelayedRoutesRanking } from '../../../entities/delay-report/ui/DelayedRoutesRanking';
import { DelayedStopsRanking } from '../../../entities/delay-report/ui/DelayedStopsRanking';
import { MapHeatmapChart } from '../../../entities/delay-report/ui/MapHeatmapChart';
import { WeekHeatmapChart } from '../../../entities/delay-report/ui/WeekHeatmapChart';
import { formatCompactNumber, formatDateRangeShort, formatDashboardDate, formatDelayMinutes } from '../../../shared/lib/format';
import type { AsyncQueryResult } from '../../../shared/lib/useAsyncQuery';
import { MetricCard } from '../../../shared/ui/MetricCard/MetricCard';
import { SurfaceCard } from '../../../shared/ui/SurfaceCard/SurfaceCard';
import styles from './DelayDashboard.module.css';

type DelayDashboardChartQueries = {
  histogram: AsyncQueryResult<DelayHistogramChartType>;
  lineChart: AsyncQueryResult<DelayLineChartType>;
  routesRanking: AsyncQueryResult<DelayedRoutesRankingChart>;
  stopHeatmap: AsyncQueryResult<StopHeatmapChart>;
  stopsRanking: AsyncQueryResult<DelayedStopsRankingChart>;
  weekHeatmap: AsyncQueryResult<WeekHourHeatmapChart>;
};

type DelayDashboardProps = {
  catalog: DelayDashboardCatalog;
  charts: DelayDashboardChartQueries;
  filters: DashboardFilters;
  isRefreshing: boolean;
};

type ChartCopy = {
  loadingDescription: string;
  loadingTitle: string;
  errorTitle: string;
};

function renderChartBody<T>(
  query: AsyncQueryResult<T>,
  copy: ChartCopy,
  renderContent: (data: T) => ReactNode
) {
  if (query.data) {
    return renderContent(query.data);
  }

  if (query.isLoading) {
    return (
      <div className={styles.chartState}>
        <strong>{copy.loadingTitle}</strong>
        <p>{copy.loadingDescription}</p>
      </div>
    );
  }

  return (
    <div className={styles.chartStateError}>
      <strong>{copy.errorTitle}</strong>
      <p>{query.error ?? 'Sprobuj ponownie za chwile.'}</p>
    </div>
  );
}

export function DelayDashboard({ catalog, charts, filters, isRefreshing }: DelayDashboardProps) {
  const { themeMode } = useThemeMode();
  const worstRoute = getWorstRoute(charts.routesRanking.data);
  const hottestStop = getHottestStop(charts.stopHeatmap.data);
  const peakWeekCell = getPeakWeekCell(charts.weekHeatmap.data);
  const totalObservations = getTotalObservations(charts.histogram.data);
  const averageDelay = getAverageRankingDelay(charts.routesRanking.data);
  const topStops = getTopStops(charts.stopHeatmap.data);
  const totalRouteCount = catalog.routeGroups.reduce((count, group) => count + group.routes.length, 0);
  const reportTimestamp =
    charts.lineChart.data?.series[0]?.data[0]?.timestamp ?? `${filters.dateRange.end}T08:00:00`;
  const selectedRoutesLabel =
    filters.selectedRouteIds.length === 0
      ? 'Brak wybranych linii'
      : filters.selectedRouteIds.length === totalRouteCount
        ? 'Wszystkie linie'
        : filters.selectedRouteIds.length === 1
          ? '1 linia w fokusie'
          : `${filters.selectedRouteIds.length} linii w fokusie`;

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.kicker}>Krakow Transit Pulse</span>
          <h1>Dashboard opoznien komunikacji miejskiej w Krakowie</h1>
          <p>
            Widok raportu pobiera osobne read modele dla mapy, rankingu, histogramu i wykresow trendu.
            Backend zwraca je niezaleznie, a frontend odswieza wszystkie wykresy rownolegle.
          </p>

          <div className={styles.metaRow}>
            <span className={styles.metaPill}>{catalog.scopeLabel}</span>
            <span className={styles.metaText}>{formatDashboardDate(reportTimestamp)}</span>
            <span className={styles.metaText}>{selectedRoutesLabel}</span>
            <span className={styles.metaText}>
              {formatDateRangeShort(filters.dateRange.start, filters.dateRange.end)}
            </span>
            {isRefreshing ? <span className={styles.metaText}>Aktualizowanie wykresow</span> : null}
          </div>
        </div>
      </section>

      <section className={styles.metrics}>
        <MetricCard
          detail={`${worstRoute.delayedTripsPercent.toFixed(1)}% kursow z opoznieniem`}
          icon={<Route size={22} />}
          title="Najbardziej opozniona linia"
          tone="primary"
          value={`${worstRoute.routeName} - ${formatDelayMinutes(worstRoute.avgDelayMinutes)}`}
        />
        <MetricCard
          detail={`${formatCompactNumber(hottestStop.sampleSize)} obserwacji na przystanku`}
          icon={<MapPinned size={22} />}
          title="Najgoretszy przystanek"
          tone="secondary"
          value={`${hottestStop.stopName} - ${formatDelayMinutes(hottestStop.value)}`}
        />
        <MetricCard
          detail={`${peakWeekCell.day}, slot ${peakWeekCell.hourRange}`}
          icon={<Clock3 size={22} />}
          title="Szczyt opoznien"
          tone="accent"
          value={formatDelayMinutes(peakWeekCell.value)}
        />
        <MetricCard
          detail={`Srednia z rankingu: ${formatDelayMinutes(averageDelay)}`}
          icon={<Database size={22} />}
          title="Wszystkie probki"
          tone="neutral"
          value={formatCompactNumber(totalObservations)}
        />
      </section>

      <section className={styles.dashboardGrid}>
        <SurfaceCard
          bodyClassName={styles.mapBody}
          className={styles.mapCard}
          eyebrow="Mapa ciepla"
          subtitle="Mapa wykorzystuje osobny read model dla przystankow. Po zmianie filtrow odswieza sie niezaleznie od pozostalych kart."
          title="Przestrzenna mapa opoznien dla przystankow Krakowa"
        >
          {renderChartBody(
            charts.stopHeatmap,
            {
              errorTitle: 'Nie udalo sie zaladowac mapy',
              loadingDescription: 'Backend przygotowuje agregat przestrzenny dla przystankow.',
              loadingTitle: 'Ladowanie mapy ciepla'
            },
            (dataset) => <MapHeatmapChart dataset={dataset} themeMode={themeMode} topStops={topStops} />
          )}
        </SurfaceCard>

        <SurfaceCard
          className={styles.rankingCard}
          eyebrow="Ranking"
          subtitle="Lista linii laduje sie z osobnego endpointu rankingowego."
          title="Najbardziej opoznione linie"
        >
          {renderChartBody(
            charts.routesRanking,
            {
              errorTitle: 'Nie udalo sie zaladowac rankingu linii',
              loadingDescription: 'Trwa pobieranie zagregowanych opoznien dla linii.',
              loadingTitle: 'Ladowanie rankingu linii'
            },
            (dataset) => <DelayedRoutesRanking dataset={dataset} />
          )}
        </SurfaceCard>

        <SurfaceCard
          className={styles.lineCard}
          eyebrow="Porownanie linii"
          subtitle="Wykres trendu pobiera tylko serie potrzebne do porownania wybranych linii."
          title="Trend opoznien dla wybranych linii"
        >
          {renderChartBody(
            charts.lineChart,
            {
              errorTitle: 'Nie udalo sie zaladowac trendu linii',
              loadingDescription: 'Trwa pobieranie szeregow czasowych dla wybranych tras.',
              loadingTitle: 'Ladowanie trendu linii'
            },
            (dataset) => <DelayLineChart dataset={dataset} />
          )}
        </SurfaceCard>

        <SurfaceCard
          className={styles.histogramCard}
          eyebrow="Rozklad"
          subtitle="Histogram jest liczony oddzielnie i moze byc niezaleznie cacheowany w backendzie."
          title="Histogram opoznien"
        >
          {renderChartBody(
            charts.histogram,
            {
              errorTitle: 'Nie udalo sie zaladowac histogramu',
              loadingDescription: 'Backend przygotowuje rozklad opoznien dla aktywnych filtrow.',
              loadingTitle: 'Ladowanie histogramu'
            },
            (dataset) => <DelayHistogramChart dataset={dataset} />
          )}
        </SurfaceCard>

        <SurfaceCard
          className={styles.matrixCard}
          eyebrow="Macierzowa heatmapa"
          subtitle="Macierz dzien tygodnia kontra pora dnia korzysta z wlasnego agregatu czasowego."
          title="Dzien tygodnia kontra pora dnia"
        >
          {renderChartBody(
            charts.weekHeatmap,
            {
              errorTitle: 'Nie udalo sie zaladowac heatmapy tygodniowej',
              loadingDescription: 'Trwa pobieranie agregatu dzien x slot czasowy.',
              loadingTitle: 'Ladowanie heatmapy tygodniowej'
            },
            (dataset) => <WeekHeatmapChart dataset={dataset} />
          )}
        </SurfaceCard>

        <SurfaceCard
          className={styles.stopRankingCard}
          eyebrow="Przystanki"
          subtitle="Ranking przystankow ma osobny endpoint, z metadata dzielnicy i typu wezla."
          title="Najbardziej opoznione przystanki"
        >
          {renderChartBody(
            charts.stopsRanking,
            {
              errorTitle: 'Nie udalo sie zaladowac rankingu przystankow',
              loadingDescription: 'Trwa pobieranie zestawienia najbardziej opoznionych wezlow.',
              loadingTitle: 'Ladowanie rankingu przystankow'
            },
            (dataset) => <DelayedStopsRanking dataset={dataset} />
          )}
        </SurfaceCard>
      </section>
    </div>
  );
}

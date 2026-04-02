import { Clock3, Database, MapPinned, Route } from 'lucide-react';

import { useThemeMode } from '../../../features/theme/model/ThemeContext';
import {
  getAverageRankingDelay,
  getHottestStop,
  getPeakWeekCell,
  getTopStops,
  getTotalObservations,
  getWorstRoute
} from '../../../entities/delay-report/model/selectors';
import type { DelayDashboardSnapshot } from '../../../entities/delay-report/model/types';
import { DelayHistogramChart } from '../../../entities/delay-report/ui/DelayHistogramChart';
import { DelayLineChart } from '../../../entities/delay-report/ui/DelayLineChart';
import { DelayedRoutesRanking } from '../../../entities/delay-report/ui/DelayedRoutesRanking';
import { DelayedStopsRanking } from '../../../entities/delay-report/ui/DelayedStopsRanking';
import { MapHeatmapChart } from '../../../entities/delay-report/ui/MapHeatmapChart';
import { WeekHeatmapChart } from '../../../entities/delay-report/ui/WeekHeatmapChart';
import { formatCompactNumber, formatDateRangeShort, formatDashboardDate, formatDelayMinutes } from '../../../shared/lib/format';
import { MetricCard } from '../../../shared/ui/MetricCard/MetricCard';
import { SurfaceCard } from '../../../shared/ui/SurfaceCard/SurfaceCard';
import styles from './DelayDashboard.module.css';

type DelayDashboardProps = {
  snapshot: DelayDashboardSnapshot;
};

export function DelayDashboard({ snapshot }: DelayDashboardProps) {
  const { themeMode } = useThemeMode();
  const worstRoute = getWorstRoute(snapshot);
  const hottestStop = getHottestStop(snapshot);
  const peakWeekCell = getPeakWeekCell(snapshot);
  const totalObservations = getTotalObservations(snapshot);
  const averageDelay = getAverageRankingDelay(snapshot);
  const topStops = getTopStops(snapshot);
  const reportTimestamp =
    snapshot.lineChart.series[0]?.data[0]?.timestamp ?? `${snapshot.appliedFilters.dateRange.end}T08:00:00`;
  const selectedRoutesLabel =
    snapshot.selectedRoutes.length === 0
      ? 'Brak wybranych linii'
      : snapshot.selectedRoutes.length === 1
        ? '1 linia w fokusie'
        : `${snapshot.selectedRoutes.length} linii w fokusie`;

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.kicker}>Krakow Transit Pulse</span>
          <h1>Dashboard opoznien komunikacji miejskiej w Krakowie</h1>
          <p>
            Statyczny proof of concept pod frontend-only, zbudowany na lokalnych plikach JSON i gotowy
            do rozwiniecia o widoki dzienne, tygodniowe, miesieczne i roczne. Gorny sticky bar steruje
            filtrami oraz zakresem czasu bez przechodzenia miedzy stronami.
          </p>

          <div className={styles.metaRow}>
            <span className={styles.metaPill}>{snapshot.scopeLabel}</span>
            <span className={styles.metaText}>{formatDashboardDate(reportTimestamp)}</span>
            <span className={styles.metaText}>{selectedRoutesLabel}</span>
            <span className={styles.metaText}>
              {formatDateRangeShort(snapshot.appliedFilters.dateRange.start, snapshot.appliedFilters.dateRange.end)}
            </span>
            <span className={styles.metaText}>Tryb bez backendu</span>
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
          subtitle="Glowne pluco dashboardu. Heatmapa przystankow jest osadzona bez backendu i moze byc pozniej karmiona danymi z API bez zmiany warstwy UI."
          title="Przestrzenna mapa opoznien dla przystankow Krakowa"
        >
          <MapHeatmapChart dataset={snapshot.stopHeatmap} themeMode={themeMode} topStops={topStops} />
        </SurfaceCard>

        <SurfaceCard
          className={styles.rankingCard}
          eyebrow="Ranking"
          subtitle="Lista linii, ktore najszybciej przyciagaja uwage dyspozytora."
          title="Najbardziej opoznione linie"
        >
          <DelayedRoutesRanking dataset={snapshot.ranking} />
        </SurfaceCard>

        <SurfaceCard
          className={styles.lineCard}
          eyebrow="Porownanie linii"
          subtitle="Wykres pokazuje tylko te linie, ktore sa aktywne w filtrze po lewej stronie gornego paska."
          title="Trend opoznien dla wybranych linii"
        >
          <DelayLineChart dataset={snapshot.lineChart} />
        </SurfaceCard>

        <SurfaceCard
          className={styles.histogramCard}
          eyebrow="Rozklad"
          subtitle="Histogram porzadkuje cala populacje obserwacji i od razu pokazuje, gdzie zaczyna sie najbardziej bolesny ogon opoznien."
          title="Histogram opoznien"
        >
          <DelayHistogramChart dataset={snapshot.histogram} />
        </SurfaceCard>

        <SurfaceCard
          className={styles.matrixCard}
          eyebrow="Macierzowa heatmapa"
          subtitle="Osi Y odpowiadaja sloty o szerokosci 2 godzin, a os X obejmuje caly tydzien. Sekcja domyka narracje dashboardu po mapie, rankingu i trendach."
          title="Dzien tygodnia kontra pora dnia"
        >
          <WeekHeatmapChart dataset={snapshot.weekHeatmap} />
        </SurfaceCard>

        <SurfaceCard
          className={styles.stopRankingCard}
          eyebrow="Przystanki"
          subtitle="Ranking najbardziej opoznionych wezlow i przystankow po przejsciu przez aktywne filtry."
          title="Najbardziej opoznione przystanki"
        >
          <DelayedStopsRanking dataset={snapshot.stopRanking} />
        </SurfaceCard>
      </section>
    </div>
  );
}

import { Clock3, Database, MapPinned, Route } from 'lucide-react';

import { ThemeModeToggle } from '../../../features/theme/ui/ThemeModeToggle';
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
import { MapHeatmapChart } from '../../../entities/delay-report/ui/MapHeatmapChart';
import { WeekHeatmapChart } from '../../../entities/delay-report/ui/WeekHeatmapChart';
import { formatCompactNumber, formatDashboardDate, formatDelayMinutes } from '../../../shared/lib/format';
import { MetricCard } from '../../../shared/ui/MetricCard/MetricCard';
import { SurfaceCard } from '../../../shared/ui/SurfaceCard/SurfaceCard';
import styles from './DelayDashboard.module.css';

type DelayDashboardProps = {
  snapshot: DelayDashboardSnapshot;
};

const TIME_SCOPE_ITEMS = [
  { label: 'Dzien', active: true },
  { label: 'Tydzien', active: false },
  { label: 'Miesiac', active: false },
  { label: 'Rok', active: false }
];

export function DelayDashboard({ snapshot }: DelayDashboardProps) {
  const { themeMode } = useThemeMode();
  const worstRoute = getWorstRoute(snapshot);
  const hottestStop = getHottestStop(snapshot);
  const peakWeekCell = getPeakWeekCell(snapshot);
  const totalObservations = getTotalObservations(snapshot);
  const averageDelay = getAverageRankingDelay(snapshot);
  const topStops = getTopStops(snapshot);
  const reportTimestamp = snapshot.lineChart.series[0]?.data[0]?.timestamp ?? '2026-03-31T06:00:00';

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.kicker}>Krakow Transit Pulse</span>
          <h1>Dashboard opoznien komunikacji miejskiej w Krakowie</h1>
          <p>
            Statyczny proof of concept pod frontend-only, zbudowany na lokalnych plikach JSON i gotowy
            do rozwiniecia o widoki dzienne, tygodniowe, miesieczne i roczne.
          </p>

          <div className={styles.metaRow}>
            <span className={styles.metaPill}>{snapshot.scopeLabel}</span>
            <span className={styles.metaText}>{formatDashboardDate(reportTimestamp)}</span>
            <span className={styles.metaText}>Tryb bez backendu</span>
          </div>

          <div className={styles.scopeRail}>
            {TIME_SCOPE_ITEMS.map((item) => (
              <button
                aria-disabled={!item.active}
                className={item.active ? styles.scopeActive : styles.scopeInactive}
                key={item.label}
                type="button"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.heroActions}>
          <ThemeModeToggle />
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
          subtitle="Glowne plucno dashboardu. Heatmapa przystankow jest osadzona bez backendu i moze byc pozniej karmiona danymi z API bez zmiany warstwy UI."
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
          className={styles.matrixCard}
          eyebrow="Macierzowa heatmapa"
          subtitle="Osi Y odpowiadaja sloty o szerokosci 2 godzin, a os X obejmuje caly tydzien. Ten wykres dobrze pokazuje wzorce, zanim dodamy filtry."
          title="Dzien tygodnia kontra pora dnia"
        >
          <WeekHeatmapChart dataset={snapshot.weekHeatmap} />
        </SurfaceCard>

        <SurfaceCard
          className={styles.lineCard}
          eyebrow="Porownanie linii"
          subtitle="Trzy linie z podobna charakterystyka opoznien w ciagu dnia. Docelowo tu latwo podepniemy filtry i wybor tras."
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
      </section>
    </div>
  );
}

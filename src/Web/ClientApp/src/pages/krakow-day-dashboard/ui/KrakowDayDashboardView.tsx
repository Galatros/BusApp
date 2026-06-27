import { buildDelayDashboardSnapshot } from '../../../entities/delay-report/model/selectors';
import type { DelayDashboardSource } from '../../../entities/delay-report/model/types';
import { DelayFiltersSidebar } from '../../../features/delay-filters/ui/DelayFiltersSidebar';
import { useDelayDashboardFilters } from '../../../features/delay-filters/model/useDelayDashboardFilters';
import { DateScopeTabs } from '../../../features/delay-filters/ui/DateScopeTabs';
import { UserProfileCard } from '../../../features/current-user/ui/UserProfileCard';
import { ThemeModeToggle } from '../../../features/theme/ui/ThemeModeToggle';
import { DelayDashboard } from '../../../widgets/delay-dashboard/ui/DelayDashboard';
import { delayDashboardChartPolicies } from '../../../widgets/delay-dashboard/model/chartPolicies';
import styles from './KrakowDayDashboardPage.module.css';

type KrakowDayDashboardViewProps = {
  source: DelayDashboardSource;
};

export function KrakowDayDashboardView({ source }: KrakowDayDashboardViewProps) {
  const {
    filters,
    activeDateScopePreset,
    isPanelExpanded,
    togglePanel,
    setStartDate,
    setEndDate,
    applyDateScopePreset,
    toggleRoute,
    selectAllRoutes,
    clearRouteSelection,
    resetFilters
  } = useDelayDashboardFilters(source);

  const snapshot = buildDelayDashboardSnapshot(source, filters, delayDashboardChartPolicies);

  return (
    <main className={styles.page}>
      <div className={styles.topBar}>
        <DelayFiltersSidebar
          filters={filters}
          isExpanded={isPanelExpanded}
          onClearRouteSelection={clearRouteSelection}
          onEndDateChange={setEndDate}
          onResetFilters={resetFilters}
          onSelectAllRoutes={selectAllRoutes}
          onStartDateChange={setStartDate}
          onTogglePanel={togglePanel}
          onToggleRoute={toggleRoute}
          source={source}
        />

        <div className={styles.topBarScopes}>
          <DateScopeTabs activePreset={activeDateScopePreset} onSelectPreset={applyDateScopePreset} />
        </div>

        <div className={styles.topBarActions}>
          <UserProfileCard />
          <ThemeModeToggle />
        </div>
      </div>

      <section className={styles.content}>
        <DelayDashboard snapshot={snapshot} />
      </section>
    </main>
  );
}

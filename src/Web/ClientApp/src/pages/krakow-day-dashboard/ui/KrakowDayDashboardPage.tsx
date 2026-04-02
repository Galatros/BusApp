import { DelayFiltersSidebar } from '../../../features/delay-filters/ui/DelayFiltersSidebar';
import { useDelayDashboardFilters } from '../../../features/delay-filters/model/useDelayDashboardFilters';
import { DateScopeTabs } from '../../../features/delay-filters/ui/DateScopeTabs';
import { UserProfileCard } from '../../../features/current-user/ui/UserProfileCard';
import { ThemeModeToggle } from '../../../features/theme/ui/ThemeModeToggle';
import { useDelayDashboardCatalog } from '../../../entities/delay-report/api/useDelayDashboardCatalog';
import { DelayDashboard } from '../../../widgets/delay-dashboard/ui/DelayDashboard';
import { useKrakowDayDashboardData } from '../model/useKrakowDayDashboardData';
import styles from './KrakowDayDashboardPage.module.css';

export function KrakowDayDashboardPage() {
  const catalogQuery = useDelayDashboardCatalog();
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
  } = useDelayDashboardFilters(catalogQuery.data);
  const { charts, isRefreshing } = useKrakowDayDashboardData(filters);

  if (catalogQuery.isLoading && !catalogQuery.data) {
    return (
      <main className={styles.pageState}>
        <div className={styles.stateCard}>
          <strong>Ladowanie dashboardu</strong>
          <p>Trwa pobieranie katalogu filtrow i konfiguracji raportu.</p>
        </div>
      </main>
    );
  }

  if (catalogQuery.error && !catalogQuery.data) {
    return (
      <main className={styles.pageState}>
        <div className={styles.stateCard}>
          <strong>Nie udalo sie zaladowac dashboardu</strong>
          <p>{catalogQuery.error}</p>
        </div>
      </main>
    );
  }

  if (!catalogQuery.data || !filters) {
    return null;
  }

  return (
    <main className={styles.page}>
      <div className={styles.topBar}>
        <DelayFiltersSidebar
          catalog={catalogQuery.data}
          filters={filters}
          isExpanded={isPanelExpanded}
          onClearRouteSelection={clearRouteSelection}
          onEndDateChange={setEndDate}
          onResetFilters={resetFilters}
          onSelectAllRoutes={selectAllRoutes}
          onStartDateChange={setStartDate}
          onTogglePanel={togglePanel}
          onToggleRoute={toggleRoute}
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
        <DelayDashboard
          catalog={catalogQuery.data}
          charts={charts}
          filters={filters}
          isRefreshing={isRefreshing}
        />
      </section>
    </main>
  );
}

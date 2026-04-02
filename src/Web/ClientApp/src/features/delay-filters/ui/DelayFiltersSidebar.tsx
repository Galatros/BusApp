import type { CSSProperties } from 'react';
import { CalendarRange, ChevronDown, Filter, Layers3, RotateCcw, X } from 'lucide-react';

import type { DashboardFilters, DelayDashboardSource } from '../../../entities/delay-report/model/types';
import { cx } from '../../../shared/lib/cx';
import { formatDateRangeShort } from '../../../shared/lib/format';
import styles from './DelayFiltersSidebar.module.css';

type DelayFiltersSidebarProps = {
  source: DelayDashboardSource;
  filters: DashboardFilters;
  isExpanded: boolean;
  onTogglePanel: () => void;
  onToggleRoute: (routeId: string) => void;
  onSelectAllRoutes: () => void;
  onClearRouteSelection: () => void;
  onResetFilters: () => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
};

export function DelayFiltersSidebar({
  source,
  filters,
  isExpanded,
  onTogglePanel,
  onToggleRoute,
  onSelectAllRoutes,
  onClearRouteSelection,
  onResetFilters,
  onStartDateChange,
  onEndDateChange
}: DelayFiltersSidebarProps) {
  const selectedRouteIds = new Set(filters.selectedRouteIds);
  const selectedCount = filters.selectedRouteIds.length;
  const totalCount = source.routes.length;
  const summaryLabel =
    selectedCount === totalCount ? 'Wszystkie linie' : `${selectedCount} z ${totalCount} linii`;

  return (
    <div className={styles.wrap}>
      <button
        aria-expanded={isExpanded}
        aria-label={isExpanded ? 'Zwiń panel filtrów' : 'Rozwiń panel filtrów'}
        className={styles.trigger}
        onClick={onTogglePanel}
        type="button"
      >
        <span className={styles.triggerIcon}>
          <Filter size={17} />
        </span>
        <span className={styles.triggerCopy}>
          <strong>Filtry</strong>
          <small>{summaryLabel}</small>
        </span>
        <span className={styles.triggerDate}>{formatDateRangeShort(filters.dateRange.start, filters.dateRange.end)}</span>
        <span className={styles.triggerChevron}>
          <ChevronDown size={16} />
        </span>
      </button>

      <div
        aria-hidden={!isExpanded}
        className={cx(styles.backdrop, isExpanded && styles.backdropVisible)}
        onClick={onTogglePanel}
      />

      <aside className={cx(styles.panel, isExpanded && styles.panelVisible)}>
        <header className={styles.header}>
          <div>
            <span className={styles.kicker}>Filtry globalne</span>
            <h2>Linie i zakres dat</h2>
          </div>

          <button
            aria-label="Zwiń panel filtrów"
            className={styles.iconButton}
            onClick={onTogglePanel}
            type="button"
          >
            <X size={18} />
          </button>
        </header>

        <section className={styles.summaryCard}>
          <div>
            <strong>{summaryLabel}</strong>
            <small>Układ wzoruje sterowanie na górnym pasku aplikacji, a sam panel rozwija się po lewej stronie, żeby nie zabierać stałego miejsca dashboardowi.</small>
          </div>
          <div className={styles.summaryMeta}>
            <span>
              <Layers3 size={16} />
              {selectedCount}/{totalCount}
            </span>
            <span>
              <CalendarRange size={16} />
              {formatDateRangeShort(filters.dateRange.start, filters.dateRange.end)}
            </span>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <span className={styles.sectionLabel}>Zakres dat</span>
              <p>Dowolny zakres z lokalnych danych mockowych. Zmiana wpływa na mapę, ranking, histogram, linię trendu i macierzową heatmapę.</p>
            </div>
          </div>

          <div className={styles.dateGrid}>
            <label className={styles.field}>
              <span>Od</span>
              <input
                max={source.availableDateRange.end}
                min={source.availableDateRange.start}
                onChange={(event) => onStartDateChange(event.target.value)}
                type="date"
                value={filters.dateRange.start}
              />
            </label>

            <label className={styles.field}>
              <span>Do</span>
              <input
                max={source.availableDateRange.end}
                min={source.availableDateRange.start}
                onChange={(event) => onEndDateChange(event.target.value)}
                type="date"
                value={filters.dateRange.end}
              />
            </label>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <span className={styles.sectionLabel}>Linie</span>
              <p>Możesz zaznaczyć kilka interesujących Cię tras. Trigger filtra zostaje cały czas na górze, a panel tylko się wysuwa.</p>
            </div>
          </div>

          <div className={styles.actions}>
            <button className={styles.primaryAction} onClick={onSelectAllRoutes} type="button">
              Wybierz wszystkie linie
            </button>
            <button className={styles.secondaryAction} onClick={onClearRouteSelection} type="button">
              Wyczyść wybór
            </button>
            <button className={styles.ghostAction} onClick={onResetFilters} type="button">
              <RotateCcw size={14} />
              Resetuj filtry
            </button>
          </div>

          <div className={styles.groups}>
            {source.routeGroups.map((group) => (
              <section className={styles.groupCard} key={group.groupId}>
                <header className={styles.groupHeader}>
                  <strong>{group.label}</strong>
                  <span>{group.description}</span>
                </header>

                <div className={styles.routeGrid}>
                  {group.routes.map((route) => {
                    const isSelected = selectedRouteIds.has(route.routeId);

                    return (
                      <button
                        aria-pressed={isSelected}
                        className={cx(styles.routeButton, isSelected && styles.routeButtonActive)}
                        key={route.routeId}
                        onClick={() => onToggleRoute(route.routeId)}
                        style={{
                          '--route-accent': route.color
                        } as CSSProperties}
                        type="button"
                      >
                        <span className={styles.routeBadge}>{route.badgeLabel}</span>
                        <span className={styles.routeName}>{route.routeName}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}

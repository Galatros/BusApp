import type { CSSProperties } from 'react';
import { CalendarRange, ChevronDown, Filter, Layers3, RotateCcw, X } from 'lucide-react';

import type { DashboardFilters, DelayDashboardCatalog } from '../../../entities/delay-report/model/types';
import { cx } from '../../../shared/lib/cx';
import { formatDateRangeShort } from '../../../shared/lib/format';
import styles from './DelayFiltersSidebar.module.css';

type DelayFiltersSidebarProps = {
  catalog: DelayDashboardCatalog;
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
  catalog,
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
  const totalCount = catalog.routeGroups.reduce((count, group) => count + group.routes.length, 0);
  const selectedCount = filters.selectedRouteIds.length;
  const summaryLabel =
    selectedCount === totalCount ? 'Wszystkie linie' : `${selectedCount} z ${totalCount} linii`;

  return (
    <div className={styles.wrap}>
      <button
        aria-expanded={isExpanded}
        aria-label={isExpanded ? 'Zwin panel filtrow' : 'Rozwin panel filtrow'}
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
        <span className={styles.triggerDate}>
          {formatDateRangeShort(filters.dateRange.start, filters.dateRange.end)}
        </span>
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
            aria-label="Zwin panel filtrow"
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
            <small>
              Panel steruje cala strona raportu. Kazda zmiana zakresu albo wyboru linii odpala osobne
              zapytania do backendu dla wykresow.
            </small>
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
              <p>
                Backend przygotowuje agregaty osobno dla kazdego wykresu. Front przesyla tylko wspolne
                filtry, a wykresy laduja sie rownolegle.
              </p>
            </div>
          </div>

          <div className={styles.dateGrid}>
            <label className={styles.field}>
              <span>Od</span>
              <input
                max={catalog.availableDateRange.end}
                min={catalog.availableDateRange.start}
                onChange={(event) => onStartDateChange(event.target.value)}
                type="date"
                value={filters.dateRange.start}
              />
            </label>

            <label className={styles.field}>
              <span>Do</span>
              <input
                max={catalog.availableDateRange.end}
                min={catalog.availableDateRange.start}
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
              <p>
                Mozesz zaznaczyc kilka interesujacych Cie tras. Kazdy widget zareaguje na ten sam zestaw
                filtrow, ale pobierze swoj wlasny read model z API.
              </p>
            </div>
          </div>

          <div className={styles.actions}>
            <button className={styles.primaryAction} onClick={onSelectAllRoutes} type="button">
              Wybierz wszystkie linie
            </button>
            <button className={styles.secondaryAction} onClick={onClearRouteSelection} type="button">
              Wyczysc wybor
            </button>
            <button className={styles.ghostAction} onClick={onResetFilters} type="button">
              <RotateCcw size={14} />
              Resetuj filtry
            </button>
          </div>

          <div className={styles.groups}>
            {catalog.routeGroups.map((group) => (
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
                        style={
                          {
                            '--route-accent': route.color
                          } as CSSProperties
                        }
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

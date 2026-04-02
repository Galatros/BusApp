import { startTransition, useEffect, useState } from 'react';

import type { DashboardFilters, DelayDashboardCatalog } from '../../../entities/delay-report/model/types';

export type DateScopePreset = 'day' | 'week' | 'month' | 'year' | 'custom';

function getAllRouteIds(catalog: DelayDashboardCatalog) {
  return catalog.routeGroups.flatMap((group) => group.routes.map((route) => route.routeId));
}

function parseDate(value: string) {
  return new Date(`${value}T00:00:00`);
}

function formatDate(value: Date) {
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, '0');
  const day = `${value.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(value: string, days: number) {
  const date = parseDate(value);
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

function clampDate(value: string, min: string, max: string) {
  if (value < min) {
    return min;
  }

  if (value > max) {
    return max;
  }

  return value;
}

function getPresetDateRange(
  catalog: DelayDashboardCatalog,
  preset: Exclude<DateScopePreset, 'custom'>,
  anchorEndDate: string
) {
  const clampedEndDate = clampDate(
    anchorEndDate,
    catalog.availableDateRange.start,
    catalog.availableDateRange.end
  );

  const startDateByPreset = {
    day: clampedEndDate,
    month: addDays(clampedEndDate, -29),
    week: addDays(clampedEndDate, -6),
    year: addDays(clampedEndDate, -364)
  } satisfies Record<Exclude<DateScopePreset, 'custom'>, string>;

  return {
    end: clampedEndDate,
    start: clampDate(
      startDateByPreset[preset],
      catalog.availableDateRange.start,
      catalog.availableDateRange.end
    )
  };
}

export function createDefaultDashboardFilters(catalog: DelayDashboardCatalog): DashboardFilters {
  return {
    selectedRouteIds: getAllRouteIds(catalog),
    dateRange: catalog.defaultDateRange
  };
}

export function useDelayDashboardFilters(catalog: DelayDashboardCatalog | null) {
  const [filters, setFilters] = useState<DashboardFilters | null>(null);
  const [isPanelExpanded, setIsPanelExpanded] = useState(true);
  const [activeDateScopePreset, setActiveDateScopePreset] = useState<DateScopePreset>('week');

  useEffect(() => {
    if (!catalog) {
      return;
    }

    startTransition(() => {
      setFilters((currentFilters) => currentFilters ?? createDefaultDashboardFilters(catalog));
    });
  }, [catalog]);

  function togglePanel() {
    setIsPanelExpanded((currentValue) => !currentValue);
  }

  function setStartDate(nextStartDate: string) {
    if (!catalog) {
      return;
    }

    startTransition(() => {
      setActiveDateScopePreset('custom');
      setFilters((currentFilters) => {
        if (!currentFilters) {
          return createDefaultDashboardFilters(catalog);
        }

        return {
          ...currentFilters,
          dateRange: {
            end: nextStartDate > currentFilters.dateRange.end ? nextStartDate : currentFilters.dateRange.end,
            start: nextStartDate
          }
        };
      });
    });
  }

  function setEndDate(nextEndDate: string) {
    if (!catalog) {
      return;
    }

    startTransition(() => {
      setActiveDateScopePreset('custom');
      setFilters((currentFilters) => {
        if (!currentFilters) {
          return createDefaultDashboardFilters(catalog);
        }

        return {
          ...currentFilters,
          dateRange: {
            end: nextEndDate,
            start: nextEndDate < currentFilters.dateRange.start ? nextEndDate : currentFilters.dateRange.start
          }
        };
      });
    });
  }

  function applyDateScopePreset(preset: Exclude<DateScopePreset, 'custom'>) {
    if (!catalog) {
      return;
    }

    startTransition(() => {
      setActiveDateScopePreset(preset);
      setFilters((currentFilters) => {
        const safeFilters = currentFilters ?? createDefaultDashboardFilters(catalog);

        return {
          ...safeFilters,
          dateRange: getPresetDateRange(catalog, preset, safeFilters.dateRange.end)
        };
      });
    });
  }

  function toggleRoute(routeId: string) {
    startTransition(() => {
      setFilters((currentFilters) => {
        if (!currentFilters) {
          return currentFilters;
        }

        const routeIsSelected = currentFilters.selectedRouteIds.includes(routeId);

        return {
          ...currentFilters,
          selectedRouteIds: routeIsSelected
            ? currentFilters.selectedRouteIds.filter((currentRouteId) => currentRouteId !== routeId)
            : [...currentFilters.selectedRouteIds, routeId]
        };
      });
    });
  }

  function selectAllRoutes() {
    if (!catalog) {
      return;
    }

    startTransition(() => {
      setFilters((currentFilters) => {
        if (!currentFilters) {
          return createDefaultDashboardFilters(catalog);
        }

        return {
          ...currentFilters,
          selectedRouteIds: getAllRouteIds(catalog)
        };
      });
    });
  }

  function clearRouteSelection() {
    startTransition(() => {
      setFilters((currentFilters) => {
        if (!currentFilters) {
          return currentFilters;
        }

        return {
          ...currentFilters,
          selectedRouteIds: []
        };
      });
    });
  }

  function resetFilters() {
    if (!catalog) {
      return;
    }

    startTransition(() => {
      setActiveDateScopePreset('week');
      setFilters(createDefaultDashboardFilters(catalog));
    });
  }

  return {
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
  };
}

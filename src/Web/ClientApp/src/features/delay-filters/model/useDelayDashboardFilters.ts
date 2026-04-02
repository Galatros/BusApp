import { useState } from 'react';

import type { DashboardFilters, DelayDashboardSource } from '../../../entities/delay-report/model/types';

export type DateScopePreset = 'day' | 'week' | 'month' | 'year' | 'custom';

function getAllRouteIds(source: DelayDashboardSource) {
  return source.routes.map((route) => route.routeId);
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

function getPresetDateRange(source: DelayDashboardSource, preset: Exclude<DateScopePreset, 'custom'>, anchorEndDate: string) {
  const clampedEndDate = clampDate(anchorEndDate, source.availableDateRange.start, source.availableDateRange.end);

  const startDateByPreset = {
    day: clampedEndDate,
    week: addDays(clampedEndDate, -6),
    month: addDays(clampedEndDate, -29),
    year: addDays(clampedEndDate, -364)
  } satisfies Record<Exclude<DateScopePreset, 'custom'>, string>;

  return {
    start: clampDate(startDateByPreset[preset], source.availableDateRange.start, source.availableDateRange.end),
    end: clampedEndDate
  };
}

export function createDefaultDashboardFilters(source: DelayDashboardSource): DashboardFilters {
  return {
    selectedRouteIds: getAllRouteIds(source),
    dateRange: source.defaultDateRange
  };
}

export function useDelayDashboardFilters(source: DelayDashboardSource) {
  const [filters, setFilters] = useState<DashboardFilters>(() => createDefaultDashboardFilters(source));
  const [isPanelExpanded, setIsPanelExpanded] = useState(true);
  const [activeDateScopePreset, setActiveDateScopePreset] = useState<DateScopePreset>('week');

  function togglePanel() {
    setIsPanelExpanded((currentValue) => !currentValue);
  }

  function setStartDate(nextStartDate: string) {
    setActiveDateScopePreset('custom');
    setFilters((currentFilters) => ({
      ...currentFilters,
      dateRange: {
        start: nextStartDate,
        end: nextStartDate > currentFilters.dateRange.end ? nextStartDate : currentFilters.dateRange.end
      }
    }));
  }

  function setEndDate(nextEndDate: string) {
    setActiveDateScopePreset('custom');
    setFilters((currentFilters) => ({
      ...currentFilters,
      dateRange: {
        start: nextEndDate < currentFilters.dateRange.start ? nextEndDate : currentFilters.dateRange.start,
        end: nextEndDate
      }
    }));
  }

  function applyDateScopePreset(preset: Exclude<DateScopePreset, 'custom'>) {
    setActiveDateScopePreset(preset);
    setFilters((currentFilters) => ({
      ...currentFilters,
      dateRange: getPresetDateRange(source, preset, currentFilters.dateRange.end)
    }));
  }

  function toggleRoute(routeId: string) {
    setFilters((currentFilters) => {
      const routeIsSelected = currentFilters.selectedRouteIds.includes(routeId);

      return {
        ...currentFilters,
        selectedRouteIds: routeIsSelected
          ? currentFilters.selectedRouteIds.filter((currentRouteId) => currentRouteId !== routeId)
          : [...currentFilters.selectedRouteIds, routeId]
      };
    });
  }

  function selectAllRoutes() {
    setFilters((currentFilters) => ({
      ...currentFilters,
      selectedRouteIds: getAllRouteIds(source)
    }));
  }

  function clearRouteSelection() {
    setFilters((currentFilters) => ({
      ...currentFilters,
      selectedRouteIds: []
    }));
  }

  function resetFilters() {
    setActiveDateScopePreset('week');
    setFilters(createDefaultDashboardFilters(source));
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

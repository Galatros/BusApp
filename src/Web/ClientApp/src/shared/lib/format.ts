export function formatDelayMinutes(value: number) {
  return `${value.toFixed(1)} min`;
}

export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat('pl-PL').format(value);
}

export function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

export function formatShortTime(timestamp: string) {
  return new Intl.DateTimeFormat('pl-PL', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(timestamp));
}

export function formatDashboardDate(timestamp: string) {
  return new Intl.DateTimeFormat('pl-PL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(timestamp));
}

export function formatShortDate(dateValue: string) {
  return new Intl.DateTimeFormat('pl-PL', {
    day: 'numeric',
    month: 'short'
  }).format(new Date(`${dateValue}T00:00:00`));
}

export function formatDateRangeShort(startDate: string, endDate: string) {
  if (startDate === endDate) {
    return formatShortDate(startDate);
  }

  return `${formatShortDate(startDate)} - ${formatShortDate(endDate)}`;
}

const API_URL = '/api/DelayAnalytics';

export async function getDelayDashboard(filters = {}) {
  const params = new URLSearchParams();

  if (filters.from) {
    params.set('from', filters.from);
  }

  if (filters.to) {
    params.set('to', filters.to);
  }

  if (filters.routeShortName) {
    params.set('routeShortName', filters.routeShortName);
  }

  const requestUrl = params.size > 0 ? `${API_URL}?${params.toString()}` : API_URL;
  const response = await fetch(requestUrl, {
    credentials: 'same-origin'
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Failed to load delay analytics data.');
  }

  return response.json();
}

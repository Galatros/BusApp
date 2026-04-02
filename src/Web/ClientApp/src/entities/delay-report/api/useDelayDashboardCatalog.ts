import { useAsyncQuery } from '../../../shared/lib/useAsyncQuery';
import { getDelayDashboardCatalog } from './delayReportsApi';

export function useDelayDashboardCatalog() {
  return useAsyncQuery({
    queryKey: 'delay-dashboard-catalog',
    fallbackErrorMessage: 'Nie udalo sie zaladowac katalogu dashboardu.',
    load: (signal) => getDelayDashboardCatalog(signal)
  });
}

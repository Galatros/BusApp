import { useAsyncQuery } from '../../../shared/lib/useAsyncQuery';
import { getCurrentUserSession } from '../api/currentUserApi';

export function useCurrentUserSession() {
  return useAsyncQuery({
    queryKey: 'current-user-session',
    fallbackErrorMessage: 'Nie udalo sie zaladowac profilu uzytkownika.',
    load: (signal) => getCurrentUserSession(signal)
  });
}

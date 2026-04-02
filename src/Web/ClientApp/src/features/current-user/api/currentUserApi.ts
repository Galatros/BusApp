import type { CurrentUserSession } from '../model/types';
import { fetchJson } from '../../../shared/lib/http';

export function getCurrentUserSession(signal?: AbortSignal) {
  return fetchJson<CurrentUserSession>('/api/reports/delays/me', { signal });
}

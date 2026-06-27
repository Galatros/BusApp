import { createDashboardSource } from '../lib/buildDashboardSource';
import type { DelayDashboardSeed, DelayDashboardSource, DelayedStopsRankingSeed } from '../model/types';

type DelayDashboardSourceResponse = {
  seed: DelayDashboardSeed;
  stopRanking: DelayedStopsRankingSeed;
};

const DASHBOARD_SOURCE_ENDPOINT = '/api/KrakowDelays/source';

export async function fetchDelayDashboardSource(signal?: AbortSignal): Promise<DelayDashboardSource> {
  const response = await fetch(DASHBOARD_SOURCE_ENDPOINT, {
    signal,
    headers: { Accept: 'application/json' }
  });

  if (!response.ok) {
    throw new Error(`Nie udało się pobrać danych dashboardu (HTTP ${response.status}).`);
  }

  const payload = (await response.json()) as DelayDashboardSourceResponse;

  return createDashboardSource(payload.seed, payload.stopRanking);
}

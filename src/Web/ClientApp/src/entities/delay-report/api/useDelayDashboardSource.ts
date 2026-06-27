import { useEffect, useState } from 'react';

import type { DelayDashboardSource } from '../model/types';
import { fetchDelayDashboardSource } from './delayDashboardApi';

export type DelayDashboardSourceState =
  | { status: 'loading'; source: null; error: null }
  | { status: 'ready'; source: DelayDashboardSource; error: null }
  | { status: 'error'; source: null; error: string };

const LOADING_STATE: DelayDashboardSourceState = { status: 'loading', source: null, error: null };

export function useDelayDashboardSource(): DelayDashboardSourceState {
  const [state, setState] = useState<DelayDashboardSourceState>(LOADING_STATE);

  useEffect(() => {
    const controller = new AbortController();
    setState(LOADING_STATE);

    fetchDelayDashboardSource(controller.signal)
      .then((source) => setState({ status: 'ready', source, error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        const message = error instanceof Error ? error.message : 'Nieznany błąd ładowania danych.';
        setState({ status: 'error', source: null, error: message });
      });

    return () => controller.abort();
  }, []);

  return state;
}

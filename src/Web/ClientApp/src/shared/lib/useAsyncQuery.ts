import { useEffect, useEffectEvent, useState } from 'react';

import { toErrorMessage } from './http';

export type AsyncQueryResult<T> = {
  data: T | null;
  error: string | null;
  isLoading: boolean;
  isRefreshing: boolean;
};

type UseAsyncQueryOptions<T> = {
  enabled?: boolean;
  queryKey: string;
  fallbackErrorMessage: string;
  load: (signal: AbortSignal) => Promise<T>;
};

export function useAsyncQuery<T>({
  enabled = true,
  queryKey,
  fallbackErrorMessage,
  load
}: UseAsyncQueryOptions<T>): AsyncQueryResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const executeQuery = useEffectEvent(async (signal: AbortSignal) => {
    try {
      const result = await load(signal);

      if (signal.aborted) {
        return;
      }

      setData(result);
      setError(null);
    } catch (nextError) {
      if (signal.aborted) {
        return;
      }

      setError(toErrorMessage(nextError, fallbackErrorMessage));
    } finally {
      if (signal.aborted) {
        return;
      }

      setIsLoading(false);
      setIsRefreshing(false);
    }
  });

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      setIsRefreshing(false);
      return;
    }

    const controller = new AbortController();
    const hasData = data !== null;

    setError(null);

    if (hasData) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    void executeQuery(controller.signal);

    return () => controller.abort();
  }, [enabled, executeQuery, queryKey]);

  return {
    data,
    error,
    isLoading,
    isRefreshing
  };
}

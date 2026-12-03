import { useState, useEffect, useCallback } from 'react';

const queryCache = new Map();

/**
 * Lightweight client-side stale-while-revalidate query cache hook.
 * Prevents redundant API calls when switching tabs or revisiting views.
 */
export function useCachedQuery(key, fetcher, { ttlMs = 30000, enabled = true } = {}) {
  const cached = key ? queryCache.get(key) : null;

  const [data, setData] = useState(() => (cached ? cached.data : null));
  const [isLoading, setIsLoading] = useState(() => Boolean(enabled && key && !cached));
  const [error, setError] = useState(null);

  const refetch = useCallback(async () => {
    if (!key || !enabled) return null;
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      queryCache.set(key, { data: result, timestamp: Date.now() });
      setData(result);
      return result;
    } catch (err) {
      setError(err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [key, fetcher, enabled]);

  useEffect(() => {
    if (!enabled || !key) return;
    const entry = queryCache.get(key);
    if (entry && Date.now() - entry.timestamp < ttlMs) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) refetch();
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, key, ttlMs, refetch]);

  return { data, isLoading, error, refetch };
}

export function invalidateQueryCache(keyPrefix) {
  if (!keyPrefix) {
    queryCache.clear();
    return;
  }
  for (const key of queryCache.keys()) {
    if (key.startsWith(keyPrefix)) queryCache.delete(key);
  }
}

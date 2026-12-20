'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, peekApi } from './api';

interface Result<T> { key: string; data?: T; error?: string }

/** GET a path (keepPrevious: show the last answer while a new one loads); refetches when the path changes or reload() is called. */
export function useApi<T>(path: string | null, auth = true, keepPrevious = false) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const key = path === null ? '' : `${path}#${tick}`;

  useEffect(() => {
    if (path === null) return;
    let cancelled = false;
    api<T>(path, { auth })
      .then((data) => !cancelled && setResult({ key, data }))
      .catch((e: Error) => !cancelled && setResult({ key, error: e.message }));
    return () => { cancelled = true; };
  }, [path, auth, key]);

  const current = result?.key === key ? result : null;
  const reload = useCallback(() => setTick((t) => t + 1), []);
  // While the fresh answer loads, show the best thing we already have: the last answer of this page
  // (kept under a minute by the api helper) or, with keepPrevious, the previous query's answer.
  const data = current?.data ?? (path !== null && tick === 0 ? peekApi<T>(path, auth) : undefined) ?? (keepPrevious ? result?.data : undefined);
  const refreshing = path !== null && !current;
  return { data, error: current?.error, loading: refreshing && data === undefined, refreshing, reload };
}

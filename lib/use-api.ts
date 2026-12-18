'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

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
  return { data: current?.data ?? (keepPrevious ? result?.data : undefined), error: current?.error, loading: path !== null && !current, reload };
}

import { faMessage } from './errors';
import { DOC_TYPE_FA, FIELD_FA } from './fa';
import { recordCall } from './debug';
import type { Obj } from './types';

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4010/api';

// DEV ONLY: tokens live in localStorage so the console is easy to use.
// For production they should move to httpOnly cookies set by the backend / a Next route.
const ACCESS = 'hw_access';
const REFRESH = 'hw_refresh';
const isBrowser = () => typeof window !== 'undefined';

// "Remember me" on  -> tokens stay in localStorage (survive closing the browser).
// "Remember me" off -> tokens go to sessionStorage (gone when the tab/browser is closed).
const stores = () => [sessionStorage, localStorage];
const find = (key: string) => { for (const st of stores()) { const v = st.getItem(key); if (v) return v; } return null; };

export const tokens = {
  get access() { return isBrowser() ? find(ACCESS) : null; },
  get refresh() { return isBrowser() ? find(REFRESH) : null; },
  /** `remember` omitted = keep using the store the session already lives in (token refresh). */
  set(access: string, refresh: string, remember?: boolean) {
    const keep = remember ?? !sessionStorage.getItem(REFRESH);
    const [on, off] = keep ? [localStorage, sessionStorage] : [sessionStorage, localStorage];
    on.setItem(ACCESS, access); on.setItem(REFRESH, refresh);
    off.removeItem(ACCESS); off.removeItem(REFRESH);
    clearApiCache();
  },
  clear() { for (const st of stores()) { st.removeItem(ACCESS); st.removeItem(REFRESH); } clearApiCache(); },
};

export class ApiError extends Error {
  constructor(public status: number, public body: Obj | null, message: string) {
    super(message);
  }
}

function messageOf(status: number, body: Obj | null): string {
  const m = body?.message;
  const base = faMessage(Array.isArray(m) ? m.map(faMessage).join('؛ ') : typeof m === 'string' ? m : `Request failed (${status})`);
  const extra: string[] = [];
  if (body?.missing_details?.length) extra.push(`اطلاعات ناقص: ${body.missing_details.map((k: string) => FIELD_FA[k] ?? k).join('، ')}`);
  if (body?.missing_documents?.length) extra.push(`مدارک ناقص: ${body.missing_documents.map((k: string) => DOC_TYPE_FA[k] ?? k).join('، ')}`);
  if (body?.errors?.length) extra.push(body.errors.join('; '));
  return extra.length ? `${base} (${extra.join(' | ')})` : base;
}

let refreshing: Promise<boolean> | null = null;
async function tryRefresh(): Promise<boolean> {
  const refresh = tokens.refresh;
  if (!refresh) return false;
  refreshing ??= (async () => {
    try {
      const r = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ refreshToken: refresh }),
      });
      if (!r.ok) return false;
      const d = await r.json();
      tokens.set(d.accessToken, d.refreshToken);
      return true;
    } catch { return false; } finally { setTimeout(() => { refreshing = null; }, 0); }
  })();
  return refreshing;
}

interface Options { method?: string; json?: unknown; form?: FormData; auth?: boolean }

// ---- speed: share identical GET requests and keep their answers for a minute ----
// Two parts of a page asking for the same thing (e.g. the sidebar and the page both want the notifications)
// make ONE request. A visited page shows its last answer at once while a fresh one loads. Any change
// (POST/PUT/PATCH/DELETE), login or logout empties the cache, so nothing stale survives an action.
const FRESH_MS = 60_000;
const answers = new Map<string, { at: number; data: unknown }>();
const running = new Map<string, Promise<unknown>>();
const cacheKey = (path: string, auth = true) => `${auth === false ? '' : (tokens.access ?? '')}|${path}`;
export const clearApiCache = () => { answers.clear(); };
/** The last answer for a GET path, if it is under a minute old (used to paint a page instantly). */
export function peekApi<T>(path: string, auth = true): T | undefined {
  const hit = answers.get(cacheKey(path, auth));
  return hit && Date.now() - hit.at < FRESH_MS ? (hit.data as T) : undefined;
}

export function api<T = Obj>(path: string, opts: Options = {}): Promise<T> {
  const method = opts.method ?? (opts.json || opts.form ? 'POST' : 'GET');
  if (method !== 'GET') return request<T>(path, opts).finally(clearApiCache);
  const key = cacheKey(path, opts.auth);
  const same = running.get(key);
  if (same) return same as Promise<T>;
  const p = request<T>(path, opts).then((data) => {
    answers.set(key, { at: Date.now(), data });
    return data;
  }).finally(() => running.delete(key));
  running.set(key, p);
  return p;
}

async function request<T = Obj>(path: string, opts: Options = {}, retried = false): Promise<T> {
  const method = opts.method ?? (opts.json || opts.form ? 'POST' : 'GET');
  const headers: Record<string, string> = {};
  if (opts.json !== undefined) headers['content-type'] = 'application/json';
  const token = opts.auth === false ? null : tokens.access;
  if (token) headers.authorization = `Bearer ${token}`;
  const started = performance.now();
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method, headers, body: opts.form ?? (opts.json !== undefined ? JSON.stringify(opts.json) : undefined),
    });
  } catch {
    recordCall({ method, path, status: 'ERR', ms: Math.round(performance.now() - started), body: 'Network error: is the backend running?' });
    throw new ApiError(0, null, faMessage('Cannot reach the API'));
  }
  const text = await res.text();
  recordCall({ method, path, status: res.status, ms: Math.round(performance.now() - started), body: text });
  if (res.status === 401 && token && !retried && (await tryRefresh())) return request<T>(path, opts, true);
  const body = text ? (() => { try { return JSON.parse(text) as Obj; } catch { return null; } })() : null;
  if (!res.ok) {
    if (res.status === 401 && token) { tokens.clear(); window.dispatchEvent(new Event('hw:logout')); }
    throw new ApiError(res.status, body, messageOf(res.status, body));
  }
  return body as T;
}

/**
 * Opens (inline=true) or downloads a stored document. The tab is opened first, inside the click,
 * so the browser's popup blocker allows it; then it is pointed at the 60-second signed link.
 */
export async function openDocument(path: string, inline: boolean) {
  const tab = window.open('', '_blank');
  try {
    const r = await api<{ url: string }>(`${path}?inline=${inline}`);
    if (tab) tab.location.href = r.url; else window.location.href = r.url;
  } catch (err) {
    tab?.close();
    throw err;
  }
}

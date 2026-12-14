// Tiny store that records every API call so the dev console can show them.
export interface CallLog {
  id: number;
  at: string;
  method: string;
  path: string;
  status: number | 'ERR';
  ms: number;
  body: string;
}

let calls: CallLog[] = [];
let counter = 0;
const listeners = new Set<() => void>();

export function recordCall(entry: Omit<CallLog, 'id' | 'at'>) {
  const redacted = entry.body.replace(/("(?:accessToken|refreshToken)"\s*:\s*")[^"]+/g, '$1…hidden');
  calls = [{ ...entry, body: redacted.slice(0, 4000), id: ++counter, at: new Date().toLocaleTimeString() }, ...calls].slice(0, 25);
  listeners.forEach((l) => l());
}
export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const getCalls = () => calls;
const serverCalls: CallLog[] = []; // must be a stable reference for useSyncExternalStore
export const getServerCalls = () => serverCalls;

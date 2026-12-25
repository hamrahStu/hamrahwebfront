// Small helpers shared by the public article pages and the admin screens (safe on server and browser).
const API = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4010/api').replace(/\/+$/, '');

/** Cover picture of an article. `v` changes with every new cover, so browsers may keep it for a year. */
export const coverUrl = (id: string, v?: number | null, w = 640) => `${API}/articles/${id}/cover?w=${w}${v ? `&v=${v}` : ''}`;

/** "۱۴ دی" style date in Persian words with Latin digits, e.g. 25 December 2026 in Persian calendar. */
export const dateFa = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('fa-IR-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }) : '';

/** Next.js gives dynamic segments percent-encoded; Persian addresses must be decoded before use. */
export const decodeSlug = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

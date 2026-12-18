import type { Obj } from './types';

// The data may carry English or Persian availability words (see backend/src/common/availability.ts).
export const isOpen = (v: unknown) => v === 'Available' || v === 'باز';
const RANK: Record<string, number> = { Available: 0, باز: 0, 'Quota Full': 1, 'ظرفیت تکمیل': 1, Closed: 2, بسته: 2 };

/** Price rows ordered: open first, then by the latest year. */
export function sortedTerms(pricing: Obj[] | null | undefined): Obj[] {
  return [...(pricing ?? [])].sort((a, b) => {
    const r = (RANK[a.availability] ?? 3) - (RANK[b.availability] ?? 3);
    if (r !== 0) return r;
    return (String(b.academicTerm).match(/\d{4}/)?.[0] ?? '').localeCompare(String(a.academicTerm).match(/\d{4}/)?.[0] ?? '');
  });
}
export const openTermNames = (pricing: Obj[] | null | undefined): string[] =>
  (pricing ?? []).filter((x) => isOpen(x.availability)).map((x) => x.academicTerm as string);

/** The price a student pays: discounted tuition when set, otherwise the standard one. */
export const finalPrice = (t: Obj) => (Number(t.discountedTuition) > 0 ? Number(t.discountedTuition) : Number(t.standardTuition));
export const hasDiscount = (t: Obj) => Number(t.discountedTuition) > 0 && Number(t.discountedTuition) < Number(t.standardTuition);

/** Every filter holds a LIST of chosen values (empty = no filter), except the two price boxes. */
export type Filters = {
  q: string[]; institutionId: string[]; faculty: string[]; qualification: string[]; language: string[];
  country: string[]; city: string[]; studyPeriod: string[]; currency: string[];
  term: string[]; availability: string[]; minTuition: string; maxTuition: string;
};
export const EMPTY_FILTERS: Filters = {
  q: [], institutionId: [], faculty: [], qualification: [], language: [], country: [], city: [], studyPeriod: [], currency: [],
  term: [], availability: [], minTuition: '', maxTuition: '',
};

/** Number of filters in use (a filter with several chosen values counts once). */
export const activeCount = (f: Filters) => Object.values(f).filter((v) => (Array.isArray(v) ? v.length > 0 : !!v)).length;

/**
 * The program-name box mixes picked names ("p:Computer Engineering") and typed words ("text:comp"); a picked name must match exactly (sent as "=Name"), typed words mean "contains". The language box mixes "g:English" (includes it) and "e:30% English" (exactly this value).
 */
export function toQuery(f: Filters, page: number, limit: number) {
  const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
  const add = (k: string, vs: string[]) => vs.forEach((v) => qs.append(k, v));
  add('q', f.q.map((v) => (v.startsWith('p:') ? `=${v.slice(2)}` : v.replace(/^text:=*/, ''))));
  add('institutionId', f.institutionId); add('faculty', f.faculty); add('qualification', f.qualification);
  add('country', f.country); add('city', f.city); add('studyPeriod', f.studyPeriod); add('currency', f.currency);
  add('term', f.term); add('availability', f.availability);
  add('languageGroup', f.language.filter((v) => v.startsWith('g:')).map((v) => v.slice(2)));
  add('language', f.language.filter((v) => v.startsWith('e:')).map((v) => v.slice(2)));
  if (f.minTuition) qs.set('minTuition', f.minTuition);
  if (f.maxTuition) qs.set('maxTuition', f.maxTuition);
  return qs;
}

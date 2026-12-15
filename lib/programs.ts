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

export type Filters = {
  q: string; institutionId: string; faculty: string; qualification: string; language: string;
  country: string; city: string; studyPeriod: string; currency: string;
  term: string; availability: string; minTuition: string; maxTuition: string;
};
export const EMPTY_FILTERS: Filters = {
  q: '', institutionId: '', faculty: '', qualification: '', language: '', country: '', city: '', studyPeriod: '', currency: '',
  term: '', availability: '', minTuition: '', maxTuition: '',
};

/** The language box mixes "g:English" (includes it) and "e:30% English" (exactly this value). */
export function toQuery(f: Filters, page: number, limit: number) {
  const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
  const { language, ...rest } = f;
  Object.entries(rest).forEach(([k, v]) => v && qs.set(k, v));
  if (language.startsWith('g:')) qs.set('languageGroup', language.slice(2));
  else if (language.startsWith('e:')) qs.set('language', language.slice(2));
  return qs;
}

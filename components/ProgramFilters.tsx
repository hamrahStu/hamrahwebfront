'use client';
import { useState } from 'react';
import { Button, Card, Field } from './ui';
import { MultiCombobox, type ComboOption } from './MultiCombobox';
import { IconFilter } from './icons';
import { CITY_FA, COUNTRY_FA, AVAIL_FA, QUAL_FA, langFa, termFa } from '@/lib/fa';
import { EMPTY_FILTERS, activeCount, type Filters } from '@/lib/programs';
import { trFaculty } from '@/lib/translations';
import type { Obj } from '@/lib/types';

/** The nine filters from the design, plus term / availability / price under "more". Changes apply immediately. */
export function ProgramFilters({ value, onChange, facets, universities, live }: {
  value: Filters; onChange(next: Filters): void; facets?: Obj; universities?: Obj[]; live?: Obj;
}) {
  const [more, setMore] = useState(false);
  // Smart filters: once the live numbers arrive, each box lists only values that still give results
  // with the other boxes' choices (what you already ticked stays visible), with the live counts.
  const counts: Obj = live ?? facets?.counts ?? {};
  const smart = (group: string, list: ComboOption[], chosen: string[], prefix = '') =>
    live ? list.filter((o) => (live[group]?.[o.value.slice(prefix.length)] ?? 0) > 0 || chosen.includes(o.value)) : list;
  // Each option can also be found by its original (English) value, e.g. typing "bachelor" or "istanbul".
  // Each option can also be found by its original (English) value, e.g. typing "bachelor" or "istanbul".
  const opts = (group: string, values: string[] | undefined, label: (v: string) => string, chosen: string[]): ComboOption[] =>
    smart(group, (values ?? []).map((v) => ({ value: v, label: label(v), hint: v, count: counts[group]?.[v] ?? 0 })), chosen);
  const setList = (k: keyof Filters) => (next: string[]) => onChange({ ...value, [k]: next });
  const setText = (k: keyof Filters) => (e: { target: { value: string } }) => onChange({ ...value, [k]: e.target.value });
  const active = activeCount(value);
  const range = facets?.tuitionRange;

  const languageOptions: ComboOption[] = [
    ...smart('languageGroups', (facets?.languageGroups ?? []).map((g: string) => ({ value: `g:${g}`, label: `${langFa(g)} (شامل این زبان)`, hint: g, count: counts.languageGroups?.[g] ?? 0 })), value.language, 'g:'),
    ...smart('languages', (facets?.languages ?? []).map((l: string) => ({ value: `e:${l}`, label: `فقط ${langFa(l)}`, hint: l, count: counts.languages?.[l] ?? 0 })), value.language, 'e:'),
  ];
  const universityOptions: ComboOption[] = smart('institutionId', (universities ?? []).map((u) => ({ value: String(u.institutionId), label: String(u.name), hint: u.en, count: counts.institutionId?.[String(u.institutionId)] ?? u.programCount })), value.institutionId);
  const titleOptions: ComboOption[] = smart('titles', (facets?.titles ?? []).map((t: string) => ({ value: `p:${t}`, label: t, count: counts.titles?.[t] ?? 0 })), value.q, 'p:');

  return (
    <Card className="!p-5 md:!p-7">
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 lg:grid-cols-4">
        <MultiCombobox label="دانشگاه" options={universityOptions} selected={value.institutionId} onChange={setList('institutionId')} />
        <MultiCombobox label="دانشکده" options={opts('faculties', facets?.faculties, trFaculty, value.faculty)} selected={value.faculty} onChange={setList('faculty')} />
        <MultiCombobox label="رشته" options={titleOptions} selected={value.q} onChange={setList('q')} freeText
          freeTextLabel={(t) => `هر رشته‌ای شامل «${t}»`} />
        <MultiCombobox label="مقطع" options={opts('qualifications', facets?.qualifications, (v) => QUAL_FA[v] ?? v, value.qualification)} selected={value.qualification} onChange={setList('qualification')} />
        <MultiCombobox label="زبان تحصیل" options={languageOptions} selected={value.language} onChange={setList('language')} />
        <MultiCombobox label="کشور" options={opts('countries', facets?.countries, (v) => COUNTRY_FA[v] ?? v, value.country)} selected={value.country} onChange={setList('country')} />
        <MultiCombobox label="شهر" options={opts('cities', facets?.cities, (v) => CITY_FA[v] ?? v, value.city)} selected={value.city} onChange={setList('city')} />
        <MultiCombobox label="مدت تحصیل" options={opts('studyPeriods', facets?.studyPeriods, (v) => `${v} سال`, value.studyPeriod)} selected={value.studyPeriod} onChange={setList('studyPeriod')} />
        <MultiCombobox label="واحد پول" options={opts('currencies', facets?.currencies, (v) => v, value.currency)} selected={value.currency} onChange={setList('currency')} />
      </div>

      {more && (
        <div className="grid grid-cols-1 gap-x-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <MultiCombobox label="ترم" options={opts('terms', facets?.terms, termFa, value.term)} selected={value.term} onChange={setList('term')} />
          <MultiCombobox label="وضعیت ثبت‌نام" options={opts('availabilities', facets?.availabilities, (v) => AVAIL_FA[v] ?? v, value.availability)} selected={value.availability} onChange={setList('availability')} />
          <Field label="حداقل شهریه سالانه (دلار)" type="number" min={0} ltr placeholder={range ? String(range.min) : ''} value={value.minTuition} onChange={setText('minTuition')} />
          <Field label="حداکثر شهریه سالانه (دلار)" type="number" min={0} ltr placeholder={range ? String(range.max) : ''} value={value.maxTuition} onChange={setText('maxTuition')} />
          <p className="text-xs text-muted sm:col-span-2 lg:col-span-4">شهریه = مبلغ با تخفیف (در صورت وجود) وگرنه شهریه عادی. ترم، وضعیت و شهریه روی یک ترم یکسان بررسی می‌شوند.</p>
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <span className="flex items-center gap-2 text-sm text-muted"><IconFilter className="h-5 w-5" />{active ? `${active} فیلتر فعال` : 'همه فیلترها نمایش داده می‌شود'}</span>
        <span className="flex gap-2">
          <Button ghost small onClick={() => setMore(!more)}>{more ? 'فیلترهای کمتر' : 'فیلترهای بیشتر'}</Button>
          {active > 0 && <Button ghost small onClick={() => onChange(EMPTY_FILTERS)}>پاک کردن فیلترها</Button>}
        </span>
      </div>
    </Card>
  );
}

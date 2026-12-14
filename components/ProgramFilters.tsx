'use client';
import { useState } from 'react';
import { Button, Card, Field, Select } from './ui';
import { IconFilter } from './icons';
import { CITY_FA, COUNTRY_FA, AVAIL_FA, QUAL_FA, langFa, termFa } from '@/lib/fa';
import { EMPTY_FILTERS, type Filters } from '@/lib/programs';
import { trFaculty } from '@/lib/translations';
import type { Obj } from '@/lib/types';

/** The nine filters from the design, plus term / availability / price under "more". Changes apply immediately. */
export function ProgramFilters({ value, onChange, facets, universities }: {
  value: Filters; onChange(next: Filters): void; facets?: Obj; universities?: Obj[];
}) {
  const [more, setMore] = useState(false);
  const counts: Obj = facets?.counts ?? {};
  const opts = (group: string, values: string[] | undefined, label: (v: string) => string) => [
    { value: '', label: 'همه' },
    ...(values ?? []).map((v) => ({ value: v, label: `${label(v)} (${counts[group]?.[v] ?? 0})` })),
  ];
  const set = (k: keyof Filters) => (e: { target: { value: string } }) => onChange({ ...value, [k]: e.target.value });
  const active = Object.values(value).filter(Boolean).length;
  const range = facets?.tuitionRange;

  const languageOptions = [
    { value: '', label: 'همه' },
    ...(facets?.languageGroups ?? []).map((g: string) => ({ value: `g:${g}`, label: `${langFa(g)} — شامل این زبان (${counts.languageGroups?.[g] ?? 0})` })),
    ...(facets?.languages ?? []).map((l: string) => ({ value: `e:${l}`, label: `فقط: ${langFa(l)} (${counts.languages?.[l] ?? 0})` })),
  ];

  return (
    <Card className="!p-5 md:!p-7">
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 lg:grid-cols-4">
        <Select label="دانشگاه" value={value.institutionId} onChange={set('institutionId')}
          options={[{ value: '', label: 'همه دانشگاه‌ها' }, ...(universities ?? []).map((u) => ({ value: String(u.institutionId), label: `${u.name} (${u.programCount})` }))]} />
        <Select label="دانشکده" value={value.faculty} onChange={set('faculty')} options={opts('faculties', facets?.faculties, trFaculty)} />
        <Field label="رشته" placeholder="نام رشته را بنویسید…" value={value.q} onChange={set('q')} />
        <Select label="مقطع" value={value.qualification} onChange={set('qualification')} options={opts('qualifications', facets?.qualifications, (v) => QUAL_FA[v] ?? v)} />
        <Select label="زبان تحصیل" value={value.language} onChange={set('language')} options={languageOptions} />
        <Select label="کشور" value={value.country} onChange={set('country')} options={opts('countries', facets?.countries, (v) => COUNTRY_FA[v] ?? v)} />
        <Select label="شهر" value={value.city} onChange={set('city')} options={opts('cities', facets?.cities, (v) => CITY_FA[v] ?? v)} />
        <Select label="مدت تحصیل" value={value.studyPeriod} onChange={set('studyPeriod')} options={opts('studyPeriods', facets?.studyPeriods, (v) => `${v} سال`)} />
        <Select label="واحد پول" value={value.currency} onChange={set('currency')} options={opts('currencies', facets?.currencies, (v) => v)} />
      </div>

      {more && (
        <div className="grid grid-cols-1 gap-x-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <Select label="ترم" value={value.term} onChange={set('term')} options={opts('terms', facets?.terms, termFa)} />
          <Select label="وضعیت ثبت‌نام" value={value.availability} onChange={set('availability')} options={opts('availabilities', facets?.availabilities, (v) => AVAIL_FA[v] ?? v)} />
          <Field label="حداقل شهریه سالانه (دلار)" type="number" min={0} ltr placeholder={range ? String(range.min) : ''} value={value.minTuition} onChange={set('minTuition')} />
          <Field label="حداکثر شهریه سالانه (دلار)" type="number" min={0} ltr placeholder={range ? String(range.max) : ''} value={value.maxTuition} onChange={set('maxTuition')} />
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

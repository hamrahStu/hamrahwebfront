'use client';
import { useState } from 'react';
import { ApplyButton } from '@/components/ApplyButton';
import { A, Badge, Button, Card, ErrorBox, Field, Loading, Pager, Select } from '@/components/ui';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

const LIMIT = 10;
// Every filter the page can use (values are query-string parameters of GET /api/programs).
const empty = {
  q: '', institutionId: '', campus: '', qualification: '', language: '', studyPeriod: '',
  term: '', availability: '', minTuition: '', maxTuition: '',
};
type Filters = typeof empty;

/** The language box mixes two kinds of choice: "g:English" (any program that includes English) and "e:30% English" (exactly this value). */
function toParams(f: Filters, page: number) {
  const qs = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
  const { language, ...rest } = f;
  Object.entries(rest).forEach(([k, v]) => v && qs.set(k, v));
  if (language.startsWith('g:')) qs.set('languageGroup', language.slice(2));
  else if (language.startsWith('e:')) qs.set('language', language.slice(2));
  return qs;
}

export default function ProgramsPage() {
  const [form, setForm] = useState<Filters>(empty);       // what the user is typing
  const [applied, setApplied] = useState<Filters>(empty); // what was searched
  const [page, setPage] = useState(1);

  const filters = useApi<Obj>('/programs/filters', false);
  const universities = useApi<Obj[]>('/universities', false);
  const list = useApi<Obj>(`/programs?${toParams(applied, page)}`, false);

  const set = (k: keyof Filters) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });
  const counts: Obj = filters.data?.counts ?? {};
  const withCount = (group: string, values?: string[], suffix = '') =>
    [{ value: '', label: '(any)' }, ...(values ?? []).map((v) => ({ value: v, label: `${v}${suffix} (${counts[group]?.[v] ?? 0})` }))];

  const university = universities.data?.find((u) => String(u.institutionId) === form.institutionId);
  const campusOptions = [{ value: '', label: '(any)' }, ...(university?.campuses ?? []).map((c: string) => ({ value: c, label: c }))];
  const languageOptions = [
    { value: '', label: '(any)' },
    ...(filters.data?.languageGroups ?? []).map((g: string) => ({ value: `g:${g}`, label: `${g} — any program that includes it (${counts.languageGroups?.[g] ?? 0})` })),
    ...(filters.data?.languages ?? []).map((l: string) => ({ value: `e:${l}`, label: `Exactly: ${l} (${counts.languages?.[l] ?? 0})` })),
  ];
  const range = filters.data?.tuitionRange;
  const activeCount = Object.values(applied).filter(Boolean).length;
  const search = () => { setApplied(form); setPage(1); };

  return (
    <>
      <h1 className="mb-3 text-xl font-bold">Programs</h1>
      <Card title={`Filters${activeCount ? ` · ${activeCount} active` : ''}`}>
        <form className="grid grid-cols-2 gap-x-3 md:grid-cols-3" onSubmit={(e) => { e.preventDefault(); search(); }}>
          <Field label="Program title contains" value={form.q} onChange={set('q')} />
          <Select label="University" value={form.institutionId}
            onChange={(e) => setForm({ ...form, institutionId: e.target.value, campus: '' })}
            options={[{ value: '', label: '(any)' }, ...(universities.data ?? []).map((u) => ({ value: String(u.institutionId), label: `${u.name} (${u.programCount})` }))]} />
          <Select label={form.institutionId ? 'Campus' : 'Campus (choose a university first)'} value={form.campus} onChange={set('campus')} disabled={!form.institutionId} options={campusOptions} />
          <Select label="Degree level" value={form.qualification} onChange={set('qualification')} options={withCount('qualifications', filters.data?.qualifications)} />
          <Select label="Language of instruction" value={form.language} onChange={set('language')} options={languageOptions} />
          <Select label="Study period (years)" value={form.studyPeriod} onChange={set('studyPeriod')} options={withCount('studyPeriods', filters.data?.studyPeriods)} />
          <Select label="Term" value={form.term} onChange={set('term')} options={withCount('terms', filters.data?.terms)} />
          <Select label="Availability" value={form.availability} onChange={set('availability')} options={withCount('availabilities', filters.data?.availabilities)} />
          <div className="grid grid-cols-2 gap-x-2">
            <Field label="Min price (USD/yr)" type="number" min={0} placeholder={range ? String(range.min) : ''} value={form.minTuition} onChange={set('minTuition')} />
            <Field label="Max price (USD/yr)" type="number" min={0} placeholder={range ? String(range.max) : ''} value={form.maxTuition} onChange={set('maxTuition')} />
          </div>
          <div className="col-span-2 flex items-center gap-2 pb-1 md:col-span-3">
            <Button>Search</Button>
            <Button type="button" ghost onClick={() => { setForm(empty); setApplied(empty); setPage(1); }}>Reset</Button>
            <span className="text-xs text-zinc-500">Price = discounted tuition when set, otherwise the standard tuition. Term, availability and price are matched on the same term.</span>
          </div>
        </form>
      </Card>

      <ErrorBox error={list.error} />
      {list.loading && <Loading />}
      {list.data && (
        <>
          <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-100 text-xs uppercase text-zinc-500">
                <tr><th className="p-2">Program</th><th className="p-2">University</th><th className="p-2">Level</th><th className="p-2">Language</th><th className="p-2">Terms</th><th className="p-2" /></tr>
              </thead>
              <tbody>
                {list.data.data.map((p: Obj) => {
                  const open = (p.pricing ?? []).some((x: Obj) => x.availability === 'Available');
                  return (
                    <tr key={p.program_id} className="border-t border-zinc-100 align-top">
                      <td className="p-2"><A href={`/programs/${p.program_id}`}>{p.title}</A><div className="text-xs text-zinc-400">#{p.program_id}</div></td>
                      <td className="p-2">{p.institution}<div className="text-xs text-zinc-400">{p.campus_name}</div></td>
                      <td className="p-2">{p.qualification}</td>
                      <td className="p-2">{p.instruction_language}</td>
                      <td className="space-y-1 p-2">
                        {(p.pricing ?? []).map((x: Obj) => <div key={x.priceId}><Badge value={x.availability} /> <span className="text-xs">{x.academicTerm}</span></div>)}
                      </td>
                      <td className="p-2"><ApplyButton programId={p.program_id} disabled={!open} /></td>
                    </tr>
                  );
                })}
                {list.data.data.length === 0 && <tr><td className="p-4 text-zinc-500" colSpan={6}>No programs match.</td></tr>}
              </tbody>
            </table>
          </div>
          <Pager page={page} limit={LIMIT} total={list.data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}

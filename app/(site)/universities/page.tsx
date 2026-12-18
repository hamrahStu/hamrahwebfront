'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { btn, btnGhost, Empty, ErrorBox, Loading, PageHeader, Pager, Select } from '@/components/ui';
import { UniversityMark } from '@/components/ProgramCard';
import { IconGlobe, IconPin, IconSearch } from '@/components/icons';
import { websiteLink } from '@/lib/fa';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

const LIMIT = 12;

export default function UniversitiesPage() {
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [page, setPage] = useState(1);
  useEffect(() => { const t = setTimeout(() => { setQ(text); setPage(1); }, 400); return () => clearTimeout(t); }, [text]);

  const facets = useApi<Obj>('/universities/filters', false);
  const qs = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
  if (q) qs.set('q', q); if (city) qs.set('city', city); if (country) qs.set('country', country);
  const list = useApi<Obj>(`/universities?${qs}`, false);
  const opts = (items: Obj[] | undefined, all: string) => [{ value: '', label: all }, ...(items ?? []).map((i) => ({ value: i.value as string, label: `${i.value} (${i.count})` }))];

  return (
    <>
      <PageHeader title="دانشگاه‌ها" sub="اطلاعات ثبت‌نام، مدارک، ودیعه، پرداخت و شرایط هر دانشگاه را ببینید." />
      <section className="mb-6 rounded-[28px] border border-rose-200/60 bg-white/80 p-5 shadow-[0_10px_40px_rgba(30,40,80,0.06)] backdrop-blur">
        <div className="grid gap-x-4 gap-y-1 sm:grid-cols-3">
          <div className="mb-4 text-sm">
            <label htmlFor="uni-q" className="mb-1.5 block text-xs font-bold text-slate-500">نام دانشگاه</label>
            <div className="relative">
              <IconSearch className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="uni-q" value={text} onChange={(e) => setText(e.target.value)} placeholder="مثلاً Beykent…" dir="ltr"
                className="h-12 w-full rounded-full border border-slate-200 bg-white/90 pl-5 pr-11 text-right text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10" />
            </div>
          </div>
          <Select label="شهر" value={city} onChange={(e) => { setCity(e.target.value); setPage(1); }} options={opts(facets.data?.cities, 'همه شهرها')} />
          <Select label="کشور" value={country} onChange={(e) => { setCountry(e.target.value); setPage(1); }} options={opts(facets.data?.countries, 'همه کشورها')} />
        </div>
      </section>

      <ErrorBox error={list.error} />
      {list.loading && !list.data && <Loading />}
      {list.data && (
        <>
          <p className="mb-4 text-sm font-semibold text-muted">{list.data.total.toLocaleString('en-US')} دانشگاه پیدا شد</p>
          {list.data.data.length === 0 ? <Empty>دانشگاهی با این فیلترها پیدا نشد.</Empty> : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {list.data.data.map((u: Obj) => {
                const site = websiteLink(u.official_site);
                return (
                  <article key={u.univ_key} className="flex flex-col rounded-[28px] border border-rose-200/60 bg-white/85 p-5 shadow-[0_10px_40px_rgba(30,40,80,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_50px_rgba(214,39,56,0.12)]">
                    <div className="flex items-center gap-4">
                      <UniversityMark name={u.institution_name} id={u.has_logo ? u.univ_key : null} logoV={u.logo_v} size="h-20 w-28 shrink-0" />
                      <div className="min-w-0">
                        <h2 className="text-sm font-extrabold leading-6 tracking-wide" dir="ltr">{u.institution_name}</h2>
                        {u.name_fa && <div className="truncate text-xs text-muted">{u.name_fa}</div>}
                      </div>
                    </div>
                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                      <div className="flex items-center gap-2"><IconPin className="h-4 w-4 text-brand" />{[u.municipality_name, u.nation_name].filter(Boolean).join('، ') || '—'}</div>
                      {site && <a href={site.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-brand hover:underline" dir="ltr"><IconGlobe className="h-4 w-4" />{site.label}</a>}
                    </div>
                    <div className="mt-4 rounded-2xl bg-brand-soft px-4 py-2 text-xs font-bold text-brand">{u.programs_count.toLocaleString('en-US')} برنامهٔ تحصیلی</div>
                    <div className="mt-auto flex flex-wrap gap-2 pt-5">
                      <Link href={`/universities/${u.univ_key}`} className={btn}>مشاهدهٔ جزئیات</Link>
                      {u.programs_count > 0 && <Link href={`/programs?institutionId=${u.univ_key}`} className={btnGhost}>برنامه‌ها</Link>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          <Pager page={page} limit={LIMIT} total={list.data.total} onPage={(n) => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
        </>
      )}
    </>
  );
}

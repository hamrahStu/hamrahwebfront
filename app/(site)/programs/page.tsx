'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Empty, ErrorBox, Loading, Pager, PageHeader } from '@/components/ui';
import { ProgramCard } from '@/components/ProgramCard';
import { ProgramFilters } from '@/components/ProgramFilters';
import { EMPTY_FILTERS, activeCount, toQuery, type Filters } from '@/lib/programs';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

const LIMIT = 50;

// /programs?institutionId=6 (the link from a university page) starts with that university chosen.
function ProgramsInner() {
  const params = useSearchParams();
  const id = params.get('institutionId');
  // /programs?q=پزشکی&qualification=Bachelor&city=Istanbul&language=g:English (links from the home page)
  const many = (k: string) => params.getAll(k).map((v) => v.trim().slice(0, 80)).filter(Boolean).slice(0, 10);
  const start: Filters = {
    ...EMPTY_FILTERS,
    institutionId: id && /^\d+$/.test(id) ? [id] : [],
    q: many('q').map((v) => (v.startsWith('p:') || v.startsWith('text:') ? v : `text:${v}`)),
    qualification: many('qualification'), city: many('city'), language: many('language'), availability: many('availability'),
  };
  const [filters, setFilters] = useState<Filters>(start); // what the user sees in the form
  const [applied, setApplied] = useState<Filters>(start); // what is searched (title text is delayed while typing)
  const [page, setPage] = useState(1);

  useEffect(() => {
    // the price boxes wait a moment while typing; the list boxes apply at once
    const t = setTimeout(() => { setApplied(filters); setPage(1); }, filters.minTuition !== applied.minTuition || filters.maxTuition !== applied.maxTuition ? 450 : 0);
    return () => clearTimeout(t);
  }, [filters, applied.minTuition, applied.maxTuition]);

  const facets = useApi<Obj>('/programs/filters', false);
  const unis = useApi<Obj[]>('/programs-universities', false);
  const english = useApi<Obj>('/universities?limit=100', false); // English names, so "beykent" finds the Persian-named university too
  const universities = unis.data?.map((u) => ({ ...u, en: english.data?.data.find((x: Obj) => x.univ_key === u.institutionId)?.institution_name }));
  // Smart filters: per box, how many programs each value gives with the OTHER boxes applied.
  // With no filter chosen the numbers are the global ones already in /programs/filters: no extra request.
  const live = useApi<Obj>(activeCount(applied) > 0 ? `/programs/facets?${toQuery(applied, 1, 1)}` : null, false, true);
  const list = useApi<Obj>(`/programs?${toQuery(applied, page, LIMIT)}`, false, true);

  return (
    <>
      <PageHeader title="رشته‌ها" sub="در هر فیلتر می‌توانید چند مورد را انتخاب کنید یا تایپ کنید تا پیدا شود. برای ترم باز، همین‌جا درخواست بدهید." />
      <ProgramFilters value={filters} onChange={setFilters} facets={facets.data} live={activeCount(applied) > 0 ? live.data : undefined} universities={universities} />
      <ErrorBox error={list.error} />
      {list.loading && !list.data && <Loading />}
      {list.data && (
        <div className={`transition-opacity ${list.refreshing ? 'opacity-60' : ''}`}>
          <p className="mb-4 text-sm font-semibold text-muted">{list.data.total.toLocaleString('en-US')} رشته پیدا شد</p>
          {list.data.data.length === 0 ? <Empty>رشته‌ای با این فیلترها پیدا نشد. فیلترها را کمتر کنید.</Empty>
            : list.data.data.map((p: Obj) => <ProgramCard key={p.program_id} p={p} />)}
          <Pager page={page} limit={LIMIT} total={list.data.total} onPage={(n) => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
        </div>
      )}
    </>
  );
}

// Reading the URL needs a Suspense boundary under Cache Components.
export default function ProgramsPage() {
  return <Suspense fallback={<Loading />}><ProgramsInner /></Suspense>;
}

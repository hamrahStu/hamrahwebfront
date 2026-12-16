'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Empty, ErrorBox, Loading, Pager, PageHeader } from '@/components/ui';
import { ProgramCard } from '@/components/ProgramCard';
import { ProgramFilters } from '@/components/ProgramFilters';
import { EMPTY_FILTERS, toQuery, type Filters } from '@/lib/programs';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

const LIMIT = 10;

// /programs?institutionId=6 (the link from a university page) starts with that university chosen.
function ProgramsInner() {
  const id = useSearchParams().get('institutionId');
  const start: Filters = { ...EMPTY_FILTERS, institutionId: id && /^\d+$/.test(id) ? id : '' };
  const [filters, setFilters] = useState<Filters>(start); // what the user sees in the form
  const [applied, setApplied] = useState<Filters>(start); // what is searched (title text is delayed while typing)
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => { setApplied(filters); setPage(1); }, filters.q !== applied.q || filters.minTuition !== applied.minTuition || filters.maxTuition !== applied.maxTuition ? 450 : 0);
    return () => clearTimeout(t);
  }, [filters, applied.q, applied.minTuition, applied.maxTuition]);

  const facets = useApi<Obj>('/programs/filters', false);
  const universities = useApi<Obj[]>('/programs-universities', false);
  const list = useApi<Obj>(`/programs?${toQuery(applied, page, LIMIT)}`, false);

  return (
    <>
      <PageHeader title="برنامه‌های تحصیلی" sub="بر اساس دانشگاه، رشته، مقطع و زبان جستجو کنید و برای ترم باز، همین‌جا درخواست بدهید." />
      <ProgramFilters value={filters} onChange={setFilters} facets={facets.data} universities={universities.data} />
      <ErrorBox error={list.error} />
      {list.loading && !list.data && <Loading />}
      {list.data && (
        <>
          <p className="mb-4 text-sm font-semibold text-muted">{list.data.total.toLocaleString('en-US')} برنامه پیدا شد</p>
          {list.data.data.length === 0 ? <Empty>برنامه‌ای با این فیلترها پیدا نشد. فیلترها را کمتر کنید.</Empty>
            : list.data.data.map((p: Obj) => <ProgramCard key={p.program_id} p={p} />)}
          <Pager page={page} limit={LIMIT} total={list.data.total} onPage={(n) => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
        </>
      )}
    </>
  );
}

// Reading the URL needs a Suspense boundary under Cache Components.
export default function ProgramsPage() {
  return <Suspense fallback={<Loading />}><ProgramsInner /></Suspense>;
}

'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Empty, ErrorBox, Loading, PageHeader, Pager } from '@/components/ui';
import { IconBook, IconClock, IconSearch } from '@/components/icons';
import { coverUrl, dateFa } from '@/lib/articles';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

const LIMIT = 9;

export default function ArticlesPage() {
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  useEffect(() => { const t = setTimeout(() => { setQ(text); setPage(1); }, 400); return () => clearTimeout(t); }, [text]);

  const cats = useApi<Obj>('/articles/categories', false);
  const qs = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
  if (q) qs.set('q', q); if (category) qs.set('category', category);
  const list = useApi<Obj>(`/articles?${qs}`, false);
  const catList: Obj[] = cats.data?.data ?? [];
  const chip = (on: boolean) => `rounded-full border px-4 py-2 text-sm font-bold transition ${on ? 'border-brand bg-brand text-white shadow-[0_8px_20px_rgba(214,39,56,0.25)]' : 'border-slate-200 bg-white text-slate-600 hover:border-brand/40 hover:text-brand'}`;

  return (
    <>
      <PageHeader title="مقالات" sub="راهنماهای کاربردی برای تحصیل در ترکیه، از انتخاب دانشگاه تا اقامت و هزینه‌ها." />
      <section className="mb-6 rounded-[28px] border border-rose-200/60 bg-white/80 p-5 shadow-[0_10px_40px_rgba(30,40,80,0.06)] backdrop-blur">
        <div className="relative">
          <IconSearch className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="جستجو در مقاله‌ها…" aria-label="جستجو در مقاله‌ها"
            className="h-12 w-full rounded-full border border-slate-200 bg-white/90 pe-5 ps-11 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10" />
        </div>
        {catList.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={chip(category === '')} onClick={() => { setCategory(''); setPage(1); }}>همه</button>
            {catList.map((c) => (
              <button key={c.slug} type="button" className={chip(category === c.slug)} onClick={() => { setCategory(c.slug); setPage(1); }}>{c.name}</button>
            ))}
          </div>
        )}
      </section>

      <ErrorBox error={list.error} />
      {list.loading && !list.data && <Loading />}
      {list.data && (list.data.data.length === 0 ? <Empty>{q || category ? 'مقاله‌ای با این فیلترها پیدا نشد.' : 'هنوز مقاله‌ای منتشر نشده است.'}</Empty> : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.data.data.map((a: Obj) => (
            <article key={a.id} className="group flex flex-col overflow-hidden rounded-[28px] border border-rose-200/60 bg-white/85 shadow-[0_10px_40px_rgba(30,40,80,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_50px_rgba(214,39,56,0.12)]">
              <Link href={`/articles/${encodeURIComponent(a.slug)}`} className="block aspect-[16/9] overflow-hidden bg-navy">
                {a.has_cover
                  // eslint-disable-next-line @next/next/no-img-element -- our own API, already sized
                  ? <img src={coverUrl(a.id, a.cover_v, 640)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  : <span className="grid h-full w-full place-items-center text-white/30"><IconBook className="h-14 w-14" /></span>}
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                  {a.category && <span className="rounded-full bg-brand-soft px-3 py-1 font-bold text-brand">{a.category.name}</span>}
                  <span>{dateFa(a.published_at)}</span>
                  <span className="inline-flex items-center gap-1"><IconClock className="h-3.5 w-3.5" />{Number(a.reading_minutes).toLocaleString('en-US')} دقیقه مطالعه</span>
                </div>
                <h2 className="text-base font-extrabold leading-7"><Link href={`/articles/${encodeURIComponent(a.slug)}`} className="hover:text-brand">{a.title}</Link></h2>
                {a.summary && <p className="mt-2 line-clamp-3 text-sm leading-7 text-slate-600">{a.summary}</p>}
                <Link href={`/articles/${encodeURIComponent(a.slug)}`} className="mt-auto pt-4 text-sm font-bold text-brand hover:underline">ادامه مطلب ←</Link>
              </div>
            </article>
          ))}
        </div>
      ))}
      {list.data && <Pager page={page} limit={LIMIT} total={list.data.total} onPage={(n) => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}
    </>
  );
}

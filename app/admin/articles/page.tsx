'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button, Card, Empty, ErrorBox, Field, Loading, PageHeader, Pager, Select, TableWrap, th, btn } from '@/components/ui';
import { ApiError, api } from '@/lib/api';
import { coverUrl, dateFa } from '@/lib/articles';
import { faMessage } from '@/lib/errors';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

const LIMIT = 20;
const fail = (e: unknown) => (e instanceof ApiError ? e.message : faMessage(String(e)));

function Categories() {
  const cats = useApi<Obj>('/admin/article-categories');
  const [list, setList] = useState<Obj[] | null>(null);
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  // the list is cached by the browser for a minute, so changes are applied to a local copy as well
  const rows: Obj[] = list ?? cats.data?.data ?? [];

  async function add() {
    setBusy(true); setErr('');
    try { const c = await api<Obj>('/admin/article-categories', { method: 'POST', json: { name } }); setList([...rows, { ...c, articles: 0 }]); setName(''); }
    catch (e) { setErr(fail(e)); } finally { setBusy(false); }
  }
  async function rename(c: Obj) {
    const next = window.prompt('نام جدید دسته‌بندی', c.name)?.trim();
    if (!next || next === c.name) return;
    setErr('');
    try { await api(`/admin/article-categories/${c.id}`, { method: 'PATCH', json: { name: next } }); setList(rows.map((r) => (r.id === c.id ? { ...r, name: next } : r))); }
    catch (e) { setErr(fail(e)); }
  }
  async function remove(c: Obj) {
    if (!confirm(`دسته‌بندی «${c.name}» حذف شود؟ مقاله‌های آن حذف نمی‌شوند.`)) return;
    setErr('');
    try { await api(`/admin/article-categories/${c.id}`, { method: 'DELETE' }); setList(rows.filter((r) => r.id !== c.id)); }
    catch (e) { setErr(fail(e)); }
  }

  return (
    <Card title="دسته‌بندی‌ها">
      <ErrorBox error={err || cats.error} />
      <div className="mb-4 flex flex-wrap gap-2">
        {rows.length === 0 && <span className="text-sm text-muted">هنوز دسته‌بندی‌ای ساخته نشده است.</span>}
        {rows.map((c) => (
          <span key={c.id} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 ps-4 pe-2 text-sm font-semibold">
            {c.name} <span className="text-xs text-muted">({Number(c.articles).toLocaleString('en-US')})</span>
            <button type="button" onClick={() => void rename(c)} className="rounded-full px-2 text-xs font-bold text-brand hover:bg-brand-soft">ویرایش</button>
            <button type="button" onClick={() => void remove(c)} className="rounded-full px-2 text-xs font-bold text-red-600 hover:bg-red-50">حذف</button>
          </span>
        ))}
      </div>
      <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); if (name.trim().length >= 2) void add(); }}>
        <div className="min-w-56 flex-1"><Field label="دسته‌بندی جدید" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="مثلاً راهنمای اقامت" /></div>
        <Button type="submit" className="mb-4" disabled={busy || name.trim().length < 2}>افزودن</Button>
      </form>
    </Card>
  );
}

export default function AdminArticlesPage() {
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [err, setErr] = useState('');
  const [gone, setGone] = useState<string[]>([]);
  useEffect(() => { const t = setTimeout(() => { setQ(text); setPage(1); }, 400); return () => clearTimeout(t); }, [text]);

  const qs = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
  if (q) qs.set('q', q); if (status) qs.set('status', status);
  const list = useApi<Obj>(`/admin/articles?${qs}`);
  const rows: Obj[] = (list.data?.data ?? []).filter((a: Obj) => !gone.includes(a.id));

  async function remove(a: Obj) {
    if (!confirm(`مقاله «${a.title}» برای همیشه حذف شود؟`)) return;
    setErr('');
    try { await api(`/admin/articles/${a.id}`, { method: 'DELETE' }); setGone((g) => [...g, a.id]); }
    catch (e) { setErr(fail(e)); }
  }

  return (
    <>
      <PageHeader title="مقالات" sub="مقاله‌ها را بنویسید، پیش‌نویس کنید یا منتشر کنید. مقاله‌های منتشرشده در بخش «مقالات» سایت دیده می‌شوند." right={<Link href="/admin/articles/new" className={btn}>+ مقاله جدید</Link>} />
      <Categories />
      <Card>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Field label="جستجو در عنوان و خلاصه" value={text} onChange={(e) => setText(e.target.value)} />
          <Select label="وضعیت" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} options={[{ value: '', label: 'همه' }, { value: 'published', label: 'منتشر شده' }, { value: 'draft', label: 'پیش‌نویس' }]} />
        </div>
      </Card>
      <ErrorBox error={err || list.error} />
      {list.loading && !list.data && <Loading />}
      {list.data && (rows.length === 0 ? <Empty>مقاله‌ای پیدا نشد. با «مقاله جدید» اولین مقاله را بنویسید.</Empty> : (
        <TableWrap>
          <table className="w-full text-sm">
            <thead><tr><th className={th}>مقاله</th><th className={th}>دسته‌بندی</th><th className={th}>وضعیت</th><th className={th}>تاریخ انتشار</th><th className={th} /></tr></thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="border-t border-slate-100 hover:bg-rose-50/40">
                  <td className="p-3">
                    <Link href={`/admin/articles/${a.id}`} className="flex items-center gap-3 font-bold hover:text-brand">
                      {a.has_cover
                        // eslint-disable-next-line @next/next/no-img-element -- our own API, already sized
                        ? <img src={coverUrl(a.id, a.cover_v, 128)} alt="" className="h-12 w-20 shrink-0 rounded-xl border border-slate-200 object-cover" />
                        : <span className="grid h-12 w-20 shrink-0 place-items-center rounded-xl bg-slate-100 text-[10px] text-muted">بدون کاور</span>}
                      <span className="line-clamp-2">{a.title}</span>
                    </Link>
                  </td>
                  <td className="p-3 text-slate-600">{a.category?.name ?? '—'}</td>
                  <td className="p-3">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${a.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{a.status === 'published' ? 'منتشر شده' : 'پیش‌نویس'}</span>
                  </td>
                  <td className="p-3 text-slate-600">{dateFa(a.published_at) || '—'}</td>
                  <td className="whitespace-nowrap p-3 text-end">
                    <Link href={`/admin/articles/${a.id}`} className="text-xs font-bold text-brand hover:underline">ویرایش</Link>
                    <button type="button" onClick={() => void remove(a)} className="ms-4 text-xs font-bold text-red-600 hover:underline">حذف</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      ))}
      {list.data && <Pager page={page} limit={LIMIT} total={list.data.total} onPage={(n) => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}
    </>
  );
}

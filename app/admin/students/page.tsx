'use client';
import { useState } from 'react';
import Link from 'next/link';
import { A, Button, Card, Empty, ErrorBox, Field, Loading, PageHeader, Pager } from '@/components/ui';
import { api } from '@/lib/api';
import { FIELD_FA, detailValue } from '@/lib/fa';
import { Badge } from '@/components/ui';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

export default function StudentsPage() {
  const [q, setQ] = useState('');
  const [applied, setApplied] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Obj | null>(null);
  const qs = new URLSearchParams({ page: String(page), limit: '15' });
  if (applied) qs.set('q', applied);
  const list = useApi<Obj>(`/admin/students?${qs}`);
  return (
    <>
      <PageHeader title="دانشجویان" />
      <Card>
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setApplied(q); setPage(1); }}>
          <div className="w-72"><Field label="نام شامل" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="mb-4"><Button>جستجو</Button></div>
        </form>
      </Card>
      <ErrorBox error={list.error} />{list.loading && <Loading />}
      <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        {list.data && (
          <div>
            {list.data.data.length === 0 ? <Empty>دانشجویی پیدا نشد.</Empty> : (
              <ul className="divide-y divide-slate-100 rounded-3xl border border-rose-200/60 bg-white/80 text-sm">
                {list.data.data.map((s: Obj) => (
                  <li key={s.id} className="flex items-center justify-between gap-3 p-4">
                    <span dir="auto"><b>{s.full_name || 'بدون نام'}</b> <span className="text-muted" dir="ltr">{s.phone}</span></span>
                    <button className="font-bold text-brand" onClick={async () => setDetail(await api<Obj>(`/admin/students/${s.id}`))}>مشاهده</button>
                  </li>
                ))}
              </ul>
            )}
            <Pager page={page} limit={15} total={list.data.total} onPage={setPage} />
          </div>
        )}
        {detail && (
          <Card title={detail.profile.full_name ?? 'دانشجو'} right={<button className="text-sm font-semibold text-muted" onClick={() => setDetail(null)}>بستن</button>}>
            <p className="mb-4 text-sm text-muted" dir="ltr" style={{ textAlign: 'right' }}>{detail.email}</p>
            <h3 className="mb-2 text-sm font-extrabold">درخواست‌ها</h3>
            {detail.applications.length === 0 && <p className="text-sm text-muted">درخواست ارسال‌شده‌ای ندارد.</p>}
            {detail.applications.map((a: Obj) => (
              <p key={a.id} className="flex items-center justify-between gap-2 border-b border-slate-100 py-2 text-sm"><Link href={`/admin/applications/${a.id}`} className="font-bold text-brand" dir="auto">{a.programs?.title}</Link><Badge value={a.status} /></p>
            ))}
            <h3 className="mb-2 mt-5 text-sm font-extrabold">اطلاعات ثبت‌شده</h3>
            {detail.details ? (
              <dl>{Object.entries(detail.details).filter(([k]) => FIELD_FA[k]).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 border-b border-slate-100 py-2 text-sm"><dt className="text-muted">{FIELD_FA[k]}</dt><dd className="font-bold" dir="auto">{detailValue(v)}</dd></div>
              ))}</dl>
            ) : <p className="text-sm text-muted">هنوز اطلاعاتی ثبت نکرده است.</p>}
          </Card>
        )}
      </div>
      <p className="mt-4 text-sm"><A href="/admin">← نمای کلی</A></p>
    </>
  );
}

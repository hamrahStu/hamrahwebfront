'use client';
import Link from 'next/link';
import { A, Badge, btn, Card, Empty, ErrorBox, Loading, PageHeader, Stat } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { fmtDateTime, termFa } from '@/lib/fa';
import { tr } from '@/lib/translations';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

export default function Dashboard() {
  const { user } = useAuth();
  const apps = useApi<Obj[]>('/applications');
  const notes = useApi<Obj>('/notifications');
  const list = apps.data ?? [];
  const count = (f: (a: Obj) => boolean) => list.filter(f).length;
  return (
    <>
      <PageHeader title={`سلام ${user?.fullName ?? ''} 👋`} sub="خلاصهٔ وضعیت درخواست‌های شما"
        right={<Link href="/programs" className={btn}>+ درخواست جدید</Link>} />
      <ErrorBox error={apps.error ?? notes.error} />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="کل درخواست‌ها" value={list.length} />
        <Stat label="پیش‌نویس (ناتمام)" value={count((a) => a.status === 'draft')} />
        <Stat label="نیازمند اقدام شما" value={count((a) => a.status === 'documents_required')} tone="brand" />
        <Stat label="اعلان خوانده‌نشده" value={notes.data?.unread ?? 0} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="آخرین درخواست‌ها" right={<A href="/applications">همه</A>}>
          {apps.loading && <Loading />}
          {!apps.loading && list.length === 0 && <Empty>هنوز درخواستی ندارید. یک برنامه پیدا کنید و «ثبت درخواست» را بزنید.</Empty>}
          <ul className="divide-y divide-slate-100">
            {list.slice(0, 4).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <Link href={`/applications/${a.id}`} className="block truncate font-bold hover:text-brand" dir="auto">{tr('title', a.programs?.title) || `برنامه ${a.program_id}`}</Link>
                  <div className="truncate text-xs text-muted" dir="auto">{a.programs?.institution} · {termFa(a.academic_term)}</div>
                </div>
                <Badge value={a.status} />
              </li>
            ))}
          </ul>
        </Card>

        <Card title="آخرین اعلان‌ها" right={<A href="/notifications">همه</A>}>
          {notes.loading && <Loading />}
          {!notes.loading && (notes.data?.data.length ?? 0) === 0 && <Empty>اعلانی ندارید.</Empty>}
          <ul className="divide-y divide-slate-100">
            {notes.data?.data.slice(0, 4).map((n: Obj) => (
              <li key={n.id} className={`py-3 text-sm ${n.read_at ? 'text-slate-400' : ''}`}>
                <div className="flex items-center justify-between gap-3"><b>{n.title}</b><span className="shrink-0 text-xs">{fmtDateTime(n.created_at)}</span></div>
                <p>{n.body}</p>
                {n.application_id && <Link href={`/applications/${n.application_id}`} className="text-xs font-semibold text-brand">باز کردن درخواست</Link>}
              </li>
            ))}
          </ul>
          {notes.data?.unread > 0 && (
            <button className="mt-3 text-xs font-semibold text-brand" onClick={async () => { await api('/notifications/read-all', { method: 'POST' }); notes.reload(); }}>علامت‌گذاری همه به‌عنوان خوانده‌شده</button>
          )}
        </Card>
      </div>
    </>
  );
}

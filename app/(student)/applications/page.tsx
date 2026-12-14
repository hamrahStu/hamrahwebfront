'use client';
import Link from 'next/link';
import { Badge, btn, Card, Empty, ErrorBox, Loading, PageHeader } from '@/components/ui';
import { QUAL_FA, fmtDate, termFa } from '@/lib/fa';
import { tr } from '@/lib/translations';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

export default function MyApplications() {
  const apps = useApi<Obj[]>('/applications');
  return (
    <>
      <PageHeader title="درخواست‌های من" sub="پیش‌نویس‌ها و درخواست‌های ارسال‌شده" right={<Link href="/programs" className={btn}>+ درخواست جدید</Link>} />
      <ErrorBox error={apps.error} />
      {apps.loading && <Loading />}
      {apps.data?.length === 0 && <Empty>هنوز درخواستی ندارید.</Empty>}
      {apps.data?.map((a) => (
        <Card key={a.id} className="!mb-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <Link href={`/applications/${a.id}`} className="text-lg font-extrabold hover:text-brand" dir="auto">{tr('title', a.programs?.title) || `برنامه ${a.program_id}`}</Link>
              <p className="mt-1 text-sm text-muted" dir="auto">{a.programs?.institution} · {QUAL_FA[a.programs?.qualification] ?? a.programs?.qualification} · {termFa(a.academic_term)}</p>
              <p className="mt-1 text-xs text-slate-400">ایجاد: {fmtDate(a.created_at)}{a.submitted_at ? ` · ارسال: ${fmtDate(a.submitted_at)}` : ''}</p>
            </div>
            <div className="flex items-center gap-4">
              {a.status === 'draft' && (
                <div className="w-40"><div className="mb-1 text-xs text-muted">مرحلهٔ {a.current_step} از ۶</div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand" style={{ width: `${(a.current_step / 6) * 100}%` }} /></div></div>
              )}
              <Badge value={a.status} />
              <Link href={`/applications/${a.id}`} className="rounded-full bg-brand-soft px-4 py-2 text-sm font-bold text-brand">{a.status === 'draft' ? 'ادامه' : 'مشاهده'}</Link>
            </div>
          </div>
        </Card>
      ))}
    </>
  );
}

'use client';
import Link from 'next/link';
import { A, Badge, Card, Empty, ErrorBox, Loading, PageHeader, Stat, TableWrap, th } from '@/components/ui';
import { fmtDateTime, termFa } from '@/lib/fa';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

export default function AdminHome() {
  const { data, error, loading } = useApi<Obj>('/admin/overview');
  return (
    <>
      <PageHeader title="نمای کلی" sub="وضعیت سامانه در یک نگاه" />
      <ErrorBox error={error} />
      {loading && <Loading />}
      {data && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
            <Stat label="برنامه در کاتالوگ" value={data.programs.toLocaleString('en-US')} />
            <Stat label="دانشجو" value={data.students} />
            <Stat label="مدیر" value={data.admins} />
            <Stat label="مدرک در انتظار بررسی" value={data.documents_to_review} tone="brand" />
            <Stat label="ایمپورت در انتظار تأیید" value={data.pending_imports} />
          </div>

          <Card title="درخواست‌ها بر اساس وضعیت" right={<A href="/admin/applications">مشاهدهٔ فهرست</A>}>
            <div className="flex flex-wrap gap-4">
              {Object.entries(data.applications as Record<string, number>).map(([status, n]) => (
                <span key={status} className="flex items-center gap-2 text-sm"><Badge value={status} /><b>{n}</b></span>
              ))}
            </div>
          </Card>

          <Card title="آخرین فعالیت‌ها">
            {data.recent_applications.length === 0 ? <Empty>هنوز درخواست ارسال‌شده‌ای نیست.</Empty> : (
              <TableWrap>
                <table className="w-full text-sm">
                  <thead><tr><th className={th}>شناسهٔ برنامه</th><th className={th}>ترم</th><th className={th}>وضعیت</th><th className={th}>آخرین تغییر</th><th className={th} /></tr></thead>
                  <tbody>
                    {data.recent_applications.map((a: Obj) => (
                      <tr key={a.id} className="border-t border-slate-100">
                        <td className="p-3">{a.program_id}</td><td className="p-3">{termFa(a.academic_term)}</td><td className="p-3"><Badge value={a.status} /></td>
                        <td className="p-3 text-xs text-muted">{fmtDateTime(a.updated_at)}</td>
                        <td className="p-3"><Link href={`/admin/applications/${a.id}`} className="font-bold text-brand">بررسی</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            )}
          </Card>

          <Card title="امکانات مدیر">
            <ul className="grid gap-3 text-sm md:grid-cols-2">
              <li className="rounded-2xl bg-slate-50 p-4"><A href="/admin/import">ایمپورت برنامه‌ها</A><p className="mt-1 text-muted">آپلود فایل JSON، پیش‌نمایش تغییرات (جدید / تغییرکرده) و سپس تأیید یا رد.</p></li>
              <li className="rounded-2xl bg-slate-50 p-4"><A href="/admin/applications">درخواست‌ها</A><p className="mt-1 text-muted">تغییر وضعیت، پیام برای دانشجو، یادداشت داخلی، درخواست مدرک و تأیید/رد مدارک.</p></li>
              <li className="rounded-2xl bg-slate-50 p-4"><A href="/admin/students">دانشجویان</A><p className="mt-1 text-muted">جستجو و مشاهدهٔ پروفایل، اطلاعات و درخواست‌های هر دانشجو.</p></li>
              <li className="rounded-2xl bg-slate-50 p-4"><A href="/programs">کاتالوگ عمومی</A><p className="mt-1 text-muted">همان چیزی که دانشجویان می‌بینند.</p></li>
            </ul>
          </Card>
        </>
      )}
    </>
  );
}

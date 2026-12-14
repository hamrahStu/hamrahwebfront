'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Badge, Card, Empty, ErrorBox, Loading, PageHeader, Pager, Select, TableWrap, th } from '@/components/ui';
import { STATUS_FA, fmtDateTime, termFa } from '@/lib/fa';
import { tr } from '@/lib/translations';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

const STATUS_OPTIONS = [{ value: '', label: 'همه وضعیت‌ها' }, ...['submitted', 'in_review', 'documents_required', 'approved', 'rejected', 'completed'].map((s) => ({ value: s, label: STATUS_FA[s] }))];

export default function AdminApplications() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const qs = new URLSearchParams({ page: String(page), limit: '15' });
  if (status) qs.set('status', status);
  const list = useApi<Obj>(`/admin/applications?${qs}`);
  return (
    <>
      <PageHeader title="درخواست‌ها" sub="پیش‌نویس‌های دانشجویان تا قبل از ارسال نمایش داده نمی‌شوند." />
      <Card><div className="max-w-xs"><Select label="وضعیت" value={status} options={STATUS_OPTIONS} onChange={(e) => { setStatus(e.target.value); setPage(1); }} /></div></Card>
      <ErrorBox error={list.error} />{list.loading && <Loading />}
      {list.data && (
        <>
          {list.data.data.length === 0 ? <Empty>درخواستی پیدا نشد.</Empty> : (
            <TableWrap>
              <table className="w-full text-sm">
                <thead><tr><th className={th}>دانشجو</th><th className={th}>برنامه</th><th className={th}>ترم</th><th className={th}>وضعیت</th><th className={th}>تاریخ ارسال</th></tr></thead>
                <tbody>
                  {list.data.data.map((a: Obj) => (
                    <tr key={a.id} className="border-t border-slate-100 hover:bg-rose-50/40">
                      <td className="p-3"><Link href={`/admin/applications/${a.id}`} className="font-bold text-brand" dir="auto">{a.profiles?.full_name ?? 'دانشجو'}</Link></td>
                      <td className="p-3" dir="auto">{tr('title', a.programs?.title)}<div className="text-xs text-slate-400">{a.programs?.institution}</div></td>
                      <td className="p-3">{termFa(a.academic_term)}</td><td className="p-3"><Badge value={a.status} /></td>
                      <td className="p-3 text-xs text-muted">{fmtDateTime(a.submitted_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          )}
          <Pager page={page} limit={15} total={list.data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}

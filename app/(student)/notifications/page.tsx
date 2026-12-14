'use client';
import Link from 'next/link';
import { Button, Card, Empty, ErrorBox, Loading, PageHeader } from '@/components/ui';
import { api } from '@/lib/api';
import { fmtDateTime } from '@/lib/fa';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

export default function Notifications() {
  const notes = useApi<Obj>('/notifications');
  return (
    <>
      <PageHeader title="اعلان‌ها" sub={notes.data ? `${notes.data.unread} اعلان خوانده‌نشده` : undefined}
        right={<Button ghost onClick={async () => { await api('/notifications/read-all', { method: 'POST' }); notes.reload(); }}>خوانده شدن همه</Button>} />
      <ErrorBox error={notes.error} />
      {notes.loading && <Loading />}
      {notes.data?.data.length === 0 && <Empty>اعلانی ندارید.</Empty>}
      {notes.data?.data.map((n: Obj) => (
        <Card key={n.id} className={`!mb-3 ${n.read_at ? 'opacity-70' : 'ring-2 ring-brand/15'}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-extrabold">{!n.read_at && <span className="me-2 inline-block h-2 w-2 rounded-full bg-brand" />}{n.title}</h3>
              <p className="mt-1 text-sm leading-7">{n.body}</p>
              <div className="mt-2 flex gap-4 text-xs font-semibold text-brand">
                {n.application_id && <Link href={`/applications/${n.application_id}`}>باز کردن درخواست</Link>}
                {!n.read_at && <button onClick={async () => { await api(`/notifications/${n.id}/read`, { method: 'POST' }); notes.reload(); }}>خوانده شد</button>}
              </div>
            </div>
            <span className="shrink-0 text-xs text-muted">{fmtDateTime(n.created_at)}</span>
          </div>
        </Card>
      ))}
    </>
  );
}

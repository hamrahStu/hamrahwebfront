'use client';
import { useState, type FormEvent } from 'react';
import { A, Badge, Button, Card, Empty, ErrorBox, OkBox, PageHeader, TableWrap, th } from '@/components/ui';
import { api } from '@/lib/api';
import { fmtDateTime } from '@/lib/fa';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

export default function ImportPage() {
  const history = useApi<Obj[]>('/admin/imports');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Obj | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function upload(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    setBusy(true); setError(null); setOk(null); setPreview(null);
    try {
      const form = new FormData();
      form.append('file', file);
      setPreview(await api<Obj>('/admin/imports/programs', { form }));
      history.reload();
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  async function decide(id: string, action: 'apply' | 'reject') {
    setBusy(true); setError(null); setOk(null);
    try {
      const r = await api<Obj>(`/admin/imports/${id}/${action}`, { method: 'POST' });
      setOk(action === 'apply' ? `اعمال شد: ${r.written} برنامه نوشته شد.` : 'ایمپورت رد شد.');
      setPreview(null); history.reload();
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  const s = preview?.summary;
  return (
    <>
      <PageHeader title="ایمپورت برنامه‌ها" sub="فایل JSON را بارگذاری کنید؛ تا زمانی که تأیید نکنید چیزی در پایگاه داده تغییر نمی‌کند. برنامه‌های حذف‌شده از فایل پاک نمی‌شوند." />
      <Card title="۱ · بارگذاری فایل">
        <form onSubmit={upload} className="flex flex-wrap items-center gap-4">
          <input type="file" accept=".json,application/json" aria-label="فایل JSON" className="text-sm file:me-3 file:rounded-full file:border-0 file:bg-brand-soft file:px-4 file:py-2 file:text-sm file:font-bold file:text-brand" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <Button disabled={!file || busy}>{busy ? 'در حال بررسی…' : 'بارگذاری و پیش‌نمایش'}</Button>
        </form>
        <div className="mt-4"><ErrorBox error={error} /><OkBox msg={ok} /></div>
      </Card>

      {preview && s && (
        <Card title="۲ · پیش‌نمایش تغییرات">
          <p className="mb-4 text-sm">{preview.message}</p>
          <ul className="mb-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-5">
            {[['در فایل', s.total], ['جدید', s.new], ['تغییرکرده', s.changed], ['بدون تغییر', s.unchanged], ['غایب در فایل (حفظ می‌شود)', s.missingFromFile]].map(([k, v]) => (
              <li key={k as string} className="rounded-2xl border border-slate-200 bg-white p-3"><div className="text-xs text-muted">{k}</div><div className="text-xl font-extrabold">{v}</div></li>
            ))}
          </ul>
          {preview.samples?.changed?.map((c: Obj) => <p key={c.programId} className="text-xs" dir="ltr">Changed #{c.programId} {c.title}: {c.fields.join(', ')}</p>)}
          {preview.samples?.new?.map((c: Obj) => <p key={c.programId} className="text-xs" dir="ltr">New #{c.programId} {c.title}</p>)}
          {preview.batchId && (
            <div className="mt-5 flex gap-3">
              <Button disabled={busy} onClick={() => decide(preview.batchId, 'apply')}>اعمال تغییرات</Button>
              <Button ghost disabled={busy} onClick={() => decide(preview.batchId, 'reject')}>رد کردن</Button>
            </div>
          )}
        </Card>
      )}

      <Card title="تاریخچهٔ ایمپورت‌ها">
        {history.data?.length === 0 ? <Empty>هنوز ایمپورتی انجام نشده است.</Empty> : (
          <TableWrap>
            <table className="w-full text-sm">
              <thead><tr><th className={th}>زمان</th><th className={th}>فایل</th><th className={th}>جدید</th><th className={th}>تغییرکرده</th><th className={th}>وضعیت</th><th className={th} /></tr></thead>
              <tbody>
                {history.data?.map((b) => (
                  <tr key={b.id} className="border-t border-slate-100">
                    <td className="p-3 text-xs">{fmtDateTime(b.created_at)}</td><td className="p-3" dir="ltr">{b.summary?.fileName}</td>
                    <td className="p-3">{b.summary?.new}</td><td className="p-3">{b.summary?.changed}</td><td className="p-3"><Badge value={b.status} /></td>
                    <td className="p-3">{b.status === 'pending' && <button className="font-bold text-brand" onClick={() => decide(b.id, 'apply')}>اعمال</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </Card>
      <p className="text-sm"><A href="/programs">مشاهدهٔ کاتالوگ ←</A></p>
    </>
  );
}

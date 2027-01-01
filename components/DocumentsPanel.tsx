'use client';
import { useState, type FormEvent } from 'react';
import { Badge, Button, Card, ErrorBox, Select, TableWrap, th } from './ui';
import { api, openDocument } from '@/lib/api';
import { DOC_TYPE_FA } from '@/lib/fa';
import type { Obj } from '@/lib/types';

/** Same number as the backend limit (MAX_DOCUMENTS_PER_APPLICATION). */
export const MAX_DOCS = 7;
const faDigits = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]!);
export const DOC_TYPES = ['passport', 'diploma', 'transcript', 'language_certificate', 'photo', 'other'];
export const DOC_TYPE_OPTIONS = DOC_TYPES.map((t) => ({ value: t, label: DOC_TYPE_FA[t] }));

/** Student documents: list, upload, delete, view, download. `editable` mirrors the backend rule. */
export function DocumentsPanel({ appId, docs, requests, editable, missing, onChange }: {
  appId: string; docs: Obj[]; requests: Obj[]; editable: boolean; missing: string[]; onChange(): void;
}) {
  const [type, setType] = useState('passport');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const open = requests.filter((r) => !r.fulfilled_at);
  const full = docs.length >= MAX_DOCS;
  const link = 'font-semibold text-brand hover:underline';

  async function upload(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    setBusy(true); setError(null);
    try {
      const form = new FormData();
      form.append('type', type);
      form.append('file', file);
      await api(`/applications/${appId}/documents`, { form });
      setFile(null);
      (e.target as HTMLFormElement).reset();
      onChange();
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  async function remove(id: string) {
    setError(null);
    try { await api(`/applications/${appId}/documents/${id}`, { method: 'DELETE' }); onChange(); }
    catch (err) { setError((err as Error).message); }
  }
  async function openFile(id: string, inline: boolean) {
    setError(null);
    try { await openDocument(`/applications/${appId}/documents/${id}/download`, inline); }
    catch (err) { setError((err as Error).message); }
  }

  return (
    <Card title="مدارک" right={<span className={`text-xs font-bold ${full ? 'text-amber-700' : 'text-muted'}`}>مدارک بارگذاری‌شده: {faDigits(docs.length)} از {faDigits(MAX_DOCS)}</span>}>
      {missing.length > 0 && <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">مدارک لازم: {missing.map((m) => DOC_TYPE_FA[m] ?? m).join('، ')}</p>}
      {open.map((r) => (
        <p key={r.id} className="mb-3 rounded-2xl bg-orange-50 px-4 py-3 text-sm text-orange-800">کارشناس این مدرک را خواسته است: <b>{DOC_TYPE_FA[r.document_type] ?? r.document_type}</b>{r.message && ` — ${r.message}`}</p>
      ))}
      <ErrorBox error={error} />
      <TableWrap>
        <table className="w-full text-sm">
          <thead><tr><th className={th}>نوع</th><th className={th}>فایل</th><th className={th}>وضعیت</th><th className={th} /></tr></thead>
          <tbody>
            {docs.map((d) => (
              <tr key={d.id} className="border-t border-slate-100">
                <td className="p-3 font-semibold">{DOC_TYPE_FA[d.type] ?? d.type}</td>
                <td className="max-w-48 truncate p-3" dir="ltr" title={d.file_name}>{d.file_name}</td>
                <td className="p-3"><Badge value={d.status} />{d.review_comment && <span className="ms-2 text-xs text-red-700">{d.review_comment}</span>}</td>
                <td className="p-3"><div className="flex justify-end gap-3 whitespace-nowrap">
                  <button className={link} onClick={() => openFile(d.id, true)}>مشاهده</button>
                  <button className={link} onClick={() => openFile(d.id, false)}>دانلود</button>
                  {editable && d.status !== 'accepted' && <button className="font-semibold text-red-700 hover:underline" onClick={() => remove(d.id)}>حذف</button>}
                </div></td>
              </tr>
            ))}
            {docs.length === 0 && <tr><td className="p-4 text-muted" colSpan={4}>هنوز مدرکی بارگذاری نشده است.</td></tr>}
          </tbody>
        </table>
      </TableWrap>
      {editable && full && <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">به حداکثر {faDigits(MAX_DOCS)} مدرک رسیده‌اید. برای بارگذاری مدرک جدید، یکی از مدارک بالا را حذف کنید.</p>}
      {editable && !full ? (
        <form onSubmit={upload} className="mt-5 flex flex-wrap items-end gap-4 rounded-3xl bg-slate-50/80 p-4">
          <div className="w-52"><Select label="نوع مدرک" value={type} onChange={(e) => setType(e.target.value)} options={DOC_TYPE_OPTIONS} /></div>
          <div className="mb-4 text-sm">
            <label htmlFor={`file-${appId}`} className="mb-1.5 block text-xs font-bold text-slate-500">فایل <bdi dir="ltr">(PDF / JPG / PNG / WEBP)</bdi> — حداکثر ۱۰ مگابایت؛ یک فایل را دوبار نمی‌توان بارگذاری کرد</label>
            <input id={`file-${appId}`} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" className="text-xs file:me-3 file:rounded-full file:border-0 file:bg-brand-soft file:px-4 file:py-2 file:text-xs file:font-bold file:text-brand" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </div>
          <div className="mb-4"><Button disabled={!file || busy}>{busy ? 'در حال بارگذاری…' : 'بارگذاری'}</Button></div>
        </form>
      ) : editable ? null : <p className="mt-3 text-xs text-muted">مدارک فقط در حالت پیش‌نویس یا وقتی کارشناس مدرک می‌خواهد قابل تغییر است.</p>}
    </Card>
  );
}

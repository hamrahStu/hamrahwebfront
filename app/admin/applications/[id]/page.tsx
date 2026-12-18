'use client';
import { Suspense, useState } from 'react';
import { useParams } from 'next/navigation';
import { DOC_TYPE_OPTIONS } from '@/components/DocumentsPanel';
import { A, Badge, Button, Card, ErrorBox, Field, Loading, OkBox, Select, TableWrap, th } from '@/components/ui';
import { api, openDocument } from '@/lib/api';
import { DOC_TYPE_FA, FIELD_FA, STATUS_FA, detailValue, fmtDateTime, termFa } from '@/lib/fa';
import { tr } from '@/lib/translations';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

// Same table as the backend (src/common/application-status.ts); the backend enforces it.
const NEXT: Record<string, string[]> = {
  submitted: ['in_review', 'documents_required', 'approved', 'rejected'], in_review: ['documents_required', 'approved', 'rejected'],
  documents_required: ['in_review', 'approved', 'rejected'], approved: ['completed', 'in_review'], rejected: ['in_review', 'approved'], completed: [],
};

function Detail({ id }: { id: string }) {
  const d = useApi<Obj>(`/admin/applications/${id}`);
  const [status, setStatus] = useState('');
  const [note, setNote] = useState('');
  const [internal, setInternal] = useState('');
  const [reqType, setReqType] = useState('passport');
  const [reqMsg, setReqMsg] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  if (d.loading) return <Loading />;
  if (d.error || !d.data) return <ErrorBox error={d.error ?? 'درخواست پیدا نشد'} />;
  const { application, program, student, documents, document_requests, history, notes } = d.data;
  const moves: string[] = NEXT[application.status] ?? [];
  const targetStatus = status || moves[0] || '';
  const sd: Obj = student.details ?? {};
  const link = 'font-semibold text-brand hover:underline';

  async function run(fn: () => Promise<unknown>, msg: string) {
    setError(null); setOk(null);
    try { await fn(); setOk(msg); d.reload(); } catch (e) { setError((e as Error).message); }
  }
  return (
    <>
      <p className="mb-4 text-sm"><A href="/admin/applications">← درخواست‌ها</A></p>
      <div className="mb-1 flex flex-wrap items-center gap-3"><h1 className="text-2xl font-extrabold" dir="auto">{tr('title', program?.title)}</h1><Badge value={application.status} /></div>
      <p className="mb-5 text-sm text-muted" dir="auto">{program?.institution} · {termFa(application.academic_term)}</p>
      <ErrorBox error={error} /><OkBox msg={ok} />

      <div className="grid gap-5 xl:grid-cols-2">
        <div>
          <Card title="دانشجو">
            <p className="mb-3 text-sm" dir="auto"><b>{student.profile.full_name}</b> · <span dir="ltr">{student.email}</span> · <span dir="ltr">{student.profile.phone ?? 'بدون تلفن'}</span></p>
            <dl>{Object.entries(sd).filter(([k]) => FIELD_FA[k]).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-slate-100 py-2 text-sm"><dt className="text-muted">{FIELD_FA[k]}</dt><dd className="font-bold" dir="auto">{detailValue(v)}</dd></div>
            ))}</dl>
            {Object.keys(sd).length === 0 && <p className="text-sm text-muted">دانشجو هنوز اطلاعاتی وارد نکرده است.</p>}
            <p className="mt-3 text-xs text-muted">اطلاعات لحظهٔ ارسال در <code>application.snapshot</code> ثابت نگه داشته می‌شود.</p>
          </Card>

          <Card title="تغییر وضعیت">
            {moves.length === 0 ? <p className="text-sm text-muted">از وضعیت «{STATUS_FA[application.status]}» حرکت دیگری ممکن نیست.</p> : (
              <>
                <Select label="انتقال به" value={targetStatus} options={moves.map((m) => ({ value: m, label: STATUS_FA[m] }))} onChange={(e) => setStatus(e.target.value)} />
                <Field label="پیام برای دانشجو (اختیاری)" value={note} onChange={(e) => setNote(e.target.value)} />
                <Button onClick={() => run(() => api(`/admin/applications/${id}/status`, { method: 'PATCH', json: { status: targetStatus, ...(note ? { note } : {}) } }).then(() => { setNote(''); setStatus(''); }), 'وضعیت تغییر کرد')}>ثبت تغییر وضعیت</Button>
              </>
            )}
          </Card>

          <Card title="یادداشت داخلی (دانشجو نمی‌بیند)">
            {notes.map((n: Obj) => <p key={n.id} className="border-b border-slate-100 py-2 text-sm"><span className="text-xs text-slate-400">{fmtDateTime(n.created_at)} · {n.profiles?.full_name}</span><br /><span dir="auto">{n.body}</span></p>)}
            {notes.length === 0 && <p className="mb-2 text-sm text-muted">یادداشتی ثبت نشده است.</p>}
            <div className="mt-3 flex gap-2"><div className="flex-1"><input className="h-12 w-full rounded-full border border-slate-200 bg-white px-5 text-sm" aria-label="یادداشت" placeholder="یادداشت بنویسید…" value={internal} onChange={(e) => setInternal(e.target.value)} /></div>
              <Button disabled={!internal} onClick={() => run(() => api(`/admin/applications/${id}/notes`, { json: { body: internal } }).then(() => setInternal('')), 'یادداشت ثبت شد')}>افزودن</Button></div>
          </Card>
        </div>

        <div>
          <Card title="مدارک">
            <Field label="دلیل (هنگام رد کردن لازم است)" value={comment} onChange={(e) => setComment(e.target.value)} />
            <TableWrap>
              <table className="w-full text-sm">
                <thead><tr><th className={th}>نوع</th><th className={th}>فایل</th><th className={th}>وضعیت</th></tr></thead>
                <tbody>
                  {documents.map((x: Obj) => (
                    <tr key={x.id} className="border-t border-slate-100 align-top">
                      <td className="p-3 font-semibold">{DOC_TYPE_FA[x.type] ?? x.type}</td>
                      <td className="max-w-40 p-3"><div className="truncate" dir="ltr" title={x.file_name}>{x.file_name}</div>
                        <div className="mt-1 flex gap-3 text-xs">
                          <button className={link} onClick={() => run(() => openDocument(`/admin/applications/${id}/documents/${x.id}/download`, true), 'فایل در تب جدید باز شد')}>مشاهده</button>
                          <button className={link} onClick={() => run(() => openDocument(`/admin/applications/${id}/documents/${x.id}/download`, false), 'دانلود شروع شد')}>دانلود</button>
                        </div></td>
                      <td className="p-3"><Badge value={x.status} />{x.review_comment && <div className="mt-1 text-xs text-muted">{x.review_comment}</div>}
                        <div className="mt-2 flex gap-3 text-xs">
                          <button className="font-semibold text-emerald-700 hover:underline" onClick={() => run(() => api(`/admin/applications/${id}/documents/${x.id}`, { method: 'PATCH', json: { status: 'accepted' } }), 'مدرک تأیید شد')}>تأیید</button>
                          <button className="font-semibold text-red-700 hover:underline" onClick={() => run(() => api(`/admin/applications/${id}/documents/${x.id}`, { method: 'PATCH', json: { status: 'rejected', review_comment: comment } }), 'مدرک رد شد')}>رد</button>
                        </div></td>
                    </tr>
                  ))}
                  {documents.length === 0 && <tr><td className="p-4 text-muted" colSpan={3}>مدرکی بارگذاری نشده است.</td></tr>}
                </tbody>
              </table>
            </TableWrap>
            <div className="mt-5 rounded-3xl bg-slate-50/80 p-4">
              <Select label="درخواست مدرک از دانشجو" value={reqType} options={DOC_TYPE_OPTIONS} onChange={(e) => setReqType(e.target.value)} />
              <Field label="پیام (اختیاری)" value={reqMsg} onChange={(e) => setReqMsg(e.target.value)} />
              <Button onClick={() => run(() => api(`/admin/applications/${id}/document-requests`, { json: { document_type: reqType, ...(reqMsg ? { message: reqMsg } : {}) } }).then(() => setReqMsg('')), 'درخواست مدرک ثبت شد')}>درخواست مدرک</Button>
            </div>
            {document_requests.map((r: Obj) => <p key={r.id} className="mt-2 text-xs text-muted">درخواست {DOC_TYPE_FA[r.document_type] ?? r.document_type}{r.message && ` (${r.message})`} — {r.fulfilled_at ? 'انجام شد' : 'باز'}</p>)}
          </Card>

          <Card title="تاریخچه">
            <ol className="relative space-y-4 border-s-2 border-slate-100 ps-5">
              {history.map((h: Obj) => (
                <li key={h.id} className="text-sm">
                  <span className="absolute -start-[7px] mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-brand" />
                  <div className="flex flex-wrap items-center gap-2">{h.from_status && <><Badge value={h.from_status} /><span>←</span></>}<Badge value={h.to_status} /></div>
                  <div className="mt-1 text-xs text-muted">{fmtDateTime(h.created_at)}{h.note && ` · ${h.note}`}</div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
function AdminApplicationRoute() {
  const { id } = useParams<{ id: string }>();
  return <Detail id={id} />;
}

// useParams() needs a Suspense boundary under Cache Components.
export default function AdminApplicationPage() {
  return <Suspense fallback={<Loading />}><AdminApplicationRoute /></Suspense>;
}

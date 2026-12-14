'use client';
import { Suspense, useState } from 'react';
import { useParams } from 'next/navigation';
import { RequireAuth } from '@/components/RequireAuth';
import { DOC_TYPES } from '@/components/DocumentsPanel';
import { A, Badge, Button, Card, ErrorBox, Field, Loading, OkBox, Select } from '@/components/ui';
import { api, openDocument } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

const NEXT: Record<string, string[]> = {
  submitted: ['in_review', 'documents_required', 'rejected'], in_review: ['documents_required', 'approved', 'rejected'],
  documents_required: ['in_review', 'rejected'], approved: ['completed', 'in_review'], rejected: ['in_review'], completed: [],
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
  if (d.error || !d.data) return <ErrorBox error={d.error ?? 'Not found'} />;
  const { application, program, student, documents, document_requests, history, notes } = d.data;
  const moves: string[] = NEXT[application.status] ?? [];
  const targetStatus = status || moves[0] || '';

  async function run(fn: () => Promise<unknown>, msg: string) {
    setError(null); setOk(null);
    try { await fn(); setOk(msg); d.reload(); } catch (e) { setError((e as Error).message); }
  }
  const sd = student.details ?? {};
  return (
    <>
      <p className="mb-2 text-sm"><A href="/admin/applications">← Applications</A></p>
      <div className="mb-3 flex items-center gap-3"><h1 className="text-xl font-bold">{program?.title}</h1><Badge value={application.status} /></div>
      <p className="mb-3 text-sm text-zinc-500">{program?.institution} · {application.academic_term}</p>
      <ErrorBox error={error} /><OkBox msg={ok} />

      <Card title="Student">
        <p className="text-sm"><b>{student.profile.full_name}</b> · {student.email} · {student.profile.phone ?? 'no phone'}</p>
        <table className="mt-2 w-full text-sm"><tbody>
          {Object.entries(sd).filter(([k]) => k !== 'user_id').map(([k, v]) => <tr key={k} className="border-t border-zinc-100"><td className="w-56 p-1 text-zinc-500">{k}</td><td className="p-1">{String(v ?? '—')}</td></tr>)}
        </tbody></table>
        <p className="mt-2 text-xs text-zinc-500">Data at submit time is frozen in <code>application.snapshot</code> (see the API panel).</p>
      </Card>

      <Card title="Status">
        {moves.length === 0 ? <p className="text-sm text-zinc-500">No further moves are possible from “{application.status}”.</p> : (
          <div className="grid gap-x-3 md:grid-cols-3">
            <Select label="Move to" value={targetStatus} options={moves} onChange={(e) => setStatus(e.target.value)} />
            <div className="md:col-span-2"><Field label="Note shown to the student (optional)" value={note} onChange={(e) => setNote(e.target.value)} /></div>
            <Button className="mb-3 w-32" onClick={() => run(() => api(`/admin/applications/${id}/status`, { method: 'PATCH', json: { status: targetStatus, ...(note ? { note } : {}) } }).then(() => { setNote(''); setStatus(''); }), 'Status updated')}>Change status</Button>
          </div>
        )}
      </Card>

      <Card title="Documents">
        <Field label="Comment (needed when rejecting)" value={comment} onChange={(e) => setComment(e.target.value)} />
        <table className="w-full text-sm"><tbody>
          {documents.map((x: Obj) => (
            <tr key={x.id} className="border-t border-zinc-100">
              <td className="p-1">{x.type}</td><td className="p-1">{x.file_name}</td>
              <td className="p-1"><Badge value={x.status} />{x.review_comment && <span className="ml-1 text-xs text-zinc-500">{x.review_comment}</span>}</td>
              <td className="space-x-2 p-1 text-right">
                <button className="text-blue-700 underline" onClick={() => run(() => openDocument(`/admin/applications/${id}/documents/${x.id}/download`, true), 'Opened in a new tab')}>view</button>
                <button className="text-blue-700 underline" onClick={() => run(() => openDocument(`/admin/applications/${id}/documents/${x.id}/download`, false), 'Download started')}>download</button>
                <button className="text-green-700 underline" onClick={() => run(() => api(`/admin/applications/${id}/documents/${x.id}`, { method: 'PATCH', json: { status: 'accepted' } }), 'Accepted')}>accept</button>
                <button className="text-red-700 underline" onClick={() => run(() => api(`/admin/applications/${id}/documents/${x.id}`, { method: 'PATCH', json: { status: 'rejected', review_comment: comment } }), 'Rejected')}>reject</button>
              </td>
            </tr>
          ))}
          {documents.length === 0 && <tr><td className="p-2 text-zinc-500">No documents.</td></tr>}
        </tbody></table>
        <div className="mt-4 grid items-end gap-x-3 md:grid-cols-4">
          <Select label="Request a document" value={reqType} options={DOC_TYPES} onChange={(e) => setReqType(e.target.value)} />
          <div className="md:col-span-2"><Field label="Message" value={reqMsg} onChange={(e) => setReqMsg(e.target.value)} /></div>
          <Button className="mb-3" onClick={() => run(() => api(`/admin/applications/${id}/document-requests`, { json: { document_type: reqType, ...(reqMsg ? { message: reqMsg } : {}) } }).then(() => setReqMsg('')), 'Document requested')}>Request</Button>
        </div>
        {document_requests.map((r: Obj) => <p key={r.id} className="text-xs text-zinc-500">Requested {r.document_type}{r.message && ` (${r.message})`} — {r.fulfilled_at ? 'fulfilled' : 'open'}</p>)}
      </Card>

      <Card title="Internal notes (students never see these)">
        {notes.map((n: Obj) => <p key={n.id} className="border-t border-zinc-100 py-1 text-sm"><span className="text-xs text-zinc-400">{new Date(n.created_at).toLocaleString()} · {n.profiles?.full_name}</span><br />{n.body}</p>)}
        <div className="mt-2 flex gap-2"><input className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm" placeholder="Write a note…" value={internal} onChange={(e) => setInternal(e.target.value)} />
          <Button disabled={!internal} onClick={() => run(() => api(`/admin/applications/${id}/notes`, { json: { body: internal } }).then(() => setInternal('')), 'Note added')}>Add</Button></div>
      </Card>

      <Card title="History">
        <ul className="space-y-1 text-sm">{history.map((h: Obj) => <li key={h.id}>{new Date(h.created_at).toLocaleString()} — {h.from_status ?? '∅'} → <b>{h.to_status}</b>{h.note && <span className="text-zinc-500"> · {h.note}</span>}</li>)}</ul>
      </Card>
    </>
  );
}
function AdminApplicationRoute() {
  const { id } = useParams<{ id: string }>();
  return <RequireAuth admin><Detail id={id} /></RequireAuth>;
}

// useParams() needs a Suspense boundary under Cache Components.
export default function AdminApplicationPage() {
  return <Suspense fallback={<Loading />}><AdminApplicationRoute /></Suspense>;
}

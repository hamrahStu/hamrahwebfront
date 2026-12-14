'use client';
import { useState, type FormEvent } from 'react';
import { Badge, Button, Card, ErrorBox, Select } from './ui';
import { api, openDocument } from '@/lib/api';
import type { Obj } from '@/lib/types';

export const DOC_TYPES = ['passport', 'diploma', 'transcript', 'language_certificate', 'photo', 'other'];

/** Student documents: list, upload, delete, download. `editable` mirrors the backend rule. */
export function DocumentsPanel({ appId, docs, requests, editable, missing, onChange }: {
  appId: string; docs: Obj[]; requests: Obj[]; editable: boolean; missing: string[]; onChange(): void;
}) {
  const [type, setType] = useState('passport');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const open = requests.filter((r) => !r.fulfilled_at);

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
    <Card title="Documents">
      {missing.length > 0 && <p className="mb-3 rounded bg-amber-50 p-2 text-sm text-amber-800">Still required: {missing.join(', ')}</p>}
      {open.map((r) => (
        <p key={r.id} className="mb-2 rounded bg-orange-50 p-2 text-sm text-orange-800">Requested by admin: <b>{r.document_type}</b> {r.message && `— ${r.message}`}</p>
      ))}
      <ErrorBox error={error} />
      <table className="mb-3 w-full text-sm">
        <thead className="text-left text-xs uppercase text-zinc-500"><tr><th className="p-1">Type</th><th className="p-1">File</th><th className="p-1">Status</th><th className="p-1" /></tr></thead>
        <tbody>
          {docs.map((d) => (
            <tr key={d.id} className="border-t border-zinc-100">
              <td className="p-1">{d.type}</td>
              <td className="p-1">{d.file_name}</td>
              <td className="p-1"><Badge value={d.status} />{d.review_comment && <span className="ml-1 text-xs text-red-700">{d.review_comment}</span>}</td>
              <td className="space-x-2 p-1 text-right">
                <button className="text-blue-700 underline" onClick={() => openFile(d.id, true)}>view</button>
                <button className="text-blue-700 underline" onClick={() => openFile(d.id, false)}>download</button>
                {editable && d.status !== 'accepted' && <button className="text-red-700 underline" onClick={() => remove(d.id)}>delete</button>}
              </td>
            </tr>
          ))}
          {docs.length === 0 && <tr><td className="p-2 text-zinc-500" colSpan={4}>No documents uploaded.</td></tr>}
        </tbody>
      </table>
      {editable ? (
        <form onSubmit={upload} className="flex flex-wrap items-end gap-3">
          <div className="w-52"><Select label="Type" value={type} onChange={(e) => setType(e.target.value)} options={DOC_TYPES} /></div>
          <div className="mb-3 text-sm"><label htmlFor={`file-${appId}`} className="mb-1 block text-zinc-600">File (PDF/JPG/PNG/WEBP, ≤10 MB)</label>
            <input id={`file-${appId}`} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
          <div className="mb-3"><Button disabled={!file || busy}>{busy ? 'Uploading…' : 'Upload'}</Button></div>
        </form>
      ) : <p className="text-xs text-zinc-500">Documents can only be changed while the application is a draft or when documents are requested.</p>}
    </Card>
  );
}

'use client';
import { useState, type FormEvent } from 'react';
import { RequireAuth } from '@/components/RequireAuth';
import { A, Badge, Button, Card, ErrorBox, OkBox } from '@/components/ui';
import { api } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

function Content() {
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
      setOk(action === 'apply' ? `Applied: ${r.written} program(s) written.` : 'Import rejected.');
      setPreview(null); history.reload();
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  const s = preview?.summary;
  return (
    <>
      <h1 className="mb-3 text-xl font-bold">Import programs JSON</h1>
      <Card title="1 · Upload a file (nothing is written yet)">
        <form onSubmit={upload} className="flex items-center gap-3">
          <input type="file" accept=".json,application/json" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <Button disabled={!file || busy}>{busy ? 'Working…' : 'Upload & preview'}</Button>
        </form>
        <ErrorBox error={error} /><OkBox msg={ok} />
      </Card>

      {preview && s && (
        <Card title="2 · Preview">
          <p className="mb-2 text-sm">{preview.message}</p>
          <ul className="mb-3 grid grid-cols-2 gap-2 text-sm md:grid-cols-5">
            {[['In file', s.total], ['New', s.new], ['Changed', s.changed], ['Unchanged', s.unchanged], ['Missing from file (kept)', s.missingFromFile]].map(([k, v]) => (
              <li key={k as string} className="rounded border border-zinc-200 p-2"><div className="text-xs text-zinc-500">{k}</div><div className="text-lg font-semibold">{v}</div></li>
            ))}
          </ul>
          {preview.samples?.changed?.map((c: Obj) => <p key={c.programId} className="text-xs">Changed #{c.programId} {c.title}: {c.fields.join(', ')}</p>)}
          {preview.samples?.new?.map((c: Obj) => <p key={c.programId} className="text-xs">New #{c.programId} {c.title}</p>)}
          {preview.batchId && (
            <div className="mt-3 flex gap-2">
              <Button disabled={busy} onClick={() => decide(preview.batchId, 'apply')}>Apply changes</Button>
              <Button ghost disabled={busy} onClick={() => decide(preview.batchId, 'reject')}>Reject</Button>
            </div>
          )}
        </Card>
      )}

      <Card title="History">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase text-zinc-500"><tr><th className="p-1">When</th><th className="p-1">File</th><th className="p-1">New</th><th className="p-1">Changed</th><th className="p-1">Status</th><th className="p-1" /></tr></thead>
          <tbody>
            {history.data?.map((b) => (
              <tr key={b.id} className="border-t border-zinc-100">
                <td className="p-1">{new Date(b.created_at).toLocaleString()}</td><td className="p-1">{b.summary?.fileName}</td>
                <td className="p-1">{b.summary?.new}</td><td className="p-1">{b.summary?.changed}</td><td className="p-1"><Badge value={b.status} /></td>
                <td className="p-1">{b.status === 'pending' && <button className="text-blue-700 underline" onClick={() => decide(b.id, 'apply')}>apply</button>}</td>
              </tr>
            ))}
            {history.data?.length === 0 && <tr><td className="p-2 text-zinc-500" colSpan={6}>No imports yet.</td></tr>}
          </tbody>
        </table>
      </Card>
      <p className="text-sm"><A href="/programs">View programs →</A></p>
    </>
  );
}
export default function ImportPage() { return <RequireAuth admin><Content /></RequireAuth>; }

'use client';
import { useState } from 'react';
import { RequireAuth } from '@/components/RequireAuth';
import { A, Button, Card, ErrorBox, Field, Loading, Pager } from '@/components/ui';
import { api } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

function Content() {
  const [q, setQ] = useState('');
  const [applied, setApplied] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Obj | null>(null);
  const qs = new URLSearchParams({ page: String(page), limit: '15' });
  if (applied) qs.set('q', applied);
  const list = useApi<Obj>(`/admin/students?${qs}`);
  return (
    <>
      <h1 className="mb-3 text-xl font-bold">Students</h1>
      <Card>
        <form className="flex items-end gap-3" onSubmit={(e) => { e.preventDefault(); setApplied(q); setPage(1); }}>
          <div className="w-64"><Field label="Name contains" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="mb-3"><Button>Search</Button></div>
        </form>
      </Card>
      <ErrorBox error={list.error} />{list.loading && <Loading />}
      {list.data && (
        <>
          <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white text-sm">
            {list.data.data.map((s: Obj) => (
              <li key={s.id} className="flex items-center justify-between p-2">
                <span><b>{s.full_name}</b> <span className="text-zinc-500">{s.phone}</span></span>
                <button className="text-blue-700 underline" onClick={async () => setDetail(await api<Obj>(`/admin/students/${s.id}`))}>view</button>
              </li>
            ))}
          </ul>
          <Pager page={page} limit={15} total={list.data.total} onPage={setPage} />
        </>
      )}
      {detail && (
        <Card title={`${detail.profile.full_name} · ${detail.email}`} right={<button className="text-sm underline" onClick={() => setDetail(null)}>close</button>}>
          <h3 className="mb-1 text-sm font-semibold">Applications</h3>
          {detail.applications.map((a: Obj) => <p key={a.id} className="text-sm"><A href={`/admin/applications/${a.id}`}>{a.programs?.title}</A> — {a.status}</p>)}
          {detail.applications.length === 0 && <p className="text-sm text-zinc-500">No submitted applications.</p>}
          <h3 className="mt-3 mb-1 text-sm font-semibold">Details</h3>
          <pre className="overflow-auto rounded bg-zinc-50 p-2 text-xs">{JSON.stringify(detail.details, null, 2)}</pre>
        </Card>
      )}
    </>
  );
}
export default function StudentsPage() { return <RequireAuth admin><Content /></RequireAuth>; }

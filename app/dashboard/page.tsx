'use client';
import { RequireAuth } from '@/components/RequireAuth';
import { A, Badge, Button, Card, ErrorBox, Loading } from '@/components/ui';
import { api } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

function Content() {
  const apps = useApi<Obj[]>('/applications');
  const notes = useApi<Obj>('/notifications');
  return (
    <>
      <h1 className="mb-3 text-xl font-bold">My applications</h1>
      <Card title="Applications" right={<A href="/programs">+ New application</A>}>
        <ErrorBox error={apps.error} />
        {apps.loading && <Loading />}
        {apps.data?.length === 0 && <p className="text-sm text-zinc-500">No applications yet. Pick a program and press Apply.</p>}
        <ul className="divide-y divide-zinc-100">
          {apps.data?.map((a) => (
            <li key={a.id} className="flex items-center justify-between py-2 text-sm">
              <div>
                <A href={`/applications/${a.id}`}>{a.programs?.title ?? `Program ${a.program_id}`}</A>
                <div className="text-xs text-zinc-500">{a.programs?.institution} · {a.academic_term} · step {a.current_step}/6</div>
              </div>
              <Badge value={a.status} />
            </li>
          ))}
        </ul>
      </Card>
      <Card title={`Notifications${notes.data ? ` (${notes.data.unread} unread)` : ''}`}
        right={<Button ghost onClick={async () => { await api('/notifications/read-all', { method: 'POST' }); notes.reload(); }}>Mark all read</Button>}>
        <ErrorBox error={notes.error} />
        {notes.data?.data.length === 0 && <p className="text-sm text-zinc-500">Nothing yet.</p>}
        <ul className="divide-y divide-zinc-100">
          {notes.data?.data.map((n: Obj) => (
            <li key={n.id} className={`py-2 text-sm ${n.read_at ? 'text-zinc-400' : ''}`}>
              <div className="flex items-center justify-between">
                <b>{n.title}</b>
                <span className="text-xs">{new Date(n.created_at).toLocaleString()}</span>
              </div>
              <div>{n.body}</div>
              <div className="mt-1 flex gap-3 text-xs">
                {n.application_id && <A href={`/applications/${n.application_id}`}>open application</A>}
                {!n.read_at && <button className="underline" onClick={async () => { await api(`/notifications/${n.id}/read`, { method: 'POST' }); notes.reload(); }}>mark read</button>}
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
export default function Dashboard() { return <RequireAuth><Content /></RequireAuth>; }

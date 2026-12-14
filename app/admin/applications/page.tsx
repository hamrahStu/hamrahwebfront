'use client';
import { useState } from 'react';
import { RequireAuth } from '@/components/RequireAuth';
import { A, Badge, Card, ErrorBox, Loading, Pager, Select } from '@/components/ui';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

const STATUSES = ['', 'submitted', 'in_review', 'documents_required', 'approved', 'rejected', 'completed'];

function Content() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const qs = new URLSearchParams({ page: String(page), limit: '15' });
  if (status) qs.set('status', status);
  const list = useApi<Obj>(`/admin/applications?${qs}`);
  return (
    <>
      <h1 className="mb-3 text-xl font-bold">Applications</h1>
      <Card>
        <div className="w-60"><Select label="Status" value={status} options={STATUSES} onChange={(e) => { setStatus(e.target.value); setPage(1); }} /></div>
      </Card>
      <ErrorBox error={list.error} />{list.loading && <Loading />}
      {list.data && (
        <>
          <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-100 text-xs uppercase text-zinc-500"><tr><th className="p-2">Student</th><th className="p-2">Program</th><th className="p-2">Term</th><th className="p-2">Status</th><th className="p-2">Submitted</th></tr></thead>
              <tbody>
                {list.data.data.map((a: Obj) => (
                  <tr key={a.id} className="border-t border-zinc-100">
                    <td className="p-2"><A href={`/admin/applications/${a.id}`}>{a.profiles?.full_name ?? 'student'}</A></td>
                    <td className="p-2">{a.programs?.title}<div className="text-xs text-zinc-400">{a.programs?.institution}</div></td>
                    <td className="p-2">{a.academic_term}</td><td className="p-2"><Badge value={a.status} /></td>
                    <td className="p-2 text-xs">{a.submitted_at ? new Date(a.submitted_at).toLocaleString() : '—'}</td>
                  </tr>
                ))}
                {list.data.data.length === 0 && <tr><td className="p-4 text-zinc-500" colSpan={5}>No applications.</td></tr>}
              </tbody>
            </table>
          </div>
          <Pager page={page} limit={15} total={list.data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}
export default function AdminApplications() { return <RequireAuth admin><Content /></RequireAuth>; }

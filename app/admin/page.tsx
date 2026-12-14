'use client';
import { RequireAuth } from '@/components/RequireAuth';
import { A, Badge, Card, ErrorBox, Loading } from '@/components/ui';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

function Stat({ label, value, href }: { label: string; value: number | string; href?: string }) {
  const body = (
    <div className="rounded border border-zinc-200 p-3">
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-zinc-500">{label}</div>
    </div>
  );
  return href ? <A href={href}>{body}</A> : body;
}

function Overview() {
  const { data, error, loading } = useApi<Obj>('/admin/overview');
  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox error={error} />;
  const apps: Record<string, number> = data.applications;
  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat label="Programs in the catalog" value={data.programs} href="/programs" />
        <Stat label="Students" value={data.students} href="/admin/students" />
        <Stat label="Admins" value={data.admins} />
        <Stat label="Documents waiting for review" value={data.documents_to_review} href="/admin/applications" />
        <Stat label="Imports waiting for approval" value={data.pending_imports} href="/admin/import" />
      </div>

      <Card title="Applications by status" right={<A href="/admin/applications">Open the list →</A>}>
        <div className="flex flex-wrap gap-2">
          {Object.entries(apps).map(([status, n]) => (
            <span key={status} className="flex items-center gap-1 text-sm"><Badge value={status} /> {n}</span>
          ))}
        </div>
      </Card>

      <Card title="Latest activity">
        {data.recent_applications.length === 0 ? <p className="text-sm text-zinc-500">No submitted applications yet.</p> : (
          <table className="w-full text-sm">
            <thead><tr className="text-left text-zinc-500"><th className="p-1">Program id</th><th>Term</th><th>Status</th><th>Updated</th><th /></tr></thead>
            <tbody>
              {data.recent_applications.map((a: Obj) => (
                <tr key={a.id} className="border-t border-zinc-100">
                  <td className="p-1">{a.program_id}</td><td>{a.academic_term}</td><td><Badge value={a.status} /></td>
                  <td>{new Date(a.updated_at).toLocaleString()}</td><td><A href={`/admin/applications/${a.id}`}>Review</A></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  );
}

export default function AdminHome() {
  return (
    <RequireAuth admin>
      <h1 className="mb-3 text-xl font-bold">Admin</h1>
      <Overview />
      <Card title="Everything the backend can do for admins">
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li><A href="/admin/import">Programs JSON import</A> — upload, preview (new / changed / unchanged), apply or reject, history</li>
          <li><A href="/admin/applications">Applications</A> — filter by status; open one to change its status, add a note for the student, add an internal note, request a document, accept or reject documents, see the student&apos;s data and the full history</li>
          <li><A href="/admin/students">Students</A> — search and view profile, details and applications</li>
          <li><A href="/programs">Public programs catalog</A> — what students see</li>
          <li>Notifications to students are sent automatically on status changes and document requests</li>
          <li>Role changes (make someone admin) are done from the terminal: <code>npm run admin:set -- email</code></li>
          <li>The black bar at the bottom shows every API call and its response; the full API reference is at the backend&apos;s <code>/docs</code> page (http://localhost:4010/docs)</li>
        </ul>
      </Card>
    </RequireAuth>
  );
}

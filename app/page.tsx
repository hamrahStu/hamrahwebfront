'use client';
import { A, Card, ErrorBox } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { useApi } from '@/lib/use-api';
import { API_URL } from '@/lib/api';
import type { Obj } from '@/lib/types';

export default function Home() {
  const { user } = useAuth();
  const health = useApi<Obj>('/health', false);
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Core functionality console</h1>
      <p className="mb-5 text-sm text-zinc-600">
        A plain test UI for the backend. Open the black panel at the bottom of any page to see each API call and its raw response.
      </p>
      <Card title="Backend status">
        <p className="text-sm">API: <code>{API_URL}</code></p>
        {health.loading && <p className="text-sm text-zinc-500">Checking…</p>}
        {health.data && <p className="text-sm text-green-700">✓ Reachable: {JSON.stringify(health.data)}</p>}
        <ErrorBox error={health.error} />
        <p className="mt-2 text-sm">You are: {user ? <b>{user.email} ({user.role})</b> : 'not logged in'}</p>
      </Card>
      <Card title="What to try">
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          <li><A href="/register">Register</A> and confirm the e-mail, then <A href="/login">log in</A>.</li>
          <li>Browse <A href="/programs">programs</A> (filters, pagination, details).</li>
          <li>Press <b>Apply</b> on a program with an “Available” term and walk through the 6 wizard steps.</li>
          <li>Follow the application on <A href="/dashboard">My applications</A> (status, notifications).</li>
          <li>As an admin: <A href="/admin/import">import programs JSON</A>, review <A href="/admin/applications">applications</A>, change status, request documents.</li>
        </ol>
      </Card>
    </>
  );
}

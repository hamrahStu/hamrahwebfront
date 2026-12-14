'use client';
import { Suspense, useState } from 'react';
import { useParams } from 'next/navigation';
import { DocumentsPanel } from '@/components/DocumentsPanel';
import { RequireAuth } from '@/components/RequireAuth';
import { A, Badge, Button, Card, ErrorBox, Field, Loading, OkBox, Select } from '@/components/ui';
import { api } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

const STEPS = ['Personal', 'Education', 'Program', 'Documents', 'Review', 'Submit'];
const PERSONAL = ['phone', 'first_name', 'last_name', 'birth_date', 'nationality', 'gender', 'passport_number', 'country_of_residence', 'address'];
const EDUCATION = ['last_degree', 'gpa', 'previous_major', 'previous_institution', 'graduation_year'];
const NUMERIC = ['gpa', 'graduation_year'];

function Wizard({ id }: { id: string }) {
  const app = useApi<Obj>(`/applications/${id}`);
  const me = useApi<Obj>('/me/details');
  const [step, setStep] = useState<number | null>(null);
  const [edits, setEdits] = useState<Obj>({});
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (app.loading || me.loading) return <Loading />;
  if (app.error || !app.data) return <ErrorBox error={app.error ?? 'Not found'} />;
  if (me.error || !me.data) return <ErrorBox error={me.error} />;

  const { application, program, documents, document_requests, history, readiness } = app.data;
  const details: Obj = { phone: me.data.phone, ...(me.data.details ?? {}) };
  const isDraft = application.status === 'draft';
  const current: number = step ?? application.current_step;
  const val = (k: string) => (k in edits ? edits[k] : details[k]) ?? '';
  const edit = (k: string) => (e: { target: { value: string } }) => setEdits({ ...edits, [k]: e.target.value });
  const reload = () => { app.reload(); me.reload(); };

  async function run(fn: () => Promise<void>, success?: string) {
    setBusy(true); setError(null); setOk(null);
    try { await fn(); if (success) setOk(success); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  /** Save the fields of the current step (if any) and go to another step. */
  function save(fields: string[], next: number) {
    return run(async () => {
      const payload: Obj = {};
      for (const k of fields) if (k in edits) payload[k] = edits[k] === '' ? null : NUMERIC.includes(k) ? Number(edits[k]) : edits[k];
      if (Object.keys(payload).length) await api('/me/details', { method: 'PATCH', json: payload });
      await api(`/applications/${id}`, { method: 'PATCH', json: { current_step: next } });
      setEdits({}); setStep(next); reload();
    });
  }

  const nav = (fields: string[]) => (
    <div className="mt-2 flex gap-2">
      <Button ghost disabled={busy || current <= 1} onClick={() => save(fields, current - 1)}>← Back</Button>
      <Button disabled={busy || current >= 6} onClick={() => save(fields, current + 1)}>{busy ? 'Saving…' : 'Save & next →'}</Button>
    </div>
  );
  const fieldGrid = (keys: string[]) => (
    <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
      {keys.map((k) => k === 'gender'
        ? <Select key={k} label={k} value={val(k)} onChange={edit(k)} options={['', 'male', 'female', 'other']} />
        : <Field key={k} label={k} value={val(k)} onChange={edit(k)} type={k === 'birth_date' ? 'date' : NUMERIC.includes(k) ? 'number' : 'text'} step={k === 'gpa' ? '0.01' : undefined} />)}
    </div>
  );

  const openTerms: string[] = (program.pricing ?? []).filter((x: Obj) => x.availability === 'Available').map((x: Obj) => x.academicTerm);

  return (
    <>
      <p className="mb-2 text-sm"><A href="/dashboard">← My applications</A></p>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-bold">{program.title}</h1><Badge value={application.status} />
      </div>
      <p className="mb-4 text-sm text-zinc-500">{program.institution} · {program.qualification} · term <b>{application.academic_term}</b></p>
      <ErrorBox error={error} /><OkBox msg={ok} />

      {isDraft ? (
        <>
          <ol className="mb-4 flex flex-wrap gap-2 text-sm">
            {STEPS.map((s, i) => (
              <li key={s}><button onClick={() => setStep(i + 1)}
                className={`rounded px-3 py-1 ${current === i + 1 ? 'bg-zinc-900 text-white' : 'bg-white border border-zinc-300'}`}>{i + 1}. {s}</button></li>
            ))}
          </ol>

          {current === 1 && <Card title="Step 1 · Personal information">{fieldGrid(PERSONAL)}{nav(PERSONAL)}</Card>}
          {current === 2 && <Card title="Step 2 · Education">{fieldGrid(EDUCATION)}{nav(EDUCATION)}</Card>}
          {current === 3 && (
            <Card title="Step 3 · Program and term">
              <p className="mb-3 text-sm">You are applying to <b>{program.title}</b> at {program.institution}.</p>
              <div className="w-64"><Select label="Term" value={application.academic_term ?? ''} options={openTerms}
                onChange={(e) => run(async () => { await api(`/applications/${id}`, { method: 'PATCH', json: { academic_term: e.target.value } }); reload(); }, 'Term saved')} /></div>
              {nav([])}
            </Card>
          )}
          {current === 4 && (
            <>
              <DocumentsPanel appId={id} docs={documents} requests={document_requests} editable missing={readiness.missing_documents} onChange={reload} />
              {nav([])}
            </>
          )}
          {current === 5 && (
            <Card title="Step 5 · Review">
              <table className="mb-3 w-full text-sm"><tbody>
                {[...PERSONAL, ...EDUCATION].map((k) => (
                  <tr key={k} className="border-t border-zinc-100"><td className="w-56 p-1 text-zinc-500">{k}</td>
                    <td className={`p-1 ${readiness.missing_details.includes(k) ? 'text-red-700' : ''}`}>{String(details[k] ?? '') || (readiness.missing_details.includes(k) ? 'MISSING' : '—')}</td></tr>
                ))}
                <tr className="border-t border-zinc-100"><td className="p-1 text-zinc-500">documents</td><td className="p-1">{documents.map((d: Obj) => d.type).join(', ') || '—'}</td></tr>
              </tbody></table>
              <p className={`mb-3 text-sm ${readiness.can_submit ? 'text-green-700' : 'text-red-700'}`}>
                {readiness.can_submit ? '✓ Everything required is filled in.' : `Not ready — missing details: ${readiness.missing_details.join(', ') || 'none'}; missing documents: ${readiness.missing_documents.join(', ') || 'none'}`}
              </p>
              {nav([])}
            </Card>
          )}
          {current === 6 && (
            <Card title="Step 6 · Submit">
              <p className="mb-3 text-sm">After submitting, your data is frozen and an admin will review it.</p>
              <div className="flex gap-2">
                <Button ghost disabled={busy} onClick={() => save([], 5)}>← Back</Button>
                <Button disabled={busy} onClick={() => run(async () => { await api(`/applications/${id}/submit`, { method: 'POST' }); setStep(null); reload(); })}>Submit application</Button>
              </div>
            </Card>
          )}
        </>
      ) : (
        <>
          <Card title="Status">
            <p className="mb-2 text-sm">Your application is <Badge value={application.status} />. Submitted {application.submitted_at ? new Date(application.submitted_at).toLocaleString() : '—'}.</p>
            {application.status === 'documents_required' && (
              <Button disabled={busy} onClick={() => run(async () => { await api(`/applications/${id}/resubmit`, { method: 'POST' }); reload(); }, 'Sent back for review')}>
                I uploaded the requested documents — resubmit
              </Button>
            )}
          </Card>
          <DocumentsPanel appId={id} docs={documents} requests={document_requests} editable={application.status === 'documents_required'} missing={[]} onChange={reload} />
        </>
      )}

      <Card title="History">
        <ul className="space-y-1 text-sm">
          {history.map((h: Obj, i: number) => (
            <li key={i}>{new Date(h.created_at).toLocaleString()} — {h.from_status ?? '∅'} → <b>{h.to_status}</b>{h.note && <span className="text-zinc-500"> · {h.note}</span>}</li>
          ))}
        </ul>
      </Card>
    </>
  );
}

function ApplicationRoute() {
  const { id } = useParams<{ id: string }>();
  return <RequireAuth><Wizard id={id} /></RequireAuth>;
}

// useParams() needs a Suspense boundary under Cache Components.
export default function ApplicationPage() {
  return <Suspense fallback={<Loading />}><ApplicationRoute /></Suspense>;
}

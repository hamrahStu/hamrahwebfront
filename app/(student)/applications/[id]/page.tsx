'use client';
import { Suspense, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { DocumentsPanel } from '@/components/DocumentsPanel';
import { A, Badge, Button, Card, ErrorBox, Field, Loading, OkBox, Select } from '@/components/ui';
import { IconCheck } from '@/components/icons';
import { api } from '@/lib/api';
import { DEGREE_OPTIONS, DOC_TYPE_FA, FIELD_FA, GENDER_OPTIONS, QUAL_FA, detailValue, fmtDateTime, termFa } from '@/lib/fa';
import { openTermNames } from '@/lib/programs';
import { ContactConsultant } from '@/components/ContactConsultant';
import { tr } from '@/lib/translations';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

const STEPS = ['اطلاعات شخصی', 'اطلاعات تحصیلی', 'برنامه و ترم', 'مدارک', 'مرور', 'ارسال'];
const PERSONAL = ['first_name', 'last_name', 'phone', 'birth_date', 'nationality', 'gender', 'passport_number', 'country_of_residence', 'address'];
const EDUCATION = ['last_degree', 'gpa', 'previous_major', 'previous_institution', 'graduation_year'];
const NUMERIC = ['gpa', 'graduation_year'];
const LTR_FIELDS = ['phone', 'passport_number', 'birth_date', 'gpa', 'graduation_year', 'first_name', 'last_name', 'nationality', 'country_of_residence', 'address'];
// Examples shown inside some empty boxes (Latin letters, as in the passport)
const PLACEHOLDER: Record<string, string> = {
  nationality: 'Iranian', passport_number: 'A12345678',
  country_of_residence: 'Turkey', address: 'Street, District, City',
};

function Wizard({ id }: { id: string }) {
  const router = useRouter();
  const app = useApi<Obj>(`/applications/${id}`);
  const me = useApi<Obj>('/me/details');
  const [step, setStep] = useState<number | null>(null);
  const [edits, setEdits] = useState<Obj>({});
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (app.loading || me.loading) return <Loading />;
  if (app.error || !app.data) return <ErrorBox error={app.error ?? 'درخواست پیدا نشد'} />;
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

  async function deleteDraft() {
    if (!window.confirm('این پیش‌نویس و همه فایل‌های بارگذاری‌شده‌اش برای همیشه حذف می‌شود. ادامه می‌دهید؟')) return;
    await run(async () => { await api(`/applications/${id}`, { method: 'DELETE' }); router.replace('/applications'); });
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
    <div className="mt-4 flex gap-3">
      <Button ghost disabled={busy || current <= 1} onClick={() => save(fields, current - 1)}>قبلی</Button>
      <Button disabled={busy || current >= 6} onClick={() => save(fields, current + 1)}>{busy ? 'در حال ذخیره…' : 'ذخیره و ادامه'}</Button>
    </div>
  );

  const control = (k: string) => {
    if (k === 'gender') return <Select key={k} label={FIELD_FA[k]} value={val(k)} onChange={edit(k)} options={GENDER_OPTIONS} />;
    if (k === 'last_degree') return <Select key={k} label={FIELD_FA[k]} value={val(k)} onChange={edit(k)} options={DEGREE_OPTIONS} />;
    return <Field key={k} label={FIELD_FA[k]} value={val(k)} onChange={edit(k)} ltr={LTR_FIELDS.includes(k)} placeholder={PLACEHOLDER[k]}
      type={k === 'birth_date' ? 'date' : NUMERIC.includes(k) ? 'number' : 'text'} step={k === 'gpa' ? '0.01' : undefined} />;
  };
  const fieldGrid = (keys: string[]) => <div className="grid grid-cols-1 gap-x-5 md:grid-cols-2">{keys.map(control)}</div>;
  const openTerms = openTermNames(program.pricing);

  return (
    <>
      <p className="mb-4 text-sm"><A href="/applications">← درخواست‌های من</A></p>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold" dir="auto">{tr('title', program.title)}</h1><Badge value={application.status} />
      </div>
      <ErrorBox error={error} /><OkBox msg={ok} />

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div>
          {isDraft ? (
            <>
              <ol className="mb-5 flex gap-2 overflow-x-auto pb-1">
                {STEPS.map((s, i) => {
                  const done = i + 1 < current, here = i + 1 === current;
                  return (
                    <li key={s} className="flex-1">
                      <button onClick={() => setStep(i + 1)} className={`flex w-full min-w-28 items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition ${here ? 'border-brand bg-brand text-white shadow-[0_8px_20px_rgba(214,39,56,0.25)]' : done ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-white text-slate-500'}`}>
                        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] ${here ? 'bg-white/25' : done ? 'bg-emerald-500 text-white' : 'bg-slate-100'}`}>{done ? <IconCheck className="h-3.5 w-3.5" /> : i + 1}</span>
                        <span className="truncate">{s}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              {current === 1 && (
                <Card title="اطلاعات شخصی">
                  <p className="mb-5 rounded-2xl bg-sky-50 px-4 py-3 text-sm leading-7 text-sky-900">
                    لطفاً این صفحه را <b>با حروف انگلیسی (لاتین)</b> و <b>دقیقاً مطابق پاسپورت</b> پر کنید؛ دانشگاه‌ها و اداره اقامت فقط همین اطلاعات را می‌پذیرند.
                  </p>
                  {fieldGrid(PERSONAL)}{nav(PERSONAL)}
                </Card>
              )}
              {current === 2 && <Card title="اطلاعات تحصیلی">{fieldGrid(EDUCATION)}{nav(EDUCATION)}</Card>}
              {current === 3 && (
                <Card title="برنامه و ترم">
                  <p className="mb-4 text-sm">شما برای برنامه <b dir="auto">{tr('title', program.title)}</b> در <b dir="ltr">{program.institution}</b> درخواست می‌دهید.</p>
                  <div className="max-w-xs"><Select label="ترم ثبت‌نام" value={application.academic_term ?? ''} options={openTerms.map((t) => ({ value: t, label: termFa(t) }))}
                    onChange={(e) => run(async () => { await api(`/applications/${id}`, { method: 'PATCH', json: { academic_term: e.target.value } }); reload(); }, 'ترم ذخیره شد')} /></div>
                  {nav([])}
                </Card>
              )}
              {current === 4 && (<><DocumentsPanel appId={id} docs={documents} requests={document_requests} editable missing={readiness.missing_documents} onChange={reload} />{nav([])}</>)}
              {current === 5 && (
                <Card title="مرور اطلاعات">
                  <dl className="mb-4 grid gap-x-8 md:grid-cols-2">
                    {[...PERSONAL, ...EDUCATION].map((k) => {
                      const missing = readiness.missing_details.includes(k);
                      return (
                        <div key={k} className="flex justify-between gap-3 border-b border-slate-100 py-2 text-sm">
                          <dt className="text-muted">{FIELD_FA[k]}</dt>
                          <dd className={`font-bold ${missing ? 'text-red-700' : ''}`} dir="auto">{missing ? 'تکمیل نشده' : detailValue(details[k])}</dd>
                        </div>
                      );
                    })}
                    <div className="flex justify-between gap-3 border-b border-slate-100 py-2 text-sm"><dt className="text-muted">مدارک</dt><dd className="font-bold">{documents.map((d: Obj) => DOC_TYPE_FA[d.type] ?? d.type).join('، ') || '—'}</dd></div>
                  </dl>
                  <p className={`rounded-2xl px-4 py-3 text-sm ${readiness.can_submit ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                    {readiness.can_submit ? '✓ همه موارد لازم تکمیل است و می‌توانید درخواست را ارسال کنید.'
                      : `هنوز کامل نیست — اطلاعات ناقص: ${readiness.missing_details.map((m: string) => FIELD_FA[m] ?? m).join('، ') || 'ندارد'}؛ مدارک ناقص: ${readiness.missing_documents.map((m: string) => DOC_TYPE_FA[m] ?? m).join('، ') || 'ندارد'}`}
                  </p>
                  {nav([])}
                </Card>
              )}
              {current === 6 && (
                <Card title="ارسال درخواست">
                  <p className="mb-5 text-sm leading-7">پس از ارسال، اطلاعات شما ثبت و قفل می‌شود و کارشناس درخواست را بررسی می‌کند. وضعیت را از پنل و اعلان‌ها پیگیری کنید.</p>
                  <div className="flex gap-3">
                    <Button ghost disabled={busy} onClick={() => save([], 5)}>قبلی</Button>
                    <Button disabled={busy} onClick={() => run(async () => { await api(`/applications/${id}/submit`, { method: 'POST' }); setStep(null); reload(); })}>ارسال درخواست</Button>
                  </div>
                </Card>
              )}
            </>
          ) : (
            <>
              <Card title="وضعیت درخواست">
                <p className="text-sm leading-7">درخواست شما در وضعیت <Badge value={application.status} /> است. تاریخ ارسال: {fmtDateTime(application.submitted_at)}</p>
                {application.status === 'documents_required' && (
                  <div className="mt-4">
                    <p className="mb-3 text-sm text-orange-700">کارشناس مدرک اضافه خواسته است. مدرک را بارگذاری کنید و سپس درخواست را دوباره ارسال کنید.</p>
                    <Button disabled={busy} onClick={() => run(async () => { await api(`/applications/${id}/resubmit`, { method: 'POST' }); reload(); }, 'درخواست دوباره برای بررسی ارسال شد')}>مدارک را بارگذاری کردم — ارسال مجدد</Button>
                  </div>
                )}
              </Card>
              <DocumentsPanel appId={id} docs={documents} requests={document_requests} editable={application.status === 'documents_required'} missing={[]} onChange={reload} />
            </>
          )}

          <Card title="تاریخچه">
            <ol className="relative space-y-4 border-s-2 border-slate-100 ps-5">
              {history.map((h: Obj, i: number) => (
                <li key={i} className="text-sm">
                  <span className="absolute -start-[7px] mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-brand" />
                  <div className="flex flex-wrap items-center gap-2">{h.from_status && <><Badge value={h.from_status} /><span>←</span></>}<Badge value={h.to_status} /></div>
                  <div className="mt-1 text-xs text-muted">{fmtDateTime(h.created_at)}{h.note && ` · ${h.note}`}</div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-5 lg:self-start">
          <Card title="خلاصه درخواست">
            <dl className="space-y-3 text-sm">
              <div><dt className="text-xs text-muted">دانشگاه</dt><dd className="font-bold" dir="ltr" style={{ textAlign: 'right' }}>{program.institution}</dd></div>
              <div><dt className="text-xs text-muted">مقطع</dt><dd className="font-bold">{QUAL_FA[program.qualification] ?? program.qualification}</dd></div>
              <div><dt className="text-xs text-muted">ترم</dt><dd className="font-bold">{termFa(application.academic_term)}</dd></div>
              {isDraft && (<div><dt className="mb-1 text-xs text-muted">پیشرفت</dt><dd><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand" style={{ width: `${(current / 6) * 100}%` }} /></div></dd></div>)}
            </dl>
            <p className="mt-4 text-xs leading-6 text-muted">اطلاعات در هر مرحله ذخیره می‌شود؛ هر وقت خواستید می‌توانید برگردید و ادامه دهید.</p>
            {isDraft && <button disabled={busy} onClick={deleteDraft} className="mt-4 text-xs font-bold text-red-700 hover:underline disabled:opacity-50">حذف این پیش‌نویس</button>}
          </Card>
          {!isDraft && <ContactConsultant program={tr('title', program.title)} />}
        </aside>
      </div>
    </>
  );
}

function ApplicationRoute() {
  const { id } = useParams<{ id: string }>();
  return <Wizard id={id} />;
}

// useParams() needs a Suspense boundary under Cache Components.
export default function ApplicationPage() {
  return <Suspense fallback={<Loading />}><ApplicationRoute /></Suspense>;
}

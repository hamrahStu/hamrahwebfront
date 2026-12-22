'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { UniversityMark } from '@/components/ProgramCard';
import { SafeHtml, isBlankHtml } from '@/components/SafeHtml';
import { IconGlobe, IconPin } from '@/components/icons';
import { A, btn, Card, ErrorBox, Loading } from '@/components/ui';
import { websiteLink } from '@/lib/fa';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

// Fixed text fields of the university, in the order they are shown.
const FIELDS: [string, string][] = [
  ['admission_calendar', 'تقویم پذیرش'],
  ['language_requirements', 'شرایط زبان'],
  ['language_exam_schedule', 'زمان‌بندی آزمون زبان'],
  ['application_documents', 'مدارک لازم برای ثبت‌نام'],
  ['deposit_policy', 'سیاست ودیعه'],
  ['payment_plan', 'برنامهٔ پرداخت شهریه'],
  ['advance_payment_benefit', 'مزایای پرداخت نقدی / پیش‌پرداخت'],
  ['sibling_benefit', 'تخفیف خواهر و برادر'],
  ['foundation_program', 'دورهٔ آمادگی (فاندیشن)'],
];

function Section({ title, html, open: initial = false }: { title: string; html: string; open?: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <section className="mb-3 overflow-hidden rounded-3xl border border-rose-200/60 bg-white/85 shadow-sm">
      <h2>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-start text-base font-extrabold">
          <span>{title}</span><span className={`grid h-7 w-7 place-items-center rounded-full bg-brand-soft text-brand transition ${open ? 'rotate-45' : ''}`}>+</span>
        </button>
      </h2>
      {open && <div className="border-t border-slate-100 px-5 py-4"><SafeHtml html={html} /></div>}
    </section>
  );
}

function Detail() {
  const { id } = useParams<{ id: string }>();
  const { data: u, error, loading } = useApi<Obj>(`/universities/${id}`, false);
  if (loading && !u) return <Loading />;
  if (error || !u) return <ErrorBox error={error ?? 'دانشگاه پیدا نشد'} />;
  const site = websiteLink(u.official_site);
  const fixed = FIELDS.filter(([k]) => !isBlankHtml(u[k]));
  const extra: Obj[] = (u.information_sections ?? []).filter((s: Obj) => !isBlankHtml(s.details));
  const empty = fixed.length + extra.length === 0;
  return (
    <>
      <p className="mb-4 text-sm"><A href="/universities">← همهٔ دانشگاه‌ها</A></p>
      <Card>
        <div className="flex flex-wrap items-center gap-5">
          <UniversityMark name={u.institution_name} id={u.has_logo ? u.univ_key : null} logoV={u.logo_v} size="h-28 w-40" px={480} />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-extrabold tracking-wide" dir="ltr">{u.institution_name}</h1>
            {u.name_fa && <div className="mt-1 text-sm text-muted">{u.name_fa}</div>}
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
              <span className="flex items-center gap-1.5"><IconPin className="h-4 w-4 text-brand" />{[u.municipality_name, u.nation_name].filter(Boolean).join('، ') || '—'}</span>
              {site && <a href={site.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 font-bold text-brand hover:underline" dir="ltr"><IconGlobe className="h-4 w-4" />{site.label}</a>}
            </div>
          </div>
          {u.programs_count > 0 && <Link href={`/programs?institutionId=${u.univ_key}`} className={btn}>{u.programs_count.toLocaleString('en-US')} برنامهٔ تحصیلی ←</Link>}
        </div>
      </Card>

      {empty && <p className="rounded-2xl border border-dashed border-slate-200 bg-white/60 px-4 py-8 text-center text-sm text-muted">اطلاعات تکمیلی این دانشگاه هنوز ثبت نشده است.</p>}
      {fixed.map(([k, label], i) => <Section key={k} title={label} html={u[k]} open={i === 0} />)}
      {extra.length > 0 && <h2 className="mb-3 mt-8 text-lg font-extrabold">اطلاعات بیشتر</h2>}
      {extra.map((s) => <Section key={s.sectionKey} title={String(s.heading ?? '').trim() || 'بدون عنوان'} html={s.details} />)}
    </>
  );
}

export default function UniversityPage() {
  return <Suspense fallback={<Loading />}><Detail /></Suspense>;
}

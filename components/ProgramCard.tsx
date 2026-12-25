'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ApplyButton } from './ApplyButton';
import { Badge, btnGhost } from './ui';
import { IconGlobe, IconPin } from './icons';
import { QUAL_FA, langFa, money, placeFa, termFa, websiteLink, yearsFa } from '@/lib/fa';
import { finalPrice, hasDiscount, openTermNames, sortedTerms } from '@/lib/programs';
import { tr, trFaculty } from '@/lib/translations';
import { API_URL } from '@/lib/api';
import type { Obj } from '@/lib/types';

const PALETTE = ['from-rose-500 to-red-600', 'from-sky-500 to-blue-600', 'from-emerald-500 to-teal-600', 'from-amber-500 to-orange-600', 'from-violet-500 to-purple-600', 'from-slate-600 to-slate-800'];

/** Address of a university's logo; `w` asks the backend for a small copy (128, 256 or 480 px wide are kept ready). */
export const logoUrl = (id: number | string, v?: number | null, w = 256) => `${API_URL}/universities/${id}/logo?w=${w}${v ? `&v=${v}` : ''}`;

/** The university's logo (served by the backend). If it has none, or fails to load, the initials are shown instead. */
export function UniversityMark({ name, id, size = 'h-20 w-20', logoV, px = 256 }: { name: string | null; id: number | null; size?: string; logoV?: number | null; px?: 128 | 256 | 480 }) {
  const [failed, setFailed] = useState(false);
  const initials = (name ?? '?').split(/\s+/).filter((w) => /^[A-Za-z]/.test(w) && w.length > 2).slice(0, 2).map((w) => w[0]).join('') || '?';
  if (id && !failed) {
    return (
      <div className={`block ${size} overflow-hidden rounded-2xl border border-slate-200 bg-white p-2`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- served by our own API, already sized */}
        <img
          src={logoUrl(id, logoV, px)}
          alt={name ?? ''}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }
  return (
    <div className={`grid ${size} place-items-center rounded-3xl bg-gradient-to-br ${PALETTE[(id ?? 0) % PALETTE.length]} text-2xl font-extrabold text-white shadow-lg`} dir="ltr">{initials}</div>
  );
}

export const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <div className="flex items-baseline justify-between gap-4 py-1 text-sm">
    <span className="shrink-0 text-muted">{k}</span>
    <span className="min-w-0 truncate font-bold" title={typeof v === 'string' ? v : undefined}>{v}</span>
  </div>
);

export function ProgramCard({ p }: { p: Obj }) {
  const terms = sortedTerms(p.pricing);
  const open = openTermNames(p.pricing);
  const [chosen, setChosen] = useState('');
  const term = terms.find((t) => t.academicTerm === (chosen || open[0])) ?? terms[0];
  const site = websiteLink(p.official_website);
  const cur = p.currency_code as string | null;
  const cash = term && money(term.cashPaymentAmount, cur);

  return (
    <article className="mb-5 overflow-hidden rounded-[32px] border border-rose-300/50 bg-white/85 shadow-[0_12px_44px_rgba(30,40,80,0.07)] backdrop-blur transition hover:shadow-[0_16px_54px_rgba(214,39,56,0.12)]">
      <div className="grid gap-6 p-6 lg:grid-cols-[1.1fr_0.9fr_1.2fr] lg:gap-0 lg:p-8">
        {/* program */}
        <div className="flex flex-col gap-3 lg:pe-8">
          <div>
            <Link href={`/programs/${p.program_id}`} className="text-2xl font-extrabold leading-snug text-brand hover:underline" dir="auto">{tr('title', p.title)}</Link>
            <p className="mt-1 text-sm text-muted">({langFa(p.instruction_language)})</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {term && <Badge value={term.availability} />}
            {open.length > 1 && <span className="text-xs text-muted">{open.length} ترم باز</span>}
          </div>
          <p className="flex items-center gap-1.5 text-sm text-muted"><IconPin className="h-4 w-4" />{placeFa(p.city, p.country)}{p.campus_name ? ` · ${tr('campus', p.campus_name)}` : ''}</p>
          <div className="mt-auto flex flex-wrap items-end gap-2 pt-2">
            {open.length > 1 && (
              <select aria-label="انتخاب ترم" value={chosen || open[0]} onChange={(e) => setChosen(e.target.value)}
                className="h-11 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold">
                {open.map((t) => <option key={t} value={t}>{termFa(t)}</option>)}
              </select>
            )}
            <div className="min-w-36 flex-1"><ApplyButton programId={p.program_id} term={open.length ? (chosen || open[0]) : undefined} disabled={open.length === 0} /></div>
            <Link href={`/programs/${p.program_id}`} className={btnGhost}>جزئیات</Link>
          </div>
        </div>

        {/* university */}
        <div className="flex flex-col items-center justify-center gap-2 border-y border-slate-100 py-6 text-center lg:border-x lg:border-y-0 lg:px-6 lg:py-0">
          <UniversityMark name={p.institution} id={p.institution_id} logoV={p.logo_v} size="h-24 w-36" />
          <div className="text-sm font-extrabold tracking-wide" dir="ltr">{p.institution}</div>
          {site && (
            <a href={site.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm font-bold text-brand hover:underline" dir="ltr">
              <IconGlobe className="h-4 w-4" />{site.label}
            </a>
          )}
        </div>

        {/* facts and price */}
        <div className="lg:ps-8">
          <Row k="دانشکده" v={trFaculty(p.academic_unit)} />
          <Row k="مقطع" v={QUAL_FA[p.qualification] ?? p.qualification} />
          <Row k="مدت تحصیل" v={yearsFa(p.study_period)} />
          {money(p.deposit_amount, cur) && <Row k="ودیعه ویزا" v={<span dir="ltr">{money(p.deposit_amount, cur)}</span>} />}
          {money(p.foundation_fee, cur) && <Row k="هزینه دوره زبان" v={<span dir="ltr">{money(p.foundation_fee, cur)}</span>} />}
          {term && (
            <>
              <div className="my-2 border-t border-slate-100" />
              <div className="flex items-baseline justify-between gap-3 py-1">
                <span className="font-extrabold text-brand">{termFa(term.academicTerm)}</span>
                <span className="flex items-baseline gap-2" dir="ltr">
                  {hasDiscount(term) && <s className="text-sm text-slate-400">{Number(term.standardTuition).toLocaleString('en-US')}</s>}
                  <b className="text-lg">{money(finalPrice(term), cur) ?? '—'}</b>
                </span>
              </div>
              {cash && (
                <div className="mt-2 flex items-center justify-between rounded-2xl border border-amber-200 bg-gradient-to-l from-amber-50 to-yellow-50 px-4 py-3">
                  <span className="font-extrabold">پرداخت نقدی</span>
                  <span className="font-extrabold text-red-800" dir="ltr">{cash}</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}

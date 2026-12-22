'use client';
import Link from 'next/link';
import { UniversityMark } from '@/components/ProgramCard';
import { IconArrow, IconPin } from '@/components/icons';
import { QUAL_FA, money, placeFa, termFa } from '@/lib/fa';
import { finalPrice, hasDiscount, openTermNames, sortedTerms } from '@/lib/programs';
import { tr } from '@/lib/translations';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

/** Six real programs that have an open term, discounted ones first. */
export function FeaturedPrograms() {
  const { data } = useApi<Obj>('/programs?limit=100&availability=Available', false);
  const rows: Obj[] = data?.data ?? [];
  const open = (p: Obj) => { const t = sortedTerms(p.pricing); const name = openTermNames(p.pricing)[0]; return t.find((x) => x.academicTerm === name) ?? t[0]; };
  // one program per university (so the six cards are different), discounted ones first; then fill up
  const disc = (p: Obj) => { const t = open(p); return !!t && hasDiscount(t); };
  const ordered = [...rows.filter(disc), ...rows.filter((p) => !disc(p))];
  const seen = new Set<unknown>();
  const picked = ordered.filter((p) => !seen.has(p.institution_id) && !!seen.add(p.institution_id)).slice(0, 6);

  if (!data) return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-60 animate-pulse rounded-[28px] bg-white/70" />)}</div>;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {picked.map((p) => {
        const t = open(p); const cur = p.currency_code as string | null;
        const off = t && hasDiscount(t) ? Math.round((1 - finalPrice(t) / Number(t.standardTuition)) * 100) : 0;
        return (
          <Link key={p.program_id} href={`/programs/${p.program_id}`} className="group relative flex flex-col rounded-[28px] border border-slate-200/70 bg-white p-5 shadow-[0_10px_40px_rgba(30,40,80,0.06)] transition hover:-translate-y-1 hover:shadow-[0_22px_54px_rgba(6,44,81,0.14)]">
            {off > 0 && <span className="absolute end-4 top-4 rounded-full bg-brand px-3 py-1 text-xs font-extrabold text-white">{off}٪ تخفیف</span>}
            <div className="flex items-center gap-3">
              <UniversityMark name={p.institution} id={p.institution_id} size="h-16 w-20 shrink-0" />
              <div className="min-w-0 text-xs font-bold text-muted" dir="ltr"><span className="block truncate text-start">{p.institution}</span></div>
            </div>
            <h3 className="mt-4 line-clamp-2 min-h-[3.5rem] text-lg font-extrabold leading-7 text-navy group-hover:text-brand" dir="auto">{tr('title', p.title)}</h3>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted"><IconPin className="h-4 w-4" />{placeFa(p.city, p.country)} · {QUAL_FA[p.qualification] ?? p.qualification}</p>
            {t && (
              <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-4">
                <span className="text-xs font-bold text-navy/70">{termFa(t.academicTerm)}<br />شهریهٔ سالانه</span>
                <span className="text-end" dir="ltr">
                  {off > 0 && <s className="block text-xs text-slate-400">{Number(t.standardTuition).toLocaleString('en-US')}</s>}
                  <b className="text-xl font-extrabold text-navy">{money(finalPrice(t), cur) ?? '—'}</b>
                </span>
              </div>
            )}
          </Link>
        );
      })}
      <div className="col-span-full mt-2 text-center"><Link href="/programs?availability=Available" className="inline-flex h-12 items-center gap-2 rounded-full bg-navy px-8 text-sm font-bold text-white transition hover:bg-navy-700">دیدن همهٔ برنامه‌ها <IconArrow className="h-4 w-4" /></Link></div>
    </div>
  );
}

'use client';
import Link from 'next/link';
import { logoUrl } from '@/components/ProgramCard';
import { useApi } from '@/lib/use-api';
import { IconArrow, IconPin } from '@/components/icons';
import type { Obj } from '@/lib/types';

/** A grid of partner universities: big logo, Persian name, city. */
export function UniversityShowcase({ universities }: { universities?: Obj[] | null }) {
  const fetched = useApi<Obj>(universities ? null : '/universities?limit=100', false);
  const list: Obj[] = (universities ?? fetched.data?.data ?? []).filter((u: Obj) => u.has_logo).slice(0, 8);
  return (
    <section>
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <span className="text-xs font-extrabold tracking-wide text-brand">دانشگاه‌ها</span>
        <h2 className="mt-2 text-3xl font-extrabold leading-snug text-navy md:text-4xl">با دانشگاه‌های ترکیه آشنا شوید</h2>
        <p className="mt-3 text-base leading-8 text-muted">دانشگاه‌های خصوصی و معتبر استانبول و شهرهای دیگر؛ با امکانات، موقعیت و اطلاعات کامل هر دانشگاه.</p>
      </div>
      <div className="grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4">
        {(list.length ? list : Array.from({ length: 8 }, () => null)).map((u, i) => u ? (
          <Link key={u.univ_key} href={`/universities/${u.univ_key}`} className="group flex flex-col items-center rounded-[28px] border border-slate-200/70 bg-white p-6 text-center shadow-[0_10px_40px_rgba(30,40,80,0.05)] transition hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(6,44,81,0.14)]">
            <div className="block h-24 w-full overflow-hidden rounded-2xl bg-slate-50 p-3 transition group-hover:bg-brand-soft/60">
              {/* eslint-disable-next-line @next/next/no-img-element -- served by our own API */}
              <img src={logoUrl(u.univ_key, u.logo_v, 256)} alt="" loading="lazy" className="h-full w-full object-contain" />
            </div>
            <h3 className="mt-4 line-clamp-2 min-h-[3rem] text-sm font-extrabold leading-6 text-navy">{u.name_fa || u.institution_name}</h3>
            <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-muted"><IconPin className="h-4 w-4 text-brand" />{u.municipality_name}</span>
          </Link>
        ) : <div key={i} className="h-56 animate-pulse rounded-[28px] bg-white/70" />)}
      </div>
      <div className="mt-8 text-center"><Link href="/universities" className="inline-flex h-12 items-center gap-2 rounded-full bg-navy px-7 text-sm font-bold text-white transition hover:bg-navy-700">همهٔ دانشگاه‌ها <IconArrow className="h-4 w-4" /></Link></div>
    </section>
  );
}

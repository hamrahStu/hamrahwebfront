'use client';
import Link from 'next/link';
import { API_URL } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

/** A slow, endless row of the partner universities' logos (only the ones that have a logo). */
export function UniversityStrip() {
  const { data } = useApi<Obj>('/universities?limit=100', false);
  const list: Obj[] = (data?.data ?? []).filter((u: Obj) => u.has_logo);
  if (list.length < 4) return <div className="h-24" />;
  const row = (suffix: string, hidden = false) => list.map((u) => (
    <Link key={`${u.univ_key}${suffix}`} href={`/universities/${u.univ_key}`} tabIndex={hidden ? -1 : undefined} aria-hidden={hidden || undefined} title={u.institution_name}
      className="grid h-20 w-40 shrink-0 place-items-center rounded-2xl border border-slate-200/70 bg-white px-4 opacity-80 grayscale transition hover:opacity-100 hover:grayscale-0">
      {/* eslint-disable-next-line @next/next/no-img-element -- served by our own API */}
      <img src={`${API_URL}/universities/${u.univ_key}/logo${u.logo_v ? `?v=${u.logo_v}` : ''}`} alt={hidden ? '' : u.institution_name} loading="lazy" className="max-h-14 w-full object-contain" />
    </Link>
  ));
  return (
    <div className="marquee overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]" dir="ltr">
      <div className="marquee-track flex w-max gap-4">{row('a')}{row('b', true)}</div>
    </div>
  );
}

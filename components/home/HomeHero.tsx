'use client';
import Link from 'next/link';
import { IconArrow, IconCheck, IconSpark, IconWhatsApp } from '@/components/icons';
import { API_URL } from '@/lib/api';
import { whatsappLink } from '@/lib/site';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';
import { IstanbulScene } from './IstanbulScene';

const fmt = (v: number | undefined) => (v === undefined ? '—' : v.toLocaleString('en-US'));

export function HomeHero() {
  const available = useApi<Obj>('/programs?limit=1&availability=Available', false);
  const universities = useApi<Obj>('/universities?limit=100', false);
  const logos: Obj[] = (universities.data?.data ?? []).filter((u: Obj) => u.has_logo).slice(0, 4);

  return (
    <section className="grid items-center gap-10 py-4 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:py-10">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-4 py-1.5 text-xs font-extrabold text-brand">
          <IconSpark className="h-4 w-4" /> مشاوره و اخذ پذیرش برای شما رایگان است
        </span>
        <h1 className="mt-6 text-4xl font-extrabold leading-[1.5] text-navy sm:text-5xl lg:text-[3.3rem]">
          دانشگاه و رشتهٔ رویایی‌ات را<br /><span className="relative text-brand">در ترکیه پیدا کن
            <svg className="absolute -bottom-1 start-0 w-full text-brand/30" viewBox="0 0 300 10" preserveAspectRatio="none" aria-hidden><path d="M3 7C80 1 220 1 297 6" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg>
          </span>
        </h1>
        <p className="mt-6 max-w-xl text-base leading-9 text-muted sm:text-lg">
          همهٔ برنامه‌های دانشگاه‌های ترکیه با شهریهٔ واقعی و ترم باز؛ از انتخاب رشته تا روز اول دانشگاه، یک مشاور کنار توست.
        </p>

        <ul className="mt-7 space-y-3">
          {['در بسیاری از برنامه‌ها پذیرش بدون آزمون ورودی اختصاصی ممکن است', 'شهریه مستقیم به حساب رسمی دانشگاه پرداخت می‌شود', 'از انتخاب رشته تا استقرار در ترکیه، کنار شما هستیم'].map((t) => (
            <li key={t} className="flex items-center gap-3 text-sm font-bold text-navy"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-600"><IconCheck className="h-4 w-4" /></span>{t}</li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link href="/programs" className="inline-flex h-13 items-center gap-2 rounded-full bg-brand px-8 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(214,39,56,0.3)] transition hover:bg-brand-dark">دیدن رشته‌ها <IconArrow className="h-4 w-4" /></Link>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-300 bg-white px-6 text-sm font-extrabold text-navy transition hover:border-[#1fa855] hover:text-[#188a45]"><IconWhatsApp className="h-5 w-5 text-[#1fa855]" /> مشاورهٔ رایگان</a>
        </div>
      </div>

      {/* illustrated scene with floating UI cards */}
      <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
        <div className="overflow-hidden rounded-[36px] shadow-[0_30px_80px_rgba(6,44,81,0.22)] ring-1 ring-slate-200/70 [aspect-ratio:600/560]">
          <IstanbulScene className="h-full w-full" />
        </div>
        <div className="floaty absolute -start-3 top-10 flex items-center gap-3 rounded-2xl bg-white p-3 pe-5 shadow-[0_18px_44px_rgba(6,44,81,0.18)] sm:-start-8">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-emerald-600"><IconCheck className="h-5 w-5" /></span>
          <div><div className="text-sm font-extrabold text-navy">پرونده تأیید شد</div><div className="text-[11px] text-muted">پیگیری لحظه‌ای از پنل شما</div></div>
        </div>
        <div className="floaty absolute -end-3 bottom-24 rounded-2xl bg-white p-4 shadow-[0_18px_44px_rgba(6,44,81,0.18)] [animation-delay:-3s] sm:-end-6">
          <div className="text-3xl font-extrabold leading-none text-brand">{fmt(available.data?.total)}</div>
          <div className="mt-1.5 text-[11px] font-bold text-navy/70">برنامه با ترم باز</div>
        </div>
        {logos.length > 0 && (
          <div className="absolute -bottom-5 start-6 flex items-center gap-3 rounded-full bg-white py-2 pe-5 ps-2 shadow-[0_18px_44px_rgba(6,44,81,0.18)]">
            <span className="flex -space-x-2 space-x-reverse" dir="ltr">
              {logos.map((u) => (
                // eslint-disable-next-line @next/next/no-img-element -- served by our own API
                <img key={u.univ_key} src={`${API_URL}/universities/${u.univ_key}/logo${u.logo_v ? `?v=${u.logo_v}` : ''}`} alt="" className="h-9 w-9 rounded-full border-2 border-white bg-white object-contain p-0.5 ring-1 ring-slate-200" />
              ))}
            </span>
            <span className="text-xs font-extrabold text-navy">{fmt(universities.data?.total)} دانشگاه همکار</span>
          </div>
        )}
      </div>
    </section>
  );
}

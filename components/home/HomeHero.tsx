'use client';
import Link from 'next/link';
import { IconArrow, IconCap, IconCheck, IconPin, IconSearch, IconSpark, IconWhatsApp } from '@/components/icons';
import { whatsappLink } from '@/lib/site';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

const fmt = (v: number | undefined) => (v === undefined ? '—' : v.toLocaleString('en-US'));

// A designed sample of the programs page (no live data on purpose: it never changes or breaks with imports).
const SAMPLE = [
  { title: 'مهندسی نرم‌افزار', meta: 'استانبول · کارشناسی', tag: 'تخفیف شهریه' },
  { title: 'پزشکی', meta: 'استانبول · دکترای پیوسته', tag: 'ترم باز' },
  { title: 'معماری', meta: 'استانبول · کارشناسی', tag: 'ترم باز' },
];

function SampleCard({ title, meta, tag }: { title: string; meta: string; tag: string }) {
  return (
    <div className="relative flex flex-col rounded-3xl border border-slate-200/80 bg-white p-5 text-start shadow-[0_8px_30px_rgba(30,40,80,0.06)]">
      <span className="absolute end-4 top-4 rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-extrabold text-brand">{tag}</span>
      <div className="flex items-center gap-3">
        <span className="grid h-14 w-16 shrink-0 place-items-center rounded-2xl border border-slate-200 bg-slate-50 text-navy/60"><IconCap className="h-7 w-7" /></span>
        <span className="space-y-1.5"><i className="block h-2 w-24 rounded-full bg-slate-200" /><i className="block h-2 w-14 rounded-full bg-slate-100" /></span>
      </div>
      <h3 className="mt-4 text-lg font-extrabold leading-7 text-navy">{title}</h3>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted"><IconPin className="h-4 w-4" />{meta}</p>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="space-y-1.5"><i className="block h-2 w-16 rounded-full bg-slate-200" /><i className="block h-3 w-24 rounded-full bg-navy/15" /></span>
        <span className="rounded-full bg-brand px-4 py-2 text-[11px] font-extrabold text-white">ثبت درخواست</span>
      </div>
    </div>
  );
}

/** Centered headline, then a browser-style preview of the real product (live programs) fading out below. */
export function HomeHero({ available: availableCount }: { available?: number | null }) {
  const fetched = useApi<Obj>(availableCount != null ? null : '/programs?limit=1&availability=Available', false);
  const available = { data: availableCount != null ? { total: availableCount } : fetched.data };

  return (
    <section className="relative pt-6 text-center md:pt-12">
      <div className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-[760px] w-screen -translate-x-1/2 [background:radial-gradient(40%_45%_at_50%_30%,rgba(214,39,56,0.10),transparent),radial-gradient(30%_40%_at_85%_30%,rgba(6,44,81,0.10),transparent),radial-gradient(30%_40%_at_15%_35%,rgba(6,44,81,0.07),transparent)]" />

      <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-extrabold text-navy shadow-sm">
        <IconSpark className="h-4 w-4 text-brand" /> مشاوره و اخذ پذیرش برای شما رایگان است
      </span>
      <h1 className="mx-auto mt-6 max-w-4xl text-[1.85rem] font-extrabold leading-[1.45] tracking-tight text-navy sm:text-5xl lg:text-[3.5rem]">
        دانشگاه و رشتهٔ رویایی‌ات را<br /><span className="text-brand">در ترکیه پیدا کن</span>
      </h1>
      <p className="mx-auto mt-6 max-w-2xl text-base leading-9 text-muted sm:text-lg">
        همهٔ برنامه‌های دانشگاه‌های ترکیه با شهریهٔ واقعی و ترم باز؛ از انتخاب رشته تا روز اول دانشگاه، یک مشاور کنار توست.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/programs" className="inline-flex h-13 items-center gap-2 rounded-full bg-brand px-8 py-3.5 text-sm font-extrabold text-white shadow-[0_14px_30px_rgba(214,39,56,0.32)] transition hover:bg-brand-dark">دیدن رشته‌ها <IconArrow className="h-4 w-4" /></Link>
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex h-[52px] items-center gap-2 rounded-full border border-slate-300 bg-white px-6 text-sm font-extrabold text-navy transition hover:border-[#1fa855] hover:text-[#188a45]"><IconWhatsApp className="h-5 w-5 text-[#1fa855]" /> مشاورهٔ رایگان</a>
      </div>

      {/* product preview */}
      <div className="relative mx-auto mt-14 max-w-5xl">
        <div className="relative max-h-[430px] overflow-hidden rounded-t-[32px] border border-slate-200/80 bg-[#f6f8fc] shadow-[0_40px_100px_rgba(6,44,81,0.18)] [mask-image:linear-gradient(to_bottom,black_72%,transparent)]">
          <div className="flex items-center gap-2 border-b border-slate-200/80 bg-white px-5 py-3.5">
            <span className="flex gap-1.5" dir="ltr"><i className="h-3 w-3 rounded-full bg-[#ff5f57]" /><i className="h-3 w-3 rounded-full bg-[#febc2e]" /><i className="h-3 w-3 rounded-full bg-[#28c840]" /></span>
            <span className="mx-auto flex h-8 w-full max-w-xs items-center justify-center gap-2 rounded-full bg-slate-100 text-xs font-semibold text-slate-500"><IconSearch className="h-3.5 w-3.5" /> همراه دانشجو · رشته‌ها</span>
          </div>
          <div className="p-5 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {['دانشگاه', 'مقطع', 'زبان تحصیل', 'شهر'].map((f) => <span key={f} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-navy/70">{f} ⌄</span>)}
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {SAMPLE.map((c) => <SampleCard key={c.title} {...c} />)}
            </div>
          </div>
        </div>

        <div className="floaty absolute -start-4 top-36 hidden items-center gap-3 rounded-2xl bg-white p-3 pe-5 text-start shadow-[0_18px_44px_rgba(6,44,81,0.2)] xl:flex xl:-start-40">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-emerald-600"><IconCheck className="h-5 w-5" /></span>
          <div><div className="text-sm font-extrabold text-navy">پرونده تأیید شد</div><div className="text-[11px] text-muted">پیگیری لحظه‌ای از پنل شما</div></div>
        </div>
        {available.data && (
        <div className="floaty absolute -end-4 top-52 hidden rounded-2xl bg-white p-4 text-start shadow-[0_18px_44px_rgba(6,44,81,0.2)] [animation-delay:-3s] xl:block xl:-end-36">
          <div className="text-3xl font-extrabold leading-none text-brand">{fmt(available.data?.total)}</div>
          <div className="mt-1.5 text-[11px] font-bold text-navy/70">برنامه با ترم باز</div>
        </div>
        )}
      </div>
    </section>
  );
}

import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { IconArrow, IconCheck, IconWhatsApp } from '@/components/icons';
import { SITE, whatsappLink } from '@/lib/site';

export const metadata: Metadata = {
  title: 'درباره ما',
  description: 'همراه دانشجو (HD EDUCATION) مجموعه مشاوره تحصیلی در استانبول؛ انتخاب رشته، پذیرش دانشگاه‌های خصوصی ترکیه، بورسیه، اقامت دانشجویی و استقرار.',
  alternates: { canonical: '/about' },
};

const STATS = [
  { n: '5,000+', l: 'برنامه تحصیلی' },
  { n: '37', l: 'دانشگاه همکار' },
  { n: '7+', l: 'سال تجربه در ترکیه' },
];

const AUDIENCE = [
  { t: 'دانش‌آموزان و فارغ‌التحصیلان دبیرستان', d: 'برای شروع لیسانس در ترکیه؛ از انتخاب رشته تا اولین ترم.' },
  { t: 'دانشجویان لیسانس', d: 'برای ادامه با فوق‌لیسانس، یا انتقال و تغییر دانشگاه.' },
  { t: 'خانواده‌ها', d: 'برای دیدن هزینه واقعی، شرایط و ریسک‌ها پیش از هر تصمیم مالی.' },
  { t: 'دانشجویان فعلی ترکیه', d: 'برای تمدید و رفع مشکلات اقامت و ثبت‌نام.' },
];

const COMPARE = [
  ['اطلاعات برنامه‌ها', 'پراکنده در ده‌ها سایت دانشگاه', 'یک‌جا، قابل فیلتر و مقایسه'],
  ['هزینه‌ها', 'معمولاً بعد از تماس مشخص می‌شود', 'از ابتدا روشن؛ مشاوره و پذیرش رایگان'],
  ['پیگیری پرونده', 'ایمیل و پیام‌های جدا از هم', 'یک پنل با وضعیت و اعلان‌ها'],
  ['پس از پذیرش', 'تنها در مراحل اقامت و ورود', 'اقامت، استقبال و خوابگاه همراه شماست'],
];

const VALUES = [
  { t: 'شفافیت', d: 'شهریه، ترم‌های باز و شرایط هر برنامه همان‌طور که هست نمایش داده می‌شود.' },
  { t: 'تناسب، نه نام‌آوری', d: 'دانشگاه را بر اساس شرایط شما انتخاب می‌کنیم؛ از جمله وضعیت تأیید مدرک برای بازگشت به ایران.' },
  { t: 'پیگیری تا آخر', d: 'کار ما با گرفتن پذیرش تمام نمی‌شود؛ بعد از آن هم کنار شما هستیم.' },
];

export default function AboutPage() {
  return (
    <div className="space-y-20 md:space-y-28">
      {/* intro */}
      <section className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <span className="text-xs font-extrabold tracking-wide text-brand">درباره همراه دانشجو</span>
          <h1 className="mt-2 text-3xl font-extrabold leading-snug text-navy md:text-5xl md:leading-[1.25]">کنار شما، از اولین سؤال تا اولین روز دانشگاه</h1>
          <p className="mt-5 leading-9 text-muted">{SITE.name} (HD EDUCATION) مجموعه مشاوره تحصیلی در استانبول است. ما به دانشجویان و خانواده‌ها کمک می‌کنیم با اطلاعات درست، هزینه روشن و پشتیبانی واقعی، دانشگاه و رشته مناسب را در ترکیه پیدا کنند و مسیر پذیرش را تا پایان طی کنند.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/programs" className="inline-flex h-12 items-center rounded-full bg-brand px-7 text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(214,39,56,0.3)] transition hover:bg-brand-dark">دیدن رشته‌ها</Link>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-200 bg-white px-7 text-sm font-bold text-navy transition hover:border-brand/40"><IconWhatsApp className="h-5 w-5 text-emerald-600" /> مشاوره رایگان</a>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-3 -z-10 rounded-[40px] bg-brand-soft" />
          <Image src="/about/campus.jpg" alt="دانشجویان بین‌المللی در یک دانشگاه در استانبول" width={1536} height={1024} priority sizes="(min-width:1024px) 560px, 100vw" className="h-auto w-full rounded-[32px] object-cover shadow-[0_30px_70px_rgba(6,44,81,0.2)]" />
        </div>
      </section>

      {/* numbers */}
      <section className="grid grid-cols-3 gap-3 md:gap-6">
        {STATS.map((x) => (
          <div key={x.l} className="border-s-4 border-brand ps-4 md:ps-6">
            <div className="text-3xl font-extrabold text-navy md:text-5xl"><span dir="ltr">{x.n}</span></div>
            <div className="mt-1 text-xs font-bold text-muted md:text-sm">{x.l}</div>
          </div>
        ))}
      </section>

      {/* who we help */}
      <section className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <span className="text-xs font-extrabold tracking-wide text-brand">برای چه کسانی؟</span>
          <h2 className="mt-2 text-3xl font-extrabold leading-snug text-navy md:text-4xl">هر کسی که می‌خواهد درست تصمیم بگیرد</h2>
          <p className="mt-4 leading-9 text-muted">از اولین جستجو تا استقرار در شهر جدید؛ مسیر هر کس متفاوت است و پیشنهاد ما هم همین‌طور.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {AUDIENCE.map((a, i) => (
            <div key={a.t} className="relative overflow-hidden rounded-3xl bg-white p-6 ring-1 ring-slate-200/70">
              <span className="absolute -start-1 -top-3 text-7xl font-extrabold text-brand/10"><span dir="ltr">0{i + 1}</span></span>
              <h3 className="relative mb-2 font-extrabold text-navy">{a.t}</h3>
              <p className="relative text-sm leading-8 text-muted">{a.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* alone vs with us */}
      <section>
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <span className="text-xs font-extrabold tracking-wide text-brand">تفاوت</span>
          <h2 className="mt-2 text-3xl font-extrabold leading-snug text-navy md:text-4xl">تنهایی یا با همراه دانشجو</h2>
        </div>
        <div className="overflow-hidden rounded-[32px] bg-white shadow-[0_10px_40px_rgba(30,40,80,0.06)] ring-1 ring-slate-200/70">
          <div className="grid grid-cols-[0.8fr_1fr_1fr] bg-slate-50 text-xs font-extrabold md:text-sm">
            <div className="p-4 text-muted md:p-5" />
            <div className="p-4 text-muted md:p-5">مسیر تنها</div>
            <div className="bg-brand p-4 text-white md:p-5">با همراه دانشجو</div>
          </div>
          {COMPARE.map(([k, a, b]) => (
            <div key={k} className="grid grid-cols-[0.8fr_1fr_1fr] border-t border-slate-100 text-xs leading-7 md:text-sm">
              <div className="p-4 font-extrabold text-navy md:p-5">{k}</div>
              <div className="p-4 text-muted md:p-5">{a}</div>
              <div className="flex items-start gap-2 bg-brand-soft/50 p-4 font-bold text-navy md:p-5"><IconCheck className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />{b}</div>
            </div>
          ))}
        </div>
      </section>

      {/* values */}
      <section className="grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-x-reverse md:divide-slate-200">
        {VALUES.map((v) => (
          <div key={v.t} className="md:px-8 first:md:ps-0 last:md:pe-0">
            <h3 className="mb-3 text-xl font-extrabold text-navy">{v.t}</h3>
            <p className="text-sm leading-8 text-muted">{v.d}</p>
          </div>
        ))}
      </section>

      {/* visit */}
      <section className="rounded-[40px] border border-slate-200/70 bg-white p-6 shadow-[0_10px_40px_rgba(30,40,80,0.06)] md:p-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="flex flex-col justify-center">
            <span className="text-xs font-extrabold tracking-wide text-brand">دفتر ما</span>
            <h2 className="mt-2 text-2xl font-extrabold leading-snug text-navy md:text-3xl">ما را در استانبول ملاقات کنید</h2>
            <p className="mt-3 leading-9 text-muted">{SITE.contact.address}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/contact" className="inline-flex h-11 items-center gap-1.5 rounded-full bg-navy px-6 text-sm font-bold text-white transition hover:opacity-90">راه‌های تماس <IconArrow className="h-4 w-4" /></Link>
              <a href={SITE.contact.mapLink} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center rounded-full border border-slate-200 px-6 text-sm font-bold text-navy transition hover:border-brand/40">مسیریابی روی نقشه</a>
            </div>
          </div>
          <iframe title="نقشه دفتر" src={SITE.contact.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-64 w-full rounded-3xl border-0 md:h-72" />
        </div>
      </section>
    </div>
  );
}

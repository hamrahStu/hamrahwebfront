import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { organizationJsonLd, websiteJsonLd } from '@/lib/seo';
import { Faq } from '@/components/home/Faq';
import { HomeHero } from '@/components/home/HomeHero';
import { UniversityShowcase } from '@/components/home/UniversityShowcase';
import { UniversityStrip } from '@/components/home/UniversityStrip';
import { IconArrow, IconCap, IconCheck, IconFile, IconGlobe, IconPin, IconPlane, IconSearch, IconTag, IconUpload, IconUsers, IconWhatsApp } from '@/components/icons';
import { homeData } from '@/lib/server-data';
import { whatsappLink } from '@/lib/site';

const SERVICES = [
  { icon: IconSearch, title: 'مشاوره انتخاب رشته و دانشگاه', text: 'بودجه، زبان تحصیل، اعتبار دانشگاه و هدف آینده شما را کنار هم می‌گذاریم تا انتخاب بر اساس نام‌آوری نباشد؛ بر اساس تناسب.', hot: false },
  { icon: IconFile, title: 'پذیرش و ثبت‌نام', text: 'در بسیاری از برنامه‌های دانشگاه‌های خصوصی، پذیرش بدون آزمون ورودی اختصاصی ممکن است. پرونده را قدم‌به‌قدم پیگیری می‌کنیم.', hot: true },
  { icon: IconTag, title: 'بورسیه و تخفیف شهریه', text: 'شهریه، تخفیف‌ها و شرایط پرداخت دانشگاه‌ها را مقایسه می‌کنیم تا پیشنهاد مالی مناسب‌تری برای شما پیدا شود.', hot: false },
  { icon: IconGlobe, title: 'تحصیل به ترکی یا انگلیسی', text: 'برنامه‌های انگلیسی و ترکی، و دانشگاه‌هایی که پیش از رشته، دوره آمادگی زبان دارند.', hot: false },
  { icon: IconPin, title: 'اقامت دانشجویی', text: 'راهنمایی و پیگیری مدارک و شرایط قانونی اقامت، همراه با آگاهی از اعتبار ثبت‌نام و وضعیت دانشگاه.', hot: false },
  { icon: IconPlane, title: 'استقبال و استقرار', text: 'هماهنگی استقبال فرودگاهی، معرفی خوابگاه و همراهی در ثبت‌نام حضوری؛ تا در روزهای اول تنها نباشید.', hot: false },
];

const STEPS = [
  { icon: IconSearch, title: 'برنامه را پیدا کنید', text: 'با فیلتر دانشگاه، مقطع، زبان، شهر و شهریه، دقیق همان چیزی را ببینید که می‌خواهید.' },
  { icon: IconFile, title: 'درخواست بسازید', text: 'اطلاعات شخصی و تحصیلی را در چند مرحله ساده وارد کنید.' },
  { icon: IconUpload, title: 'مدارک را بفرستید', text: 'پاسپورت، ریز نمرات و مدرک زبان را امن بارگذاری کنید.' },
  { icon: IconCap, title: 'پذیرش بگیرید', text: 'وضعیت پرونده و پیام کارشناسان را از پنل خود دنبال کنید.' },
];

const PROMISES = [
  'مشاوره و اخذ پذیرش برای شما رایگان است',
  'شهریه مستقیماً به حساب رسمی دانشگاه پرداخت می‌شود',
  'هزینه‌ها از ابتدا شفاف است؛ بدون هزینه پنهان',
  'پشتیبانی فقط تا پذیرش نیست؛ بعد از آن هم کنار شما هستیم',
];

const Heading = ({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) => (
  <div className="mx-auto mb-10 max-w-2xl text-center">
    <span className="text-xs font-extrabold tracking-wide text-brand">{kicker}</span>
    <h2 className="mt-2 text-3xl font-extrabold leading-snug text-navy md:text-4xl">{title}</h2>
    {sub && <p className="mt-3 text-base leading-8 text-muted">{sub}</p>}
  </div>
);

export const metadata: Metadata = { title: { absolute: 'همراه دانشجو | تحصیل در ترکیه، پذیرش دانشگاه و مشاوره رایگان' }, alternates: { canonical: '/' } };

export default async function Home() {
  const d = await homeData();
  return (
    <div className="space-y-24 md:space-y-32">
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={websiteJsonLd()} />
      <HomeHero available={d.available} />

      {/* partner universities */}
      <section className="-mt-10 md:-mt-16">
        <p className="mb-5 text-center text-sm font-bold text-muted">دانشگاه‌هایی که می‌توانید در آن‌ها درخواست بدهید</p>
        <UniversityStrip universities={d.universities} />
        <div className="mt-4 text-center"><Link href="/universities" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline">مشاهده همه دانشگاه‌ها <IconArrow className="h-4 w-4" /></Link></div>
      </section>

      {/* services */}
      <section>
        <Heading kicker="خدمات ما" title="از اولین سؤال تا اولین روز دانشگاه" sub="هر مرحله از مسیر تحصیل در ترکیه را یک‌جا و با یک تیم پیش ببرید." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <div key={s.title} className={`group relative overflow-hidden rounded-[28px] border p-7 transition hover:-translate-y-1 ${s.hot ? 'border-transparent bg-gradient-to-br from-brand to-[#a8132a] text-white shadow-[0_24px_60px_rgba(214,39,56,0.3)]' : 'border-slate-200/70 bg-white shadow-[0_10px_40px_rgba(30,40,80,0.06)] hover:shadow-[0_20px_50px_rgba(6,44,81,0.12)]'}`}>
              <div className={`mb-5 grid h-14 w-14 place-items-center rounded-2xl ${s.hot ? 'bg-white/20 text-white' : 'bg-brand-soft text-brand'}`}><s.icon className="h-7 w-7" /></div>
              <h3 className="mb-2 text-lg font-extrabold">{s.title}</h3>
              <p className={`text-sm leading-8 ${s.hot ? 'text-white/85' : 'text-muted'}`}>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <UniversityShowcase universities={d.universities} />

      {/* how it works */}
      <section className="relative isolate overflow-hidden rounded-[40px] bg-navy px-6 py-14 text-white md:px-12 md:py-20">
        <div className="dots absolute inset-0 -z-10 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]" />
        <div className="absolute -end-20 -top-20 -z-10 h-80 w-80 rounded-full bg-brand/25 blur-[100px]" />
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-xs font-extrabold tracking-wide text-[#ff7b88]">مسیر پذیرش</span>
          <h2 className="mt-2 text-3xl font-extrabold leading-snug md:text-4xl">چهار قدم تا پذیرش</h2>
          <p className="mt-3 leading-8 text-white/70">ساده، قابل‌پیگیری و بدون سردرگمی؛ هر زمان خواستید با مشاور خود صحبت کنید.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.title} className="glass relative rounded-[28px] p-6">
              <span className="absolute end-5 top-4 text-5xl font-extrabold text-white/10" dir="ltr">{i + 1}</span>
              <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-white text-navy"><s.icon className="h-7 w-7" /></div>
              <h3 className="mb-2 text-lg font-extrabold">{s.title}</h3>
              <p className="text-sm leading-8 text-white/70">{s.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center"><Link href="/register" className="inline-flex h-12 items-center rounded-full bg-brand px-8 text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(214,39,56,0.4)] transition hover:bg-brand-dark">شروع کنید؛ رایگان</Link></div>
      </section>

      {/* promise */}
      <section className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <span className="text-xs font-extrabold tracking-wide text-brand">چرا همراه دانشجو</span>
          <h2 className="mt-2 text-3xl font-extrabold leading-snug text-navy md:text-4xl">شفاف، رایگان برای شما، و تا آخر مسیر</h2>
          <p className="mt-4 leading-9 text-muted">ما با دانشگاه‌های خصوصی ترکیه همکاری رسمی داریم؛ به همین دلیل مشاوره و گرفتن پذیرش برای دانشجو هزینه‌ای ندارد. هدف ما این است که با اطلاعات درست و هزینه روشن تصمیم بگیرید.</p>
          <Link href="/about" className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline">درباره ما بیشتر بخوانید <IconArrow className="h-4 w-4" /></Link>
        </div>
        <ul className="space-y-3">
          {PROMISES.map((t) => (
            <li key={t} className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_8px_30px_rgba(30,40,80,0.05)]">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600"><IconCheck className="h-5 w-5" /></span>
              <span className="text-sm font-bold leading-7 text-navy">{t}</span>
            </li>
          ))}
        </ul>
      </section>

      <Faq />

      {/* final call */}
      <section className="relative isolate overflow-hidden rounded-[40px] bg-brand px-6 py-14 text-center text-white shadow-[0_30px_70px_rgba(214,39,56,0.3)] md:py-20">
        <div className="dots absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <IconUsers className="mx-auto mb-4 h-10 w-10 text-white/80" />
        <h2 className="mx-auto max-w-2xl text-3xl font-extrabold leading-snug md:text-4xl">هنوز مطمئن نیستید؟ با یک مشاور صحبت کنید</h2>
        <p className="mx-auto mt-4 max-w-xl leading-9 text-white/85">سؤال‌هایتان را بپرسید؛ بدون تعهد و رایگان. معمولاً در همان روز پاسخ می‌دهیم.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-extrabold text-brand transition hover:bg-rose-50"><IconWhatsApp className="h-5 w-5" /> گفتگو در واتساپ</a>
          <Link href="/programs" className="inline-flex h-12 items-center rounded-full border border-white/40 px-7 text-sm font-bold text-white transition hover:bg-white/10">دیدن رشته‌ها</Link>
        </div>
      </section>
    </div>
  );
}

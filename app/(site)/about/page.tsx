import Link from 'next/link';
import { btn, Card, PageHeader } from '@/components/ui';
import { SITE } from '@/lib/site';

export const metadata = { title: 'درباره ما', description: 'همراه دانشجو (HD EDUCATION) مجموعهٔ مشاورهٔ تحصیلی در استانبول؛ انتخاب رشته، پذیرش دانشگاه‌های ترکیه، اقامت دانشجویی و استقرار.', alternates: { canonical: '/about' } };

const VALUES = [
  { t: 'شفافیت', d: 'شهریه، ترم‌های باز و شرایط هر برنامه همان‌طور که هست نمایش داده می‌شود.' },
  { t: 'سادگی', d: 'از جستجو تا ارسال مدارک در یک مسیر روشن و مرحله‌به‌مرحله.' },
  { t: 'پیگیری', d: 'وضعیت پرونده و پیام کارشناسان همیشه در پنل شما در دسترس است.' },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="درباره ما" sub={SITE.tagline} />
      <Card>
        <p className="leading-8 text-slate-700">{SITE.name} برای کمک به دانشجویانی ساخته شده که می‌خواهند در ترکیه تحصیل کنند. هدف ما این است که پیدا کردن برنامهٔ مناسب، ثبت درخواست و پیگیری پذیرش بدون سردرگمی و در یک‌جا انجام شود.</p>
      </Card>
      <div className="grid gap-5 sm:grid-cols-3">
        {VALUES.map((v) => (
          <Card key={v.t} className="!mb-0"><h3 className="mb-2 font-extrabold text-brand">{v.t}</h3><p className="text-sm leading-7 text-muted">{v.d}</p></Card>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3"><Link href="/programs" className={btn}>جستجوی برنامه‌ها</Link></div>
    </div>
  );
}

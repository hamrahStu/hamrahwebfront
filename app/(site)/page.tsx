'use client';
import Link from 'next/link';
import { btn, btnGhost, Card } from '@/components/ui';
import { IconCap, IconFile, IconSearch, IconUpload } from '@/components/icons';
import { useAuth } from '@/lib/auth';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

const STEPS = [
  { icon: IconSearch, title: 'برنامه را پیدا کنید', text: 'بین هزاران برنامهٔ دانشگاهی ترکیه با فیلتر دانشگاه، مقطع، زبان و شهریه جستجو کنید.' },
  { icon: IconFile, title: 'درخواست بسازید', text: 'روی «ثبت درخواست» بزنید؛ اطلاعات شخصی و تحصیلی را در چند مرحلهٔ ساده وارد کنید.' },
  { icon: IconUpload, title: 'مدارک را بارگذاری کنید', text: 'پاسپورت، دیپلم، ریز نمرات و مدرک زبان را امن بارگذاری کنید.' },
  { icon: IconCap, title: 'پیگیری کنید', text: 'وضعیت پرونده و پیام‌های کارشناسان را از پنل خود دنبال کنید.' },
];

export default function Home() {
  const { user } = useAuth();
  const programs = useApi<Obj>('/programs?limit=1', false);
  const universities = useApi<Obj>('/universities?limit=1', false);
  const available = useApi<Obj>('/programs?limit=1&availability=Available', false);
  const stat = (v: number | undefined, label: string) => (
    <div className="text-center"><div className="text-3xl font-extrabold text-brand">{v === undefined ? '…' : v.toLocaleString('en-US')}</div><div className="mt-1 text-xs font-semibold text-muted">{label}</div></div>
  );
  return (
    <>
      <section className="rounded-[40px] border border-rose-200/60 bg-white/70 px-6 py-14 text-center shadow-[0_20px_70px_rgba(30,40,80,0.07)] backdrop-blur md:py-20">
        <p className="mb-3 inline-block rounded-full bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand">تحصیل در ترکیه، با همراه شما</p>
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">رشته و دانشگاه مناسب خود را پیدا کنید و همین امروز درخواست بدهید</h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-muted">همهٔ برنامه‌های دانشگاه‌های ترکیه با شهریه، ترم‌های باز و شرایط ثبت‌نام؛ از جستجو تا ارسال مدارک، در یک‌جا.</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/programs" className={btn}>جستجوی برنامه‌ها</Link>
          {user ? <Link href={user.role === 'admin' ? '/admin' : '/dashboard'} className={btnGhost}>رفتن به پنل</Link> : <Link href="/register" className={btnGhost}>ساخت حساب کاربری</Link>}
        </div>
        <div className="mx-auto mt-12 grid max-w-xl grid-cols-3 gap-4">
          {stat(programs.data?.total, 'برنامهٔ تحصیلی')}{stat(universities.data?.total, 'دانشگاه')}{stat(available.data?.total, 'برنامهٔ دارای ترم باز')}
        </div>
      </section>

      <h2 className="mb-5 mt-14 text-center text-2xl font-extrabold">مسیر پذیرش در چهار قدم</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <Card key={s.title} className="!mb-0 text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand"><s.icon className="h-7 w-7" /></div>
            <div className="mb-1 text-xs font-bold text-brand">قدم {i + 1}</div>
            <h3 className="mb-2 font-extrabold">{s.title}</h3>
            <p className="text-sm leading-7 text-muted">{s.text}</p>
          </Card>
        ))}
      </div>
    </>
  );
}

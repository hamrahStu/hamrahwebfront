'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { AGENT_LOGIN_URL, NAV, SITE, whatsappLink } from '@/lib/site';
import { btn, btnGhost } from './ui';
import { IconCap, IconCheck, IconClock, IconClose, IconInstagram, IconMail, IconMenu, IconPhone, IconPin, IconTelegram, IconWhatsApp } from './icons';
import { LogoMark } from './Logo';

export function Logo({ className = '', onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark height={42} tile={onDark} priority />
      <span className={`text-base font-extrabold ${onDark ? 'text-white' : 'text-navy'}`}>{SITE.name}</span>
    </Link>
  );
}

export function SiteHeader() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const links = NAV.map((n) => (
    <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${active(n.href) ? 'bg-rose-50 text-brand' : 'text-slate-600 hover:text-brand'}`}>{n.label}</Link>
  ));
  const agent = (
    <a href={AGENT_LOGIN_URL} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}
      className="inline-flex h-11 items-center rounded-full border border-navy/20 bg-navy px-5 text-sm font-bold text-white transition hover:bg-navy-700">ورود ایجنت</a>
  );
  const account = loading ? <>{agent}</> : user ? (
    <>
      {agent}
      <Link href={user.role === 'admin' ? '/admin' : '/dashboard'} className={btn} onClick={() => setOpen(false)}>{user.role === 'admin' ? 'پنل مدیریت' : 'پنل من'}</Link>
      <button className={btnGhost} onClick={async () => { setOpen(false); await logout(); router.push('/'); }}>خروج</button>
    </>
  ) : (
    <>
      {agent}
      <Link href="/login" className={btnGhost} onClick={() => setOpen(false)}>ورود به پنل</Link>
      <Link href="/register" className={btn} onClick={() => setOpen(false)}>ثبت‌نام</Link>
    </>
  );
  return (
    <header className="sticky top-0 z-30 border-b border-rose-100/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Logo className="me-2" />
        <nav className="hidden flex-1 items-center gap-1 lg:flex">{links}</nav>
        <div className="ms-auto hidden items-center gap-2 lg:flex">{account}</div>
        <button type="button" aria-label="منو" aria-expanded={open} onClick={() => setOpen(!open)}
          className="ms-auto grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white lg:hidden">
          {open ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-rose-100/70 bg-white px-4 pb-4 pt-2 lg:hidden">
          <nav className="flex flex-col gap-1">{links}</nav>
          <div className="mt-3 flex flex-wrap gap-2">{account}</div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  const c = SITE.contact;
  const link = 'text-sm text-white/70 transition hover:text-white';
  const h = 'mb-5 text-sm font-extrabold text-white';
  const social = 'grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:-translate-y-0.5 hover:border-transparent hover:bg-brand hover:text-white';
  const TRUST = [
    { icon: IconCheck, t: 'مشاوره و اخذ پذیرش رایگان' },
    { icon: IconCap, t: 'همکاری رسمی با دانشگاه‌های ترکیه' },
    { icon: IconPin, t: 'دفتر فعال در استانبول' },
    { icon: IconPhone, t: 'پشتیبانی تا روز استقرار' },
  ];
  return (
    <footer className="mt-24 bg-navy text-white/80">
      {/* trust strip */}
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 lg:grid-cols-4">
          {TRUST.map((x) => (
            <div key={x.t} className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 text-white"><x.icon className="h-5 w-5" /></span>
              <span className="text-sm font-bold leading-6 text-white">{x.t}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
        <div>
          <Logo onDark />
          <p className="mt-5 max-w-sm text-sm leading-8 text-white/70">
            همراه دانشجو (HD EDUCATION) مجموعهٔ مشاورهٔ تحصیلی در استانبول است؛ از انتخاب رشته و دانشگاه تا پذیرش، اقامت و استقرار در ترکیه، کنار دانشجویان ایرانی هستیم.
          </p>
          <div className="mt-6 flex items-center gap-2.5">
            {c.instagram && <a className={social} href={`https://www.instagram.com/${c.instagram}`} target="_blank" rel="noopener noreferrer" aria-label="اینستاگرام"><IconInstagram className="h-5 w-5" /></a>}
            {c.whatsapp && <a className={social} href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="واتساپ"><IconWhatsApp className="h-5 w-5" /></a>}
            {c.telegram && <a className={social} href={`https://t.me/${c.telegram}`} target="_blank" rel="noopener noreferrer" aria-label="تلگرام"><IconTelegram className="h-5 w-5" /></a>}
            {c.email && <a className={social} href={`mailto:${c.email}`} aria-label="ایمیل"><IconMail className="h-5 w-5" /></a>}
          </div>
          {c.instagram && <a dir="ltr" href={`https://www.instagram.com/${c.instagram}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-xs font-semibold text-white/60 transition hover:text-white">@{c.instagram}</a>}
        </div>

        <div>
          <div className={h}>دسترسی سریع</div>
          <nav className="flex flex-col gap-3.5">
            <Link className={link} href="/programs">رشته‌ها</Link>
            <Link className={link} href="/universities">دانشگاه‌ها</Link>
            <Link className={link} href="/scholarships">بورسیه‌ها</Link>
            <Link className={link} href="/faq">سوالات متداول</Link>
            <Link className={link} href="/about">درباره ما</Link>
          </nav>
        </div>

        <div>
          <div className={h}>حساب کاربری</div>
          <nav className="flex flex-col gap-3.5">
            <Link className={link} href="/register">ثبت‌نام دانشجو</Link>
            <Link className={link} href="/login">ورود دانشجو</Link>
            <a className={link} href={AGENT_LOGIN_URL} target="_blank" rel="noopener noreferrer">ورود ایجنت</a>
            <Link className={link} href="/contact">تماس با ما</Link>
          </nav>
        </div>

        <div>
          <div className={h}>ارتباط با ما</div>
          <ul className="space-y-4 text-sm">
            {c.address && <li className="flex gap-3 text-white/70"><IconPin className="mt-0.5 h-5 w-5 shrink-0 text-[#ff7b88]" /><span>{c.address}</span></li>}
            {c.phones.length > 0 && (
              <li className="flex gap-3"><IconPhone className="mt-0.5 h-5 w-5 shrink-0 text-[#ff7b88]" />
                <span className="flex flex-col gap-1.5">{c.phones.map((p) => <a key={p.tel} dir="ltr" className={`${link} text-start`} href={`tel:${p.tel}`}>{p.display}</a>)}</span>
              </li>
            )}
            {c.email && <li className="flex gap-3"><IconMail className="mt-0.5 h-5 w-5 shrink-0 text-[#ff7b88]" /><a dir="ltr" className={link} href={`mailto:${c.email}`}>{c.email}</a></li>}
            {c.hours && <li className="flex gap-3 text-white/70"><IconClock className="mt-0.5 h-5 w-5 shrink-0 text-[#ff7b88]" /><span>{c.hours}</span></li>}
          </ul>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-bold text-white transition hover:bg-brand-dark"><IconWhatsApp className="h-5 w-5" /> مشاورهٔ رایگان در واتساپ</a>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-white/55 sm:flex-row">
          <span>© 2026 {SITE.name} · HD EDUCATION. همهٔ حقوق محفوظ است.</span>
          <span>استانبول، ترکیه</span>
        </div>
      </div>
    </footer>
  );
}

'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { AGENT_LOGIN_URL, NAV, SITE } from '@/lib/site';
import { btn, btnGhost } from './ui';
import { IconClose, IconMenu } from './icons';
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
      <Link href="/login" className={btnGhost} onClick={() => setOpen(false)}>ورود</Link>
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
  const col = 'flex flex-col gap-2 text-sm text-white/75 [&_a]:transition [&_a:hover]:text-white';
  const h = 'mb-3 text-sm font-extrabold text-white';
  return (
    <footer className="mt-16 bg-navy text-white/80">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo onDark />
          <p className="mt-3 text-sm leading-7 text-white/70">{SITE.tagline}. جستجوی برنامه، ثبت درخواست و پیگیری پرونده در یک‌جا.</p>
        </div>
        <div><div className={h}>دسترسی سریع</div><div className={col}>
          <Link href="/programs">برنامه‌های تحصیلی</Link>
          <Link href="/universities">دانشگاه‌ها</Link>
          <Link href="/scholarships">بورسیه‌ها</Link>
          <Link href="/faq">سوالات متداول</Link>
        </div></div>
        <div><div className={h}>همراه دانشجو</div><div className={col}>
          <Link href="/about">درباره ما</Link>
          <Link href="/contact">تماس با ما</Link>
          <Link href="/register">ثبت‌نام دانشجو</Link>
          <Link href="/admin/login">ورود مدیران</Link>
        </div></div>
        <div><div className={h}>ارتباط با ما</div><div className={col}>
          {c.email && <a dir="ltr" href={`mailto:${c.email}`}>{c.email}</a>}
          {c.phone && <a dir="ltr" href={`tel:${c.phones[0].tel}`}>{c.phone}</a>}
          {c.telegram && <a dir="ltr" href={`https://t.me/${c.telegram}`} target="_blank" rel="noopener noreferrer">Telegram: @{c.telegram}</a>}
          {c.instagram && <a dir="ltr" href={`https://instagram.com/${c.instagram}`} target="_blank" rel="noopener noreferrer">Instagram: @{c.instagram}</a>}
          {!c.email && !c.phone && !c.telegram && !c.instagram && <Link href="/contact">صفحهٔ تماس</Link>}
        </div></div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">© {SITE.name} — همهٔ حقوق محفوظ است</div>
    </footer>
  );
}

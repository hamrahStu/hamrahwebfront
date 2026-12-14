'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { btn, btnGhost } from './ui';

export function SiteHeader() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const link = (href: string, label: string) => (
    <Link href={href} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${pathname === href || (href !== '/' && pathname.startsWith(href)) ? 'bg-rose-50 text-brand' : 'text-slate-600 hover:text-brand'}`}>{label}</Link>
  );
  return (
    <header className="sticky top-0 z-30 border-b border-rose-100/70 bg-white/75 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3">
        <Link href="/" className="me-4 flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand text-lg font-extrabold text-white">ه</span>
          <span className="text-base font-extrabold">همراه وب</span>
        </Link>
        <nav className="flex flex-1 items-center gap-1">{link('/', 'خانه')}{link('/programs', 'برنامه‌های تحصیلی')}</nav>
        {loading ? null : user ? (
          <div className="flex items-center gap-2">
            <Link href={user.role === 'admin' ? '/admin' : '/dashboard'} className={btn}>{user.role === 'admin' ? 'پنل مدیریت' : 'پنل من'}</Link>
            <button className={btnGhost} onClick={async () => { await logout(); router.push('/'); }}>خروج</button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login" className={btnGhost}>ورود</Link>
            <Link href="/register" className={btn}>ثبت‌نام</Link>
          </div>
        )}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-rose-100/70 bg-white/60">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-muted">
        <span>© همراه وب — راهنمای تحصیل دانشجویان ایرانی در ترکیه</span>
        <Link href="/admin/login" className="hover:text-brand">ورود مدیران</Link>
      </div>
    </footer>
  );
}

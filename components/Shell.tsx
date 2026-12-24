'use client';
import { useState, type ComponentType, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { IconClose, IconLogout, IconMenu } from './icons';
import { LogoMark } from './Logo';

export interface NavItem { href: string; label: string; icon: ComponentType<{ className?: string }>; badge?: number; exact?: boolean }

/** Sidebar layout shared by the student and admin panels. */
export function Shell({ title, items, children, admin = false }: { title: string; items: NavItem[]; children: ReactNode; admin?: boolean }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-1 flex-col gap-1">
      {items.map((it) => {
        const active = it.exact ? pathname === it.href : pathname === it.href || pathname.startsWith(`${it.href}/`);
        return (
          <Link key={it.href} href={it.href} onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${active ? 'bg-brand text-white shadow-[0_8px_20px_rgba(214,39,56,0.35)]' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}>
            <it.icon className="h-5 w-5 shrink-0" />
            <span className="flex-1">{it.label}</span>
            {!!it.badge && <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${active ? 'bg-white/25' : 'bg-brand text-white'}`}>{it.badge}</span>}
          </Link>
        );
      })}
    </nav>
  );

  const side = (
    <div className="flex h-full flex-col gap-4 p-4">
      <Link href="/" className="flex items-center gap-3 px-1 pt-1">
        <LogoMark height={38} tile />
        <span><span className="block text-sm font-extrabold leading-tight text-white">همراه دانشجو</span><span className="mt-0.5 inline-block rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">{title}</span></span>
      </Link>
      <div className="mx-2 h-px bg-white/10" />
      {nav}
      <div className="rounded-2xl bg-white/10 p-3 text-xs text-white">
        <div className="truncate font-bold" dir="auto">{user?.fullName || (admin ? 'ادمین' : 'کاربر')}</div>
        <div className="mb-2 truncate text-white/60" dir="ltr" style={{ textAlign: 'right' }}>{user?.email}</div>
        <button className="flex items-center gap-2 font-semibold text-[#ff7b88] hover:text-white" onClick={async () => { await logout(); router.push('/'); }}>
          <IconLogout className="h-4 w-4" /> خروج از حساب
        </button>
      </div>
    </div>
  );

  return (
    <div data-panel className="min-h-screen bg-[#f3f5fa]"><div className="flex min-h-screen gap-5 p-3 md:p-5">
      <aside className={`sticky top-5 hidden h-[calc(100vh-2.5rem)] w-64 shrink-0 rounded-[28px] shadow-[0_20px_50px_rgba(6,44,81,0.25)] md:block ${admin ? 'bg-navy-900' : 'bg-navy'}`}>{side}</aside>
      <div className="min-w-0 flex-1">
        <div className="mb-4 flex items-center justify-between rounded-3xl bg-navy px-4 py-3 text-white md:hidden">
          <span className="text-sm font-extrabold">همراه دانشجو · {title}</span>
          <button aria-label="منو" onClick={() => setOpen(true)}><IconMenu /></button>
        </div>
        {open && (
          <div className="fixed inset-0 z-40 md:hidden">
            <button aria-label="بستن" className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} />
            <div className={`absolute inset-y-0 end-0 w-72 shadow-xl ${admin ? 'bg-navy-900' : 'bg-navy'}`}>
              <button aria-label="بستن" className="absolute start-3 top-3 text-white" onClick={() => setOpen(false)}><IconClose /></button>
              {side}
            </div>
          </div>
        )}
        <main className="pb-6">{children}</main>
      </div>
    </div></div>
  );
}

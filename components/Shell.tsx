'use client';
import { useState, type ComponentType, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { IconClose, IconLogout, IconMenu } from './icons';

export interface NavItem { href: string; label: string; icon: ComponentType<{ className?: string }>; badge?: number; exact?: boolean }

/** Sidebar layout shared by the student and admin panels. */
export function Shell({ title, items, children }: { title: string; items: NavItem[]; children: ReactNode }) {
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
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${active ? 'bg-brand text-white shadow-[0_8px_20px_rgba(215,26,74,0.25)]' : 'text-slate-600 hover:bg-rose-50'}`}>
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
      <Link href="/" className="flex items-center gap-2 px-2 pt-1">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand text-lg font-extrabold text-white">ه</span>
        <span><span className="block text-sm font-extrabold leading-tight">همراه وب</span><span className="block text-xs text-muted">{title}</span></span>
      </Link>
      {nav}
      <div className="rounded-2xl bg-slate-50 p-3 text-xs">
        <div className="truncate font-bold" dir="auto">{user?.fullName || 'کاربر'}</div>
        <div className="mb-2 truncate text-muted" dir="ltr" style={{ textAlign: 'right' }}>{user?.email}</div>
        <button className="flex items-center gap-2 font-semibold text-brand" onClick={async () => { await logout(); router.push('/'); }}>
          <IconLogout className="h-4 w-4" /> خروج از حساب
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex min-h-screen max-w-[1500px] gap-5 p-3 md:p-5">
      <aside className="sticky top-5 hidden h-[calc(100vh-2.5rem)] w-64 shrink-0 rounded-[28px] border border-rose-200/60 bg-white/85 shadow-[0_10px_40px_rgba(30,40,80,0.06)] backdrop-blur md:block">{side}</aside>
      <div className="min-w-0 flex-1">
        <div className="mb-4 flex items-center justify-between rounded-3xl border border-rose-200/60 bg-white/85 px-4 py-3 md:hidden">
          <span className="text-sm font-extrabold">همراه وب · {title}</span>
          <button aria-label="منو" onClick={() => setOpen(true)}><IconMenu /></button>
        </div>
        {open && (
          <div className="fixed inset-0 z-40 md:hidden">
            <button aria-label="بستن" className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 end-0 w-72 bg-white shadow-xl">
              <button aria-label="بستن" className="absolute start-3 top-3" onClick={() => setOpen(false)}><IconClose /></button>
              {side}
            </div>
          </div>
        )}
        <main className="pb-6">{children}</main>
      </div>
    </div>
  );
}

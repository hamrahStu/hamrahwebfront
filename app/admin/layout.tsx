'use client';
import { Suspense, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { RequireAuth } from '@/components/RequireAuth';
import { Shell } from '@/components/Shell';
import { IconCap, IconFile, IconGrid, IconUpload, IconUsers } from '@/components/icons';
import { Loading } from '@/components/ui';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

function AdminShell({ children }: { children: ReactNode }) {
  const overview = useApi<Obj>('/admin/overview');
  return (
    <Shell title="پنل مدیریت" items={[
      { href: '/admin', label: 'نمای کلی', icon: IconGrid, exact: true },
      { href: '/admin/applications', label: 'درخواست‌ها', icon: IconFile, badge: overview.data?.applications?.submitted ?? 0 },
      { href: '/admin/students', label: 'دانشجویان', icon: IconUsers },
      { href: '/admin/import', label: 'ایمپورت داده‌ها', icon: IconUpload },
      { href: '/admin/logos', label: 'لوگوی دانشگاه‌ها', icon: IconCap },
      { href: '/programs', label: 'برنامه‌ها', icon: IconCap },
      { href: '/universities', label: 'دانشگاه‌ها', icon: IconCap },
    ]}>{children}</Shell>
  );
}

function AdminGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === '/admin/login') {
    return <main className="grid min-h-screen place-items-center bg-slate-100 px-4 py-10">{children}</main>;
  }
  return <RequireAuth admin><AdminShell>{children}</AdminShell></RequireAuth>;
}

// Reading the path needs a Suspense boundary under Cache Components.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<Loading />}><AdminGate>{children}</AdminGate></Suspense>;
}

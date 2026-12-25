'use client';
import { Suspense, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { RequireAuth } from '@/components/RequireAuth';
import { Shell } from '@/components/Shell';
import { IconBook, IconCap, IconFile, IconGrid, IconUpload, IconUsers } from '@/components/icons';
import { Loading } from '@/components/ui';
import { useApi } from '@/lib/use-api';
import type { Obj } from '@/lib/types';

function AdminShell({ children }: { children: ReactNode }) {
  const overview = useApi<Obj>('/admin/overview');
  return (
    <Shell admin title="پنل مدیریت" items={[
      { href: '/admin', label: 'نمای کلی', icon: IconGrid, exact: true },
      { href: '/admin/applications', label: 'درخواست‌ها', icon: IconFile, badge: overview.data?.applications?.submitted ?? 0 },
      { href: '/admin/students', label: 'دانشجویان', icon: IconUsers },
      { href: '/admin/articles', label: 'مقالات', icon: IconBook },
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
    return <main className="relative isolate grid min-h-screen place-items-center overflow-hidden bg-navy px-4 py-10"><div className="dots absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" /><div className="absolute -end-24 -top-24 -z-10 h-96 w-96 rounded-full bg-brand/25 blur-[110px]" /><div className="absolute -bottom-32 -start-24 -z-10 h-96 w-96 rounded-full bg-navy-700/60 blur-[110px]" />{children}</main>;
  }
  return <RequireAuth admin><AdminShell>{children}</AdminShell></RequireAuth>;
}

// Reading the path needs a Suspense boundary under Cache Components.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<Loading />}><AdminGate>{children}</AdminGate></Suspense>;
}

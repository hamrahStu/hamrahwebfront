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
    return <main className="relative isolate grid min-h-screen place-items-center overflow-hidden bg-navy px-4 py-10">{/* flat navy + the brand pattern, repeated (pattern-tile.webp is cut to repeat exactly, so there are no seams) */}<div aria-hidden className="absolute inset-0 -z-10 bg-[url('/pattern-tile.webp')] bg-[length:170px_auto] bg-top opacity-[0.025] md:bg-[length:210px_auto]" />{children}</main>;
  }
  return <RequireAuth admin><AdminShell>{children}</AdminShell></RequireAuth>;
}

// Reading the path needs a Suspense boundary under Cache Components.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<Loading />}><AdminGate>{children}</AdminGate></Suspense>;
}

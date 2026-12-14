'use client';
import { Suspense, type ReactNode } from 'react';
import { Loading } from '@/components/ui';
import { RequireAuth } from '@/components/RequireAuth';
import { Shell } from '@/components/Shell';
import { IconBell, IconFile, IconGrid, IconHome } from '@/components/icons';
import { useApi } from '@/lib/use-api';
import { useAuth } from '@/lib/auth';
import type { Obj } from '@/lib/types';

function StudentShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const notes = useApi<Obj>(user ? '/notifications' : null);
  return (
    <Shell title="پنل دانشجو" items={[
      { href: '/dashboard', label: 'داشبورد', icon: IconHome, exact: true },
      { href: '/applications', label: 'درخواست‌های من', icon: IconFile },
      { href: '/notifications', label: 'اعلان‌ها', icon: IconBell, badge: notes.data?.unread ?? 0 },
      { href: '/programs', label: 'جستجوی برنامه‌ها', icon: IconGrid },
    ]}>{children}</Shell>
  );
}

export default function StudentLayout({ children }: { children: ReactNode }) {
  // The shell reads the current path, which needs a Suspense boundary under Cache Components.
  return <Suspense fallback={<Loading />}><RequireAuth><StudentShell>{children}</StudentShell></RequireAuth></Suspense>;
}

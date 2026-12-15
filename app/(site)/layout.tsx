import { Suspense, type ReactNode } from 'react';
import { SiteFooter, SiteHeader } from '@/components/SiteHeader';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-[69px]" />}><SiteHeader /></Suspense>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">{children}</main>
      <SiteFooter />
    </div>
  );
}

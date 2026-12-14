import { Suspense, type ReactNode } from 'react';
import { SiteFooter, SiteHeader } from '@/components/SiteHeader';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="h-[69px]" />}><SiteHeader /></Suspense>
      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
      <SiteFooter />
    </>
  );
}

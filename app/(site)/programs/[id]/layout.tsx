import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';
import { JsonLd } from '@/components/JsonLd';
import { getProgramForSeo, programJsonLd, programMeta } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = await getProgramForSeo(id);
  if (!p) return { title: 'برنامه پیدا نشد', robots: { index: false, follow: false } };
  const m = programMeta(p);
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: `/programs/${id}` },
    openGraph: { type: 'website', title: m.title, description: m.description, url: `/programs/${id}` },
  };
}

async function Data({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getProgramForSeo(id);
  return p ? <JsonLd data={programJsonLd(p, id)} /> : null;
}

export default function Layout({ children, params }: { children: ReactNode; params: Promise<{ id: string }> }) {
  return (
    <>
      <Suspense fallback={null}><Data params={params} /></Suspense>
      {children}
    </>
  );
}

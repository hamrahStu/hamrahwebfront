import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';
import { JsonLd } from '@/components/JsonLd';
import { getUniversityForSeo, universityJsonLd, universityMeta } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const u = await getUniversityForSeo(id);
  if (!u) return { title: 'دانشگاه پیدا نشد', robots: { index: false, follow: false } };
  const m = universityMeta(u);
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: `/universities/${id}` },
    openGraph: { type: 'website', title: m.title, description: m.description, url: `/universities/${id}` },
  };
}

async function Data({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await getUniversityForSeo(id);
  return u ? <JsonLd data={universityJsonLd(u, id)} /> : null;
}

export default function Layout({ children, params }: { children: ReactNode; params: Promise<{ id: string }> }) {
  return (
    <>
      <Suspense fallback={null}><Data params={params} /></Suspense>
      {children}
    </>
  );
}

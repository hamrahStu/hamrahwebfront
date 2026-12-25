import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { SITE_URL } from '@/lib/seo';

const API = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4010/api').replace(/\/+$/, '');
const STATIC: [string, number, MetadataRoute.Sitemap[number]['changeFrequency']][] = [
  ['/', 1, 'daily'], ['/programs', 0.9, 'daily'], ['/universities', 0.9, 'weekly'], ['/scholarships', 0.6, 'monthly'], ['/articles', 0.7, 'daily'],
  ['/about', 0.5, 'monthly'], ['/contact', 0.5, 'monthly'], ['/register', 0.4, 'yearly'],
];

async function json<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, { next: { revalidate: 3600 } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null; // API unreachable: the static pages are still listed
  }
}

// Built when requested (not at build time), so it always lists the programs that exist now.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const now = new Date();
  const [unis, progs, arts] = await Promise.all([json<{ data: { univ_key: string }[] }>('/universities?limit=100'), json<{ ids: number[] }>('/programs/sitemap'), json<{ items: { slug: string; updated_at: string }[] }>('/articles/sitemap')]);
  return [
    ...STATIC.map(([path, priority, changeFrequency]) => ({ url: `${SITE_URL}${path === '/' ? '' : path}`, lastModified: now, changeFrequency, priority })),
    ...(unis?.data ?? []).map((u) => ({ url: `${SITE_URL}/universities/${u.univ_key}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...(arts?.items ?? []).map((a) => ({ url: `${SITE_URL}/articles/${encodeURIComponent(a.slug)}`, lastModified: new Date(a.updated_at), changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...(progs?.ids ?? []).map((id) => ({ url: `${SITE_URL}/programs/${id}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.7 })),
  ];
}

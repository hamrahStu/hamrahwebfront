// Everything the search-engine side of the site needs, in one place.
import { cacheLife } from 'next/cache';
import { QUAL_FA, langFa, money, placeFa } from '@/lib/fa';
import { finalPrice, sortedTerms } from '@/lib/programs';
import { tr, trFaculty } from '@/lib/translations';
import { SITE } from '@/lib/site';
import type { Obj } from '@/lib/types';

/** Public address of the website (set NEXT_PUBLIC_SITE_URL when deploying; no trailing slash). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
const API = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4010/api').replace(/\/+$/, '');

export const abs = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/** Server-side read of the public API, kept for an hour so crawlers never hit the database directly. */
async function get(path: string): Promise<Obj | null> {
  'use cache';
  cacheLife('hours');
  try {
    const res = await fetch(`${API}${path}`);
    return res.ok ? ((await res.json()) as Obj) : null;
  } catch {
    return null;
  }
}
export const getProgramForSeo = (id: string) => get(`/programs/${encodeURIComponent(id)}`);
export const getUniversityForSeo = (id: string) => get(`/universities/${encodeURIComponent(id)}`);

const clip = (s: string, n = 158) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export function programMeta(p: Obj) {
  const title = tr('title', p.title) as string;
  const uni = (p.institution as string) ?? '';
  const qual = QUAL_FA[p.qualification] ?? p.qualification;
  const terms = sortedTerms(p.pricing);
  const prices = terms.map((t) => finalPrice(t)).filter((n) => n > 0);
  const from = prices.length ? money(Math.min(...prices), p.currency_code) : null;
  const description = clip(
    `${title} در ${uni} (${placeFa(p.city, p.country)}) — مقطع ${qual}، زبان تحصیل ${langFa(p.instruction_language)}، دانشکده ${trFaculty(p.academic_unit)}` +
      `${from ? `، شهریه از ${from} در سال` : ''}. مشاوره و ثبت درخواست پذیرش با ${SITE.name}.`,
  );
  return { title: `${title} — ${uni}`, description, uni, from };
}

export function programJsonLd(p: Obj, id: string) {
  const m = programMeta(p);
  const terms = sortedTerms(p.pricing);
  const prices = terms.map((t) => finalPrice(t)).filter((n) => n > 0);
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: tr('title', p.title),
    description: m.description,
    url: abs(`/programs/${id}`),
    inLanguage: langFa(p.instruction_language),
    educationalLevel: QUAL_FA[p.qualification] ?? p.qualification,
    ...(Number(p.study_period) > 0 ? { timeRequired: `P${Number(p.study_period) * 12}M` } : {}),
    provider: {
      '@type': 'CollegeOrUniversity',
      name: p.institution,
      ...(p.official_website ? { sameAs: String(p.official_website) } : {}),
      address: { '@type': 'PostalAddress', addressLocality: p.city, addressCountry: 'TR' },
    },
    ...(prices.length && p.currency_code
      ? { offers: { '@type': 'Offer', category: 'Tuition', priceCurrency: p.currency_code, price: Math.min(...prices), url: abs(`/programs/${id}`) } }
      : {}),
  };
}

export function universityMeta(u: Obj) {
  const name = (u.name_fa as string) || (u.institution_name as string);
  const city = (u.municipality_name as string) || 'ترکیه';
  return {
    name,
    title: `${name} — دانشگاه در ${city}`,
    description: clip(`${name} (${u.institution_name}) در ${city}: برنامه‌های تحصیلی، تقویم پذیرش، شرایط زبان، مدارک لازم و شهریه. مشاوره و ثبت درخواست با ${SITE.name}.`),
  };
}

export function universityJsonLd(u: Obj, id: string) {
  const m = universityMeta(u);
  return {
    '@context': 'https://schema.org',
    '@type': 'CollegeOrUniversity',
    name: m.name,
    alternateName: u.institution_name,
    url: abs(`/universities/${id}`),
    ...(u.official_site ? { sameAs: `https://${String(u.official_site).trim().replace(/^https?:\/\//, '')}` } : {}),
    ...(u.has_logo ? { logo: `${API}/universities/${id}/logo` } : {}),
    address: { '@type': 'PostalAddress', addressLocality: u.municipality_name, addressCountry: 'TR' },
  };
}

export const organizationJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: SITE.name,
  alternateName: 'HD EDUCATION',
  url: SITE_URL,
  logo: abs('/logo.png'),
  description: SITE.tagline,
  address: { '@type': 'PostalAddress', addressLocality: 'Istanbul', addressCountry: 'TR', streetAddress: SITE.contact.address },
  telephone: SITE.contact.phone,
  sameAs: [SITE.contact.instagram && `https://www.instagram.com/${SITE.contact.instagram}`, SITE.contact.telegram && `https://t.me/${SITE.contact.telegram}`].filter(Boolean),
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', telephone: SITE.contact.phone, availableLanguage: ['fa', 'tr', 'en'] }],
});

export const websiteJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE.name,
  url: SITE_URL,
  inLanguage: 'fa',
  potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/programs?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
});

/** One published article (with its body and "read next" list). Kept for about a minute, so an edit or delete shows up quickly. */
export async function getArticleForSeo(slug: string): Promise<Obj | null> {
  'use cache';
  cacheLife({ stale: 30, revalidate: 30, expire: 300 });
  try {
    const res = await fetch(`${API}/articles/${encodeURIComponent(slug)}`);
    return res.ok ? ((await res.json()) as Obj) : null;
  } catch {
    return null;
  }
}

export function articleJsonLd(a: Obj, slug: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.summary ?? undefined,
    datePublished: a.published_at,
    dateModified: a.updated_at,
    inLanguage: 'fa',
    mainEntityOfPage: abs(`/articles/${encodeURIComponent(slug)}`),
    image: a.has_cover ? [`${API}/articles/${a.id}/cover?w=1200&v=${a.cover_v}`] : undefined,
    author: { '@type': 'Organization', name: SITE.name },
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
  };
}

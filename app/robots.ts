import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

// Public pages are open; private areas (accounts, panels) are kept out of search results.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/dashboard', '/applications', '/notifications', '/login'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

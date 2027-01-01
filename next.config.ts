import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Private areas must never appear in search results (robots.txt alone does not guarantee that).
  async redirects() {
    return [{ source: '/faq', destination: '/#faq', permanent: true }];
  },
  async headers() {
    const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];
    // Safe headers for every page. No full Content-Security-Policy on purpose (the YouTube player and Next's own
    // scripts need a carefully tested one); only "nobody may put our pages in a frame" is set here.
    const safe = [
      { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }, // only used over https
    ];
    return [
      { source: '/:path*', headers: safe },
      ...['/admin/:path*', '/dashboard/:path*', '/applications/:path*', '/notifications/:path*', '/login'].map((source) => ({ source, headers: noindex })),
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Private areas must never appear in search results (robots.txt alone does not guarantee that).
  async redirects() {
    return [{ source: '/faq', destination: '/#faq', permanent: true }];
  },
  async headers() {
    const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];
    return ['/admin/:path*', '/dashboard/:path*', '/applications/:path*', '/notifications/:path*', '/login'].map((source) => ({ source, headers: noindex }));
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

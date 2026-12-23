import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // The CSS is small, so sending it with the page saves a round trip
    inlineCss: true,
  },
  // The writing portal stays out of search engines, whatever it answers
  headers: async () =>
    ["/write/:path*", "/api/write/:path*", "/api/auth/:path*"].map((source) => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    })),
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;

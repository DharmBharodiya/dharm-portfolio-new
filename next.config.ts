import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // The CSS is small, so sending it with the page saves a round trip
    inlineCss: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;

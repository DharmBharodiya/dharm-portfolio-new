/**
 * The site's public address, for links that must be absolute (share images,
 * sitemap). On Vercel it is the project's own production domain. Set SITE_URL
 * to override it, for example if the main domain starts with www.
 */
export const siteUrl =
  process.env.SITE_URL ||
  `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || "dharmbharodiya.me"}`;

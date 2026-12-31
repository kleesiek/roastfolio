// Static export only: `next build` writes plain files to out/. No server, no image optimizer,
// no rewrites/redirects/headers (they do not exist in a static export).
/** @type {import('next').NextConfig} */
export default {
  // For the build only: with it, the dev server answers a missing address with an error instead of a 404.
  output: process.env.NODE_ENV === 'production' ? 'export' : undefined,
  trailingSlash: true,
  basePath: process.env.KW_BASE_PATH || '',
  images: { unoptimized: true },
  poweredByHeader: false,
  devIndicators: false,
  productionBrowserSourceMaps: false,
  // One prerender worker: small sites gain nothing from more, and each worker costs about 100 MB.
  experimental: { cpus: 1, agentUpgrade: false },
  // `next dev` would otherwise write its own rules, and reminders to upgrade, into AGENTS.md.
  agentRules: false,
};

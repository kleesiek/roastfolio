import { preview, siteUrl } from '../lib/site.js';

export const dynamic = 'force-static';

export default function robots() {
  if (preview) return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${siteUrl}/sitemap.xml` };
}

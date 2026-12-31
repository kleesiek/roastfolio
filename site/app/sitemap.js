import { pages, siteUrl, pagePath } from '../lib/site.js';

export const dynamic = 'force-static';

export default function sitemap() {
  return pages.map((p) => pagePath(p.slug)).map((p) => ({ url: siteUrl + p }));
}

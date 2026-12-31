import { pages, siteUrl, pagePath, documents } from '../lib/site.js';

export const dynamic = 'force-static';

export default function sitemap() {
  return [...pages.map((p) => pagePath(p.slug)), ...documents.map((d) => pagePath(d.slug))].map((p) => ({ url: siteUrl + p }));
}

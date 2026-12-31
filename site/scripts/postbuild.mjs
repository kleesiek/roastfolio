// Runs after `next build` (npm "postbuild"). Every page is a server component rendered to HTML at
// build time, so the browser needs no React. This removes Next's client runtime from out/: its
// <script> tags (inline and external), script preloads, the RSC payload files (*.txt) and the JS chunks.
// What stays: HTML, the one CSS file, fonts and images.
// Result: no inline scripts (a strict CSP works), no framework JS, pages of a few kB.
// Kept: a script tag marked data-keep (only /mail.js, which turns the email addresses into links).
// If a site ever needs a client component ("use client"), remove this step from package.json.
import { readdirSync, readFileSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'out';
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

for (const f of walk(OUT)) {
  if (f.endsWith('.txt') && !/^out\/robots\.txt$|^out\/release\.txt$/.test(f)) rmSync(f);
  else if (f.startsWith(join(OUT, '_next/static/')) && f.endsWith('.js')) rmSync(f);
  else if (f.endsWith('.html')) {
    const html = readFileSync(f, 'utf8')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, (tag) => (/^<script\b[^>]*\bdata-keep\b[^>]*>/.test(tag) ? tag : ''))
      .replace(/<link rel="(preload|modulepreload)" as="script"[^>]*>|<link rel="preconnect"[^>]*>|<meta name="next-size-adjust"[^>]*>/g, '');
    writeFileSync(f, html);
  }
}
// Empty folders left behind (_next/static/<build id>/, _not-found/) go too.
rmSync(join(OUT, '_not-found'), { recursive: true, force: true });
for (const d of readdirSync(join(OUT, '_next/static'))) {
  const p = join(OUT, '_next/static', d);
  if (!readdirSync(p).length) rmSync(p, { recursive: true });
}

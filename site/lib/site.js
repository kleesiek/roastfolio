// Reads content/content.json at build time and offers small helpers.
// Nothing here runs in the browser. Imported, not read from disk: so the dev server shows a changed text at once.
import raw from '../content/content.json';

// Email addresses are spelled out in content.json ("support at roastfolio dot coffee"), so that none stands whole in the repo.
const whole = (v) =>
  typeof v === 'string' ? v.replace(/\b([\w.-]+) at ([\w-]+) dot (\w+)\b/g, '$1@$2.$3')
  : Array.isArray(v) ? v.map(whole)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, whole(x)]))
  : v;
const content = whole(raw);

export { content };
export const settings = content.settings || {};
export const pages = content.pages || [];
export const preview = process.env.KW_PREVIEW === '1';
export const base = process.env.KW_BASE_PATH || '';
// Editor markers: which content.json value an element shows. Off in a live build.
export const marked = preview || process.env.NODE_ENV === 'development';
export const edit = (path, kind = 'text') => (marked ? { 'data-edit': path, 'data-edit-kind': kind } : {});

// An optional text that was emptied: a preview keeps its (empty) place so it can be written again on the page.
export const has = (value) => Boolean(value) || (preview && value === '');

// Who runs the site: name and email, kept once in settings.owner.
export const owner = settings.owner || {};

export const siteUrl = `https://${content.domain || 'localhost'}`;

// Internal paths get the base path (preview) and a trailing slash; other links stay as they are.
export function href(link) {
  if (!link) return link;
  if (!link.startsWith('/')) return link;
  const [path, hash] = link.split('#');
  const p = path === '/' ? '/' : path.replace(/\/?$/, '/');
  return base + p + (hash ? `#${hash}` : '');
}

export const pagePath = (slug) => (slug ? `/${slug}/` : '/');

// Multi-line text: blank lines separate paragraphs, single newlines become line breaks.
export function paragraphs(text) {
  return String(text || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p) => p.split('\n'));
}

// Accent colour from settings: link/text colour darkened until it reads on the paper colour (4.5:1),
// and the text colour on accent buttons picked by contrast.
const lum = (hex) => {
  const n = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const darken = (hex, f) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(hex.slice(1 + i, 3 + i), 16) * f).toString(16).padStart(2, '0')).join('');

export function accentVars() {
  let a = /^#[0-9a-fA-F]{6}$/.test(settings.accent || '') ? settings.accent.toLowerCase() : '#1a1a1a';
  let ink = a;
  for (let f = 0.92; ratio(ink, '#faf8f4') < 4.5 && f > 0.1; f -= 0.08) ink = darken(a, f);
  const on = ratio(a, '#ffffff') >= 4.5 ? '#ffffff' : '#1d1b18';
  return { '--c-accent': a, '--c-accent-ink': ink, '--c-on-accent': on };
}

export function image(ref) {
  const meta = ref && content.assets && content.assets[ref.asset];
  if (!meta) return null;
  const variants = [...(meta.variants || [])].sort((x, y) => x - y);
  return {
    src: `${base}/assets/${ref.asset}-${variants[Math.min(1, variants.length - 1)]}.jpg`,
    srcSet: variants.map((w) => `${base}/assets/${ref.asset}-${w}.jpg ${w}w`).join(', '),
    width: meta.width,
    height: meta.height,
    alt: ref.alt ?? meta.alt_default ?? '',
    position: ref.focus ? `${ref.focus.x}% ${ref.focus.y}%` : undefined,
  };
}

export function pageMeta(title, description) {
  const name = settings.name || '';
  return {
    title: title && title !== name ? `${title} | ${name}` : name,
    description: description || undefined,
  };
}

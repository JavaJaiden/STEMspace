// Build all three STEM Space design versions into /docs (GitHub Pages-ready).
//   node src/build.mjs            → preview build (noindex)
//   PREVIEW=0 node src/build.mjs  → production build (indexable)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as site from './content/site.mjs';
import { pages, registerOptions } from './content/pages.mjs';
import * as baseUI from './lib/ui.mjs';
import { renderers } from './lib/pages.mjs';
import { shell, trailFor } from './lib/layout.mjs';
import { glyph, setIconWeight } from './lib/icons.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'docs');
const images = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/images.json'), 'utf8'));
const portraits = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/portraits.json'), 'utf8'));
const THEME_IDS = (process.env.THEMES || 'orbit,launchpad,blueprint').split(',');
const themes = [];
for (const id of THEME_IDS) themes.push((await import(`./themes/${id}/theme.mjs`)).default);

const typeLabel = { summer: 'Summer', afterschool: 'After-school', fll: 'FLL team', tutoring: 'Tutoring', research: 'Research' };
const year = new Date().getFullYear();
const preview = process.env.PREVIEW !== '0';

const baseCtx = {
  images, portraits, alt: site.alt, org: site.org, nav: site.nav, footerNav: site.footerNav, quotes: site.quotes, partners: site.partners,
  banners: site.banners, programs: site.programs, programTypes: site.programTypes, stages: site.stages,
  facts: site.facts, scrimmage: site.scrimmage, registerOptions, typeLabel, glyph, year, preview, pages,
};

let count = 0;
for (const theme of themes) {
  const dir = path.join(OUT, theme.id);
  fs.mkdirSync(dir, { recursive: true });
  const ui = { ...baseUI, ...(theme.ui || {}) };
  setIconWeight(theme.iconWeight || 'regular');
  for (const page of pages) {
    const ctx = { ...baseCtx, theme, T: theme, ui, page, root: '../' };
    ctx.trail = trailFor(page);
    const render = theme.pages?.[page.type] || renderers[page.type];
    if (!render) throw new Error(`No renderer for page type "${page.type}" (${page.slug})`);
    fs.writeFileSync(path.join(dir, `${page.slug}.html`), shell(ctx, String(render(ctx, page))));
    count += 1;
  }
  const css = [path.join(ROOT, 'src/shared/fonts.css'), path.join(ROOT, 'src/shared/core.css'), path.join(ROOT, `src/themes/${theme.id}/${theme.id}.css`)]
    .map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  fs.writeFileSync(path.join(dir, 'styles.css'), css);

  // Search & install metadata. Each version folder becomes the site root at launch.
  const today = new Date().toISOString().slice(0, 10);
  const urls = pages.filter((p) => !p.noindex).map((p) => `  <url><loc>${p.slug === 'index' ? `${site.org.url}/` : `${site.org.url}/${p.slug}.html`}</loc><lastmod>${today}</lastmod></url>`);
  fs.writeFileSync(path.join(dir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(dir, 'robots.txt'), preview ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${site.org.url}/sitemap.xml\n`);
  fs.writeFileSync(path.join(dir, 'site.webmanifest'), JSON.stringify({
    name: site.org.name, short_name: site.org.name, description: site.org.about, start_url: 'index.html', scope: './', display: 'browser',
    background_color: theme.themeColor, theme_color: theme.themeColor,
    icons: [{ src: '../assets/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }, { src: '../assets/brand/stem-space-mark.svg', sizes: 'any', type: 'image/svg+xml' }],
  }, null, 2) + '\n');
}

// GitHub Pages serves /404.html for any missing path in the preview
fs.writeFileSync(path.join(OUT, '404.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found — STEM Space redesign</title><meta name="robots" content="noindex">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f3f5f7;color:#0b2a3a;font:400 1.05rem/1.6 system-ui,sans-serif;padding:24px}main{max-width:560px}h1{font-size:clamp(2rem,4vw,3rem);line-height:1.1;letter-spacing:-.03em;margin:0 0 .4em}a{color:#c81e5b;font-weight:600}ul{padding-left:1.1em}</style></head>
<body><main><p>Error 404</p><h1>We can’t find that page</h1><p>Try one of the three redesign versions:</p><ul>${themes.map((t) => `<li><a href="${t.id}/index.html">${t.name}</a></li>`).join('')}</ul><p><a href="index.html">Compare all three versions</a></p></main></body></html>\n`);

// Shared assets
fs.mkdirSync(path.join(OUT, 'assets/js'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'src/shared/site.js'), path.join(OUT, 'assets/js/site.js'));

// Calendar file for the featured event
const s = site.scrimmage;
const icsEsc = (t) => t.replace(/([,;\\])/g, '\\$1');
const ics = [
  'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//STEM Space//Website//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
  'BEGIN:VEVENT', 'UID:rockville-robotics-scrimmage-2026@thestemspace.org', 'DTSTAMP:20261101T000000Z',
  'DTSTART:20261122T140000Z', 'DTEND:20261122T200000Z',
  `SUMMARY:${icsEsc(`${s.edition} ${s.title}`)}`,
  `LOCATION:${icsEsc(`${s.venue}, ${s.address}`)}`,
  `DESCRIPTION:${icsEsc(`${s.tagline} ${s.audience}. ${s.price} ${s.priceUnit}. Register: ${site.org.url}/${s.register}`)}`,
  `URL:${site.org.url}/${s.slug}`, 'END:VEVENT', 'END:VCALENDAR', '',
].join('\r\n');
fs.mkdirSync(path.join(OUT, 'assets/files'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/files/rockville-robotics-scrimmage-2026.ics'), ics);

fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

console.log(`Built ${count} pages across ${themes.length} version${themes.length === 1 ? "" : "s"} → ${path.relative(ROOT, OUT)}/`);

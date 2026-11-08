// Build STEM Space from one content source.
//   node src/build.mjs            → review build: all three versions in /docs (noindex), beside the hub
//   PREVIEW=0 node src/build.mjs  → review build, indexable
//   node src/build.mjs --launch   → launch build: Orbit alone at the site root in /site, ready to deploy
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as site from './content/site.mjs';
import { pages, registerOptions } from './content/pages.mjs';
import * as baseUI from './lib/ui.mjs';
import { renderers } from './lib/pages.mjs';
import { shell, trailFor } from './lib/layout.mjs';
import { glyph, setIconWeight } from './lib/icons.mjs';
import { minifyCss, dropUnusedFontFaces, writeHashed, assetRefs, absolutize, offsiteGaps } from './lib/launch.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');
const LAUNCH = process.argv.includes('--launch');
const LAUNCH_THEME = 'orbit';
const OUT = LAUNCH ? path.join(ROOT, 'site') : DOCS;
const images = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/images.json'), 'utf8'));
const portraits = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/portraits.json'), 'utf8'));
// Smaller copies of each photo (scripts/image-variants.py) that srcset can offer
for (const [id, m] of Object.entries(images)) m.variants = [160, 320, 640, 960].filter((w) => w < m.w && fs.existsSync(path.join(DOCS, 'assets/img', `${id}-${w}.webp`)));
const THEME_IDS = LAUNCH ? [LAUNCH_THEME] : (process.env.THEMES || 'orbit,launchpad,blueprint').split(',');
const themes = [];
for (const id of THEME_IDS) themes.push((await import(`./themes/${id}/theme.mjs`)).default);

const typeLabel = { summer: 'Summer', afterschool: 'After-school', fll: 'FLL team', tutoring: 'Tutoring', research: 'Research' };
const year = new Date().getFullYear();
const preview = !LAUNCH && process.env.PREVIEW !== '0';
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const baseCtx = {
  images, portraits, alt: site.alt, org: site.org, nav: site.nav, footerNav: site.footerNav, quotes: site.quotes, partners: site.partners,
  banners: site.banners, programs: site.programs, programTypes: site.programTypes, stages: site.stages,
  facts: site.facts, scrimmage: site.scrimmage, registerOptions, typeLabel, glyph, year, preview, pages,
};

// The launch folder is generated from scratch every time
if (LAUNCH) fs.rmSync(OUT, { recursive: true, force: true });

let count = 0;
let launchCss = '';
for (const theme of themes) {
  const dir = LAUNCH ? OUT : path.join(OUT, theme.id);
  const root = LAUNCH ? '' : '../';
  fs.mkdirSync(dir, { recursive: true });
  const ui = { ...baseUI, ...(theme.ui || {}) };
  setIconWeight(theme.iconWeight || 'regular');

  // A theme can leave out font files it would only use for a word or two; the browser
  // draws those words in a slanted version of the upright font instead
  const dropFace = (c, file) => c.replace(new RegExp(`@font-face\\s*\\{[^}]*${file.replace(/\./g, '\\.')}[^}]*\\}\\s*`, 'g'), '');
  const css = (theme.dropFonts || []).reduce(dropFace, ['src/shared/fonts.css', 'src/shared/core.css', `src/themes/${theme.id}/${theme.id}.css`].map(read).join('\n'));
  let cssHref = 'styles.css';
  let jsSrc = `${root}assets/js/site.js`;
  if (LAUNCH) {
    // Fingerprinted names, so the host can cache them for a year and a new deploy is never stale
    launchCss = dropUnusedFontFaces(minifyCss(css));
    cssHref = writeHashed(OUT, 'assets/build', theme.id, '.css', launchCss.replace(/url\(\.\.\/assets\//g, 'url(../'));
    jsSrc = writeHashed(OUT, 'assets/build', 'site', '.js', read('src/shared/site.js'));
  } else {
    fs.writeFileSync(path.join(dir, 'styles.css'), css);
  }

  for (const page of pages) {
    const ctx = { ...baseCtx, theme, T: theme, ui, page, root, css: cssHref, js: jsSrc };
    ctx.trail = trailFor(page);
    const render = theme.pages?.[page.type] || renderers[page.type];
    if (!render) throw new Error(`No renderer for page type "${page.type}" (${page.slug})`);
    let out = shell(ctx, String(render(ctx, page)));
    // At launch the host serves 404.html for any missing path, at any depth
    if (LAUNCH && page.slug === '404') out = absolutize(out);
    fs.writeFileSync(path.join(dir, `${page.slug}.html`), out);
    count += 1;
  }

  // Search & install metadata (each review folder mirrors what the launch root gets)
  const today = new Date().toISOString().slice(0, 10);
  const urls = pages.filter((p) => !p.noindex && !p.canonical).map((p) => `  <url><loc>${p.slug === 'index' ? `${site.org.url}/` : `${site.org.url}/${p.slug}.html`}</loc><lastmod>${today}</lastmod></url>`);
  fs.writeFileSync(path.join(dir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(dir, 'robots.txt'), preview ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${site.org.url}/sitemap.xml\n`);
  fs.writeFileSync(path.join(dir, 'site.webmanifest'), JSON.stringify({
    name: site.org.name, short_name: site.org.name, description: site.org.about, start_url: 'index.html', scope: './', display: 'browser',
    background_color: theme.themeColor, theme_color: theme.themeColor,
    icons: [{ src: `${root}assets/brand/apple-touch-icon.png`, sizes: '180x180', type: 'image/png' }, { src: `${root}assets/brand/stem-space-mark.svg`, sizes: 'any', type: 'image/svg+xml' }],
  }, null, 2) + '\n');
}

if (!LAUNCH) {
  // GitHub Pages serves /404.html for any missing path in the preview
  fs.writeFileSync(path.join(OUT, '404.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found — STEM Space redesign</title><meta name="robots" content="noindex">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f3f5f7;color:#0b2a3a;font:400 1.05rem/1.6 system-ui,sans-serif;padding:24px}main{max-width:560px}h1{font-size:clamp(2rem,4vw,3rem);line-height:1.1;letter-spacing:-.03em;margin:0 0 .4em}a{color:#c81e5b;font-weight:600}ul{padding-left:1.1em}</style></head>
<body><main><p>Error 404</p><h1>We can’t find that page</h1><p>Try one of the three redesign versions:</p><ul>${themes.map((t) => `<li><a href="${t.id}/index.html">${t.name}</a></li>`).join('')}</ul><p><a href="index.html">Compare all three versions</a></p></main></body></html>\n`);
  fs.mkdirSync(path.join(OUT, 'assets/js'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'src/shared/site.js'), path.join(OUT, 'assets/js/site.js'));
}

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

if (LAUNCH) {
  // Copy exactly the assets the pages, stylesheet and manifest use from the asset store in /docs
  const texts = [launchCss, ...fs.readdirSync(OUT).filter((f) => /\.(html|webmanifest)$/.test(f)).map((f) => fs.readFileSync(path.join(OUT, f), 'utf8'))];
  const refs = [...new Set(texts.flatMap(assetRefs))].filter((r) => !fs.existsSync(path.join(OUT, r)));
  const missing = refs.filter((r) => !fs.existsSync(path.join(DOCS, r)));
  if (missing.length) throw new Error(`Launch build refers to assets that don't exist:\n  ${missing.join('\n  ')}`);
  for (const r of refs) {
    fs.mkdirSync(path.dirname(path.join(OUT, r)), { recursive: true });
    fs.copyFileSync(path.join(DOCS, r), path.join(OUT, r));
  }
  if (fs.existsSync(path.join(DOCS, 'assets/brand/favicon.ico'))) fs.copyFileSync(path.join(DOCS, 'assets/brand/favicon.ico'), path.join(OUT, 'favicon.ico'));

  // Host files: GitHub Pages reads CNAME; Netlify and Cloudflare Pages read _headers and _redirects
  fs.writeFileSync(path.join(OUT, 'CNAME'), `${new URL(site.org.url).host}\n`);
  fs.writeFileSync(path.join(OUT, '_redirects'), `# Old Weebly addresses → their new homes (Netlify / Cloudflare Pages)\n${site.redirects.map(([from, to]) => `${from}  ${to}  301`).join('\n')}\n`);
  fs.writeFileSync(path.join(OUT, '_headers'), [
    '# Response headers for Netlify / Cloudflare Pages (GitHub Pages ignores this file)',
    '/*', '  X-Content-Type-Options: nosniff', '  Referrer-Policy: strict-origin-when-cross-origin', '  X-Frame-Options: SAMEORIGIN',
    '/assets/build/*', '  Cache-Control: public, max-age=31536000, immutable',
    '/assets/fonts/*', '  Cache-Control: public, max-age=2592000',
    '/assets/img/*', '  Cache-Control: public, max-age=604800',
    '',
  ].join('\n'));

  const files = fs.readdirSync(OUT, { recursive: true }).filter((f) => fs.statSync(path.join(OUT, f)).isFile());
  const kb = Math.round(files.reduce((n, f) => n + fs.statSync(path.join(OUT, f)).size, 0) / 1024);
  console.log(`Built the launch site: ${count} Orbit pages, ${files.length} files (${(kb / 1024).toFixed(1)} MB) → ${path.relative(ROOT, OUT)}/`);
  const gaps = offsiteGaps(OUT, site.org.url);
  if (gaps.size) {
    console.log(gaps.size === 1 ? '\n⚠  1 link still points at a page that only exists on the current Weebly site.' : `\n⚠  ${gaps.size} links still point at pages that only exist on the current Weebly site.`);
    console.log(`   ${gaps.size === 1 ? 'It stops' : 'They stop'} working when thestemspace.org moves to the new host — see LAUNCH.md:`);
    for (const [p, from] of gaps) console.log(`   ${p}  (on ${[...from].map((f) => f.replace(/\.html$/, '')).join(', ')})`);
  }
} else {
  console.log(`Built ${count} pages across ${themes.length} version${themes.length === 1 ? '' : 's'} → ${path.relative(ROOT, OUT)}/`);
}

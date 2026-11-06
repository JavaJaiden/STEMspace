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
}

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

console.log(`Built ${count} pages across ${themes.length} versions → ${path.relative(ROOT, OUT)}/`);

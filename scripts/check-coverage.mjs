#!/usr/bin/env node
// Verifies that every text fragment, image and link from the live site
// (scripts/live-inventory.json) appears in every redesigned version in /docs.
//   node scripts/check-coverage.mjs            → console summary, exit 1 on gaps
//   node scripts/check-coverage.mjs --report   → also writes docs/coverage.json + docs/COVERAGE.md
//   node scripts/check-coverage.mjs --launch   → checks the launch build in /site instead
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');
const inv = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/live-inventory.json'), 'utf8'));
const LAUNCH = process.argv.includes('--launch');
const THEMES = LAUNCH ? ['launch'] : ['orbit', 'launchpad', 'blueprint'];
const dirFor = (theme) => (theme === 'launch' ? path.join(ROOT, 'site') : path.join(DOCS, theme));

// Intentional, documented differences (live → redesign).
const ALIASES = {
  '*': {
    'All Levels SAT/ACT': ['All Levels', 'SAT/ACT'], // live line-break glitch on Math Tutoring
    'Math Prep One-on-One Sessions with a STEM Space Tutor Flexible Scheduling': ['SAT/ACT Math Prep', 'One-on-One Sessions with a STEM Space Tutor', 'Flexible Scheduling'],
  },
  'summer-camps': { 'Register Here': ['Registration closed'] }, // 2025 camps are over; store pages no longer exist
};
const LINK_EXCEPTIONS = {
  'fll-team-support': {
    '/uploads/1/1/9/6/119606850/robotics_presentation.pdf': 'Re-hosted with the site as assets/files/design-before-you-build.pdf (Weebly uploads go away at launch; _redirects maps the old address).',
  },
  'summer-camps': {
    '/store/p4/RoboticsCampSession2.html': 'Deleted 2025 store page (not in sitemap); shown as “Registration closed”.',
    '/store/p5/RoboticsCampSession3.html': 'Deleted 2025 store page (not in sitemap); shown as “Registration closed”.',
  },
};

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…', reg: '®', copy: '©' };
const decode = (s) => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
  return ENT[e.toLowerCase()] ?? m;
});
const norm = (s) => decode(String(s)).toLowerCase()
  .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
  .replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"').replace(/[–—‐‑−]/g, '-').replace(/…/g, '...')
  .replace(/[®™]/g, '').replace(/\*\*/g, '').replace(/highschool/g, 'high school')
  .replace(/[\s ​⁠]+/g, '');
const stripQuotes = (s) => s.replace(/^["'“”‘’\s]+|["'“”‘’\s]+$/g, '');

function pageData(file) {
  const html = fs.readFileSync(file, 'utf8');
  const body = html.slice(html.indexOf('<body'));
  const attrText = [...body.matchAll(/\s(?:alt|placeholder|aria-label|title|data-caption)="([^"]*)"/g)].map((m) => m[1]).join(' ');
  const text = body.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ');
  const urls = [...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => decode(m[1]));
  return { text: norm(`${text} ${attrText}`), urls, html };
}

function normUrl(u) {
  u = decode(u).trim();
  const jf = u.match(/jotform\.com\/(?:form\/)?(\d{10,})/);
  if (jf) return `jotform:${jf[1]}`;
  if (u.startsWith('mailto:')) return u.toLowerCase().split('?')[0];
  if (u.startsWith('/') && !u.startsWith('//')) return `page:${u.replace(/^\//, '')}`;
  if (/^[a-z0-9-]+\.html/i.test(u)) return `page:${u.split(/[?#]/)[0]}`;
  try {
    const x = new URL(u.startsWith('//') ? `https:${u}` : u);
    const host = x.hostname.replace(/^www\./, '');
    if (host === 'thestemspace.org') return `page:${x.pathname.replace(/^\//, '') || 'index.html'}`;
    let p = x.pathname.replace(/\/$/, '');
    const keep = ['v', 'list'].filter((k) => x.searchParams.get(k)).map((k) => `${k}=${x.searchParams.get(k)}`).join('&');
    return `${host}${p}${keep ? `?${keep}` : ''}`;
  } catch { return u; }
}

function findText(t, frag, slug) {
  const alias = ALIASES[slug]?.[frag] || ALIASES['*'][frag];
  if (alias) return alias.every((a) => t.includes(norm(a)));
  const f = norm(stripQuotes(frag));
  if (!f || t.includes(f)) return true;
  const nameRole = frag.match(/^([A-Z][\w.]+(?: [A-Z][\w.]+)+)-(.+)$/);
  if (nameRole && t.includes(norm(nameRole[1])) && t.includes(norm(nameRole[2]))) return true;
  const glued = frag.split(/(?<=[.!?])(?=[A-Z])/); // live markup glued two blocks (e.g. “learned.Details”)
  if (glued.length > 1 && glued.every((g) => t.includes(norm(g)))) return true;
  const labelled = frag.match(/^([^:]{2,40}):\s*(.+)$/);
  if (labelled && t.includes(norm(labelled[1])) && t.includes(norm(labelled[2]))) return true;
  return false;
}

const report = { generated: new Date().toISOString(), live: 'https://www.thestemspace.org', themes: {} };
let gaps = 0;
for (const theme of THEMES) {
  const r = { pages: 0, text: [0, 0], images: [0, 0], links: [0, 0], nav: [0, 0], footer: [0, 0], missing: [] };
  for (const [slug, live] of Object.entries(inv.pages)) {
    const file = path.join(dirFor(theme), `${slug}.html`);
    if (!fs.existsSync(file)) { r.missing.push({ page: slug, kind: 'page', item: `${slug}.html` }); continue; }
    r.pages += 1;
    const d = pageData(file);
    const urls = new Set(d.urls.map(normUrl));
    for (const frag of live.text) {
      r.text[1] += 1;
      if (findText(d.text, frag, slug)) r.text[0] += 1; else r.missing.push({ page: slug, kind: 'text', item: frag });
    }
    for (const id of live.images) {
      if (id === 'logo') continue;
      r.images[1] += 1;
      if (d.html.includes(`${id}.webp`)) r.images[0] += 1; else r.missing.push({ page: slug, kind: 'image', item: id });
    }
    for (const l of live.links) {
      if (/weebly\.com\/weebly\/apps\/generateMap/.test(l)) continue;
      if (l.startsWith('img:')) { r.links[1] += 1; if (d.html.includes(`${l.slice(4)}.webp`)) r.links[0] += 1; else r.missing.push({ page: slug, kind: 'image-link', item: l }); continue; }
      const key = normUrl(l);
      const ex = LINK_EXCEPTIONS[slug]?.[l];
      r.links[1] += 1;
      if (ex || urls.has(key)) r.links[0] += 1; else r.missing.push({ page: slug, kind: 'link', item: l });
    }
    // Site-wide header and footer on every page
    for (const label of inv.site.nav) {
      r.nav[1] += 1;
      if (d.text.includes(norm(label))) r.nav[0] += 1; else r.missing.push({ page: slug, kind: 'nav', item: label });
    }
    for (const t of inv.site.footer_text) {
      r.footer[1] += 1;
      if (findText(d.text, t, slug)) r.footer[0] += 1; else r.missing.push({ page: slug, kind: 'footer', item: t });
    }
    for (const l of inv.site.footer_links) {
      r.footer[1] += 1;
      if (urls.has(normUrl(l))) r.footer[0] += 1; else r.missing.push({ page: slug, kind: 'footer-link', item: l });
    }
  }
  gaps += r.missing.length;
  report.themes[theme] = r;
  const pct = (a) => `${a[0]}/${a[1]}`;
  console.log(`${theme.padEnd(10)} pages ${r.pages}/${Object.keys(inv.pages).length} · text ${pct(r.text)} · images ${pct(r.images)} · links ${pct(r.links)} · nav ${pct(r.nav)} · footer ${pct(r.footer)}${r.missing.length ? `  ✗ ${r.missing.length} gaps` : '  ✓ complete'}`);
  r.missing.slice(0, 40).forEach((m) => console.log(`   - [${m.page}] ${m.kind}: ${String(m.item).slice(0, 110)}`));
}

if (process.argv.includes('--report') && !LAUNCH) {
  fs.writeFileSync(path.join(DOCS, 'coverage.json'), JSON.stringify(report, null, 1));
  const rows = THEMES.map((t) => { const r = report.themes[t]; return `| ${t} | ${r.pages} | ${r.text.join(' / ')} | ${r.images.join(' / ')} | ${r.links.join(' / ')} | ${r.nav.join(' / ')} | ${r.footer.join(' / ')} | ${r.missing.length} |`; });
  const md = `# Content coverage report\n\nGenerated ${report.generated} by \`scripts/check-coverage.mjs\` against an inventory of the live site (\`scripts/live-inventory.json\`, built from a crawl of every page in the sitemap).\n\nEach live page is matched to the redesigned page with the same file name, and every text fragment, image and link from its main content must appear there. The navigation labels and footer (contact details, social links, newsletter) are checked on every page.\n\n| Version | Pages | Text fragments | Images | Links | Nav labels | Footer items | Gaps |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n${rows.join('\n')}\n\n## Intentional differences\n\n- Math Tutoring “Key Details” had line-break glitches on the live page (“All Levels SAT/ACT”, “Math Prep One-on-One Sessions…”); the same words are kept, on the correct lines.\n- 2025 Summer Camps (hidden page): the two “Register Here” buttons pointed at deleted store pages; they now read “Registration closed”.\n- Not carried over: Weebly’s stock wood-desk theme background and the third-party Setmore “Book now” button artwork (replaced with a branded “Book a Session” button to the same Setmore link).\n`;
  fs.writeFileSync(path.join(DOCS, 'COVERAGE.md'), md);
  console.log('wrote docs/coverage.json and docs/COVERAGE.md');
}
process.exit(gaps ? 1 : 0);

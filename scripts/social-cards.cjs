#!/usr/bin/env node
// Renders a 1200×630 share card for every indexable page into docs/assets/social/<slug>.jpg:
// Orbit's night sky, the page's photo as a planet inside the logo's pink orbit, the
// section, title and grades, and the logo. The page <head> uses a card whenever one
// exists, so run this again after adding or renaming pages (needs Playwright):
//   node scripts/social-cards.cjs
const fs = require('fs'); const path = require('path'); const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');
const OUT = path.join(DOCS, 'assets/social');
const TMP = path.join(ROOT, '.cache/social');
const file = (rel) => pathToFileURL(path.join(DOCS, rel)).href;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// A photo must be big enough to fill the 400px planet without visible upscaling;
// these stand in when a page's own picture is a flyer, a banner or too small.
const MIN_SIDE = 330;
const STAND_IN = { home: 'fll-workshop', fll: 'fll-robot-build', events: 'fll-workshop', event: 'fll-workshop', fllsupport: 'fll-workshop', register: 'lunar-arena', 'archive-camps': 'lunar-arena', 'archive-interest': 'fll-table-laptop' };
const BY_SLUG = { skylab: 'balloon-launch' };

(async () => {
  const { pages } = await import(pathToFileURL(path.join(ROOT, 'src/content/pages.mjs')).href);
  const site = await import(pathToFileURL(path.join(ROOT, 'src/content/site.mjs')).href);
  const { trailFor } = await import(pathToFileURL(path.join(ROOT, 'src/lib/layout.mjs')).href);
  const images = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/images.json'), 'utf8'));
  const logo = fs.readFileSync(path.join(DOCS, 'assets/brand/stem-space-logo-white.svg'), 'utf8').replace('<svg ', '<svg class="logo" ');
  const fit = (id) => id && images[id] && Math.min(images[id].w, images[id].h) >= MIN_SIDE && !/^(flyer|banner|camp2025)-/.test(id);
  const s = site.scrimmage;

  fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  let n = 0;
  for (const page of pages.filter((x) => !x.noindex)) {
    const home = page.type === 'home';
    const trail = trailFor(page);
    const kicker = home ? 'Pasadena, Maryland' : (trail.length > 1 ? trail[trail.length - 2][0] : 'STEM Space');
    const title = home ? 'STEM is for <em>everyone.</em>' : esc(page.title);
    // Grades if the page names them, else its first sentence when that fits on two lines, else nothing
    const grades = page.grades || (page.seoTitle || '').match(/\(([^)]*(?:Grade|Ages)[^)]*)\)/)?.[1]
      || (page.description || '').match(/\b((?:grades|ages) \d+\s*[–-]\s*\d+)/i)?.[1].replace(/^./, (c) => c.toUpperCase());
    const first = (page.description || '').split(/(?<=[.!?])\s/)[0];
    const sub = home ? 'Hands-on, small-group STEM for ages 4 through 12th grade'
      : ['event', 'events'].includes(page.type) ? `${s.dayLabel}, ${s.date} · Rockville, MD`
        : grades || (first.length <= 72 ? first : '');
    const img = [BY_SLUG[page.slug], page.img, page.ogImage, STAND_IN[page.type]].find(fit);
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>
      @font-face { font-family: "Space Grotesk"; font-weight: 300 700; src: url(${file('assets/fonts/space-grotesk-latin-wght-normal.woff2')}) format("woff2"); }
      @font-face { font-family: "Inter"; font-weight: 100 900; src: url(${file('assets/fonts/inter-latin-wght-normal.woff2')}) format("woff2"); }
      @font-face { font-family: "IBM Plex Mono"; font-weight: 500; src: url(${file('assets/fonts/ibm-plex-mono-latin-500-normal.woff2')}) format("woff2"); }
      html, body { margin: 0; }
      body { position: relative; width: 1200px; height: 630px; overflow: hidden; color: #fff; font-family: Inter, sans-serif; background:
        radial-gradient(760px 520px at 78% 48%, rgba(0, 94, 128, .5), transparent 66%), radial-gradient(520px 360px at 100% 0%, rgba(236, 53, 117, .16), transparent 64%), #050e1a; }
      .stars { position: absolute; inset: 0; opacity: .7; background-image:
        radial-gradient(1.6px 1.6px at 6% 18%, #fff 50%, transparent 51%), radial-gradient(1.2px 1.2px at 22% 82%, #cfe8f7 50%, transparent 51%),
        radial-gradient(1.4px 1.4px at 47% 9%, #fff 50%, transparent 51%), radial-gradient(1.2px 1.2px at 54% 88%, #fff 50%, transparent 51%),
        radial-gradient(1.8px 1.8px at 93% 12%, #fff 50%, transparent 51%), radial-gradient(1.2px 1.2px at 97% 74%, #ffd1e1 50%, transparent 51%),
        radial-gradient(1.2px 1.2px at 38% 52%, #fff 50%, transparent 51%), radial-gradient(1.4px 1.4px at 62% 30%, #cfe8f7 50%, transparent 51%); }
      .logo { position: absolute; left: 72px; top: 56px; width: 168px; height: auto; }
      .text { position: absolute; left: 72px; top: 196px; width: 560px; }
      .k { margin: 0 0 18px; font: 600 19px/1.3 Inter; letter-spacing: .1em; text-transform: uppercase; color: #8fb9cf; }
      h1 { margin: 0; font: 700 ${page.title.length > 34 ? 58 : 66}px/1.02 "Space Grotesk"; letter-spacing: -0.04em; text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
      h1 em { font-style: normal; color: #ff7ba8; }
      .s { margin: 22px 0 0; font: 500 26px/1.35 Inter; color: #b9cfdc; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      .url { position: absolute; left: 72px; bottom: 50px; font: 500 20px "IBM Plex Mono"; color: #8fb9cf; }
      .sys { position: absolute; left: 718px; top: 115px; width: 400px; height: 400px; }
      .planet { position: absolute; inset: 0; z-index: 2; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 2px rgba(255, 255, 255, .2), 0 0 90px 8px rgba(0, 94, 128, .45); }
      .planet img { width: 100%; height: 100%; object-fit: cover; }
      .planet--art { background: radial-gradient(circle at 38% 32%, #5fc3ec, #0a5a80 45%, #03182a); }
      .planet::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 30% 25%, rgba(255, 255, 255, .16), transparent 45%), radial-gradient(circle at 70% 80%, rgba(5, 14, 26, .5), transparent 55%); }
      .ring { position: absolute; left: -64px; right: -64px; top: 146px; height: 108px; border-radius: 50%; border: 4px solid transparent; transform: rotate(-16deg); }
      .ring--front { z-index: 3; border-top-color: #ec3575; border-left-color: rgba(236, 53, 117, .5); }
      .ring--back { z-index: 1; border-bottom-color: #ec3575; border-right-color: rgba(236, 53, 117, .45); }
      .moon { position: absolute; z-index: 3; right: -28px; top: 112px; width: 16px; height: 16px; border-radius: 50%; background: #fff; }
    </style></head><body>
      <div class="stars"></div>${logo}
      <div class="text"><p class="k">${esc(kicker)}</p><h1>${title}</h1>${sub ? `<p class="s">${esc(sub)}</p>` : ''}</div>
      <p class="url">thestemspace.org</p>
      <div class="sys"><span class="ring ring--back"></span><div class="planet${img ? '' : ' planet--art'}">${img ? `<img src="${file(`assets/img/${img}.webp`)}" alt="">` : ''}</div><span class="ring ring--front"></span><span class="moon"></span></div>
    </body></html>`;
    const tmp = path.join(TMP, `${page.slug}.html`);
    fs.writeFileSync(tmp, html);
    await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, `${page.slug}.jpg`), type: 'jpeg', quality: 80 });
    n += 1;
  }
  await b.close();
  const kb = Math.round(fs.readdirSync(OUT).reduce((t, f) => t + fs.statSync(path.join(OUT, f)).size, 0) / 1024);
  console.log(`wrote ${n} share cards → docs/assets/social/ (${kb} KB)`);
})().catch((e) => { console.error(e); process.exit(1); });

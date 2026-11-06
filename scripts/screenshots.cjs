#!/usr/bin/env node
// Full-page screenshots of the built site for visual QA.
//   node scripts/screenshots.cjs --out DIR [--themes a,b] [--pages index,mission] [--widths 1440,390] [--scale 1]
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith('--') ? [...acc, [a.slice(2), arr[i + 1]]] : acc), []));
const ROOT = path.resolve(__dirname, '..', 'docs');
const OUT = path.resolve(args.out || 'shots');
const themes = (args.themes || 'orbit,launchpad,blueprint').split(',');
const widths = (args.widths || '1440,390').split(',').map(Number);
const scale = Number(args.scale || 1);
const pagesArg = args.pages;
const full = args.full !== '0';

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ics': 'text/calendar' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.join(ROOT, u);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  for (const theme of themes) {
    const dir = path.join(ROOT, theme);
    const pages = pagesArg ? pagesArg.split(',') : fs.readdirSync(dir).filter((f) => f.endsWith('.html')).map((f) => f.replace('.html', ''));
    fs.mkdirSync(path.join(OUT, theme), { recursive: true });
    for (const w of widths) {
      const ctx = await browser.newContext({ viewport: { width: w, height: w < 700 ? 844 : 900 }, deviceScaleFactor: scale, reducedMotion: 'reduce' });
      await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) errors.push(m.text()); });
      for (const p of pages) {
        await page.goto(`${base}/${theme}/${p}.html`, { waitUntil: 'load' });
        await page.evaluate(async () => {
          document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; i.decoding = 'sync'; });
          await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
          await Promise.all([...document.images].map((i) => i.decode().catch(() => 0)));
          await document.fonts.ready;
          for (let y = 0; y < document.body.scrollHeight; y += innerHeight) { window.scrollTo(0, y); await new Promise((r) => requestAnimationFrame(() => r())); }
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(150);
        const file = path.join(OUT, theme, `${p}-${w}.png`);
        await page.screenshot({ path: file, fullPage: full });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (overflow > 1) console.log(`⚠ horizontal overflow ${overflow}px: ${theme}/${p} @${w}`);
      }
      if (errors.length) console.log(`⚠ ${theme} @${w} JS errors:`, [...new Set(errors)].slice(0, 5));
      await ctx.close();
    }
    console.log(`✓ ${theme}: ${pages.length} pages × ${widths.length} widths`);
  }
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });

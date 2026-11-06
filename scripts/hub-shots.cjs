#!/usr/bin/env node
// Captures the homepage of each version (desktop + phone, 2x) for the review hub.
const http = require('http'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', 'docs'); const OUT = path.join(ROOT, 'assets/hub'); const TMP = path.resolve(__dirname, '..', '.cache/hub-shots');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => { let f = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  for (const id of ['orbit', 'launchpad', 'blueprint']) {
    for (const [kind, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
      const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, reducedMotion: 'reduce' });
      await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
      const page = await ctx.newPage();
      await page.goto(`${base}/${id}/index.html`, { waitUntil: 'load' });
      await page.evaluate(async () => {
        document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
        const settle = (i) => Promise.race([i.decode().catch(() => 0), new Promise((r) => setTimeout(r, 4000))]);
        await Promise.all([...document.images].map(settle));
        await document.fonts.ready;
      });
      await page.waitForTimeout(300);
      const png = path.join(TMP, `${id}-${kind}.png`);
      await page.screenshot({ path: png });
      execFileSync('python3', ['-c', `from PIL import Image; im=Image.open(${JSON.stringify(png)}).convert('RGB'); w=${kind === 'desktop' ? 1600 : 600}; im=im.resize((w, round(im.height*w/im.width)), Image.LANCZOS); im.save(${JSON.stringify(path.join(OUT, `${id}-${kind}.webp`))}, 'WEBP', quality=84, method=6)`]);
      await ctx.close();
      console.log(`✓ ${id} ${kind}`);
    }
  }
  await browser.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });

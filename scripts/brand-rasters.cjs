#!/usr/bin/env node
// Renders raster brand assets from the logo SVGs (run after scripts/logo/build.py):
//   docs/assets/brand/og-card.png          1200×630 social share card
//   docs/assets/brand/apple-touch-icon.png 180×180 home-screen icon
//   docs/assets/brand/favicon.ico          16/32/48 px tab icon (for Safari, which ignores the SVG one)
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const BRAND = path.resolve(__dirname, '..', 'docs/assets/brand');
const FONT = path.resolve(__dirname, '..', 'docs/assets/fonts/poppins-latin-700-normal.woff2');
(async () => {
  const b = await chromium.launch();
  const mark = fs.readFileSync(path.join(BRAND, 'stem-space-mark.svg'), 'utf8').replace('rx="14"', 'rx="0"');
  let p = await b.newPage({ viewport: { width: 180, height: 180 } });
  await p.setContent(`<style>html,body{margin:0}svg{width:180px;height:180px;display:block}</style>${mark}`);
  await p.screenshot({ path: path.join(BRAND, 'apple-touch-icon.png') });
  const white = fs.readFileSync(path.join(BRAND, 'stem-space-logo-white.svg'), 'utf8');
  const font = fs.readFileSync(FONT).toString('base64');
  p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(`<style>@font-face{font-family:P;src:url(data:font/woff2;base64,${font})}html,body{margin:0}
    body{width:1200px;height:630px;display:grid;place-items:center;background:radial-gradient(700px 400px at 100% 0%,rgba(236,53,117,.45),transparent 60%),#005E80;font-family:P,sans-serif;color:#fff}
    .w{display:grid;justify-items:center;gap:30px}svg{width:560px;height:auto;display:block}p{margin:0;font-size:40px;letter-spacing:-.01em}</style>
    <div class="w">${white}<p>Hands-on STEM in Pasadena, Maryland</p></div>`);
  await p.screenshot({ path: path.join(BRAND, 'og-card.png') });
  // favicon.ico: the rounded mark at three sizes, each stored as PNG inside the ICO
  const icon = fs.readFileSync(path.join(BRAND, 'stem-space-mark.svg'), 'utf8');
  const sizes = [16, 32, 48];
  const pngs = [];
  for (const n of sizes) {
    p = await b.newPage({ viewport: { width: n, height: n } });
    await p.setContent(`<style>html,body{margin:0;background:transparent}svg{width:${n}px;height:${n}px;display:block}</style>${icon}`);
    pngs.push(await p.screenshot({ omitBackground: true }));
  }
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((n, i) => {
    const o = 6 + 16 * i;
    head.writeUInt8(n, o); head.writeUInt8(n, o + 1); head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(pngs[i].length, o + 8); head.writeUInt32LE(offset, o + 12); offset += pngs[i].length;
  });
  fs.writeFileSync(path.join(BRAND, 'favicon.ico'), Buffer.concat([head, ...pngs]));
  await b.close();
  console.log('wrote og-card.png, apple-touch-icon.png and favicon.ico');
})().catch((e) => { console.error(e); process.exit(1); });

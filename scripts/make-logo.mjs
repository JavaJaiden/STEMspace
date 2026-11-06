// Generates a vector recreation of the STEM Space logo from measurements of the
// original 197x100 raster. Coordinates are in the original pixel space.
//   npm install --no-save opentype.js@1.3.4 @fontsource/michroma@5.1.0
//   node scripts/make-logo.mjs [outDir=docs/assets/brand]
import opentype from 'opentype.js';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.argv[2] || path.join(ROOT, 'docs/assets/brand');
const require = createRequire(import.meta.url);
const font = opentype.loadSync(require.resolve('@fontsource/michroma/files/michroma-latin-400-normal.woff'));

const BLUE = '#05577A';
const PINK = '#ED3074';
const f2 = (n) => Math.round(n * 100) / 100;

// Measured glyph boxes (x0, x1) and baseline/cap rows from the original raster.
const WORD_STEM = { letters: 'STEM', boxes: [[14, 45.6], [52, 82.6], [88, 120.6], [130, 168.6]], top: 35, bottom: 60.6 };
const WORD_SPACE = { letters: 'SPACE', boxes: [[40, 50.6], [64, 73.6], [85, 96.6], [109, 119.6], [132, 142.6]], top: 67, bottom: 75.6 };

function glyphPath(ch, box, top, bottom) {
  const g = font.charToGlyph(ch);
  const p = g.getPath(0, 0, 1000);
  const bb = p.getBoundingBox();
  const sx = (box[1] - box[0]) / (bb.x2 - bb.x1);
  const sy = (bottom - top) / (bb.y2 - bb.y1);
  const cmds = p.commands.map((c) => {
    const o = { ...c };
    for (const [kx, ky] of [['x', 'y'], ['x1', 'y1'], ['x2', 'y2']]) {
      if (kx in o) {
        o[kx] = box[0] + (o[kx] - bb.x1) * sx;
        o[ky] = top + (o[ky] - bb.y1) * sy;
      }
    }
    return o;
  });
  return cmds.map((c) => {
    switch (c.type) {
      case 'M': return `M${f2(c.x)} ${f2(c.y)}`;
      case 'L': return `L${f2(c.x)} ${f2(c.y)}`;
      case 'C': return `C${f2(c.x1)} ${f2(c.y1)} ${f2(c.x2)} ${f2(c.y2)} ${f2(c.x)} ${f2(c.y)}`;
      case 'Q': return `Q${f2(c.x1)} ${f2(c.y1)} ${f2(c.x)} ${f2(c.y)}`;
      case 'Z': return 'Z';
    }
  }).join('');
}
const inset = (b, k) => [b[0] + k, b[1] - k];
function wordPath(w, sw, skip = '') {
  return w.letters.split('').map((ch, i) => skip.includes(ch) ? '' : glyphPath(ch, inset(w.boxes[i], sw / 2), w.top + sw / 2, w.bottom - sw / 2)).join('');
}
// Custom M: stems + diagonals meeting at ~77% depth, flat tops (clipped).
function mGlyph(box, top, bottom, w) {
  const [x0, x1] = box, xm = (x0 + x1) / 2;
  const vy = top + (bottom - top) * 0.64; // centreline vertex; miter tip lands ~77-80%
  return { d: `M${f2(x0 + w / 2)} ${f2(bottom + 2)}L${f2(x0 + w / 2)} ${f2(top + w * 0.2)}L${f2(xm)} ${f2(vy)}L${f2(x1 - w / 2)} ${f2(top + w * 0.2)}L${f2(x1 - w / 2)} ${f2(bottom + 2)}`,
           clip: `M${x0} ${top}H${x1}V${bottom}H${x0}Z` };
}

// Orbit: ellipse fitted to the pink pixels. Tapered swoosh segments.
const E = { cx: 98.65, cy: 56.26, a: 90.47, b: 23.16, rot: (-19.57 * Math.PI) / 180 };
function ellipsePoint(t) {
  const x = E.a * Math.cos(t), y = E.b * Math.sin(t);
  return [E.cx + x * Math.cos(E.rot) - y * Math.sin(E.rot), E.cy + x * Math.sin(E.rot) + y * Math.cos(E.rot)];
}
// Convert a screen angle (from centre) to the ellipse parameter t.
function tForScreenAngle(deg) {
  const ang = (deg * Math.PI) / 180;
  const dx = Math.cos(ang), dy = Math.sin(ang);
  const lx = dx * Math.cos(-E.rot) - dy * Math.sin(-E.rot);
  const ly = dx * Math.sin(-E.rot) + dy * Math.cos(-E.rot);
  return Math.atan2(ly / E.b, lx / E.a);
}
function swoosh(degFrom, degTo, wMax, bias = 0.5, n = 90) {
  let t0 = tForScreenAngle(degFrom), t1 = tForScreenAngle(degTo);
  if (t1 < t0) t1 += Math.PI * 2;
  const outer = [], inner = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const t = t0 + (t1 - t0) * s;
    const [x, y] = ellipsePoint(t);
    const [xa, ya] = ellipsePoint(t - 1e-3), [xb, yb] = ellipsePoint(t + 1e-3);
    let nx = -(yb - ya), ny = xb - xa; const L = Math.hypot(nx, ny); nx /= L; ny /= L;
    // asymmetric taper: peak position controlled by bias
    const u = s < bias ? (s / bias) * 0.5 : 0.5 + ((s - bias) / (1 - bias)) * 0.5;
    const w = wMax * Math.pow(Math.sin(Math.PI * u), 0.85) + 0.15;
    outer.push([x + (nx * w) / 2, y + (ny * w) / 2]);
    inner.push([x - (nx * w) / 2, y - (ny * w) / 2]);
  }
  const pts = outer.concat(inner.reverse());
  return 'M' + pts.map(([x, y]) => `${f2(x)} ${f2(y)}`).join('L') + 'Z';
}

function star(cx, cy, R, r, rotDeg = -90) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? R : r;
    const a = ((rotDeg + i * 36) * Math.PI) / 180;
    pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
  }
  return 'M' + pts.map(([x, y]) => `${f2(x)} ${f2(y)}`).join('L') + 'Z';
}

// Rocket in local coordinates pointing +x, then rotated/translated.
function rocket() {
  const ang = -41, tx = 89.6, ty = 23.6; // tail anchor and heading
  const T = `translate(${tx} ${ty}) rotate(${ang})`;
  const body = 'M1.4 -3.7 C5 -4.6 10 -4.9 13.8 -4.7 C17.2 -4.5 19.4 -3.9 20.6 -3.3 L20.6 3.3 C19.4 3.9 17.2 4.5 13.8 4.7 C10 4.9 5 4.6 1.4 3.7 Z';
  const nose = 'M21.6 -3.0 C23.9 -2.1 25.6 -1.1 26.5 0 C25.6 1.1 23.9 2.1 21.6 3.0 Z';
  const finTop = 'M1.6 -3.6 L-1.2 -7.2 C0.6 -7.6 3.6 -7.6 5.2 -7.0 L9.2 -4.4 Z';
  const finBot = 'M1.6 3.6 L-1.2 7.2 C0.6 7.6 3.6 7.6 5.2 7.0 L9.2 4.4 Z';
  const tail = 'M-0.4 -2.6 L1.6 -2.6 L1.6 2.6 L-0.4 2.6 Z';
  const holes = `<circle cx="15.2" cy="-0.6" r="2.25" fill="#fff"/><circle cx="10.2" cy="1.5" r="1.25" fill="#fff"/>`;
  const flame = (y, len, w) => `M-1.6 ${y - w / 2} L${-1.6 - len} ${y} L-1.6 ${y + w / 2} Z`;
  const flames = [flame(-2.5, 8.8, 1.7), flame(0.5, 11.6, 1.9), flame(3.5, 8.0, 1.7)].join('');
  return { T, body, nose, fins: finTop + finBot + tail, holes, flames };
}

const SW_STEM = 0.95, SW_SPACE = 0.32, M_W = 3.95;
const M = mGlyph(WORD_STEM.boxes[3], WORD_STEM.top, WORD_STEM.bottom, M_W);
function build({ text = BLUE, accent = PINK, dots = BLUE, hole = '#fff', title = 'STEM Space' } = {}) {
  const r = rocket();
  const holes = r.holes.replaceAll('#fff', hole);
  const orbit = swoosh(-69.9, -6.0, 5.5, 0.72) + swoosh(72.1, 173.5, 5.6, 0.7);
  const shapes = [
    star(54, 22.9, 6.1, 2.55, -90),
    star(157.6, 70.3, 6.0, 2.5, -90),
    'M79.2 4.6 L83.9 12.6 L74.5 12.6 Z',
  ].join('');
  const dotsSvg = [
    [71.6, 24.2, 5.05], [63.6, 8.6, 1.95], [175.1, 66, 3.35], [148.1, 82, 3.35],
  ].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}"/>`).join('');
  const pinkDots = [[117, 18.1, 2.35], [168, 77.5, 1.55]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="6 2 186 96" role="img" aria-labelledby="t"><title id="t">${title}</title>` +
    `<path fill="${accent}" d="${orbit}"/>` +
    `<defs><clipPath id="mclip"><path d="${M.clip}"/></clipPath></defs>` +
    `<path fill="${text}" stroke="${text}" stroke-width="${SW_STEM}" stroke-linejoin="round" d="${wordPath(WORD_STEM, SW_STEM, 'M')}"/>` +
    `<path fill="none" stroke="${text}" stroke-width="${M_W}" stroke-linejoin="miter" stroke-miterlimit="10" clip-path="url(#mclip)" d="${M.d}"/>` +
    `<path fill="${text}" stroke="${text}" stroke-width="${SW_SPACE}" stroke-linejoin="round" d="${wordPath(WORD_SPACE, SW_SPACE)}"/>` +
    `<g fill="${accent}"><path d="${shapes}"/>${pinkDots}</g>` +
    `<g fill="${dots}">${dotsSvg}</g>` +
    `<g transform="${r.T}"><path fill="${accent}" d="${r.flames}"/><path fill="${dots}" d="${r.body}${r.nose}${r.fins}"/>${holes}</g>` +
    `</svg>`;
}

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'stem-space-logo.svg'), build());
fs.writeFileSync(path.join(OUT, 'stem-space-logo-white.svg'), build({ text: '#FFFFFF', dots: '#FFFFFF', hole: '#005E80', title: 'STEM Space' }));
fs.writeFileSync(path.join(OUT, 'stem-space-logo-mono-navy.svg'), build({ text: '#0A2E40', accent: '#0A2E40', dots: '#0A2E40', hole: '#fff' }));
// Mark only (orbit + rocket), useful for favicons / decorative use
const r = rocket();
fs.writeFileSync(path.join(OUT, 'stem-space-mark.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#005E80"/>` +
  `<g transform="translate(-1 3) scale(1.55) translate(-74 -6)"><g transform="${r.T}"><path fill="${PINK}" d="${r.flames}"/><path fill="#fff" d="${r.body}${r.nose}${r.fins}"/>${r.holes.replaceAll('#fff', '#005E80')}</g></g>` +
  `<path d="M8 44 C 20 58, 50 52, 58 30" fill="none" stroke="${PINK}" stroke-width="4" stroke-linecap="round"/></svg>`);
console.log('logo written to', OUT);

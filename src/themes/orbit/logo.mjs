// The STEM Space logo as inline SVG, regrouped into the parts Orbit animates:
// the letters, the orbit swoosh, the rocket with its exhaust, and the stars.
// Built from the brand file, so it never drifts from the real logo.
import fs from 'node:fs';
import { raw } from '../../lib/html.mjs';

const SVG = fs.readFileSync(new URL('../../../docs/assets/brand/stem-space-logo-white.svg', import.meta.url), 'utf8');
const VIEWBOX = SVG.match(/viewBox="([^"]+)"/)[1];
const [P, W] = [...SVG.matchAll(/<g fill="[^"]+">(.*?)<\/g>/g)].map((m) => m[1].match(/<(?:path|circle)[^>]*\/>/g));
if (P?.length !== 10 || W?.length !== 19) throw new Error('Orbit logo: the brand SVG changed shape; update src/themes/orbit/logo.mjs');

const PINK = '#EC3575';
const WHITE = '#FFFFFF';
const part = (cls, i, fill, ...els) => `<g class="${cls}" style="--i:${i}" fill="${fill}">${els.join('')}</g>`;

// S T E M, then S P A C E, each letter its own group so they can rise in turn
const word = [[W[0]], [W[1], W[2]], [W[3], W[4]], [W[5]]].map((els, i) => part('lg-l', i, WHITE, ...els)).join('');
const sub = [[W[6]], [W[7], W[8]], [W[9]], [W[10]], [W[11], W[12]]].map((els, i) => part('lg-l', i, WHITE, ...els)).join('');
// Stars, moons and the little triangle, left to right
const bits = [[P[7], PINK, 'star'], [W[15], WHITE], [W[16], WHITE], [P[9], PINK], [P[5], PINK], [W[18], WHITE], [P[8], PINK, 'star'], [P[6], PINK], [W[17], WHITE]]
  .map(([el, fill, kind], i) => part(`lg-bit${kind ? ` lg-bit--${kind}` : ''}`, i, fill, el)).join('');

const BODY = `<g class="lg-orbit" fill="${PINK}">${P[0]}${P[1]}</g>`
  + `<g class="lg-word">${word}</g><g class="lg-sub">${sub}</g>`
  + `<g class="lg-bits">${bits}</g>`
  + `<g class="lg-rocket"><g class="lg-trail">${[P[2], P[3], P[4]].map((el, i) => part('lg-flame', i, PINK, el)).join('')}</g><g class="lg-ship" fill="${WHITE}">${W[13]}${W[14]}</g></g>`;

export const animatedLogo = (cls = '') => raw(`<svg class="ob-logo${cls ? ` ${cls}` : ''}" viewBox="${VIEWBOX}" width="450" height="229" aria-hidden="true" focusable="false">${BODY}</svg>`);

// The rocket alone (exhaust, body and nose), turned so its nose points along +x and
// centred on the origin: ready to fly along a path with <animateMotion rotate="auto">.
export const rocketGlyph = (scale = 0.7) => raw(`<g transform="scale(${scale}) rotate(36) translate(-226.5 -38.5)"><g fill="${PINK}">${P[2]}${P[3]}${P[4]}</g><g fill="${WHITE}">${W[13]}${W[14]}</g></g>`);

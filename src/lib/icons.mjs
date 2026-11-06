// Icons: Phosphor (MIT, vendored in phosphor.mjs) rendered through a per-page
// SVG sprite. icon() emits a tiny <svg><use href="#i-…"></svg>; the shell adds
// one <symbol> per icon used on the page, so repeated icons cost a few bytes.
// Each design version picks its own weight (setIconWeight) to match its type.
import { raw } from './html.mjs';
import { PHOSPHOR } from './phosphor.mjs';

// Older names used across the content → current icon keys
const ALIAS = { hand: 'hand-heart', sparkles: 'sparkle', award: 'medal', cog: 'wrench', tick: 'check', school: 'school', device: 'laptop' };

let weight = 'regular';
const used = new Map(); // symbol id → inner SVG
export const setIconWeight = (w) => { weight = PHOSPHOR[w] ? w : 'regular'; };

export function icon(name, { size = 24, cls = 'icon', label, weight: w } = {}) {
  const key = ALIAS[name] || name;
  const wt = w && PHOSPHOR[w] ? w : weight;
  const body = PHOSPHOR[wt][key];
  if (!body) throw new Error(`Unknown icon: ${name}`);
  const id = `i-${key}${wt === weight ? '' : `-${wt}`}`;
  used.set(id, body);
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"';
  return raw(`<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 256 256" ${a11y}><use href="#${id}"/></svg>`);
}

// Returns the sprite for everything icon() rendered since the last call, then resets.
export function iconSprite() {
  if (!used.size) return '';
  const symbols = [...used].map(([id, body]) => `<symbol id="${id}" viewBox="0 0 256 256" fill="currentColor">${body}</symbol>`).join('');
  used.clear();
  return `<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false">${symbols}</svg>`;
}

// Filled brand glyphs used as decoration (the logo's stars, dots and triangles).
export const glyph = {
  // same construction as the logo: upright five-point star, inner radius ½ of outer
  star: (cls = '') => raw(`<svg class="glyph ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.15 15.53 8.3 23.41 9.44 17.71 15 19.05 22.86 12 19.15 4.95 22.86 6.29 15 .59 9.44 8.47 8.3Z"/></svg>`),
  dot: (cls = '') => raw(`<svg class="glyph ${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle fill="currentColor" cx="12" cy="12" r="12"/></svg>`),
  // equilateral, like the logo's triangle
  tri: (cls = '') => raw(`<svg class="glyph ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.61 24 22.39H0Z"/></svg>`),
};

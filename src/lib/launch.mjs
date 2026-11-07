// Helpers for the launch build (node src/build.mjs --launch): Orbit alone at the
// site root, with fingerprinted CSS/JS, only the assets it uses, and a 404 page
// that works at any depth.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Comments and strings in source order, so a quote inside a comment (or "/*" inside
// a string) can't confuse the other.
const TOKENS = /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g;
const FACE = /@font-face\s*\{[^}]*\}/g;

// Conservative minifier: drops comments and collapses whitespace, leaving strings
// and everything selector-significant (spaces before ":" or around "+ - > ~") alone.
export function minifyCss(css) {
  const kept = [];
  return css
    .replace(TOKENS, (t) => (t.startsWith('/*') ? '' : `\u0000${kept.push(t) - 1}\u0000`))
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .trim()
    .replace(/\u0000(\d+)\u0000/g, (_, i) => kept[i]);
}

// Drops @font-face rules for families the stylesheet never uses.
export function dropUnusedFontFaces(css) {
  const rest = css.replace(FACE, '');
  return css.replace(FACE, (face) => {
    const family = face.match(/font-family:\s*["']?([^"';]+)/)?.[1];
    return !family || rest.includes(family) ? face : '';
  });
}

// Writes content to <out>/<dir>/<name>.<hash><ext> and returns the site-relative path.
export function writeHashed(out, dir, name, ext, content) {
  const hash = crypto.createHash('sha256').update(content).digest('hex').slice(0, 8);
  const rel = `${dir}/${name}.${hash}${ext}`;
  fs.mkdirSync(path.join(out, dir), { recursive: true });
  fs.writeFileSync(path.join(out, rel), content);
  return rel;
}

// Every assets/… path a page, stylesheet or manifest refers to (relative or absolute).
export const assetRefs = (text) => [...new Set(
  [...text.matchAll(/assets\/[\w\-./]+\.(?:webp|png|jpe?g|gif|svg|avif|ico|woff2?|ics|pdf)\b/g)].map((m) => m[0]),
)];

// Root-relative URLs, so a page served for any missing path (404.html) still finds
// its stylesheet, images and links.
const relative = (u) => u && !/^(?:[a-z][a-z0-9+.-]*:|\/|#|\?)/i.test(u);
export function absolutize(html) {
  return html
    .replace(/(\s(?:href|src|action|poster))="([^"]*)"/g, (m, a, u) => (relative(u) ? `${a}="/${u}"` : m))
    .replace(/(\ssrcset)="([^"]*)"/g, (m, a, set) => `${a}="${set.split(',').map((c) => {
      const [u, ...d] = c.trim().split(/\s+/);
      return [relative(u) ? `/${u}` : u, ...d].join(' ');
    }).join(', ')}"`);
}

// Links into the production domain that the launch build does not contain
// (pages and files that exist only on the current Weebly site).
export function offsiteGaps(out, origin) {
  const gaps = new Map();
  for (const file of fs.readdirSync(out).filter((f) => f.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(out, file), 'utf8');
    for (const [, href] of html.matchAll(/\shref="([^"]+)"/g)) {
      if (!href.startsWith(`${origin}/`)) continue;
      const p = decodeURIComponent(new URL(href).pathname);
      if (p === '/' || fs.existsSync(path.join(out, p))) continue;
      if (!gaps.has(p)) gaps.set(p, new Set());
      gaps.get(p).add(file);
    }
  }
  return gaps;
}

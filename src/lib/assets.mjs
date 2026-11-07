// Content-fingerprinted asset URLs: copies docs/<rel> to docs/<name>.<hash>.<ext>
// and returns that path, so browsers never show a stale cached copy after an update.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DOCS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../docs');
const seen = new Map();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function fingerprint(rel) {
  if (seen.has(rel)) return seen.get(rel);
  const abs = path.join(DOCS, rel);
  const hash = crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex').slice(0, 8);
  const ext = path.extname(rel);
  const base = path.basename(rel, ext);
  const outName = `${base}.${hash}${ext}`;
  const dir = path.dirname(abs);
  const stale = new RegExp(`^${esc(base)}\\.[0-9a-f]{8}${esc(ext)}$`);
  for (const f of fs.readdirSync(dir)) if (stale.test(f) && f !== outName) fs.unlinkSync(path.join(dir, f));
  fs.copyFileSync(abs, path.join(dir, outName));
  const out = path.posix.join(path.posix.dirname(rel), outName);
  seen.set(rel, out);
  return out;
}

// True when docs/<rel> exists (optional assets such as a page's share card)
export const hasAsset = (rel) => fs.existsSync(path.join(DOCS, rel));

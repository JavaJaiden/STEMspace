// Writes the review hub: docs/index.html (GitHub Pages) and .artifact/index.html
// (content-only variant for publishing as a claude.ai artifact).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages } from './content/pages.mjs';
import { buildHub } from './hub.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const themes = [];
for (const id of ['orbit', 'launchpad', 'blueprint']) themes.push((await import(`./themes/${id}/theme.mjs`)).default);
fs.writeFileSync(path.join(ROOT, 'docs/index.html'), buildHub({ themes, pages, mode: 'site' }));
fs.mkdirSync(path.join(ROOT, '.artifact'), { recursive: true });
fs.writeFileSync(path.join(ROOT, '.artifact/index.html'), buildHub({ themes, pages, mode: 'artifact' }));
console.log('Built review hub → docs/index.html');

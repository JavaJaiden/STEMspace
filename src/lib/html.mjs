// Tiny, dependency-free HTML templating with auto-escaping.
// html`<p>${userText}</p>` escapes; raw(str) / nested html`` results pass through.

class Raw {
  constructor(s) { this.s = String(s); }
  toString() { return this.s; }
}
export const raw = (s) => new Raw(s ?? '');
export const isRaw = (v) => v instanceof Raw;

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
// Typographic apostrophes in running text (can't → can’t); never occurs in this site's URLs.
const smart = (s) => s.replace(/([A-Za-z])'([A-Za-z])/g, '$1\u2019$2').replace(/ — /g, '\u00a0— ').replace(/(\d{4})–(\d{2,4})/g, '$1\u2060–\u2060$2');
export const esc = (s) => smart(String(s ?? '')).replace(/[&<>"']/g, (c) => ESC[c]);

function render(v) {
  if (v === null || v === undefined || v === false || v === true) return '';
  if (Array.isArray(v)) return v.map(render).join('');
  if (v instanceof Raw) return v.s;
  return esc(v);
}

export function html(strings, ...values) {
  let out = '';
  strings.forEach((s, i) => { out += s + (i < values.length ? render(values[i]) : ''); });
  return new Raw(out);
}

// Attribute helper: attrs({ class: 'a', hidden: true, 'data-x': 1 })
export function attrs(obj) {
  return raw(Object.entries(obj)
    .filter(([, v]) => v !== false && v !== null && v !== undefined)
    .map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${esc(v)}"`)).join(''));
}

export const cx = (...c) => c.flat().filter(Boolean).join(' ');

// Light inline formatting for content strings: **bold** and trademark-safe text.
export function fmt(s) {
  return raw(esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>'));
}

export const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

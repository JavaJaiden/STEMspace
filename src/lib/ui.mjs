// Shared, theme-agnostic UI primitives. Themes style these via CSS and may
// override any function by passing their own implementation in `theme.ui`.
import { html, raw, attrs, cx, esc, fmt, slugify } from './html.mjs';
import { icon, glyph } from './icons.mjs';

export const isExternal = (href) => /^(https?:|mailto:|tel:)/.test(href || '');
const extAttrs = (href) => (/^https?:/.test(href) ? { target: '_blank', rel: 'noopener' } : {});

export function link(ctx, href) {
  if (!href) return '#';
  if (isExternal(href) || href.startsWith('#')) return href;
  if (href.startsWith('assets/')) return ctx.root + href; // files live at the site root
  return href; // pages live side-by-side within each version folder
}

// Card-sized by default: three across on wide screens, two on tablets, one on phones.
// Lazy images also offer `auto`, so browsers that support it use the laid-out width.
const CARD_SIZES = '(min-width: 1100px) 420px, (min-width: 640px) 46vw, 100vw';
export function img(ctx, id, o = {}) {
  const m = ctx.images[id];
  if (!m) throw new Error(`Unknown image id: ${id}`);
  const alt = o.alt !== undefined ? o.alt : (ctx.alt[id] || '');
  const style = o.pos ? `object-position:${o.pos}` : undefined;
  const base = `${ctx.root}assets/img/${id}`;
  const srcset = m.variants?.length ? [...m.variants.map((w) => `${base}-${w}.webp ${w}w`), `${base}.webp ${m.w}w`].join(', ') : undefined;
  const sizes = srcset ? `${o.eager ? '' : 'auto, '}${o.sizes || CARD_SIZES}` : undefined;
  return html`<img${attrs({
    class: o.cls, src: `${base}.webp`, srcset, sizes, width: m.w, height: m.h, alt,
    loading: o.eager ? 'eager' : 'lazy', decoding: 'async', fetchpriority: o.eager ? 'high' : undefined,
    style, 'data-img': id,
  })}>`;
}
// The full image, or with `w` the smaller copy of that width when there is one
export const imgUrl = (ctx, id, w) => `${ctx.root}assets/img/${id}${w && ctx.images[id]?.variants?.includes(w) ? `-${w}` : ''}.webp`;

export function btn(ctx, { label, href, variant = 'primary', ico = 'arrow-right', size, cls, external, attrs: extra = {} }) {
  const ext = external ?? /^https?:/.test(href);
  const i = ext && ico === 'arrow-right' ? 'arrow-up-right' : ico;
  const glyphEl = i ? icon(i, { cls: cx('icon btn__icon', i === 'arrow-left' && 'btn__icon--back') }) : '';
  return html`<a${attrs({ class: cx('btn', `btn--${variant}`, size && `btn--${size}`, cls), href: link(ctx, href), ...(ext ? extAttrs(href) : {}), ...extra })}>${i === 'arrow-left' ? glyphEl : ''}<span>${label}</span>${i === 'arrow-left' ? '' : glyphEl}${ext ? html`<span class="sr-only"> (opens in a new tab)</span>` : ''}</a>`;
}

// A switch that pauses the site's ongoing animations; a theme with lasting motion supplies one
export const motionToggle = () => '';

export const pill = (text, variant = 'pink', cls = '') => html`<span class="${cx('pill', `pill--${variant}`, cls)}">${text}</span>`;

export function specList(ctx, rows, o = {}) {
  return html`<dl class="${cx('specs', o.cls)}">${rows.map(([k, v]) => html`<div class="specs__row"><dt>${k}</dt><dd>${fmt(v)}</dd></div>`)}</dl>`;
}

export function checkList(ctx, items, o = {}) {
  return html`<ul class="${cx('checks', o.cls)}">${items.map((t) => html`<li>${icon(o.ico || 'tick', { cls: 'icon checks__icon' })}<span>${fmt(t)}</span></li>`)}</ul>`;
}

export function crumbs(ctx) {
  const trail = ctx.trail || [];
  if (!trail.length) return '';
  return html`<nav class="crumbs" aria-label="Breadcrumb"><ol>
    <li><a href="index.html">Home</a></li>
    ${trail.map(([label, href], i) => (i === trail.length - 1 && !href
      ? html`<li><span aria-current="page">${label}</span></li>`
      : html`<li><a href="${href}">${label}</a></li>`))}
  </ol></nav>`;
}

// Cinematic quote: a public-domain portrait behind the words (or, for Andrew
// Wiles, the equation he spent seven years on), with an attribution line and
// a picture credit. Each design version stages it differently in CSS.
export function quote(ctx, key, o = {}) {
  const q = ctx.quotes[key];
  if (!q) return '';
  const pt = ctx.portraits[key];
  const media = pt
    ? html`<div class="quote__media"><img class="quote__img" src="${ctx.root}assets/img/portraits/${pt.files.large.src}" srcset="${ctx.root}assets/img/portraits/${pt.files.small.src} ${pt.files.small.w}w, ${ctx.root}assets/img/portraits/${pt.files.large.src} ${pt.files.large.w}w" sizes="(min-width: 960px) 62vw, 100vw" width="${pt.files.large.w}" height="${pt.files.large.h}" alt="${q.alt}" loading="lazy" decoding="async"></div>`
    : key === 'wiles'
      ? html`<div class="quote__media quote__media--type" aria-hidden="true"><span class="quote__eq"><i>x</i><sup>n</sup> + <i>y</i><sup>n</sup> = <i>z</i><sup>n</sup></span><span class="quote__eq-note">has no whole-number solutions for <i>n</i> &gt; 2 · proved 1994</span></div>`
      : '';
  return html`<figure class="${cx('quote', `quote--${key}`, (pt || key === 'wiles') && 'quote--media', o.cls)}" data-reveal>
    ${media}
    <div class="quote__body">
      <span class="quote__mark" aria-hidden="true">“</span>
      <blockquote class="quote__text"><p>${q.text}</p></blockquote>
      <p class="quote__cite"><span class="quote__by">${q.by}</span>${q.role ? html`<span class="quote__role">${q.role}</span>` : ''}</p>
    </div>
    ${pt ? html`<p class="quote__credit">${pt.caption}. ${pt.credit} · <a href="${pt.source}" target="_blank" rel="noopener">Public domain<span class="sr-only"> (opens in a new tab)</span></a></p>` : ''}
  </figure>`;
}

// Numbered reasons (replaces icon-in-a-square cards).
export function whyList(ctx, items, o = {}) {
  return html`<ol class="${cx('why', o.cls)}">${items.map((w, i) => html`<li class="why__item" data-reveal><span class="why__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><p>${typeof w === 'string' ? w : w.text}</p></li>`)}</ol>`;
}

// Partners and venues named on the live site, set in type (no borrowed logos).
export function partners(ctx, o = {}) {
  return html`<ul class="${cx('partners', o.cls)}">${ctx.partners.map((p) => html`<li class="partner"${attrs({ 'data-site': p.site })} data-reveal><a href="${p.href}"><strong class="partner__name">${p.name}</strong><span class="partner__role">${p.role}</span></a></li>`)}</ul>`;
}

export function flyer(ctx, id, o = {}) {
  const m = ctx.images[id];
  return html`<div class="${cx('flyer', o.cls)}" data-reveal>
    <figure class="flyer__fig">
      <a class="flyer__link" href="${imgUrl(ctx, id)}" data-lightbox="${o.group || 'flyers'}" data-caption="${ctx.alt[id]}">
        ${img(ctx, id, { cls: 'flyer__img', eager: o.eager, sizes: o.sizes || '(min-width: 760px) 400px, 72vw' })}
        <span class="flyer__zoom">${icon('zoom')}<span>View flyer</span></span>
      </a>
      ${o.caption ? html`<figcaption>${o.caption}</figcaption>` : ''}
    </figure>
    <a class="flyer__download" href="${imgUrl(ctx, id)}" download="${id}.webp">${icon('download', { size: 16 })}<span>Download</span></a>
  </div>`;
}

export function figure(ctx, id, o = {}) {
  // natural: never show the photo larger than its real pixel width
  return html`<figure class="${cx('fig', o.natural && 'fig--natural', o.cls)}"${attrs({ style: o.natural ? `--w:${ctx.images[id].w}px` : undefined })} data-reveal>
    ${o.lightbox ? html`<a href="${imgUrl(ctx, id)}" data-lightbox="${o.lightbox}" data-caption="${o.caption || ctx.alt[id]}">${img(ctx, id, o)}</a>` : img(ctx, id, o)}
    ${o.caption ? html`<figcaption>${o.label ? html`<span class="fig__label">${o.label}</span>` : ''}${o.caption}</figcaption>` : ''}
  </figure>`;
}

export function gallery(ctx, ids, o = {}) {
  const g = o.group || slugify(ids.join('-')).slice(0, 24);
  return html`<div class="${cx('gallery', o.cls)}">${ids.map((id, i) => html`<a class="gallery__item" href="${imgUrl(ctx, id)}" data-lightbox="${g}" data-caption="${ctx.alt[id]}">${img(ctx, id, { cls: 'gallery__img', eager: o.eager && i === 0 })}</a>`)}</div>`;
}

export function carousel(ctx, slides, o = {}) {
  return html`<div class="${cx('carousel', o.cls)}" data-carousel${attrs({ 'data-autoplay': o.autoplay ?? 6500 })} role="region" aria-roledescription="carousel" aria-label="${o.label || 'Slideshow'}">
    <div class="carousel__track" tabindex="0">
      ${slides.map((s, i) => html`<figure class="carousel__slide" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}">
        ${s.href ? html`<a href="${link(ctx, s.href)}" class="carousel__link">${img(ctx, s.img, { eager: o.eager && i === 0, alt: s.alt })}</a>` : img(ctx, s.img, { eager: o.eager && i === 0, alt: s.alt })}
        ${s.caption ? html`<figcaption>${s.caption}</figcaption>` : ''}
      </figure>`)}
    </div>
    <div class="carousel__controls">
      <button type="button" class="carousel__btn" data-prev aria-label="Previous slide">${icon('chevron-left')}</button>
      <div class="carousel__dots" data-dots></div>
      <button type="button" class="carousel__btn" data-next aria-label="Next slide">${icon('chevron-right')}</button>
      <button type="button" class="carousel__btn carousel__btn--toggle" data-toggle aria-label="Pause slideshow">${icon('pause', { cls: 'icon i-pause' })}${icon('play', { cls: 'icon i-play' })}</button>
    </div>
  </div>`;
}

export function programCard(ctx, p, o = {}) {
  const ext = p.external;
  return html`<li class="${cx('pcard', o.cls)}" data-type="${p.type}" data-stages="${p.stages.join(' ')}" data-reveal>
    <a class="pcard__link" href="${link(ctx, p.href)}"${attrs(ext ? { target: '_blank', rel: 'noopener' } : {})}>
      <div class="pcard__media">${p.graphic ? (ctx.ui?.graphic || graphic)(p.graphic) : img(ctx, p.img, { pos: p.imgPos, alt: '' })}<span class="pcard__tag">${ctx.typeLabel[p.type]}</span></div>
      <div class="pcard__body">
        <p class="pcard__audience">${p.audience}</p>
        <h3 class="pcard__title">${p.name}</h3>
        <p class="pcard__blurb">${p.blurb}</p>
        <ul class="pcard__meta">
          <li>${icon('clock', { size: 16 })}<span>${p.when}</span></li>
          <li>${icon(p.where.includes('irtual') ? 'globe' : 'pin', { size: 16 })}<span>${p.where}</span></li>
        </ul>
      </div>
      <div class="pcard__foot">
        <span class="pcard__price"><strong>${p.price}</strong> ${p.priceUnit}</span>
        <span class="pcard__go">${ext ? 'Visit site' : 'Details'}${icon(ext ? 'arrow-up-right' : 'arrow-right', { size: 18 })}</span>
      </div>
    </a>
  </li>`;
}

// Typographic stand-in artwork for programs without photography (e.g. tutoring).
export function graphic(kind) {
  const sets = { math: ['+', '−', '×', '÷', '=', '√', 'π', '%'], cad: ['⌀', '∠', '△', '□', '⊥', '∥', '°', '±'] };
  return html`<span class="${cx('graphic', `graphic--${kind}`)}" aria-hidden="true">${(sets[kind] || []).map((c, i) => html`<span class="graphic__g graphic__g--${i}">${c}</span>`)}</span>`;
}

export function finder(ctx, o = {}) {
  const list = o.programs || ctx.programs;
  return html`<div class="${cx('finder', o.cls)}" data-finder>
    <div class="finder__bar">
      <div class="finder__group" role="group" aria-label="Program type">
        <span class="finder__label">Type</span>
        <div class="chips" data-filter="type">${ctx.programTypes.map((t, i) => html`<button type="button" class="chip${i === 0 ? ' is-active' : ''}" data-value="${t.key}" aria-pressed="${i === 0}">${t.label}</button>`)}</div>
      </div>
      <div class="finder__group" role="group" aria-label="Age or grade">
        <span class="finder__label">Age / grade</span>
        <div class="chips" data-filter="stage">${ctx.stages.map((t, i) => html`<button type="button" class="chip${i === 0 ? ' is-active' : ''}" data-value="${t.key}" aria-pressed="${i === 0}">${t.label}</button>`)}</div>
      </div>
    </div>
    <p class="finder__count" aria-live="polite"><strong data-count>${list.length}</strong> <span data-count-label>programs</span></p>
    <ul class="pcards" data-finder-list>${list.map((p) => programCard(ctx, p))}</ul>
    <div class="finder__empty" data-finder-empty hidden><p>No programs match those filters yet.</p><button type="button" class="btn btn--ghost" data-finder-reset><span>Show all programs</span></button></div>
  </div>`;
}

export function stats(ctx, facts, o = {}) {
  return html`<ul class="${cx('stats', o.cls)}">${facts.map((f) => html`<li class="stat" data-reveal><strong class="stat__value">${f.value}</strong><span class="stat__label">${f.label}</span></li>`)}</ul>`;
}

export function personCard(ctx, p, o = {}) {
  const id = `bio-${slugify(p.name)}-${o.suffix || ''}`;
  const first = p.bio[0];
  const rest = p.bio.slice(1);
  return html`<article class="${cx('person', o.cls)}" id="${slugify(p.name)}${o.suffix ? '-' + o.suffix : ''}" data-reveal>
    <div class="person__photo">${img(ctx, p.img, { alt: ctx.alt[p.img], sizes: '240px' })}</div>
    <div class="person__body">
      <h3 class="person__name">${p.name}</h3>
      ${p.role ? html`<p class="person__role">${p.role}</p>` : ''}
      ${o.compact ? '' : html`<div class="person__bio" id="${id}"><p>${first}</p>${rest.map((t) => html`<p>${t}</p>`)}</div>`}
    </div>
  </article>`;
}

export function notice(ctx, { title, text, tone = 'info', ico = 'info', actions }) {
  return html`<aside class="${cx('notice', `notice--${tone}`)}" role="note">
    ${icon(ico, { cls: 'icon notice__icon' })}
    <div><p class="notice__title">${title}</p>${text ? html`<p>${text}</p>` : ''}${actions || ''}</div>
  </aside>`;
}

export function faq(ctx, items) {
  return html`<div class="faq">${items.map((it, i) => html`<details class="faq__item"${attrs({ open: i === 0 })} data-reveal>
    <summary><span>${it.q}</span>${icon('plus', { cls: 'icon faq__icon' })}</summary>
    <div class="faq__a">
      ${(it.a || []).map((t) => html`<p>${t}</p>`)}
      ${it.list ? checkList(ctx, it.list) : ''}
      ${it.links ? html`<p class="faq__links">${it.links.map(([l, h]) => html`<a class="textlink" href="${link(ctx, h)}">${l}${icon('arrow-right', { size: 16 })}</a>`)}</p>` : ''}
    </div>
  </details>`)}</div>`;
}

const RES_ICON = { video: 'video', pdf: 'pdf', slides: 'slides', course: 'book', link: 'link' };
const RES_LABEL = { video: 'Video', pdf: 'PDF guide', slides: 'Slide deck', course: 'Free course', link: 'Website' };
export function resources(ctx, list) {
  return html`<ul class="resources">${list.map((r) => html`<li class="resource resource--${r.kind}" data-reveal><a href="${link(ctx, r.href)}" target="_blank" rel="noopener">
    <span class="resource__kind">${icon(RES_ICON[r.kind] || 'link', { size: 16 })}${RES_LABEL[r.kind] || 'Link'}${r.size ? ` · ${r.size}` : ''}</span>
    <span class="resource__label">${r.label}</span>
    ${icon('arrow-up-right', { cls: 'icon resource__go' })}<span class="sr-only"> (opens in a new tab)</span>
  </a></li>`)}</ul>`;
}

export function jotform(ctx, formId, title) {
  const src = `https://form.jotform.com/${formId}`;
  return html`<div class="form-embed">
    <iframe id="JotFormIFrame-${formId}" title="${title}" src="${src}" allow="geolocation; microphone; camera; fullscreen; payment" loading="lazy"></iframe>
    <p class="form-embed__fallback">${icon('info', { size: 18 })}<span>Form not loading? <a href="${src}" target="_blank" rel="noopener">Open the form in a new tab</a>.</span></p>
  </div>`;
}

export function mapEmbed(ctx, o = {}) {
  const h = ctx.org.home;
  const q = encodeURIComponent(`${h.street}, ${h.locality}, ${h.region} ${h.postal}`);
  return html`<div class="${cx('map', o.cls)}">
    <iframe title="Map: ${h.name}, ${h.street}, ${h.locality}, ${h.region}" src="https://www.google.com/maps?q=${q}&z=15&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
  </div>`;
}
export const directionsUrl = (ctx) => {
  const h = ctx.org.home;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${h.street}, ${h.locality}, ${h.region} ${h.postal}`)}`;
};

export function contactList(ctx, o = {}) {
  const org = ctx.org;
  return html`<ul class="${cx('contact-list', o.cls)}">
    <li><a href="mailto:${org.email}">${icon('mail')}<span><small>Email Us at</small>${org.email}</span></a></li>
    <li><a href="tel:${org.tel}">${icon('phone')}<span><small>Call Us at</small>${org.phone}</span></a></li>
    <li><a href="${org.instagram.url}" target="_blank" rel="noopener">${icon('instagram')}<span><small>Instagram</small>${org.instagram.handle}</span></a></li>
    <li><a href="${org.linkedin.url}" target="_blank" rel="noopener">${icon('linkedin')}<span><small>LinkedIn</small>${org.linkedin.handle}</span></a></li>
  </ul>`;
}

export function socials(ctx, o = {}) {
  const org = ctx.org;
  return html`<ul class="${cx('socials', o.cls)}">
    <li><a href="${org.instagram.url}" target="_blank" rel="noopener" aria-label="STEM Space on Instagram">${icon('instagram')}</a></li>
    <li><a href="${org.linkedin.url}" target="_blank" rel="noopener" aria-label="STEM Space on LinkedIn">${icon('linkedin')}</a></li>
    <li><a href="mailto:${org.email}" aria-label="Email STEM Space">${icon('mail')}</a></li>
  </ul>`;
}

export function newsletter(ctx, o = {}) {
  const id = `nl-${o.id || 'footer'}`;
  return html`<form class="${cx('newsletter', o.cls)}" data-form="newsletter" data-mailto="${ctx.org.email}" data-endpoint="${ctx.org.forms?.newsletter || ''}" novalidate>
    <p class="newsletter__title">${o.title || 'Subscribe Today!'}</p>
    ${o.text ? html`<p class="newsletter__text">${o.text}</p>` : ''}
    <div class="newsletter__row">
      <label class="sr-only" for="${id}">Email (required)</label>
      <input id="${id}" name="email" type="email" autocomplete="email" required placeholder="Email *">
      <button class="btn btn--primary" type="submit"><span>Submit</span>${icon('send', { cls: 'icon btn__icon' })}</button>
    </div>
    <p class="form-note">* Indicates required field</p>
    <p class="form-status" role="status" aria-live="polite"></p>
  </form>`;
}

export function contactForm(ctx) {
  return html`<form class="cform" data-form="contact" data-mailto="${ctx.org.email}" data-endpoint="${ctx.org.forms?.contact || ''}" novalidate>
    <p class="form-note">* Indicates required field</p>
    <fieldset class="cform__name"><legend>Name *</legend>
      <div class="field"><input id="cf-first" name="first" type="text" autocomplete="given-name" required placeholder=" "><label for="cf-first">First</label></div>
      <div class="field"><input id="cf-last" name="last" type="text" autocomplete="family-name" required placeholder=" "><label for="cf-last">Last</label></div>
    </fieldset>
    <div class="field"><input id="cf-email" name="email" type="email" autocomplete="email" required placeholder=" "><label for="cf-email">Email *</label></div>
    <div class="field"><textarea id="cf-comment" name="comment" rows="6" required placeholder=" "></textarea><label for="cf-comment">Comment *</label></div>
    <button class="btn btn--primary btn--lg" type="submit"><span>Submit</span>${icon('send', { cls: 'icon btn__icon' })}</button>
    <p class="form-status" role="status" aria-live="polite"></p>
  </form>`;
}

export function eventMeta(ctx, s, o = {}) {
  return html`<ul class="${cx('event-meta', o.cls)}">
    <li>${icon('calendar')}<span><small>${s.dayLabel}</small>${s.date}</span></li>
    <li>${icon('clock')}<span><small>Event hours</small>${s.hours}</span></li>
    <li>${icon('pin')}<span><small>${s.address}</small>${s.venue}</span></li>
  </ul>`;
}

export function countdown(ctx, iso, o = {}) {
  return html`<div class="${cx('countdown', o.cls)}" data-countdown="${iso}" role="timer" aria-live="off">
    <div class="countdown__cell"><span data-cd="d">--</span><small>days</small></div>
    <div class="countdown__cell"><span data-cd="h">--</span><small>hours</small></div>
    <div class="countdown__cell"><span data-cd="m">--</span><small>min</small></div>
    <div class="countdown__cell"><span data-cd="s">--</span><small>sec</small></div>
  </div>`;
}

export function deco(cls = '') {
  return html`<span class="${cx('deco', cls)}" aria-hidden="true">${glyph.star('deco__star')}${glyph.dot('deco__dot')}${glyph.tri('deco__tri')}${glyph.dot('deco__dot2')}</span>`;
}

export { html, raw, attrs, cx, esc, fmt, icon, glyph, slugify };

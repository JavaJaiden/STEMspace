// Site header (accessible mega menu + mobile drawer) and footer.
import { html, raw, attrs, cx } from './html.mjs';
import { icon } from './icons.mjs';
import { fingerprint } from './assets.mjs';

const logoSrc = (ctx, v) => ctx.root + fingerprint(`assets/brand/${v === 'white' ? 'stem-space-logo-white.svg' : 'stem-space-logo.svg'}`);
export const logo = (ctx, v = 'color', cls = 'brand__logo') => html`<img class="${cls}" src="${logoSrc(ctx, v)}" alt="STEM Space" width="450" height="229">`;

const cur = (ctx, href) => (href === `${ctx.page.slug}.html` ? { 'aria-current': 'page' } : {});
const isCurrentGroup = (ctx, group) => (group.items || []).some((i) => i.href === `${ctx.page.slug}.html` || (i.children || []).some((c) => c.href === `${ctx.page.slug}.html`));

function megaPrograms(ctx, group) {
  const s = ctx.scrimmage;
  const simple = group.items.filter((i) => !i.children);
  const after = group.items.find((i) => i.children);
  return html`<div class="mega">
    <div class="mega__col">
      <p class="mega__heading">Programs</p>
      <ul class="menu">${simple.map((i) => html`<li><a${attrs({ href: i.href, class: i.feature ? 'menu__feature' : undefined, ...cur(ctx, i.href) })}><strong>${i.label}</strong>${i.desc ? html`<span>${i.desc}</span>` : ''}</a></li>`)}</ul>
    </div>
    <div class="mega__col">
      <p class="mega__heading">${after.label}</p>
      <ul class="menu menu--plain">${after.children.map((c) => html`<li><a${attrs({ href: c.href, ...cur(ctx, c.href) })}>${c.label}</a></li>`)}</ul>
    </div>
    <a class="mega__card" href="${s.slug}">
      <span class="mega__card-media">${ctx.ui.img(ctx, 'fll-cheer', { alt: '', sizes: '280px' })}</span>
      <span class="mega__card-body"><span class="pill pill--pink">Upcoming</span><strong>${s.shortTitle}</strong><span>${s.dayLabel}, ${s.date} · Rockville, MD</span></span>
    </a>
  </div>`;
}

export function header(ctx, o = {}) {
  const groups = ctx.nav;
  return html`<header class="${cx('site-header', o.cls)}" data-header>
  <div class="container site-header__inner">
    <a class="brand" href="index.html" aria-label="STEM Space — home">${o.logoHtml || logo(ctx, o.logo)}</a>
    <nav class="nav" aria-label="Main">
      <ul class="nav__list">
        ${groups.map((g, gi) => (g.items
          ? html`<li class="${cx('nav__item has-menu', g.mega && 'has-mega', isCurrentGroup(ctx, g) && 'is-current')}">
              <button class="nav__link" type="button" aria-expanded="false" aria-controls="menu-${gi}" data-menu>${g.label}${icon('chevron-down', { size: 16, cls: 'icon nav__chev' })}</button>
              <div class="nav__menu" id="menu-${gi}">${g.mega ? megaPrograms(ctx, g) : html`<ul class="menu">${g.items.map((i) => html`<li><a${attrs({ href: i.href, ...cur(ctx, i.href) })}><strong>${i.label}</strong>${i.desc ? html`<span>${i.desc}</span>` : ''}</a></li>`)}</ul>`}</div>
            </li>`
          : html`<li class="nav__item"><a${attrs({ class: 'nav__link', href: g.href, ...cur(ctx, g.href) })}>${g.label}</a></li>`))}
      </ul>
    </nav>
    <div class="site-header__actions">
      <a class="btn btn--ghost btn--sm header-donate" href="donate.html">${icon('heart', { size: 16, cls: 'icon btn__icon' })}<span>Donate</span></a>
      <a class="btn btn--primary btn--sm" href="register.html"><span>Register</span></a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="drawer" data-drawer-toggle><span class="sr-only">Open menu</span>${icon('menu')}</button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" data-drawer hidden>
  <div class="drawer__scrim" data-drawer-close></div>
  <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Site menu">
    <div class="drawer__top">
      <a class="brand" href="index.html" aria-label="STEM Space — home">${logo(ctx, o.drawerLogo || o.logo)}</a>
      <button class="drawer__close" type="button" data-drawer-close aria-label="Close menu">${icon('close')}</button>
    </div>
    <nav aria-label="Mobile">
      <ul class="drawer__list">
        <li><a${attrs({ href: 'index.html', ...cur(ctx, 'index.html') })}>Home</a></li>
        ${groups.map((g) => (g.items
          ? html`<li><details${attrs({ open: isCurrentGroup(ctx, g) })}><summary>${g.label}${icon('chevron-down', { size: 18 })}</summary><ul>
              ${g.items.map((i) => (i.children
                ? html`<li class="drawer__sub"><span>${i.label}</span><ul>${i.children.map((c) => html`<li><a${attrs({ href: c.href, ...cur(ctx, c.href) })}>${c.label}</a></li>`)}</ul></li>`
                : html`<li><a${attrs({ href: i.href, ...cur(ctx, i.href) })}>${i.label}</a></li>`))}
            </ul></details></li>`
          : html`<li><a${attrs({ href: g.href, ...cur(ctx, g.href) })}>${g.label}</a></li>`))}
        <li><a${attrs({ href: 'donate.html', ...cur(ctx, 'donate.html') })}>Donate</a></li>
      </ul>
    </nav>
    ${o.drawerExtra || ''}
    <div class="drawer__actions">
      <a class="btn btn--primary btn--block" href="register.html"><span>Register</span>${icon('arrow-right', { cls: 'icon btn__icon' })}</a>
      <a class="drawer__contact" href="tel:${ctx.org.tel}">${icon('phone', { size: 18 })}<span>${ctx.org.phone}</span></a>
      <a class="drawer__contact" href="mailto:${ctx.org.email}">${icon('mail', { size: 18 })}<span>${ctx.org.email}</span></a>
    </div>
  </div>
</div>`;
}

export function footer(ctx, o = {}) {
  const { org, ui } = ctx;
  const h = org.home;
  return html`<footer class="${cx('site-footer', o.cls)}">
  ${o.top || ''}
  <div class="container">
    <div class="site-footer__grid">
      <div class="site-footer__brand">
        ${o.brandLogo === false ? '' : html`<a class="brand" href="index.html" aria-label="STEM Space — home">${logo(ctx, o.logo)}</a>`}
        <p class="site-footer__about">${org.about}</p>
        ${ui.socials(ctx)}
      </div>
      <nav class="site-footer__nav" aria-label="Footer">
        ${ctx.footerNav.map((col) => html`<div class="site-footer__col"><h2 class="site-footer__heading">${col.title}</h2><ul>${col.links.map(([l, href]) => html`<li><a href="${href}">${l}</a></li>`)}</ul></div>`)}
      </nav>
      <div class="site-footer__contact">
        <h2 class="site-footer__heading">Contact Us</h2>
        <p>Email Us at <a href="mailto:${org.email}">${org.email}</a></p>
        <p>Call Us at <a href="tel:${org.tel}">${org.phone}</a></p>
        <h2 class="site-footer__heading">Location</h2>
        <p>${h.name}<br>${h.street}, ${h.locality}, ${h.region} ${h.postal}</p>
        <div class="site-footer__map">${ui.mapEmbed(ctx)}</div>
        <p><a class="textlink" href="${ui.directionsUrl(ctx)}" target="_blank" rel="noopener">Get directions${icon('arrow-up-right', { size: 16 })}</a></p>
      </div>
      <div class="site-footer__news">${ui.newsletter(ctx, { id: 'footer', title: 'Subscribe Today!', text: 'Get program announcements and event updates by email.' })}</div>
    </div>
    <div class="site-footer__bottom">
      <p>© ${ctx.year} ${org.name} · Pasadena, Maryland${org.nonprofit ? html` · <span class="nowrap">${org.nonprofit.status}</span> · <span class="nowrap">EIN ${org.nonprofit.ein}</span>` : ''}</p>
      <p class="site-footer__legal"><a href="privacy.html">Privacy</a><a href="accessibility.html">Accessibility</a><a href="donate.html">Donate</a>${ui.motionToggle(ctx, 'footer')}</p>
      ${ctx.preview ? html`<p class="site-footer__preview">Redesign preview · <a href="${ctx.root}index.html">Compare all three versions</a></p>` : ''}
    </div>
  </div>
</footer>
<dialog class="lightbox" data-lightbox-dialog role="dialog" aria-label="Image viewer">
  <div class="lightbox__frame">
    <img class="lightbox__img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="">
    <p class="lightbox__caption"></p>
  </div>
  <button type="button" class="lightbox__btn lightbox__close" data-lb-close aria-label="Close">${icon('close')}</button>
  <button type="button" class="lightbox__btn lightbox__prev" data-lb-prev aria-label="Previous image">${icon('chevron-left')}</button>
  <button type="button" class="lightbox__btn lightbox__next" data-lb-next aria-label="Next image">${icon('chevron-right')}</button>
</dialog>`;
}

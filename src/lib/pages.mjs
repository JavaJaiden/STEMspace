// Default page renderers shared by all themes. Each returns the inner HTML of
// <main>. Themes can override any renderer (theme.pages[type]) and any
// primitive (theme.ui[name]); `ctx.ui` is the merged set.
import { html, raw, attrs, cx, fmt, slugify } from './html.mjs';
import { icon } from './icons.mjs';

const stagesFor = (label) => {
  const m = String(label).match(/(\d+)\D+(\d+)/);
  if (!m) return 'all';
  const [a, b] = [+m[1], +m[2]];
  const s = [];
  if (a <= 5) s.push('elem');
  if (b >= 6 && a <= 8) s.push('middle');
  if (b >= 9) s.push('high');
  return s.join(' ');
};

// ── Shared building blocks (overridable) ────────────────────────────────────
export function section(ctx, { id, cls, tone, eyebrow, title, intro, content, width, headCls }) {
  return html`<section class="${cx('section', tone && `section--${tone}`, cls)}"${attrs({ id })}>
    <div class="${cx('container', width && `container--${width}`)}">
      ${title ? html`<header class="${cx('section__head', headCls)}" data-reveal>${eyebrow ? html`<p class="eyebrow">${eyebrow}</p>` : ''}<h2 class="section__title">${title}</h2>${intro ? html`<p class="section__intro">${intro}</p>` : ''}</header>` : ''}
      ${content}
    </div>
  </section>`;
}

export function pageHero(ctx, o) {
  const { ui } = ctx;
  return html`<section class="${cx('phero', o.img && 'phero--media', o.cls)}">
    <div class="container phero__inner">
      <div class="phero__text">
        ${ui.crumbs(ctx)}
        ${o.eyebrow ? html`<p class="eyebrow">${o.eyebrow}</p>` : ''}
        <h1 class="phero__title">${o.title}</h1>
        ${o.sub ? html`<p class="phero__sub">${o.sub}</p>` : ''}
        ${o.pills ? html`<div class="phero__pills">${o.pills}</div>` : ''}
        ${o.lead ? html`<p class="phero__lead">${o.lead}</p>` : ''}
        ${o.actions ? html`<div class="phero__actions">${o.actions}</div>` : ''}
      </div>
      ${o.img ? html`<div class="phero__media">${ui.img(ctx, o.img, { eager: true, pos: o.imgPos, cls: 'phero__img' })}${o.mediaExtra || ''}</div>` : (o.aside || '')}
    </div>
  </section>`;
}

const hero = (ctx, o) => (ctx.T.pageHero || pageHero)(ctx, o);
const sec = (ctx, o) => (ctx.T.section || section)(ctx, o);
const quoteSec = (ctx, key) => (key ? sec(ctx, { cls: 'section--quote', content: ctx.ui.quote(ctx, key) }) : '');

function detailCard(ctx, { title, price, priceUnit, fine, rows, register, registerLabel = 'Register Now!', lead, note, external, extra }) {
  const { ui } = ctx;
  return html`<div class="detail-card" role="group" aria-label="${(title || 'Program details').replace(/:$/, '')}" data-reveal>
    ${title ? html`<p class="detail-card__title">${title}</p>` : ''}
    ${price ? html`<div class="detail-card__pricing"><p class="detail-card__price"><strong>${price}</strong><span>${priceUnit}</span></p>${fine ? html`<p class="detail-card__fine">${fine}</p>` : ''}</div>` : ''}
    ${rows ? ui.specList(ctx, rows) : ''}
    ${extra || ''}
    ${lead ? html`<p class="detail-card__lead">${lead}</p>` : ''}
    ${register ? ui.btn(ctx, { label: registerLabel, href: register, size: 'lg', cls: 'btn--block', external }) : ''}
    ${note ? html`<p class="detail-card__note">${note}</p>` : ''}
  </div>`;
}

function questions(ctx) {
  return html`<p class="questions">${icon('mail', { size: 18 })}<span><strong>Questions?</strong> Contact us at <a href="mailto:${ctx.org.email}">${ctx.org.email}</a></span></p>`;
}

function ctaBand(ctx, { title, text, actions, tone = 'brand', eyebrow }) {
  return html`<section class="${cx('cta-band', `cta-band--${tone}`)}"><div class="container cta-band__inner" data-reveal>
    <div>${eyebrow ? html`<p class="eyebrow">${eyebrow}</p>` : ''}<h2 class="cta-band__title">${title}</h2>${text ? html`<p class="cta-band__text">${text}</p>` : ''}</div>
    <div class="cta-band__actions">${actions}</div>
  </div></section>`;
}

// ── Page renderers ──────────────────────────────────────────────────────────
export const renderers = {
  mission(ctx, p) {
    const { ui, org } = ctx;
    return html`
      ${hero(ctx, { eyebrow: 'About STEM Space', title: p.title, lead: p.lead || org.about, cls: 'phero--mission' })}
      ${sec(ctx, {
        cls: 'mission', content: html`<div class="split split--mission">
          <div class="mission__statement" data-reveal><p class="statement">${fmt(p.body)}</p></div>
          <div class="mission__media" data-reveal>${ui.carousel(ctx, p.slideshow.map((id) => ({ img: id, caption: ctx.alt[id] })), { label: 'STEM Space photo slideshow', eager: true })}</div>
        </div>`,
      })}
      ${sec(ctx, {
        tone: 'tint', eyebrow: 'Why Choose STEM Space?', title: 'Learning by doing, together', // new copy (title)
        content: html`${ui.whyList(ctx, org.why)}
          <p class="why__foot" data-reveal>${org.instructors}</p>`,
      })}
      ${quoteSec(ctx, p.quote)}
      ${ctaBand(ctx, { title: 'Meet the people behind STEM Space', actions: html`${ui.btn(ctx, { label: 'Our Staff and Leadership', href: 'our-staff-and-leadership.html' })}${ui.btn(ctx, { label: 'Explore programs', href: 'programs.html', variant: 'ghost' })}` })}`;
  },

  staff(ctx, p) {
    const { ui, org } = ctx;
    return html`
      ${hero(ctx, { eyebrow: 'About STEM Space', title: p.title, lead: org.instructors, cls: 'phero--staff' })}
      ${p.groups.map((g, gi) => sec(ctx, {
        tone: gi % 2 ? 'tint' : undefined, eyebrow: g.title === 'Founders' ? 'Leadership' : 'Instructors & coordinators', title: g.title,
        content: html`<div class="people people--${slugify(g.title)}">${g.people.map((person) => ui.personCard(ctx, person))}</div>`,
      }))}
      ${quoteSec(ctx, p.quote)}
      ${ctaBand(ctx, { title: 'Want to join the team?', text: 'Share your STEM skills with the next generation of innovators.', actions: html`${ui.btn(ctx, { label: 'Volunteer with STEM Space', href: 'volunteer.html' })}${ui.btn(ctx, { label: 'Contact Us', href: 'contact.html', variant: 'ghost' })}` })}`;
  },

  programs(ctx, p) {
    const { ui } = ctx;
    return html`
      ${hero(ctx, { eyebrow: 'Programs', title: 'Find the right program', lead: p.lead, cls: 'phero--programs' })}
      ${sec(ctx, { cls: 'section--finder', content: html`<h2 class="sr-only">All programs</h2>${ui.finder(ctx)}` })}
      ${ctaBand(ctx, { title: 'Not sure where to start?', text: 'Tell us about your child and we’ll point you to the best fit.', actions: html`${ui.btn(ctx, { label: 'Contact Us', href: 'contact.html' })}${ui.btn(ctx, { label: 'Read the FAQ', href: 'faq.html', variant: 'ghost' })}` })}`;
  },

  math(ctx, p) {
    const { ui } = ctx;
    return html`
      ${hero(ctx, {
        eyebrow: 'Year-round · 100% virtual', title: p.title, lead: p.lead, cls: 'phero--math',
        pills: html`${ui.pill('Grades 2–12')}${ui.pill('SAT/ACT prep', 'blue')}${ui.pill('One-on-one', 'blue')}`,
        actions: html`${ui.btn(ctx, { label: p.book.label, href: p.book.href, size: 'lg', ico: 'calendar' })}${ui.btn(ctx, { label: 'See pricing', href: '#math-details', variant: 'ghost', ico: 'arrow-right' })}`,
        aside: html`<div class="phero__aside">${ui.flyer(ctx, p.flyer, { eager: true, sizes: '(min-width: 960px) 320px, 240px' })}</div>`,
      })}
      ${sec(ctx, {
        id: 'math-details', content: html`<div class="split split--detail">
          <div class="prose">
            <h2 class="h3">Key Details:</h2>
            ${ui.checkList(ctx, p.keyDetails)}
            <ul class="features">${p.features.map((f, i) => html`<li class="feature" data-reveal><span class="feature__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><div><h3>${f.title}</h3><p>${f.text}</p></div></li>`)}</ul>
            <p class="lede">${p.flyerNote}</p>
          </div>
          ${detailCard(ctx, { title: 'Session details', price: p.price, priceUnit: p.priceUnit, rows: [['Grades', '2–12 · All Levels'], ['Format', 'Live, one-on-one video sessions'], ['Scheduling', 'Flexible']], register: p.book.href, registerLabel: p.book.label, external: true, note: p.book.note })}
        </div>`,
      })}
      ${quoteSec(ctx, p.quote)}`;
  },

  class(ctx, p) {
    const { ui } = ctx;
    const program = ctx.programs.find((x) => x.href === `${p.slug}.html`);
    return html`
      ${hero(ctx, { eyebrow: 'After-School Programs', title: p.title, sub: p.audience, lead: p.subtitle, img: p.img, cls: 'phero--class',
        pills: html`${ui.pill(program.audience)}${ui.pill(program.when, 'blue')}`,
        actions: html`${ui.btn(ctx, { label: 'Register Now!', href: p.register, size: 'lg' })}` })}
      ${sec(ctx, {
        content: html`<div class="split split--detail">
          <div class="prose">
            ${p.body.map((t, i) => html`<p class="${i === 0 ? 'lede' : ''}">${t}</p>`)}
            ${p.flyerExtras ? ui.checkList(ctx, p.flyerExtras, { cls: 'checks--extras' }) : ''}
            ${p.requirements ? html`<div class="callout" data-reveal><h2 class="h4">${icon('monitor', { size: 20 })} ${p.requirementsTitle}</h2>${ui.checkList(ctx, p.requirements)}<p class="callout__note">${p.requirementsNote}</p></div>` : ''}
          </div>
          ${detailCard(ctx, { title: 'Key Details:', price: p.price, priceUnit: 'per student', fine: 'Full Season Tuition', rows: p.keyDetails.filter(([k]) => k !== 'Full Season Tuition'), register: p.register, note: html`Questions? <a href="mailto:${ctx.org.email}">${ctx.org.email}</a>` })}
        </div>
        <div class="flyer-row">${ui.flyer(ctx, p.flyer, { caption: 'Class flyer' })}</div>`,
      })}
      ${quoteSec(ctx, p.quote)}`;
  },

  fll(ctx, p) {
    const { ui } = ctx;
    return html`
      ${hero(ctx, { eyebrow: p.eyebrow, title: p.title, sub: p.at, lead: p.lead, img: p.imgLarge || p.img, cls: 'phero--fll',
        pills: html`${ui.pill(p.audience.replace('Students ', '').replace('in ', ''))}${ui.pill('FIRST LEGO League', 'blue')}`,
        actions: html`${ui.btn(ctx, { label: 'Register Here', href: p.register, size: 'lg' })}` })}
      ${sec(ctx, {
        content: html`<div class="split split--detail">
          <div class="prose">
            <p class="lede">${p.body}</p>
            ${p.flyerBlurb ? html`<p>${p.flyerBlurb}</p>` : ''}
            ${p.imgLarge ? ui.figure(ctx, p.img, { cls: 'fig--inline', caption: ctx.alt[p.img], natural: true }) : ''}
            ${p.benefits ? html`<h2 class="h4">${p.benefitsTitle}</h2>${ui.checkList(ctx, p.benefits)}` : ''}
          </div>
          ${detailCard(ctx, { title: 'Team details', price: p.price, priceUnit: 'per student', fine: 'Full Season Tuition', rows: [['Who', p.audience], ['Meetings', p.schedule], ['Where', 'Jenkins Memorial Church\n133 Riviera Dr, Pasadena, MD 21122'], ...(p.facts || [])], register: p.register, registerLabel: 'Register Here', note: html`Questions? <a href="mailto:${ctx.org.email}">${ctx.org.email}</a>` })}
        </div>`,
      })}
      ${p.highlight ? sec(ctx, { tone: 'tint', eyebrow: '2025–2026 Season · UNEARTHED', title: 'Robot Performance Award', content: ui.figure(ctx, p.highlight.img, { cls: 'fig--wide', caption: p.highlight.caption, lightbox: 'fll', natural: true }) }) : ''}
      ${sec(ctx, { cls: 'section--flyer', content: html`<div class="flyer-row">${ui.flyer(ctx, p.flyer, { caption: 'Team flyer' })}</div>` })}
      ${quoteSec(ctx, p.quote)}`;
  },

  summer(ctx, p) {
    const { ui } = ctx;
    const all = p.months.flatMap((m) => m.weeks.flatMap((w) => w.camps));
    return html`
      ${hero(ctx, { eyebrow: 'Summer Programs · 2026', title: p.title, lead: p.lead, cls: 'phero--summer',
        pills: html`${ui.pill('$325/week')}${ui.pill('8:30am–4:00pm', 'blue')}${ui.pill('All materials provided', 'blue')}`,
        actions: html`${ui.btn(ctx, { label: 'Register for summer', href: 'summerregistration.html', size: 'lg' })}${ui.btn(ctx, { label: 'View the 2026 flyer', href: '#summer-flyer', variant: 'ghost' })}` })}
      ${sec(ctx, {
        cls: 'section--schedule', content: html`<div class="schedule" data-finder>
          <div class="finder__bar finder__bar--compact"><div class="finder__group" role="group" aria-label="Filter camps by grade"><span class="finder__label">Show camps for</span>
            <div class="chips" data-filter="stage">${[['all', 'All grades'], ['elem', 'Grades 1–5'], ['middle', 'Grades 6–8'], ['high', 'Grade 9']].map(([k, l], i) => html`<button type="button" class="chip${i === 0 ? ' is-active' : ''}" data-value="${k}" aria-pressed="${i === 0}">${l}</button>`)}</div>
          </div><p class="finder__count" aria-live="polite"><strong data-count>${all.length}</strong> <span data-count-label>camps</span></p></div>
          ${p.months.map((m) => html`<div class="month" data-month>
            <h2 class="month__title" data-reveal>${m.month}</h2>
            ${m.weeks.map((w) => html`<div class="week" data-week data-reveal>
              <header class="week__head">
                <p class="week__venue"><strong>${w.venue}</strong></p>
                <p class="week__dates">${icon('calendar', { size: 18 })}<span>${w.dates}</span></p>
                <p class="week__addr">${icon('pin', { size: 18 })}<span>${w.address}</span></p>
              </header>
              <ul class="camps" data-finder-list>${w.camps.map((c) => html`<li class="camp" data-type="summer" data-stages="${stagesFor(c.grades)}">
                <div class="camp__media">${ui.img(ctx, c.img, { alt: '' })}</div>
                <div class="camp__body">
                  <p class="camp__label"><span>${c.label}</span><em>${c.grades}</em></p>
                  <h3 class="camp__title">${c.title}</h3>
                  <p class="camp__for">${c.for}</p>
                  <p class="camp__text">${c.text}</p>
                  ${ui.btn(ctx, { label: c.cta || html`Read More<span class="sr-only"> about ${c.title}</span>`, href: c.href, variant: 'ghost', size: 'sm', external: c.external })}
                </div>
              </li>`)}</ul>
            </div>`)}
          </div>`)}
          <div class="finder__empty" data-finder-empty hidden><p>No camps for that grade band this summer.</p><button type="button" class="btn btn--ghost" data-finder-reset><span>Show all camps</span></button></div>
        </div>`,
      })}
      ${sec(ctx, { id: 'summer-flyer', tone: 'tint', title: p.flyerTitle, content: html`<div class="flyer-row flyer-row--pair">${p.flyers.map((f, i) => ui.flyer(ctx, f, { group: 'summer', caption: i ? 'Back' : 'Front' }))}</div>` })}
      ${quoteSec(ctx, p.quote)}`;
  },

  camp(ctx, p) {
    const { ui } = ctx;
    // the hero gets the catalog's one-line summary, so the overview isn't said twice
    const blurb = ctx.programs.find((x) => x.href === `${p.slug}.html`)?.blurb;
    return html`
      ${hero(ctx, { eyebrow: 'Summer Programs', title: p.title, sub: p.grades, lead: blurb || p.overview.split(/(?<=[!.])\s/)[0], img: p.img, cls: 'phero--camp',
        pills: html`${ui.pill(p.details.find((d) => d[0] === 'Price')[1])}${ui.pill(p.details.find((d) => d[0] === 'Time')[1], 'blue')}`,
        actions: html`${ui.btn(ctx, { label: 'Register Now!', href: p.register, size: 'lg' })}${ui.btn(ctx, { label: 'All summer programs', href: 'summer-programs.html', variant: 'ghost', ico: 'arrow-right' })}` })}
      ${sec(ctx, {
        content: html`<div class="split split--detail">
          <div class="prose">
            <h2 class="h3">Overview</h2>
            <p class="lede">${p.overview}</p>
            <h2 class="h3">What Students Will Learn</h2>
            ${ui.checkList(ctx, p.learn)}
            <h2 class="h3">What to Expect</h2>
            <p>${p.expect}</p>
            ${p.sessions ? html`<h2 class="h3">When &amp; where (Summer 2026)</h2><ul class="sessions">${p.sessions.map((s) => html`<li class="session" data-reveal>${icon('calendar')}<div><strong>${s.dates}</strong><span>${s.venue} · ${s.address}</span></div></li>`)}</ul>` : ''}
            ${questions(ctx)}
          </div>
          ${detailCard(ctx, { title: 'Details', rows: p.details, register: p.register, note: html`Questions? <a href="mailto:${ctx.org.email}">${ctx.org.email}</a>` })}
        </div>`,
      })}
      ${ctaBand(ctx, { title: 'Ready to build?', text: 'Spots in our small-group camps fill quickly.', actions: html`${ui.btn(ctx, { label: 'Register Now!', href: p.register })}${ui.btn(ctx, { label: 'See every summer program', href: 'summer-programs.html', variant: 'ghost' })}` })}`;
  },

  space(ctx, p) {
    const { ui } = ctx;
    return html`
      ${hero(ctx, { eyebrow: 'Space Team · ' + p.audience, title: p.title, lead: p.overview[0], img: p.img, imgPos: '50% 30%', cls: 'phero--space',
        pills: html`${ui.pill('Fall 2026 launch')}${ui.pill('Maryland Space Grant partnership', 'blue')}`,
        actions: html`${ui.btn(ctx, { label: p.registerLabel, href: p.register, size: 'lg' })}` })}
      ${sec(ctx, {
        content: html`<div class="split split--detail">
          <div class="prose">
            <h2 class="h3">${p.overviewTitle}</h2>
            ${p.overview.slice(1).map((t, i) => html`<p class="${i === 0 ? 'lede' : ''}">${t}</p>`)}
            ${ui.gallery(ctx, p.gallery, { cls: 'gallery--trio', group: 'space' })}
          </div>
          ${detailCard(ctx, { title: p.detailsTitle, rows: p.details, register: p.register, registerLabel: p.registerLabel, external: true, lead: p.cta, note: html`Questions? <a href="mailto:${ctx.org.email}">${ctx.org.email}</a>` })}
        </div>`,
      })}
      ${sec(ctx, { tone: 'tint', cls: 'section--flyer', content: html`<div class="flyer-row">${ui.flyer(ctx, p.flyer, { caption: 'Space Research Team flyer · Students Grades 9-12' })}</div>` })}
      ${ctaBand(ctx, { title: 'Ready for launch?', text: 'Spots on the Space Team are limited.', actions: html`${ui.btn(ctx, { label: p.registerLabel, href: p.register })}${ui.btn(ctx, { label: 'Ask a question', href: 'contact.html', variant: 'ghost' })}` })}`;
  },

  events(ctx, p) {
    const { ui, scrimmage: s } = ctx;
    return html`
      ${hero(ctx, { eyebrow: 'Events', title: p.title, lead: 'Scrimmages, workshops and community STEM days from STEM Space.', cls: 'phero--events' })}
      ${sec(ctx, {
        content: html`<article class="event-feature" data-reveal>
          <div class="event-feature__media">${ui.flyer(ctx, 'flyer-rockville', { group: 'event' })}</div>
          <div class="event-feature__body">
            <p class="eyebrow">${s.edition} · ${s.audience}</p>
            <h2 class="event-feature__title">${p.featured}</h2>
            <p class="lede">${s.tagline}</p>
            ${ui.eventMeta(ctx, s)}
            ${ui.countdown(ctx, s.start)}
            <div class="btn-row">${ui.btn(ctx, { label: 'Register your team', href: s.register })}${ui.btn(ctx, { label: html`Read More<span class="sr-only"> about the ${s.title}</span>`, href: s.slug, variant: 'ghost' })}${ui.btn(ctx, { label: 'Add to calendar', href: `${ctx.root}assets/files/rockville-robotics-scrimmage-2026.ics`, variant: 'text', ico: 'calendar' })}</div>
          </div>
        </article>
        <div class="empty-state" data-reveal><p>${p.empty}</p>${ui.btn(ctx, { label: 'Join the email list', href: '#nl-footer', variant: 'ghost', ico: 'mail' })}</div>`,
      })}
      ${sec(ctx, { tone: 'tint', eyebrow: 'Archive', title: 'Past programs & events', content: html`<ul class="past">${p.past.map((e) => html`<li class="past__item" data-reveal><a href="${e.href}">
        <span class="past__media">${ui.img(ctx, e.img, { alt: '', sizes: '96px' })}</span>
        <span class="past__body"><span class="pill pill--muted">Past</span><strong>${e.title}</strong><span>${e.when}</span><span>${e.where}</span></span>
        ${icon('arrow-right')}</a></li>`)}</ul>` })}
      ${quoteSec(ctx, p.quote)}`;
  },

  event(ctx, p) {
    const { ui, scrimmage: s } = ctx;
    return html`
      ${hero(ctx, { eyebrow: `${s.edition} · ${s.presentedBy}`, title: p.title, sub: s.tagline, lead: s.audience, cls: 'phero--event',
        aside: html`<div class="phero__aside">${ui.flyer(ctx, p.flyer, { group: 'event', eager: true, sizes: '(min-width: 960px) 320px, 240px' })}</div>`,
        actions: html`${ui.btn(ctx, { label: 'Register Here', href: p.register, size: 'lg' })}${ui.btn(ctx, { label: 'Add to calendar', href: `${ctx.root}assets/files/rockville-robotics-scrimmage-2026.ics`, variant: 'ghost', ico: 'calendar' })}<button type="button" class="btn btn--text" data-share hidden><span>Share</span></button><span class="sr-only" aria-live="polite" data-share-status></span>` })}
      ${sec(ctx, {
        cls: 'section--eventbar', content: html`<div class="eventbar" data-reveal>${ui.eventMeta(ctx, s, { cls: 'event-meta--bar' })}${ui.countdown(ctx, s.start)}</div>
          <p class="backlink backlink--event"><a class="textlink" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}" target="_blank" rel="noopener">Map: ${s.address}${icon('arrow-up-right', { size: 16 })}</a><a class="textlink" href="stem-events.html">${icon('arrow-left', { size: 18 })} All STEM Events</a></p>`,
      })}
      ${sec(ctx, {
        eyebrow: 'Open to all Maryland FLL teams', title: 'What your team gets',
        content: html`<ul class="gets">${s.gets.map((g) => html`<li class="get get--${g.icon}" data-reveal><span class="get__icon">${ctx.glyph[g.icon === 'circle' ? 'dot' : g.icon === 'triangle' ? 'tri' : 'star']()}</span><h3>${g.title}</h3><p>${g.text}</p></li>`)}</ul>`,
      })}
      ${sec(ctx, {
        tone: 'brand', cls: 'section--price', content: html`<div class="pricebox" data-reveal>
          <div><p class="pricebox__price"><strong>${s.price}</strong> ${s.priceUnit}</p>${ui.pill(s.scarcity)}</div>
          <div class="pricebox__reserve"><p>${s.reserve}</p>${ui.btn(ctx, { label: ctx.org.email, href: `mailto:${ctx.org.email}`, variant: 'ghost', ico: 'mail', cls: 'pricebox__email' })}</div>
          <div class="btn-row">${ui.btn(ctx, { label: 'Register Here', href: p.register, size: 'lg' })}</div>
        </div>`,
      })}
    `;
  },

  fllsupport(ctx, p) {
    const { ui } = ctx;
    return html`
      ${hero(ctx, { eyebrow: 'Resources · For coaches & teams', title: p.title, sub: p.presented, lead: 'Office hours, workshops and a growing library of resources from experienced FIRST mentors.', cls: 'phero--support',
        aside: html`<div class="phero__aside">${ui.gallery(ctx, p.gallery, { cls: 'gallery--stack', group: 'support', eager: true })}</div>` })}
      ${sec(ctx, {
        content: html`<div class="split split--support">
          <article class="hours-card" data-reveal>
            <p class="hours-card__kicker">Office hours</p>
            <h2 class="h3">${p.officeHours.title}</h2>
            <p>${p.officeHours.text}</p>
            <span class="btn btn--disabled" aria-disabled="true">${p.officeHours.status}</span>
          </article>
          <article class="assist-card" data-reveal>
            <p class="hours-card__kicker">Coaches’ help desk</p>
            <h2 class="h3">${p.assist.title}</h2>
            <p>Email <a href="mailto:${p.assist.email}">${p.assist.email}</a></p>
            ${ui.btn(ctx, { label: p.assist.button, href: `mailto:${p.assist.email.toLowerCase()}`, ico: 'mail' })}
          </article>
        </div>`,
      })}
      ${sec(ctx, { tone: 'tint', eyebrow: 'Free library', title: p.resourcesTitle, content: ui.resources(ctx, p.resources) })}
      ${sec(ctx, { title: p.coachesTitle, eyebrow: 'Mentors', content: html`<div class="people people--coaches">${p.coaches.map((c) => ui.personCard(ctx, { ...c, bio: [c.bio] }, { suffix: 'coach' }))}</div>` })}
      ${ctaBand(ctx, { eyebrow: `${ctx.scrimmage.dayLabel}, ${ctx.scrimmage.date}`, title: 'Bring your team to the Rockville Robotics Scrimmage', text: `Match play, practice judging and workshops · ${ctx.scrimmage.price} ${ctx.scrimmage.priceUnit}`, actions: html`${ui.btn(ctx, { label: 'Register your team', href: ctx.scrimmage.register })}${ui.btn(ctx, { label: 'Event details', href: ctx.scrimmage.slug, variant: 'ghost' })}` })}`;
  },

  faq(ctx, p) {
    const { ui } = ctx;
    return html`
      ${hero(ctx, { eyebrow: 'FAQ', title: 'Frequently asked questions', lead: 'Everything families ask us about programs, pricing, schedules and registration.', cls: 'phero--faq' })}
      ${sec(ctx, { width: 'narrow', content: ui.faq(ctx, p.items) })}
      ${sec(ctx, { tone: 'tint', width: 'narrow', content: html`<details class="archive" data-reveal>
        <summary>${icon('book', { size: 20 })}<span>${p.archive.title}</span>${icon('chevron-down', { cls: 'icon archive__chev' })}</summary>
        <div class="archive__body">
          ${p.archive.qa.map(([q, lines]) => html`<h3 class="h5">${q}</h3>${lines.length > 1 ? ui.checkList(ctx, lines) : html`<p>${lines[0]}</p>`}`)}
          <h3 class="h5">${p.archive.flyerTitle}</h3>
          <div class="flyer-row flyer-row--pair">${p.archive.flyers.map((f) => ui.flyer(ctx, f, { group: 'camp2025' }))}</div>
        </div>
      </details>` })}
      ${quoteSec(ctx, p.quote)}
      ${ctaBand(ctx, { title: 'Still have a question?', actions: html`${ui.btn(ctx, { label: 'Contact Us', href: 'contact.html' })}${ui.btn(ctx, { label: `Call ${ctx.org.phone}`, href: `tel:${ctx.org.tel}`, variant: 'ghost', ico: 'phone' })}` })}`;
  },

  volunteer(ctx, p) {
    const { ui } = ctx;
    return html`
      ${hero(ctx, { eyebrow: 'Get involved', title: p.title, lead: p.lead, img: p.img, cls: 'phero--volunteer',
        actions: ui.btn(ctx, { label: p.button.label, href: p.button.href, size: 'lg' }) })}
      ${sec(ctx, { tone: 'tint', eyebrow: 'Ways to help', title: 'Where volunteers make a difference', // new copy
        content: html`<ul class="ways ways--volunteer">${[
          ['FIRST LEGO League', 'Mentor a team', 'Coaches and technical mentors help teams build, code and get ready for competition.', 'first-lego-league-competition-team.html', 'FLL teams'],
          ['Events', 'Help at the scrimmage', 'Judges, referees and workshop leaders make the Rockville Robotics Scrimmage run.', 'fll-scrimmage-and-workshop.html', 'The scrimmage'],
          ['Camps & classes', 'Work with small groups', 'Assist our instructors as students design, build and test their projects.', 'summer-programs.html', 'Summer programs'],
          ['Experts', 'Share your expertise', 'Speak at an event, or sit on the panel that reviews the Space Team’s payload design.', 'space-team.html', 'Space Team'],
        ].map(([k, t, d, href, cta]) => html`<li class="way" data-reveal><a href="${href}"><span class="way__k">${k}</span><strong class="way__t">${t}</strong><span class="way__p">${d}</span><span class="way__go">${cta}${icon('arrow-right', { size: 18 })}</span></a></li>`)}</ul>` })}
      ${ctaBand(ctx, { title: 'Ready to volunteer?', text: 'Tell us a little about yourself and we’ll be in touch.', actions: html`${ui.btn(ctx, { label: p.button.label, href: p.button.href })}${ui.btn(ctx, { label: 'Contact Us', href: 'contact.html', variant: 'ghost' })}` })}`;
  },

  donate(ctx, p) {
    const { ui, org } = ctx;
    const give = p.ways[0];
    const np = org.nonprofit;
    const facts = [
      { value: String(ctx.programs.length), label: 'Programs, from age 4 through 12th grade' },
      { value: '6', label: 'Program sites across central Maryland' },
      { value: 'Fall 2026', label: 'High school research-balloon mission' },
      { value: '3rd', label: 'Annual Rockville Robotics Scrimmage for Maryland teams' },
    ];
    return html`
      ${hero(ctx, { eyebrow: 'Support STEM Space', title: p.title, lead: p.lead, img: p.img, cls: 'phero--donate',
        pills: np ? html`${ui.pill(np.status, 'blue', 'pill--keepcase')}${ui.pill('Tax-deductible', 'blue')}` : '',
        actions: html`${ui.btn(ctx, { label: give.cta === 'Donate now' ? 'Donate now' : 'Email us to give', href: give.href, size: 'lg', ico: 'heart' })}${ui.btn(ctx, { label: 'Other ways to give', href: '#ways', variant: 'ghost', ico: 'arrow-down' })}` })}
      ${sec(ctx, { eyebrow: 'Your impact', title: 'What your support makes possible', intro: org.missionShort, content: html`${ui.stats(ctx, facts, { cls: 'stats--donate' })}${ui.whyList(ctx, org.why, { cls: 'why--donate' })}` })}
      ${sec(ctx, { id: 'ways', tone: 'tint', eyebrow: 'Ways to give', title: 'Every kind of help counts', content: html`<ul class="ways">${p.ways.map((w) => html`<li class="way" data-reveal><a href="${w.href}"${attrs(/^https?:/.test(w.href) ? { target: '_blank', rel: 'noopener' } : {})}>
          <span class="way__k">${w.kicker}</span><strong class="way__t">${w.title}</strong><span class="way__p">${w.text}</span><span class="way__go">${w.cta}${icon(/^(https?:|mailto:)/.test(w.href) ? 'arrow-up-right' : 'arrow-right', { size: 18 })}</span>
        </a></li>`)}</ul>
        ${np ? html`<p class="trust-note" data-reveal>${icon('shield', { size: 20 })}<span>STEM Space is a ${np.status} organization (EIN ${np.ein}). Contributions are tax-deductible to the extent allowed by law.</span></p>` : ''}` })}
      ${ctaBand(ctx, { title: 'Questions about giving?', text: `Email ${org.email} or call ${org.phone}.`, actions: html`${ui.btn(ctx, { label: 'Contact Us', href: 'contact.html' })}${ui.btn(ctx, { label: 'Volunteer instead', href: 'volunteer.html', variant: 'ghost' })}` })}`;
  },

  gallery(ctx, p) {
    const { ui } = ctx;
    const count = p.groups.reduce((n, g) => n + g.ids.length, 0);
    return html`
      ${hero(ctx, { eyebrow: `About STEM Space · ${count} photos`, title: p.title, lead: p.lead, cls: 'phero--gallery',
        actions: html`<nav class="jump" aria-label="Gallery sections">${p.groups.map((g) => html`<a class="jump__link" href="#${slugify(g.title)}">${g.title}<span>${g.ids.length}</span></a>`)}</nav>` })}
      ${p.groups.map((g, gi) => sec(ctx, { id: slugify(g.title), tone: gi % 2 ? 'tint' : undefined, eyebrow: `${g.ids.length} photos`, title: g.title, intro: g.text || undefined,
        content: html`<ul class="masonry">${g.ids.map((id) => html`<li class="${cx('masonry__item', ctx.images[id].w / ctx.images[id].h < 0.85 && 'masonry__item--tall', ctx.images[id].w / ctx.images[id].h > 1.7 && 'masonry__item--wide')}" style="--ar:${(ctx.images[id].w / ctx.images[id].h).toFixed(3)}" data-reveal><a href="${ui.imgUrl(ctx, id)}" data-lightbox="${slugify(g.title)}" data-caption="${ctx.alt[id]}">${ui.img(ctx, id, { cls: 'masonry__img', sizes: '(min-width: 900px) 34vw, 60vw' })}<span class="masonry__cap">${ctx.alt[id]}</span></a></li>`)}</ul>` }))}
      ${ctaBand(ctx, { title: 'See yourself in these photos?', text: 'Find the program that fits your child.', actions: html`${ui.btn(ctx, { label: 'Explore programs', href: 'programs.html' })}${ui.btn(ctx, { label: 'Follow on Instagram', href: ctx.org.instagram.url, variant: 'ghost', ico: 'instagram' })}` })}`;
  },

  policy(ctx, p) {
    return html`
      ${hero(ctx, { eyebrow: `Last updated ${p.updated}`, title: p.title, lead: p.lead, cls: 'phero--policy' })}
      ${sec(ctx, { content: html`<div class="policy-layout"><nav class="policy__toc" aria-label="On this page"><p class="policy__toc-h">On this page</p><ol>${p.blocks.map((b) => html`<li><a href="#${slugify(b.h)}">${b.h}</a></li>`)}</ol></nav><div class="policy prose">${p.blocks.map((b) => html`<section class="policy__block" id="${slugify(b.h)}" data-reveal><h2 class="h3">${b.h}</h2>${(b.p || []).map((t) => html`<p>${t}</p>`)}${b.list ? ctx.ui.checkList(ctx, b.list) : ''}</section>`)}
        <p class="policy__contact">${icon('mail', { size: 18 })}<span>Questions? <a href="mailto:${ctx.org.email}">${ctx.org.email}</a> · <a href="tel:${ctx.org.tel}">${ctx.org.phone}</a></span></p></div></div>` })}`;
  },

  notfound(ctx, p) {
    const { ui } = ctx;
    const links = [['Home', 'index.html'], ['All programs', 'programs.html'], ['Summer camps', 'summer-programs.html'], ['Register', 'register.html'], ['Contact', 'contact.html']];
    return html`
      ${hero(ctx, { eyebrow: ctx.T.notFoundEyebrow || 'Error 404', title: ctx.T.notFoundTitle || p.title, lead: 'The page may have moved, or the link might be out of date. These will get you back on course:', cls: 'phero--404',
        actions: html`${ui.btn(ctx, { label: 'Back to home', href: 'index.html' })}${ui.btn(ctx, { label: 'Find a program', href: 'programs.html', variant: 'ghost' })}` })}
      ${sec(ctx, { width: 'narrow', content: html`<ul class="lost">${links.map(([l, h]) => html`<li><a href="${h}">${l}${icon('arrow-right', { size: 18 })}</a></li>`)}</ul>` })}`;
  },

  contract(ctx, p) {
    const { ui } = ctx;
    return html`
      ${hero(ctx, { eyebrow: 'For schools & organizations', title: p.title, lead: p.lead, img: p.img, cls: 'phero--contract',
        actions: html`${ui.btn(ctx, { label: 'Email us', href: `mailto:${ctx.org.email}?subject=Contracted%20STEM%20Education%20Programs`, size: 'lg', ico: 'mail' })}${ui.btn(ctx, { label: 'Contact form', href: 'contact.html', variant: 'ghost' })}` })}
      ${sec(ctx, { tone: 'tint', eyebrow: 'What we bring', title: 'Small groups, real projects', content: ui.whyList(ctx, ctx.org.why) })}
      ${sec(ctx, {
        eyebrow: 'Programs we run today', title: 'Pick a focus for your group', // new copy
        intro: 'Any of these can be the starting point for a program at your school or organization.',
        content: html`<ul class="reg-grid reg-grid--focus">${[
          ['robotics-camp.html', 'lunar-arena', 'Robotics', 'LEGO-style robots, sensors and code, from first builds to FIRST LEGO League missions.'],
          ['engineering-camp.html', 'robot-wide', 'Engineering', 'Design, build, test: catapults, bridges, rockets and team design challenges.'],
          ['3d-printing-camp.html', 'printed-robot', '3D design & printing', 'From a sketch to a printed part, with professional CAD along the way.'],
          ['game-development-class.html', 'game-dev-art', 'Game development', 'Learn to code, then learn to build with Godot 4.'],
          ['space-team.html', 'mission-payload-red', 'Space research', 'Payload design, electronics and real high-altitude balloon flights.'],
          ['math-tutoring.html', null, 'Math', 'One-on-one tutoring and SAT/ACT math prep.'],
        ].map(([href, img, t, d]) => html`<li class="reg" data-reveal><a href="${href}"><span class="reg__media">${img ? ui.img(ctx, img, { alt: '' }) : ui.graphic('math')}</span><strong class="reg__title">${t}</strong><span class="reg__text">${d}</span><span class="reg__go">See the program${icon('arrow-right', { size: 18 })}</span></a></li>`)}</ul>`,
      })}
      ${ctaBand(ctx, { title: 'Let’s plan a program together', text: `Email ${ctx.org.email} or call ${ctx.org.phone}.`, actions: html`${ui.btn(ctx, { label: 'Email us', href: `mailto:${ctx.org.email}?subject=Contracted%20STEM%20Education%20Programs`, ico: 'mail' })}${ui.btn(ctx, { label: 'Contact form', href: 'contact.html', variant: 'ghost' })}` })}`;
  },

  contact(ctx, p) {
    const { ui } = ctx;
    return html`
      ${hero(ctx, { eyebrow: 'We’d love to hear from you', title: p.title, lead: 'Questions about a program, registration, partnerships or volunteering? Send us a note.', cls: 'phero--contact' })}
      ${sec(ctx, {
        content: html`<div class="split split--contact">
          <div class="contact-form-wrap" data-reveal>${ui.contactForm(ctx)}</div>
          <div class="contact-side">
            ${ui.contactList(ctx)}
            <a class="ig-card" href="${ctx.org.instagram.url}" target="_blank" rel="noopener" data-reveal>
              <span class="ig-card__grid">${['fll-award-crowd', 'cardboard-rocket', 'mission-payload-red', 'wedo-tablet'].map((id) => ui.img(ctx, id, { alt: '', sizes: '120px' }))}</span>
              <span class="ig-card__text">${icon('instagram')}<span><strong>Follow along on Instagram</strong><span>${ctx.org.instagram.handle}</span></span></span>
            </a>
          </div>
        </div>`,
      })}
      ${sec(ctx, { tone: 'tint', eyebrow: 'Location', title: ctx.org.home.name, intro: `${ctx.org.home.street}, ${ctx.org.home.locality}, ${ctx.org.home.region} ${ctx.org.home.postal}`, content: html`${ui.mapEmbed(ctx, { w: 860, h: 300, cls: 'ob-homemap--wide' })}<p class="backlink"><a class="textlink" href="${ui.directionsUrl(ctx)}" target="_blank" rel="noopener">Get directions${icon('arrow-up-right', { size: 16 })}</a></p>` })}`;
  },

  register(ctx, p) {
    const { ui } = ctx;
    return html`
      ${hero(ctx, { eyebrow: 'Registration', title: p.title, lead: p.lead, cls: 'phero--register' })}
      ${sec(ctx, { content: html`<ul class="reg-grid">${ctx.registerOptions.map((r) => html`<li class="reg" data-reveal><a href="${r.href}"${attrs(r.external ? { target: '_blank', rel: 'noopener' } : {})}>
        <span class="reg__media">${r.graphic ? ui.graphic(r.graphic) : ui.img(ctx, r.img, { alt: '', pos: r.imgPos })}</span>
        <span class="reg__meta">${r.meta}</span>
        <strong class="reg__title">${r.title}</strong>
        <span class="reg__text">${r.text}</span>
        <span class="reg__go">${r.external ? 'Continue' : 'Open form'}${icon(r.external ? 'arrow-up-right' : 'arrow-right', { size: 18 })}</span>
      </a></li>`)}</ul>` })}
      ${ctaBand(ctx, { title: 'Questions before you register?', text: `Email ${ctx.org.email} or call ${ctx.org.phone}.`, actions: html`${ui.btn(ctx, { label: 'Read the FAQ', href: 'faq.html' })}${ui.btn(ctx, { label: 'Contact Us', href: 'contact.html', variant: 'ghost' })}` })}`;
  },

  form(ctx, p) {
    const { ui } = ctx;
    return html`
      ${hero(ctx, { eyebrow: 'Registration', title: p.title, sub: p.sub, cls: 'phero--form',
        actions: html`${ui.btn(ctx, { label: p.back[0], href: p.back[1], variant: 'ghost', ico: 'arrow-left' })}${p.back2 ? ui.btn(ctx, { label: p.back2[0], href: p.back2[1], variant: 'ghost', ico: 'arrow-left' }) : ''}` })}
      ${sec(ctx, { width: 'form', content: html`<div class="form-shell" data-reveal>${ui.jotform(ctx, p.formId, p.title)}</div>${questions(ctx)}` })}`;
  },

  'archive-interest'(ctx, p) {
    const { ui } = ctx;
    const noEmoji = (s) => String(s).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').trim();
    return html`
      ${hero(ctx, { eyebrow: 'Past event', title: p.title, lead: noEmoji(p.intro), cls: 'phero--archive', aside: html`<div class="phero__aside">${ui.flyer(ctx, p.flyer, { eager: true, sizes: '(min-width: 960px) 320px, 240px' })}</div>` })}
      ${sec(ctx, { width: 'narrow', content: html`
        ${ui.notice(ctx, { title: 'This event has already happened.', text: 'See what’s coming up next on our events page.', actions: html`<p>${ui.btn(ctx, { label: 'STEM Events', href: 'stem-events.html', variant: 'text' })}</p>` })}
        <div class="prose" data-reveal>
          <p>${p.when}</p>
          <ul class="event-meta"><li>${icon('calendar')}<span><small>Dates</small>${p.dates}</span></li><li>${icon('clock')}<span><small>Time</small>${p.time}</span></li><li>${icon('pin')}<span><small>Where</small>${p.where}</span></li></ul>
          <p>${p.meet}</p>
          <p class="archive__virtual">${icon('laptop', { size: 20 })}<strong>${p.virtual}</strong></p>
          <div class="btn-row">${p.buttons.map(([l, h]) => ui.btn(ctx, { label: l, href: h, variant: 'ghost', ico: 'video' }))}</div>
        </div>` })}`;
  },

  'archive-camps'(ctx, p) {
    const { ui } = ctx;
    return html`
      ${hero(ctx, { eyebrow: 'Past programs · 2025', title: p.title, lead: 'Our 2025 robotics camps. For this year’s camps, see Summer Programs.', cls: 'phero--archive', actions: ui.btn(ctx, { label: 'Summer Programs', href: 'summer-programs.html' }) })}
      ${sec(ctx, { content: html`
        ${ui.notice(ctx, { title: 'These camps have ended.', text: 'Registration for the 2025 sessions is closed.' })}
        <ul class="camps camps--archive">${p.camps.map((c) => html`<li class="camp" data-reveal>
          <div class="camp__media">${ui.img(ctx, c.img)}</div>
          <div class="camp__body"><h2 class="camp__title">${c.title}</h2><p class="camp__text">${c.text}</p><p>${c.when}</p><p class="camp__for">${c.price}</p><span class="btn btn--disabled" aria-disabled="true">Registration closed</span></div>
        </li>`)}</ul>
        <p class="backlink" data-reveal><strong>${p.faqLink.title}</strong> ${ui.btn(ctx, { label: p.faqLink.label, href: p.faqLink.href, variant: 'text' })}</p>` })}
      ${quoteSec(ctx, p.quote)}`;
  },
};

export { section as defaultSection, pageHero as defaultPageHero, ctaBand, detailCard, questions, stagesFor };

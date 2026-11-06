// ORBIT — cinematic deep-space. Night-sky gradients, pink orbit rings and a
// mission-control voice; the logo's rocket-and-orbit motif at full scale.
import { html, cx } from '../../lib/html.mjs';
import { icon, glyph } from '../../lib/icons.mjs';
import { header, footer } from '../../lib/chrome.mjs';
import { pageHero as basePageHero } from '../../lib/pages.mjs';

const ring = (cls = '') => html`<svg class="${cx('ob-ring', cls)}" viewBox="0 0 600 260" aria-hidden="true" focusable="false">
  <ellipse cx="300" cy="130" rx="290" ry="96" fill="none" stroke="url(#obRingGrad)" stroke-width="3" transform="rotate(-14 300 130)"/>
  <defs><linearGradient id="obRingGrad" x1="0" x2="1"><stop offset="0" stop-color="#EC3575" stop-opacity="0"/><stop offset=".35" stop-color="#EC3575"/><stop offset=".7" stop-color="#FF7BA8"/><stop offset="1" stop-color="#EC3575" stop-opacity="0"/></linearGradient></defs>
</svg>`;

// Text-only page heroes get a small orbital system instead of empty space.
const orbitArt = () => html`<div class="phero__aside ob-phero__art" aria-hidden="true"><svg class="ob-orrery" viewBox="0 0 520 420" focusable="false">
  <defs>
    <radialGradient id="obPlanet" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#5fc3ec"/><stop offset=".45" stop-color="#0a5a80"/><stop offset="1" stop-color="#03182a"/></radialGradient>
    <radialGradient id="obGlow" r="50%"><stop offset="0" stop-color="#46b3e0" stop-opacity=".45"/><stop offset="1" stop-color="#46b3e0" stop-opacity="0"/></radialGradient>
    <linearGradient id="obArtRing" x1="0" x2="1"><stop offset="0" stop-color="#EC3575" stop-opacity="0"/><stop offset=".4" stop-color="#EC3575"/><stop offset=".75" stop-color="#FF7BA8"/><stop offset="1" stop-color="#EC3575" stop-opacity="0"/></linearGradient>
  </defs>
  <circle cx="260" cy="210" r="150" fill="url(#obGlow)"/>
  <g class="ob-orrery__tilt">
    <circle class="ob-orrery__path ob-orrery__path--dash" cx="260" cy="210" r="236"/>
    <circle class="ob-orrery__path" cx="260" cy="210" r="172"/>
    <circle class="ob-orrery__path" cx="260" cy="210" r="112"/>
    <g class="ob-orrery__spin ob-orrery__spin--a"><circle cx="496" cy="210" r="7" fill="#ff7ba8"/></g>
    <g class="ob-orrery__spin ob-orrery__spin--b"><circle cx="88" cy="210" r="5" fill="#cfe8f7"/></g>
    <g class="ob-orrery__spin ob-orrery__spin--c"><circle cx="260" cy="98" r="4" fill="#46b3e0"/></g>
  </g>
  <ellipse cx="260" cy="210" rx="128" ry="34" fill="none" stroke="url(#obArtRing)" stroke-width="3" opacity=".55" transform="rotate(-16 260 210)"/>
  <circle cx="260" cy="210" r="58" fill="url(#obPlanet)"/>
  <ellipse cx="260" cy="210" rx="128" ry="34" fill="none" stroke="url(#obArtRing)" stroke-width="3" pathLength="100" stroke-dasharray="50 50" transform="rotate(-16 260 210)"/>
  <g fill="#fff"><circle cx="62" cy="60" r="1.6"/><circle cx="470" cy="48" r="1.2"/><circle cx="420" cy="372" r="1.6"/><circle cx="96" cy="356" r="1.1"/><circle cx="352" cy="96" r="1"/></g>
</svg></div>`;

function pageHero(ctx, o) {
  const bare = !o.img && !o.aside;
  return basePageHero(ctx, { ...o, cls: cx(o.cls, 'ob-phero', bare && 'ob-phero--art'), mediaExtra: ring('ob-ring--hero'), aside: bare ? orbitArt() : o.aside });
}

function home(ctx, p) {
  const { ui, org, scrimmage: s } = ctx;
  const team = ctx.pages.find((x) => x.slug === 'our-staff-and-leadership').groups.flatMap((g) => g.people);
  const missions = [
    { cls: 'ob-m--summer', kicker: 'Summer · Grades 1–9', title: 'Summer Enrichment', text: 'Week-long robotics, engineering, maker, 3D printing and space research camps across four Maryland locations.', img: 'lunar-arena', href: 'summer-programs.html', meta: '$325/week · 8:30am–4:00pm' },
    { cls: 'ob-m--fll', kicker: 'After-school · Ages 4 – Grade 12', title: 'Classes & FIRST LEGO League teams', text: 'Game Development with Godot 4, CAD with Onshape, and FLL Discover, Explore & Challenge teams.', img: 'fll-table-laptop', href: 'programs.html?type=fll', meta: 'Spring season starts Feb 27, 2027' },
    { cls: 'ob-m--math', kicker: 'Year-round · Grades 2–12', title: 'Math Tutoring', text: 'Virtual one-on-one tutoring and SAT/ACT math prep.', graphic: 'math', href: 'math-tutoring.html', meta: '$55 per session' },
    { cls: 'ob-m--space', kicker: 'High school · Grades 9–12', title: 'Space Research Team', text: 'Design a payload for a real high-altitude research balloon, in partnership with the Maryland Space Grant.', img: 'balloon-launch', pos: '50% 30%', href: 'space-team.html', meta: 'Fall 2026 balloon mission' },
  ];
  const steps = [
    ['01', 'Design', '3D modeling, electronics, sensors and payload design.'],
    ['02', 'Build', 'Work as a team to build a real scientific experiment.'],
    ['03', 'Review', 'Present and defend the design to a panel of experts.'],
    ['04', 'Launch', 'Fly on a high-altitude research balloon in Fall 2026.'],
  ];
  return html`
  <section class="ob-hero">
    <div class="ob-hero__sky" aria-hidden="true"></div>
    <div class="container ob-hero__inner">
      <div class="ob-hero__text">
        <p class="ob-telemetry"><span class="ob-telemetry__lead">${org.welcome}</span><span class="ob-telemetry__row" aria-hidden="true"><span>${org.home.locality}, ${org.home.region}</span><span>${org.home.lat.toFixed(4)}° N&nbsp;&nbsp;${Math.abs(org.home.lng).toFixed(4)}° W</span></span></p>
        <h1 class="ob-hero__title">STEM is for <em class="ob-accent">everyone.</em></h1>
        <p class="ob-hero__lead">Enhance your child’s learning with hands-on, small-group STEM and technology education — from a first robot to a real high-altitude research payload.</p>
        <div class="ob-hero__actions">
          ${ui.btn(ctx, { label: 'Explore programs', href: 'programs.html', size: 'lg' })}
          ${ui.btn(ctx, { label: 'Register today', href: 'register.html', size: 'lg', variant: 'ghost' })}
        </div>
        <dl class="ob-stats">
          <div><dt>Ages 4 → Grade 12</dt><dd>Programs for every stage</dd></div>
          <div><dt>1:4</dt><dd>Staff-to-student ratio</dd></div>
          <div><dt>Fall 2026</dt><dd>Research balloon mission</dd></div>
        </dl>
      </div>
      <div class="ob-system">
        <div class="ob-system__orbit ob-system__orbit--outer" aria-hidden="true"></div>
        <div class="ob-system__orbit ob-system__orbit--inner" aria-hidden="true"></div>
        <figure class="ob-planet">${ui.img(ctx, 'fll-workshop', { eager: true })}</figure>
        <div class="ob-sats">
          <figure class="ob-sat ob-sat--a">${ui.img(ctx, 'balloon-launch', { eager: true, pos: '50% 35%' })}</figure>
          <figure class="ob-sat ob-sat--b">${ui.img(ctx, 'cardboard-rocket', { eager: true })}</figure>
          <figure class="ob-sat ob-sat--c">${ui.img(ctx, 'wedo-tablet', { eager: true })}</figure>
        </div>
        <span class="ob-hud ob-hud--a"><span class="ob-hud__k">Grades 1–3</span>Build your first robot</span>
        <span class="ob-hud ob-hud--b"><span class="ob-hud__k">Grades 9–12</span>Fly a real payload</span>
      </div>
    </div>
  </section>

  <section class="ob-launch" aria-labelledby="ob-launch-title">
    <div class="container">
      <div class="ob-panel" data-reveal>
        <div class="ob-panel__main">
          <p class="ob-label">Next launch · ${s.edition} · ${s.audience}</p>
          <h2 id="ob-launch-title" class="ob-panel__title">${s.title}</h2>
          <p class="ob-panel__tag">${s.tagline}</p>
          ${ui.eventMeta(ctx, s, { cls: 'event-meta--bar' })}
          <div class="btn-row">${ui.btn(ctx, { label: 'Register your team', href: s.register })}${ui.btn(ctx, { label: 'Mission brief', href: s.slug, variant: 'ghost' })}<a class="textlink" href="${ctx.root}assets/files/rockville-robotics-scrimmage-2026.ics">${icon('calendar', { size: 18 })} Add to calendar</a></div>
        </div>
        <div class="ob-panel__clock"><p class="ob-label">T-minus</p>${ui.countdown(ctx, s.start)}<p class="ob-panel__price"><strong>${s.price}</strong> ${s.priceUnit} · ${s.scarcity}</p></div>
      </div>
    </div>
  </section>

  <section class="section section--plain ob-missions">
    <div class="container">
      <header class="section__head ob-head" data-reveal><p class="eyebrow">Programs</p><h2 class="section__title">Choose your mission</h2><p class="section__intro">Hands-on, small-group STEM for ages 4 through 12th grade — in person in Anne Arundel County and beyond, and online.</p></header>
      <ul class="ob-bento">${missions.map((m) => html`<li class="ob-m ${m.cls}" data-reveal><a href="${m.href}">
        <span class="ob-m__media">${m.graphic ? ui.graphic(m.graphic) : ui.img(ctx, m.img, { alt: '', pos: m.pos })}</span>
        <span class="ob-m__body"><span class="ob-label">${m.kicker}</span><strong>${m.title}</strong><span class="ob-m__text">${m.text}</span><span class="ob-m__meta">${m.meta}${icon('arrow-right', { size: 18 })}</span></span>
      </a></li>`)}</ul>
      <p class="ob-more" data-reveal>${ui.btn(ctx, { label: `Browse all ${ctx.programs.length} programs`, href: 'programs.html', variant: 'ghost' })}</p>
    </div>
  </section>

  <section class="section section--deep ob-research">
    <div class="ob-research__bg" aria-hidden="true">${ui.img(ctx, 'balloon-launch', { alt: '', pos: '50% 30%' })}</div>
    <div class="container ob-research__inner">
      <div class="ob-research__text" data-reveal>
        <p class="eyebrow">Real space research</p>
        <h2 class="section__title">Real payloads. <em class="ob-accent">Real flight.</em></h2>
        <p class="lede">Join a real aerospace project launching in Fall 2026 on a high-altitude research balloon led by experienced researchers and instructors.</p>
        <ol class="ob-steps">${steps.map(([n, t, d]) => html`<li><span class="ob-steps__n">${n}</span><strong>${t}</strong><span>${d}</span></li>`)}</ol>
        <div class="btn-row">${ui.btn(ctx, { label: 'Space Team · grades 9–12', href: 'space-team.html' })}${ui.btn(ctx, { label: 'Skylab Workshop · grades 4–8', href: 'skylab.html', variant: 'ghost' })}</div>
      </div>
      <div class="ob-research__figs" data-reveal>
        <figure class="ob-fig ob-fig--a">${ui.img(ctx, 'mission-payload-red')}<figcaption>A research payload, prepped on the launch tarp</figcaption></figure>
        <figure class="ob-fig ob-fig--b">${ui.img(ctx, 'skylab-payload')}<figcaption>A real payload · “Critical Space Item”</figcaption></figure>
      </div>
    </div>
  </section>

  <section class="section section--plain ob-approach">
    <div class="container ob-approach__inner">
      <div data-reveal>
        <p class="eyebrow">Our Mission</p>
        <p class="ob-statement">At STEM Space, we prioritize the <em class="ob-accent">process over product</em> — fostering independence, creativity, and resilience in every learner.</p>
        <a class="textlink" href="mission.html">Read our full mission ${icon('arrow-right', { size: 16 })}</a>
      </div>
      <ol class="ob-why">${org.why.map((w, i) => html`<li data-reveal><span class="ob-why__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><p>${w.text}</p></li>`)}</ol>
    </div>
  </section>

  <section class="section section--tint ob-fll">
    <div class="container ob-fll__inner">
      <figure class="ob-fll__fig" data-reveal>${ui.img(ctx, 'fll-award-crowd')}<figcaption>${ctx.pages.find((x) => x.slug === 'first-lego-league-competition-team').highlight.caption}</figcaption></figure>
      <div data-reveal>
        <p class="eyebrow">FIRST LEGO League</p>
        <h2 class="section__title">Build, code, compete.</h2>
        <ul class="ob-facts">
          <li><strong>Robot Performance Award</strong><span>Our team’s first-ever competition, 2025–2026 UNEARTHED season</span></li>
          <li><strong>3 years in a row</strong><span>Ryan Rich’s teams reached the state championship</span></li>
          <li><strong>2025 FIRST Inspire the Future</strong><span>Educator Honoree — international recognition</span></li>
        </ul>
        <div class="btn-row">${ui.btn(ctx, { label: 'Join a team', href: 'programs.html?type=fll' })}${ui.btn(ctx, { label: 'Coach resources', href: 'fll-team-support.html', variant: 'ghost' })}</div>
      </div>
    </div>
  </section>

  <section class="section section--plain ob-crew">
    <div class="container">
      <header class="section__head ob-head ob-head--center" data-reveal><p class="eyebrow">Our Staff and Leadership</p><h2 class="section__title">Meet the crew</h2><p class="section__intro">Educators, an aerospace engineer at Kennedy Space Center, and university and high school students with strong STEM backgrounds.</p></header>
      <ul class="ob-crew__grid">${team.map((m) => html`<li data-reveal><a href="our-staff-and-leadership.html#${m.name.toLowerCase().replace(/[^a-z]+/g, '-')}"><span class="ob-crew__photo">${ui.img(ctx, m.img, { alt: '' })}</span><strong>${m.name}</strong><span>${m.role}</span></a></li>`)}</ul>
    </div>
  </section>

  <section class="section section--tint ob-bulletin">
    <div class="container ob-bulletin__inner">
      <div data-reveal>
        <p class="eyebrow">Transmissions</p>
        <h2 class="section__title">News from the STEM Space</h2>
        <ul class="ob-bulletin__links">${ctx.banners.map((b) => html`<li><a href="${b.href}"><span>${b.text}</span>${icon('arrow-right', { size: 18 })}</a></li>`)}</ul>
        <a class="ob-ig" href="${org.instagram.url}" target="_blank" rel="noopener">${icon('instagram')}<span>${org.instagram.handle}</span></a>
      </div>
      <div data-reveal>${ui.carousel(ctx, ctx.banners.map((b) => ({ img: b.img, href: b.href })), { label: 'STEM Space announcements', autoplay: 6000 })}</div>
    </div>
  </section>

  <section class="section section--quote ob-quote"><div class="container">${ui.quote(ctx, p.quote)}</div></section>

  <section class="section section--plain ob-partners">
    <div class="container ob-partners__inner">
      <header class="section__head ob-head" data-reveal><p class="eyebrow">Mission partners &amp; launch sites</p><h2 class="section__title">Built with Maryland’s STEM community</h2><p class="section__intro">Where our students learn, build and fly — from a church hall in Pasadena to a college lab and a statewide space-grant mission.</p></header>
      ${ui.partners(ctx, { cls: 'ob-partner-list' })}
    </div>
  </section>

  <section class="section section--plain ob-involved">
    <div class="container">
      <header class="section__head ob-head" data-reveal><p class="eyebrow">Get involved</p><h2 class="section__title">Help more kids reach orbit</h2></header>
      <ul class="ob-involved__grid">
        <li data-reveal><a href="volunteer.html"><span class="ob-involved__media">${ui.img(ctx, 'mission-team', { alt: '' })}</span><span class="ob-involved__body"><span class="ob-label">Volunteer</span><strong>Volunteer with STEM Space</strong><span>Share your STEM skills with the next generation of innovators.</span><em>Reach Out ${icon('arrow-right', { size: 16 })}</em></span></a></li>
        <li data-reveal><a href="donate.html"><span class="ob-involved__media">${ui.img(ctx, 'fll-award-crowd', { alt: '' })}</span><span class="ob-involved__body"><span class="ob-label">Donate</span><strong>Donate to STEM Space!</strong><span>Help make hands-on STEM learning accessible to all kids in our community.</span><em>Support the mission ${icon('arrow-right', { size: 16 })}</em></span></a></li>
        <li data-reveal><a href="contract-services.html"><span class="ob-involved__media">${ui.img(ctx, 'contract-classroom', { alt: '' })}</span><span class="ob-involved__body"><span class="ob-label">Schools &amp; organizations</span><strong>Contracted STEM Education Programs</strong><span>Bring STEM Space programs to your school or organization.</span><em>Partner with us ${icon('arrow-right', { size: 16 })}</em></span></a></li>
      </ul>
    </div>
  </section>`;
}

export default {
  id: 'orbit',
  name: 'Orbit',
  tagline: 'Cinematic deep-space',
  summary: 'A night-sky experience built around the logo’s orbit and rocket — glowing pink rings, a mission-control countdown and real payload photography make STEM Space’s space research the headline.',
  themeColor: '#050E1A',
  iconWeight: 'regular',
  preload: ['space-grotesk-latin-wght-normal.woff2', 'inter-latin-wght-normal.woff2'],
  header: (ctx) => header(ctx, { cls: 'ob-header', logo: 'white' }),
  footer: (ctx) => footer(ctx, { cls: 'ob-footer', logo: 'white' }),
  pageHero,
  pages: { home },
};

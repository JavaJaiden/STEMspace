// BLUEPRINT — editorial engineering journal. Paper, blueprint grid, mono
// annotations, numbered sections and figure captions; pink as the red pen.
import { html, cx } from '../../lib/html.mjs';
import { icon } from '../../lib/icons.mjs';
import { header, footer } from '../../lib/chrome.mjs';
import { pageHero as basePageHero, section as baseSection } from '../../lib/pages.mjs';

let figN = 0;
const circled = (text) => html`<span class="bp-circled">${text}<svg viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M22 50 C 16 16, 150 6, 250 10 C 296 12, 304 60, 236 78 C 150 94, 34 88, 14 60 C 4 44, 36 28, 78 22" fill="none" stroke="#EC3575" stroke-width="4.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></span>`;
const sec = (n, label) => html`<p class="bp-sec"><span class="bp-sec__n">§ ${String(n).padStart(2, '0')}</span><span class="bp-sec__l">${label}</span></p>`;

function pageHero(ctx, o) {
  figN = 0;
  const cap = o.img ? html`<p class="bp-figcap"><span>Fig. 01</span>${ctx.alt[o.img]}</p>` : '';
  return basePageHero(ctx, { ...o, cls: cx(o.cls, 'bp-phero'), mediaExtra: cap });
}

function section(ctx, o) {
  return baseSection(ctx, { ...o, headCls: cx(o.headCls, 'bp-head') });
}

function home(ctx, p) {
  const { ui, org, scrimmage: s } = ctx;
  const team = ctx.pages.find((x) => x.slug === 'our-staff-and-leadership').groups.flatMap((g) => g.people);
  const steps = [['Design', '3D modeling, electronics, sensors & payload design'], ['Build', 'A real scientific experiment, as a team'], ['Review', 'Present & defend to a panel of experts'], ['Launch', 'High-altitude research balloon · Fall 2026']];
  return html`
  <section class="bp-hero">
    <div class="container">
      <div class="bp-masthead"><span>STEM Space</span><span>Pasadena, Maryland</span><span>Program catalog 2026–27</span><span class="bp-masthead__end">Hands-on · Small-group · Process over product</span></div>
      <div class="bp-hero__grid">
        <div class="bp-hero__text">
          ${sec(0, org.welcome)}
          <h1 class="bp-hero__title">Where curiosity thrives, perseverance prevails, and ${circled('future innovators')} are inspired.</h1>
          <p class="bp-hero__lead"><strong>${org.tagline}.</strong> High-quality, hands-on STEM and technology education in a small-group environment — for ages 4 through 12th grade in Anne Arundel County and nearby communities.</p>
          <div class="bp-hero__actions">${ui.btn(ctx, { label: 'Explore the program index', href: '#index', size: 'lg' })}${ui.btn(ctx, { label: 'Register', href: 'register.html', size: 'lg', variant: 'ghost' })}</div>
        </div>
        <figure class="bp-hero__fig">
          <div class="bp-frame">${ui.img(ctx, 'fll-workshop', { eager: true })}</div>
          <svg class="bp-orbit" viewBox="0 0 520 220" aria-hidden="true" focusable="false">
            <ellipse cx="260" cy="110" rx="250" ry="70" transform="rotate(-12 260 110)" fill="none" stroke="#005E80" stroke-width="1.5" stroke-dasharray="6 6"/>
            <circle cx="476" cy="52" r="7" fill="#EC3575"/><circle cx="46" cy="164" r="5" fill="#005E80"/>
          </svg>
          <span class="bp-callout bp-callout--a"><b>1:4</b> staff-to-student</span>
          <span class="bp-callout bp-callout--b"><b>Age 4 → Grade 12</b></span>
          <figcaption class="bp-figcap"><span>Fig. 01</span>Students test their robot at a FIRST LEGO League table.</figcaption>
        </figure>
      </div>
      <dl class="bp-data">
        <div><dt>Staff-to-student ratio</dt><dd>1:4</dd></div>
        <div><dt>Summer camp tuition</dt><dd>$325<small>/week</small></dd></div>
        <div><dt>Programs in the index</dt><dd>${ctx.programs.length}</dd></div>
        <div><dt>Research balloon mission</dt><dd>Fall 2026</dd></div>
      </dl>
    </div>
  </section>

  <section class="section section--plain bp-index" id="index">
    <div class="container">
      <header class="bp-head bp-head--row" data-reveal>${sec(1, 'Program index')}<h2 class="section__title">Every program, at a glance</h2><p class="section__intro">Summer camps, after-school classes, FIRST LEGO League teams, math tutoring and real space research. Filter by type or grade.</p></header>
      ${ui.finder(ctx, { cls: 'bp-finder' })}
    </div>
  </section>

  <section class="section section--tint bp-event">
    <div class="container">
      <header class="bp-head" data-reveal>${sec(2, 'On the calendar')}</header>
      <article class="bp-sheet" data-reveal>
        <div class="bp-sheet__date"><span class="bp-sheet__dow">${s.dayLabel}</span><strong>11.22</strong><span>2026</span><span class="bp-sheet__time">09:00–15:00</span></div>
        <div class="bp-sheet__main">
          <p class="bp-tag">${s.edition} · ${s.presentedBy}</p>
          <h2 class="bp-sheet__title">${s.title}</h2>
          <p class="lede">${s.tagline} <em>${s.audience}.</em></p>
          <dl class="bp-sheet__specs">
            <div><dt>Venue</dt><dd>${s.venue}<br>${s.address}</dd></div>
            <div><dt>Entry</dt><dd>${s.price} ${s.priceUnit} · ${s.scarcity}</dd></div>
            <div><dt>Includes</dt><dd>${s.gets.map((g) => g.title).join(' · ')}</dd></div>
          </dl>
          <div class="btn-row">${ui.btn(ctx, { label: 'Register your team', href: s.register })}${ui.btn(ctx, { label: 'Full details', href: s.slug, variant: 'ghost' })}<a class="textlink" href="${ctx.root}assets/files/rockville-robotics-scrimmage-2026.ics">${icon('calendar', { size: 18 })} Add to calendar</a></div>
        </div>
        <div class="bp-sheet__side">${ui.countdown(ctx, s.start)}${ui.flyer(ctx, 'flyer-rockville', { group: 'home-event' })}</div>
      </article>
    </div>
  </section>

  <section class="section section--plain bp-method">
    <div class="container bp-method__grid">
      <div data-reveal>
        ${sec(3, 'Method')}
        <p class="bp-dropcap">${ctx.pages.find((x) => x.slug === 'mission').body}</p>
        <a class="textlink" href="mission.html">Our Mission ${icon('arrow-right', { size: 16 })}</a>
      </div>
      <ol class="bp-principles">${org.why.map((w, i) => html`<li data-reveal><span class="bp-principles__n">${String(i + 1).padStart(2, '0')}</span><p>${w.text}</p></li>`)}</ol>
    </div>
  </section>

  <section class="section section--ink bp-field">
    <div class="container">
      <header class="bp-head bp-head--row" data-reveal>${sec(4, 'Field work · Space research')}<h2 class="section__title">A real payload. A real launch.</h2><p class="section__intro">Join a real aerospace project launching in Fall 2026 on a high-altitude research balloon led by experienced researchers and instructors — in partnership with the Maryland Space Grant.</p></header>
      <ol class="bp-process" data-reveal>${steps.map(([t, d], i) => html`<li><span class="bp-process__n">${String(i + 1).padStart(2, '0')}</span><strong>${t}</strong><span>${d}</span></li>`)}</ol>
      <div class="bp-field__figs">
        <figure class="bp-plate" data-reveal><div class="bp-frame">${ui.img(ctx, 'balloon-launch', { pos: '50% 30%' })}</div><figcaption class="bp-figcap"><span>Fig. 02</span>A high-altitude research balloon being inflated for launch.</figcaption></figure>
        <figure class="bp-plate" data-reveal><div class="bp-frame">${ui.img(ctx, 'mission-payload-red')}</div><figcaption class="bp-figcap"><span>Fig. 03</span>A payload enclosure, wired with electronics, on the launch tarp.</figcaption></figure>
        <figure class="bp-plate" data-reveal><div class="bp-frame">${ui.img(ctx, 'skylab-payload')}</div><figcaption class="bp-figcap"><span>Fig. 04</span>A real research payload, tagged “Critical Space Item”.</figcaption></figure>
      </div>
      <div class="btn-row bp-field__cta">${ui.btn(ctx, { label: 'Space Team · grades 9–12', href: 'space-team.html' })}${ui.btn(ctx, { label: 'Skylab Workshop · grades 4–8', href: 'skylab.html', variant: 'ghost' })}</div>
    </div>
  </section>

  <section class="section section--plain bp-people">
    <div class="container">
      <header class="bp-head bp-head--row" data-reveal>${sec(5, 'Contributors')}<h2 class="section__title">Our Staff and Leadership</h2><p class="section__intro">${org.instructors.split('. ')[0]}.</p></header>
      <ul class="bp-people__grid">${team.map((m, i) => html`<li data-reveal><a href="our-staff-and-leadership.html#${m.name.toLowerCase().replace(/[^a-z]+/g, '-')}"><span class="bp-people__photo">${ui.img(ctx, m.img, { alt: '' })}</span><span class="bp-people__n">${String(i + 1).padStart(2, '0')}</span><strong>${m.name}</strong><span>${m.role}</span></a></li>`)}</ul>
    </div>
  </section>

  <section class="section section--tint bp-board">
    <div class="container">
      <header class="bp-head bp-head--row" data-reveal>${sec(6, 'Bulletin board')}<h2 class="section__title">${org.welcome}</h2></header>
      <ul class="bp-pins">${ctx.banners.map((b) => html`<li data-reveal><a href="${b.href}"><span class="bp-pins__img">${ui.img(ctx, b.img)}</span><span class="bp-pins__cap">${b.text} ${icon('arrow-right', { size: 16 })}</span></a></li>`)}</ul>
      <div class="bp-board__note" data-reveal>
        <p class="bp-tag">For coaches</p>
        <p><strong>FIRST Lego League Challenge Support</strong> — office hours with experienced FIRST Robotics mentors and ${ctx.pages.find((x) => x.slug === 'fll-team-support').resources.length} free resources.</p>
        ${ui.btn(ctx, { label: 'FLL Team Support', href: 'fll-team-support.html', variant: 'ghost', size: 'sm' })}
      </div>
    </div>
  </section>

  <section class="section section--quote bp-quote"><div class="container">${ui.quote(ctx, p.quote)}</div></section>

  <section class="section section--plain bp-partners">
    <div class="container">
      <header class="bp-head bp-head--row" data-reveal>${sec(7, 'Collaborators & sites')}<h2 class="section__title">Where the work happens</h2><p class="section__intro">Partners and venues across Maryland, from our home base in Pasadena to the Space Team’s college lab.</p></header>
      ${ui.partners(ctx, { cls: 'bp-partner-list' })}
    </div>
  </section>

  <section class="section section--plain bp-involved">
    <div class="container">
      <header class="bp-head" data-reveal>${sec(8, 'Get involved')}</header>
      <ul class="bp-involved__grid">
        <li data-reveal><a href="volunteer.html"><span class="bp-tag">Volunteer</span><strong>Volunteer with STEM Space</strong><span>Share your STEM skills with the next generation of innovators.</span><em>Reach Out ${icon('arrow-right', { size: 16 })}</em></a></li>
        <li data-reveal><a href="donate.html"><span class="bp-tag">Donate</span><strong>Donate to STEM Space!</strong><span>Help make hands-on STEM learning accessible to all kids in our community.</span><em>Give ${icon('arrow-right', { size: 16 })}</em></a></li>
        <li data-reveal><a href="contract-services.html"><span class="bp-tag">Partner</span><strong>Contracted STEM Education Programs</strong><span>Bring STEM Space programs to your school or organization.</span><em>Learn more ${icon('arrow-right', { size: 16 })}</em></a></li>
      </ul>
    </div>
  </section>`;
}

export default {
  id: 'blueprint',
  name: 'Blueprint',
  tagline: 'Editorial engineering journal',
  summary: 'A sophisticated, magazine-grade layout on blueprint paper — numbered sections, spec-sheet details, figure captions and red-pen annotations give STEM Space the credibility of a university lab.',
  themeColor: '#F5F2EA',
  iconWeight: 'light',
  preload: ['archivo-latin-standard-normal.woff2', 'ibm-plex-mono-latin-500-normal.woff2'],
  header: (ctx) => header(ctx, { cls: 'bp-header', logo: 'color' }),
  footer: (ctx) => footer(ctx, { cls: 'bp-footer', logo: 'white' }),
  pageHero,
  section,
  pages: { home },
};

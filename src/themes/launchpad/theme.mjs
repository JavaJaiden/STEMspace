// LAUNCHPAD — bright, playful, parent-first. The STEM Space flyer system
// (blue panels, pink pills, framed photos, confetti glyphs) evolved for the web.
import { html, cx } from '../../lib/html.mjs';
import { icon, glyph } from '../../lib/icons.mjs';
import { header, footer } from '../../lib/chrome.mjs';
import { pageHero as basePageHero } from '../../lib/pages.mjs';

const confetti = (cls = '') => html`<span class="${cx('confetti', cls)}" aria-hidden="true">
  ${glyph.star('c c1')}${glyph.dot('c c2')}${glyph.tri('c c3')}${glyph.dot('c c4')}${glyph.star('c c5')}${glyph.dot('c c6')}
</span>`;

function pageHero(ctx, o) {
  return basePageHero(ctx, { ...o, cls: cx(o.cls, 'lp-phero'), mediaExtra: html`${confetti('confetti--hero')}` });
}

function home(ctx, p) {
  const { ui, org, scrimmage: s } = ctx;
  const featured = ['robotics-48', 'maker', 'fll-challenge', 'gamedev', 'skylab', 'math'].map((id) => ctx.programs.find((x) => x.id === id));
  const cats = [
    { title: 'Summer Enrichment', text: 'Week-long robotics, engineering, maker and 3D printing camps.', meta: 'Grades 1–9 · $325/week', img: 'lunar-arena', href: 'summer-programs.html', ico: 'sun' },
    { title: 'After-School & FLL Teams', text: 'Game Development, CAD and FIRST LEGO League Discover, Explore & Challenge.', meta: 'Ages 4 – Grade 12', img: 'fll-table-laptop', href: 'programs.html?type=fll', ico: 'robot' },
    { title: 'Math Tutoring', text: 'Virtual one-on-one tutoring and SAT/ACT math prep.', meta: 'Grades 2–12 · $55/session', graphic: 'math', href: 'math-tutoring.html', ico: 'calc' },
    { title: 'Space Research Team', text: 'Build a payload for a real high-altitude research balloon.', meta: 'High school · Fall 2026 launch', img: 'balloon-launch', pos: '50% 30%', href: 'space-team.html', ico: 'rocket' },
  ];
  const team = ctx.pages.find((x) => x.slug === 'our-staff-and-leadership').groups.flatMap((g) => g.people);
  return html`
  <section class="lp-hero">
    <div class="container lp-hero__inner">
      <div class="lp-hero__text">
        <p class="lp-kicker">${glyph.star('lp-kicker__star')}<span>${org.welcome}</span></p>
        <h1 class="lp-hero__title">Enhance your child’s <span class="lp-hl">learning</span>.</h1>
        <p class="lp-hero__lead">${org.about}</p>
        <div class="lp-hero__actions">
          ${ui.btn(ctx, { label: 'Explore programs', href: 'programs.html', size: 'lg' })}
          ${ui.btn(ctx, { label: 'Register', href: 'register.html', size: 'lg', variant: 'ghost' })}
        </div>
        <ul class="lp-hero__facts">
          <li>${glyph.star('lp-fact__glyph lp-fact__glyph--star')}<span><strong>1:4</strong> staff-to-student ratio</span></li>
          <li>${glyph.dot('lp-fact__glyph lp-fact__glyph--dot')}<span><strong>Age 4 → Grade 12</strong> programs</span></li>
          <li>${glyph.tri('lp-fact__glyph lp-fact__glyph--tri')}<span><strong>Pasadena</strong> · Severna Park · Highland · Baltimore</span></li>
        </ul>
      </div>
      <div class="lp-hero__art">
        <figure class="lp-frame lp-frame--a">${ui.img(ctx, 'fll-workshop', { eager: true })}</figure>
        <figure class="lp-frame lp-frame--b">${ui.img(ctx, 'cardboard-rocket', { eager: true })}</figure>
        <figure class="lp-frame lp-frame--c">${ui.img(ctx, 'balloon-launch', { eager: true, pos: '50% 35%' })}</figure>
        <span class="lp-sticker lp-sticker--pink">STEM is for Everyone!</span>
        <span class="lp-sticker lp-sticker--blue">${icon('balloon', { size: 18 })} Real balloon missions</span>
        ${confetti('confetti--big')}
      </div>
    </div>
    <div class="container">
      <form class="lp-quick" data-quickfind action="programs.html" aria-label="Find a program">
        <span class="lp-quick__title">${icon('sparkles')} Find a program</span>
        <label class="lp-quick__field"><span>My child is</span>
          <select name="stage">${ctx.stages.map((st) => html`<option value="${st.key}">${st.key === 'all' ? 'Any age' : st.label}</option>`)}</select>
        </label>
        <label class="lp-quick__field"><span>Interested in</span>
          <select name="type">${ctx.programTypes.map((t) => html`<option value="${t.key}">${t.label}</option>`)}</select>
        </label>
        <button class="btn btn--primary btn--lg" type="submit"><span>Show programs</span>${icon('arrow-right', { cls: 'icon btn__icon' })}</button>
      </form>
    </div>
  </section>

  <section class="section section--plain lp-cats">
    <div class="container">
      <header class="section__head lp-head" data-reveal><p class="eyebrow">${glyph.star()} Programs</p><h2 class="section__title">Something for every curious kid</h2><p class="section__intro">Hands-on, small-group STEM and technology education — from a first robot to a real research payload.</p></header>
      <ul class="lp-cat-grid">${cats.map((c) => html`<li class="lp-cat" data-reveal><a href="${c.href}">
        <span class="lp-cat__media">${c.graphic ? ui.graphic(c.graphic) : ui.img(ctx, c.img, { alt: '', pos: c.pos })}</span>
        <span class="lp-cat__body"><span class="lp-cat__sticker">${c.meta}</span><strong>${c.title}</strong><span>${c.text}</span></span>
        <span class="lp-cat__go">${icon('arrow-right')}</span>
      </a></li>`)}</ul>
    </div>
  </section>

  <section class="lp-event" aria-labelledby="lp-event-title">
    <div class="lp-event__ribbon">
      <div class="container lp-event__inner">
        <div class="lp-event__date"><span>${s.dayLabel}</span><strong>Nov 22</strong><span>2026</span></div>
        <div class="lp-event__text" data-reveal>
          <p class="eyebrow">Upcoming · ${s.edition} · ${s.audience}</p>
          <h2 id="lp-event-title">${s.title}</h2>
          <p>${s.tagline} ${s.hours} at the ${s.venue}, Rockville. <strong>${s.price} ${s.priceUnit}</strong> — ${s.scarcity.toLowerCase()}.</p>
          <div class="btn-row">${ui.btn(ctx, { label: 'Register your team', href: s.register })}${ui.btn(ctx, { label: 'Event details', href: s.slug, variant: 'ghost' })}</div>
        </div>
        <div class="lp-event__cd">${ui.countdown(ctx, s.start)}<a class="textlink" href="${ctx.root}assets/files/rockville-robotics-scrimmage-2026.ics">${icon('calendar', { size: 18 })} Add to calendar</a></div>
      </div>
    </div>
  </section>

  <section class="section section--plain lp-why">
    <div class="container lp-why__inner">
      <div class="lp-why__art" data-reveal>
        <figure class="lp-frame lp-frame--tall">${ui.img(ctx, 'mission-trophy')}</figure>
        <span class="lp-sticker lp-sticker--white">${icon('trophy', { size: 18 })} Award-winning educators</span>
        ${confetti('confetti--why')}
      </div>
      <div>
        <header class="section__head lp-head" data-reveal><p class="eyebrow">${glyph.star()} Why Choose STEM Space?</p><h2 class="section__title">Real skills. Real confidence. Real fun.</h2></header>
        <ol class="lp-why__list">${org.why.map((w, i) => html`<li data-reveal><span class="lp-why__n" aria-hidden="true">${i + 1}</span><p>${w.text}</p></li>`)}</ol>
        <p class="lp-why__foot" data-reveal>${org.missionShort} <a class="textlink" href="mission.html">Read our mission ${icon('arrow-right', { size: 16 })}</a></p>
      </div>
    </div>
  </section>

  <section class="section section--tint lp-featured">
    <div class="container">
      <header class="section__head lp-head lp-head--row" data-reveal><div><p class="eyebrow">${glyph.star()} Popular programs</p><h2 class="section__title">Pick a program, start building</h2></div>${ui.btn(ctx, { label: `See all ${ctx.programs.length} programs`, href: 'programs.html', variant: 'ghost' })}</header>
      <ul class="pcards">${featured.map((pr) => ui.programCard(ctx, pr))}</ul>
    </div>
  </section>

  <section class="section section--brand lp-space">
    <div class="container lp-space__inner">
      <div class="lp-space__text" data-reveal>
        <p class="eyebrow">${glyph.star()} Real space research</p>
        <h2 class="section__title">From the classroom to the edge of space</h2>
        <p class="lede">Join a real aerospace project launching in Fall 2026 on a high-altitude research balloon led by experienced researchers and instructors.</p>
        <p>High school students on our Space Team design and develop a payload that will fly in partnership with the Maryland Space Grant — and younger scientists get a taste of suborbital research in our Skylab Workshop, ending in a tethered balloon flight.</p>
        <div class="btn-row">${ui.btn(ctx, { label: 'Space Team (grades 9–12)', href: 'space-team.html' })}${ui.btn(ctx, { label: 'Skylab Workshop (grades 4–8)', href: 'skylab.html', variant: 'ghost' })}</div>
      </div>
      <div class="lp-space__art" data-reveal>
        <figure class="lp-frame lp-frame--a">${ui.img(ctx, 'mission-payload-red')}</figure>
        <figure class="lp-frame lp-frame--b">${ui.img(ctx, 'balloon-launch', { pos: '50% 30%' })}</figure>
        <figure class="lp-frame lp-frame--c">${ui.img(ctx, 'skylab-payload')}</figure>
      </div>
    </div>
  </section>

  <section class="section section--plain lp-team">
    <div class="container">
      <header class="section__head lp-head lp-head--center" data-reveal><p class="eyebrow">${glyph.star()} Our Staff and Leadership</p><h2 class="section__title">Award-winning educators &amp; engineers</h2><p class="section__intro">${org.instructors.split('. ')[0]}.</p></header>
      <ul class="lp-team__grid">${team.map((m) => html`<li data-reveal><a href="our-staff-and-leadership.html#${m.name.toLowerCase().replace(/[^a-z]+/g, '-')}"><span class="lp-team__photo">${ui.img(ctx, m.img, { alt: '' })}</span><strong>${m.name}</strong><span>${m.role}</span></a></li>`)}</ul>
    </div>
  </section>

  <section class="section section--tint lp-bulletin">
    <div class="container lp-bulletin__inner">
      <div data-reveal>
        <p class="eyebrow">${glyph.star()} From the STEM Space</p>
        <h2 class="section__title">${org.welcome}</h2>
        <p class="lede">Hands-on STEM days, enrichment programs and competitions across Anne Arundel County and beyond.</p>
        <ul class="lp-bulletin__links">${ctx.banners.map((b) => html`<li><a class="textlink" href="${b.href}">${b.text} ${icon('arrow-right', { size: 16 })}</a></li>`)}</ul>
        <a class="lp-ig" href="${org.instagram.url}" target="_blank" rel="noopener">${icon('instagram')}<span><strong>Follow along</strong> ${org.instagram.handle}</span></a>
      </div>
      <div data-reveal>${ui.carousel(ctx, ctx.banners.map((b) => ({ img: b.img, href: b.href })), { label: 'STEM Space announcements', autoplay: 6000 })}</div>
    </div>
  </section>

  <section class="section section--plain lp-coaches">
    <div class="container lp-coaches__inner" data-reveal>
      <div class="lp-coaches__media">${ui.gallery(ctx, ['fll-cheer', 'fll-spike-build'], { group: 'home-fll' })}</div>
      <div>
        <p class="eyebrow">${glyph.star()} For FIRST LEGO League coaches</p>
        <h2 class="section__title">FIRST LEGO League Challenge Support</h2>
        <p class="lede">Open office hours with our experienced FIRST Robotics mentors, plus ${ctx.pages.find((x) => x.slug === 'fll-team-support').resources.length} free tutorials, workshops and slide decks.</p>
        <div class="btn-row">${ui.btn(ctx, { label: 'Coach resources', href: 'fll-team-support.html' })}${ui.btn(ctx, { label: 'Rockville Scrimmage', href: s.slug, variant: 'ghost' })}</div>
      </div>
    </div>
  </section>

  <section class="section section--quote lp-quote"><div class="container">${ui.quote(ctx, p.quote)}</div></section>

  <section class="section section--tint lp-partners">
    <div class="container">
      <header class="section__head lp-head lp-head--row" data-reveal><div><p class="eyebrow">${glyph.star()} Where we learn &amp; build</p><h2 class="section__title">Proud to work with</h2></div><p class="section__intro">Schools, colleges, churches and a statewide space-grant program help us bring hands-on STEM to more Maryland kids.</p></header>
      ${ui.partners(ctx, { cls: 'lp-partner-list' })}
    </div>
  </section>

  <section class="section section--plain lp-involved">
    <div class="container">
      <header class="section__head lp-head lp-head--center" data-reveal><p class="eyebrow">${glyph.star()} Get involved</p><h2 class="section__title">Help more kids discover STEM</h2></header>
      <ul class="lp-involved__grid">
        <li data-reveal><a href="volunteer.html"><span class="lp-involved__media">${ui.img(ctx, 'mission-team', { alt: '' })}</span><strong>Volunteer with STEM Space</strong><span>Share your STEM skills with the next generation.</span><em>Reach Out ${icon('arrow-right', { size: 16 })}</em></a></li>
        <li data-reveal><a href="donate.html"><span class="lp-involved__media">${ui.img(ctx, 'fll-award-crowd', { alt: '' })}</span><strong>Donate to STEM Space!</strong><span>Help make hands-on STEM learning accessible to all kids in our community.</span><em>Give today ${icon('arrow-right', { size: 16 })}</em></a></li>
        <li data-reveal><a href="contract-services.html"><span class="lp-involved__media">${ui.img(ctx, 'contract-classroom', { alt: '' })}</span><strong>Contracted STEM Education Programs</strong><span>Bring STEM Space programs to your school or organization.</span><em>Learn more ${icon('arrow-right', { size: 16 })}</em></a></li>
      </ul>
    </div>
  </section>`;
}

export default {
  id: 'launchpad',
  name: 'Launchpad',
  tagline: 'Bright, playful & parent-first',
  summary: 'The STEM Space flyer system — blue panels, pink pills, framed photos and the logo’s star-and-dot confetti — turned into a warm, conversion-focused website for parents.',
  themeColor: '#005E80',
  iconWeight: 'bold',
  preload: ['poppins-latin-800-normal.woff2', 'poppins-latin-400-normal.woff2'],
  header: (ctx) => header(ctx, { cls: 'lp-header', logo: 'color' }),
  footer: (ctx) => footer(ctx, { cls: 'lp-footer', logo: 'white' }),
  pageHero,
  pages: { home },
};

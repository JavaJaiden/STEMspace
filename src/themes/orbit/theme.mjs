// ORBIT — deep space, drawn with restraint: a night sky, the logo's orbit and
// rocket at full scale, honest photography and plain, confident type.
import fs from 'node:fs';
import { html, raw, cx, esc, isRaw } from '../../lib/html.mjs';
import { icon, glyph } from '../../lib/icons.mjs';
import { header, footer } from '../../lib/chrome.mjs';
import { pageHero as basePageHero } from '../../lib/pages.mjs';
import { graphic as baseGraphic } from '../../lib/ui.mjs';
import { animatedLogo, rocketGlyph } from './logo.mjs';

const MAP = JSON.parse(fs.readFileSync(new URL('../../data/launch-map.json', import.meta.url), 'utf8'));
// Runs of all-caps words (FIRST LEGO, STEM) in big titles get a touch of tracking
const caps = (t) => raw((isRaw(t) ? String(t) : esc(t)).replace(/\b([A-Z]{2,}(?:[ -][A-Z]{2,})*)\b/g, '<span class="caps">$1</span>'));

// Math tutoring artwork: a projectile's flight plotted on graph paper,
// h(t) = 19.6t − 4.9t² (apex 19.6 m at 2 s, back down at 4 s).
// CAD artwork: an L-bracket in isometric wireframe with dimensions, the way
// Onshape draws a part. Hidden edges dashed; the bolt hole is an iso ellipse.
function cadGraphic() {
  const S = 34, OX = 196, OY = 150, C = Math.cos(Math.PI / 6), N = Math.sin(Math.PI / 6);
  const P = ([x, y, z]) => [OX + (x - y) * C * S, OY + (x + y) * N * S - z * S];
  const prof = [[0, 0], [4, 0], [4, 0.5], [0.5, 0.5], [0.5, 3], [0, 3]]; // L profile in x–z
  const at = (y) => prof.map(([x, z]) => P([x, y, z]));
  const line = (pts, close) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}${close ? 'Z' : ''}`;
  const front = at(2.2), back = at(0);
  const joins = prof.map((_, i) => line([back[i], front[i]]));
  const hole = Array.from({ length: 41 }, (_, i) => { const t = (i / 40) * Math.PI * 2; return P([0.5, 1.1 + 0.42 * Math.cos(t), 2 + 0.42 * Math.sin(t)]); });
  const [a, b] = [P([0, 2.2, 0]), P([4, 2.2, 0])];
  const off = 26; // dimension line offset, perpendicular-ish (down-right in iso)
  const dimL = [[a[0] + off * C * 0.0, a[1] + off], [b[0], b[1] + off]];
  const [h0, h1] = [P([0, 2.2, 0]), P([0, 2.2, 3])];
  return html`<span class="graphic graphic--cad ob-cad" aria-hidden="true"><svg viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice" focusable="false">
    <defs>
      <pattern id="obCadGrid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="rgba(207,232,247,.06)"/></pattern>
      <radialGradient id="obCadGlow" cx="70%" cy="20%" r="75%"><stop offset="0" stop-color="#46b3e0" stop-opacity=".35"/><stop offset="1" stop-color="#46b3e0" stop-opacity="0"/></radialGradient>
      <linearGradient id="obCadBg" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#0b3f5c"/><stop offset="1" stop-color="#051726"/></linearGradient>
    </defs>
    <rect width="480" height="300" fill="url(#obCadBg)"/><rect width="480" height="300" fill="url(#obCadGlow)"/><rect width="480" height="300" fill="url(#obCadGrid)"/>
    <path class="ob-cad__hidden" d="${line(back, true)}"/>
    <path class="ob-cad__face" d="${line(front, true)}"/>
    <path class="ob-cad__edge" d="${joins.join('')}"/>
    <path class="ob-cad__edge" d="${line(front, true)}"/>
    <path class="ob-cad__hole" d="${line(hole, true)}"/>
    <g class="ob-cad__dim">
      <path d="M${a[0].toFixed(1)} ${(a[1] + 6).toFixed(1)}V${(dimL[0][1] + 6).toFixed(1)}M${b[0].toFixed(1)} ${(b[1] + 6).toFixed(1)}V${(dimL[1][1] + 6).toFixed(1)}"/>
      <path class="ob-cad__dimline" d="M${dimL[0][0].toFixed(1)} ${dimL[0][1].toFixed(1)}L${dimL[1][0].toFixed(1)} ${dimL[1][1].toFixed(1)}"/>
      <path d="M${(h0[0] - 8).toFixed(1)} ${h0[1].toFixed(1)}H${(h0[0] - 30).toFixed(1)}M${(h1[0] - 8).toFixed(1)} ${h1[1].toFixed(1)}H${(h1[0] - 30).toFixed(1)}"/>
      <path class="ob-cad__dimline" d="M${(h0[0] - 22).toFixed(1)} ${h0[1].toFixed(1)}V${h1[1].toFixed(1)}"/>
    </g>
    <text class="ob-cad__t" x="${((dimL[0][0] + dimL[1][0]) / 2 + 8).toFixed(1)}" y="${((dimL[0][1] + dimL[1][1]) / 2 + 18).toFixed(1)}">80.00</text>
    <text class="ob-cad__t" x="${(h0[0] - 30).toFixed(1)}" y="${((h0[1] + h1[1]) / 2).toFixed(1)}" text-anchor="end">60.00</text>
    <text class="ob-cad__t ob-cad__t--pink" x="${(P([0.5, 1.1, 2.5])[0] + 22).toFixed(1)}" y="${(P([0.5, 1.1, 2.6])[1] - 4).toFixed(1)}">⌀ 8.4</text>
    <g class="ob-cad__triad" transform="translate(436 252)"><path d="M0 0L${(C * 18).toFixed(1)} ${(N * 18).toFixed(1)}"/><path d="M0 0L${(-C * 18).toFixed(1)} ${(N * 18).toFixed(1)}"/><path d="M0 0V-18"/></g>
    <text class="ob-cad__tag" x="452" y="40" text-anchor="end">Part Studio 1 · bracket</text>
  </svg></span>`;
}

function graphic(kind) {
  if (kind === 'cad') return cadGraphic();
  if (kind !== 'math') return baseGraphic(kind);
  const X = (t) => 60 + t * 90; // seconds → x
  const Y = (h) => 250 - h * (180 / 19.6); // metres → y
  const samples = [0.5, 1, 1.5, 2.5, 3, 3.5].map((t) => [X(t), Y(19.6 * t - 4.9 * t * t)]);
  return html`<span class="graphic graphic--math ob-plot" aria-hidden="true"><svg viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice" focusable="false">
    <defs>
      <pattern id="obPlotFine" width="18" height="18" patternUnits="userSpaceOnUse" x="60" y="250"><path d="M18 0H0V18" fill="none" stroke="rgba(207,232,247,.07)" stroke-width="1"/></pattern>
      <pattern id="obPlotMajor" width="90" height="90" patternUnits="userSpaceOnUse" x="60" y="250"><path d="M90 0H0V90" fill="none" stroke="rgba(207,232,247,.13)" stroke-width="1"/></pattern>
      <linearGradient id="obPlotCurve" x1="0" x2="1"><stop offset="0" stop-color="#46b3e0"/><stop offset=".5" stop-color="#ff7ba8"/><stop offset="1" stop-color="#ec3575"/></linearGradient>
      <radialGradient id="obPlotGlow" cx="78%" cy="8%" r="70%"><stop offset="0" stop-color="#ec3575" stop-opacity=".55"/><stop offset="1" stop-color="#ec3575" stop-opacity="0"/></radialGradient>
      <linearGradient id="obPlotBg" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#0b4766"/><stop offset="1" stop-color="#051726"/></linearGradient>
    </defs>
    <rect width="480" height="300" fill="url(#obPlotBg)"/>
    <rect width="480" height="300" fill="url(#obPlotGlow)"/>
    <rect width="480" height="300" fill="url(#obPlotFine)"/>
    <rect width="480" height="300" fill="url(#obPlotMajor)"/>
    <g class="ob-plot__axes"><path d="M60 22V250H452"/>${[1, 2, 3, 4].map((t) => html`<path d="M${X(t)} 250v6"/>`)}<path d="M54 158h6M54 66.3h6"/></g>
    <g class="ob-plot__ticks">${[1, 2, 3, 4].map((t) => html`<text x="${X(t)}" y="272" text-anchor="middle">${t} s</text>`)}<text x="48" y="162" text-anchor="end">10 m</text><text x="48" y="70" text-anchor="end">20 m</text></g>
    <path class="ob-plot__guide" d="M240 70V250M60 70H240"/>
    <path class="ob-plot__curve ob-plot__curve--glow" d="M60 250Q240 -110 420 250"/>
    <path class="ob-plot__curve" id="obPlotPath" d="M60 250Q240 -110 420 250"/>
    <g class="ob-plot__pts">${samples.map(([x, y]) => html`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3"/>`)}</g>
    <circle class="ob-plot__apex" cx="240" cy="70" r="6"/>
    <text class="ob-plot__note" x="252" y="58">apex · 2.0 s · 19.6 m</text>
    <text class="ob-plot__eq" x="440" y="44" text-anchor="end">h(t) = 19.6t − 4.9t²</text>
    <circle class="ob-plot__probe" r="5"><animateMotion dur="5.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".35 0 .65 1"><mpath href="#obPlotPath"/></animateMotion></circle>
  </svg></span>`;
}

// Launch sites: the venues on a dotted map of central Maryland (Census
// boundaries, see scripts/build-map.py), with routes out from home base.
function launchMap(ctx) {
  const hq = MAP.sites.find((s) => s.hq);
  const route = (s) => {
    const mx = (hq.x + s.x) / 2, my = (hq.y + s.y) / 2;
    const dx = s.x - hq.x, dy = s.y - hq.y, len = Math.hypot(dx, dy);
    const k = Math.min(0.32, 70 / len) * len; // bow the arc upward, more for short hops
    const nx = -dy / len, ny = dx / len;
    const sign = ny > 0 ? -1 : 1;
    return `M${hq.x} ${hq.y}Q${(mx + sign * nx * k).toFixed(1)} ${(my + sign * ny * k).toFixed(1)} ${s.x} ${s.y}`;
  };
  const others = MAP.sites.filter((s) => !s.hq);
  const desc = MAP.sites.map((s) => `${s.venue}, ${s.city}${s.hq ? ' (home base)' : ''}`).join('; ');
  return html`<figure class="ob-map" data-reveal>
    <div class="ob-map__frame" tabindex="0" role="region" aria-label="Map of STEM Space sites (scrolls sideways on small screens)" data-map-focus="${((MAP.sites.find((s) => s.hq).x - 10) / MAP.width).toFixed(3)}">
      <svg class="ob-map__svg" viewBox="0 0 ${MAP.width} ${MAP.height}" role="img" aria-labelledby="ob-map-t ob-map-d" focusable="false">
        <title id="ob-map-t">Where STEM Space runs programs in central Maryland</title>
        <desc id="ob-map-d">${desc}.</desc>
        <defs>
          <pattern id="obDots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.2" fill="#7fcbeb"/></pattern>
          <pattern id="obDotsDim" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1" fill="#46b3e0"/></pattern>
          <radialGradient id="obMapHalo"><stop offset="0" stop-color="#ec3575" stop-opacity=".38"/><stop offset="1" stop-color="#ec3575" stop-opacity="0"/></radialGradient>
          <linearGradient id="obRoute" gradientUnits="userSpaceOnUse" x1="0" x2="${MAP.width}"><stop offset="0" stop-color="#46b3e0"/><stop offset="1" stop-color="#ff7ba8"/></linearGradient>
        </defs>
        <g class="ob-map__grid">
          ${MAP.grid.lng.map(([x]) => html`<path d="M${x} 0V${MAP.height}"/>`)}
          ${MAP.grid.lat.map(([y]) => html`<path d="M0 ${y}H${MAP.width}"/>`)}
        </g>
        <g class="ob-map__gridlabels">
          ${MAP.grid.lng.filter((_, i) => i % 2 === 1).map(([x, t]) => html`<text x="${x + 6}" y="${MAP.height - 10}">${t}</text>`)}
          ${MAP.grid.lat.map(([y, t]) => html`<text x="8" y="${y - 6}">${t}</text>`)}
        </g>
        <path class="ob-map__land ob-map__land--dim" d="${MAP.neighbours}"/>
        <path class="ob-map__land" d="${MAP.md}"/>
        <path class="ob-map__coast" d="${MAP.md}"/>
        <path class="ob-map__counties" d="${MAP.counties}"/>
        <g class="ob-map__regions">${MAP.labels.map((l) => html`<text class="ob-map__region ob-map__region--${l.kind}" x="${l.x}" y="${l.y}" text-anchor="middle">${l.name}</text>`)}</g>
        <circle class="ob-map__halo" cx="${hq.x}" cy="${hq.y}" r="120" fill="url(#obMapHalo)"/>
        <g class="ob-map__routes">${others.map((s, i) => html`<path style="--i:${i}" d="${route(s)}" pathLength="1"/>`)}</g>
        <g class="ob-map__sites">${MAP.sites.map((s, i) => html`<g class="${cx('ob-map__site', s.hq && 'ob-map__site--hq')}" data-site="${s.key}" style="--i:${i}" transform="translate(${s.x} ${s.y})">
          <circle class="ob-map__pulse" r="${s.hq ? 9 : 6}"/>
          <circle class="ob-map__pin" r="${s.hq ? 9 : 6}"/>
          <text class="ob-map__city" x="${s.dx}" y="${s.dy}" text-anchor="${s.anchor}">${s.hq ? 'Home base · ' : ''}${s.city}</text>
          <text class="ob-map__venue" x="${s.dx}" y="${s.dy + 19}" text-anchor="${s.anchor}">${s.venue}</text>
        </g>`)}</g>
      </svg>
    </div>
    <figcaption class="ob-map__cap"><span>${MAP.sites.length} sites · Anne Arundel, Howard, Montgomery &amp; Baltimore</span><span>Boundaries: US Census Bureau · Locations: OpenStreetMap</span></figcaption>
  </figure>`;
}

const ring = (cls = '') => html`<svg class="${cx('ob-ring', cls)}" viewBox="0 0 600 260" aria-hidden="true" focusable="false">
  <ellipse cx="300" cy="130" rx="290" ry="96" fill="none" stroke="url(#obRingGrad)" stroke-width="3" transform="rotate(-14 300 130)"/>
  <defs><linearGradient id="obRingGrad" x1="0" x2="1"><stop offset="0" stop-color="#EC3575" stop-opacity="0"/><stop offset=".35" stop-color="#EC3575"/><stop offset=".7" stop-color="#FF7BA8"/><stop offset="1" stop-color="#EC3575" stop-opacity="0"/></linearGradient></defs>
</svg>`;

// Text-only page heroes get a small orbital system instead of empty space.
// `sun` warms the centre for summer; `lost` sends a rocket off course (404).
const orbitArt = (variant = '') => html`<div class="${cx('phero__aside ob-phero__art', variant && `ob-phero__art--${variant}`)}" aria-hidden="true"><svg class="ob-orrery" viewBox="0 0 520 420" focusable="false">
  <defs>
    ${variant === 'sun'
      ? html`<radialGradient id="obPlanet" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#fff6d8"/><stop offset=".35" stop-color="#ffc46b"/><stop offset=".75" stop-color="#ff7ba8"/><stop offset="1" stop-color="#b0185d"/></radialGradient>
        <radialGradient id="obGlow" r="50%"><stop offset="0" stop-color="#ffb35c" stop-opacity=".55"/><stop offset="1" stop-color="#ec3575" stop-opacity="0"/></radialGradient>`
      : html`<radialGradient id="obPlanet" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#5fc3ec"/><stop offset=".45" stop-color="#0a5a80"/><stop offset="1" stop-color="#03182a"/></radialGradient>
        <radialGradient id="obGlow" r="50%"><stop offset="0" stop-color="#46b3e0" stop-opacity=".45"/><stop offset="1" stop-color="#46b3e0" stop-opacity="0"/></radialGradient>`}
    <linearGradient id="obArtRing" x1="0" x2="1"><stop offset="0" stop-color="#EC3575" stop-opacity="0"/><stop offset=".4" stop-color="#EC3575"/><stop offset=".75" stop-color="#FF7BA8"/><stop offset="1" stop-color="#EC3575" stop-opacity="0"/></linearGradient>
  </defs>
  <circle cx="260" cy="210" r="${variant === 'sun' ? 190 : 150}" fill="url(#obGlow)"/>
  <g class="ob-orrery__tilt">
    <circle class="ob-orrery__path ob-orrery__path--dash" cx="260" cy="210" r="236"/>
    <circle class="ob-orrery__path" cx="260" cy="210" r="172"/>
    <circle class="ob-orrery__path" cx="260" cy="210" r="112"/>
    <g class="ob-orrery__spin ob-orrery__spin--a"><circle cx="496" cy="210" r="7" fill="#ff7ba8"/></g>
    <g class="ob-orrery__spin ob-orrery__spin--b"><circle cx="88" cy="210" r="5" fill="#cfe8f7"/></g>
    <g class="ob-orrery__spin ob-orrery__spin--c"><circle cx="260" cy="98" r="4" fill="#46b3e0"/></g>
  </g>
  ${variant === 'sun' ? '' : html`<ellipse cx="260" cy="210" rx="128" ry="34" fill="none" stroke="url(#obArtRing)" stroke-width="3" opacity=".55" transform="rotate(-16 260 210)"/>`}
  <circle cx="260" cy="210" r="${variant === 'sun' ? 64 : 58}" fill="url(#obPlanet)"/>
  ${variant === 'sun' ? '' : html`<ellipse cx="260" cy="210" rx="128" ry="34" fill="none" stroke="url(#obArtRing)" stroke-width="3" pathLength="100" stroke-dasharray="50 50" transform="rotate(-16 260 210)"/>`}
  ${variant === 'faq' ? html`<text class="ob-orrery__q" x="260" y="236" text-anchor="middle">?</text>` : ''}
  ${variant === 'lost' ? html`<g class="ob-lost"><path class="ob-lost__trail" d="M300 330C360 330 420 300 452 262"/><g class="ob-lost__ship" transform="translate(452 262) rotate(-40)"><path d="M0-14C7-7 8 4 5 12H-5C-8 4-7-7 0-14Z" fill="#fff"/><circle cy="-2" r="3" fill="#46b3e0"/><path d="M-5 12L-9 17V8M5 12L9 17V8" fill="#ff7ba8"/></g></g>` : ''}
  <g fill="#fff"><circle cx="62" cy="60" r="1.6"/><circle cx="470" cy="48" r="1.2"/><circle cx="420" cy="372" r="1.6"/><circle cx="96" cy="356" r="1.1"/><circle cx="352" cy="96" r="1"/></g>
</svg></div>`;

// Gallery: a small planet system made of photos
function galleryArt(ctx) {
  const { ui } = ctx;
  return html`<div class="phero__aside ob-phero__gallery" aria-hidden="true"><div class="ob-system ob-system--mini">
    <div class="ob-system__orbit ob-system__orbit--outer"></div><div class="ob-system__orbit ob-system__orbit--inner"></div>
    <figure class="ob-planet">${ui.img(ctx, 'mission-fll-event', { alt: '' })}</figure>
    <div class="ob-sats"><figure class="ob-sat ob-sat--a">${ui.img(ctx, 'balloon-launch', { alt: '', pos: '50% 35%' })}</figure><figure class="ob-sat ob-sat--b">${ui.img(ctx, 'cardboard-rocket', { alt: '' })}</figure><figure class="ob-sat ob-sat--c">${ui.img(ctx, 'fll-cheer', { alt: '' })}</figure></div>
  </div></div>`;
}

// Phone menu: the next event, counting down, in the space above the buttons
function drawerCard(ctx) {
  const { ui, scrimmage: s } = ctx;
  return html`<a class="ob-drawercard" href="${s.slug}"><strong>${s.shortTitle}</strong><span>${s.dayLabel}, ${s.date}</span>${ui.countdown(ctx, s.start)}</a>`;
}

// The crew on one orbit (staff page)
function crewArt(ctx) {
  const people = ctx.page.groups.flatMap((g) => g.people);
  const n = people.length;
  return html`<div class="phero__aside ob-phero__crew" aria-hidden="true">
    <div class="ob-crewring">
      <span class="ob-crewring__orbit"></span><span class="ob-crewring__orbit ob-crewring__orbit--inner"></span>
      <span class="ob-crewring__core">${glyph.star('ob-crewring__star')}<span>${n} crew</span></span>
      ${people.map((m, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        return html`<span class="ob-crewring__p" style="--x:${(50 + Math.cos(a) * 44).toFixed(2)}%;--y:${(50 + Math.sin(a) * 44).toFixed(2)}%;--i:${i}">${ctx.ui.img(ctx, m.img, { alt: '' })}</span>`;
      })}
    </div>
  </div>`;
}

// Mission clock for the events page: the next launch, counting down
function clockArt(ctx) {
  const { ui, scrimmage: s } = ctx;
  return html`<div class="phero__aside ob-phero__clock"><div class="ob-clockcard">
    <p class="ob-clockcard__what"><strong>${s.shortTitle}</strong><span>${s.dayLabel}, ${s.date} · ${s.hours}</span></p>
    ${ui.countdown(ctx, s.start)}
    ${ui.btn(ctx, { label: 'Register your team', href: s.register, cls: 'btn--block' })}
  </div></div>`;
}

// A small dotted map centred on home base (contact page and footer)
let homeMapN = 0;
function homeMap(ctx, { cls = '', w = 320, h = 200 } = {}) {
  const hq = MAP.sites.find((s) => s.hq);
  const pid = `obDotsHome${(homeMapN += 1)}`;
  const vb = `${(hq.x - w * 0.42).toFixed(1)} ${(hq.y - h / 2).toFixed(1)} ${w} ${h}`;
  return html`<a class="${cx('ob-homemap', cls)}" href="${ctx.ui.directionsUrl(ctx)}" target="_blank" rel="noopener">
    <svg viewBox="${vb}" role="img" aria-label="Map: ${ctx.org.home.name}, ${ctx.org.home.street}, ${ctx.org.home.locality}, ${ctx.org.home.region}" focusable="false">
      <defs><pattern id="${pid}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.05" fill="#7fcbeb"/></pattern></defs>
      <path class="ob-homemap__land" d="${MAP.md}" fill="url(#${pid})"/>
      <path class="ob-map__coast" d="${MAP.md}"/>
      <g transform="translate(${hq.x} ${hq.y})"><circle class="ob-map__pulse" r="7"/><circle class="ob-map__pin ob-homemap__pin" r="7"/></g>
    </svg>
    <span class="ob-homemap__label"><span class="ob-label">Home base · ${hq.city}</span><strong>${ctx.org.home.name}</strong><span class="ob-homemap__go">Get directions${icon('arrow-up-right', { size: 16 })}</span></span>
  </a>`;
}

const COMPACT = new Set(['form', 'register', 'policy']);

function pageHero(ctx, o) {
  const { ui, page } = ctx;
  const bare = !o.img && !o.aside;
  const compact = bare && COMPACT.has(page.type);
  let aside = o.aside;
  if (bare && !compact) {
    aside = page.type === 'staff' ? crewArt(ctx)
      : page.type === 'events' ? clockArt(ctx)
        : page.type === 'contact' ? html`<div class="phero__aside ob-phero__map">${homeMap(ctx, { cls: 'ob-homemap--hero', w: 360, h: 260 })}</div>`
          : page.type === 'gallery' ? galleryArt(ctx)
            : orbitArt(page.type === 'summer' ? 'sun' : page.type === 'notfound' ? 'lost' : page.type === 'faq' ? 'faq' : '');
  }
  // Small or very wide photos would be blown up to fill a 4:3 frame; show them
  // at their own size inside a "viewport" lit by a blurred copy instead.
  const m = o.img && ctx.images[o.img];
  const framed = m && Math.max(560 / m.w, 420 / m.h) > 1.2;
  const media = o.img ? html`<div class="${cx('phero__media', framed && 'ob-viewport')}"${framed ? raw(` style="--w:${m.w}px"`) : ''}>
      ${framed ? ui.img(ctx, o.img, { alt: '', cls: 'ob-viewport__bg' }) : ''}
      ${ui.img(ctx, o.img, { eager: true, pos: o.imgPos, cls: cx('phero__img', framed && 'ob-viewport__img') })}
      ${framed ? '' : ring('ob-ring--hero')}
    </div>` : '';
  return html`<section class="${cx('phero ob-phero', o.img && 'phero--media', bare && !compact && 'ob-phero--art', compact && 'ob-phero--compact', o.cls)}">
    <div class="container phero__inner">
      <div class="phero__text">
        ${ui.crumbs(ctx)}
        <h1 class="phero__title">${caps(o.title)}</h1>
        ${o.sub ? html`<p class="phero__sub">${o.sub}</p>` : ''}
        ${o.pills ? html`<div class="phero__pills">${o.pills}</div>` : ''}
        ${o.lead ? html`<p class="phero__lead">${o.lead}</p>` : ''}
        ${o.actions ? html`<div class="phero__actions">${o.actions}</div>` : ''}
      </div>
      ${o.img ? media : (aside || '')}
    </div>
  </section>`;
}

// The countdown as four numbers with small unit letters; site.js turns each
// number into rolling odometer digits.
function countdown(ctx, iso, o = {}) {
  const cell = (k, u, word) => `<span class="countdown__cell"><span class="countdown__n" data-cd="${k}">--</span><span class="countdown__u" aria-hidden="true">${u}</span><span class="sr-only"> ${word}</span></span>`;
  return html`<div class="${cx('countdown', o.cls)}" data-countdown="${iso}" role="timer" aria-live="off">${raw(cell('d', 'd', 'days') + cell('h', 'h', 'hours') + cell('m', 'm', 'minutes') + cell('s', 's', 'seconds'))}</div>`;
}

// Home hero: a planet made of a STEM Space photo, ringed by the logo's orbit,
// with the logo's own rocket flying round it. The ring is a tapered band like
// the logo's swoosh; its far half and the rocket pass behind the planet.
function heroOrbit(ctx) {
  const C = 320, RX = 300, RY = 84, R = 194;
  const orbit = `M${C - RX} ${C}A${RX} ${RY} 0 1 0 ${C + RX} ${C}A${RX} ${RY} 0 1 0 ${C - RX} ${C}`;
  const band = `M${C - RX} ${C}a${RX} ${RY} 0 1 0 ${2 * RX} 0a${RX} ${RY} 0 1 0 ${-2 * RX} 0Z`
    + `M${C - RX + 10} ${C - 5}a${RX - 10} ${RY - 10} 0 1 0 ${2 * (RX - 10)} 0a${RX - 10} ${RY - 10} 0 1 0 ${-2 * (RX - 10)} 0Z`;
  const half = (side) => html`<g class="ob-orbit__half" clip-path="url(#obHalf${side})">
      <path class="ob-orbit__band" d="${band}"/>
      <g class="ob-orbit__rocket"><animateMotion dur="16s" repeatCount="indefinite" rotate="auto"><mpath href="#obOrbitPath"/></animateMotion>${rocketGlyph(0.82)}</g>
    </g>`;
  return html`<div class="ob-hero__art" aria-hidden="true"><svg class="ob-orbit" viewBox="0 0 640 640" focusable="false">
    <defs>
      <path id="obOrbitPath" d="${orbit}"/>
      <clipPath id="obPlanetClip"><circle cx="${C}" cy="${C}" r="${R}"/></clipPath>
      <clipPath id="obHalfBack"><rect x="-400" y="-400" width="1440" height="${C + 400}"/></clipPath>
      <clipPath id="obHalfFront"><rect x="-400" y="${C}" width="1440" height="${C + 400}"/></clipPath>
      <radialGradient id="obAtmo"><stop offset=".6" stop-color="#46b3e0" stop-opacity=".32"/><stop offset="1" stop-color="#46b3e0" stop-opacity="0"/></radialGradient>
      <radialGradient id="obShade" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".55" stop-color="#050e1a" stop-opacity="0"/><stop offset="1" stop-color="#050e1a" stop-opacity=".75"/></radialGradient>
    </defs>
    <circle class="ob-orbit__atmo" cx="${C}" cy="${C}" r="${R + 64}" fill="url(#obAtmo)"/>
    <g class="ob-orbit__ring" transform="rotate(-17 ${C} ${C})">${half('Back')}</g>
    <g class="ob-orbit__planet">
      <image href="${ctx.root}assets/img/fll-workshop.webp" x="${C - R}" y="${C - R}" width="${2 * R}" height="${2 * R}" preserveAspectRatio="xMidYMid slice" clip-path="url(#obPlanetClip)"/>
      <circle cx="${C}" cy="${C}" r="${R}" fill="url(#obShade)"/>
      <circle cx="${C}" cy="${C}" r="${R - .75}" fill="none" stroke="rgba(191, 231, 248, .55)" stroke-width="1.5"/>
    </g>
    <g class="ob-orbit__ring" transform="rotate(-17 ${C} ${C})">${half('Front')}</g>
    <g class="ob-orbit__stars"><circle cx="88" cy="118" r="3"/><circle cx="560" cy="96" r="2.2"/><circle cx="604" cy="470" r="3.4"/><circle cx="64" cy="520" r="2"/><circle cx="470" cy="606" r="2.4"/></g>
  </svg></div>`;
}

// Space Team, told by scrolling: a research balloon climbs from the ground to the
// edge of space. The sky darkens, the stars come out, the Earth curves away below,
// the balloon swells as the air thins, and the altimeter counts up to 100,000 ft.
// Static (already at the top) with reduced motion or without JavaScript.
function ascent(ctx) {
  const { ui } = ctx;
  return html`<section class="ob-ascent" aria-labelledby="ob-ascent-title">
    <div class="ob-ascent__stage">
      <div class="ob-ascent__space" aria-hidden="true"></div>
      <div class="ob-ascent__sky" aria-hidden="true"></div>
      <div class="ob-ascent__earth" aria-hidden="true"></div>
      <svg class="ob-ascent__balloon" viewBox="0 0 200 420" aria-hidden="true" focusable="false">
        <defs><radialGradient id="obLatex" cx="38%" cy="32%" r="72%"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#e9f1f6"/><stop offset="1" stop-color="#b9cfdc"/></radialGradient></defs>
        <g class="ob-ascent__envelope"><path d="M100 184C92 172 26 150 22 92 18 40 58 8 100 8s82 32 78 84c-4 58-70 80-78 92Z" fill="url(#obLatex)"/><ellipse cx="72" cy="58" rx="13" ry="22" fill="#fff" opacity=".7" transform="rotate(24 72 58)"/></g>
        <path d="M100 184V236M72 262 96 306M128 262 104 306" stroke="#cfe2ee" stroke-width="1.6" fill="none"/>
        <path d="M66 262Q100 214 134 262Z" fill="#ec3575"/>
        <rect x="86" y="306" width="28" height="24" rx="3" fill="#0a5677"/><rect x="86" y="306" width="28" height="6" rx="2" fill="#ff7ba8"/>
      </svg>
      <p class="ob-ascent__alt" aria-hidden="true"><span data-alt>100,000</span><small>ft</small></p>
      <div class="container ob-ascent__text">
        <h2 id="ob-ascent-title">Real payloads.<br>Real flight.</h2>
        <div class="ob-actions">${ui.btn(ctx, { label: 'Space Team · grades 9–12', href: 'space-team.html' })}<a class="ob-link" href="skylab.html">Skylab · grades 4–8</a></div>
      </div>
    </div>
  </section>`;
}

function home(ctx, p) {
  const { ui, org, scrimmage: s } = ctx;
  const team = ctx.pages.find((x) => x.slug === 'our-staff-and-leadership').groups.flatMap((g) => g.people);
  const day = new Date(s.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' });
  const hours = s.hours.replace(/:00/g, '').replace(' to ', '–');
  const programs = [
    { name: 'Summer camps', meta: 'Grades 1–9', href: 'summer-programs.html', img: 'lunar-arena' },
    { name: 'After-school classes', meta: 'Grades 7–12', href: 'programs.html?type=afterschool', img: 'printed-robot' },
    { name: 'FIRST LEGO League', meta: 'Ages 4 – grade 8', href: 'programs.html?type=fll', img: 'fll-table-laptop' },
    { name: 'Math tutoring', meta: 'Grades 2–12', href: 'math-tutoring.html', graphic: 'math' },
    { name: 'Space Research Team', meta: 'Grades 9–12', href: 'space-team.html', img: 'balloon-launch', pos: '50% 30%' },
  ];
  const involved = [
    { title: 'Volunteer', href: 'volunteer.html', img: 'mission-team' },
    { title: 'Donate', href: 'donate.html', img: 'fll-award-crowd' },
    { title: 'Bring us to your school', href: 'contract-services.html', img: 'contract-classroom' },
  ];
  return html`
  <section class="ob-hero">
    <div class="container ob-hero__inner">
      <div class="ob-hero__text">
        <p class="ob-hero__hello">${org.welcome}</p>
        <h1 class="ob-hero__title"><span class="ob-hero__line">STEM is for</span> <em>everyone.</em></h1>
        <p class="ob-hero__lead">Hands-on robotics, engineering and space science for ages&nbsp;4 through 12th&nbsp;grade.</p>
        <div class="ob-actions">${ui.btn(ctx, { label: 'Explore programs', href: 'programs.html', size: 'lg' })}<a class="ob-link" href="register.html">Register</a></div>
      </div>
      ${heroOrbit(ctx)}
    </div>
  </section>

  <section class="ob-next" aria-labelledby="ob-next-title">
    <div class="container">
      <div class="ob-next__inner" data-reveal>
        <div class="ob-next__info">
          <h2 class="ob-next__title" id="ob-next-title">${s.title}</h2>
          <p class="ob-next__facts">${[`${s.dayLabel.slice(0, 3)}, ${day}`, hours, 'Rockville', `${s.price} per team`].map((t) => html`<span class="nowrap">${t}</span>`).reduce((acc, x) => html`${acc} · ${x}`)}</p>
          <div class="ob-actions">${ui.btn(ctx, { label: 'Register your team', href: s.register })}<a class="ob-link" href="${s.slug}">Details</a></div>
        </div>
        ${ui.countdown(ctx, s.start, { cls: 'countdown--big' })}
      </div>
    </div>
  </section>

  <section class="section section--plain ob-programs" aria-labelledby="ob-programs-title">
    <div class="container">
      <div class="ob-row" data-reveal><h2 class="section__title" id="ob-programs-title">Programs</h2><a class="ob-link" href="programs.html">All ${ctx.programs.length} programs</a></div>
      <ol class="ob-plist" data-reveal>${programs.map((m) => html`<li><a href="${m.href}">
        <span class="ob-plist__name">${m.name}</span>
        <span class="ob-plist__meta">${m.meta}</span>
        <span class="ob-plist__img">${m.graphic ? ui.graphic(m.graphic) : ui.img(ctx, m.img, { alt: '', pos: m.pos })}</span>
      </a></li>`)}</ol>
    </div>
  </section>

  ${ascent(ctx)}

  <section class="section section--plain ob-statement">
    <div class="container" data-reveal>
      <p class="ob-statement__text">At STEM Space, we prioritize the <em>process over product</em> — fostering independence, creativity, and resilience in every learner.</p>
      <a class="ob-link" href="mission.html">Our mission</a>
    </div>
  </section>

  <section class="section section--plain ob-crew" aria-labelledby="ob-crew-title">
    <div class="container">
      <div class="ob-row" data-reveal><h2 class="section__title" id="ob-crew-title">The crew</h2><a class="ob-link" href="our-staff-and-leadership.html">Meet everyone</a></div>
      <ul class="ob-crew__grid">${team.map((m) => html`<li data-reveal><a href="our-staff-and-leadership.html#${m.name.toLowerCase().replace(/[^a-z]+/g, '-')}"><span class="ob-crew__photo">${ui.img(ctx, m.img, { alt: '' })}</span><strong>${m.name}</strong></a></li>`)}</ul>
    </div>
  </section>

  <section class="section section--quote ob-quote"><div class="container">${ui.quote(ctx, p.quote)}</div></section>

  <section class="section section--plain ob-tx" aria-labelledby="ob-tx-title">
    <div class="container">
      <div class="ob-row" data-reveal><h2 class="section__title" id="ob-tx-title">News</h2><a class="ob-link" href="${org.instagram.url}" target="_blank" rel="noopener">${org.instagram.handle}<span class="sr-only"> on Instagram (opens in a new tab)</span></a></div>
      <ol class="ob-tx__grid">${ctx.banners.map((b, i) => html`<li data-reveal><a class="ob-tx__card" href="${b.href}">
        <span class="ob-tx__media">${ui.img(ctx, b.img, { alt: '', cls: `ob-tx__img ob-tx__img--${i + 1}` })}</span>
        <strong>${b.text}</strong>
      </a></li>`)}</ol>
    </div>
  </section>

  <section class="section section--plain ob-partners" aria-labelledby="ob-partners-title">
    <div class="container">
      <div class="ob-row" data-reveal><h2 class="section__title" id="ob-partners-title">Where we teach</h2></div>
      ${launchMap(ctx)}
      ${ui.partners(ctx, { cls: 'ob-partner-list' })}
    </div>
  </section>

  <section class="section section--plain ob-involved" aria-labelledby="ob-involved-title">
    <div class="container">
      <div class="ob-row" data-reveal><h2 class="section__title" id="ob-involved-title">Get involved</h2></div>
      <ul class="ob-involved__grid">${involved.map((x) => html`<li data-reveal><a href="${x.href}"><span class="ob-involved__media">${ui.img(ctx, x.img, { alt: '' })}</span><strong>${x.title}</strong></a></li>`)}</ul>
    </div>
  </section>`;
}

export default {
  id: 'orbit',
  name: 'Orbit',
  tagline: 'Deep space, with restraint',
  summary: 'A night sky built around the logo’s orbit and rocket: the logo assembles itself, a live countdown to the next event, a dotted map of every program site and real payload photography — with plain, confident type and no gimmicks.',
  themeColor: '#050E1A',
  iconWeight: 'regular',
  preload: ['archivo-latin-standard-normal.woff2', 'inter-latin-wght-normal.woff2'],
  header: (ctx) => header(ctx, { cls: 'ob-header', logo: 'white', logoHtml: animatedLogo(), drawerExtra: drawerCard(ctx) }),
  footer: (ctx) => footer(ctx, { cls: 'ob-footer', logo: 'white', brandLogo: false, top: html`<div class="ob-horizon"><a class="ob-rise" href="index.html" aria-label="STEM Space — home" data-reveal>${animatedLogo('ob-logo--xl')}</a></div>` }),
  pageHero,
  ui: { graphic, countdown, mapEmbed: (ctx) => homeMap(ctx) },
  pages: { home },
};

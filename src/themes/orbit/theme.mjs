// ORBIT — deep space, drawn with restraint: a night sky, the logo's orbit and
// rocket at full scale, honest photography and plain, confident type.
import fs from 'node:fs';
import { html, raw, cx, esc, isRaw } from '../../lib/html.mjs';
import { icon, glyph } from '../../lib/icons.mjs';
import { header, footer } from '../../lib/chrome.mjs';
import { pageHero as basePageHero } from '../../lib/pages.mjs';
import { graphic as baseGraphic } from '../../lib/ui.mjs';
import { animatedLogo } from './logo.mjs';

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
  return html`<a class="ob-drawercard" href="${s.slug}"><span class="ob-label">Next event</span>${ui.countdown(ctx, s.start)}<strong>${s.shortTitle}</strong><span>${s.dayLabel}, ${s.date}</span></a>`;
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
    <p class="ob-next__label">Next event starts in</p>
    ${ui.countdown(ctx, s.start)}
    <p class="ob-clockcard__what"><strong>${s.shortTitle}</strong><span>${s.dayLabel}, ${s.date} · ${s.hours}</span></p>
    ${ui.btn(ctx, { label: 'Register your team', href: s.register, cls: 'btn--block' })}
    <p class="ob-next__open">Registration is open</p>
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
        ${o.eyebrow ? html`<p class="eyebrow">${o.eyebrow}</p>` : ''}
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

function home(ctx, p) {
  const { ui, org, scrimmage: s } = ctx;
  const team = ctx.pages.find((x) => x.slug === 'our-staff-and-leadership').groups.flatMap((g) => g.people);
  const missions = [
    { cls: 'ob-m--summer', kicker: 'Summer · Grades 1–9', title: 'Summer Enrichment', text: 'Week-long robotics, engineering, maker, 3D printing and space research camps across four Maryland locations.', img: 'lunar-arena', href: 'summer-programs.html', meta: '$325/week · 8:30am–4:00pm' },
    { cls: 'ob-m--fll', kicker: 'After-school · Pre-K–12', title: 'Classes & FIRST LEGO League teams', text: 'Game Development with Godot 4, CAD with Onshape, and FLL Discover, Explore & Challenge teams.', img: 'fll-table-laptop', href: 'programs.html?type=fll', meta: 'Spring season starts Feb 27, 2027' },
    { cls: 'ob-m--math', kicker: 'Year-round · Grades 2–12', title: 'Math Tutoring', text: 'Virtual one-on-one tutoring and SAT/ACT math prep.', graphic: 'math', href: 'math-tutoring.html', meta: '$55 per session' },
    { cls: 'ob-m--space', kicker: 'High school · Grades 9–12', title: 'Space Research Team', text: 'Design a payload for a real high-altitude research balloon, in partnership with the Maryland Space Grant.', img: 'balloon-launch', pos: '50% 30%', href: 'space-team.html', meta: 'Fall 2026 balloon mission' },
  ];
  const steps = [
    ['T−3', 'Design', '3D modeling, electronics, sensors and payload design.'],
    ['T−2', 'Build', 'Work as a team to build a real scientific experiment.'],
    ['T−1', 'Review', 'Present and defend the design to a panel of experts.'],
    ['T−0', 'Launch', 'Fly on a high-altitude research balloon in Fall 2026.'],
  ];
  return html`
  <section class="ob-hero">
    <div class="ob-hero__sky" aria-hidden="true"></div>
    <div class="container ob-hero__inner">
      <div class="ob-hero__text">
        <p class="ob-telemetry"><span class="ob-telemetry__lead">${org.welcome}</span><span class="ob-telemetry__row" aria-hidden="true"><span>${org.home.locality}, ${org.home.region}</span><span>${org.home.lat.toFixed(4)}<span class="ob-deg">°</span>&#8239;N&nbsp;&nbsp;${Math.abs(org.home.lng).toFixed(4)}<span class="ob-deg">°</span>&#8239;W</span></span></p>
        <h1 class="ob-hero__title"><span class="caps">STEM</span> is for <em class="ob-accent">everyone.</em></h1>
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

  <section class="ob-next" aria-labelledby="ob-next-title">
    <div class="container">
      <div class="ob-next__inner" data-reveal>
        <div class="ob-next__main">
          <p class="ob-next__kicker">Next event · ${s.edition}</p>
          <h2 id="ob-next-title" class="ob-next__title">${s.title}</h2>
          <p class="ob-next__tag">${s.tagline} ${s.audience}.</p>
          <dl class="ob-next__facts">
            <div><dt>When</dt><dd>${s.dayLabel}, ${s.date}<span>${s.hours}</span></dd></div>
            <div><dt>Where</dt><dd>${s.venue}<span>${s.address}</span></dd></div>
            <div><dt>Cost</dt><dd>${s.price} ${s.priceUnit}<span>${s.scarcity}</span></dd></div>
          </dl>
          <div class="ob-next__actions">${ui.btn(ctx, { label: 'Register your team', href: s.register })}<a class="ob-link" href="${s.slug}">Event details ${icon('arrow-right', { size: 16 })}</a><a class="ob-link ob-link--quiet" href="${ctx.root}assets/files/rockville-robotics-scrimmage-2026.ics">${icon('calendar', { size: 16 })} Add to calendar</a></div>
        </div>
        <div class="ob-next__clock">
          <p class="ob-next__label">Starts in</p>
          ${ui.countdown(ctx, s.start)}
          <p class="ob-next__open">Registration is open</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section section--plain ob-missions">
    <div class="container">
      <header class="section__head ob-head" data-reveal><p class="eyebrow">Programs</p><h2 class="section__title">Choose your mission</h2><p class="section__intro">Hands-on, small-group STEM for ages 4 through 12th grade — in person in Anne Arundel County and beyond, and online.</p></header>
      <ol class="ob-index">${missions.map((m) => html`<li data-reveal><a class="ob-index__row" href="${m.href}">
        <span class="ob-index__media">${m.graphic ? ui.graphic(m.graphic) : ui.img(ctx, m.img, { alt: '', pos: m.pos })}</span>
        <span class="ob-index__head"><span class="ob-label">${m.kicker}</span><strong>${m.title}</strong></span>
        <span class="ob-index__body"><span class="ob-index__text">${m.text}</span><span class="ob-index__meta">${m.meta}</span></span>
        <span class="ob-index__go" aria-hidden="true">${icon('arrow-right', { size: 22 })}</span>
      </a></li>`)}</ol>
      <p class="ob-more" data-reveal><a class="ob-link" href="programs.html">Browse all ${ctx.programs.length} programs ${icon('arrow-right', { size: 16 })}</a></p>
    </div>
  </section>

  <section class="section section--deep ob-research">
    <div class="ob-research__bg" aria-hidden="true">${ui.img(ctx, 'balloon-launch', { alt: '', pos: '50% 30%' })}</div>
    <div class="container ob-research__inner">
      <div class="ob-research__text" data-reveal>
        <h2 class="section__title">Real payloads. Real flight.</h2>
        <p class="lede">Join a real aerospace project launching in Fall 2026 on a high-altitude research balloon led by experienced researchers and instructors.</p>
        <ol class="ob-flight">${steps.map(([n, t, d], i) => html`<li class="${cx('ob-flight__step', i === steps.length - 1 && 'ob-flight__step--launch')}"><span class="ob-flight__node" aria-hidden="true">${i === steps.length - 1 ? icon('rocket', { size: 16 }) : ''}</span><span class="ob-flight__t">${n}</span><strong>${t}</strong><span class="ob-flight__d">${d}</span></li>`)}</ol>
        <div class="btn-row">${ui.btn(ctx, { label: 'Space Team · grades 9–12', href: 'space-team.html' })}<a class="ob-link" href="skylab.html">Skylab Workshop · grades 4–8 ${icon('arrow-right', { size: 16 })}</a></div>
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
        <p class="eyebrow">Our mission</p>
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
        <div class="btn-row">${ui.btn(ctx, { label: 'Join a team', href: 'programs.html?type=fll' })}<a class="ob-link" href="fll-team-support.html">Coach resources ${icon('arrow-right', { size: 16 })}</a></div>
      </div>
    </div>
  </section>

  <section class="section section--plain ob-crew">
    <div class="container">
      <header class="section__head ob-head ob-head--center" data-reveal><h2 class="section__title">Meet the crew</h2><p class="section__intro">Educators, an aerospace engineer at Kennedy Space Center, and university and high school students with strong STEM backgrounds.</p></header>
      <ul class="ob-crew__grid">${team.map((m) => html`<li data-reveal><a href="our-staff-and-leadership.html#${m.name.toLowerCase().replace(/[^a-z]+/g, '-')}"><span class="ob-crew__photo">${ui.img(ctx, m.img, { alt: '' })}</span><strong>${m.name}</strong><span>${m.role}</span></a></li>`)}</ul>
    </div>
  </section>

  <section class="section section--tint ob-tx" aria-labelledby="ob-tx-title">
    <div class="container">
      <header class="section__head ob-head ob-head--split" data-reveal>
        <h2 class="section__title" id="ob-tx-title">News from the STEM Space</h2>
        <a class="ob-ig" href="${org.instagram.url}" target="_blank" rel="noopener">${icon('instagram')}<span>${org.instagram.handle}</span><span class="sr-only"> (opens in a new tab)</span></a>
      </header>
      <ol class="ob-tx__grid">${ctx.banners.map((b, i) => html`<li data-reveal><a class="ob-tx__card" href="${b.href}">
        <span class="ob-tx__media">${ui.img(ctx, b.img, { alt: '', cls: `ob-tx__img ob-tx__img--${i + 1}` })}</span>
        <span class="ob-tx__body"><strong>${b.text}</strong><em>${b.cta}${icon('arrow-right', { size: 16 })}</em></span>
      </a></li>`)}</ol>
    </div>
  </section>

  <section class="section section--quote ob-quote"><div class="container">${ui.quote(ctx, p.quote)}</div></section>

  <section class="section section--plain ob-partners">
    <div class="container ob-partners__inner">
      <header class="section__head ob-head" data-reveal><h2 class="section__title">Built with Maryland’s STEM community</h2><p class="section__intro">Where our students learn, build and fly — from a church hall in Pasadena to a college lab and a statewide space-grant mission.</p></header>
      ${launchMap(ctx)}
      ${ui.partners(ctx, { cls: 'ob-partner-list' })}
    </div>
  </section>

  <section class="section section--plain ob-involved">
    <div class="container">
      <header class="section__head ob-head" data-reveal><h2 class="section__title">Help more kids reach orbit</h2></header>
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
  tagline: 'Deep space, with restraint',
  summary: 'A night sky built around the logo’s orbit and rocket: the logo assembles itself, a live countdown to the next event, a dotted map of every program site and real payload photography — with plain, confident type and no gimmicks.',
  themeColor: '#050E1A',
  iconWeight: 'regular',
  preload: ['space-grotesk-latin-wght-normal.woff2', 'inter-latin-wght-normal.woff2'],
  header: (ctx) => header(ctx, { cls: 'ob-header', logo: 'white', logoHtml: animatedLogo(), drawerExtra: drawerCard(ctx) }),
  footer: (ctx) => footer(ctx, { cls: 'ob-footer', logo: 'white', brandLogo: false, top: html`<div class="ob-horizon"><a class="ob-rise" href="index.html" aria-label="STEM Space — home" data-reveal>${animatedLogo('ob-logo--xl')}</a></div>` }),
  pageHero,
  ui: { graphic, mapEmbed: (ctx) => homeMap(ctx) },
  pages: { home },
};

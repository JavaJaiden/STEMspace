// Review hub: presents the three design versions side by side.
// mode 'site'     → full HTML document for /docs/index.html (GitHub Pages)
// mode 'artifact' → page content only (the artifact host adds the document skeleton)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc } from './lib/html.mjs';
import { fingerprint } from './lib/assets.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const DIRECTIONS = {
  orbit: {
    mood: 'Deep space, drawn with restraint',
    bestFor: 'Leading with what makes STEM Space unique: real space research, robotics competitions and big ambitions.',
    type: 'Archivo set wide for headlines and numbers (it echoes the logo’s extended letters) · Inter for everything else',
    color: 'Deep-space navy with the logo’s pink orbit; hairlines instead of glows; brand blue lifted for contrast on dark',
    photo: 'Photos as planets, lit from one side and ringed by the logo’s orbit; justified gallery rows; cinematic tinted portraits for quotes',
    moves: ['A system of STEM Space worlds: the home planet turns from one program photo to the next while photo moons and the logo’s rocket orbit it, and every page’s photo is a planet of its own', 'A research balloon climbs to 100,000 ft as you scroll: the sky goes black, the Earth curves away, the altimeter counts', 'A launch-clock countdown whose digits roll like an odometer, pill buttons the logo’s orbit swings round, the logo assembling itself and rising over a planet’s horizon, and a dotted map of every site'],
    chosen: true,
    swatches: ['#050E1A', '#0B1E31', '#005E80', '#46B3E0', '#EC3575', '#FF7BA8'],
  },
  launchpad: {
    mood: 'Bright, friendly, confident — the flyers, grown up',
    bestFor: 'Parents of younger kids who want to find the right camp or class fast and register.',
    type: 'Poppins throughout (the typeface on every STEM Space flyer)',
    color: 'White canvas, STEM Space blue panels, pink pills and tilted ribbons',
    photo: 'Thick blue frames with pink offset shadows and sticker labels, like the flyers',
    moves: ['“Find a program” quick search in the hero', 'Category tiles with flyer stickers, a tilted pink event ribbon with a live countdown', 'Quotes as duotone framed photos, logo confetti, and pages that spring into place'],
    swatches: ['#FFFFFF', '#F4F7FA', '#005E80', '#00445D', '#EC3575', '#D9296A'],
  },
  blueprint: {
    mood: 'Editorial, precise, credible — an engineering journal',
    bestFor: 'Schools, partners, funders and families of older students (CAD, game development, Space Team).',
    type: 'Archivo at extra-wide widths (echoing the logo) · IBM Plex Mono annotations',
    color: 'Warm paper with a blueprint grid, ink navy, pink used like a red pen',
    photo: 'Crop marks, numbered figure captions and technical callouts',
    moves: ['Numbered program index you can filter like a table of contents', 'Event datasheet with a countdown and spec rows', 'Portraits printed as numbered plates, red-pen annotations, and pages that wipe in like a new sheet'],
    swatches: ['#F5F2EA', '#ECE6D8', '#0B2A3B', '#005E80', '#EC3575', '#C01C57'],
  },
};

const IMPROVEMENTS = [
  ['Program finder', 'All 18 programs filterable by type and age/grade, with price, schedule and location on every card — the live site only has nested menus.'],
  ['One place to register', 'A new Register page routes families to the right form: summer, after-school, FLL teams, Space Team, tutoring or the scrimmage.'],
  ['Flyers turned into real pages', 'Details that only lived inside flyer images (the Rockville scrimmage, Explore/Discover seasons, Game Dev’s “not Chromebook-compatible”) are now readable, searchable text. The flyers are still there to view and download.'],
  ['Live event countdown', 'The 3rd Annual Rockville Robotics Scrimmage (Nov 22, 2026) gets a countdown, an add-to-calendar file and a full event page.'],
  ['Every camp shows when & where', 'Each camp page now lists its 2026 weeks and locations, pulled from the summer schedule, beside a sticky price-and-register card.'],
  ['A logo rebuilt from scratch', 'The only logo file was a 197×100 px screenshot. Every letter, the rocket, the orbit and the stars were redrawn as clean geometry fitted to the largest copy on your site (95% overlap with the original), sharp at any size, in color, white and navy, plus a rocket app icon.'],
  ['Pages that move like an app', 'Smooth page-to-page transitions (a program card’s photo glides into the next page’s header), headlines that rise word by word, and sections that cascade in, all switched off for visitors who prefer reduced motion.'],
  ['Quotes with real history', 'Each inspirational quote now sits on a public-domain portrait: Tesla in his Colorado Springs lab, Edison with his phonograph, Mary Jackson at NASA Langley and more, credited and licence-checked.'],
  ['Donate page that can take a gift', 'The live Donate page is empty. The new one shows your 501(c)(3) status and EIN, real impact figures and four ways to give, and is ready for an online giving link.'],
  ['Trust details', 'Partners and venues named on your site, a footer with nonprofit status, plus a privacy notice and an accessibility statement.'],
  ['Photo gallery', 'Forty-plus photos grouped by program (FIRST LEGO League, summer camps, space research, classrooms), each with a real description.'],
  ['Hidden pages surfaced', 'Donate, FAQ, Contract Services and two past-event pages existed but weren’t linked. They’re now in the navigation, footer or events archive.'],
  ['Accessible by default', 'Meaningful alt text instead of “Picture”, keyboard-friendly menus, skip link, focus states, reduced-motion support and AA contrast.'],
  ['Fast & search-friendly', '2.7 MB of optimized WebP images (down from ~15 MB), self-hosted fonts, no frameworks, plus page descriptions and structured data for programs, events and FAQs.'],
  ['Same URLs', 'Every page keeps its current file name (math-tutoring.html, skylab.html…), so existing links, QR codes and search results keep working. Each version also ships a sitemap, robots file, web manifest and a friendly 404 page.'],
];

// Peers, as observed on Nov 7, 2026 (homepage plus 6–10 key pages each): six
// Maryland STEM nonprofits, the Maryland Science Center, and the nearest Code
// Ninjas, the kind of camp business families compare against.
const PEERS = [
  ['FIRST Chesapeake', 'https://www.firstchesapeake.org'], ['Digital Harbor Foundation', 'https://digitalharbor.org'], ['Code in the Schools', 'https://www.codeintheschools.org'],
  ['growingSTEMS', 'https://growingstems.org'], ['Discovery Center at Water’s Edge', 'https://discoverycentermd.org'], ['BUGSS', 'https://bugssonline.org'],
  ['Maryland Science Center', 'https://www.mdsci.org/educational-programs/camp-msc/'], ['Code Ninjas Hanover', 'https://www.codeninjas.com/locations/en-us/md/hanover/coding-school-453.html'],
];
// [feature, STEM Space redesign, ...peers]: 2 = has it, 1 = partly, 0 = not seen
const PEER_ROWS = [
  ['Filter every program by age and type', 2, 0, 0, 0, 0, 0, 0, 1, 0],
  ['Price, schedule and place on every program', 2, 2, 1, 2, 2, 2, 1, 2, 0],
  ['Staff-to-student ratio stated', 2, 0, 0, 0, 1, 0, 0, 0, 0],
  ['One place to register for anything', 2, 0, 0, 2, 2, 0, 0, 0, 1],
  ['Event page with countdown and calendar file', 2, 0, 0, 0, 0, 0, 0, 0, 0],
  ['Staff bios with photos', 2, 0, 1, 1, 1, 0, 1, 1, 0],
  ['Photo gallery', 2, 0, 0, 0, 0, 2, 1, 1, 0],
  ['Partners or sponsors named', 2, 1, 2, 2, 2, 2, 2, 1, 0],
  ['501(c)(3) status and EIN shown', 2, 2, 2, 1, 1, 1, 1, 2, 0],
  ['Privacy policy', 2, 2, 2, 0, 2, 0, 0, 0, 0],
  ['Accessibility statement', 2, 0, 0, 2, 0, 0, 0, 2, 0],
  ['A switch to pause motion', 2, 0, 0, 0, 0, 0, 0, 2, 0],
  ['Coach and team resource library', 2, 2, 0, 0, 0, 0, 0, 0, 0],
  ['Camp-day logistics (drop-off, pickup, meds, sick days)', 1, 0, 0, 1, 1, 1, 0, 2, 0],
  ['Online giving with amounts or monthly gifts', 1, 2, 2, 2, 1, 1, 0, 1, 0],
  ['Sponsorship levels with amounts', 0, 0, 0, 0, 2, 2, 2, 1, 0],
  ['Family and student testimonials', 0, 0, 0, 2, 0, 0, 0, 0, 2],
  ['Refund and cancellation policy', 2, 0, 0, 0, 2, 1, 0, 2, 0],
  ['Child-safety or background-check statement', 0, 0, 0, 0, 0, 1, 1, 1, 1],
  ['Press coverage', 0, 0, 0, 2, 1, 2, 0, 0, 1],
  ['Annual or impact report', 0, 2, 1, 0, 0, 0, 0, 0, 0],
];

const NOTES = [
  ['The live Donate page has no way to give', 'thestemspace.org/donate.html is just a heading. The new Donate page offers giving by email until you add an online giving link (Zeffy is free for nonprofits; Givebutter, PayPal Giving Fund or a Stripe Payment Link also work). Paste it into org.links.donateOnline and every Donate button switches over.'],
  ['Confirm the nonprofit line', 'IRS records list “Stem Space”, care of Ryan Rich, Pasadena MD, as a 501(c)(3) public charity (EIN 33-4321438, ruling June 2025). The footer and Donate page now say so; confirm the wording before launch. The street address in that record isn’t published.'],
  ['Confirm the refund policy', 'Every registration form already states one: no refunds for cancellations within 4 weeks of the session start date, for voluntary withdrawal, or for removal due to behavior. The FAQ now says the same, so families see it before they start. Confirm it reads the way you want.'],
  ['Say whether financial aid exists', 'None of the Maryland peers explain scholarships or sliding-scale fees well. If STEM Space can offer any, a single line on program pages would set it apart.'],
  ['Review the privacy and accessibility drafts', 'Both pages describe this website exactly as built (no analytics cookies; JotForm, Setmore, Google Forms and Maps as third parties). Update them if you add analytics or change form providers.'],
  ['Dead “Register Here” button', 'On FIRST LEGO League Competition Team the button had no link. It now goes to your FLL team registration form; point it elsewhere if registration is closed.'],
  ['“Click below to continue to registration” with nothing below', 'The Space Team page promised a button that didn’t exist. It now links to your existing store product, “Space Research for Highschool Students”.'],
  ['Summer dates have passed', 'Summer Programs still lists June–August 2026 weeks. The structure is ready for 2027 — just the dates and locations change.'],
  ['FLL Explore schedule conflict', 'The page says Saturdays 1PM–2:30PM; the flyer says 1–3 PM. Both are shown as they appear — pick one.'],
  ['Space Team location conflict', 'The page says Anne Arundel Community College CALT Building; the flyer says “Severna Park area, location to be announced.”'],
  ['Who founded STEM Space?', 'The 2026 summer flyer says “founded by Ryan Rich… and Ryan Schrenk”; the staff page lists Ryan Rich, Owen Coffee and Kit Kellam as Founders. The flyer is kept as-is.'],
  ['Outdated hidden pages', 'The hidden FAQ and Summer Camps pages describe 2025 camps ($275, 9am–2pm, 1:3 ratio). They’re kept as clearly-labeled archives, and a new FAQ answers with current 2026 details.'],
  ['Forms need a destination', 'Weebly’s contact and newsletter forms only work on Weebly. In the redesign they open the visitor’s email app until you add a form endpoint (e.g. Formspree or a JotForm). JotForm registrations, Setmore booking and the volunteer Google Form work as-is.'],
  ['Collect a few testimonials', 'Code in the Schools attributes quotes to a parent, students, an alum, an instructor and a partner, and Code Ninjas leads with parent quotes. STEM Space has none yet; three to five short quotes (with permission) would slot into the home and program pages.'],
  ['Say how staff are screened', 'FIRST Chesapeake states its coach screening; Annapolis Makerspace publishes a minors policy. The FAQ now explains photo consent, but nothing says whether staff and volunteers are background-checked. One line would reassure parents.'],
  ['Finish the camp-day answers', 'The FAQ now restates your forms’ rules on sick days, medication, pickup ID, walking or biking home and photo consent. Still unanswered: drop-off and pickup windows, what happens on a late pickup, and whether there’s before- or after-care. The Maryland Science Center answers all three.'],
  ['Discounts, waitlists and payment plans', 'growingSTEMS states a waitlist and lets families pay in installments; the Science Center has an early-bird price. If STEM Space offers any of these (sibling or early-bird pricing, a waitlist, a payment plan), say so on the program pages.'],
  ['Sponsorship levels', 'growingSTEMS, the Discovery Center and BUGSS publish sponsor levels with dollar amounts and perks. A short sponsor section on the Donate page would make it easier for a local company to say yes.'],
  ['Press and awards', 'Code in the Schools and the Discovery Center list their press coverage. Send links to any articles or awards; the FLL team’s Robot Performance Award is already on its page.'],
];

function cov() {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/coverage.json'), 'utf8')); } catch { return null; }
}

function inlineLogo() {
  const svg = fs.readFileSync(path.join(ROOT, 'docs/assets/brand/stem-space-logo.svg'), 'utf8');
  return svg.replace(/fill="(#[0-9A-F]{6})"/g, (m, c) => (c === '#EC3575' ? m : 'fill="currentColor"')).replace('<svg ', '<svg class="hub-logo" ').replace('role="img" aria-labelledby="t"><title id="t">STEM Space</title>', 'role="img" aria-label="STEM Space">');
}

export function buildHub({ themes, pages, mode = 'site' }) {
  const c = cov();
  const order = ['orbit', 'launchpad', 'blueprint'].filter((id) => themes.some((t) => t.id === id));
  const T = Object.fromEntries(themes.map((t) => [t.id, t]));
  const total = pages.length;
  const covRow = (id) => {
    const r = c?.themes?.[id];
    if (!r) return '<td colspan="6">Run <code>npm run check</code> to generate</td>';
    return `<td>${r.pages}</td><td>${r.text[0]} / ${r.text[1]}</td><td>${r.images[0]} / ${r.images[1]}</td><td>${r.links[0]} / ${r.links[1]}</td><td>${r.nav[0]} / ${r.nav[1]}</td><td class="${r.missing.length ? 'bad' : 'ok'}">${r.missing.length === 0 ? 'None' : r.missing.length}</td>`;
  };
  const sumText = c ? Object.values(c.themes)[0].text : [0, 0];
  const sumImg = c ? Object.values(c.themes)[0].images : [0, 0];
  const keyPages = [['Home', 'index'], ['Programs', 'programs'], ['Summer', 'summer-programs'], ['A camp', 'maker-camp'], ['Space Team', 'space-team'], ['Event', 'fll-scrimmage-and-workshop'], ['Staff', 'our-staff-and-leadership'], ['Contact', 'contact']];
  const groups = [
    ['Main pages', ['index', 'programs', 'register', 'mission', 'our-staff-and-leadership', 'gallery', 'contact', 'volunteer', 'donate', 'faq']],
    ['Programs', ['math-tutoring', 'game-development-class', 'cad-class', 'first-lego-league-competition-team', 'first-lego-league-explore-team', 'first-lego-league-discover-team', 'space-team', 'contract-services']],
    ['Summer camps & workshops', ['summer-programs', 'maker-camp', 'robotics-camp-jr', 'robotics-camp', '48robotics-camp', 'engineering-camp', '48engineering-camp', 'lego-robotics-camp', '3d-printing-camp', 'fllworkshop', 'skylab']],
    ['Events & resources', ['stem-events', 'fll-scrimmage-and-workshop', 'fll-team-support', 'first-lego-league-interest-night', 'summer-camps']],
    ['Registration forms', ['summerregistration', 'campregistration', 'afterschool-courses-register', 'jenkinsrobotics', 'fllscrimmageregister']],
    ['Policies & system pages', ['privacy', 'accessibility', '404']],
  ];
  const bySlug = Object.fromEntries(pages.map((p) => [p.slug, p]));
  const label = (p) => (p.slug === 'index' ? 'Home' : p.title.replace(/!$/, ''));

  const cards = order.map((id, i) => {
    const t = T[id]; const d = DIRECTIONS[id];
    return `<article class="dir" id="${id}">
      <a class="dir__shots" href="${id}/index.html" aria-label="Open the ${esc(t.name)} version">
        <img class="dir__desk" src="${fingerprint(`assets/hub/${id}-desktop.webp`)}" width="1600" height="1000" alt="${esc(t.name)} homepage on a laptop-sized screen" loading="${i ? 'lazy' : 'eager'}">
        <img class="dir__phone" src="${fingerprint(`assets/hub/${id}-mobile.webp`)}" width="600" height="1300" alt="${esc(t.name)} homepage on a phone" loading="${i ? 'lazy' : 'eager'}">
      </a>
      <div class="dir__body">
        <p class="dir__n">Direction ${String.fromCharCode(65 + i)}${d.chosen ? ' · <strong class="dir__chosen">Chosen</strong>' : ''}</p>
        <h3 class="dir__name">${esc(t.name)}</h3>
        <p class="dir__tag">${esc(t.tagline)}</p>
        <p class="dir__sum">${esc(t.summary)}</p>
        <ul class="dir__moves">${d.moves.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
        <div class="dir__sw" role="img" aria-label="Palette: ${d.swatches.join(', ')}">${d.swatches.map((s) => `<span style="background:${s}" title="${s}"></span>`).join('')}</div>
        <div class="dir__actions">
          <a class="hbtn hbtn--primary" href="${id}/index.html">Open ${esc(t.name)}<span aria-hidden="true">→</span></a>
        </div>
        <p class="dir__pages">${keyPages.map(([l, s]) => `<a href="${id}/${s}.html">${l}</a>`).join('')}</p>
      </div>
    </article>`;
  }).join('\n');

  const compareRows = [['Mood', 'mood'], ['Best for', 'bestFor'], ['Typography', 'type'], ['Color', 'color'], ['Photography', 'photo']]
    .map(([l, k]) => `<tr><th scope="row">${l}</th>${order.map((id) => `<td>${esc(DIRECTIONS[id][k])}</td>`).join('')}</tr>`).join('');

  const index = groups.map(([g, slugs]) => `<div class="pidx__group"><h3>${esc(g)}</h3><ul>${slugs.filter((s) => bySlug[s]).map((s) => `<li><span class="pidx__name">${esc(label(bySlug[s]))}<code>${s}.html</code></span><span class="pidx__links">${order.map((id) => `<a href="${id}/${s}.html" aria-label="${esc(label(bySlug[s]))} in ${esc(T[id].name)}">${esc(T[id].name)}</a>`).join('')}</span></li>`).join('')}</ul></div>`).join('');

  const css = `
:root {
  /* Layout: a studio presentation — one column of large direction cards, then reference tables. */
  --bg: #f3f5f7; --surface: #ffffff; --ink: #0b2a3a; --muted: #55697a; --line: rgba(11, 42, 58, .13);
  --brand: #005e80; --accent: #c81e5b; --accent-fill: #d9296a; --chip: #e6eff3; --ok: #127a52; --logo-ink: #05577a;
  --f-display: "Poppins", "Segoe UI", system-ui, sans-serif; --f-body: "Archivo", system-ui, -apple-system, sans-serif; --f-mono: "IBM Plex Mono", ui-monospace, Menlo, monospace;
  color-scheme: light;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #0a1520; --surface: #0f1f2d; --ink: #e7f0f5; --muted: #9ab0bf; --line: rgba(255, 255, 255, .12); --brand: #46b3e0; --accent: #ff7ba8; --accent-fill: #d9296a; --chip: #15293a; --ok: #6fdcaf; --logo-ink: #ffffff; color-scheme: dark; } }
:root[data-theme="dark"] { --bg: #0a1520; --surface: #0f1f2d; --ink: #e7f0f5; --muted: #9ab0bf; --line: rgba(255, 255, 255, .12); --brand: #46b3e0; --accent: #ff7ba8; --accent-fill: #d9296a; --chip: #15293a; --ok: #6fdcaf; --logo-ink: #ffffff; color-scheme: dark; }
@font-face { font-family: "Poppins"; font-weight: 700; font-display: swap; src: url(assets/fonts/poppins-latin-700-normal.woff2) format("woff2"); }
@font-face { font-family: "Poppins"; font-weight: 800; font-display: swap; src: url(assets/fonts/poppins-latin-800-normal.woff2) format("woff2"); }
@font-face { font-family: "Archivo"; font-weight: 100 900; font-stretch: 62% 125%; font-display: swap; src: url(assets/fonts/archivo-latin-standard-normal.woff2) format("woff2"); }
@font-face { font-family: "IBM Plex Mono"; font-weight: 500; font-display: swap; src: url(assets/fonts/ibm-plex-mono-latin-500-normal.woff2) format("woff2"); }
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } * { transition: none !important; } }
body { margin: 0; background: var(--bg); color: var(--ink); font: 400 1rem/1.6 var(--f-body); -webkit-font-smoothing: antialiased; }
body::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 10; background: var(--bg); }
a { color: inherit; }
img { max-width: 100%; height: auto; display: block; }
h1, h2, h3 { font-family: var(--f-display); line-height: 1.1; letter-spacing: -0.025em; text-wrap: balance; margin: 0; }
p { margin: 0; text-wrap: pretty; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; border-radius: 4px; }
.wrap { max-width: 1200px; margin-inline: auto; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }
@media (min-width: 700px) { .wrap { padding-left: max(32px, env(safe-area-inset-left, 0px)); padding-right: max(32px, env(safe-area-inset-right, 0px)); } }
.mono { font-family: var(--f-mono); font-size: .76rem; letter-spacing: .08em; text-transform: uppercase; }
.top { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 5; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid var(--line); }
.top .wrap { display: flex; align-items: center; gap: 20px; min-height: 64px; padding-block: 8px; }
.hub-logo { height: 40px; width: auto; color: var(--logo-ink); flex: none; }
.top nav { margin-left: auto; display: flex; flex-wrap: wrap; gap: 4px 18px; }
.top nav a { text-decoration: none; font-weight: 600; font-size: .9rem; color: var(--muted); }
.top nav a:hover { color: var(--ink); }
@media (max-width: 720px) { .top nav { display: none; } }
.hero { padding-block: clamp(40px, 7vw, 96px) clamp(32px, 5vw, 64px); }
.hero .mono { color: var(--accent); }
.hero h1 { margin-top: 14px; font-size: clamp(2.2rem, 5vw + .6rem, 4.6rem); font-weight: 800; letter-spacing: -0.04em; max-width: 15ch; }
.hero__lead { margin-top: 20px; max-width: 64ch; font-size: clamp(1.05rem, .5vw + 1rem, 1.25rem); color: var(--muted); }
.facts { list-style: none; padding: 0; margin: 32px 0 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1px; background: var(--line); border: 1px solid var(--line); border-radius: 16px; overflow: hidden; }
.facts li { background: var(--surface); padding: 18px 20px; }
.facts li:last-child { grid-column: 1 / -1; }
@media (min-width: 900px) { .facts { grid-template-columns: repeat(5, minmax(0, 1fr)); } .facts li:last-child { grid-column: auto; } }
.facts strong { display: block; font: 800 1.9rem/1 var(--f-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.facts span { display: block; margin-top: 6px; color: var(--muted); font-size: .88rem; }
section { scroll-margin-top: 80px; }
.sec { padding-block: clamp(40px, 6vw, 80px); border-top: 1px solid var(--line); }
.sec__head { display: grid; gap: 10px; margin-bottom: clamp(24px, 3vw, 40px); max-width: 760px; }
.sec__head .mono { color: var(--accent); }
.sec__head h2 { font-size: clamp(1.7rem, 2vw + 1rem, 2.6rem); font-weight: 800; }
.sec__head p { color: var(--muted); font-size: 1.05rem; }
.dirs { display: grid; gap: clamp(28px, 4vw, 48px); }
.dir { display: grid; gap: clamp(20px, 3vw, 44px); align-items: center; padding: clamp(14px, 2vw, 22px); border-radius: 26px; background: var(--surface); border: 1px solid var(--line); }
@media (min-width: 980px) { .dir { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } }
.dir > * { min-width: 0; }
.dir__shots { position: relative; display: block; padding: 0 9% 7% 0; text-decoration: none; }
.dir__desk { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; object-position: top; border-radius: 14px; border: 1px solid var(--line); box-shadow: 0 24px 50px -30px rgba(0, 0, 0, .45); transition: transform .4s cubic-bezier(.2, .7, .2, 1); }
.dir__phone { position: absolute; right: 0; bottom: 0; width: 24%; aspect-ratio: 6 / 13; object-fit: cover; object-position: top; border-radius: 16px; border: 4px solid var(--ink); box-shadow: 0 20px 40px -20px rgba(0, 0, 0, .55); background: var(--surface); transition: transform .4s cubic-bezier(.2, .7, .2, 1); }
.dir__shots:hover .dir__desk { transform: translateY(-4px); }
.dir__shots:hover .dir__phone { transform: translateY(-8px) rotate(-1.5deg); }
.dir__body { display: grid; gap: 12px; padding: 6px clamp(4px, 1vw, 12px) 10px; align-content: start; }
.dir__n { font-family: var(--f-mono); font-size: .74rem; letter-spacing: .1em; text-transform: uppercase; color: var(--accent); }
.dir__chosen { padding: 2px 8px; border-radius: 999px; background: var(--accent); color: #fff; font-weight: 700; }
.dir__name { font-size: clamp(2rem, 2.4vw + 1rem, 2.9rem); font-weight: 800; letter-spacing: -0.04em; }
.dir__tag { font-weight: 700; color: var(--brand); }
.dir__sum { color: var(--muted); }
.dir__moves { margin: 4px 0 0; padding-left: 1.1em; display: grid; gap: 6px; }
.dir__moves li::marker { color: var(--accent); }
.dir__sw { display: flex; gap: 6px; margin-top: 4px; }
.dir__sw span { width: 30px; height: 30px; border-radius: 8px; border: 1px solid var(--line); }
.dir__actions { margin-top: 6px; }
.hbtn { display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 12px 22px; border-radius: 999px; font-weight: 700; text-decoration: none; }
.hbtn--primary { background: var(--accent-fill); color: #fff; }
.hbtn--primary:hover { filter: brightness(1.08); }
.dir__pages { display: flex; flex-wrap: wrap; gap: 6px; }
.dir__pages a { padding: 6px 11px; border-radius: 999px; background: var(--chip); font-size: .84rem; font-weight: 600; text-decoration: none; }
.dir__pages a:hover { background: var(--line); }
.tbl { overflow-x: auto; border: 1px solid var(--line); border-radius: 18px; background: var(--surface); }
table { width: 100%; border-collapse: collapse; min-width: 720px; }
th, td { text-align: left; vertical-align: top; padding: 14px 18px; border-bottom: 1px solid var(--line); font-size: .95rem; }
tr:last-child th, tr:last-child td { border-bottom: 0; }
thead th { font-family: var(--f-display); font-size: 1.05rem; }
tbody th { width: 13%; font-family: var(--f-mono); font-weight: 500; font-size: .74rem; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
td.ok { color: var(--ok); font-weight: 700; }
td.bad { color: var(--accent); font-weight: 700; }
.cov td, .cov th { font-variant-numeric: tabular-nums; }
.cov tbody th { font-family: var(--f-display); font-size: 1rem; letter-spacing: -0.01em; text-transform: none; color: var(--ink); }
.cards { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); }
.card { padding: 22px; border-radius: 18px; background: var(--surface); border: 1px solid var(--line); }
.card h3 { font-size: 1.12rem; margin-bottom: 8px; letter-spacing: -0.015em; }
.card p { color: var(--muted); font-size: .95rem; }
.notes { display: grid; gap: 0; border-top: 1px solid var(--line); }
.note { display: grid; gap: 4px 28px; padding: 18px 0; border-bottom: 1px solid var(--line); }
@media (min-width: 820px) { .note { grid-template-columns: minmax(0, .8fr) minmax(0, 1.6fr); } }
.note h3 { font-size: 1.05rem; letter-spacing: -0.01em; }
.note p { color: var(--muted); }
.pidx { columns: 3 300px; column-gap: 32px; }
.pidx__group { break-inside: avoid; margin-bottom: 32px; }
.pidx__group h3 { font-size: 1rem; margin-bottom: 10px; }
.pidx__group ul { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
.pidx__group li { display: grid; gap: 8px; padding: 12px 0; border-bottom: 1px solid var(--line); }
.pidx__name { display: grid; min-width: 0; font-weight: 600; font-size: .94rem; }
.pidx__name code { font-family: var(--f-mono); font-size: .7rem; color: var(--muted); font-weight: 400; overflow-wrap: anywhere; }
.pidx__links { display: flex; gap: 6px; }
.pidx__links a { padding: 4px 9px; border-radius: 6px; background: var(--chip); font-size: .78rem; font-weight: 600; text-decoration: none; }
.pidx__links a:hover { background: var(--line); }
.peers table { min-width: 980px; }
.peers thead th { font-size: .86rem; line-height: 1.25; }
.peers thead th a { text-decoration: none; }
.peers thead th a:hover { text-decoration: underline; }
.peers tbody th { width: 24%; font-family: var(--f-body); font-size: .92rem; font-weight: 600; letter-spacing: 0; text-transform: none; color: var(--ink); }
.pv { text-align: center; font-size: 1.05rem; color: var(--muted); }
.pv--2 { color: var(--brand); }
.pv--us { background: color-mix(in srgb, var(--accent-fill) 8%, transparent); }
.pv--us.pv--2 { color: var(--accent); }
.peers__legend { margin-top: 12px; color: var(--muted); font-size: .88rem; }
.next ol { margin: 0; padding-left: 1.3em; display: grid; gap: 10px; max-width: 760px; }
.next li::marker { font-family: var(--f-mono); color: var(--accent); }
.foot { padding-block: 40px 56px; border-top: 1px solid var(--line); color: var(--muted); font-size: .9rem; }
.foot p + p { margin-top: 6px; }
code { font-family: var(--f-mono); font-size: .85em; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
`;

  const body = `
<header class="top"><div class="wrap">${inlineLogo()}<nav aria-label="Sections"><a href="#directions">Directions</a><a href="#compare">Compare</a><a href="#pages">Every page</a><a href="#whats-new">What’s new</a><a href="#peers">Peers</a><a href="#coverage">Coverage</a><a href="#notes">Notes</a></nav></div></header>
<main>
<section class="hero"><div class="wrap">
  <p class="mono">thestemspace.org · Website redesign · November 2026</p>
  <h1>Three directions for STEM Space</h1>
  <p class="hero__lead">Each version is a complete, working website — all ${total} pages, every program, photo, link and form from the current site — rebuilt around the STEM Space logo, colors and flyers. Click through them like a parent would, then pick the one that feels most like STEM Space (or mix favorite parts).</p>
  <ul class="facts">
    <li><strong>3</strong><span>complete design directions</span></li>
    <li><strong>${total}</strong><span>pages in each version</span></li>
    <li><strong>${sumText[0]}/${sumText[1]}</strong><span>text passages carried over</span></li>
    <li><strong>${sumImg[0]}/${sumImg[1]}</strong><span>photos &amp; flyers placed</span></li>
    <li><strong>${c ? Object.values(c.themes).reduce((n, r) => n + r.missing.length, 0) : '—'}</strong><span>pieces of content left behind</span></li>
  </ul>
</div></section>

<section class="sec" id="directions"><div class="wrap">
  <header class="sec__head"><p class="mono">The directions</p><h2>Same content, three personalities</h2><p>All three use the same logo, the same blue and pink, and every photo from the current site. What changes is the mood, the typography and how each page tells the story.</p></header>
  <div class="dirs">${cards}</div>
</div></section>

<section class="sec" id="compare"><div class="wrap">
  <header class="sec__head"><p class="mono">At a glance</p><h2>How they compare</h2></header>
  <div class="tbl"><table><thead><tr><th scope="col"><span class="sr-only">Aspect</span></th>${order.map((id) => `<th scope="col">${esc(T[id].name)}</th>`).join('')}</tr></thead><tbody>${compareRows}</tbody></table></div>
</div></section>

<section class="sec" id="pages"><div class="wrap">
  <header class="sec__head"><p class="mono">Every page</p><h2>Open any page in any version</h2><p>Every page keeps the same file name as the live site, so you can compare the same page across directions.</p></header>
  <div class="pidx">${index}</div>
</div></section>

<section class="sec" id="whats-new"><div class="wrap">
  <header class="sec__head"><p class="mono">Included in all three</p><h2>What’s better than the current site</h2><p>Clear program discovery, transparent pricing and schedules, trust signals and fast registration, plus the polish families notice.</p></header>
  <div class="cards">${IMPROVEMENTS.map(([h, p]) => `<div class="card"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div>
</div></section>

<section class="sec" id="peers"><div class="wrap">
  <header class="sec__head"><p class="mono">Maryland peers</p><h2>How it compares with Maryland STEM programs</h2><p>Eight peer websites, checked page by page on November 7, 2026: six Maryland STEM nonprofits, the Maryland Science Center, and the nearest Code Ninjas, the kind of camp business families also compare. The redesign leads on finding a program, registering, events, staff and access. Every gap it still has is content only STEM Space can supply, and each one is listed under “Decisions for you”.</p></header>
  <div class="tbl peers"><table><thead><tr><th scope="col">Feature</th><th scope="col">STEM Space (redesign)</th>${PEERS.map(([n, u]) => `<th scope="col"><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a></th>`).join('')}</tr></thead>
  <tbody>${PEER_ROWS.map(([f, ...v]) => `<tr><th scope="row">${esc(f)}</th>${v.map((x, i) => `<td class="pv pv--${x}${i === 0 ? ' pv--us' : ''}"><span aria-hidden="true">${['—', '◐', '●'][x]}</span><span class="sr-only">${['Not seen', 'Partly', 'Yes'][x]}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="peers__legend">● has it · ◐ partly · — not seen on the pages checked (which doesn’t mean it doesn’t exist). Also reviewed: Annapolis Makerspace, Maryland MESA, Snapology, Engineering For Kids and Bricks 4 Kidz (none of those three camp chains showed an Anne Arundel location).</p>
</div></section>

<section class="sec" id="coverage"><div class="wrap">
  <header class="sec__head"><p class="mono">Nothing left out</p><h2>Content coverage, checked automatically</h2><p>A script inventoried every page of thestemspace.org — including hidden pages from the sitemap — and confirms each text passage, photo and link appears on the matching page of every version, along with the full navigation and footer.</p></header>
  <div class="tbl cov"><table><thead><tr><th scope="col">Version</th><th scope="col">Live pages matched</th><th scope="col">Text passages</th><th scope="col">Images</th><th scope="col">Links</th><th scope="col">Nav labels</th><th scope="col">Gaps</th></tr></thead><tbody>${order.map((id) => `<tr><th scope="row">${esc(T[id].name)}</th>${covRow(id)}</tr>`).join('')}</tbody></table></div>
</div></section>

<section class="sec" id="notes"><div class="wrap">
  <header class="sec__head"><p class="mono">Decisions for you</p><h2>Things I found on the current site</h2><p>Small content issues and choices worth a look before launch. Nothing was invented to fill gaps — where information conflicts, both versions are kept.</p></header>
  <div class="notes">${NOTES.map(([h, p]) => `<div class="note"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div>
</div></section>

<section class="sec next" id="next"><div class="wrap">
  <header class="sec__head"><p class="mono">Next steps</p><h2>From preview to launch</h2></header>
  <ol>
    <li>Direction chosen: Orbit. Its launch build (<code>npm run launch</code>) is ready in <code>site/</code>; see LAUNCH.md.</li>
    <li>Settle the notes above and refresh the summer 2027 schedule.</li>
    <li>Add an online giving link and a form endpoint for the contact and newsletter forms.</li>
    <li>Move the Space Team payment page off Weebly, publish <code>site/</code> on Netlify or GitHub Pages and point thestemspace.org at it — page addresses stay the same.</li>
  </ol>
</div></section>
</main>
<footer class="foot"><div class="wrap">
  <p>Photos, flyers, logo and copy belong to STEM Space and were taken from thestemspace.org. Previews are not indexed by search engines.</p>
  <p>Contact and registration forms, maps and file downloads work on the published site; this preview may block them.</p>
</div></footer>`;

  if (mode === 'artifact') {
    return `<title>STEM Space Redesign</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<style>${css}</style>\n${body}\n`;
  }
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>STEM Space Redesign</title>
<meta name="description" content="Three complete redesign directions for thestemspace.org — Launchpad, Orbit and Blueprint.">
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="${fingerprint('assets/brand/stem-space-mark.svg')}" type="image/svg+xml">
<style>${css}</style>
</head>
<body>
${body}
</body>
</html>
`;
}

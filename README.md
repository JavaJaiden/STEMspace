# STEM Space — website redesign

Three complete redesign directions for [thestemspace.org](https://www.thestemspace.org), each a fully working 42-page website built from the same content. Each one has every page, program, photo, flyer, link and form from the current site (including the hidden pages in its sitemap), plus a gallery, privacy and accessibility pages, and a 404 page.

| Direction | Feel | Open |
| --- | --- | --- |
| **Orbit** (chosen) | Deep space, drawn with restraint. Wide Archivo headlines, STEM Space photos as planets (a turning home planet with photo moons, and a world on every page), a balloon that climbs to 100,000 ft as you scroll, a launch-clock countdown and a map of every STEM Space site. | `docs/orbit/index.html`, launch build in `site/` |
| **Launchpad** | Bright, playful and parent-first. The STEM Space flyers (blue panels, pink pills, framed photos, logo confetti) turned into a website. | `docs/launchpad/index.html` |
| **Blueprint** | Editorial engineering journal. Blueprint paper, numbered sections, spec sheets, printed plates and red-pen annotations. | `docs/blueprint/index.html` |

**Orbit was chosen.** Its launch build (Orbit alone at the site root, ready to deploy) is generated into `site/` by `npm run launch`; see [LAUNCH.md](LAUNCH.md) for what it adds, what still depends on Weebly, and how to put it live.

`docs/index.html` is a review hub. It compares the three directions, shows how the redesign stacks up against eight peer websites (six Maryland STEM nonprofits, the Maryland Science Center and a local Code Ninjas, checked page by page on Nov 7, 2026), links every page in every version, and lists the content decisions to make before launch.

## Preview

```bash
npm run serve        # → http://localhost:8090
```

Or publish with GitHub Pages: **Settings → Pages → Deploy from a branch →** this branch, folder **`/docs`**.

## Orbit, the chosen direction

After it was picked, Orbit got a page-by-page polish, then passes to make it read as designed rather than generated: fewer words, plain shapes, and motion that belongs to STEM Space rather than to a template. The latest pass made photos into planets across the whole site.

- **Type with a point of view.** Headlines and numbers are Archivo set wide, which echoes the logo's extended letters; everything else is Inter. There are no wide-tracked tech labels or monospace "readouts".
- **Fewer words.** The home page is a headline, one line and two ways in, then the sections speak through pictures and big names. Coordinates, captions, eyebrow labels, stats rows and intro paragraphs are gone, and the inner pages lost the hero blurbs that only repeated their titles.
- **Buttons in the brand's voice.** Buttons are pills, round like the planets, with their words in the wide headline face and no decorative icons. On hover the logo's pink orbit swings round behind a pink button. The second action in a pair is an outline or a plain underlined link, and filters are hairline pills with the chosen one lit white. Small tags ("Upcoming", "Past", "Limited slots") are status lights: a lit dot and a word. Cards have hairline edges, not glows, and nothing is boxed inside a box.
- **Home hero: a system of STEM Space worlds.** The planet is a STEM Space photo, and every 6.5 seconds it turns to the next program (five photos, each fading in over the last and drifting as if the planet were rotating; the other four load after the page). Two photo moons orbit on their own tilted paths, swelling on the near side and passing behind and across the planet, and the logo's rocket rides the tapered pink ring. With reduced motion it is one still photo with the moons parked.
- **Countdown.** The next event's clock reads like a launch clock: days, hours, minutes and seconds with colons between them and a small label under each. Digits roll like an odometer. Seconds click over in a quarter of a second and rest, and they are dimmer than the rest, so the eye settles on days, hours and minutes. The same clock is on the events page and in the phone menu.
- **Endings, not boxes.** Every page ends with its call to action open in the night sky, set big and centred, with the logo's orbit drawing itself round the words above the footer's horizon. Program, registration and camp cards are open too: a photo with rounded corners and the words beneath it. Past events, office hours and the price panel sit on hairlines.
- **Policies families sign, stated up front.** The FAQ restates the refund policy and the rules on sick days, medication, pickup and photo consent from STEM Space's own registration forms, so families can read them before they start.
- **Pause motion.** A round key under the home planet and a switch in every footer stop all ongoing motion at once: the orbits, the turning planets, twinkling stars, map pulses, slideshows and the clock's seconds. The site remembers the choice from page to page. Visitors whose device asks for reduced motion get a still site without asking. The event page also has a **Share** link, which opens the phone's share sheet or copies the link on a computer.
- **Programs.** Five program names are set big. On desktop the hovered program's photo follows the cursor as a small round world; on phones it sits in the row.
- **The balloon flight.** As you scroll, a research balloon climbs from the ground to 100,000 ft. The sky goes black, the stars come out, the Earth curves away below, the balloon swells as the air thins, and the altimeter counts up. With reduced motion it is a still picture of the top of the flight.
- **The logo moves.** The header logo assembles itself on the first page of a visit. At the foot of every page a large copy rises over a planet's horizon, and hovering either one fires the engine.
- **Launch-site map.** All six STEM Space venues are plotted on a dotted map of central Maryland, with routes out from home base in Pasadena; hovering a venue lights up its pin. The coastline and county lines are US Census boundary files (public domain), and the venue positions are OpenStreetMap lookups of the live site's addresses. `scripts/build-map.py` rebuilds `src/data/launch-map.json`.
- **Every page is a world.** Each page's hero photo is a planet with the pink ring and a small moon riding it; the photo drifts slowly, as if the planet were turning, and the ring swings in on arrival. Photos are never enlarged more than about 1.4× their own pixels, so small photos make smaller planets. Pages without a photo of their own get one that fits:
  - programs and gallery: a planet with three photo moons
  - mission, contact, summer (a warm world) and the 2025 camps: a photo planet
  - FAQ: a "?" planet; 404: a rocket flying off course
  - staff: the crew on one orbit; events: the countdown
  - math tutoring: a trajectory plot; CAD: an Onshape-style wireframe
- **Home-base maps.** The contact page's Location section and the footer use a dotted map of home base, replacing the Google Maps embeds.
- **Gallery.** Photos sit in justified rows: each row shares one height and runs edge to edge, every photo keeps its own shape, and groups of two or three get taller rows.
- **Calls to action.** A dark panel the logo's pink ring sweeps through, with the title kept clear of it.
- **Scroll-linked motion that works.** The star field, the hero and the quote portraits drift with the scroll. Sections that clip their overflow use `overflow: clip`, because `hidden` turns a section into its own scroll box and freezes any scroll-driven animation inside it.
- **Content clean-up:**
  - no repeated photos on a page
  - sentence case and LEGO casing throughout
  - consistent price units
  - real Contract Services and Volunteer pages
  - a table of contents on the policy pages
  - a call to action at the end of every page

## What's included in every version

- **All content, verified.** `scripts/check-coverage.mjs` checks every text passage, image and link from the live site against the matching page of each version, plus the navigation and footer on every page. Current result: 502/502 text passages, 62/62 images, 72/72 links, 0 gaps (see [`docs/COVERAGE.md`](docs/COVERAGE.md)).
- **Same URLs** as the live site (`math-tutoring.html`, `skylab.html`, …), so existing links, QR codes and search results keep working.
- **Program finder** filtering all 18 programs by type and age/grade, with presets in the URL (`programs.html?type=fll`).
- **Register hub** routing families to the right form (JotForm, Setmore and store links are unchanged).
- **Rockville Robotics Scrimmage** event page with a live countdown and an add-to-calendar file.
- **Motion that feels like an app.** Cross-document View Transitions keep the header still while pages change, and the photo on a clicked card morphs into the next page's hero. Each version has its own page transition (Orbit warp, Launchpad spring, Blueprint sheet wipe). Headlines rise word by word, and sections cascade in as you scroll. Every version has a staged hero entrance, scroll-linked depth, a reading-progress line and a header that tucks away while you read. All of it is progressive: static without JavaScript or with reduced motion.
- **Quotes with real history.** Each quote sits on a public-domain portrait from Wikimedia Commons: Tesla in his Colorado Springs lab, Edison, Archimedes, da Vinci, Descartes, Mary Jackson at NASA Langley and Hypatia. Each is credited on the page. Andrew Wiles gets Fermat's equation instead. `scripts/fetch-portraits.py` checks each file's licence before downloading it.
- **Professional icons, no icon chips.** [Phosphor](https://phosphoricons.com) icons (MIT), vendored by `scripts/vendor-icons.mjs` and rendered through a per-page SVG sprite. Each version uses its own weight. The icon-in-a-rounded-square pattern is gone; numbered lists, photos, HUD callouts and flyer stickers do that job.
- **Trust and giving.** Partners and venues named on the live site, a footer with nonprofit status and EIN (from IRS records), Privacy and Accessibility pages, and a Donate page with real impact figures and four ways to give. The live site's Donate page is empty.
- **Photo gallery** grouped by program, with jump links and a lightbox.
- **Flyer details as real text.** Information that only lived in flyer images is now readable and searchable; the flyers are still viewable and downloadable.
- **Vector logo, rebuilt as clean geometry.** The logo file on the live site is a 197×100 px screenshot, so every part of the logo was modelled as geometry and fitted to the largest copy on the site (the Space Research Team flyer). That covers the uniform-stroke lettering, the symmetric rocket, the elliptical orbit swooshes, and the exact stars, triangle and dots. It overlaps the original by about 95% (blue) and 93% (pink), with crisp corners at any size. See [`scripts/logo/`](scripts/logo/README.md). Logo, icon and hub-preview file names carry a content hash (for example `stem-space-logo.d58a057a.svg`), so browsers never show a stale cached copy after an update. `docs/assets/brand/` has color, white and navy versions plus a rocket app icon. `scripts/brand-rasters.cjs` renders the share card and home-screen icon from them.
- **Accessible.** Meaningful alt text, keyboard-friendly menus and drawer, skip link, visible focus, reduced-motion support and AA contrast. axe-core reports 0 WCAG 2.1 AA violations across all 126 pages (42 per version) and the launch build at desktop and phone widths. html-validate passes, and every local link, image and anchor resolves: 16,161 in the review build and 5,251 in the launch build.
- **Fast and findable.** No frameworks, self-hosted fonts and WebP photos. Each photo also comes in 160, 320, 640 and 960-pixel copies, and every page lists them in `srcset` with the size the photo is actually shown at. A program thumbnail on a phone downloads about 5 KB instead of the whole photo, and the planets' moons use the small copies too. The home planet's first photo is preloaded, and the headline fonts are preloaded. Archivo's italic isn't downloaded at all; the few slanted words are drawn from the upright font. Flyers hold their space while loading, so nothing jumps. Animations rest while they're off screen. On Lighthouse's mobile test, the home page went from 79 to 94, and the planet appears 2 seconds sooner. Pages include descriptions within search-result length, canonical links (the duplicate summer-registration address points to the main one), Open Graph tags with a designed 1200×630 share card per page (`scripts/social-cards.cjs`), a favicon, and schema.org data. That data covers the nonprofit (501(c)(3) status, EIN, area served), the event, courses, FAQ and breadcrumbs. "Read More" links say what they lead to for search engines and screen readers. Each version ships `sitemap.xml`, `robots.txt` and a web manifest.

## How it's built

There are no dependencies: plain Node (≥ 20) renders static HTML.

```
src/content/site.mjs      org details, nav, program catalog, quotes, partners, alt text
src/content/pages.mjs     every page's content (transcribed from the live site)
src/data/                 image sizes and portrait credits (images.json, portraits.json)
src/lib/                  HTML helper, icons (+ vendored Phosphor), shared UI parts, page renderers, document shell
src/themes/<name>/        theme.mjs (header, footer, homepage, overrides) + <name>.css
src/shared/               core.css (shared structure), fonts.css, site.js (menus, finder, countdown…)
docs/                     review build: one folder per version + the shared asset store (images, fonts, brand, share cards)
site/                     launch build (Orbit at the root; generated by `npm run launch`, not committed)
scripts/                  image optimizer, portrait fetcher, icon vendoring, logo geometry (logo/), coverage check, screenshot tools
```

```bash
npm run build    # render all versions → run the coverage check → rebuild the hub
npm run launch   # render the launch build into site/ → check it against the live site
npm run check    # coverage check only (exits non-zero if anything is missing)
```

To change content, edit `src/content/*.mjs` and rebuild; all three versions update together. `CLAUDE.md` explains the project to Claude, including how to bring in changes made on the old Weebly site (`scripts/crawl-live.py`). To rebuild the launch-site map data, see the header of `scripts/build-map.py` (needs `pyshp` and `shapely`). To regenerate the logo files, run `pip install shapely`, then `npm run logo` (see `scripts/logo/README.md`; the fitting tools there can refit it from the original artwork). To refresh images from the live site, run `python3 scripts/optimize-images.py`, then `python3 scripts/image-variants.py` for the smaller copies (both need Pillow). `scripts/screenshots.cjs` and `scripts/hub-shots.cjs` capture screenshots with Playwright.

## Before launch

See [LAUNCH.md](LAUNCH.md). In short:
1. Move the Space Team payment page off Weebly. The robotics PDF has already moved, and its old address redirects.
2. Connect the forms (or keep the email fallback) and export the newsletter list.
3. Settle the content notes in the hub.
4. Publish `site/` and point the domain at it.

## Notes

- Photos, flyers, logo and copy belong to STEM Space and were taken from thestemspace.org.
- Fonts (Poppins, Inter, Space Grotesk, Archivo, IBM Plex Mono) are SIL Open Font License; see `docs/assets/fonts/LICENSE.md`.
- Portraits are public domain (Wikimedia Commons); credits are in `src/data/portraits.json` and on each page. Icons are Phosphor (MIT), and the notice is in `src/lib/phosphor.mjs`.
- Not carried over: the Weebly theme's stock wood-desk background image and the third-party Setmore button artwork (replaced by a branded button to the same booking link). The 19 MB "Design Before You Build" robotics PDF now ships with the site (`docs/assets/files/design-before-you-build.pdf`); the launch build redirects its old Weebly address.

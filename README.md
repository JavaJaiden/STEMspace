# STEM Space — website redesign

Three complete redesign directions for [thestemspace.org](https://www.thestemspace.org), each a fully working 42-page website built from the same content. Each one has every page, program, photo, flyer, link and form from the current site (including the hidden pages in its sitemap), plus a gallery, privacy and accessibility pages, and a 404 page.

| Direction | Feel | Open |
| --- | --- | --- |
| **Orbit** (chosen) | Cinematic deep-space. Glowing orbit rings, a mission-control countdown, a map of every STEM Space site, full-bleed portrait quotes and payload photography make the space research the headline. | `docs/orbit/index.html` |
| **Launchpad** | Bright, playful and parent-first. The STEM Space flyers (blue panels, pink pills, framed photos, logo confetti) turned into a website. | `docs/launchpad/index.html` |
| **Blueprint** | Editorial engineering journal. Blueprint paper, numbered sections, spec sheets, printed plates and red-pen annotations. | `docs/blueprint/index.html` |

`docs/index.html` is a review hub. It compares the three directions, shows how the redesign stacks up against six Maryland STEM nonprofits' websites, links every page in every version, and lists the content decisions to make before launch.

## Preview

```bash
npm run serve        # → http://localhost:8090
```

Or publish with GitHub Pages: **Settings → Pages → Deploy from a branch →** this branch, folder **`/docs`**.

## Orbit, the chosen direction

Orbit got a second, page-by-page polish after it was picked:

- **Launch-site map.** The home page plots all six STEM Space venues on a dotted map of central Maryland, with glowing routes out from home base in Pasadena. Hovering a venue in the list lights up its pin. On phones the map pans sideways and opens on the busiest area. The coastline and county lines come from US Census boundary files (public domain), and the venue positions are OpenStreetMap lookups of the addresses on the live site; `scripts/build-map.py` rebuilds `src/data/launch-map.json`.
- **Art made for each page instead of a stock graphic:**
  - home: the photo planet system leans toward your cursor
  - staff: the whole crew on one orbit
  - events: a live mission clock
  - contact and footer: a dotted home-base map, replacing the Google Maps embeds
  - gallery: a photo planet system
  - FAQ: a "?" planet
  - summer: a sun
  - 404: a rocket off course
  - math tutoring: a drawn trajectory plot, h(t) = 19.6t − 4.9t²
  - CAD: an Onshape-style wireframe bracket
  - forms and policy pages: a compact hero with no art
- **Photos are never blown up.** Small or very wide photos sit at their own size in a "viewport" lit by a blurred copy, with HUD corner brackets, instead of being stretched to fill the frame.
- **Mission language throughout:**
  - a T−3 → T−0 flight plan for the Space Team
  - "mission brief" detail cards with stacked Michroma labels
  - summer weeks laid out on a dashed orbit timeline with date chips
  - a "Registration open" status light beside every countdown
  - the next launch, counting down, inside the phone menu
- **Cinematic finishes:**
  - every dark layer fades into the star field, so there are no hard section edges
  - the footer comes in over a planet's horizon with sunrise on the rim
  - the star field drifts at its own depth as you scroll
  - cards light up under the cursor, and primary buttons catch a sweep of light
  - CTA and price bands are floating panels with their own orbit
- **Content clean-up:**
  - no repeated photos on a page
  - sentence case and LEGO casing throughout
  - year ranges and em dashes that never break badly
  - consistent price units
  - a real Contract Services page and a Volunteer page with ways to help
  - Privacy and Accessibility pages with a table of contents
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
- **Accessible.** Meaningful alt text, keyboard-friendly menus and drawer, skip link, visible focus, reduced-motion support and AA contrast. axe-core reports 0 WCAG 2.1 AA violations across all 126 pages (42 per version) at desktop and phone widths, html-validate passes, and all 16,144 local links, images and anchors resolve.
- **Fast and findable.** No frameworks, WebP images (2.7 MB of site photos, down from about 15 MB, plus about 1 MB of portraits), self-hosted fonts, lazy-loaded media. Pages include descriptions, Open Graph tags and schema.org data (organization, event, courses, FAQ, breadcrumbs). Each version ships `sitemap.xml`, `robots.txt` and a web manifest.

## How it's built

There are no dependencies: plain Node (≥ 20) renders static HTML.

```
src/content/site.mjs      org details, nav, program catalog, quotes, partners, alt text
src/content/pages.mjs     every page's content (transcribed from the live site)
src/data/                 image sizes and portrait credits (images.json, portraits.json)
src/lib/                  HTML helper, icons (+ vendored Phosphor), shared UI parts, page renderers, document shell
src/themes/<name>/        theme.mjs (header, footer, homepage, overrides) + <name>.css
src/shared/               core.css (shared structure), fonts.css, site.js (menus, finder, countdown…)
docs/                     built output: one folder per version + shared assets
scripts/                  image optimizer, portrait fetcher, icon vendoring, logo geometry (logo/), coverage check, screenshot tools
```

```bash
npm run build    # render all versions → run the coverage check → rebuild the hub
npm run check    # coverage check only (exits non-zero if anything is missing)
```

To change content, edit `src/content/*.mjs` and rebuild; all three versions update together. To rebuild the launch-site map data, see the header of `scripts/build-map.py` (needs `pyshp` and `shapely`). To regenerate the logo files, run `pip install shapely`, then `npm run logo` (see `scripts/logo/README.md`; the fitting tools there can refit it from the original artwork). To refresh images from the live site, run `python3 scripts/optimize-images.py` (needs Pillow). `scripts/screenshots.cjs` and `scripts/hub-shots.cjs` capture screenshots with Playwright.

## Before launch

1. **Pick a direction.** Delete the other two theme folders (or keep favorite pieces) and build with `THEMES=<name> PREVIEW=0 node src/build.mjs` so pages can be indexed.
2. **Connect the forms.** The contact and newsletter forms used Weebly's form handler. Until you add an endpoint (for example Formspree, or a JotForm) in `data-endpoint` (see `newsletter()` and `contactForm()` in `src/lib/ui.mjs`), they open the visitor's email app addressed to information@thestemspace.org.
3. **Set up online giving.** Paste a giving link (Zeffy, Givebutter, PayPal Giving Fund or a Stripe Payment Link) into `org.links.donateOnline` in `src/content/site.mjs`. Until then, the Donate page offers giving by email.
4. **Review the content notes** in the hub. These include confirming the 501(c)(3)/EIN line, reviewing the privacy and accessibility drafts, adding a refund policy and testimonials, a dead Register button, conflicting Space Team locations and FLL Explore times, and summer dates that have passed.
5. **Point the domain** at the published folder. Page names are unchanged, so no redirects are needed.

## Notes

- Photos, flyers, logo and copy belong to STEM Space and were taken from thestemspace.org.
- Fonts (Poppins, Inter, Space Grotesk, Michroma, Archivo, IBM Plex Mono) are SIL Open Font License; see `docs/assets/fonts/LICENSE.md`.
- Portraits are public domain (Wikimedia Commons); credits are in `src/data/portraits.json` and on each page. Icons are Phosphor (MIT), and the notice is in `src/lib/phosphor.mjs`.
- Not carried over: the Weebly theme's stock wood-desk background image and the third-party Setmore button artwork (replaced by a branded button to the same booking link). The 19 MB robotics PDF is linked from its current location on thestemspace.org.

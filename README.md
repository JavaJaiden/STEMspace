# STEM Space — website redesign

Three complete redesign directions for [thestemspace.org](https://www.thestemspace.org), each a fully working 38-page website built from the same content: every page, program, photo, flyer, link and form from the current site (including the hidden pages in its sitemap).

| Direction | Feel | Open |
| --- | --- | --- |
| **Launchpad** | Bright, playful and parent-first. The STEM Space flyers (blue panels, pink pills, framed photos, logo confetti) turned into a website. | `docs/launchpad/index.html` |
| **Orbit** | Cinematic deep-space. Glowing orbit rings, a mission-control countdown and payload photography make the space research the headline. | `docs/orbit/index.html` |
| **Blueprint** | Editorial engineering journal. Blueprint paper, numbered sections, spec sheets and red-pen annotations. | `docs/blueprint/index.html` |

`docs/index.html` is a review hub that compares the three, links every page in every version, and lists content decisions to make before launch.

## Preview

```bash
npm run serve        # → http://localhost:8080
```

Or publish with GitHub Pages: **Settings → Pages → Deploy from a branch →** this branch, folder **`/docs`**.

## What's included in every version

- **All content, verified.** `scripts/check-coverage.mjs` checks every text passage, image and link from the live site against the matching page of each version, plus the navigation and footer on every page. Current result: 502/502 text passages, 62/62 images, 72/72 links, 0 gaps (see [`docs/COVERAGE.md`](docs/COVERAGE.md)).
- **Same URLs** as the live site (`math-tutoring.html`, `skylab.html`, …), so existing links, QR codes and search results keep working.
- **Program finder** filtering all 18 programs by type and age/grade, with presets in the URL (`programs.html?type=fll`).
- **Register hub** routing families to the right form (JotForm, Setmore and store links are unchanged).
- **Rockville Robotics Scrimmage** event page with a live countdown and an add-to-calendar file.
- **Flyer details as real text.** Information that only lived in flyer images is now readable and searchable; the flyers are still viewable and downloadable.
- **Vector logo, rebuilt as clean geometry.** The logo file on the live site is a 197×100 px screenshot, so every part of the logo was modelled as geometry and fitted to the largest copy on the site (the Space Research Team flyer). That covers the uniform-stroke lettering, the symmetric rocket, the elliptical orbit swooshes, and the exact stars, triangle and dots. It overlaps the original by about 95% (blue) and 93% (pink), with crisp corners at any size. See [`scripts/logo/`](scripts/logo/README.md). Logo, icon and hub-preview file names carry a content hash (for example `stem-space-logo.d58a057a.svg`), so browsers never show a stale cached copy after an update. `docs/assets/brand/` has color, white and navy versions plus a rocket app icon. `scripts/brand-rasters.cjs` renders the share card and home-screen icon from them.
- **Accessible.** Meaningful alt text, keyboard-friendly menus and drawer, skip link, visible focus, reduced-motion support and AA contrast. axe-core reports 0 WCAG 2.1 AA violations across all 114 pages (38 per version).
- **Fast.** No frameworks, 2.7 MB of WebP images (down from about 15 MB), self-hosted fonts, lazy-loaded media. Pages include descriptions, Open Graph tags and schema.org data (organization, event, courses, FAQ, breadcrumbs).

## How it's built

There are no dependencies: plain Node (≥ 20) renders static HTML.

```
src/content/site.mjs      org details, nav, program catalog, quotes, alt text
src/content/pages.mjs     every page's content (transcribed from the live site)
src/lib/                  HTML helper, icons, shared UI parts, page renderers, document shell
src/themes/<name>/        theme.mjs (header, footer, homepage, overrides) + <name>.css
src/shared/               core.css (shared structure), fonts.css, site.js (menus, finder, countdown…)
docs/                     built output: one folder per version + shared assets
scripts/                  image optimizer, logo generator, coverage check, screenshot tools
```

```bash
npm run build    # render all versions → run the coverage check → rebuild the hub
npm run check    # coverage check only (exits non-zero if anything is missing)
```

To change content, edit `src/content/*.mjs` and rebuild; all three versions update together. To regenerate the logo files, run `pip install shapely`, then `npm run logo` (see `scripts/logo/README.md`; the fitting tools there can refit it from the original artwork). To refresh images from the live site, run `python3 scripts/optimize-images.py` (needs Pillow). `scripts/screenshots.cjs` and `scripts/hub-shots.cjs` capture screenshots with Playwright.

## Before launch

1. **Pick a direction.** Delete the other two theme folders (or keep favorite pieces) and build with `THEMES=<name> PREVIEW=0 node src/build.mjs` so pages can be indexed.
2. **Connect the forms.** The contact and newsletter forms used Weebly's form handler. Until you add an endpoint (for example Formspree, or a JotForm) in `data-endpoint` (see `newsletter()` and `contactForm()` in `src/lib/ui.mjs`), they open the visitor's email app addressed to information@thestemspace.org.
3. **Review the content notes** in the hub. These include a dead Register button, conflicting Space Team locations and FLL Explore times, and summer dates that have passed.
4. **Point the domain** at the published folder. Page names are unchanged, so no redirects are needed.

## Notes

- Photos, flyers, logo and copy belong to STEM Space and were taken from thestemspace.org.
- Fonts (Poppins, Inter, Space Grotesk, Michroma, Archivo, IBM Plex Mono) are SIL Open Font License; see `docs/assets/fonts/LICENSE.md`.
- Not carried over: the Weebly theme's stock wood-desk background image and the third-party Setmore button artwork (replaced by a branded button to the same booking link). The 19 MB robotics PDF is linked from its current location on thestemspace.org.

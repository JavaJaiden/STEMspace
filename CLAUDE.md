# STEM Space website: notes for Claude

This repository builds the new thestemspace.org, in the design called **Orbit**. It is a plain static site: no framework and no database. The words live in JavaScript data files, and a Node script renders every page from them.

## Who you are helping

Usually Ryan Rich (STEM Space's executive director) or a volunteer. They are not developers.
- Explain what you are doing in plain words.
- Show them the result before it goes live.
- When they need to click something themselves, say exactly where.

## Which repository

Jaiden built the site in `JavaJaiden/STEMspace`, on the `redesign-polish` branch. STEM Space takes it over by cloning that branch into its own repository, where it becomes `main`. From then on, STEM Space's repository is the one that publishes (Netlify builds its `main`). Leave Jaiden's repository as it is.

## Where things are

| Path | What it holds |
|---|---|
| `src/content/site.mjs` | Organization details, the menu, the programs list, the featured event, quotes, partners, and every outside link (registration forms, payments, giving link, form endpoints, social accounts) |
| `src/content/pages.mjs` | Each page's words: titles, search descriptions, program details, the FAQ |
| `src/themes/orbit/` | The Orbit design: `theme.mjs` (markup) and `orbit.css` (styles) |
| `src/lib/`, `src/shared/` | Shared page builders, base CSS and `site.js` (menus, countdown, animations) |
| `docs/` | The review copy (three design directions and a review hub) and the asset store: every photo, font and file lives in `docs/assets/` |
| `site/` | The launch build that the host publishes. It is generated, so never edit it by hand |
| `scripts/` | Image, crawl and check tools |

## Commands

```bash
npm run launch          # build site/ and check it against the live site's content; must end "✓ complete"
npm run serve:launch    # preview site/ at http://localhost:8091
npm run build           # rebuild the review copy in docs/ (all three directions and the hub)
npm run serve           # preview docs/ at http://localhost:8090
```

Images need Python with Pillow:
- `scripts/optimize-images.py` imports a photo: add an entry to its `IMAGES` list, then run it.
- `scripts/image-variants.py` then writes the smaller copies that pages offer to phones.

## Making a change

1. Edit `src/content/*.mjs` for words, links and photos, or the theme files for design.
2. Run `npm run launch` and `npm run build`. Both must finish with "✓ complete".
3. Preview with `npm run serve:launch` and show the person.
4. Commit on a branch, push, and open a pull request. The host builds a preview link for every pull request, so they can check it on a phone.
5. Merge only when they say so. Merging into `main` publishes the change.

## Rules

- **Never edit generated files.** Never edit `site/` or `docs/<theme>/*.html` by hand: change `src/` and rebuild.
- **Never invent facts.** Prices, dates, policies, testimonials, staff details and quotes come from STEM Space. Ask when unsure.
- **Keep page file names.** They match the old Weebly addresses, so links, QR codes on flyers and search results keep working. If a page is renamed or removed, add the old address to `redirects` in `src/content/site.mjs`.
- **Keep photo alt text.** Every photo needs a real description.
- **Ask before anything public or hard to undo,** unless the person's request already gives permission. That covers merging into `main`, changing DNS, changing payment or registration links, and deleting anything on Weebly. (The setup prompt in Jaiden's guide allows publishing, merging and changing the website's DNS records.)
- **Never change the domain's email records** (MX, SPF, DKIM, DMARC), and save a copy of every DNS record before changing any.
- **Never cancel or buy anything.** That includes Weebly, JotForm and Fillout plans: say what can be cancelled, and the person does it.
- **Never type passwords, payment details or one-time codes.** The person signs in themselves.
- **Don't commit `.claude/`.** It is local settings.

## Bringing in changes made on the old Weebly site

Until the domain moves, STEM Space may still edit the Weebly site. To catch up:

```bash
python3 scripts/crawl-live.py                        # download every live page into .cache/live/
python3 scripts/build-live-inventory.py .cache/live  # refresh scripts/live-inventory.json
git diff scripts/live-inventory.json                 # see exactly what changed on the live site
npm run launch                                       # lists every passage, photo and link the redesign is now missing
```

Then bring each change into `src/content/` and rebuild until the check is complete. Don't stop at copying text across: the page should still read well in the Orbit design.
- **New live pages:** they need a page entry in `src/content/pages.mjs`.
- **New photos:** they show up as `UNMAPPED:` in the inventory output. Add them to `scripts/optimize-images.py` and to the `IMG` map in `scripts/build-live-inventory.py`.
- **Pages the live site removed:** they come out of the inventory too. Decide with the person whether the redesign keeps them, for example as an archive.

## Registration forms

Registration runs on JotForm today, with payments through Stripe. STEM Space is moving it to Fillout, before the domain switch. `LAUNCH.md` lists the forms, the plan choice and the order to do it in. Forms collect children's medical and emergency details: never copy submissions into this repository, and never build a replacement that stores them here.

## Going live

See `LAUNCH.md`. It covers what still depends on Weebly, the decisions only STEM Space can make, hosting on Netlify, pointing thestemspace.org at the new host without breaking email, and what to check after launch.

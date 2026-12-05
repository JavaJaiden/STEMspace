# Launching the new thestemspace.org

The launch build is Orbit on its own, at the root of the domain, in `site/`. It is generated from the same content as the review build, so never edit `site/` by hand: change `src/` and rebuild.

```bash
npm run launch         # build site/ and check it against every passage, image and link on the live site
npm run serve:launch   # preview it at http://localhost:8091
```

## What the launch build adds

Compared with the review copy in `docs/orbit/`, the launch build:

- **Keeps every page at its current address.** Pages sit at the root (`/summer-programs.html`, `/space-team.html`, …), exactly where the Weebly site has them, so existing links, QR codes on flyers and search results keep working.
- **Can be indexed.** There's no `noindex` and no "redesign preview" line. `robots.txt` allows crawling, and `sitemap.xml` lists the real addresses.
- **Has a 404 page that works at any depth,** a favicon, and a designed share card for every page. Run `npm run social-cards` after adding or renaming pages.
- **Ships only what Orbit uses.** That means 3 fonts instead of 14 and no review-hub images. The stylesheet is minified, and the CSS and JavaScript files have content-hashed names, so a host can cache them for a year without ever serving a stale copy.
- **Includes host files.** `CNAME` is for GitHub Pages. On Netlify and Cloudflare Pages, `_headers` sets caching and basic security headers, and `_redirects` sends old Weebly addresses to their new homes (`redirects` in `src/content/site.mjs`).
- **Hosts its own files.** The "Design Before You Build" robotics presentation (19 MB) used to sit in Weebly's uploads. It is now `assets/files/design-before-you-build.pdf`, and the old address redirects to it.

## First, catch up with the live site

The redesign was built from a snapshot of thestemspace.org taken on November 6, 2026, and the Weebly site has changed since. Before launching, bring those changes in. `CLAUDE.md` has the steps: crawl the live site, refresh the inventory, then update `src/content/` until `npm run launch` is complete again. The December 4 crawl found:
- the 2027 summer camps (about ten new camp pages and a rebuilt Summer Programs page)
- a new Past Programs page and staff updates
- the Rockville scrimmage pages, the FAQ and two older camp pages taken down
- Space Team and Contract Services behind a password

The scrimmage (November 22, 2026) has passed, so the home page's featured event and countdown need the next event, or no event, in `scrimmage` in `src/content/site.mjs`.

## Before switching the domain

These still depend on Weebly, and they stop working when thestemspace.org points at the new host. `npm run launch` lists the first one on every build until it is fixed.

1. **Space Team registration.** The Register buttons on the Space Team and Register pages go to the Weebly store (`/store/p8/spaceteam.html`), where families pay. Move this to a form with payments (a JotForm like the other programs, or a Fillout form if registration has moved; see below) or to a Stripe payment link. Then put the new address in `org.links.spaceTeamStore` in `src/content/site.mjs`, and add the old store address to `redirects` so existing links forward.
2. **Contact and newsletter forms.** These posted to Weebly. On Netlify, the simplest replacement is Netlify Forms: it needs no other account and emails each submission to information@thestemspace.org. An outside endpoint (Formspree, Basin, Web3Forms or similar) set in `org.forms` in `src/content/site.mjs` works too. Until you do, each form opens the visitor's email app with the message addressed to information@thestemspace.org.
3. **Newsletter subscribers.** Export the subscriber list from Weebly before closing the account.
4. **Online giving (optional).** Paste a giving link into `org.links.donateOnline`. Until then, the Donate page offers giving by email.

## Deploying

Any static host works: publish the contents of `site/`. Netlify and GitHub Pages both serve the `.html` addresses exactly as they are today.

- **Netlify (recommended):** sign up with the STEM Space GitHub account, choose "Import an existing project", pick this repository, and set build command `npm run launch`, publish directory `site` and Node 20 or later. Netlify then rebuilds the site on every push to `main` and posts a preview link on every pull request. It also reads `_headers` (caching and security headers) and `_redirects` (old Weebly addresses).
- **GitHub Pages:** publish `site/` with a GitHub Actions workflow, because Pages can only serve `/` or `/docs` straight from a branch. `site/CNAME` already names www.thestemspace.org. GitHub Pages ignores `_redirects`, so the PDF's old Weebly address won't forward there.

Then point the domain. Do it in this order, so email and the old site keep working until the new one is ready:

1. **Find out who holds the domain.** Find where thestemspace.org is registered and where its DNS is managed (Weebly/Square if it was bought there).
2. **Write down every current DNS record before changing anything.** Keep the email records exactly as they are: MX, and the TXT records for SPF, DKIM and DMARC. Changing only the website records leaves information@thestemspace.org working.
3. **Add the domain in Netlify** (Domain management). Then change only the website records:
   - `www` becomes a CNAME to the site's `.netlify.app` address.
   - The bare domain points to Netlify, using the records Netlify shows. Usually that is an ALIAS/ANAME, or Netlify's load-balancer A record.
   HTTPS certificates are issued automatically.
4. **Check the new site on the real address**, on a phone and a computer, before cancelling anything on Weebly. Export the newsletter subscribers and move the Space Team store first.

## Moving registration from JotForm to Fillout

STEM Space has decided to replace JotForm with Fillout, which adds no fee on top of Stripe's. Do it before switching the domain: the Space Team store still lives on Weebly and needs a new form first. Keep each JotForm form running until its Fillout replacement has been tested, so no family is caught halfway.

1. **Set up Fillout under STEM Space's account.** Connect the same Stripe account JotForm uses today, so money keeps arriving in the same place. Fillout has a nonprofit discount program (fill.fillout.com/discount-program).
2. **Choose the plan.** This is STEM Space's decision; Fillout's pricing as of December 2026:
   - **Free:** 1,000 responses a month, Stripe payments with no Fillout fee, conditional logic and file uploads. It has no drawn signatures and no confirmation emails to families; Stripe still emails a payment receipt.
   - **Starter:** $15 a month for 2,000 responses, with signatures and confirmation emails.
   Every current form ends in a signature. On the free plan, that would become a typed name and an "I agree" box.
3. **Rebuild the forms with the same sections and wording.** Claude can read each public JotForm page and list its fields, so rebuilding is copying, not writing:
   - summer camps: `260111100363031` (used by `summerregistration.html` and `campregistration.html`)
   - after-school: `262319440662153`
   - FLL teams: `261701052759153`
   - the Rockville scrimmage: `262621636148054` (the event has passed; rebuild it for the next one)
   - plus a new Space Team form to replace the Weebly store

   Keep three things the same:
   - **the wording of every policy:** Program Rules & Policies, Refund Policy, Permissions & Consents and the medication terms (the FAQ quotes them)
   - **the sessions and prices**, with spot limits so camps close when full
   - **who gets notified** of each new registration
4. **Switch the site.**
   - **The embed:** registration pages embed JotForm through `ui.jotform` (`src/lib/ui.mjs`), with a `formId` per page in `src/content/pages.mjs`. Add a Fillout embed, following Fillout's embed instructions, and give each page its Fillout form id. Remove the JotForm auto-height listener in `src/shared/site.js` once nothing uses it.
   - **The third-party wording:** update the privacy and accessibility pages (`privacy` and `accessibility` in `src/content/pages.mjs`).
   - **The content check:** record the retired JotForm links as intended differences in `scripts/check-coverage.mjs`, so `npm run launch` stays complete.
5. **Test each form from start to finish** (Stripe's test mode, or one small real payment that you then refund) before the switch goes live.
6. **Export every JotForm submission** (CSV) for STEM Space's records before cancelling the JotForm plan.

## After launch

- Submit `https://www.thestemspace.org/sitemap.xml` in Google Search Console.
- Send a test message through the contact form, and sign up to the newsletter once.
- Paste a page link into Messages or Facebook to check its share card.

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

## Before switching the domain

These still depend on Weebly, and they stop working when thestemspace.org points at the new host. `npm run launch` lists the first one on every build until it is fixed.

1. **Space Team registration.** The Register buttons on the Space Team and Register pages go to the Weebly store (`/store/p8/spaceteam.html`), where families pay. Move this to a JotForm with payments (like the other programs) or to a Square or Stripe payment link. Then put the new address in `org.links.spaceTeamStore` in `src/content/site.mjs`, and add the old store address to `redirects` so existing links forward.
2. **Contact and newsletter forms.** These posted to Weebly. Add an endpoint (Formspree, Basin, Web3Forms or similar) to `org.forms` in `src/content/site.mjs`. Until you do, each form opens the visitor's email app with the message addressed to information@thestemspace.org.
3. **Newsletter subscribers.** Export the subscriber list from Weebly before closing the account.
4. **Online giving (optional).** Paste a giving link into `org.links.donateOnline`. Until then, the Donate page offers giving by email.

## Deploying

Any static host works: publish the contents of `site/`. Netlify and GitHub Pages both serve the `.html` addresses exactly as they are today.

- **Netlify:** connect the repository with build command `npm run launch` and publish directory `site`. Or drag the `site/` folder onto Netlify's deploy page.
- **GitHub Pages:** publish `site/` with a GitHub Actions workflow, because Pages can only serve `/` or `/docs` straight from a branch. `site/CNAME` already names www.thestemspace.org. GitHub Pages ignores `_redirects`, so the PDF's old Weebly address won't forward there.

Then point the domain, wherever it is registered (Weebly/Square if it was bought there). Follow the host's custom-domain guide: `www` becomes a CNAME to the host, and the bare domain points to the host's addresses. HTTPS certificates are issued automatically.

## After launch

- Submit `https://www.thestemspace.org/sitemap.xml` in Google Search Console.
- Send a test message through the contact form, and sign up to the newsletter once.
- Paste a page link into Messages or Facebook to check its share card.

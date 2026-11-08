// Document shell: <head> (SEO, Open Graph, JSON-LD), skip link, header/footer.
import { html, raw, esc } from './html.mjs';
import { fingerprint, hasAsset } from './assets.mjs';
import { iconSprite } from './icons.mjs';

const SECTION_TRAIL = {
  about: [['About', 'mission.html']],
  programs: [['Programs', 'programs.html']],
  afterschool: [['Programs', 'programs.html'], ['After-School Programs', 'programs.html?type=afterschool']],
  summer: [['Programs', 'programs.html'], ['Summer Programs', 'summer-programs.html']],
  events: [['STEM Events', 'stem-events.html']],
  resources: [['Resources', 'fll-team-support.html']],
  register: [['Register', 'register.html']],
  involved: [['Get involved', 'volunteer.html']],
  archive: [['STEM Events', 'stem-events.html']],
  contact: [],
  policy: [],
};

export function trailFor(page) {
  if (page.type === 'home') return [];
  const base = (SECTION_TRAIL[page.section] || []).filter(([, href]) => href !== `${page.slug}.html`);
  const label = page.navLabel || page.title.replace(/!$/, '');
  return [...base, [label]];
}

export function canonical(ctx, page) {
  if (page.canonical) return `${ctx.org.url}/${page.canonical}`; // a second address for the same page
  return page.slug === 'index' ? `${ctx.org.url}/` : `${ctx.org.url}/${page.slug}.html`;
}

function jsonLd(ctx, page) {
  const { org } = ctx;
  const logo = `${org.url}/assets/brand/stem-space-logo.svg`;
  const graph = [{
    '@type': 'EducationalOrganization', '@id': `${org.url}/#org`, name: org.name, url: `${org.url}/`, logo,
    email: org.email, telephone: org.phone, sameAs: [org.instagram.url, org.linkedin.url],
    address: { '@type': 'PostalAddress', streetAddress: org.home.street, addressLocality: org.home.locality, addressRegion: org.home.region, postalCode: org.home.postal, addressCountry: 'US' },
    description: org.about,
    ...(org.nonprofit ? { nonprofitStatus: 'https://schema.org/Nonprofit501c3', taxID: org.nonprofit.ein } : {}),
    areaServed: { '@type': 'AdministrativeArea', name: 'Anne Arundel County, Maryland' },
  }];
  const s = ctx.scrimmage;
  if (['home', 'events', 'event'].includes(page.type)) {
    graph.push({
      '@type': 'Event', name: `${s.edition} ${s.title}`, startDate: s.start, endDate: s.end,
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled',
      location: { '@type': 'Place', name: s.venue, address: { '@type': 'PostalAddress', streetAddress: '101 Monroe St', addressLocality: 'Rockville', addressRegion: 'MD', postalCode: '20850', addressCountry: 'US' } },
      image: [`${org.url}/assets/img/flyer-rockville.webp`], description: `${s.tagline} ${s.audience}.`,
      organizer: { '@id': `${org.url}/#org` },
      offers: { '@type': 'Offer', price: '65', priceCurrency: 'USD', url: `${org.url}/${s.register}`, availability: 'https://schema.org/LimitedAvailability' },
    });
  }
  if (['class', 'math', 'camp', 'fll', 'space'].includes(page.type)) {
    graph.push({ '@type': 'Course', name: page.title, description: page.description, provider: { '@id': `${org.url}/#org` } });
  }
  if (page.type === 'faq') {
    graph.push({
      '@type': 'FAQPage', mainEntity: page.items.map((it) => ({
        '@type': 'Question', name: it.q,
        acceptedAnswer: { '@type': 'Answer', text: [...(it.a || []), ...(it.list || [])].join(' ') },
      })),
    });
  }
  const trail = ctx.trail || [];
  if (trail.length) {
    graph.push({
      '@type': 'BreadcrumbList', itemListElement: [['Home', 'index.html'], ...trail].map(([name, href], i) => ({
        '@type': 'ListItem', position: i + 1, name, ...(href ? { item: `${org.url}/${href === 'index.html' ? '' : href}` } : {}),
      })),
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

export function shell(ctx, main) {
  const { page, theme, org } = ctx;
  // header/footer render after <main>, so collect the page's icon sprite last
  const head = theme.header(ctx), foot = theme.footer(ctx), after = theme.afterFooter ? theme.afterFooter(ctx) : '';
  const sprite = iconSprite();
  // A designed 1200×630 card when there is one (scripts/social-cards.cjs), else the page photo
  const card = hasAsset(`assets/social/${page.slug}.jpg`);
  const og = card ? `${org.url}/assets/social/${page.slug}.jpg` : page.ogImage ? `${org.url}/assets/img/${page.ogImage}.webp` : `${org.url}/assets/brand/og-card.png`;
  const title = page.seoTitle || `${page.title} — ${org.name}`;
  return `<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.type === 'home' ? `<meta name="keywords" content="${esc(org.keywords)}">\n` : ''}<link rel="canonical" href="${canonical(ctx, page)}">
${ctx.preview || page.noindex ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<meta name="theme-color" content="${theme.themeColor}">
<meta property="og:site_name" content="${org.name}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(page.seoTitle || page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${canonical(ctx, page)}">
<meta property="og:image" content="${og}">
${card ? `<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="${esc(page.title)} — ${org.name}">\n` : ''}
<meta name="twitter:card" content="summary_large_image">
${hasAsset('assets/brand/favicon.ico') ? `<link rel="icon" href="${ctx.root}${fingerprint('assets/brand/favicon.ico')}" sizes="32x32">\n` : ''}<link rel="icon" href="${ctx.root}${fingerprint('assets/brand/stem-space-mark.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${ctx.root}${fingerprint('assets/brand/apple-touch-icon.png')}">
<link rel="manifest" href="site.webmanifest">
${(theme.preload || []).map((f) => `<link rel="preload" href="${ctx.root}assets/fonts/${f}" as="font" type="font/woff2" crossorigin>`).join('\n')}
${theme.headLinks ? theme.headLinks(ctx, page) : ''}
<link rel="stylesheet" href="${ctx.css || 'styles.css'}">
<script>document.documentElement.classList.replace('no-js','js');try{if(!sessionStorage.getItem('ss-intro')){document.documentElement.classList.add('logo-intro');sessionStorage.setItem('ss-intro','1')}}catch(e){}</script>
<script>addEventListener('pagereveal',e=>{const v=e.viewTransition;if(v){v.ready.catch(()=>{});v.finished.catch(()=>{});}})</script>
<script type="application/ld+json">${jsonLd(ctx, page)}</script>
</head>
<body class="theme-${theme.id} page-${page.type} page--${page.slug}">
${sprite}
<div class="progress" aria-hidden="true"></div>
<a class="skip-link" href="#main">Skip to content</a>
${head}
<main id="main" tabindex="-1">
${main}
</main>
${foot}
${after}
<script src="${ctx.js || `${ctx.root}assets/js/site.js`}" defer></script>
</body>
</html>
`;
}

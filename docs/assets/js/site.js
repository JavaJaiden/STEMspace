/* STEM Space redesign — shared behaviour for all three design versions.
   Vanilla JS, no dependencies. Every feature degrades gracefully without JS. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Pause motion: one switch stops every ongoing animation (orbits, the
        turning planets, twinkling stars, map pulses, slideshows, the ticking
        seconds) and the choice is remembered from page to page. Short one-off
        entrances still play. With reduced motion set, the switch isn't needed. */
  let motionOff = false;
  try { motionOff = !reduceMotion && localStorage.getItem('ss-motion') === 'paused'; } catch (e) { /* storage blocked */ }
  const applyMotion = () => {
    document.documentElement.classList.toggle('motion-paused', motionOff);
    $$('svg').forEach((s) => { if (s.pauseAnimations) { if (motionOff) s.pauseAnimations(); else if (s.dataset.offscreen !== '1') s.unpauseAnimations(); } });
    $$('[data-motion-toggle]').forEach((b) => {
      const word = motionOff ? 'Play motion' : 'Pause motion';
      b.setAttribute('aria-pressed', String(motionOff)); b.title = word;
      const label = $('[data-motion-label]', b);
      if (label) label.textContent = word; else b.setAttribute('aria-label', word);
    });
    document.dispatchEvent(new Event('ss:motion'));
  };
  if (!reduceMotion) {
    $$('[data-motion-toggle]').forEach((b) => {
      b.hidden = false;
      b.addEventListener('click', () => {
        motionOff = !motionOff;
        try { localStorage.setItem('ss-motion', motionOff ? 'paused' : 'on'); } catch (e) { /* storage blocked */ }
        applyMotion();
      });
    });
    if (motionOff) applyMotion();
  }

  /* ── Orbits rest while they're off screen: an SVG animation nobody can see
        still costs a phone work on every frame, so it pauses until it's back. */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const moving = $$('svg').filter((s) => s.pauseAnimations && s.querySelector('animate, animateMotion, animateTransform'));
    const watch = new IntersectionObserver((entries) => entries.forEach(({ target: s, isIntersecting }) => {
      s.dataset.offscreen = isIntersecting ? '' : '1';
      if (!isIntersecting) s.pauseAnimations(); else if (!motionOff) s.unpauseAnimations();
    }), { rootMargin: '120px 0px' });
    moving.forEach((s) => watch.observe(s));
  }

  /* ── Header: scrolled state; tucks away while reading down, returns on scroll up ── */
  const header = $('[data-header]');
  if (header) {
    let lastY = window.scrollY, ticking = false;
    const update = () => {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 8);
      const open = header.querySelector('.is-open') || document.documentElement.classList.contains('has-drawer');
      if (!open && !header.contains(document.activeElement)) {
        if (y > lastY + 6 && y > 480) header.classList.add('is-tucked');
        else if (y < lastY - 6 || y < 120) header.classList.remove('is-tucked');
      }
      lastY = y; ticking = false;
    };
    update();
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    header.addEventListener('focusin', () => header.classList.remove('is-tucked'));
  }

  /* ── Page transitions: the clicked card's photo becomes the next page's hero ── */
  // Cross-document View Transitions (CSS @view-transition) do the animation; this
  // only names the image the visitor clicked so the browser can morph it.
  const supportsVT = 'onpageswap' in window && !reduceMotion;
  if (supportsVT) {
    const clear = () => $$('[data-vt-tagged]').forEach((el) => { el.style.viewTransitionName = ''; el.removeAttribute('data-vt-tagged'); });
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-lightbox')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      const pic = a.querySelector('img');
      if (!pic) return;
      clear();
      const own = $('.phero__img');
      if (own) { own.style.viewTransitionName = 'none'; own.setAttribute('data-vt-tagged', ''); }
      pic.style.viewTransitionName = 'hero-media';
      pic.setAttribute('data-vt-tagged', '');
    });
    window.addEventListener('pageshow', (e) => { if (e.persisted) clear(); });
    window.addEventListener('pageswap', (e) => { const v = e.viewTransition; if (v) { v.ready.catch(() => {}); v.finished.catch(() => {}); } });
  }

  /* ── Headlines: words rise out of a mask ───────────────────────────────── */
  if (!reduceMotion) {
    const split = (el) => {
      if (el.dataset.split === 'done') return;
      let i = 0;
      const walk = (node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const parts = n.textContent.split(/(\s+)/);
            if (!parts.some((p) => p.trim())) return;
            const frag = document.createDocumentFragment();
            parts.forEach((p) => {
              if (!p) return;
              if (!p.trim()) { frag.appendChild(document.createTextNode(p)); return; }
              const w = document.createElement('span'); w.className = 'w';
              const inner = document.createElement('span'); inner.className = 'w__i'; inner.style.setProperty('--i', i++); inner.textContent = p;
              w.appendChild(inner); frag.appendChild(w);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1 && n.namespaceURI === 'http://www.w3.org/1999/xhtml' && !n.querySelector('svg, img, br')) {
            walk(n);
          } else if (n.nodeType === 1) {
            n.classList.add('w-solid'); n.style.setProperty('--i', i++);
          }
        });
      };
      walk(el);
      el.dataset.split = 'done';
      el.classList.add('is-split');
    };
    $$('.phero__title, .ob-hero__title, .lp-hero__title, .bp-hero__title, .section__title, .cta-band__title').forEach(split);
    requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('is-loaded')));
  }

  /* ── Desktop menus ────────────────────────────────────────────────────── */
  const menuButtons = $$('[data-menu]');
  const closeMenus = (except) => menuButtons.forEach((b) => {
    if (b !== except) { b.setAttribute('aria-expanded', 'false'); b.parentElement.classList.remove('is-open'); }
  });
  menuButtons.forEach((btn) => {
    const item = btn.parentElement;
    const setOpen = (open) => { btn.setAttribute('aria-expanded', String(open)); item.classList.toggle('is-open', open); };
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      closeMenus(btn);
      // A click right after hover-opening keeps the menu open instead of toggling it shut.
      if (item.dataset.hoverOpen === '1') { item.dataset.hoverOpen = ''; setOpen(true); return; }
      setOpen(btn.getAttribute('aria-expanded') !== 'true');
    });
    item.addEventListener('mouseenter', () => { if (window.matchMedia('(hover: hover)').matches) { closeMenus(btn); setOpen(true); item.dataset.hoverOpen = '1'; } });
    item.addEventListener('mouseleave', () => { if (window.matchMedia('(hover: hover)').matches) { setOpen(false); item.dataset.hoverOpen = ''; } });
    item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) { btn.setAttribute('aria-expanded', 'false'); item.classList.remove('is-open'); } });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.has-menu')) closeMenus(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = menuButtons.find((b) => b.getAttribute('aria-expanded') === 'true');
    if (open) { closeMenus(); open.focus(); }
  });

  /* ── Mobile drawer ────────────────────────────────────────────────────── */
  const drawer = $('[data-drawer]');
  const toggle = $('[data-drawer-toggle]');
  if (drawer && toggle) {
    let lastFocus = null;
    const focusables = () => $$('a[href], button:not([disabled]), summary, [tabindex]:not([tabindex="-1"])', drawer).filter((el) => el.offsetParent !== null);
    const open = () => {
      lastFocus = document.activeElement;
      drawer.hidden = false;
      requestAnimationFrame(() => drawer.classList.add('is-open'));
      document.documentElement.classList.add('has-drawer');
      toggle.setAttribute('aria-expanded', 'true');
      (focusables()[1] || focusables()[0])?.focus();
    };
    const close = () => {
      drawer.classList.remove('is-open');
      document.documentElement.classList.remove('has-drawer');
      toggle.setAttribute('aria-expanded', 'false');
      setTimeout(() => { drawer.hidden = true; }, reduceMotion ? 0 : 260);
      lastFocus?.focus();
    };
    toggle.addEventListener('click', open);
    $$('[data-drawer-close]', drawer).forEach((b) => b.addEventListener('click', close));
    drawer.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab') return;
      const f = focusables(); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    window.matchMedia('(min-width: 1101px)').addEventListener('change', (m) => { if (m.matches && !drawer.hidden) close(); });
  }

  /* ── Program finder (also powers the summer schedule filter) ──────────── */
  $$('[data-finder]').forEach((finder) => {
    const state = { type: 'all', stage: 'all' };
    const items = $$('[data-finder-list] > *', finder);
    const countEl = $('[data-count]', finder);
    const countLabel = $('[data-count-label]', finder);
    const empty = $('[data-finder-empty]', finder);
    const groups = $$('[data-filter]', finder);
    const noun = countLabel ? countLabel.textContent.replace(/s$/, '') : 'program';
    const apply = (push) => {
      let n = 0;
      items.forEach((el) => {
        const okType = state.type === 'all' || el.dataset.type === state.type;
        const okStage = state.stage === 'all' || (el.dataset.stages || '').split(' ').includes(state.stage);
        const show = okType && okStage;
        el.hidden = !show;
        if (show) n += 1;
      });
      $$('[data-week]', finder).forEach((w) => { w.hidden = !$$('[data-finder-list] > *', w).some((el) => !el.hidden); });
      $$('[data-month]', finder).forEach((m) => { m.hidden = !$$('[data-week]', m).some((w) => !w.hidden); });
      if (countEl) countEl.textContent = n;
      if (countLabel) countLabel.textContent = n === 1 ? noun : `${noun}s`;
      if (empty) empty.hidden = n !== 0;
      groups.forEach((g) => $$('.chip', g).forEach((c) => {
        const on = c.dataset.value === state[g.dataset.filter];
        c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on));
      }));
      if (push && finder.hasAttribute('data-finder') && !finder.closest('.schedule') && history.replaceState) {
        const u = new URL(location.href);
        ['type', 'stage'].forEach((k) => (state[k] === 'all' ? u.searchParams.delete(k) : u.searchParams.set(k, state[k])));
        history.replaceState(null, '', u);
      }
    };
    groups.forEach((g) => g.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip'); if (!chip) return;
      state[g.dataset.filter] = chip.dataset.value; apply(true);
    }));
    $$('[data-finder-reset]', finder).forEach((b) => b.addEventListener('click', () => { state.type = 'all'; state.stage = 'all'; apply(true); }));
    const params = new URLSearchParams(location.search);
    ['type', 'stage'].forEach((k) => {
      const v = params.get(k);
      if (v && groups.some((g) => g.dataset.filter === k && $(`.chip[data-value="${CSS.escape(v)}"]`, g))) state[k] = v;
    });
    apply(false);
  });

  /* Quick-finder selects (homepage) */
  $$('[data-quickfind]').forEach((form) => form.addEventListener('submit', (e) => {
    e.preventDefault();
    const u = new URL(form.getAttribute('action'), location.href);
    new FormData(form).forEach((v, k) => { if (v && v !== 'all') u.searchParams.set(k, v); });
    location.href = u.toString();
  }));

  /* ── Countdown ────────────────────────────────────────────────────────── */
  // Orbit sets each number as odometer columns: a strip of digits in a one-digit
  // window. Counting down, the new digit drops in from above; when a digit wraps
  // (0 → 9, 00 → 59) it borrows the slot above the 0, then quietly snaps home.
  const odometer = document.body.classList.contains('theme-orbit') && !reduceMotion;
  // Seconds click over in a quarter of a second and then rest, so they read as
  // a clock, not a blur; minutes, hours and days take a slower, fuller roll.
  const odoEase = (strip) => (strip.closest('[data-cd="s"]') ? 'transform .26s cubic-bezier(.3, .7, .2, 1)' : 'transform .7s cubic-bezier(.25, .8, .25, 1)');
  const odoPlace = (strip, i, animate) => { strip.style.transition = animate && !motionOff ? odoEase(strip) : 'none'; strip.style.transform = `translateY(${(-i * 100) / 11}%)`; };
  const odoColumn = (d) => {
    const col = document.createElement('span'); col.className = 'odo__col'; col.dataset.d = d;
    const strip = document.createElement('span'); strip.className = 'odo__strip';
    strip.innerHTML = `<span>${d}</span>${'0123456789'.split('').map((n) => `<span>${n}</span>`).join('')}`;
    col.append(strip); odoPlace(strip, +d + 1, false);
    return col;
  };
  const odoRoll = (col, d) => {
    const strip = col.firstChild; const prev = +col.dataset.d;
    if (prev === d) return;
    col.dataset.d = d;
    // a wrap still settling (showing the borrowed digit): finish it first
    if (col.t) { clearTimeout(col.t); col.t = 0; odoPlace(strip, prev + 1, false); strip.getBoundingClientRect(); }
    if (d < prev) { odoPlace(strip, d + 1, true); return; }
    if (prev !== 0) { odoPlace(strip, d + 1, false); return; } // a jump (the tab was asleep): no spin
    strip.firstChild.textContent = d;
    odoPlace(strip, 0, true);
    col.t = setTimeout(() => { col.t = 0; odoPlace(strip, d + 1, false); }, strip.closest('[data-cd="s"]') ? 300 : 740);
  };
  const setNum = (el, str) => {
    if (!odometer) { el.textContent = str; return; }
    if (el.dataset.v === str) return;
    const fresh = !el.dataset.v || el.dataset.v.length !== str.length;
    el.dataset.v = str;
    if (fresh) { el.textContent = ''; el.classList.add('odo'); [...str].forEach((ch) => el.append(odoColumn(ch))); return; }
    [...str].forEach((ch, i) => odoRoll(el.children[i], +ch));
  };
  $$('[data-countdown]').forEach((el) => {
    const target = new Date(el.dataset.countdown).getTime();
    const cells = { d: $('[data-cd="d"]', el), h: $('[data-cd="h"]', el), m: $('[data-cd="m"]', el), s: $('[data-cd="s"]', el) };
    const pad = (n) => String(n).padStart(2, '0');
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        el.classList.add('is-past');
        el.innerHTML = '<p class="countdown__done">This event has started or already happened — thank you to every team who joined us!</p>';
        return false;
      }
      const d = Math.floor(diff / 864e5), h = Math.floor((diff % 864e5) / 36e5), m = Math.floor((diff % 36e5) / 6e4), s = Math.floor((diff % 6e4) / 1e3);
      setNum(cells.d, String(d)); setNum(cells.h, pad(h)); setNum(cells.m, pad(m)); if (cells.s) setNum(cells.s, pad(s));
      el.setAttribute('aria-label', `${d} days, ${h} hours and ${m} minutes to go`);
      return true;
    };
    if (tick()) { const t = setInterval(() => { if (!tick()) clearInterval(t); }, 1000); }
  });

  /* ── Share an event: the phone's share sheet where there is one, otherwise
        copy the link. Hidden unless the browser can do one or the other. ── */
  $$('[data-share]').forEach((b) => {
    if (!navigator.share && !(navigator.clipboard && window.isSecureContext)) return;
    const label = $('span', b); const word = label.textContent;
    const status = b.parentNode.querySelector('[data-share-status]');
    b.hidden = false;
    b.addEventListener('click', async () => {
      const url = location.href.split('#')[0];
      try {
        if (navigator.share) await navigator.share({ title: document.title, url });
        else {
          await navigator.clipboard.writeText(url);
          label.textContent = 'Link copied'; if (status) status.textContent = 'Link copied';
          setTimeout(() => { label.textContent = word; if (status) status.textContent = ''; }, 2400);
        }
      } catch (e) { /* the share sheet was closed */ }
    });
  });

  /* ── Carousel (scroll-snap track; JS adds arrows, dots, autoplay) ─────── */
  $$('[data-carousel]').forEach((root) => {
    const track = $('.carousel__track', root);
    const slides = $$('.carousel__slide', root);
    const dotsWrap = $('[data-dots]', root);
    const toggleBtn = $('[data-toggle]', root);
    if (!track || slides.length < 2) { root.classList.add('is-static'); return; }
    let index = 0, timer = null;
    let playing = !reduceMotion && !motionOff && Number(root.dataset.autoplay) > 0;
    const dots = slides.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'carousel__dot'; b.setAttribute('aria-label', `Go to slide ${i + 1}`);
      b.addEventListener('click', () => { go(i); stop(); });
      dotsWrap?.appendChild(b); return b;
    });
    const mark = () => dots.forEach((d, i) => d.setAttribute('aria-current', String(i === index)));
    const go = (i) => {
      index = (i + slides.length) % slides.length;
      track.scrollTo({ left: slides[index].offsetLeft - track.offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
      mark();
    };
    const start = () => { if (!playing) return; clearInterval(timer); timer = setInterval(() => go(index + 1), Number(root.dataset.autoplay)); root.classList.add('is-playing'); };
    const stop = () => { clearInterval(timer); playing = false; root.classList.remove('is-playing'); toggleBtn?.setAttribute('aria-label', 'Play slideshow'); };
    $('[data-prev]', root)?.addEventListener('click', () => { go(index - 1); stop(); });
    $('[data-next]', root)?.addEventListener('click', () => { go(index + 1); stop(); });
    toggleBtn?.addEventListener('click', () => {
      if (playing) stop(); else { playing = true; toggleBtn.setAttribute('aria-label', 'Pause slideshow'); go(index + 1); start(); }
    });
    if (!playing) toggleBtn?.setAttribute('aria-label', 'Play slideshow');
    let scrollT;
    track.addEventListener('scroll', () => {
      clearTimeout(scrollT);
      scrollT = setTimeout(() => {
        const x = track.scrollLeft;
        let best = 0; slides.forEach((s, i) => { if (Math.abs(s.offsetLeft - track.offsetLeft - x) < Math.abs(slides[best].offsetLeft - track.offsetLeft - x)) best = i; });
        index = best; mark();
      }, 80);
    }, { passive: true });
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { go(index + 1); stop(); } if (e.key === 'ArrowLeft') { go(index - 1); stop(); } });
    root.addEventListener('mouseenter', () => clearInterval(timer));
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', () => clearInterval(timer));
    document.addEventListener('ss:motion', () => { if (motionOff && playing) stop(); });
    mark(); start();
  });

  /* ── Lightbox (native <dialog>) ───────────────────────────────────────── */
  const dlg = $('[data-lightbox-dialog]');
  if (dlg && typeof dlg.showModal === 'function') {
    const imgEl = $('.lightbox__img', dlg), cap = $('.lightbox__caption', dlg);
    let group = [], at = 0;
    const show = (i) => {
      at = (i + group.length) % group.length;
      const a = group[at];
      imgEl.src = a.getAttribute('href');
      imgEl.alt = a.dataset.caption || '';
      cap.textContent = a.dataset.caption || '';
      dlg.classList.toggle('is-single', group.length < 2);
    };
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-lightbox]');
      if (!a || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      group = $$(`a[data-lightbox="${CSS.escape(a.dataset.lightbox)}"]`);
      show(group.indexOf(a));
      dlg.showModal();
    });
    $('[data-lb-close]', dlg).addEventListener('click', () => dlg.close());
    $('[data-lb-prev]', dlg).addEventListener('click', () => show(at - 1));
    $('[data-lb-next]', dlg).addEventListener('click', () => show(at + 1));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
  }

  /* ── Forms: POST to data-endpoint when configured, else open email ────── */
  $$('form[data-form]').forEach((form) => {
    const status = $('.form-status', form);
    const say = (msg, kind) => { if (status) { status.textContent = msg; status.dataset.kind = kind; } };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const invalid = $$('input, textarea', form).filter((f) => !f.checkValidity());
      $$('input, textarea', form).forEach((f) => f.setAttribute('aria-invalid', String(!f.checkValidity())));
      if (invalid.length) { invalid[0].focus(); say('Please fill in the required fields (marked *) with a valid email address.', 'error'); return; }
      const data = Object.fromEntries(new FormData(form));
      const endpoint = form.dataset.endpoint;
      if (endpoint) {
        try {
          const r = await fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
          if (!r.ok) throw new Error(r.status);
          form.reset(); say(form.dataset.form === 'newsletter' ? 'Thanks for subscribing!' : 'Thanks! We’ll be in touch soon.', 'ok');
        } catch { say('Something went wrong. Please email us directly.', 'error'); }
        return;
      }
      const to = form.dataset.mailto;
      const subject = form.dataset.form === 'newsletter' ? 'Subscribe me to STEM Space updates' : `Website message from ${data.first || ''} ${data.last || ''}`.trim();
      const body = form.dataset.form === 'newsletter'
        ? `Please add ${data.email} to the STEM Space email list.`
        : `${data.comment || ''}\n\n— ${data.first || ''} ${data.last || ''} (${data.email || ''})`;
      window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      say('Opening your email app to send this to STEM Space…', 'ok');
    });
  });

  /* ── JotForm iframe auto-height ───────────────────────────────────────── */
  window.addEventListener('message', (e) => {
    if (typeof e.data !== 'string' || !/jotform/.test(e.origin)) return;
    const [cmd, val, id] = e.data.split(':');
    if (cmd === 'setHeight') {
      const frame = document.getElementById(`JotFormIFrame-${id}`);
      if (frame) frame.style.height = `${Math.max(600, Number(val) + 20)}px`;
    }
  });

  /* ── Reveal on scroll: items that arrive together cascade in ───────────── */
  const reveals = $$('[data-reveal]');
  if (reveals.length && 'IntersectionObserver' in window && !reduceMotion) {
    document.documentElement.classList.add('reveal-ready');
    const io = new IntersectionObserver((entries) => {
      const arriving = entries.filter((en) => en.isIntersecting).map((en) => en.target)
        .sort((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return (ra.top - rb.top) || (ra.left - rb.left); });
      arriving.forEach((el, k) => {
        el.style.setProperty('--reveal-delay', `${Math.min(k, 8) * 75}ms`);
        el.classList.add('is-revealed');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  }

  /* ── Countdown digits tick (themes without the odometer) ─────────────────── */
  if (!reduceMotion && !odometer) {
    $$('[data-countdown] [data-cd]').forEach((cell) => {
      new MutationObserver(() => { cell.classList.remove('is-tick'); void cell.offsetWidth; cell.classList.add('is-tick'); })
        .observe(cell, { childList: true, characterData: true, subtree: true });
    });
  }

  /* ── Mobile drawer items cascade in ────────────────────────────────────── */
  $$('.drawer__list > li, .drawer__actions > *').forEach((li, i) => li.style.setProperty('--i', i));

  /* ── Orbit: the programs list's picture follows the cursor ───────────────── */
  const plist = $('.ob-plist');
  if (plist && !reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, first = true;
    const step = () => {
      x += (tx - x) * 0.16; y += (ty - y) * 0.16;
      plist.style.setProperty('--px', `${x.toFixed(1)}px`); plist.style.setProperty('--py', `${y.toFixed(1)}px`);
      plist.style.setProperty('--pr', `${Math.max(-8, Math.min(8, (tx - x) * 0.04)).toFixed(2)}deg`);
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.4 ? requestAnimationFrame(step) : 0;
    };
    plist.addEventListener('pointermove', (e) => {
      const r = plist.getBoundingClientRect(); tx = e.clientX - r.left + 170; ty = e.clientY - r.top;
      if (first) { x = tx; y = ty; first = false; }
      if (!raf) raf = requestAnimationFrame(step);
    });
    plist.addEventListener('pointerleave', () => { first = true; });
  }

  /* ── Orbit: the balloon ascent follows the scroll ───────────────────────── */
  const ascent = $('.ob-ascent');
  if (ascent && !reduceMotion) {
    ascent.classList.add('is-live');
    const alt = $('[data-alt]', ascent);
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = ascent.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      ascent.style.setProperty('--p', p.toFixed(4));
      if (alt) alt.textContent = (Math.round(p * 1000) * 100).toLocaleString('en-US');
    };
    window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ── Orbit: with reduced motion the hero rocket and moons stay parked ────── */
  if (reduceMotion) $$('svg.ob-orbit').forEach((svg) => { if (svg.pauseAnimations) { svg.pauseAnimations(); svg.setCurrentTime(3.2); } });

  /* ── Orbit: the home planet turns, one STEM Space photo after another ──────
     Each new face is moved to the top of the stack and fades in over the one
     before, so the planet never dims between photos. The other photos load
     after the page has, and the planet rests while it is off screen. */
  const faces = $$('.ob-orbit__face');
  if (faces.length > 1 && !reduceMotion) {
    const ready = new Set([faces[0]]);
    const fetchFaces = () => faces.forEach((f) => {
      if (ready.has(f) || !f.dataset.href) return;
      const im = new Image(); im.src = f.dataset.href;
      (im.decode ? im.decode() : Promise.resolve()).then(() => { f.setAttribute('href', f.dataset.href); ready.add(f); }).catch(() => {});
    });
    if (document.readyState === 'complete') setTimeout(fetchFaces, 900);
    else window.addEventListener('load', () => setTimeout(fetchFaces, 900), { once: true });
    let k = 0, timer = 0, onScreen = true;
    const turn = () => {
      let n = k;
      do { n = (n + 1) % faces.length; } while (!ready.has(faces[n]) && n !== k);
      if (n === k) return;
      const f = faces[n]; k = n;
      f.style.transition = 'none'; f.classList.remove('is-on');
      f.parentNode.appendChild(f); f.getBoundingClientRect();
      f.style.transition = ''; f.classList.add('is-on');
    };
    const run = () => { clearInterval(timer); timer = onScreen && !document.hidden && !motionOff ? setInterval(turn, 6500) : 0; };
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; run(); }).observe(faces[0].closest('svg'));
    document.addEventListener('visibilitychange', run);
    document.addEventListener('ss:motion', run);
    run();
  }

  /* ── Venue map: a pannable map opens on its busiest area; hovering or
        focusing a venue in the list lights up its pin ─────────────────────── */
  $$('[data-map-focus]').forEach((frame) => {
    const fit = () => { if (frame.scrollWidth > frame.clientWidth) frame.scrollLeft = frame.scrollWidth * Number(frame.dataset.mapFocus) - frame.clientWidth / 2; };
    fit();
    window.addEventListener('load', fit, { once: true });
  });
  const pins = new Map($$('[data-site]').filter((el) => el.closest('svg')).map((g) => [g.dataset.site, g]));
  if (pins.size) {
    $$('[data-site]').filter((el) => !el.closest('svg')).forEach((item) => {
      const pin = pins.get(item.dataset.site);
      if (!pin) return;
      const on = () => pin.classList.add('is-hot');
      const off = () => pin.classList.remove('is-hot');
      item.addEventListener('mouseenter', on); item.addEventListener('mouseleave', off);
      item.addEventListener('focusin', on); item.addEventListener('focusout', off);
    });
  }
})();

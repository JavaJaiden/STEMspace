/* STEM Space redesign — shared behaviour for all three design versions.
   Vanilla JS, no dependencies. Every feature degrades gracefully without JS. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
      cells.d.textContent = d; cells.h.textContent = pad(h); cells.m.textContent = pad(m); if (cells.s) cells.s.textContent = pad(s);
      el.setAttribute('aria-label', `${d} days, ${h} hours and ${m} minutes to go`);
      return true;
    };
    if (tick()) { const t = setInterval(() => { if (!tick()) clearInterval(t); }, 1000); }
  });

  /* ── Carousel (scroll-snap track; JS adds arrows, dots, autoplay) ─────── */
  $$('[data-carousel]').forEach((root) => {
    const track = $('.carousel__track', root);
    const slides = $$('.carousel__slide', root);
    const dotsWrap = $('[data-dots]', root);
    const toggleBtn = $('[data-toggle]', root);
    if (!track || slides.length < 2) { root.classList.add('is-static'); return; }
    let index = 0, timer = null;
    let playing = !reduceMotion && Number(root.dataset.autoplay) > 0;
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

  /* ── Countdown digits tick ─────────────────────────────────────────────── */
  if (!reduceMotion) {
    $$('[data-countdown] [data-cd]').forEach((cell) => {
      new MutationObserver(() => { cell.classList.remove('is-tick'); void cell.offsetWidth; cell.classList.add('is-tick'); })
        .observe(cell, { childList: true, characterData: true, subtree: true });
    });
  }

  /* ── Mobile drawer items cascade in ────────────────────────────────────── */
  $$('.drawer__list > li, .drawer__actions > *').forEach((li, i) => li.style.setProperty('--i', i));

  /* ── Orbit: cards lit by the cursor; the hero system leans toward it ──── */
  if (document.body.classList.contains('theme-orbit') && !reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const lit = '.ob-m a, .ob-tx__card, .ob-involved__grid a, .pcard__link, .reg a, .way a, .resource a, .get, .ob-panel, .ob-clockcard';
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest(lit);
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`);
      el.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`);
    }, { passive: true });
    const sys = $('.ob-system');
    const stage = sys && sys.closest('.ob-hero');
    if (stage) {
      let raf = 0;
      stage.addEventListener('pointermove', (e) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = stage.getBoundingClientRect();
          sys.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
          sys.style.setProperty('--ty', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
        });
      });
      stage.addEventListener('pointerleave', () => { sys.style.setProperty('--tx', '0'); sys.style.setProperty('--ty', '0'); });
    }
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

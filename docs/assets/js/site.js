/* STEM Space redesign — shared behaviour for all three design versions.
   Vanilla JS, no dependencies. Every feature degrades gracefully without JS. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Header: scrolled state ───────────────────────────────────────────── */
  const header = $('[data-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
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

  /* ── Reveal on scroll ─────────────────────────────────────────────────── */
  const reveals = $$('[data-reveal]');
  if (reveals.length && 'IntersectionObserver' in window && !reduceMotion) {
    document.documentElement.classList.add('reveal-ready');
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-revealed'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  }
})();

'use strict';
/* AURA SEOUL · site behaviour (ko / en / ja)
   - Strings for each language live in TEXT below. Edit them there.
   - Booking: Cal.com inline embed (1DAY / 3DAY tabs). The widget is loaded lazily when
     the booking section comes near the viewport, and if it cannot render, the page shows
     the direct Cal.com links and the phone number instead of an empty box. */

const root = document.querySelector('.aura-content');
const LANG = (root && root.getAttribute('lang')) || 'ko';

const TEXT = {
  ko: { pause: '슬라이드 자동 전환 멈추기', play: '슬라이드 자동 전환 시작' },
  en: { pause: 'Pause slideshow', play: 'Play slideshow' },
  ja: { pause: 'スライドショーを一時停止', play: 'スライドショーを再生' }
};
const T = TEXT[LANG] || TEXT.ko;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Header state + floating buttons ---------- */
const header = $('#header'), floatPc = $('#floatPc'), floatM = $('.float-cta');
function onScroll() {
  const y = window.scrollY;
  header && header.classList.toggle('scrolled', y > 40);
  floatPc && floatPc.classList.toggle('show', y > window.innerHeight * 0.6);
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Hide floating buttons while the booking section is on screen so they never cover it.
const reserve = $('#reserve');
if (reserve && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => {
    const v = e.isIntersecting ? 'hidden' : '';
    if (floatPc) floatPc.style.visibility = v;
    if (floatM) floatM.style.visibility = v;
  }, { threshold: 0.15 }).observe(reserve);
}

/* ---------- Reveal on scroll ---------- */
if (reduceMotion || !('IntersectionObserver' in window)) $$('.reveal').forEach(el => el.classList.add('in'));
else {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));
}

/* ---------- Intro banner: portrait slide ↔ first-visit slide ---------- */
const banner = $('.intro-banner');
if (banner) {
  const slides = [$('#portrait', banner), $('#experience', banner)];
  const dots = $$('.banner-controls button[aria-controls]', banner);
  const toggle = $('.rotation-toggle', banner);
  let index = 0, timer = null, paused = reduceMotion;
  function show(i) {
    index = i;
    banner.classList.toggle('show-experience', i === 1);
    banner.classList.toggle('copy-visible', i === 0);
    slides.forEach((s, n) => { if (!s) return; if (n === i) s.removeAttribute('inert'); else s.setAttribute('inert', ''); });
    dots.forEach((d, n) => d.setAttribute('aria-pressed', String(n === i)));
  }
  function start() { stop(); if (!paused) timer = setInterval(() => show(index ? 0 : 1), 6000); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  function setPaused(p) {
    paused = p;
    if (toggle) { toggle.classList.toggle('is-paused', p); toggle.setAttribute('aria-label', p ? T.play : T.pause); }
    p ? stop() : start();
  }
  dots.forEach((d, n) => d.addEventListener('click', () => { show(n); start(); }));
  toggle && toggle.addEventListener('click', () => setPaused(!paused));
  // Pause while keyboard focus is inside the banner so content doesn't move under the user.
  banner.addEventListener('focusin', stop);
  banner.addEventListener('focusout', () => { if (!banner.contains(document.activeElement)) start(); });
  show(0); setPaused(paused);
}

/* ---------- Booking: Cal.com inline embed with class tabs ---------- */
const book = $('#book');
if (book) {
  const CAL_SRC = 'https://app.cal.com/embed/embed.js';
  const tabs = $$('.book-tabs [role=tab]', book);
  const panels = $$('.cal-panel', book);
  const fallback = $('.cal-fallback', book);
  const started = {};
  let calPromise = null;

  function showFallback() { if (fallback) fallback.hidden = false; }

  function loadCal() {
    if (calPromise) return calPromise;
    calPromise = new Promise((resolve, reject) => {
      if (window.Cal && window.Cal.loaded) return resolve(window.Cal);
      const script = document.createElement('script');
      script.src = CAL_SRC;
      script.async = true;
      script.onload = () => {
        if (!window.Cal) return reject(new Error('Cal not available'));
        window.Cal('init', { origin: 'https://cal.com' });
        resolve(window.Cal);
      };
      script.onerror = () => reject(new Error('Cal script failed'));
      document.head.appendChild(script);
    });
    return calPromise;
  }

  function startPanel(panel) {
    if (!panel || started[panel.id]) return;
    started[panel.id] = true;
    loadCal().then(() => {
      window.Cal('inline', {
        elementOrSelector: '#' + panel.id,
        calLink: panel.getAttribute('data-cal-link'),
        layout: 'month_view',
        config: { theme: 'light', layout: 'month_view' }
      });
      const loading = $('.cal-load', panel);
      if (loading) setTimeout(() => loading.remove(), 2500);
      setTimeout(() => { if (!panel.querySelector('iframe')) showFallback(); }, 15000);
    }).catch(() => { started[panel.id] = false; showFallback(); });
  }

  function selectTab(name) {
    tabs.forEach(t => {
      const on = t.id === 'tab-' + name.toLowerCase();
      t.setAttribute('aria-selected', String(on));
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    panels.forEach(p => {
      const on = p.id === 'panel-' + name.toLowerCase();
      p.hidden = !on;
      p.classList.toggle('is-active', on);
      if (on) startPanel(p);
    });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab.id === 'tab-3day' ? '3DAY' : '1DAY'));
    tab.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      next.click();
    });
  });

  // "Book this class" buttons on the class cards open the matching tab.
  $$('[data-program]').forEach(b => b.addEventListener('click', () => selectTab(b.dataset.program)));

  // Load the calendar only when the section is near the viewport.
  const startDefault = () => startPanel($('.cal-panel.is-active', book));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((es, obs) => {
      if (es.some(e => e.isIntersecting)) { startDefault(); obs.disconnect(); }
    }, { rootMargin: '400px 0px' });
    spy.observe(book);
  } else startDefault();
}

/* ---------- Before & After sliders: drag, swipe, click ---------- */
$$('.ba-slider').forEach(sl => {
  const range = $('.ba-range', sl), tl = $('.ba-tag.l', sl), tr = $('.ba-tag.r', sl);
  const set = v => {
    sl.classList.add('touched'); v = Math.max(0, Math.min(100, v));
    sl.style.setProperty('--pos', v + '%'); range.value = v;
    if (tl) tl.style.opacity = v < 24 ? 0 : 1; if (tr) tr.style.opacity = v > 76 ? 0 : 1;
  };
  const fromX = x => { const r = sl.getBoundingClientRect(); set((x - r.left) / r.width * 100); };
  let drag = false, sx = 0, sy = 0, decided = false, horiz = false;
  sl.addEventListener('pointerdown', e => { drag = true; decided = e.pointerType === 'mouse'; horiz = decided; sx = e.clientX; sy = e.clientY; if (horiz) { sl.setPointerCapture(e.pointerId); fromX(e.clientX); } });
  sl.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!decided) { const dx = Math.abs(e.clientX - sx), dy = Math.abs(e.clientY - sy); if (dx < 6 && dy < 6) return; decided = true; horiz = dx > dy; if (horiz) sl.setPointerCapture(e.pointerId); else { drag = false; return; } }
    if (horiz) { e.preventDefault(); fromX(e.clientX); }
  });
  const end = () => { drag = false; };
  sl.addEventListener('pointerup', end); sl.addEventListener('pointercancel', end);
  sl.addEventListener('click', e => { if (!decided || !horiz) fromX(e.clientX); });
  range.addEventListener('input', () => set(+range.value)); // keyboard ← →
});

/* ---------- Route video (YouTube embed): tap a step to jump; highlight the current step ---------- */
const rv = $('#routeVideo'), rsteps = $$('#routeSteps li');
if (rv && rsteps.length) {
  let player = null;
  const highlight = () => {
    if (!player || !player.getCurrentTime) return;
    const t = player.getCurrentTime();
    let cur = 0; rsteps.forEach((li, i) => { if (t >= parseFloat(li.dataset.t)) cur = i; });
    rsteps.forEach((li, i) => li.classList.toggle('on', i === cur));
  };
  window.onYouTubeIframeAPIReady = () => {
    player = new YT.Player(rv, { events: { onReady: () => setInterval(highlight, 500) } });
  };
  const api = document.createElement('script');
  api.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(api);
  rsteps.forEach(li => {
    li.tabIndex = 0; li.setAttribute('role', 'button');
    const go = () => {
      if (!player || !player.seekTo) return;
      player.seekTo(parseFloat(li.dataset.t), true); player.playVideo();
    };
    li.addEventListener('click', go);
    li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}

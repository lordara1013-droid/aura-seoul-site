'use strict';
/* AURA SEOUL · site behaviour (ko / en / ja / zh-Hans / zh-Hant)
   - Strings for each language live in TEXT below. Edit them there.
   - Booking: Cal.com inline embed (1DAY / 3DAY tabs). The widget is loaded lazily when
     the booking section comes near the viewport, and if it cannot render, the page shows
     the direct Cal.com links and the phone number instead of an empty box. */

const root = document.querySelector('.aura-content');
const LANG = (root && root.getAttribute('lang')) || 'ko';

const TEXT = {
  ko: { pause: '슬라이드 자동 전환 멈추기', play: '슬라이드 자동 전환 시작' },
  en: { pause: 'Pause slideshow', play: 'Play slideshow' },
  ja: { pause: 'スライドショーを一時停止', play: 'スライドショーを再生' },
  'zh-Hans': { pause: '暂停幻灯片自动切换', play: '播放幻灯片自动切换' },
  'zh-Hant': { pause: '暫停投影片自動切換', play: '播放投影片自動切換' }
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
/* Loader is Cal.com's official embed snippet: it defines window.Cal as a queue and pulls
   https://app.cal.com/embed/embed.js once. Each class has its own namespace so both
   widgets can live on one page. */
(function (C, A, L) {
  const p = function (a, ar) { a.q.push(ar); };
  const d = C.document;
  C.Cal = C.Cal || function () {
    const cal = C.Cal, ar = arguments;
    if (!cal.loaded) {
      cal.ns = {};
      cal.q = cal.q || [];
      d.head.appendChild(d.createElement('script')).src = A;
      cal.loaded = true;
    }
    if (ar[0] === L) {
      const api = function () { p(api, arguments); };
      const namespace = ar[1];
      api.q = api.q || [];
      if (typeof namespace === 'string') {
        cal.ns[namespace] = cal.ns[namespace] || api;
        p(cal.ns[namespace], ar);
        p(cal, ['initNamespace', namespace]);
      } else p(cal, ar);
      return;
    }
    p(cal, ar);
  };
})(window, 'https://app.cal.com/embed/embed.js', 'init');

const book = $('#book');
if (book) {
  const NAMESPACE = { 'panel-1day': 'aura-1day', 'panel-3day': 'aura-3day' };
  const tabs = $$('.book-tabs [role=tab]', book);
  const panels = $$('.cal-panel', book);
  const fallback = $('.cal-fallback', book);
  const started = {};

  function showFallback() { if (fallback) fallback.hidden = false; }

  function startPanel(panel) {
    if (!panel || started[panel.id]) return;
    const ns = NAMESPACE[panel.id];
    if (!ns || !window.Cal) { showFallback(); return; }
    started[panel.id] = true;
    try {
      window.Cal('init', ns, { origin: 'https://app.cal.com' });
      window.Cal.ns[ns]('inline', {
        elementOrSelector: '#' + panel.id,
        config: { layout: 'month_view', useSlotsViewOnSmallScreen: 'true' },
        calLink: panel.getAttribute('data-cal-link')
      });
      window.Cal.ns[ns]('ui', {
        hideEventTypeDetails: false,
        layout: 'month_view',
        cssVarsPerTheme: { light: { 'cal-brand': '#173427' } }
      });
    } catch (err) { started[panel.id] = false; showFallback(); return; }

    const loading = $('.cal-load', panel);
    if (loading) setTimeout(() => loading.remove(), 3000);
    // If the widget never renders, offer the direct links and the phone number.
    setTimeout(() => { if (!panel.querySelector('iframe')) showFallback(); }, 15000);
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

/* ---------- Before & After gallery: skin-concern filter + "show more" ---------- */
(function () {
  const section = $('#results');
  if (!section) return;
  const grid = $('.ba-grid', section), more = $('.ba-more', section);
  const filters = $$('.ba-filter', section), cards = grid ? $$('.ba', grid) : [];
  if (!grid || !cards.length) return;
  const narrow = matchMedia('(max-width: 860px)');
  const LIMIT = 1;
  let concern = 'all', expanded = false;

  // One case is shown first so the section stays short; "see more" unfolds the rest of that concern.
  function apply() {
    const match = cards.filter(c => concern === 'all' || c.dataset.concern === concern);
    const cap = expanded ? match.length : Math.min(LIMIT, match.length);
    const rest = match.length - cap;
    cards.forEach(c => {
      const i = match.indexOf(c), visible = i > -1 && i < cap;
      c.hidden = !visible;
      if (visible) c.classList.add('in');
    });
    grid.classList.toggle('is-collapsed', cap === 1);
    if (more) {
      more.hidden = !(expanded || rest > 0);
      more.setAttribute('aria-expanded', String(expanded));
      const tpl = expanded ? more.dataset.lessLabel : more.dataset.moreLabel;
      if (tpl) more.textContent = tpl.replace('{n}', String(rest));
    }
  }

  filters.forEach(btn => btn.addEventListener('click', () => {
    concern = btn.dataset.filter || 'all';
    expanded = false;
    filters.forEach(f => {
      const on = f === btn;
      f.classList.toggle('is-active', on);
      f.setAttribute('aria-pressed', String(on));
    });
    apply();
  }));
  more && more.addEventListener('click', () => { expanded = !expanded; apply(); });
  if (narrow.addEventListener) narrow.addEventListener('change', apply);
  apply();
})();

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

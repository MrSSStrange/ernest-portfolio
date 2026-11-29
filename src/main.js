/* ernestmuzafarov.tech — chapters, HUD, dialogs and demos. No dependencies. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const MOBILE = matchMedia('(max-width: 860px)');
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
document.documentElement.classList.add('js');

/* ---------- decode: mono labels resolve out of digital noise ---------- */
const GLYPHS = '01<>/\\[]{}#*+=_';
function decode(el, dur = 650) {
  if (!el) return;
  const text = el.dataset.text || (el.dataset.text = el.textContent);
  if (RM.matches) { el.textContent = text; return; }
  if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', text);
  const start = performance.now();
  const tick = now => {
    const p = Math.min(1, (now - start) / dur);
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      out += ch === ' ' || i / text.length < p * 1.15 - .15 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = p < 1 ? out : text;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- chapters: the page scrolls, the panels stay and cross-fade ---------- */
const chapters = $$('.ch'), panels = chapters.map(c => $('.ch__panel', c)), N = chapters.length;
const hudLinks = $$('.hud a'), nowN = $('.now__n'), nowT = $('.now__t'), nowBar = $('.now__bar');
const headerFor = { 1: 'work', 2: 'work', 3: 'work', 4: 'about', 5: 'skills', 6: 'learning', 7: 'contact' };
const navLinks = $$('.bar__nav a');
const state = window.scenes = { g: 0, idx: 0, local: 0, n: N, sub: -1 };
const entered = new Set();
let lastIdx = -1, ticking = false;

function update() {
  ticking = false;
  const mid = innerHeight / 2;
  let idx = 0, local = 0;
  chapters.forEach((c, i) => {
    const r = c.getBoundingClientRect();
    if (i === 0 || r.top <= mid) { idx = i; local = clamp((mid - r.top) / r.height); }
  });
  state.g = idx + local; state.idx = idx; state.local = local;

  chapters.forEach((c, i) => {
    let o = 0;
    if (i === idx) {
      const fadeIn = i === 0 ? 1 : smooth((local - .05) / .14);
      const fadeOut = i === N - 1 ? 1 : 1 - smooth((local - .82) / .14);
      o = Math.min(fadeIn, fadeOut);
    }
    if (MOBILE.matches) { c.classList.toggle('is-on', i === idx); return; }
    panels[i].style.opacity = o.toFixed(3);
    panels[i].classList.toggle('is-live', o > .001);
    c.classList.toggle('is-on', o > .3);
  });

  // stages inside a chapter (the scout has six)
  const steps = +chapters[idx].dataset.steps || 0;
  state.sub = steps ? Math.floor(clamp((local - .2) / .6, 0, .9999) * steps) : -1;
  if (steps) $$('.stages li', chapters[idx]).forEach((li, i) => {
    li.classList.toggle('is-on', i <= state.sub);
    li.classList.toggle('is-active', i === state.sub);
  });

  if (idx !== lastIdx) {
    lastIdx = idx;
    hudLinks.forEach((a, i) => i === idx ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
    navLinks.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + headerFor[idx])));
    if (nowN) { nowN.textContent = String(idx).padStart(2, '0'); nowT.textContent = hudLinks[idx]?.querySelector('em').textContent || ''; }
    if (!entered.has(idx)) {
      entered.add(idx);
      $$('[data-decode]', chapters[idx]).forEach((n, k) => setTimeout(() => decode(n), 120 + k * 90));
      chapters[idx].dispatchEvent(new CustomEvent('chapter:enter'));
    }
  }
  if (nowBar) nowBar.style.setProperty('--p', (state.g / (N - 1)).toFixed(4));
}
const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
addEventListener('scroll', request, { passive: true });
addEventListener('resize', request);
MOBILE.addEventListener?.('change', () => { panels.forEach(p => { p.style.opacity = ''; }); request(); });
update();

/* go to a chapter: land where its panel is fully shown */
function go(i) {
  const c = chapters[i]; if (!c) return;
  const top = c.getBoundingClientRect().top + scrollY;
  const y = MOBILE.matches || i === 0 ? top : top + c.offsetHeight * .42 - innerHeight / 2;
  scrollTo({ top: Math.max(0, y), behavior: RM.matches ? 'auto' : 'smooth' });
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const i = a.dataset.go != null ? +a.dataset.go : chapters.findIndex(c => '#' + c.id === a.getAttribute('href'));
  if (i < 0) return;
  e.preventDefault(); closeMenu(); go(i);
  history.replaceState(null, '', a.getAttribute('href'));
});
// keyboard users: tabbing into a hidden chapter brings it on screen
document.addEventListener('focusin', e => {
  const c = e.target.closest('.ch'); if (!c || MOBILE.matches) return;
  const i = chapters.indexOf(c); if (i !== state.idx) go(i);
});
if (location.hash) { const i = chapters.findIndex(c => '#' + c.id === location.hash); if (i > 0) setTimeout(() => go(i), 60); }

/* ---------- header menu ---------- */
const bar = $('.bar'), menu = $('.bar__menu');
function closeMenu() { bar.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); menu.textContent = 'Menu'; }
menu.addEventListener('click', () => {
  const open = bar.classList.toggle('is-open');
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
});
addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

/* ---------- Fig. 04: the portrait as a 1-bit halftone, developed when About opens ---------- */
(function portrait() {
  const c = $('#portrait'); if (!c) return;
  const g = c.getContext('2d'), im = new Image();
  const INK = 0xff0e0e0e, PAPER = 0xffe8eced;
  let cw, ch, dots = null, start = 0, done = false, wanted = false;
  function build() {
    if (!im.naturalWidth) return;
    const r = c.getBoundingClientRect(); if (!r.width) return;
    cw = Math.max(10, Math.round(r.width / 2)); ch = Math.round(cw * im.naturalHeight / im.naturalWidth);
    c.width = cw; c.height = ch;
    const o = document.createElement('canvas'); o.width = cw; o.height = ch;
    const x = o.getContext('2d'); x.drawImage(im, 0, 0, cw, ch);
    const d = x.getImageData(0, 0, cw, ch).data;
    dots = new Uint8Array(cw * ch);
    for (let i = 0, y = 0; y < ch; y++) for (let xx = 0; xx < cw; xx++, i++) {
      const a = d[i * 4 + 3] / 255;
      let l = (d[i * 4] * .2126 + d[i * 4 + 1] * .7152 + d[i * 4 + 2] * .0722) / 255;
      l = Math.pow(Math.min(1, Math.max(0, (l - .04) * 1.3)), .72);
      l = 1 - (1 - l) * a;
      dots[i] = l < BAYER[(xx & 3) | ((y & 3) << 2)] ? 1 : 0;
    }
  }
  function draw(p) {
    if (!dots) return;
    const img = g.createImageData(cw, ch), px = new Uint32Array(img.data.buffer), edge = Math.floor(p * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const i = y * cw + x;
      px[i] = y === edge && p < 1 ? INK : (y < edge && dots[i]) ? INK : PAPER;
    }
    g.putImageData(img, 0, 0);
  }
  function run() {
    if (!dots || start) return;
    if (RM.matches) { done = true; draw(1); return; }
    const step = t => { if (!start) start = t; const p = Math.min(1, (t - start) / 1700); draw(1 - Math.pow(1 - p, 3)); if (p < 1) requestAnimationFrame(step); else done = true; };
    requestAnimationFrame(step);
  }
  im.onload = () => { build(); draw(RM.matches ? 1 : 0); if (wanted) run(); };
  im.src = c.dataset.src;
  c.closest('.ch').addEventListener('chapter:enter', () => { wanted = true; run(); });
  new ResizeObserver(() => { build(); draw(done ? 1 : start ? 1 : 0); }).observe(c);
})();

/* ---------- project dialogs ---------- */
let opener = null;
function openDialog(d, from) {
  opener = from || document.activeElement;
  document.documentElement.style.overflow = 'hidden';
  d.showModal();
}
$$('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  $$('[data-close]', d).forEach(b => b.addEventListener('click', () => d.close()));
  d.addEventListener('close', () => { document.documentElement.style.overflow = ''; opener && opener.focus({ preventScroll: true }); });
});
$$('[data-case]').forEach(b => b.addEventListener('click', () => { const d = document.getElementById(b.dataset.case); if (d) openDialog(d, b); }));

/* ---------- demos: auto-play while visible, click a step to hold it ---------- */
$$('[data-demo]').forEach(d => {
  const steps = $$('.demo__steps button', d), n = steps.length, count = $('.demo__count', d);
  const base = 2900;
  let step = 0, timer = 0, resume = 0, held = false, visible = false;
  const dur = s => (s === n - 1 ? base * 1.6 : base);
  const set = s => {
    step = s; d.dataset.step = s;
    steps.forEach((b, i) => b.setAttribute('aria-pressed', String(i === s)));
    count.textContent = `Step ${s + 1}/${n}`;
  };
  const schedule = () => {
    clearTimeout(timer);
    const play = visible && !held && !document.hidden && !RM.matches;
    d.classList.remove('is-playing');
    if (!play) return;
    d.style.setProperty('--dur', dur(step) + 'ms');
    void d.offsetWidth;
    d.classList.add('is-playing');
    timer = setTimeout(() => { set((step + 1) % n); schedule(); }, dur(step));
  };
  steps.forEach((b, i) => b.addEventListener('click', () => {
    set(i); held = true; schedule();
    clearTimeout(resume); resume = setTimeout(() => { held = false; schedule(); }, 12000);
  }));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) set(RM.matches ? n - 1 : 0); schedule(); }, { threshold: .4 }).observe(d);
  document.addEventListener('visibilitychange', schedule);
  set(RM.matches ? n - 1 : 0);
});

/* ---------- certificate viewer ---------- */
(function viewer() {
  const v = $('#viewer'), data = JSON.parse($('#cert-data').textContent || '[]');
  const img = $('#viewer-img'), paper = $('#viewer-paper'), tabs = $$('[data-view]', v);
  let cur = null;
  const mode = m => {
    const tr = m === 'translation' && cur.translation;
    img.hidden = tr; paper.hidden = !tr;
    tabs.forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.view === (tr ? 'translation' : 'original')));
      b.hidden = b.dataset.view === 'translation' && !cur.translation;
    });
  };
  $$('[data-cert]').forEach(b => b.addEventListener('click', () => {
    cur = data.find(c => c.id === b.dataset.cert); if (!cur) return;
    $('#viewer-title').textContent = 'Udemy · ' + cur.title;
    img.src = cur.image; img.alt = `${cur.title}: certificate of completion awarded to ${cur.recipient}, ${cur.date}`;
    $$('[data-f]', paper).forEach(f => { const k = f.dataset.f; f.textContent = k === 'hours' ? cur.hours + ' total hours' : cur[k]; });
    mode(b.dataset.mode || 'original');
    openDialog(v, b);
  }));
  tabs.forEach(b => b.addEventListener('click', () => mode(b.dataset.view)));
})();
})();

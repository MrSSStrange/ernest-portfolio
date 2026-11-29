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
const root = document.documentElement, loaded = () => root.classList.contains('is-loaded');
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
    const ready = i > 0 || loaded();
    if (MOBILE.matches) { c.classList.toggle('is-on', i === idx && ready); return; }
    panels[i].style.opacity = o.toFixed(3);
    panels[i].classList.toggle('is-live', o > .001);
    c.classList.toggle('is-on', o > .3 && ready);
  });

  // stages inside a chapter (the scout has six)
  const steps = +chapters[idx].dataset.steps || 0;
  state.sub = steps ? Math.floor(clamp((local - .2) / .6, 0, .9999) * steps) : -1;
  if (steps) {
    $$('.stages li, .path__item', chapters[idx]).forEach((li, i) => {
      li.classList.toggle('is-on', i <= state.sub);
      li.classList.toggle('is-active', i === state.sub);
    });
    const path = $('.path', chapters[idx]);
    if (path) path.style.setProperty('--p', ((state.sub + 1) / steps).toFixed(3));
  }

  if (idx !== lastIdx) {
    lastIdx = idx;
    hudLinks.forEach((a, i) => i === idx ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
    navLinks.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + headerFor[idx])));
    if (nowN) { nowN.textContent = String(idx).padStart(2, '0'); nowT.textContent = hudLinks[idx]?.querySelector('em').textContent || ''; }
  }
  if (!entered.has(idx) && (idx > 0 || loaded())) {
    entered.add(idx);
    $$('[data-decode]', chapters[idx]).forEach((n, k) => setTimeout(() => decode(n), 120 + k * 90));
    chapters[idx].dispatchEvent(new CustomEvent('chapter:enter'));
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

/* ---------- loader: count in, then lift the curtain ---------- */
(function loader() {
  const el = $('.loader');
  const finish = () => {
    if (loaded()) return;
    root.classList.add('is-loaded');
    document.dispatchEvent(new Event('site:loaded'));
    setTimeout(() => root.classList.add('is-gone'), 1100);
    request();
  };
  if (!el) { finish(); return; }
  const count = $('.loader__count'), pct = $('.loader__pct'), bar = $('.loader__bar');
  const t0 = performance.now(), MIN = RM.matches ? 0 : 1400;
  let shown = 0, target = 0, done = 0;
  const step = () => { done++; target = done / 2 * 100; };
  document.fonts.ready.then(step);
  if (document.readyState === 'complete') step(); else addEventListener('load', step, { once: true });
  setTimeout(() => { target = 100; }, 6000);                       // never hold the page hostage
  const tick = now => {
    const k = MIN ? Math.min(1, (now - t0) / MIN) : 1;
    shown = Math.max(shown, Math.min(target, (1 - Math.pow(1 - k, 3)) * 100));   // time-based, never goes back
    const n = Math.round(shown);
    count.textContent = String(n).padStart(3, '0'); pct.textContent = n + '%';
    bar.style.setProperty('--p', (shown / 100).toFixed(3));
    if (n >= 100) setTimeout(finish, RM.matches ? 0 : 180); else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();

/* ---------- background lattice: squares light up under the cursor; plus a coordinate readout ---------- */
(function lattice() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const c = document.createElement('canvas'); c.className = 'lattice'; c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);
  const g = c.getContext('2d'), S = 44, coords = $('.coords'), cx = $('.coords__x'), cy = $('.coords__y');
  let W = 0, H = 0, dpr = 1, cols = 0, heat = new Float32Array(0), raf = 0;
  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    g.strokeStyle = 'rgba(237,236,232,.03)'; g.lineWidth = 1; g.beginPath();
    for (let x = 0; x <= W; x += S) { g.moveTo(x + .5, 0); g.lineTo(x + .5, H); }
    for (let y = 0; y <= H; y += S) { g.moveTo(0, y + .5); g.lineTo(W, y + .5); }
    g.stroke();
    let any = false;
    for (let i = 0; i < heat.length; i++) {
      const h = heat[i]; if (h < .01) { heat[i] = 0; continue; }
      any = true;
      const x = (i % cols) * S, y = Math.floor(i / cols) * S;
      g.fillStyle = `rgba(237,236,232,${(h * .055).toFixed(3)})`; g.fillRect(x + 1, y + 1, S - 1, S - 1);
      g.strokeStyle = `rgba(237,236,232,${(h * .2).toFixed(3)})`; g.strokeRect(x + .5, y + .5, S, S);
      heat[i] *= RM.matches ? 0 : .94;
    }
    return any;
  }
  const loop = () => { raf = draw() ? requestAnimationFrame(loop) : 0; };
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; cols = Math.ceil(W / S) + 1;
    heat = new Float32Array(cols * (Math.ceil(H / S) + 1)); draw();
  }
  addEventListener('pointermove', e => {
    const i = Math.floor(e.clientY / S) * cols + Math.floor(e.clientX / S);
    if (i >= 0 && i < heat.length) heat[i] = 1;
    coords.classList.add('is-on');
    coords.style.transform = `translate(${e.clientX + 18}px,${e.clientY + 20}px)`;
    cx.textContent = 'x ' + String(Math.round(e.clientX)).padStart(4, '0');
    cy.textContent = 'y ' + String(Math.round(e.clientY + scrollY)).padStart(5, '0');
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  root.addEventListener('pointerleave', () => coords.classList.remove('is-on'));
  addEventListener('resize', size); size();
})();

/* ---------- header menu ---------- */
const bar = $('.bar'), menu = $('.bar__menu');
function closeMenu() { bar.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); menu.textContent = 'Menu'; }
menu.addEventListener('click', () => {
  const open = bar.classList.toggle('is-open');
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
});
addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

/* ---------- Fig. 00: the portrait as a print of light dots; the cursor reveals the photograph ---------- */
(function portrait() {
  const c = $('#portrait'); if (!c) return;
  const g = c.getContext('2d'), im = new Image();
  let W = 0, H = 0, dpr = 1, print = null, photo = null, mask = null, mg = null, tmp = null, tg = null;
  let px = 0, py = 0, inside = false, life = 0, raf = 0, burnStart = 0;
  function build() {
    const r = c.getBoundingClientRect(); if (!r.width || !im.naturalWidth) return;
    dpr = Math.min(2, devicePixelRatio || 1); W = Math.round(r.width * dpr); H = Math.round(r.height * dpr);
    c.width = W; c.height = H;
    const cell = r.width < 420 ? 2 : 3, cw = Math.max(10, Math.round(r.width / cell)), ch = Math.round(cw * im.naturalHeight / im.naturalWidth);
    print = document.createElement('canvas'); print.width = cw; print.height = ch;
    const pg = print.getContext('2d'); pg.drawImage(im, 0, 0, cw, ch);
    const d = pg.getImageData(0, 0, cw, ch), u = new Uint32Array(d.data.buffer), q = d.data;
    for (let y = 0, i = 0; y < ch; y++) for (let x = 0; x < cw; x++, i++) {
      const a = q[i * 4 + 3] / 255;
      let l = (q[i * 4] * .2126 + q[i * 4 + 1] * .7152 + q[i * 4 + 2] * .0722) / 255;
      l = Math.pow(Math.min(1, Math.max(0, (l - .02) * 1.3)), .75) * a;
      u[i] = l > BAYER[(x & 3) | ((y & 3) << 2)] ? 0xffe8eced : 0;
    }
    pg.putImageData(d, 0, 0);
    photo = document.createElement('canvas'); photo.width = W; photo.height = H;
    const ph = photo.getContext('2d'); ph.drawImage(im, 0, 0, W, H);
    const pd = ph.getImageData(0, 0, W, H), pq = pd.data;
    for (let i = 0; i < pq.length; i += 4) { const l = Math.min(255, (pq[i] * .2126 + pq[i + 1] * .7152 + pq[i + 2] * .0722) * 1.1); pq[i] = pq[i + 1] = pq[i + 2] = l; }
    ph.putImageData(pd, 0, 0);
    mask = document.createElement('canvas'); mask.width = W; mask.height = H; mg = mask.getContext('2d');
    tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; tg = tmp.getContext('2d');
    if (!loaded()) { mg.fillStyle = '#fff'; mg.fillRect(0, 0, W, H); }   // starts as a photograph, burns into the print
    draw();
  }
  function draw() {
    if (!print) return;
    const now = performance.now();
    if (burnStart) {                                                   // the photo burns away from the centre outward
      const t = Math.min(1, (now - burnStart) / 1500), R = Math.hypot(W, H) * .62 * t;
      mg.globalCompositeOperation = 'destination-out';
      const gr = mg.createRadialGradient(W / 2, H * .42, Math.max(0, R - 120 * dpr), W / 2, H * .42, R + 1);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      mg.fillStyle = gr; mg.fillRect(0, 0, W, H);
      if (t >= 1) { burnStart = 0; mg.clearRect(0, 0, W, H); }
    } else {
      mg.globalCompositeOperation = 'destination-out';                  // what was revealed slowly prints back
      mg.fillStyle = 'rgba(0,0,0,.045)'; mg.fillRect(0, 0, W, H);
    }
    mg.globalCompositeOperation = 'source-over';
    if (inside) {
      const rad = 120 * dpr, gr = mg.createRadialGradient(px, py, 0, px, py, rad);
      gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      mg.fillStyle = gr; mg.fillRect(px - rad, py - rad, rad * 2, rad * 2);
    }
    g.clearRect(0, 0, W, H);
    g.imageSmoothingEnabled = false; g.drawImage(print, 0, 0, W, H);
    tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, W, H); tg.drawImage(photo, 0, 0);
    tg.globalCompositeOperation = 'destination-in'; tg.drawImage(mask, 0, 0);
    g.imageSmoothingEnabled = true; g.drawImage(tmp, 0, 0);
  }
  const tick = () => { draw(); life--; raf = life > 0 || inside || burnStart ? requestAnimationFrame(tick) : 0; };
  const wake = (frames = 90) => { life = Math.max(life, frames); if (!raf) raf = requestAnimationFrame(tick); };
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(); px = (e.clientX - r.left) * dpr; py = (e.clientY - r.top) * dpr; inside = true; wake();
  });
  c.addEventListener('pointerleave', () => { inside = false; wake(); });
  document.addEventListener('site:loaded', () => {
    if (RM.matches) { if (mg) mg.clearRect(0, 0, W, H); draw(); return; }
    burnStart = performance.now(); wake(120);
  });
  im.onload = build;
  im.src = c.dataset.src;
  new ResizeObserver(() => { build(); }).observe(c);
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

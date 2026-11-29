/* ernestmuzafarov.tech — written from scratch, no dependencies. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
document.documentElement.classList.add('js');

/* ---------- reveals ---------- */
const reveal = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('is-in');
  reveal.unobserve(e.target);
}), { rootMargin: '0px 0px -10% 0px' });
$$('[data-reveal], .sec__head, .contact').forEach(n => reveal.observe(n));
requestAnimationFrame(() => requestAnimationFrame(() => $('.hero').classList.add('is-in')));

/* ---------- header: menu + current section ---------- */
const bar = $('.bar'), menu = $('.bar__menu');
const closeMenu = () => { bar.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); menu.textContent = 'Menu'; };
menu.addEventListener('click', () => {
  const open = bar.classList.toggle('is-open');
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
});
$$('.bar__nav a').forEach(a => a.addEventListener('click', closeMenu));
addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
const navLinks = new Map($$('.bar__nav a').map(a => [a.getAttribute('href').slice(1), a]));
const inView = new Set();
const navIO = new IntersectionObserver(entries => {
  entries.forEach(e => e.isIntersecting ? inView.add(e.target.id) : inView.delete(e.target.id));
  const ids = [...navLinks.keys()], current = ids.filter(id => inView.has(id)).pop();
  navLinks.forEach((a, id) => a.setAttribute('aria-current', String(id === current)));
}, { rootMargin: '-45% 0px -50% 0px' });
navLinks.forEach((_, id) => { const s = document.getElementById(id); if (s) navIO.observe(s); });

/* ---------- a canvas that only runs while visible ---------- */
function loop(canvas, frame) {
  let raf = 0, visible = false;
  const run = t => { frame(t); raf = requestAnimationFrame(run); };
  const sync = () => {
    cancelAnimationFrame(raf); raf = 0;
    if (visible && !document.hidden && !RM.matches) raf = requestAnimationFrame(run);
    else frame(performance.now());
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  return sync;
}

/* ---------- Fig. 01: noise in, structure out ---------- */
(function field() {
  const c = $('#field'); if (!c) return;
  const g = c.getContext('2d');
  const ON = 0xffe8ecED, OFF = 0xff111111; // ABGR: #edece8 and #111
  let cw = 0, ch = 0, img, px, noise, pat, sync;
  let mx = -1e4, my = -1e4, lens = 0, lensTarget = 0;

  function build() {
    const r = c.getBoundingClientRect(), cell = r.width < 560 ? 3 : 4;
    cw = Math.max(8, Math.round(r.width / cell)); ch = Math.max(8, Math.round(r.height / cell));
    c.width = cw; c.height = ch;
    img = g.createImageData(cw, ch); px = new Uint32Array(img.data.buffer);
    noise = new Float32Array(cw * ch).map(() => Math.random());
    pat = new Uint8Array(cw * ch);
    // the structure: a header rule and records of [id] [text bar] [number]
    const m = 4, rowH = 6, idW = 5, numW = 9;
    const hash = k => { const s = Math.sin(k * 127.1) * 43758.5453; return s - Math.floor(s); };
    for (let y = m; y < ch - m; y++) {
      const row = Math.floor((y - m) / rowH), inRow = (y - m) % rowH;
      for (let x = m; x < cw - m; x++) {
        let on = 0;
        if (row === 0) on = inRow < 3 && x < m + Math.floor(cw * .3) ? 1 : 0;
        else if (row === 1) on = inRow === 0 ? 1 : 0;
        else if (inRow < 2) {
          const textEnd = m + idW + 3 + Math.floor((cw - 2 * m - idW - numW - 8) * (.25 + .7 * hash(row)));
          const numStart = cw - m - Math.floor(numW * (.55 + .45 * hash(row + 99)));
          on = (x < m + idW) || (x >= m + idW + 3 && x < textEnd) || (x >= numStart) ? 1 : 0;
        }
        pat[y * cw + x] = on;
      }
    }
  }

  function frame(t) {
    if (!cw) return;
    const ts = t / 1000, period = 7.5;
    const sweep = ((ts % period) / period * 1.35 - .15) * cw;           // scan line position
    const trail = cw * .32;
    lens += (lensTarget - lens) * .12;
    const R = Math.min(cw, ch) * .3, cx = mx, cy = my;
    // a little noise churn
    for (let k = 0, n = (cw * ch) >> 6; k < n; k++) noise[(Math.random() * noise.length) | 0] = Math.random();
    for (let y = 0; y < ch; y++) {
      const by = (y & 3) << 2;
      for (let x = 0; x < cw; x++) {
        const i = y * cw + x;
        let mix = 0;
        if (x <= sweep) mix = Math.exp(-(sweep - x) / trail);
        if (lens > .01) {
          const d = Math.hypot(x - cx, (y - cy) * 1.1) / R;
          if (d < 1.4) mix = Math.max(mix, Math.min(1, (1.4 - d) * 1.4) * lens);
        }
        let on;
        if (Math.abs(x - sweep) < .8) on = (y & 1) === 0;
        else on = BAYER[(x & 3) | by] < mix ? pat[i] : noise[i] < .085;
        px[i] = on ? ON : OFF;
      }
    }
    g.putImageData(img, 0, 0);
  }

  const point = e => {
    const r = c.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width * cw; my = (e.clientY - r.top) / r.height * ch;
    lensTarget = 1;
    if (RM.matches) { lens = 1; frame(performance.now()); }
  };
  c.addEventListener('pointermove', point);
  c.addEventListener('pointerdown', point);
  c.addEventListener('pointerleave', () => { lensTarget = 0; if (RM.matches) { lens = 0; frame(performance.now()); } });
  new ResizeObserver(() => { build(); frame(RM.matches ? 4500 : performance.now()); }).observe(c);
  sync = loop(c, t => frame(RM.matches ? 4500 : t));
})();

/* ---------- Fig. 02: the portrait as a 1-bit halftone ---------- */
(function portrait() {
  const c = $('#portrait'); if (!c) return;
  const g = c.getContext('2d'), im = new Image();
  const INK = 0xff0e0e0e, PAPER = 0xffe8ecED;
  let cw, ch, dots = null, start = 0, done = false;

  function build() {
    if (!im.naturalWidth) return;
    const r = c.getBoundingClientRect(), cell = 2;
    cw = Math.max(10, Math.round(r.width / cell)); ch = Math.round(cw * im.naturalHeight / im.naturalWidth);
    c.width = cw; c.height = ch;
    const o = document.createElement('canvas'); o.width = cw; o.height = ch;
    const x = o.getContext('2d'); x.drawImage(im, 0, 0, cw, ch);
    const d = x.getImageData(0, 0, cw, ch).data;
    dots = new Uint8Array(cw * ch);
    for (let i = 0, y = 0; y < ch; y++) for (let xx = 0; xx < cw; xx++, i++) {
      const a = d[i * 4 + 3] / 255;
      let l = (d[i * 4] * .2126 + d[i * 4 + 1] * .7152 + d[i * 4 + 2] * .0722) / 255;
      l = Math.pow(Math.min(1, Math.max(0, (l - .04) * 1.3)), .72);
      l = 1 - (1 - l) * a; // transparent areas print as paper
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
  function develop(t) {
    if (done) return draw(1);
    if (!start) start = t;
    const p = Math.min(1, (t - start) / 1700);
    draw(1 - Math.pow(1 - p, 3));
    if (p >= 1) done = true;
  }
  im.onload = () => {
    build();
    if (RM.matches) { done = true; draw(1); return; }
    draw(0);
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const step = t => { develop(t); if (!done) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: .3 }).observe(c);
  };
  im.src = c.dataset.src;
  new ResizeObserver(() => { build(); draw(done ? 1 : 0); }).observe(c);
})();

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
    void d.offsetWidth; // restart the progress bar
    d.classList.add('is-playing');
    timer = setTimeout(() => { set((step + 1) % n); schedule(); }, dur(step));
  };
  steps.forEach((b, i) => b.addEventListener('click', () => {
    set(i); held = true; schedule();
    clearTimeout(resume); resume = setTimeout(() => { held = false; schedule(); }, 12000);
  }));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }, { threshold: .4 }).observe(d);
  document.addEventListener('visibilitychange', schedule);
  set(RM.matches ? n - 1 : 0);
});

/* ---------- certificate viewer ---------- */
(function viewer() {
  const v = $('#viewer'), data = JSON.parse($('#cert-data').textContent || '[]');
  const img = $('#viewer-img'), paper = $('#viewer-paper'), tabs = $$('[data-view]', v);
  let cur = null, opener = null;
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
    opener = b;
    $('#viewer-title').textContent = 'Udemy · ' + cur.title;
    img.src = cur.image; img.alt = `${cur.title}: certificate of completion awarded to ${cur.recipient}, ${cur.date}`;
    $$('[data-f]', paper).forEach(f => { const k = f.dataset.f; f.textContent = k === 'hours' ? cur.hours + ' total hours' : cur[k]; });
    mode(b.dataset.mode || 'original');
    document.documentElement.style.overflow = 'hidden';
    v.showModal();
  }));
  tabs.forEach(b => b.addEventListener('click', () => mode(b.dataset.view)));
  $('[data-close]', v).addEventListener('click', () => v.close());
  v.addEventListener('click', e => { if (e.target === v) v.close(); });
  v.addEventListener('close', () => { document.documentElement.style.overflow = ''; opener && opener.focus({ preventScroll: true }); });
})();
})();

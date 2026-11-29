/* ernestmuzafarov.tech — written from scratch, no dependencies. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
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
window.decode = decode;

/* ---------- reveals ---------- */
const reveal = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('is-in');
  $$('[data-decode]', e.target).forEach(n => decode(n));
  reveal.unobserve(e.target);
}), { rootMargin: '0px 0px -10% 0px' });
$$('[data-reveal], .sec__head, .contact, .xl__panel').forEach(n => reveal.observe(n));
requestAnimationFrame(() => requestAnimationFrame(() => {
  $('.hero').classList.add('is-in');
  $$('.hero__meta [data-decode]').forEach((n, i) => setTimeout(() => decode(n, 800), 200 + i * 120));
}));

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

/* ---------- Fig. 03: the portrait as a 1-bit halftone ---------- */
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

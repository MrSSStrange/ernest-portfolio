/* The vacancy scout as a 3D stack of six layers. Noise on top, structure at the bottom.
   It sits in the hero, travels into the "exploded" section and comes apart as you scroll. */
import * as T from './vendor/three.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);

const heroStage = $('.hero__stage'), xl = $('.xl'), xlSticky = $('.xl__sticky'), xlStage = $('.xl__stage');
const items = $$('.xl__item'), lines = $('.xl__lines');
const N = 6, W = 3.2, H = .18, D = 2.2;

let renderer;
try {
  const canvas = document.createElement('canvas');
  canvas.className = 'stack'; canvas.setAttribute('aria-hidden', 'true');
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  document.body.prepend(canvas);
} catch (e) {
  document.documentElement.classList.add('no-webgl');
}

if (renderer && heroStage && xl) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.outputColorSpace = T.SRGBColorSpace;

  const scene = new T.Scene();
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new T.RoomEnvironment(), .04).texture;
  const camera = new T.PerspectiveCamera(26, 1, .1, 100);
  camera.position.set(0, 0, 20);

  /* ---- 1-bit textures: layer 0 is pure noise, layer 5 is four clean records ---- */
  function texture(i) {
    const w = 160, h = 110, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), img = g.createImageData(w, h), px = new Uint32Array(img.data.buffer);
    const k = i / (N - 1), density = [.32, .2, .13, .07, .03, 0][i], rows = [11, 10, 9, 7, 5, 4][i];
    const hash = n => { const s = Math.sin(n * 91.7 + i * 7.3) * 43758.5453; return s - Math.floor(s); };
    const m = 8, rowH = Math.floor((h - 2 * m) / Math.max(rows, 4));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let on;
      if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) on = (x + y) % 3 !== 0; // HUD frame
      else {
        const r = Math.floor((y - m) / rowH), inRow = (y - m) % rowH;
        let pat = 0;
        if (y >= m && r < rows && inRow < Math.max(2, rowH * .42)) {
          const textEnd = m + 14 + Math.floor((w - 2 * m - 40) * (.3 + .65 * hash(r)));
          pat = (x >= m && x < m + 8) || (x >= m + 14 && x < textEnd) || (x >= w - m - 10 - Math.floor(8 * hash(r + 5)) && x < w - m) ? 1 : 0;
        }
        on = BAYER[(x & 3) | ((y & 3) << 2)] < k ? pat : Math.random() < density;
      }
      px[y * w + x] = on ? 0xffeef1f2 : 0x00000000;
    }
    g.putImageData(img, 0, 0);
    const t = new T.CanvasTexture(c);
    t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false;
    return t;
  }

  /* ---- geometry ---- */
  const body = new T.RoundedBoxGeometry(W, H, D, 3, .045);
  const topGeo = new T.PlaneGeometry(W - .14, D - .14);
  const edgeGeo = new T.EdgesGeometry(new T.BoxGeometry(W + .02, H + .02, D + .02));
  const chrome = new T.MeshPhysicalMaterial({ color: 0x0b0b0b, metalness: .85, roughness: .22, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: 1.1 });
  const stack = new T.Group(), layers = [];
  for (let i = 0; i < N; i++) {
    const g = new T.Group();
    g.add(new T.Mesh(body, chrome));
    const face = new T.Mesh(topGeo, new T.MeshBasicMaterial({ map: texture(i), transparent: true, toneMapped: false }));
    face.rotation.x = -Math.PI / 2; face.position.y = H / 2 + .004; g.add(face);
    const edge = new T.LineSegments(edgeGeo, new T.LineBasicMaterial({ color: 0xedece8, transparent: true, opacity: .16, toneMapped: false }));
    g.add(edge);
    const a = Math.random() * Math.PI * 2;
    layers.push({ g, face, edge, dir: new T.Vector3(Math.cos(a), 0, Math.sin(a)), spin: (Math.random() - .5) * .9 });
    stack.add(g);
  }
  scene.add(stack);

  /* ---- state ---- */
  const s = { x: 0, y: 0, scale: 1, e: .12, yaw: -.62, pitch: .5, burst: 0, mx: .5, my: .5, active: -1, opacity: 1 };
  const goal = { ...s };
  let visible = true, raf = 0, last = performance.now();
  const decoded = new Set();

  addEventListener('pointermove', e => { goal.mx = e.clientX / innerWidth; goal.my = e.clientY / innerHeight; wake(); }, { passive: true });
  [heroStage, xlStage].forEach(el => el.addEventListener('click', () => { s.burst = 1; wake(); }));

  function measure() {
    const vw = innerWidth, vh = innerHeight;
    const hr = heroStage.getBoundingClientRect(), xr = xlStage.getBoundingClientRect(), sec = xl.getBoundingClientRect();
    const travel = clamp(1 - sec.top / vh);                          // 0 in the hero, 1 once the section is pinned
    const t = ease(travel);
    const r = { x: lerp(hr.left, xr.left, t), y: lerp(hr.top, xr.top, t), w: lerp(hr.width, xr.width, t), h: lerp(hr.height, xr.height, t) };
    const prog = clamp(-sec.top / Math.max(1, sec.height - vh));    // progress through the pinned section
    const explode = ease(clamp(prog / .34));
    goal.e = travel < 1 ? lerp(.12, .3, t) : lerp(.3, 1, explode);
    goal.active = travel < 1 || prog < .3 ? -1 : Math.min(N - 1, Math.floor((prog - .3) / .62 * N));
    goal.yaw = lerp(-.62, -.5, t); goal.pitch = lerp(.5, .42, t);
    // world size of one CSS pixel on the z = 0 plane
    const wpp = 2 * camera.position.z * Math.tan(T.MathUtils.degToRad(camera.fov / 2)) / vh;
    const gap = lerp(.26, 1.02, goal.e);
    const needH = (N - 1) * gap * Math.cos(goal.pitch) + D * Math.sin(goal.pitch) + H + 1.1, needW = 5.6;
    goal.scale = Math.min(r.w * wpp / needW, r.h * wpp / needH);
    goal.x = (r.x + r.w / 2 - vw / 2) * wpp; goal.y = -(r.y + r.h / 2 - vh / 2) * wpp;
    visible = sec.bottom > 0;
    goal.opacity = clamp((sec.bottom - vh * .45) / (vh * .4));     // gone before the next section heading
  }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    measure();
    const k = RM.matches ? 1 : 1 - Math.pow(.0009, dt);              // frame-rate independent smoothing
    for (const key of ['x', 'y', 'scale', 'e', 'yaw', 'pitch', 'mx', 'my', 'opacity']) s[key] = lerp(s[key], goal[key], k);
    s.burst *= Math.pow(.12, dt);
    const idle = RM.matches ? 0 : Math.sin(now / 2600) * .05;
    const look = lerp(.55, .14, clamp((s.e - .3) / .7));             // follow the cursor less once exploded
    stack.position.set(s.x, s.y, 0);
    stack.scale.setScalar(s.scale);
    stack.rotation.set(s.pitch + (s.my - .5) * look * .5, s.yaw + (s.mx - .5) * look + idle, 0, 'XYZ');
    const gap = lerp(.26, 1.02, s.e);
    layers.forEach((L, i) => {
      const b = s.burst * (1.4 + i * .1);
      L.g.position.set(L.dir.x * b, ((N - 1) / 2 - i) * gap + b * .3 * (2.5 - i), L.dir.z * b);
      L.g.rotation.y = L.spin * s.burst;
      const on = s.active === i;
      L.edge.material.opacity = lerp(L.edge.material.opacity, on ? .95 : .16, .2);
      L.face.material.opacity = lerp(L.face.material.opacity, s.active < 0 || on ? 1 : .45, .2);
    });
    renderer.domElement.style.opacity = s.opacity.toFixed(3);
    if (lines) lines.style.opacity = s.opacity.toFixed(3);
    renderer.render(scene, camera);
    labels();
    const moving = Math.abs(s.e - goal.e) + Math.abs(s.x - goal.x) + Math.abs(s.y - goal.y) + s.burst > .002;
    raf = visible && !document.hidden && (!RM.matches || moving) ? requestAnimationFrame(frame) : 0;
  }

  /* ---- labels: reveal in order, draw leader lines from each layer ---- */
  const tmp = new T.Vector3();
  function labels() {
    items.forEach((li, i) => {
      const on = goal.active >= i;
      li.classList.toggle('is-on', on);
      li.classList.toggle('is-active', goal.active === i);
      if (on && !decoded.has(i)) { decoded.add(i); window.decode && window.decode(li.querySelector('.xl__name')); }
    });
    if (!lines || getComputedStyle(lines).display === 'none') return;
    const box = xlSticky.getBoundingClientRect();
    let out = '';
    items.forEach((li, i) => {
      if (goal.active < i) return;
      tmp.set(W / 2 + .05, 0, D / 2).applyMatrix4(layers[i].g.matrixWorld).project(camera);
      const x1 = (tmp.x + 1) / 2 * innerWidth - box.left, y1 = (1 - tmp.y) / 2 * innerHeight - box.top;
      const r = li.getBoundingClientRect(), x2 = r.left - box.left - 14, y2 = r.top + r.height / 2 - box.top;
      const elbow = x2 - 28;
      out += `<polyline points="${x1.toFixed(1)},${y1.toFixed(1)} ${elbow.toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" class="${goal.active === i ? 'on' : ''}"/>`
        + `<rect x="${(x1 - 2.5).toFixed(1)}" y="${(y1 - 2.5).toFixed(1)}" width="5" height="5" class="${goal.active === i ? 'on' : ''}"/>`;
    });
    lines.innerHTML = out;
  }

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    wake();
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  addEventListener('resize', resize);
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  RM.addEventListener?.('change', wake);
  resize();
  measure(); Object.assign(s, goal, { burst: 0, opacity: 0 });
  requestAnimationFrame(() => renderer.domElement.classList.add('is-ready'));
}

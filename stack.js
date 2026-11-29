/* One scene for the whole site. Scrolling moves the camera and reshapes black chrome:
   00 a boiling sphere · 01 it calms stage by stage · 02 it breaks into cubes that line up as a price list
   03 the cubes fold into a page · 04–06 they orbit as a quiet ring · 07 they scatter into a network. */
import * as T from './vendor/three.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)');
const MOBILE = matchMedia('(max-width: 860px)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const AMP = [.42, .33, .25, .16, .08, .012];
const R = 1.5, M = 120;

/* per chapter: where the object sits (fraction of the viewport), camera distance, tilt and which form it takes */
const K = [
  { x: .3, y: -.45, z: 20, rx: .0, ry: .0, sphere: 1, table: 0, page: 0, helix: 0, ring: 0, cloud: 0, vis: 0 },
  { x: -.2, y: 0, z: 15.5, rx: .0, ry: .0, sphere: 1, table: 0, page: 0, helix: 0, ring: 0, cloud: 0, vis: 1 },
  { x: .15, y: 0, z: 18.5, rx: -.32, ry: .42, sphere: 0, table: 1, page: 0, helix: 0, ring: 0, cloud: 0, vis: 1 },
  { x: -.21, y: 0, z: 16, rx: -.18, ry: -.38, sphere: 0, table: 0, page: 1, helix: 0, ring: 0, cloud: 0, vis: 1 },
  { x: .31, y: 0, z: 23, rx: .12, ry: 0, sphere: 0, table: 0, page: 0, helix: 1, ring: 0, cloud: 0, vis: 1 },
  { x: .31, y: 0, z: 24, rx: .35, ry: .5, sphere: 0, table: 0, page: 0, helix: 0, ring: 1, cloud: 0, vis: 1 },
  { x: 0, y: .02, z: 24, rx: .7, ry: 0, sphere: 0, table: 0, page: 0, helix: 0, ring: 1, cloud: 0, vis: 1 },
  { x: 0, y: 0, z: 20, rx: .1, ry: 0, sphere: 0, table: 0, page: 0, helix: 0, ring: 0, cloud: 1, vis: 1 },
];
const KEYS = Object.keys(K[0]);

let renderer;
try {
  const canvas = document.createElement('canvas');
  canvas.className = 'stack'; canvas.setAttribute('aria-hidden', 'true');
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  document.body.prepend(canvas);
} catch (e) {
  document.documentElement.classList.add('no-webgl');
}

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.outputColorSpace = T.SRGBColorSpace;

  /* ---- a black studio with white strip lights: the only thing the chrome reflects ---- */
  const env = new T.Scene();
  env.background = new T.Color(0x000000);
  const strip = (w, h, x, y, z, ry, rx, k) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
  };
  strip(1.2, 9, -5, 0, 1, Math.PI / 2, 0, 7);
  strip(.5, 9, 5, 1, -1, -Math.PI / 2, 0, 4);
  strip(10, .6, 0, 5, 0, 0, Math.PI / 2, 5);
  strip(3, 2, 0, 1.5, 6, Math.PI, 0, 2.2);
  strip(7, .35, 0, -1.2, 7, Math.PI, .25, 3.2);          // a low bar in front, so faces toward the camera catch a line of light
  strip(10, .25, 0, -3.2, -4, 0, 0, 1.4);
  const scene = new T.Scene();
  scene.environment = new T.PMREMGenerator(renderer).fromScene(env, .02).texture;
  const camera = new T.PerspectiveCamera(26, 1, .1, 200);
  camera.position.set(0, 0, 20);
  const world = new T.Group(); scene.add(world);

  /* ---- the sphere: chrome with boiling noise that settles under the cursor ---- */
  const U = { uTime: { value: 0 }, uAmp: { value: AMP[0] }, uFreq: { value: .8 }, uCalm: { value: new T.Vector3(0, 0, 1) }, uCalmK: { value: 0 }, uPulse: { value: 0 } };
  const chrome = new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: .09, envMapIntensity: 1.1 });
  chrome.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = `
uniform float uTime, uAmp, uFreq, uCalmK, uPulse; uniform vec3 uCalm;
vec4 p289(vec4 x){return mod(((x*34.)+1.)*x,289.);}
vec4 tis(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+2.*C.xxx;vec3 x3=x0-1.+3.*C.xxx;i=mod(i,289.);
vec4 p=p289(p289(p289(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
float n_=1./7.;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
vec4 norm=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
vec3 shape(vec3 p){
  vec3 d=normalize(p);
  float n=snoise(d*uFreq+vec3(0.,0.,uTime*.18))*.85+snoise(d*uFreq*2.2-vec3(uTime*.13))*.15;
  float calm=uCalmK*smoothstep(1.05,.05,distance(d,uCalm));
  return p+d*n*(uAmp+uPulse*.35)*(1.-calm*.92);
}
` + sh.vertexShader
      .replace('#include <beginnormal_vertex>', `
  vec3 tA=normalize(cross(normal,abs(normal.y)<.99?vec3(0.,1.,0.):vec3(1.,0.,0.)));
  vec3 tB=normalize(cross(normal,tA));
  vec3 dP=shape(position);
  vec3 objectNormal=normalize(cross(shape(position+tA*.01)-dP,shape(position+tB*.01)-dP));
  if(dot(objectNormal,normal)<0.)objectNormal=-objectNormal;
  #ifdef USE_TANGENT
  vec3 objectTangent=vec3(tangent.xyz);
  #endif`)
      .replace('#include <begin_vertex>', 'vec3 transformed=dP;');
  };
  const sphere = new T.Mesh(new T.IcosahedronGeometry(R, 72), chrome);
  world.add(sphere);

  /* ---- 120 chrome cubes and the layouts they move between ---- */
  const cubeMat = new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: .92, roughness: .3, envMapIntensity: 2.6, clearcoat: .6, clearcoatRoughness: .2 });
  const cubes = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), cubeMat, M);
  cubes.instanceMatrix.setUsage(T.DynamicDrawUsage);
  world.add(cubes);
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const layout = () => ({ p: new Float32Array(M * 3), s: new Float32Array(M * 3) });
  const L = { sphere: layout(), table: layout(), page: layout(), helix: layout(), ring: layout(), cloud: layout() };
  const put = (o, i, x, y, z, sx, sy = sx, sz = sx) => { o.p.set([x, y, z], i * 3); o.s.set([sx, sy, sz], i * 3); };

  for (let i = 0; i < M; i++) {                         // tucked inside the sphere
    const y = 1 - (i + .5) / M * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    put(L.sphere, i, Math.cos(a) * r * 1.1, y * 1.1, Math.sin(a) * r * 1.1, .02);
  }
  { // price list: six rows in three categories, [id] [service bar] [price]
    let i = 0, y = 1.45;
    const lens = [9, 7, 5, 8, 6, 10];
    for (let row = 0; row < 6; row++) {
      if (row && row % 2 === 0) y -= .22;
      put(L.table, i++, -2.45, y, 0, .3);
      for (let k = 0; k < lens[row]; k++) put(L.table, i++, -1.95 + k * .25, y, 0, .2);
      for (let k = 0; k < 3; k++) put(L.table, i++, 1.75 + k * .25, y, 0, .2);
      y -= .5;
    }
    for (; i < M; i++) put(L.table, i, 0, 0, 0, 0);
  }
  { // a page: heading, text, a table block, text
    let i = 0, y = 1.9;
    const row = (n, h = .2, w = .22) => { for (let k = 0; k < n && i < M; k++) put(L.page, i++, -1.4 + k * .255, y, 0, w, h, .05); y -= .34; };
    row(7, .3); y -= .1; row(12); row(11); row(6); y -= .12;
    for (let r = 0; r < 3; r++) { for (let c = 0; c < 4; c++) for (let k = 0; k < 3 && i < M; k++) put(L.page, i++, -1.4 + (c * 3 + k) * .255, y, 0, .25, .22, .05); y -= .3; }
    y -= .12; row(12); row(8);
    for (; i < M; i++) put(L.page, i, 0, 0, 0, 0);
  }
  for (let i = 0; i < M; i++) {                         // the path: a spiral spine, year after year
    const f = i / (M - 1), a = f * Math.PI * 2 * 3.4;
    put(L.helix, i, Math.cos(a) * 1.05, 2.9 - f * 5.8, Math.sin(a) * 1.05, .1 + (i % 17 === 0 ? .12 : 0));
  }
  for (let i = 0; i < M; i++) {                         // a quiet ring
    const a = i / M * Math.PI * 2, r = 3.1 + (rnd() - .5) * .5;
    put(L.ring, i, Math.cos(a) * r, (rnd() - .5) * .35, Math.sin(a) * r, .07 + rnd() * .1);
  }
  for (let i = 0; i < M; i++) {                         // the network
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.cbrt(rnd()), q = Math.sqrt(1 - u * u);
    put(L.cloud, i, Math.cos(a) * q * r * 7.5, u * r * 3.8, Math.sin(a) * q * r * 3.5, .05 + rnd() * .05);
  }
  const pairs = [];                                     // connect each node of the network to its two nearest
  for (let i = 0; i < M; i++) {
    const d = [];
    for (let j = 0; j < M; j++) if (j !== i) d.push([Math.hypot(L.cloud.p[i * 3] - L.cloud.p[j * 3], L.cloud.p[i * 3 + 1] - L.cloud.p[j * 3 + 1], L.cloud.p[i * 3 + 2] - L.cloud.p[j * 3 + 2]), j]);
    d.sort((a, b) => a[0] - b[0]).slice(0, 2).forEach(([, j]) => { if (!pairs.some(p => (p[0] === j && p[1] === i) || (p[0] === i && p[1] === j))) pairs.push([i, j]); });
  }
  const linePos = new Float32Array(pairs.length * 6);
  const lineGeo = new T.BufferGeometry();
  lineGeo.setAttribute('position', new T.BufferAttribute(linePos, 3).setUsage(T.DynamicDrawUsage));
  const lineMat = new T.LineBasicMaterial({ color: 0xedece8, transparent: true, opacity: 0, toneMapped: false });
  const lines = new T.LineSegments(lineGeo, lineMat);
  lines.frustumCulled = false;
  world.add(lines);
  const seed = Array.from({ length: M }, () => [rnd() * 6.28, rnd() * 6.28, .3 + rnd() * .8, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]);

  /* ---- state ---- */
  const S = window.scenes || { g: 0, idx: 0, local: 0, sub: -1 };
  const cur = { ...K[0], amp: .36, calmK: 0, mx: .5, my: .5, pulse: 0 };
  const dummy = new T.Object3D(), tmp = new T.Vector3(), calmDir = new T.Vector3(0, 0, 1);
  let time = 0, last = performance.now(), raf = 0, calmTarget = 0, mx = .5, my = .5;

  addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth; my = e.clientY / innerHeight;
    // which point of the sphere is under the cursor?
    tmp.set(mx * 2 - 1, -my * 2 + 1, .5).unproject(camera).sub(camera.position).normalize();
    const c = new T.Vector3(); sphere.getWorldPosition(c);
    const toC = c.clone().sub(camera.position), tc = toC.dot(tmp), d2 = toC.lengthSq() - tc * tc, rr = R * world.scale.x * sphere.scale.x * 1.25;
    if (rr > .01 && d2 < rr * rr) {
      const hit = camera.position.clone().add(tmp.clone().multiplyScalar(tc - Math.sqrt(Math.max(0, rr * rr - d2))));
      calmDir.copy(hit.sub(c)).normalize().applyQuaternion(world.quaternion.clone().invert());
      calmTarget = 1;
    } else calmTarget = 0;
    wake();
  }, { passive: true });
  addEventListener('pointerdown', e => { if (!e.target.closest('a,button,input,dialog')) { cur.pulse = 1; wake(); } });

  function target() {
    const g = S.g || 0, out = { ...K[0] };
    for (let b = 1; b < K.length; b++) {
      const t = smooth((g - (b - .2)) / .36);
      if (t <= 0) break;
      KEYS.forEach(k => { out[k] = lerp(out[k], K[b][k], t); });
    }
    if (MOBILE.matches) { out.x = 0; out.y = out.vis < .5 ? -.6 : .25; out.z *= 1.05; }
    return out;
  }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!RM.matches) time += dt;
    const goal = target(), k = RM.matches ? 1 : 1 - Math.pow(.004, dt);
    KEYS.forEach(key => { cur[key] = lerp(cur[key], goal[key], k); });
    cur.mx = lerp(cur.mx, mx, k); cur.my = lerp(cur.my, my, k);
    cur.pulse *= Math.pow(.08, dt);
    const ampGoal = S.idx === 1 ? (S.sub < 0 ? AMP[0] : AMP[S.sub]) : .36;
    cur.amp = lerp(cur.amp, ampGoal, RM.matches ? 1 : 1 - Math.pow(.06, dt));
    cur.calmK = lerp(cur.calmK, calmTarget, RM.matches ? 1 : 1 - Math.pow(.02, dt));

    // camera and placement
    camera.position.z = cur.z;
    const vh = 2 * cur.z * Math.tan(T.MathUtils.degToRad(camera.fov / 2)), vw = vh * camera.aspect;
    const fit = MOBILE.matches ? .58 : Math.min(1, camera.aspect / 1.2);
    world.position.set(cur.x * vw, cur.y * vh, 0);
    world.scale.setScalar(fit * Math.max(.0001, smooth(cur.vis)));
    const spin = time * (.05 + cur.ring * .1 + cur.helix * .22 + cur.cloud * .04);
    world.rotation.set(cur.rx + (cur.my - .5) * .35, cur.ry + (cur.mx - .5) * .6 + spin * (cur.ring + cur.cloud + cur.helix), 0, 'XYZ');

    // the sphere grows or shrinks with its weight
    sphere.scale.setScalar(Math.max(.0001, smooth(cur.sphere)));
    sphere.rotation.y = time * .06; sphere.visible = cur.sphere > .01;
    U.uTime.value = time; U.uAmp.value = cur.amp; U.uCalmK.value = cur.calmK; U.uPulse.value = cur.pulse;
    U.uCalm.value.lerp(calmDir, .15).normalize();

    // cubes: weighted mix of the layouts, spinning only when they are free
    const w = { sphere: cur.sphere, table: cur.table, page: cur.page, helix: cur.helix, ring: cur.ring, cloud: cur.cloud };
    const sum = Object.values(w).reduce((a, b) => a + b, 0) || 1;
    const free = (w.ring + w.cloud) / sum, burst = cur.pulse * .6;
    cubes.visible = w.sphere / sum < .995;
    for (let i = 0; i < M; i++) {
      let x = 0, y = 0, z = 0, sx = 0, sy = 0, sz = 0;
      for (const key in w) {
        const f = w[key] / sum; if (!f) continue;
        const o = L[key], j = i * 3;
        x += o.p[j] * f; y += o.p[j + 1] * f; z += o.p[j + 2] * f;
        sx += o.s[j] * f; sy += o.s[j + 1] * f; sz += o.s[j + 2] * f;
      }
      const sd = seed[i];
      dummy.position.set(x + sd[3] * burst, y + sd[4] * burst, z + sd[5] * burst);
      dummy.rotation.set((sd[0] + time * sd[2]) * free, (sd[1] + time * sd[2] * .7) * free, 0);
      dummy.scale.set(Math.max(sx, 1e-4), Math.max(sy, 1e-4), Math.max(sz, 1e-4));
      dummy.updateMatrix();
      cubes.setMatrixAt(i, dummy.matrix);
    }
    cubes.instanceMatrix.needsUpdate = true;

    // network lines
    lineMat.opacity = smooth((w.cloud / sum - .5) / .5) * .32;
    lines.visible = lineMat.opacity > .005;
    if (lines.visible) {
      pairs.forEach(([a, b], n) => {
        cubes.getMatrixAt(a, dummy.matrix); tmp.setFromMatrixPosition(dummy.matrix); linePos.set([tmp.x, tmp.y, tmp.z], n * 6);
        cubes.getMatrixAt(b, dummy.matrix); tmp.setFromMatrixPosition(dummy.matrix); linePos.set([tmp.x, tmp.y, tmp.z], n * 6 + 3);
      });
      lineGeo.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
    const settling = KEYS.some(key => Math.abs(cur[key] - goal[key]) > .001) || cur.pulse > .002 || Math.abs(cur.amp - ampGoal) > .001;
    raf = !document.hidden && (!RM.matches || settling) ? requestAnimationFrame(frame) : 0;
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
  Object.assign(cur, target());
  requestAnimationFrame(() => renderer.domElement.classList.add('is-ready'));
}

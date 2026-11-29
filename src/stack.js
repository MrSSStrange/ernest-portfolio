/* Fig. 01 / Fig. 02 — liquid chrome.
   A black-chrome sphere whose surface boils like noise. It settles where the cursor is,
   travels from the hero into the pinned "exploded" section, and every stage of the
   vacancy scout calms it further: 49 noisy vacancies in, a clean mirror with 4 out. */
import * as T from './vendor/three.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const heroStage = $('.hero__stage'), xl = $('.xl'), xlStage = $('.xl__stage'), items = $$('.xl__item');
const N = items.length || 6;
const AMP = [.42, .33, .25, .16, .08, .012];   // surface noise after each stage of the scout
const R = 1.5;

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

  /* ---- a black studio with white strip lights: the only thing chrome can reflect ---- */
  function studio() {
    const env = new T.Scene();
    env.background = new T.Color(0x000000);
    const strip = (w, h, x, y, z, ry, rx = 0, k = 6) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide }));
      m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
    };
    strip(1.2, 9, -5, 0, 1, Math.PI / 2, 0, 7);        // tall strip on the left
    strip(.5, 9, 5, 1, -1, -Math.PI / 2, 0, 4);        // thin strip on the right
    strip(10, .6, 0, 5, 0, 0, Math.PI / 2, 5);         // top bar
    strip(3, 2, 0, 1.5, 6, Math.PI, 0, 2.2);           // soft fill behind the camera
    strip(10, .25, 0, -3.2, -4, 0, 0, 1.4);            // horizon line
    const pmrem = new T.PMREMGenerator(renderer);
    return pmrem.fromScene(env, .02).texture;
  }

  const scene = new T.Scene();
  scene.environment = studio();
  const camera = new T.PerspectiveCamera(26, 1, .1, 100);
  camera.position.set(0, 0, 20);

  /* ---- the material: mirror chrome with vertex noise and recomputed normals ---- */
  const U = {
    uTime: { value: 0 }, uAmp: { value: AMP[0] }, uFreq: { value: .8 },
    uCalm: { value: new T.Vector3(0, 0, 1) }, uCalmK: { value: 0 }, uPulse: { value: 0 }
  };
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
  const blob = new T.Mesh(new T.IcosahedronGeometry(R, 72), chrome);
  scene.add(blob);

  /* ---- state ---- */
  const s = { x: 0, y: 0, scale: 1, amp: .36, yaw: 0, pitch: 0, mx: .5, my: .5, calmK: 0, opacity: 0, pulse: 0 };
  const goal = { ...s, opacity: 1 };
  let visible = true, raf = 0, last = performance.now(), time = 0, active = -1;
  const decoded = new Set(), calmDir = new T.Vector3(), tmp = new T.Vector3();

  addEventListener('pointermove', e => {
    goal.mx = e.clientX / innerWidth; goal.my = e.clientY / innerHeight;
    // where on the sphere is the cursor pointing? (in the sphere's own space)
    tmp.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1, .5).unproject(camera).sub(camera.position).normalize();
    const toC = blob.position.clone().sub(camera.position), tc = toC.dot(tmp), d2 = toC.lengthSq() - tc * tc, rr = R * blob.scale.x * 1.25;
    if (d2 < rr * rr) {
      const hit = camera.position.clone().add(tmp.multiplyScalar(tc - Math.sqrt(Math.max(0, rr * rr - d2))));
      calmDir.copy(hit.sub(blob.position)).normalize().applyQuaternion(blob.quaternion.clone().invert());
      goal.calmK = 1;
    } else goal.calmK = 0;
    wake();
  }, { passive: true });
  document.addEventListener('pointerleave', () => { goal.calmK = 0; wake(); });
  [heroStage, xlStage].forEach(el => el && el.addEventListener('click', () => { s.pulse = 1; wake(); }));

  function measure() {
    const vw = innerWidth, vh = innerHeight;
    const hr = heroStage.getBoundingClientRect(), xr = xlStage.getBoundingClientRect(), sec = xl.getBoundingClientRect();
    const travel = clamp(1 - sec.top / vh), t = ease(travel);
    const r = { x: lerp(hr.left, xr.left, t), y: lerp(hr.top, xr.top, t), w: lerp(hr.width, xr.width, t), h: lerp(hr.height, xr.height, t) };
    const prog = clamp(-sec.top / Math.max(1, sec.height - vh));
    active = travel < 1 || prog < .12 ? -1 : Math.min(N - 1, Math.floor((prog - .12) / .8 * N));
    goal.amp = active < 0 ? lerp(.36, AMP[0], t) : AMP[active];
    const wpp = 2 * camera.position.z * Math.tan(T.MathUtils.degToRad(camera.fov / 2)) / vh;
    goal.scale = Math.min(r.w, r.h) * wpp / (2 * R * 1.42);
    goal.x = (r.x + r.w / 2 - vw / 2) * wpp; goal.y = -(r.y + r.h / 2 - vh / 2) * wpp;
    visible = sec.bottom > 0;
    goal.opacity = clamp((sec.bottom - vh * .45) / (vh * .4));
  }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    measure();
    const k = RM.matches ? 1 : 1 - Math.pow(.002, dt);
    for (const key of ['x', 'y', 'scale', 'mx', 'my', 'opacity']) s[key] = lerp(s[key], goal[key], k);
    s.amp = lerp(s.amp, goal.amp, RM.matches ? 1 : 1 - Math.pow(.06, dt));
    s.calmK = lerp(s.calmK, goal.calmK, RM.matches ? 1 : 1 - Math.pow(.02, dt));
    s.pulse *= Math.pow(.08, dt);
    if (!RM.matches) time += dt;
    blob.position.set(s.x, s.y, 0);
    blob.scale.setScalar(s.scale);
    blob.rotation.set((s.my - .5) * .5 + time * .02, (s.mx - .5) * .9 + time * .06, 0);
    U.uTime.value = time; U.uAmp.value = s.amp; U.uCalmK.value = s.calmK; U.uPulse.value = s.pulse;
    U.uCalm.value.lerp(calmDir, .15).normalize();
    renderer.domElement.style.opacity = s.opacity.toFixed(3);
    renderer.render(scene, camera);
    labels();
    const settling = Math.abs(s.amp - goal.amp) + Math.abs(s.x - goal.x) + Math.abs(s.y - goal.y) + Math.abs(s.calmK - goal.calmK) + s.pulse > .002;
    raf = visible && !document.hidden && (!RM.matches || settling) ? requestAnimationFrame(frame) : 0;
  }

  function labels() {
    items.forEach((li, i) => {
      const on = active >= i;
      li.classList.toggle('is-on', on);
      li.classList.toggle('is-active', active === i);
      if (on && !decoded.has(i)) { decoded.add(i); window.decode && window.decode(li.querySelector('.xl__name')); }
    });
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
  resize(); measure();
  Object.assign(s, { x: goal.x, y: goal.y, scale: goal.scale, amp: goal.amp });
  requestAnimationFrame(() => renderer.domElement.classList.add('is-ready'));
}

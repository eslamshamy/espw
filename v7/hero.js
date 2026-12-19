/* v4 home hero: a dark photo with a cursor-painted trail that reveals the lit photo underneath, drawn twice:
   once behind the big name, once (masked to the figure) in front of it. Ported from the creative prototype to run
   on the site's own copies of three.js (r128) and GSAP, as a classic script (the security policy allows no CDN). */
(() => {
const root = document.documentElement;
const fail = () => { root.classList.add('no-webgl'); const l = document.querySelector('.hload'); if (l) l.style.display = 'none'; document.body.classList.add('hero-on', 'ready');   /* 'ready': blog.js waits for it before opening a #blog/slug link */ };
let ok = false; try { const c = document.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl'); ok = !!g;
  /* a software renderer (no GPU) can't keep two full-screen shader layers smooth: show the still photo instead */
  const dbg = g && g.getExtension('WEBGL_debug_renderer_info'), name = dbg ? g.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '';
  if (/swiftshader|llvmpipe|softpipe|software/i.test(name)) ok = false; } catch (e) {}
if (!ok || !window.THREE || !window.gsap) return fail();
const THREE = window.THREE, gsap = window.gsap;

const FOCUS = 0.5;                                  // horizontal focus of the photo when cropped
const touchOnly = matchMedia('(hover: none)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SEEN = root.classList.contains('seen');       // the loader plays once per visit

/* ---------- big name: split into letters (Arabic stays one word, so its letters keep joining) ---------- */
const big = document.querySelector('.big');
let letters = [];
function split() {
  const word = big.textContent.trim(); big.textContent = '';
  const parts = /[؀-ۿ]/.test(word) ? [word] : [...word];
  for (const c of parts) { const s = document.createElement('span'); s.className = 'ch'; s.innerHTML = '<span class="ch-in"></span>'; s.firstChild.textContent = c; big.appendChild(s); }
  letters = [...big.querySelectorAll('.ch-in')];
}
split();
function fitBig() {
  big.style.fontSize = '100px';
  const w = big.scrollWidth;
  let size = Math.min(100 * innerWidth * 0.97 / w, innerHeight * 0.64);
  if (innerWidth >= innerHeight && innerWidth > 600) {   // landscape: keep the tagline clear of the clocks at the bottom
    const clocks = document.querySelector('.tzs'), tag = document.querySelector('.htag');
    const room = Math.min(clocks.offsetTop, document.querySelector('.work-chip').offsetTop) - 16 - tag.offsetHeight - innerHeight / 2;
    const k = root.lang === 'ar' ? 0.64 : 0.52;   // Arabic sets taller lines, so the tagline sits lower
    if (room > 40) size = Math.min(size, room / k);
  }
  big.style.fontSize = size + 'px';
  root.style.setProperty('--big', size + 'px');
}

/* ---------- shaders ---------- */
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const NOISE = `
  vec2 h2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return -1. + 2. * fract(sin(p) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p), w = f * f * (3. - 2. * f);
    float a = dot(h2(i), f), b = dot(h2(i + vec2(1, 0)), f - vec2(1, 0));
    float c = dot(h2(i + vec2(0, 1)), f - vec2(0, 1)), d = dot(h2(i + vec2(1, 1)), f - vec2(1, 1));
    return mix(mix(a, b, w.x), mix(c, d, w.x), w.y);
  }`;
const TRAIL = `
  precision highp float;
  uniform sampler2D uPrev; uniform vec2 uMouse, uLast; uniform float uAspect, uRadius, uTime, uDecay;
  varying vec2 vUv;
  ${NOISE}
  float segDist(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float t = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0., 1.); return length(pa - ba * t); }
  void main(){
    vec2 drift = vec2(noise(vUv * 4. + uTime * .15), noise(vUv * 4. + 9.1 - uTime * .12)) * .0025 + vec2(0., .0006);
    float prev = texture2D(uPrev, vUv + drift).r * uDecay;
    vec2 k = vec2(uAspect, 1.);
    float d = segDist(vUv * k, uLast * k, uMouse * k);
    float r = max(uRadius, 1e-3) * (1. + noise(vUv * 10. + uTime) * .25);
    float brush = smoothstep(r, r * .25, d) * step(1e-3, uRadius);
    gl_FragColor = vec4(min(1., prev + brush * .7), 0., 0., 1.);
  }`;
/* the photos are sRGB; the prototype sampled them as linear (three r170 decodes them), so they are decoded here by hand to keep its look */
const COMPOSE = `
  precision highp float;
  uniform sampler2D uDark, uLight, uMask, uTrail;
  uniform vec2 uRes, uImg, uMouse;
  uniform float uFocus, uVel, uTime, uIntro, uZoom, uFg, uAll;
  varying vec2 vUv;
  ${NOISE}
  vec2 cover(vec2 uv){
    float rs = uRes.x / uRes.y, ri = uImg.x / uImg.y;
    vec2 sc = rs < ri ? vec2(rs / ri, 1.) : vec2(1., ri / rs);
    return uv * sc + (1. - sc) * vec2(rs < ri ? uFocus : .5, .5);
  }
  vec3 dec(vec3 c){ return pow(c, vec3(2.2)); }
  vec3 split(sampler2D t, vec2 uv, vec2 o){ return dec(vec3(texture2D(t, cover(uv + o)).r, texture2D(t, cover(uv)).g, texture2D(t, cover(uv - o)).b)); }
  void main(){
    vec2 uv = vUv; float aspect = uRes.x / uRes.y;
    vec2 d = (uv - uMouse) * vec2(aspect, 1.);
    float lens = smoothstep(.3, 0., length(d));
    vec2 warp = vec2(noise(uv * 3. + uTime * .08), noise(uv * 3. + 7.3 - uTime * .06)) * .004 - d * lens * .02;
    vec2 p = (uv - .5) / uZoom + .5;
    p += (uMouse - .5) * -(.012 + uFg * .012);
    p += warp;
    float edge = uv.x * .35 + uv.y * .65 + noise(uv * 6.) * .18;
    float hide = smoothstep(uIntro * 1.4 - .2, uIntro * 1.4 - .05, edge);
    p.y += hide * .08;
    float trail = texture2D(uTrail, uv).r;
    float n = noise(uv * 7. + uTime * .3) * .22 + noise(uv * 18. - uTime * .2) * .08;
    float exitMask = smoothstep(uAll * 2.6 - .25, uAll * 2.6 - .05, length((uv - vec2(1.)) * vec2(aspect, 1.)) + n);
    float show = max(smoothstep(.12, .42, trail + n), 1. - exitMask);
    show = mix(show, 0., hide);
    float amt = (.0008 + uVel * .005) * (.35 + lens);
    vec2 dir = normalize(d + 1e-5) * amt;
    vec3 dark = split(uDark, p, dir);
    vec3 lit = split(uLight, p, dir * 1.6);
    lit = pow(lit, vec3(mix(.92, .72, uFg))) * mix(1.05, 1.25, uFg);
    vec3 col = mix(dark, lit, show);
    float bgw = 1. - texture2D(uMask, cover(p)).r;
    float lum = dot(col, vec3(.299, .587, .114));
    vec3 egy = mix(vec3(.01, .03, .14), vec3(.063, .204, .651), smoothstep(.01, .16, lum));
    egy = mix(egy, vec3(.62, .76, 1.), smoothstep(.2, .7, lum));
    col = mix(col, egy, bgw * .92);
    float seam = smoothstep(0., .5, show) * smoothstep(1., .5, show);
    col += vec3(.3, .5, 1.) * seam * .35;
    float vig = smoothstep(1.45, .35, length((uv - .5) * vec2(aspect * .8, 1.)));
    col *= mix(mix(.55, .85, uFg * show), 1., vig);
    float grain = fract(sin(dot(uv * uRes + uTime * 60., vec2(12.9898, 78.233))) * 43758.5453);
    col += (grain - .5) * .045;
    col = mix(col, vec3(.02, 0., .04), hide);
    float a = 1.;
    if (uFg > .5) a = texture2D(uMask, cover(p)).r * (1. - hide);
    gl_FragColor = vec4(col * a, a);
  }`;

/* ---------- shared state ---------- */
const S = { mouse: new THREE.Vector2(.5, .5), last: new THREE.Vector2(.5, .5), vel: 0, intro: 0, zoom: 1.16, all: 0, radius: 0, burst: 0 };
const restZoom = () => (innerWidth / innerHeight < 1 ? 0.74 : 1);
S.zoom = 1.16 * restZoom();
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = () => new THREE.PlaneGeometry(2, 2);

function layer(canvas, isFg) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: isFg, premultipliedAlpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  if (isFg) renderer.setClearColor(0x000000, 0);
  const half = renderer.capabilities.isWebGL2 || renderer.extensions.get('OES_texture_half_float');
  const rtOpts = { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  let a = new THREE.WebGLRenderTarget(16, 16, rtOpts), b = new THREE.WebGLRenderTarget(16, 16, rtOpts);
  const tu = { uPrev: { value: null }, uMouse: { value: S.mouse }, uLast: { value: S.last }, uAspect: { value: 1 }, uRadius: { value: 0 }, uTime: { value: 0 }, uDecay: { value: .986 } };
  const trailScene = new THREE.Scene();
  trailScene.add(new THREE.Mesh(quad(), new THREE.ShaderMaterial({ uniforms: tu, vertexShader: VERT, fragmentShader: TRAIL })));
  const u = {
    uDark: { value: null }, uLight: { value: null }, uMask: { value: null }, uTrail: { value: null },
    uRes: { value: new THREE.Vector2(1, 1) }, uImg: { value: new THREE.Vector2(2000, 1125) }, uFocus: { value: FOCUS },
    uMouse: { value: S.mouse }, uVel: { value: 0 }, uTime: { value: 0 }, uIntro: { value: 0 }, uZoom: { value: 1 }, uFg: { value: isFg ? 1 : 0 }, uAll: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: COMPOSE, transparent: isFg });
  if (isFg) { mat.blending = THREE.CustomBlending; mat.blendSrc = THREE.OneFactor; mat.blendDst = THREE.OneMinusSrcAlphaFactor; }
  const scene = new THREE.Scene(); scene.add(new THREE.Mesh(quad(), mat));
  return {
    u,
    resize(w, h) { renderer.setSize(w, h, false); const tw = Math.round(w / 3), th = Math.round(h / 3); a.setSize(tw, th); b.setSize(tw, th); u.uRes.value.set(w, h); tu.uAspect.value = w / h; },
    render(t) {
      tu.uPrev.value = a.texture; tu.uTime.value = t; tu.uRadius.value = S.radius;
      renderer.setRenderTarget(b); renderer.render(trailScene, cam); renderer.setRenderTarget(null);
      [a, b] = [b, a];
      u.uTime.value = t; u.uTrail.value = a.texture; u.uVel.value = S.vel; u.uIntro.value = S.intro; u.uZoom.value = S.zoom; u.uAll.value = S.all;
      renderer.render(scene, cam);
    },
  };
}

const bgCanvas = document.getElementById('gl-bg');
let back, front;
try { back = layer(bgCanvas, false); front = layer(document.getElementById('gl-fg'), true); } catch (e) { return fail(); }
const layers = [back, front];
let zoomSettled = false;
function onResize() { layers.forEach((l) => l.resize(innerWidth, innerHeight)); if (zoomSettled) S.zoom = restZoom(); fitBig(); measureLetters(); }

/* ---------- pointer, cursor, letters ---------- */
const target = { x: .5, y: .55 };
let px = innerWidth / 2, py = innerHeight / 2, lastMove = -10, live = false;
const setPointer = (e) => { px = e.clientX; py = e.clientY; lastMove = performance.now() / 1000; target.x = e.clientX / innerWidth; target.y = 1 - e.clientY / innerHeight; };
addEventListener('pointermove', setPointer);
addEventListener('pointerdown', setPointer);

const cursor = document.querySelector('.hcur');
const curX = gsap.quickTo(cursor, 'x', { duration: .35, ease: 'power3' });
const curY = gsap.quickTo(cursor, 'y', { duration: .35, ease: 'power3' });
document.addEventListener('pointerover', (e) => { cursor.classList.toggle('is-big', !!(e.target.closest && e.target.closest('[data-hover], a, button'))); });

let centers = [];
function measureLetters() { centers = letters.map((l) => { const r = l.parentElement.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); }
let lettersLive = false;
function updateLetters() {
  if (!lettersLive) return;
  const reach = Math.max(innerWidth, innerHeight) * 0.22;
  letters.forEach((l, i) => {
    if (!centers[i]) return;
    const t = Math.max(0, 1 - Math.hypot(px - centers[i].x, py - centers[i].y) / reach), s = t * t * (3 - 2 * t);
    l.style.transform = `translateY(${-s * 6}%) scaleX(${1 - s * .22})`;   // Milan has one weight: near letters lift and narrow
    l.style.opacity = String(1 - s * .35);
  });
}
const bigX = gsap.quickTo(big, 'x', { duration: 1.2, ease: 'power3' });
const bigY = gsap.quickTo(big, 'y', { duration: 1.2, ease: 'power3' });

/* the name changes with the language */
window.HERO = { setName() { split(); fitBig(); measureLetters(); if (lettersLive) letters.forEach((l) => { l.style.transform = ''; l.style.opacity = ''; }); } };

/* ---------- loop ---------- */
const clock = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  curX(px); curY(py);   // the ring cursor follows everywhere on the page
  if (scrollY > innerHeight * 1.05 || document.body.classList.contains('pg') || document.body.classList.contains('brief')) return;   // hero hidden: skip the GPU work
  const t = clock.getElapsedTime(), now = performance.now() / 1000;
  if (live && (touchOnly || now - lastMove > 3)) {   // idle (or touch): the brush wanders over the figure by itself
    target.x = FOCUS + Math.sin(t * .55) * .13 + Math.sin(t * 1.3) * .03;
    target.y = .58 + Math.sin(t * .8 + 1) * .2;
    if (touchOnly) { px = target.x * innerWidth; py = (1 - target.y) * innerHeight; }
  }
  S.last.copy(S.mouse);
  S.mouse.x += (target.x - S.mouse.x) * .12;
  S.mouse.y += (target.y - S.mouse.y) * .12;
  const speed = S.mouse.distanceTo(S.last) * 60;
  S.vel += (Math.min(speed, 1.5) - S.vel) * .1;
  S.radius = live ? .11 + Math.min(S.vel, 1) * .06 + S.burst : 0;
  if (!calm) { bigX((target.x - .5) * 26); bigY((.5 - target.y) * 14); }
  updateLetters();
  layers.forEach((l) => l.render(t));
}

/* ---------- click: a wave of the lit photo blooms from the click point ---------- */
addEventListener('pointerdown', (e) => {
  if (!live || scrollY > innerHeight * 0.5 || e.target.closest('a, button, .dock, .tzs, #nav, .work-chip, #menu, #brief, #pg')) return;
  target.x = e.clientX / innerWidth; target.y = 1 - e.clientY / innerHeight;
  S.mouse.set(target.x, target.y); S.last.set(target.x, target.y);
  gsap.killTweensOf(S, 'burst');
  gsap.fromTo(S, { burst: 0.02 }, { burst: 0.42, duration: 0.7, ease: 'power3.out', onComplete: () => { S.burst = 0; } });
  gsap.fromTo(cursor, { scale: 2.4 }, { scale: 1, duration: 0.8, ease: 'elastic.out(1, 0.5)' });
  if (calm) return;
  letters.forEach((l, i) => {
    if (!centers[i]) return;
    const d = Math.hypot(centers[i].x - e.clientX, centers[i].y - e.clientY) / innerWidth;
    gsap.fromTo(l.parentElement, { y: 0 }, { y: -big.offsetHeight * 0.06, duration: 0.25, ease: 'power2.out', delay: d * 0.5, yoyo: true, repeat: 1 });
  });
});

/* ---------- page exit from the hero: the lit photo floods in from the top-right, then navigate ---------- */
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[data-go]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button || scrollY > innerHeight * 0.5) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const dest = a.href;   // read now: the hero work card rotates, so its link can change during the transition
  gsap.timeline({ onComplete: () => { location.href = dest; } })
    .to(S, { all: 1, duration: calm ? .2 : .9, ease: 'power3.in' })
    .to('.big-wrap, .htag, #nav, .dock, .tzs, .work-chip', { opacity: 0, duration: .4 }, .3);
}, true);
addEventListener('pageshow', (e) => { if (e.persisted) { S.all = 0; gsap.set('.big-wrap, .htag, #nav, .dock, .tzs, .work-chip', { opacity: 1 }); } });

/* ---------- load, then the intro timeline ---------- */
const loaderEl = document.querySelector('.hload'), loaderNum = document.querySelector('.hload-num');
const count = { p: 0 };
const tl = new THREE.TextureLoader();
const tex = (src) => new Promise((res, rej) => tl.load(src, (t) => { t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; res(t); }, undefined, rej));
const { dark, light, mask } = bgCanvas.dataset;
const fonts = document.fonts ? document.fonts.load('400 100px "Milan Display"').then(() => document.fonts.ready).catch(() => {}) : Promise.resolve();

Promise.all([tex(dark), tex(light), tex(mask), fonts])
  .then(([d, l, m]) => {
    // one texture object per renderer: a texture is uploaded per WebGL context
    const d2 = d.clone(), l2 = l.clone(), m2 = m.clone(); [d2, l2, m2].forEach((t) => (t.needsUpdate = true));
    back.u.uDark.value = d; back.u.uLight.value = l; back.u.uMask.value = m;
    front.u.uDark.value = d2; front.u.uLight.value = l2; front.u.uMask.value = m2;
    layers.forEach((ly) => ly.u.uImg.value.set(d.image.width, d.image.height));
    addEventListener('resize', onResize); onResize(); frame();
    document.body.classList.add('hero-on', 'ready');   /* 'ready': blog.js waits for it before opening a #blog/slug link */
    const done = () => { fitBig(); measureLetters(); big.classList.add('live'); lettersLive = true; live = true; zoomSettled = true; };
    if (calm) { gsap.set(loaderEl, { display: 'none' }); S.intro = 1; S.zoom = restZoom(); gsap.set('.hrev', { opacity: 1 }); return done(); }
    gsap.set(letters, { yPercent: 120, scaleX: .5, opacity: .4 });   // one starting state, so the two letter tweens below don't read each other's transforms
    const t = gsap.timeline({ defaults: { ease: 'expo.out' } });
    if (SEEN) t.set(loaderEl, { display: 'none' });
    else t.to(count, { p: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => { loaderNum.textContent = String(Math.round(count.p)).padStart(3, '0'); } })
         .to(loaderEl, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' });
    t.to(S, { intro: 1, duration: 2.2, ease: 'power3.inOut' }, SEEN ? 0 : '<0.1')
     .to(S, { zoom: restZoom(), duration: 2.6, ease: 'expo.out' }, '<')
     .to(letters, { yPercent: 0, duration: 1.4, stagger: { each: .06, from: 'center' } }, '-=1.5')
     .to(letters, { scaleX: 1, opacity: 1, duration: 1.8, stagger: { each: .06, from: 'center' }, ease: 'expo.inOut' }, '<')
     .fromTo('.hrev', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: .08 }, '-=1.3')
     .add(done);
  })
  .catch((err) => { console.warn('Hero images failed to load; showing the static page.', err); fail(); });
})();

/* The void: a separate version of the site. Scrolling walks a camera through a dark void made of points, one place for each chapter of my story
   (the same journey the home page's intro draws), then my principles, then a way back out. Rooms start as loose noise and settle as you get close;
   the cursor is a scanner. Architect, Designer and Researcher switch universe, as on the classic site: a line sweeps across and recolours everything.
   Plain WebGL2, no libraries. Without WebGL2 the rooms are shown as a simple list. */
(() => {
const AR = document.documentElement.lang === 'ar', L = AR ? 1 : 0, MIR = AR ? -1 : 1;
const S = {
  title: ['The void', 'الفراغ'], classicL: ['Back to the site', 'العودة إلى الموقع'], uniL: ['Universe', 'العالم'],
  soundOff: ['Sound off', 'الصوت مغلق'], soundOn: ['Sound on', 'الصوت مفتوح'], chap: ['Chapter', 'الفصل'], read: ['Read my story', 'اقرأ قصتي'], introH: ['Eslam ElShamy', 'إسلام الشامي'],
  hint: ['Scroll to walk in. Move the cursor to scan, click to pulse, hold to take it apart.', 'مرّر للدخول. حرّك المؤشر للمسح، وانقر لإرسال نبضة، واضغط مطولًا لتفكيكه.'], hintT: ['Scroll to walk in. Tap to pulse, hold to take it apart.', 'مرّر للدخول. انقر لإرسال نبضة، واضغط مطولًا لتفكيكه.'],
  tips: ['Click: pulse · Hold: take apart', 'انقر: نبضة · اضغط مطولًا: فكّك'], tipsT: ['Tap: pulse · Hold: take apart', 'انقر: نبضة · اضغط مطولًا: فكّك'], rooms: ['Chapters', 'الفصول'],
  exK: ['Keep scrolling', 'واصل التمرير'], exT: ['Back to the classic site', 'العودة إلى الموقع الكلاسيكي'], exGo: ['Go now', 'اذهب الآن'],
  endK: ['End of the void', 'نهاية الفراغ'], endD: ['Seven places, one story. Keep scrolling to step back out to the classic site.', 'سبعة أماكن وقصة واحدة. واصل التمرير لتخرج إلى الموقع الكلاسيكي.'],
  philK: ['The principles I work by', 'المبادئ التي أعمل بها'], philH: ['My philosophy', 'فلسفتي'],
  contact: ['Get in touch', 'تواصل معي'], cv: ['Download CV', 'تنزيل السيرة الذاتية'], all: ['All projects', 'كل المشاريع'],
  tEnd: ["Let's talk", 'لنتحدث'], skip: ['Skip to the story', 'انتقل إلى القصة'], pts: ['PTS', 'نقطة'], scan: ['VOID', 'الفراغ'] };
const s = k => S[k][L], pre = AR ? 'ar/' : '';
/* the universes, named and coloured as on the classic site; each one also has its own opening line */
const WHO = ['all', 'architecture', 'design', 'research'];
const UNI = { all: ['All', 'الكل'], architecture: ['Architect', 'معماري'], design: ['Designer', 'مصمم'], research: ['Researcher', 'باحث'] };
const TI = { all: ['Welcome to the void', 'أهلاً بك في الفراغ'], architecture: ['Let\'s build something', 'لنبنِ شيئاً'], design: ['Let\'s design something', 'لنصمم شيئاً'], research: ['Let\'s explore something', 'لنستكشف شيئاً'] };
const PHIL = [['Collaboration before ownership', 'التعاون قبل التملّك'], ['Research leads, form follows', 'البحث يقود والشكل يتبع'], ['Make it to understand it', 'أصنعه لأفهمه'],
  ['Tools in service of people', 'الأدوات في خدمة الناس'], ['A clear process, no surprises', 'عملية واضحة بلا مفاجآت']];
document.querySelectorAll('[data-s]').forEach(e => { e.textContent = s(e.dataset.s); });
document.querySelectorAll('[data-s-label]').forEach(e => e.setAttribute('aria-label', s(e.dataset.sLabel)));
document.querySelectorAll('.logo, .classic').forEach(a => { a.setAttribute('href', AR ? 'ar/' : 'index.html'); a.setAttribute('data-exit', ''); });   /* the header's way out folds the scene into dots too */
const lang = document.getElementById('lang'); lang.href = AR ? 'void.html' : 'ar/void.html'; lang.textContent = AR ? 'EN' : 'ع'; lang.lang = AR ? 'en' : 'ar';
lang.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || !window.LSW) return; e.preventDefault(); LSW.nav(!AR, lang.href); });   /* the reading-direction sweep plays on the other side */
document.querySelector('.skip').textContent = s('skip');
try { history.scrollRestoration = 'manual'; } catch (e) {}

const touch = matchMedia('(hover: none)').matches, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = Math.min(innerWidth, innerHeight) < 700;
const tall = innerHeight > innerWidth, TW = tall ? .72 : 1, DENS = small ? 16 : 46, STEP = small ? 4 : 2;

/* ---------------- the rooms: my story, one place per chapter, as the home page's intro tells it */
const CH = [
  { geo: () => towers(), place: ['Bahrain', 'البحرين'], yr: '2021', lm: ['Bahrain World Trade Center, Manama', 'مركز البحرين التجاري العالمي، المنامة'],
    d: ['A Bachelor of Architecture at the University of Bahrain, and my first internship, at Planera Interiors in Manama.', 'بكالوريوس العمارة من جامعة البحرين، وأول تدريب لي في Planera Interiors بالمنامة.'] },
  { geo: () => pyramids(), place: ['Egypt', 'مصر'], yr: '2022', lm: ['The pyramids of Giza', 'أهرامات الجيزة'],
    d: ['A year in Cairo as an architect and interior designer at Wayout Interiors.', 'عام في القاهرة معماريًا ومصممًا داخليًا في Wayout Interiors.'] },
  { geo: () => castillo(), place: ['Mexico', 'المكسيك'], yr: '2023', lm: ['El Castillo, Chichén Itzá', 'الكاستيو، تشيتشن إيتزا'],
    d: ['Architecture design projects in Mexico.', 'مشاريع تصميم معماري في المكسيك.'] },
  { geo: () => mosque(), place: ['Pakistan', 'باكستان'], yr: '2023', lm: ['Badshahi Mosque, Lahore', 'مسجد بادشاهي، لاهور'],
    d: ['Design and sales consultant at Chughtaiz Entreprise in Lahore.', 'مستشار تصميم ومبيعات في Chughtaiz Entreprise بلاهور.'] },
  { geo: () => rialto(), place: ['Italy', 'إيطاليا'], yr: '2024', lm: ['Rialto Bridge, Venice', 'جسر ريالتو، البندقية'],
    d: ['After a year as art director at Space Studio in Manama, a traineeship at the Venice studio of Zaha Hadid Architects.', 'بعد عام مديرًا فنيًا في Space Studio بالمنامة، تدريب في استوديو البندقية لدى زها حديد للعمارة.'] },
  { geo: () => bauhaus(), place: ['Germany', 'ألمانيا'], yr: '2026', lm: ['Anhalt University', 'جامعة أنهالت'],
    d: ['A Master of Integrated Design at Anhalt University, research with the Materiability Research Group, and multimedia design at Compredict in Darmstadt.', 'ماجستير التصميم المتكامل في جامعة أنهالت، وبحث مع مجموعة Materiability البحثية، وتصميم وسائط متعددة في Compredict بدارمشتات.'] },
  { geo: () => dome(), place: ['England', 'إنجلترا'], yr: '2026', lm: ['Real Ideas Market Hall, Plymouth', 'قاعة سوق ريل آيدياز، بليموث'],
    d: ['Immersive media in the Market Hall, Europe’s largest 360 dome of its kind.', 'وسائط غامرة في قاعة السوق، أكبر قبة 360 من نوعها في أوروبا.'] }];
const ROOMS = [{ id: 'intro' }, ...CH.map((c, i) => Object.assign({ id: 'c' + i }, c)), { id: 'phil', geo: () => gyro() }, { id: 'end' }];
const N = ROOMS.length, SP = 58, NC = CH.length;
const side = k => (k === 0 || k === N - 1) ? 0 : (k % 2 ? 1 : -1);          /* which side of the corridor a room's model stands on */
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const main = document.getElementById('rooms'), arrow = AR ? '←' : '→';
main.innerHTML = ROOMS.map((r, k) => {
  if (r.id === 'intro') return `<section class="room intro" data-k="0"><div class="lab c"><p class="k uni" role="group" aria-label="${esc(s('uniL'))}">${WHO.slice(1).map(w => `<button type="button" data-u="${w}">${esc(UNI[w][L])}</button>`).join('<i aria-hidden="true">·</i>')}</p><h1 class="sr">${esc(s('introH'))}</h1><p class="hint">${esc(s(touch ? 'hintT' : 'hint'))}</p><i class="arrow" aria-hidden="true"></i></div></section>`;
  if (r.id === 'end') return `<section class="room end" data-k="${k}"><div class="lab c"><p class="k">${esc(s('endK'))}</p><h2 class="sr">${esc(s('tEnd'))}</h2><p class="d">${esc(s('endD'))}</p>
    <p class="acts"><a class="btn" href="${pre}#contact" data-exit>${esc(s('contact'))}</a><a class="btn o" href="assets/Eslam-ElShamy-CV.pdf">${esc(s('cv'))}</a><a class="btn o" href="${pre}work.html">${esc(s('all'))}</a></p></div></section>`;
  if (r.id === 'phil') return `<section class="room" data-k="${k}"><div class="lab ${side(k) > 0 ? 's' : 'e'}"><p class="k">${esc(s('philK'))}</p><h2>${esc(s('philH'))}</h2>
    <ol class="ph">${PHIL.map(p => `<li>${esc(p[L])}</li>`).join('')}</ol><a class="go" href="${pre}about.html">${esc(s('read'))} <span aria-hidden="true">${arrow}</span></a></div></section>`;
  const i = k - 1;
  return `<section class="room" data-k="${k}"><div class="lab ${side(k) > 0 ? 's' : 'e'}"><p class="k">${esc(s('chap'))} 0${i + 1}/0${NC} · ${r.yr}</p>
    <h2>${esc(r.place[L])}</h2><p class="m">${esc(r.lm[L])}</p><p class="d">${esc(r.d[L])}</p>
    <a class="go" href="${pre}about.html">${esc(s('read'))} <span aria-hidden="true">${arrow}</span></a></div></section>`; }).join('');
main.insertAdjacentHTML('beforeend', `<section class="exit" id="exitSec"><div class="ex-in" id="exIn"><p class="k">${esc(s('exK'))}</p><p class="ex-t">${esc(s('exT'))}</p><i class="ex-bar"><b id="exBar"></b></i>
  <a class="ex-go" href="${AR ? 'ar/' : 'index.html'}" data-exit>${esc(s('exGo'))}</a></div></section>`);
const secs = [...main.querySelectorAll('.room')], labs = secs.map(x => x.querySelector('.lab'));
/* the chapter navigator: one mark per room down the side; click one to walk straight there */
const rnav = document.createElement('nav'); rnav.className = 'rnav'; rnav.setAttribute('aria-label', s('rooms'));
rnav.innerHTML = ROOMS.map((r, k) => { const t = r.id === 'intro' ? s('introH') : r.id === 'end' ? s('tEnd') : r.id === 'phil' ? s('philH') : `${r.place[L]} · ${r.yr}`;
  return `<button type="button" data-k="${k}"><span class="n">${String(k).padStart(2, '0')}</span><span class="t">${esc(t)}</span><i></i></button>`; }).join('');
document.body.appendChild(rnav); const rbtn = [...rnav.querySelectorAll('button')];
const roomTop = k => { const s0 = secs[0], h = s0.offsetHeight; return s0.offsetTop + k * h + h / 2 - innerHeight / 2; };
rbtn.forEach(b => b.addEventListener('click', () => scrollTo({ top: roomTop(+b.dataset.k), behavior: calm ? 'auto' : 'smooth' })));
document.querySelector('.readout').insertAdjacentHTML('beforeend', `<span class="tips">${esc(s(touch ? 'tipsT' : 'tips'))}</span>`);

/* ---------------- WebGL */
const cv = document.getElementById('gl');
const gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'high-performance' });
if (!gl) { document.body.classList.add('nogl'); document.getElementById('boot').remove(); return; }

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNoise; layout(location=2) in vec3 aInfo; layout(location=3) in vec3 aExit; layout(location=4) in float aU;
uniform mat4 uVP; uniform float uCamZ, uT, uScatter, uDrift, uMirror, uSize, uDpr, uIntro, uCut, uCutDir, uAspect, uShade, uLaser;
uniform vec2 uMouse; uniform vec3 uInk, uExitInk; uniform float uExit, uHold; uniform vec4 uPulse[4];
uniform float uUA, uUB, uWipe, uWO, uHA, uHB, uRes, uPeek, uPH; uniform vec3 uPA[4], uPB[4], uPK[4];
out vec4 vCol;
void main() {
  vec3 p = aPos; p.x *= uMirror;
  float ahead = uCamZ - aInfo.x;
  float r = (1.0 - smoothstep(uRes, 50.0, ahead)) * uIntro;
  vec4 c0 = uVP * vec4(p, 1.0); vec2 nd = c0.xy / c0.w; float front = step(0.0, c0.w);
  float laser = (1.0 - smoothstep(0.0, 0.014, abs(nd.x - uMouse.x))) * uLaser * front;
  float near = (1.0 - smoothstep(0.0, 0.24, length((nd - uMouse) * vec2(uAspect, 1.0)))) * uLaser * front;
  /* changing universe: the scan line under the pointer splits in two and the halves run out to the edges; between them the new universe has taken over (and the opening line is rewritten) */
  float wx = abs(nd.x - uWO), sw = clamp((uWipe - wx) / .22, 0.0, 1.0), sb = (1.0 - smoothstep(0.0, .035, abs(uWipe - wx))) * front * step(uWipe, 3.0);
  float vis = aU < .5 ? 1.0 : mix(abs(aU - uUA) < .5 ? 1.0 : 0.0, abs(aU - uUB) < .5 ? 1.0 : 0.0, sw);
  /* clicks: each pulse is a ring that runs out across the screen from where you clicked, with a burst at its centre */
  float wave = 0.0, burst = 0.0;
  for (int i = 0; i < 4; i++) { vec4 q = uPulse[i]; if (q.w <= 0.0) continue; float d = length((nd - q.xy) * vec2(uAspect, 1.0)), life = max(0.0, 1.0 - q.z / 1.7);
    wave += exp(-pow((d - q.z * 1.45) / .05, 2.0)) * life * front; burst += (1.0 - smoothstep(0.0, .28, d)) * exp(-q.z * 2.6) * front; }
  wave = min(wave, 1.0); burst = min(burst, 1.0);
  /* holding: an exploded view, the points pull a few metres apart, except the slice under the laser */
  r = max(r, max(near, laser) * uIntro);
  float ex = uHold * (1.0 - laser) * (.3 + .08 * sin(uT * 2.2 + aInfo.z * 30.0));
  float sc = (1.0 - r) * (1.0 - r);
  vec3 n = aNoise; n.x *= uMirror;
  vec3 dr = vec3(sin(uT * .6 + aInfo.z * 40.0), cos(uT * .5 + aInfo.z * 23.0), sin(uT * .4 + aInfo.z * 17.0)) * uDrift;
  vec4 c = uVP * vec4(p + (n * uScatter + dr * 1.2) * sc + dr * .015 + n * (wave * .09 + burst * .42 + ex + (1.0 - vis) * .7 + sb * .06 + uPeek * .012 * sin(uT * 9.0 + aInfo.z * 61.0)), 1.0);   /* hovering a universe: the points shiver */
  float depth = c.w;
  float cx = (c.xy / c.w).x * uCutDir, cd = cx - uCut, band = 1.0 - smoothstep(0.0, 0.025, abs(cd));
  float fog = 1.0 - smoothstep(38.0, 96.0, depth), nf = smoothstep(.8, 3.5, depth);
  float a = min(1.0, fog * nf * mix(.3, 1.0, r) * (.7 + .5 * fract(aInfo.z * 91.7))) * vis;
  /* a third of the points take the universe's own inks (greens, print colours, yellows); the rest stay the light ink */
  int ci = fract(aInfo.z * 13.7) < .34 ? int(fract(aInfo.z * 71.3) * 2.999) : -1;
  vec3 inkA = ci < 0 ? uInk : uPA[ci], inkB = ci < 0 ? uInk : uPB[ci], acc = mix(uPA[3], uPB[3], sw);
  inkB = mix(inkB, ci < 0 ? uInk : uPK[ci], uPeek * .55); inkA = mix(inkA, ci < 0 ? uInk : uPK[ci], uPeek * .55);   /* and take on the hovered universe's inks */
  vec3 col = mix(mix(inkA, inkB, sw) * mix(1.0, aInfo.y, uShade), acc, clamp(laser * .95 + near * .3 + band + wave * .95 + burst * .5 + sb, 0.0, 1.0));
  a = max(a, (laser + band + wave + sb) * fog * nf * .9 * vis);
  float hf = max(mix(uHA, uHB, sw), uPeek * uPH * .6), hs = mix(1.0, .45 + 1.5 * fract(aInfo.z * 5.17), hf);   /* the designer's universe draws in halftone: dot sizes vary */
  float ps = cd < 0.0 ? 0.0 : clamp(uSize * uDpr * hs * (1.0 + laser * 1.3 + band * 2.0 + wave * 1.6 + sb * 1.4) * (13.0 / max(depth, .1)), 1.0, 9.0 * uDpr), ea = cd < 0.0 ? 0.0 : a;
  /* leaving for the classic site: every point flattens onto the screen; a few thousand land where the home page's dots will be, the rest fade */
  float e = clamp(uExit * 1.6 - aInfo.z * .6, 0.0, 1.0); e = e * e * (3.0 - 2.0 * e);
  if (e > 0.0) { vec2 n2 = c.w > .05 ? c.xy / c.w : aExit.xy; c = vec4(mix(n2, aExit.xy, e), 0.0, 1.0); col = mix(col, uExitInk, e); ea = mix(ea, aExit.z * vis, e); ps = mix(ps, 2.0 * uDpr, e); }
  vCol = vec4(col, ea); gl_Position = c; gl_PointSize = ps;
}`;
const FS = `#version 300 es
precision mediump float; in vec4 vCol; out vec4 o;
void main() { vec2 d = gl_PointCoord - .5; float l = dot(d, d); if (l > .25 || vCol.a < .004) discard; o = vec4(vCol.rgb, vCol.a * smoothstep(.25, .1, l)); }`;
function sh(t, src) { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { document.body.classList.add('nogl'); return; }
gl.useProgram(prog);
const U = {}; ['uVP', 'uCamZ', 'uT', 'uScatter', 'uDrift', 'uMirror', 'uSize', 'uDpr', 'uIntro', 'uCut', 'uCutDir', 'uAspect', 'uShade', 'uLaser', 'uMouse', 'uInk', 'uExit', 'uExitInk', 'uHold', 'uPulse', 'uUA', 'uUB', 'uWipe', 'uWO', 'uHA', 'uHB', 'uPA', 'uPB', 'uRes', 'uPeek', 'uPH', 'uPK'].forEach(n => U[n] = gl.getUniformLocation(prog, n));

/* ---------------- geometry: every point is x, y, z, a scatter offset, the z it resolves by, a shade and a random number */
let D = [], OX = 0, OZ = 0, RZ = 0, UT = 0;
const LX = -.42, LY = .78, LZ = .46, rnd = Math.random, fr = x => x - Math.floor(x);
const shade = (nx, ny, nz) => .32 + .68 * Math.max(0, nx * LX + ny * LY + nz * LZ);
function pt(x, y, z, sd, rz) { let a, b, c, l; do { a = rnd() * 2 - 1; b = rnd() * 2 - 1; c = rnd() * 2 - 1; l = a * a + b * b + c * c; } while (l > 1 || l < 1e-4);
  const k = 7 + rnd() * 5; D.push(x + OX, y, z + OZ, a * k, b * k + 2.5, c * k, rz === undefined ? RZ : rz, sd, rnd(), UT); }
/* a flat face from corner o along u and v (normal n); hole(a, b) leaves openings */
function face(o, u, v, n, hole, dens = 1) { const area = Math.hypot(...u) * Math.hypot(...v), cnt = area * DENS * dens, sd = shade(...n);
  for (let i = 0; i < cnt; i++) { const a = rnd(), b = rnd(); if (hole && hole(a, b)) continue; pt(o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b, sd); } }
/* a box from its low corner; h = { front, back, left, right } hole functions, a runs along the width, b up the height */
function box(x, y, z, w, hh, d, h = {}, dens = 1) {
  face([x, y, z + d], [w, 0, 0], [0, hh, 0], [0, 0, 1], h.front, dens); face([x + w, y, z], [-w, 0, 0], [0, hh, 0], [0, 0, -1], h.back, dens);
  face([x, y, z], [0, 0, d], [0, hh, 0], [-1, 0, 0], h.left, dens); face([x + w, y, z + d], [0, 0, -d], [0, hh, 0], [1, 0, 0], h.right, dens);
  face([x, y + hh, z], [w, 0, 0], [0, 0, d], [0, 1, 0], h.top, dens); }
/* a tube between two points */
function tube(p, q, r, dens = 1) { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], len = Math.hypot(...d), t = d.map(v => v / len);
  let a = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let u = [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]]; const ul = Math.hypot(...u); u = u.map(v => v / ul);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], cnt = 2 * Math.PI * r * len * DENS * dens;
  for (let i = 0; i < cnt; i++) { const s = rnd(), th = rnd() * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th), nx = u[0] * c + v[0] * sn, ny = u[1] * c + v[1] * sn, nz = u[2] * c + v[2] * sn;
    pt(p[0] + d[0] * s + nx * r, p[1] + d[1] * s + ny * r, p[2] + d[2] * s + nz * r, shade(nx, ny, nz)); } }
function line(p, q, step = .12, sd = .9) { const len = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), n = Math.max(2, len / step);
  for (let i = 0; i <= n; i++) { const t = i / n; pt(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, sd); } }
function ring(cx, cy, cz, r, step = .14, sd = .9) { const n = 2 * Math.PI * r / step; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pt(cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r, sd); } }

/* a triangle (corners a, b, c); hole(y) leaves bands */
function tri(a, b, c, hole, dens = 1) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; const l = Math.hypot(nx, ny, nz) || 1, cnt = l / 2 * DENS * dens;
  if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; } const sd = shade(nx / l, ny / l, nz / l);
  for (let i = 0; i < cnt; i++) { let p = rnd(), q = rnd(); if (p + q > 1) { p = 1 - p; q = 1 - q; } const y = a[1] + u[1] * p + v[1] * q; if (hole && hole(y)) continue; pt(a[0] + u[0] * p + v[0] * q, y, a[2] + u[2] * p + v[2] * q, sd); } }
/* a surface of revolution round a vertical axis; prof(t) gives the radius (times R) at height t */
function rev(cx, cy, cz, R, hh, prof, dens = 1) { const n = 2 * Math.PI * R * hh * DENS * dens * .8;
  for (let i = 0; i < n; i++) { const t = rnd(), a = rnd() * 6.283, r = R * prof(t), c = Math.cos(a), sn = Math.sin(a); pt(cx + c * r, cy + t * hh, cz + sn * r, shade(c, .4, sn)); } }
const onion = t => Math.pow(Math.max(0, 1 - t), .6) * (1 + .38 * Math.sin(Math.min(1, t * 1.7) * Math.PI));
/* a circle in any plane, given its normal */
function circ(c, r, nm, step = .07, sd = .95) { const l = Math.hypot(...nm), n = nm.map(x => x / l), a = Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
  let u = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]; const ul = Math.hypot(...u); u = u.map(x => x / ul);
  const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], m = 2 * Math.PI * r / step;
  for (let i = 0; i < m; i++) { const t = i / m * 6.283, cs = Math.cos(t) * r, sn = Math.sin(t) * r, j = () => (rnd() - .5) * .06; pt(c[0] + u[0] * cs + v[0] * sn + j(), c[1] + u[1] * cs + v[1] * sn + j(), c[2] + u[2] * cs + v[2] * sn + j(), sd); } }
/* Bahrain, 2021: the World Trade Center, two sails with bands of glass, joined by three bridges that each carry a wind turbine */
function towers() { const TH = 12.5;
  for (const sx of [-1, 1]) { const w = y => 2.7 * (1 - Math.pow(y / TH, 1.7)) + .25, th = y => 1.5 * (1 - .6 * y / TH), n = 2.6 * TH * 2 * DENS;
    for (let i = 0; i < n; i++) { const y = rnd() * TH, u = rnd(), f = rnd() < .5 ? 1 : -1; if (fr(y * 1.5) < .1) continue;
      pt(sx * (1 + u * w(y)), y, f * th(y) * (1 - u * u * .85), shade(sx * u * .5, .2, f * .9)); }
    for (let y = 0; y < TH; y += .07) { pt(sx * (1 + w(y)), y, 0, .95); pt(sx, y, th(y), .9); pt(sx, y, -th(y), .9); } }
  [4.2, 7, 9.8].forEach((h, k) => { box(-1, h - .14, -.5, 2, .28, 1, {}, 1.2); const c = [0, h, .75];
    for (let a = 0; a < 6.283; a += .045) pt(c[0] + Math.cos(a) * .85, c[1] + Math.sin(a) * .85, c[2], .95);
    for (let b = 0; b < 3; b++) { const an = k + b * 2.094; line(c, [Math.cos(an) * .82, c[1] + Math.sin(an) * .82, c[2]], .05); } });
  box(-5, 0, -2.6, 10, 1.1, 5.2, { front: (a, b) => fr(a * 10) > .2 && b < .75 }); }
/* Egypt, 2022: the three pyramids of Giza, with the courses of stone */
function pyramid(cx, cz, b, h) { const A = [cx, h, cz], C = [[cx - b, 0, cz - b], [cx + b, 0, cz - b], [cx + b, 0, cz + b], [cx - b, 0, cz + b]];
  for (let i = 0; i < 4; i++) tri(C[i], C[(i + 1) % 4], A, y => fr(y * 2.4) < .1); }
function pyramids() { pyramid(-2.5, -3.5, 4.6, 6.6); pyramid(4, .5, 3.4, 5); pyramid(-6.8, 3, 1.9, 2.8); }
/* Mexico, 2023: El Castillo, nine terraces, one central stair and the temple on top */
function castillo() { const st = .62, top = 9 * st, z0 = 6.4, z1 = 6 - 8 * .55;
  for (let k = 0; k < 9; k++) { const hw = 6 - k * .55; box(-hw, k * st, -hw, hw * 2, st, hw * 2, { front: a => Math.abs(a - .5) * hw * 2 < 1.1 }, .7); }
  face([-1, 0, z0], [2, 0, 0], [0, top, -(z0 - z1)], [0, .7, .7], (a, b) => fr(b * 18) < .25, 1.4);
  line([-1.1, 0, z0], [-1.1, top, z1], .06); line([1.1, 0, z0], [1.1, top, z1], .06);
  box(-1.7, top, -1.7, 3.4, 1.9, 3.4, { front: (a, b) => a > .38 && a < .62 && b < .7 }); box(-1.9, top + 1.9, -1.9, 3.8, .3, 3.8); }
/* Pakistan, 2023: the Badshahi Mosque, a hall of arches, the great portal, three onion domes and four minarets */
function mosque() {
  box(-7, 0, -2.6, 14, 3.4, 5.2, { front: (a, b) => b < .72 && fr(a * 9) > .3 && fr(a * 9) < .7 && Math.abs(a - .5) > .14 });
  box(-2.1, 0, 2.6, 4.2, 5.2, .7, { front: (a, b) => Math.abs(a - .5) < .26 && b < .78 });
  rev(0, 3.4, -.2, 2.1, 3.4, onion, 1.1); line([0, 6.8, -.2], [0, 7.6, -.2], .05);
  for (const x of [-4.3, 4.3]) { rev(x, 3.4, -.2, 1.45, 2.4, onion, 1.1); line([x, 5.8, -.2], [x, 6.4, -.2], .05); }
  for (const x of [-7.6, 7.6]) for (const z of [-3.1, 3.1]) { tube([x, 0, z], [x, 8.2, z], .32, .7); ring(x, 5.4, z, .55, .1); ring(x, 7.4, z, .55, .1); rev(x, 8.2, z, .45, .9, onion, 1.4); } }
/* Italy, 2024: the Rialto Bridge, one stone arch under two arcades of shops, the raised pavilion in the middle, and the canal */
function rialto() { const LL = 8, dk = x => 1.6 + 2.2 * (1 - (x / LL) ** 2), und = x => Math.max(0, 3.3 * (1 - (x / 6) ** 2));
  for (let i = 0, n = 2 * LL * 4.4 * DENS * .8; i < n; i++) { const x = (rnd() * 2 - 1) * LL; pt(x, dk(x), (rnd() * 2 - 1) * 2.2, .9); }
  for (const z of [-2.2, 2.2]) for (let i = 0, n = 2 * LL * 3 * DENS; i < n; i++) { const x = (rnd() * 2 - 1) * LL, y = rnd() * (dk(x) + .3); if (y < und(x)) continue; pt(x, y, z, shade(0, 0, Math.sign(z))); }
  for (let i = 0, n = 12 * 4.4 * DENS * .6; i < n; i++) { const x = (rnd() * 2 - 1) * 6; pt(x, und(x), (rnd() * 2 - 1) * 2.2, .45); }
  for (const sg of [-1, 1]) for (let x0 = 1.5; x0 < 6.4; x0 += 1) { const y = dk(x0 + .5), x = sg > 0 ? x0 : -x0 - 1;
    for (const z of [-2.2, .9]) box(x, y, z, 1, 1.4, 1.3, { front: (a, b) => b < .7 && Math.abs(a - .5) < .26, back: (a, b) => b < .7 && Math.abs(a - .5) < .26 }, .55); }
  const py = dk(0); box(-1.3, py, -2.2, 2.6, 2.4, 4.4, { front: (a, b) => b < .75 && Math.abs(a - .5) < .2, back: (a, b) => b < .75 && Math.abs(a - .5) < .2 });
  for (const z of [-2.2, 2.2]) tri([-1.45, py + 2.4, z], [1.45, py + 2.4, z], [0, py + 3.3, z], null, 1.4);
  for (let k = 0; k < 4; k++) for (let x = -12; x < 12; x += .09) pt(x, .02, -4.5 + k * 2.6 + Math.sin(x * .9 + k) * .22, .6); }
/* My philosophy: five rings, one for each principle, turned into a gyroscope */
function gyro() { const c = [0, 5.4, 0];
  [[0, 1, 0], [1, 0, 0], [0, .3, 1], [1, 1, 0], [-1, 1, .6]].forEach((nm, i) => circ(c, 4.6 - i * .4, nm, .05));
  for (let i = 0; i < 260; i++) { const u = rnd() * 6.283, v = Math.acos(rnd() * 2 - 1); pt(c[0] + Math.sin(v) * Math.cos(u) * .45, c[1] + Math.cos(v) * .45, c[2] + Math.sin(v) * Math.sin(u) * .45, 1); }
  tube([0, 0, 0], [0, .5, 0], 1.2, .6); line([0, .5, 0], [0, c[1] - 4.6, 0], .06); }
/* England, 2026: the 360 dome, with an oculus and an entrance, and people gathered inside */
function dome() { const R = 7.5, n = 2 * Math.PI * R * R * DENS * .7, g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) { const y = i / n, rr = Math.sqrt(1 - y * y), a = i * g, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if (y > .94) continue; if (z > .55 && y < .38 && Math.abs(x) < .3) continue; pt(x * R, y * R, z * R, shade(x, y, z)); }
  ring(0, .02, 0, R, .1, 1); ring(0, R * .94, 0, R * Math.sqrt(1 - .94 * .94), .08, 1);
  for (let i = 0; i < 26; i++) { const a = rnd() * Math.PI * 2, r = 1 + rnd() * 4.6, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 1 + rnd() * .5;
    tube([x, 0, z], [x, h, z], .14, .8); for (let j = 0; j < 22; j++) { const u = rnd() * Math.PI * 2, v = Math.acos(rnd() * 2 - 1); pt(x + Math.sin(v) * Math.cos(u) * .17, h + .22 + Math.cos(v) * .17, z + Math.sin(v) * Math.sin(u) * .17, 1); } } }
/* Germany, 2026: the Bauhaus in Dessau, a block with ribbon windows, a glass workshop wing drawn by its mullions, and stacked balconies */
function bauhaus() {
  const ribbon = (a, b) => ((b > .16 && b < .32) || (b > .48 && b < .64) || (b > .8 && b < .94)) && fr(a * 12) > .07;
  box(-7.5, 0, -3, 9, 7.5, 6, { front: ribbon, back: ribbon, left: (a, b) => fr(b * 4) > .35 && fr(b * 4) < .8 && a > .2 && a < .8 });
  const glass = (a, b) => !(fr(a * 10) < .06 || fr(b * 9) < .06 || b > .965);
  box(1.5, 0, -4, 7, 9.5, 8, { front: glass, left: glass, right: glass, back: glass });
  for (const h of [1.9, 3.7, 5.5, 7.1]) box(-9.1, h, -2.2, 1.6, .14, 3.2, {}, 1.6);
  box(-2.5, 0, 3, .3, 2.6, .3); box(-6.5, 0, 3, .3, 2.6, .3); face([-7.5, 2.6, 3], [5.3, 0, 0], [0, 0, -3], [0, 1, 0], null, .8); }
/* the corridor that joins the rooms: a scanned floor grid and a row of columns on either side */
function corridor() { const z0 = 26, z1 = -(N - 1) * SP - 30;
  for (let z = z0; z > z1; z -= .75) { const strong = Math.abs(fr(z / 6 + .001)) < .13; for (let x = -15; x <= 15.01; x += .75) pt(x, 0, z, strong || Math.abs(fr(x / 6 + .001)) < .13 ? .95 : .45, z); }
  for (let z = 20; z > z1; z -= 14) for (const x of [-17, 17]) { RZ = z; tube([x, 0, z], [x, 11, z], .3, .45); }
  for (const x of [-17, 17]) for (let z = 20; z > z1; z -= .5) pt(x, 11, z, .8, z); }
/* words drawn in points, read the right way round in both languages */
async function words(str, y0, wid) { const font = AR ? '700 190px "Readex Pro"' : '190px "Milan Display"';
  try { await document.fonts.load(font, str); } catch (e) {}
  const W = 1400, H = 300, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
  x.font = font; x.direction = AR ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const m = x.measureText(str).width, k = Math.min(1, (W - 60) / m); x.translate(W / 2, H / 2); x.scale(k, k); x.fillStyle = '#000'; x.fillText(str, 0, 0);
  const d = x.getImageData(0, 0, W, H).data, u = wid / W;
  for (let j = 0; j < H; j += STEP) for (let i = 0; i < W; i += STEP) if (d[(j * W + i) * 4 + 3] > 140) { pt((i - W / 2) * u * MIR, y0 + (H / 2 - j) * u, (rnd() - .5) * .35, .85 + rnd() * .15); } }

/* ---------------- build the scene a room at a time, counting up on the loader */
const bootN = document.getElementById('bootN'), bootBar = document.getElementById('bootBar'), tick = () => new Promise(r => requestAnimationFrame(r));
let count = 0, vao, ready = false, IA = 0, IB = 0, FP = null;
async function build() {
  const steps = [() => { OX = 0; OZ = 0; corridor(); }, ...ROOMS.map((r, k) => async () => { OX = side(k) * (tall ? 2.5 : 5.5); OZ = -k * SP; RZ = OZ;
    if (r.id === 'intro') { OX = 0; IA = D.length / 10; for (let j = 0; j < 4; j++) { UT = j + 1; await words(TI[WHO[j]][L], 2.6, 24 * TW); } UT = 0; ring(0, .03, 0, 8.5); IB = D.length / 10; }
    else if (r.id === 'end') { OX = 0; await words(s('tEnd'), 2.6, 22 * TW); ring(0, .03, 0, 8.5); ring(0, .03, 0, 9.2); }
    else { r.geo(); ring(0, .03, 0, 9.5, .16, .8); } })];
  for (let i = 0; i < steps.length; i++) { await steps[i](); const p = Math.round((i + 1) / steps.length * 100); bootN.textContent = String(p).padStart(3, '0'); bootBar.style.transform = `scaleX(${p / 100})`; await tick(); }
  const f = new Float32Array(D); D = null; count = f.length / 10; FP = f;
  vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
  for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 40, i * 12); } gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 40, 36);
  document.getElementById('pts').textContent = count.toLocaleString('en') + ' ' + s('pts');
  prepareExit(); ready = true; t0 = performance.now(); document.body.classList.add('ready'); }

/* ---------------- universes: the same picker as the classic site (and remembered with it); a line sweeps across and the new universe takes over behind it */
const INK = [230, 237, 255], BG = [4, 11, 31];   /* v4: the night-blue sheet of the home page */
const PAL = { all: { p: [INK, INK, INK], a: [127, 216, 255], h: 0 }, architecture: { p: [[40, 170, 115], [120, 215, 160], [22, 132, 92]], a: [120, 230, 170], h: 0 },
  design: { p: [[230, 59, 31], [242, 185, 15], [70, 100, 240]], a: [255, 92, 60], h: 1 }, research: { p: [[242, 185, 15], [222, 142, 18], [255, 214, 102]], a: [242, 185, 15], h: 0 } };
const palOf = w => new Float32Array([...PAL[w].p.flat(), ...PAL[w].a].map(v => v / 255));
let uni = 'all'; try { const v = localStorage.getItem('for'); if (WHO.includes(v)) uni = v; } catch (e) {}
const US = { a: uni, b: uni, t: 0, on: false }, glog = document.createElement('div'); glog.className = 'glog'; glog.setAttribute('aria-live', 'polite'); document.body.appendChild(glog);
function paintUni() { document.body.dataset.u = uni;
  document.querySelectorAll('.uni button').forEach(b => { b.classList.toggle('on', b.dataset.u === uni); b.setAttribute('aria-pressed', String(b.dataset.u === uni)); }); }
function setUni(w) { if (w === uni) return; if (US.on) US.a = US.b; US.b = w; US.t = performance.now(); US.o = P.on > .3 ? P.x : 0; US.on = !calm; if (calm) US.a = w;
  uni = w; try { localStorage.setItem('for', w); } catch (e) {} paintUni(); tone();
  /* and a console line says what just loaded, as on the classic site */
  const cmd = `/eslamverse.load("${w}")`; let i = 0; clearInterval(glog._i); clearTimeout(glog._t); glog.classList.add('on'); glog.innerHTML = '<span></span><b></b>';
  glog._i = setInterval(() => { glog.firstChild.textContent = cmd.slice(0, ++i); if (i >= cmd.length) { clearInterval(glog._i); setTimeout(() => { glog.lastChild.textContent = ': Done;'; }, 160); glog._t = setTimeout(() => glog.classList.remove('on'), 1800); } }, 18); }
document.querySelectorAll('.uni button').forEach(b => b.addEventListener('click', () => { peek(''); setUni(b.dataset.u === uni ? 'all' : b.dataset.u); }));
/* hovering a universe previews it, as on the classic site: the other names dim, this one takes its colour and spreads out, the points shiver into its inks, the page trembles and a few words glitch into code */
const PK = { w: '', k: '', m: 0 }, GLY = '01<>/{}[]=+*#_;:|$%&';
let pkI = 0; const glitching = new Map();
function unglitch() { glitching.forEach((o, n) => { clearTimeout(n._gt); n.nodeValue = o; }); glitching.clear(); }
function peek(w) { PK.w = w; const g = document.querySelector('.uni'); clearInterval(pkI); unglitch();
  if (w) { g.dataset.peek = w; document.body.dataset.peek = w; document.body.classList.add('peek'); } else { g.removeAttribute('data-peek'); document.body.removeAttribute('data-peek'); document.body.classList.remove('peek'); }
  if (!w || calm) return;
  pkI = setInterval(() => { const pool = [...document.querySelectorAll('.hud a, .hud-t, .lab.on .hint, .lab.on .k:not(.uni), .lab.on .d, .lab.on .ph li')].flatMap(el => [...el.childNodes].filter(n => n.nodeType === 3 && n.nodeValue.trim().length > 1 && !glitching.has(n)));
    const n = pool[Math.random() * pool.length | 0]; if (!n) return; const o = n.nodeValue; glitching.set(n, o);
    n.nodeValue = [...o].map(c => c === ' ' || Math.random() < .85 ? c : GLY[Math.random() * GLY.length | 0]).join('');
    n._gt = setTimeout(() => { n.nodeValue = o; glitching.delete(n); }, 90 + Math.random() * 60); }, 420); }
document.querySelectorAll('.uni button').forEach(b => { const on = () => peek(b.dataset.u), off = () => peek('');
  b.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') on(); }); b.addEventListener('focus', on); b.addEventListener('pointerleave', off); b.addEventListener('blur', off); });
paintUni();
/* arriving from the home page's hold: its dots are already standing where this scene's opening points are; hold them on screen while the scan builds */
let HAND = null; try { HAND = JSON.parse(sessionStorage.getItem('toScan') || 'null'); sessionStorage.removeItem('toScan'); } catch (e) {}
if (!Array.isArray(HAND) || !HAND.length || calm) HAND = null;
let handCv = null;
if (HAND) { document.getElementById('boot').style.display = 'none'; handCv = document.createElement('canvas'); handCv.className = 'hand'; handCv.setAttribute('aria-hidden', 'true');
  const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1), g = handCv.getContext('2d'); handCv.width = w * d; handCv.height = h * d; g.scale(d, d);
  g.fillStyle = `rgb(${INK.join(',')})`; for (const q of HAND) g.fillRect(q[0] * w - .7, q[1] * h - .7, 1.4, 1.4); cv.after(handCv); }

/* ---------------- camera, pointer, scroll */
const P = { x: 0, y: 0, on: 0, ton: 0 }, cam = { f: 0, z: 17, x: 0, tx: 0 };
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; P.x = e.clientX / innerWidth * 2 - 1; P.y = -(e.clientY / innerHeight * 2 - 1); P.ton = 1;
  laser.style.transform = `translate3d(${e.clientX}px,0,0)`; laserB.style.transform = `translate3d(0,${e.clientY}px,0)`; });
document.addEventListener('pointerleave', () => { P.ton = 0; });
const laser = document.getElementById('laser'), laserB = laser.querySelector('b');
function roomF() { const s0 = secs[0], h = s0.offsetHeight; return Math.max(0, Math.min(N - 1, (scrollY + innerHeight / 2 - s0.offsetTop - h / 2) / h)); }
const sm = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
function along(f, fn) { const a = Math.floor(f), b = Math.min(N - 1, a + 1); return lerp(fn(a), fn(b), sm(f - a)); }
function persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; }
function look(e, c) { let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  let xx = zz, xy = 0, xz = -zx; l = Math.hypot(xx, xz); xx /= l; xz /= l; const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]; }
function mul(a, b) { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = v; } return o; }

let W = 0, H = 0, dpr = 1;
function size() { dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height); }
addEventListener('resize', size); size();

/* ---------------- the section cut: a line sweeps across and takes the scene away before a project opens */
let cut = -10, cutGo = null;
document.addEventListener('click', e => { const a = e.target.closest('a.go'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button || !ready || calm) return;
  e.preventDefault(); if (cutGo) return; cutGo = { t: performance.now(), href: a.href }; document.body.classList.add('cutting'); tone(); });
/* ---------------- leaving for the classic site: the scan flattens into the home page's loading dots (same sheet, same places), so the home page simply picks them up */
const SHEET = (() => { try { return localStorage.getItem('sheet') === 'blue' ? 'blue' : 'paper'; } catch (e) { return 'paper'; } })();
const EXIT = { bg: [4, 11, 31], ink: [230, 237, 255] };   /* v4: the home page is always the night-blue sheet */
let exitGo = null, DOTS = [], exB = null, exArr = null, entry = null;
function prepareExit() { const M = small ? 1500 : 3200, stride = Math.max(1, Math.floor(count / M)), arr = new Float32Array(count * 3);
  for (let k = 0; k < M; k++) DOTS.push([rnd(), .06 + rnd() * .86]);
  for (let i = 0; i < count; i++) { const keep = i % stride === 0 && i / stride < M, q = keep ? DOTS[i / stride] : [rnd(), rnd()]; arr[i * 3] = q[0] * 2 - 1; arr[i * 3 + 1] = 1 - q[1] * 2; arr[i * 3 + 2] = keep ? 1 : 0; }
  exArr = arr; gl.bindVertexArray(vao); exB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, exB); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 0, 0); }
/* the entry runs the exit backwards: each handed-over dot is given to the opening point nearest to it on screen, and settles into place in 3D */
function prepareEntry(VP) { const arr = new Float32Array(count * 3), C = 6, grid = new Map(), used = new Uint8Array(count);
  for (let i = 0; i < count; i++) { arr[i * 3] = rnd() * 2 - 1; arr[i * 3 + 1] = rnd() * 2 - 1; }
  const U0 = WHO.indexOf(uni) + 1; for (let i = IA; i < IB; i++) { const ut = FP[i * 10 + 9]; if (ut && ut !== U0) continue; const x = FP[i * 10] * MIR, y = FP[i * 10 + 1], z = FP[i * 10 + 2], w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; if (w <= .1) continue;
    const sx = ((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w * .5 + .5) * W, sy = (.5 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w * .5) * H, k = (sx / C | 0) + (sy / C | 0) * 4096;
    let c = grid.get(k); if (!c) grid.set(k, c = []); c.push(i); }
  for (const q of HAND) { const gx = q[0] * W / C | 0, gy = q[1] * H / C | 0; let idx = -1;
    for (let r = 0; r <= 2 && idx < 0; r++) for (let dy = -r; dy <= r && idx < 0; dy++) for (let dx = -r; dx <= r && idx < 0; dx++) { const c = grid.get(gx + dx + (gy + dy) * 4096); if (c) while (c.length && idx < 0) { const j = c.pop(); if (!used[j]) idx = j; } }
    if (idx < 0) for (let t = 0; t < 40 && idx < 0; t++) { const j = IB > IA ? IA + (rnd() * (IB - IA) | 0) : rnd() * count | 0; const ut = FP[j * 10 + 9]; if (!used[j] && (!ut || ut === U0)) idx = j; }
    if (idx < 0) continue; used[idx] = 1; arr[idx * 3] = q[0] * 2 - 1; arr[idx * 3 + 1] = 1 - q[1] * 2; arr[idx * 3 + 2] = 1; }
  gl.bindBuffer(gl.ARRAY_BUFFER, exB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, arr); }
/* as the scene folds away its kept dots come up bright and the same size as the home page draws them, so the hand-over has no jump */
let exCv = null;
function exitDots(p) { const k = sm(Math.min(1, Math.max(0, (p - .45) / .55))); if (!k || !DOTS.length) return;
  if (!exCv) { exCv = document.createElement('canvas'); exCv.setAttribute('aria-hidden', 'true'); exCv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147482000;pointer-events:none';
    const d = Math.min(2, devicePixelRatio || 1); exCv.width = innerWidth * d; exCv.height = innerHeight * d; exCv.getContext('2d').scale(d, d); document.body.append(exCv); }
  const g = exCv.getContext('2d'), w = innerWidth, h = innerHeight, ds = w < 760 ? 1.1 : 1.4; g.clearRect(0, 0, w, h); g.globalAlpha = k; g.fillStyle = 'rgb(230,237,255)';
  for (const q of DOTS) g.fillRect(q[0] * w - ds / 2, q[1] * h - ds / 2, ds, ds); }
function handOver() { try { sessionStorage.setItem('fromScan', '1'); sessionStorage.setItem('scanDots', JSON.stringify(DOTS.map(q => [+q[0].toFixed(4), +q[1].toFixed(4)]))); } catch (e) {} }
function leave(href) { if (exitGo) return; handOver(); document.body.style.setProperty('--exit', EXIT.bg.join(' ')); document.body.classList.add('leaving'); exitGo = { t: performance.now(), href, from: exS }; tone(); }
document.addEventListener('click', e => { const a = e.target.closest('a[data-exit]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button || !ready || calm) return; e.preventDefault(); leave(a.href); });
addEventListener('pageshow', e => { if (exCv) { exCv.parentNode && exCv.parentNode.removeChild(exCv); exCv = null; } cut = -10; cutGo = null; exitGo = null; armed = false; clearTimeout(navT); navT = 0; document.body.classList.remove('cutting', 'leaving');
  if (e.persisted) scrollTo(0, roomTop(N - 1)); });

/* ---------------- scrolling past "Let's talk": the scan flattens into the home page's dots as you scroll, and at the bottom the classic site opens and carries on */
const railF = document.getElementById('railF'), railN = document.getElementById('railN'), exSec = document.getElementById('exitSec'), exIn = document.getElementById('exIn'), exBar = document.getElementById('exBar');
let exS = 0, armed = false, navT = 0;
const exitQ = () => { const a = exSec.offsetTop - innerHeight * .55, b = document.documentElement.scrollHeight - innerHeight; return Math.max(0, Math.min(1, (scrollY - a) / Math.max(1, b - a))); };

/* ---------------- clicking: a click sends a pulse through the points and drops a measured point; press and hold to take the building apart */
const PUL = [], tagsEl = document.createElement('div'); tagsEl.className = 'tags'; tagsEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(tagsEl);
let hold = 0, holdOn = false, pd = null; const V = { eye: [0, 0, 0], at: [0, 0, -1], tf: 1, asp: 1 };
cv.addEventListener('pointerdown', e => { if (!ready || e.button || exitGo || cutGo) return; pd = { x: e.clientX, y: e.clientY, t: performance.now() };
  pd.h = setTimeout(() => { if (pd) { holdOn = true; document.body.classList.add('holding'); rumble(); } }, 260); });
addEventListener('pointermove', e => { if (pd && !holdOn && Math.hypot(e.clientX - pd.x, e.clientY - pd.y) > 8) { clearTimeout(pd.h); pd = null; } });
addEventListener('pointerup', e => { if (!pd) return; clearTimeout(pd.h); const was = holdOn, q = pd; holdOn = false; pd = null; document.body.classList.remove('holding');
  if (!was && performance.now() - q.t < 450) pulse(e.clientX, e.clientY); });
addEventListener('pointercancel', () => { if (pd) clearTimeout(pd.h); pd = null; holdOn = false; document.body.classList.remove('holding'); });
cv.addEventListener('contextmenu', e => e.preventDefault());
function pulse(px, py) { PUL.unshift({ x: px / W * 2 - 1, y: -(py / H * 2 - 1), t: performance.now() }); if (PUL.length > 4) PUL.length = 4; ping(); measure(px, py); }
/* where the click lands on the room's plane, read out like a surveyed point */
function measure(px, py) { const e = V.eye, f0 = [V.at[0] - e[0], V.at[1] - e[1], V.at[2] - e[2]], fl = Math.hypot(...f0), f = f0.map(v => v / fl), rl = Math.hypot(f[2], f[0]), r = [-f[2] / rl, 0, f[0] / rl];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], nx = (px / W * 2 - 1) * V.tf * V.asp, ny = -(py / H * 2 - 1) * V.tf;
  const d = [0, 1, 2].map(i => f[i] + r[i] * nx + u[i] * ny), rz = -Math.round(cam.f) * SP, t = d[2] < -1e-4 ? (rz - e[2]) / d[2] : 20, hx = e[0] + d[0] * t, hy = Math.max(0, e[1] + d[1] * t);
  const tg = document.createElement('div'); tg.className = 'tag'; tg.style.left = px + 'px'; tg.style.top = py + 'px';
  tg.innerHTML = `<i></i><span>PT ${String(Math.floor(rnd() * count)).padStart(6, '0')}</span><span>X ${hx.toFixed(2)} Y ${hy.toFixed(2)} Z ${rz.toFixed(2)}</span>`;
  tagsEl.appendChild(tg); while (tagsEl.children.length > 5) tagsEl.firstChild.remove(); setTimeout(() => tg.classList.add('out'), 2200); setTimeout(() => tg.remove(), 2900); }

/* ---------------- sound: a low hum that rises with your walking speed, off until asked for */
let ac = null, hum = null, flt = null, soundOn = false;
const snd = document.getElementById('snd');
snd.addEventListener('click', () => { soundOn = !soundOn; snd.setAttribute('aria-pressed', String(soundOn)); snd.textContent = s(soundOn ? 'soundOn' : 'soundOff');
  if (soundOn && !ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); hum = ac.createGain(); hum.gain.value = 0; flt = ac.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 300; flt.Q.value = 6;
    for (const [f, t, g] of [[55, 'sine', .5], [55.4, 'sine', .4], [110.3, 'triangle', .12]]) { const o = ac.createOscillator(), gg = ac.createGain(); o.type = t; o.frequency.value = f; gg.gain.value = g; o.connect(gg).connect(flt); o.start(); }
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), ch = nb.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = rnd() * 2 - 1;
    const ns = ac.createBufferSource(), ng = ac.createGain(); ns.buffer = nb; ns.loop = true; ng.gain.value = .05; ns.connect(ng).connect(flt); ns.start(); flt.connect(hum).connect(ac.destination); }
  if (ac) ac[soundOn ? 'resume' : 'suspend'](); });
function ping() { if (!soundOn || !ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(1400, ac.currentTime); o.frequency.exponentialRampToValueAtTime(500, ac.currentTime + .35);
  g.gain.setValueAtTime(.08, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + .5); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .55); }
function rumble() { if (!soundOn || !ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(70, ac.currentTime); o.frequency.exponentialRampToValueAtTime(38, ac.currentTime + .9);
  g.gain.setValueAtTime(.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + 1); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 1.05); }
function tone() { if (!soundOn || !ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(900, ac.currentTime); o.frequency.exponentialRampToValueAtTime(120, ac.currentTime + .8);
  g.gain.setValueAtTime(.06, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + .85); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .9); }

/* ---------------- frame */
const cutEl = document.getElementById('cut'), pct = document.getElementById('pct'), xyz = document.getElementById('xyz'), boot = document.getElementById('boot');
let t0 = 0, last = performance.now(), lastF = 0, vel = 0, frame = 0;
gl.vertexAttrib3f(3, 0, 0, 0); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
function draw(now) { requestAnimationFrame(draw); const dt = Math.min(.05, (now - last) / 1000); last = now; frame++;
  const tf = roomF(), e = calm ? 1 : 1 - Math.pow(.0016, dt);
  cam.f = lerp(cam.f, tf, e); vel = lerp(vel, Math.abs(cam.f - lastF) / Math.max(dt, .001), .1); lastF = cam.f;
  if (touch) { P.x = Math.sin(now / 1000 * .5) * .92; P.y = 0; P.ton = ready ? .8 : 0; }
  P.on = lerp(P.on, P.ton, 1 - Math.pow(.001, dt));
  const eq = ready ? exitQ() : 0; exS = lerp(exS, eq, calm ? 1 : 1 - Math.pow(.004, dt)); if (eq < .85) armed = true;
  hold = lerp(hold, holdOn ? 1 : 0, 1 - Math.pow(holdOn ? .08 : .02, dt));
  const z = -cam.f * SP + (tall ? 25 : 21) - sm(exS) * 12, cx = along(cam.f, i => -side(i) * (tall ? .4 : 1.2)) * MIR, lx = along(cam.f, i => side(i) * (tall ? 1.6 : 2.4)) * MIR;
  const eye = [cx + (touch ? 0 : P.x * P.on * .5), 2.6 + (touch ? 0 : P.y * P.on * .25), z], at = [lx + (touch ? 0 : P.x * P.on * 1.4), 3.6, z - 20];
  const asp = W / H, fov = (small && asp < 1 ? 74 : 56) * Math.PI / 180, VP = mul(persp(fov, asp, .1, 140), look(eye, at)); V.eye = eye; V.at = at; V.tf = Math.tan(fov / 2); V.asp = asp;
  if (!ready) return;
  if (HAND && !entry) { prepareEntry(VP); HAND = null; entry = { t: now }; t0 = now - 2600; }
  const intro = calm ? 1 : sm(Math.min(1, (now - t0) / 2600));
  if (cutGo) { const p = Math.min(1, (now - cutGo.t) / 850); cut = lerp(-1.25, 1.25, sm(p)); cutEl.style.transform = `translate3d(${((cut * MIR + 1) / 2 * W).toFixed(1)}px,0,0)`; if (p >= 1 && !cutGo.done) { cutGo.done = true; location.href = cutGo.href; } }
  let ux = exS, inE = false;
  if (entry) { const p = Math.min(1, (now - entry.t) / 1700); ux = Math.max(ux, 1 - sm(p)); inE = true;
    if (p >= 1) { entry = null; gl.bindBuffer(gl.ARRAY_BUFFER, exB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, exArr); } }
  if (handCv) { handCv.remove(); handCv = null; }
  if (exitGo) { const p = Math.min(1, (now - exitGo.t) / (1300 * (1 - exitGo.from * .7))); ux = lerp(exitGo.from, 1, sm(p)); exitDots(p); if (p >= 1 && !exitGo.done) { exitGo.done = true; location.href = exitGo.href; } }
  gl.uniform1f(U.uExit, ux);
  /* the sheet turns to the home page's loading colour as you scroll out; at the very bottom the classic site opens */
  const b = document.body, mb = BG, ue = sm(Math.min(1, ux * 1.2));
  if (ux > .002 && !inE) { b.classList.add('scrub'); b.style.backgroundColor = `rgb(${mb.map((v, i) => Math.round(lerp(v, EXIT.bg[i], ue))).join(',')})`; b.style.setProperty('--q', ux.toFixed(3));
    exIn.style.color = `rgb(${INK.map((v, i) => Math.round(lerp(v, EXIT.ink[i], ue))).join(',')})`; }
  else if (b.classList.contains('scrub')) { b.classList.remove('scrub'); b.style.backgroundColor = ''; exIn.style.color = ''; }
  exBar.style.transform = `scaleX(${eq.toFixed(3)})`;
  const sp = Math.max(0, Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))); railF.style.transform = `scaleY(${sp.toFixed(4)})`;
  if (frame % 3 === 0) railN.textContent = String(Math.round(sp * 100)).padStart(3, '0');
  if (armed && !calm && eq > .992 && !navT && !exitGo) navT = setTimeout(() => { navT = 0; if (exitQ() > .985 && !exitGo) { handOver(); exitGo = { t: performance.now() - 5000, href: AR ? new URL('ar/', document.baseURI).href : new URL('index.html', document.baseURI).href, from: 1, done: true }; location.href = exitGo.href; } }, 260);
  if (eq < .97 && navT) { clearTimeout(navT); navT = 0; }
  const pu = new Float32Array(16); PUL.forEach((q, i) => { const age = (now - q.t) / 1000; if (age < 1.8) pu.set([q.x, q.y, age, 1], i * 4); }); gl.uniform4fv(U.uPulse, pu); gl.uniform1f(U.uHold, calm ? 0 : hold);
  if (hum) { hum.gain.value = lerp(hum.gain.value, soundOn ? .05 + Math.min(.25, vel * .12) + hold * .08 : 0, .08); flt.frequency.value = lerp(flt.frequency.value, 220 + Math.min(1400, vel * 900) + hold * 900, .08); }
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform1f(U.uCamZ, z); gl.uniform1f(U.uT, calm ? 0 : now / 1000); gl.uniform1f(U.uScatter, calm ? 0 : 1); gl.uniform1f(U.uDrift, calm ? 0 : .35);
  gl.uniform1f(U.uMirror, MIR); gl.uniform1f(U.uSize, 1.4); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uIntro, intro); gl.uniform1f(U.uCut, cut); gl.uniform1f(U.uCutDir, MIR);
  gl.uniform1f(U.uAspect, asp); gl.uniform1f(U.uRes, tall ? 22 : 14);   /* the phone's camera stands further back, so its rooms settle from further away */ gl.uniform1f(U.uShade, .5); gl.uniform1f(U.uLaser, P.on); gl.uniform2f(U.uMouse, P.x, P.y);
  gl.uniform3f(U.uInk, ...INK.map(v => v / 255)); gl.uniform3f(U.uExitInk, ...(inE ? INK : EXIT.ink).map(v => v / 255));
  let wipe = 9; if (US.on) { const p = Math.min(1, (now - US.t) / 1100); wipe = lerp(0, 2.25, sm(p)); if (p >= 1) { US.on = false; US.a = US.b; wipe = 9; } }
  gl.uniform1f(U.uUA, WHO.indexOf(US.a) + 1); gl.uniform1f(U.uUB, WHO.indexOf(US.b) + 1); gl.uniform1f(U.uWipe, wipe); gl.uniform1f(U.uWO, US.o || 0); gl.uniform1f(U.uHA, PAL[US.a].h); gl.uniform1f(U.uHB, PAL[US.b].h);
  gl.uniform3fv(U.uPA, palOf(US.a)); gl.uniform3fv(U.uPB, palOf(US.b));
  if (PK.w) PK.k = PK.w; PK.m += ((PK.w && PK.w !== uni ? 1 : 0) - PK.m) * (calm ? 1 : .08); const pk = PK.k || uni;
  gl.uniform1f(U.uPeek, calm ? 0 : PK.m); gl.uniform1f(U.uPH, PAL[pk].h); gl.uniform3fv(U.uPK, palOf(pk));
  gl.bindVertexArray(vao); gl.drawArrays(gl.POINTS, 0, count);
  const fade = Math.max(0, 1 - ux * 3); labs.forEach((l, i) => { const d = cam.f - i, v = Math.max(0, 1 - Math.abs(d) / .42) * fade; l.style.opacity = v.toFixed(3); l.style.transform = `translate3d(0,${(-d * 60).toFixed(1)}px,0)`; l.classList.toggle('on', v > .3); });
  const cr = Math.round(cam.f); rbtn.forEach((x, i) => x.classList.toggle('on', i === cr));
  if (frame % 3 === 0) { pct.textContent = `${s('scan')} ${String(Math.round(cam.f / (N - 1) * 100)).padStart(3, '0')}%`; xyz.textContent = `X ${eye[0].toFixed(2)} Y ${eye[1].toFixed(2)} Z ${eye[2].toFixed(2)}`; } }
requestAnimationFrame(draw);
build().then(() => { boot.classList.add('gone'); }).catch(err => { console.error(err); document.body.classList.add('nogl'); });
})();

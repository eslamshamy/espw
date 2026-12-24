/* About page: portrait, statement, numbers, experience, research and talks. Language, sheet colour, cursor and curtain come from shell.js. */
(() => {
const { T, rtl, onLang, apply, arrive, $, $$, clamp } = Shell;
const state = $('#state'), chip = $('#chip'); let words = [];
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target); $$('[data-count]', e.target).forEach(countUp); }), { threshold: .15 });
function countUp(el) { const n = +el.dataset.count, s = el.dataset.suf || '', a = performance.now();
  (function f(now) { const p = clamp((now - a) / 1400), v = 1 - Math.pow(1 - p, 4); el.textContent = Math.round(n * v) + s; if (p < 1) requestAnimationFrame(f); })(a); }

/* Travel photos, shot on a phone. To add yours: put the images in v2/assets/photos/ and list the file names under the place they belong to.
   A place with no files shows empty dotted frames, so the section keeps its shape until the photos are in. */
const PHOTOS = [
  { place: ['Place one', 'المكان الأول'], files: [], n: 7 },
  { place: ['Place two', 'المكان الثاني'], files: [], n: 5 },
  { place: ['Place three', 'المكان الثالث'], files: [], n: 8 }
];
/* v7: code and prototyping first, then 3D and spatial, then AI. [you] add Figma (or your UI tool) here if you use it day to day */
const TOOLS = [['Js', 'HTML · CSS · JS'], ['Gl', 'WebGL · Three.js'], ['Un', 'Unity'], ['Bl', 'Blender'], ['Rh', 'Rhino'], ['Gh', 'Grasshopper'], ['Cf', 'ComfyUI'], ['SD', 'Stable Diffusion']];
function renderPhotos() { const lang = rtl() ? 1 : 0;
  $('#phs').innerHTML = PHOTOS.map((g, gi) => `<div class="phg rv"><div class="phr">${(g.files.length ? g.files : Array.from({ length: g.n })).map((f, i) => f
      ? `<button type="button" class="th" data-g="${gi}" data-i="${i}" aria-label="${g.place[lang]} ${i + 1}"><img src="assets/photos/${f}" alt="${g.place[lang]}" loading="lazy" decoding="async"></button>`
      : `<span class="th empty" style="--d:${(i * 7 + gi * 3) % 11}"></span>`).join('')}</div><span class="mono pl">${g.place[lang]}</span></div>`).join('');
  $$('#phs .th[data-g]').forEach(b => b.addEventListener('click', () => lightbox(+b.dataset.g, +b.dataset.i)));
  $$('#phs .rv').forEach(el => { if (!el.classList.contains('in')) io.observe(el); }); }
/* a plain viewer: click a photo, then click its sides or use the arrow keys to move, Esc or the middle to close */
let lb = null, lbG = 0, lbI = 0;
function lightbox(g, i) { const files = PHOTOS[g].files; lbG = g; lbI = (i + files.length) % files.length;
  if (!lb) { lb = document.createElement('div'); lb.className = 'lb'; lb.innerHTML = '<img alt=""><span class="mono lc"></span>'; document.body.appendChild(lb);
    lb.addEventListener('click', e => { const r = lb.getBoundingClientRect(); if (e.clientX > r.width * .7) lightbox(lbG, lbI + 1); else if (e.clientX < r.width * .3) lightbox(lbG, lbI - 1); else closeLb(); });
    addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowRight') lightbox(lbG, lbI + (rtl() ? -1 : 1)); if (e.key === 'ArrowLeft') lightbox(lbG, lbI + (rtl() ? 1 : -1)); }); }
  $('img', lb).src = 'assets/photos/' + files[lbI]; $('.lc', lb).textContent = PHOTOS[g].place[rtl() ? 1 : 0] + ' · ' + (lbI + 1) + ' / ' + files.length; lb.classList.add('on'); }
function closeLb() { lb && lb.classList.remove('on'); }
/* My philosophy and Stages of work are each laid out on a fixed 1250px board (like a design artboard) and scaled to fit the page, so every
   ring, card and pin keeps its place at any width. On phones the boards unfold into a simple stack. */
const BOARD = 1250, phone = matchMedia('(max-width: 767px)');
/* each principle opens a story from a real project */
const PSTORY = [['imet', 'img/imet-1-800.webp', ['Explore Imet', 'استكشف إيمت'], ['Immersive media · 2026', 'وسائط غامرة · 2026'], ['A lost Delta city, reimagined with its community and shown in a 360° dome.', 'مدينة مفقودة في الدلتا، أُعيد تخيّلها مع مجتمعها وعُرضت في قبة 360°.']],
  ['bahrain-pavilion', 'img/bahrain-pavilion-1-800.webp', ['Bahrain Pavilion', 'جناح البحرين'], ['Competition · Venice Biennale 2025', 'مسابقة · بينالي البندقية 2025'], ['Cool Migrations: adapting traditional cooling to a warming world.', 'هجرات باردة: تكييف أساليب التبريد التقليدية مع عالم يزداد حرارة.']],
  ['biomorphic-shell', 'img/biomorphic-shell-5-800.webp', ['Biomorphic Shell', 'Biomorphic Shell'], ['Studio project · 2025', 'مشروع استوديو · 2025'], ['A fungi-inspired lattice that grows around a tree, 3D-printed in bio-material.', 'شبكة مستوحاة من الفطريات تنمو حول شجرة، مطبوعة بمادة حيوية.']],
  ['bauhausifier', 'img/bauhausifier-6-800.webp', ['The Bauhausifier', 'The Bauhausifier'], ['Installation · 2025', 'عمل تركيبي · 2025'], ['Strike a pose and get Bauhaus architecture, generated live.', 'اتخذ وضعية واحصل على عمارة باوهاوس تُولَّد لحظياً.']],
  ['hidd-eskan', 'img/cover-hidd-eskan-800.webp', ['Hidd Eskan', 'بيت الحد'], ['Residential house · 2021', 'منزل سكني · 2021'], ['A two-floor villa for a family of five, from sketch to site.', 'فيلا من طابقين لعائلة من خمسة أفراد، من الرسم إلى الموقع.']]];
/* white emblems for the cards, drawn in a 187 x 123 box */
const EMB = [
  () => { let g = ''; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g += `<circle cx="${93.5 + Math.cos(a) * 26}" cy="${61.5 + Math.sin(a) * 26}" r="17"/>`; } return g + '<circle cx="93.5" cy="61.5" r="11" class="hole"/>'; },
  () => { let g = ''; for (let k = 0; k < 6; k++) g += `<rect x="88" y="16" width="11" height="45" rx="5.5" transform="rotate(${k * 60} 93.5 61.5)"/>`; return g; },
  () => { let g = ''; for (let k = 0; k < 24; k++) g += `<rect x="92" y="12" width="3" height="30" rx="1.5" transform="rotate(${k * 15} 93.5 61.5)"/>`; return g; },
  () => { let d = ''; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12 - Math.PI / 2, r = k % 2 ? 22 : 50; d += (k ? 'L' : 'M') + (93.5 + Math.cos(a) * r).toFixed(1) + ' ' + (61.5 + Math.sin(a) * r).toFixed(1); } return `<path d="${d}Z"/>`; },
  () => { let g = ''; [[0, 1, 7], [1, 10, 3.2], [2, 19, 2.6], [3, 28, 2.1], [4, 37, 1.7], [5, 46, 1.3]].forEach(([k, r, d]) => { const n = k ? k * 8 : 1; for (let m = 0; m < n; m++) { const a = m / n * Math.PI * 2; g += `<circle cx="${(93.5 + Math.cos(a) * r).toFixed(1)}" cy="${(61.5 + Math.sin(a) * r).toFixed(1)}" r="${d}"/>`; } }); return g; }];
/* where the cards rest on the board, and where they fly in from (rings turn in this order: innermost first) */
const CARD = [[-3, 65, -1000], [85, 102, -1000], [162, 65, -1000], [857, 75, 910], [686, 98, 910]];
const RING = [[116, 225], [150, 90], [184, 135], [218, 315], [252, 180]];   /* radius, how far it turns */
const STX = [279, 405, 535, 662, 791, 919, 1050], STY = [312, 286, 260, 234, 208, 182, 158];   /* stage dots */
function renderWork() { const lang = rtl() ? 1 : 0;
  const K = T('philK'), PH = T('phil');
  $('#rings').innerHTML = RING.map(([r], k) => `<g class="rg" data-k="${k}"><circle cx="252" cy="252" r="${r}"/><text x="252" y="${252 - r + 15}" text-anchor="middle" dir="ltr">{${K[k]}}</text></g>`).join('') + '<circle cx="252" cy="252" r="82" class="core"/>';
  $('#phCards').innerHTML = PH.map((x, i) => `<article class="pcd" data-i="${i}" style="inset-inline-start:${CARD[i][0]}px;top:${CARD[i][1]}px;z-index:${i + 2}">
      <svg class="pcd-bg" viewBox="0 0 299 490" preserveAspectRatio="none" aria-hidden="true"><path d="M.5 .5H72.5L79 18.5H298.5V489.5H.5Z"/></svg>
      <span class="pcd-tab">${T('philTab')}<br><span dir="ltr">{0${i + 1}}</span></span>
      <div class="pcd-img"><i class="glow g${i}"></i><svg viewBox="0 0 187 123" aria-hidden="true">${EMB[i]()}</svg></div>
      <h3>${x[0]}</h3><p>${x[1]}</p>
      <button type="button" class="pcd-more" data-i="${i}">${T('philMore')}</button></article>`).join('');
  $$('.pcd-more').forEach(b => b.addEventListener('click', () => story(+b.dataset.i)));
  /* stages */
  const st = T('stages'), G = [279, 342, 405, 471, 535, 600, 662, 728, 791, 856, 919, 985, 1050, 1114, 1180];
  $('#stGrid').innerHTML = G.map(x => `<i style="inset-inline-start:${x}px"></i>`).join('');
  const pk = STX.map((x, i) => [x, STY[i] + 90]); let d = `M${STX[0]} 470 L${pk[0][0]} ${pk[0][1]}`;
  for (let i = 0; i < pk.length - 1; i++) { const m = (pk[i][0] + pk[i + 1][0]) / 2, v = Math.max(pk[i][1], pk[i + 1][1]) + 38; d += ` L${m} ${v} L${pk[i + 1][0]} ${pk[i + 1][1]}`; }
  d += ` L1180 ${pk[pk.length - 1][1] + 40} L1180 470Z`;
  $('#stArea').innerHTML = `<defs><linearGradient id="stg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(var(--hot))" stop-opacity=".2"/><stop offset="1" stop-color="rgb(var(--hot))" stop-opacity=".03"/></linearGradient></defs><path d="${d}" fill="url(#stg1)"/><path d="${d.replace(/ L1180 470Z$/, '')}" class="edge"/>`;
  $('#stPins').innerHTML = st.map((x, i) => `<div class="sg ${STX[i] > 640 ? 'tl' : 'tr'}" style="inset-inline-start:${STX[i]}px;top:${STY[i]}px;--i:${i}" tabindex="0"><i class="ln"></i><b class="dt"></b><span class="pl">${x[0]}. ${x[1]}</span><div class="tip"><b>${x[0]}. ${x[1]}</b><p>${x[2]}</p></div></div>`).join('');
  $$('#stPins .sg').forEach(g => g.addEventListener('click', () => { const o = g.classList.contains('open'); $$('#stPins .sg.open').forEach(x => x.classList.remove('open')); g.classList.toggle('open', !o); }));
  boards(); phTick(); }
/* the boards scale to the page width */
function boards() { $$('.bd-wrap').forEach(w => { const bd = w.firstElementChild; if (phone.matches) { w.style.height = ''; bd.style.transform = ''; return; }
  const k = Math.min(1, w.clientWidth / BOARD); bd.style.transform = `scale(${k})`; w.style.height = bd.offsetHeight * k + 'px'; w.style.setProperty('--k', k); }); }
addEventListener('resize', () => { boards(); phTick(); });
/* philosophy: while the section is pinned, each step of scroll turns one ring and slides in its card */
const phTrack = $('#phTrack'), STEP = 240, ezo = t => 1 - Math.pow(1 - t, 3), ezio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function phTick() { const rings = $$('#rings .rg'), cards = $$('#phCards .pcd'); if (!cards.length) return;
  if (phone.matches || calm.matches) { rings.forEach(g => g.style.transform = ''); cards.forEach(c => c.style.transform = ''); return; }
  const px = Math.max(0, -phTrack.getBoundingClientRect().top), dir = rtl() ? -1 : 1;
  rings.forEach((g, k) => { const t = ezio(clamp((px - k * STEP) / STEP)), a = RING[k][1]; g.style.transform = `rotate(${(-a + a * t).toFixed(2)}deg)`; });
  cards.forEach((c, k) => { const t = ezo(clamp((px - k * STEP - STEP * .3) / (STEP * .7))); c.style.transform = `translate3d(${(CARD[k][2] * dir * (1 - t)).toFixed(1)}px,0,0)`; }); }
addEventListener('scroll', phTick, { passive: true });
/* a story from practice: a blurred overlay with the project behind the principle */
let smo = null;
function story(i) { const lang = rtl() ? 1 : 0, s = PSTORY[i], P = T('phil')[i];
  if (!smo) { smo = document.createElement('div'); smo.className = 'sm'; smo.setAttribute('role', 'dialog'); smo.setAttribute('aria-modal', 'true'); document.body.appendChild(smo);
    smo.addEventListener('click', e => { if (e.target === smo || e.target.closest('.sm-x')) closeStory(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && smo.classList.contains('on')) closeStory(); }); }
  smo.innerHTML = `<button type="button" class="sm-x" aria-label="${lang ? 'إغلاق' : 'Close'}"></button><div class="sm-p"><span class="sm-k">${T('philStory')}</span><h4>${P[0]}</h4><p>${P[1]}</p>
    <p class="br">{${s[2][lang]} · ${s[3][lang]}}</p><p>${s[4][lang]}</p><img src="${s[1]}" alt="${s[2][lang]}" loading="lazy" decoding="async"><a class="sm-a" href="${lang ? 'ar/' : ''}work/${s[0]}/">${T('philOpen')} <span aria-hidden="true">→</span></a></div>`;
  requestAnimationFrame(() => smo.classList.add('on')); document.documentElement.classList.add('sm-open'); $('.sm-x', smo).focus({ preventScroll: true }); }
function closeStory() { smo.classList.remove('on'); document.documentElement.classList.remove('sm-open'); }
function render() {
  renderWork();
  renderPhotos();
  $('#tk').innerHTML = TOOLS.map(t => `<li><span class="tile"><b>${t[0]}</b></span><span class="mono nm">${t[1]}</span></li>`).join('');
  document.title = rtl() ? 'نبذة - إسلام الشامي - مصمم متعدد التخصصات' : 'About - Eslam El-Shamy - Interdisciplinary Designer';
  $('#xp').innerHTML = [[T('gNow'), T('gNowRole'), T('gNowCo'), T('gNowWhere')], ...T('xp')].map((x, i) => `<div class="xrow rv" data-chip="${x[3]}" style="transition-delay:${i * 50}ms"><span class="mono yr">${x[0]}</span><b>${x[1]}</b><span class="org" dir="ltr">${x[2]}</span><span class="ar">↗</span></div>`).join('');
  $$('.xrow').forEach(r => r.addEventListener('pointerenter', e => { const b = r.getBoundingClientRect(); r.style.setProperty('--o', e.clientY < b.top + b.height / 2 ? 'top' : 'bottom'); }));
  $('#rs').innerHTML = RESEARCH.map((r, i) => `<div class="rrow rv" style="transition-delay:${i * 50}ms"><button type="button" aria-expanded="false"><span class="t" dir="ltr">${r[1]}</span><span class="mono kind">${T('kinds')[r[3]]}</span><i class="pm"></i></button>
    <div class="more"><div><p><span dir="ltr">${r[0]} · ${r[2]}</span>${r[4] ? `<br><a class="mono" href="${r[4]}" target="_blank" rel="noopener">${T('open')}</a>` : ''}</p></div></div></div>`).join('');
  $$('.rrow > button').forEach(b => b.addEventListener('click', () => { const row = b.parentElement, open = !row.classList.contains('open');
    $$('.rrow.open').forEach(r => { r.classList.remove('open'); r.firstElementChild.setAttribute('aria-expanded', false); });
    row.classList.toggle('open', open); b.setAttribute('aria-expanded', open); }));
  $('#sv').innerHTML = T('services').map((x, i) => `<div class="svrow rv" style="transition-delay:${i * 40}ms"><span class="mono n">${String(i + 1).padStart(2, '0')}</span><b>${x[0]}</b><span class="sd">${x[1]}</span><span class="dts" aria-hidden="true">${Array.from({ length: 14 }, (_, k) => `<i style="--dx:${Math.round((Math.sin((i * 14 + k) * 12.9) * 43758 % 1) * 60)}px;--dy:${Math.round((Math.sin((i * 14 + k) * 78.2) * 24634 % 1) * 40)}px;--k:${k}"></i>`).join('')}</span></div>`).join('');
  $$('.svrow').forEach(r => r.addEventListener('pointerenter', e => { const b = r.getBoundingClientRect(); r.style.setProperty('--o', e.clientY < b.top + b.height / 2 ? 'top' : 'bottom'); }));
  $('#procSteps').innerHTML = T('process').map((x, i) => `<li data-i="${i}"><button type="button"><span class="mono n">${x[0]}</span><b>${x[1]}</b><span class="d">${x[2]}</span><em class="mono">${x[3]}</em></button></li>`).join('');
  $$('#procSteps button').forEach((b, i) => b.addEventListener('click', () => goStage(i)));
  stageUI(true);
  state.innerHTML = T('about').split(' ').map(w => `<span>${w}</span>`).join(' '); words = $$('span', state);
  $$('.rv, .stats').forEach(el => { if (!el.classList.contains('in')) io.observe(el); });
  lit();
}
/* the statement lights up word by word as it scrolls through the screen */
function lit() { const r = state.getBoundingClientRect(), H = innerHeight; if (r.bottom < 0 || r.top > H) return;
  const s = clamp((H * .82 - r.top) / (r.height + H * .25)), n = Math.floor(s * words.length * 1.05); words.forEach((w, i) => w.classList.toggle('on', i < n)); }
addEventListener('scroll', lit, { passive: true }); addEventListener('resize', lit);

/* experience rows carry a small label that follows the pointer */
let cx = 0, cy = 0, tx = 0, ty = 0, on = false;
addEventListener('pointermove', e => { tx = e.clientX + 18; ty = e.clientY + 18; const row = e.target.closest && e.target.closest('[data-chip]'); on = !!row;
  chip.classList.toggle('on', on); if (row) chip.textContent = row.dataset.chip; });
(function f() { requestAnimationFrame(f); if (!on && !chip.classList.contains('on')) return; cx += (tx - cx) * .2; cy += (ty - cy) * .2;
  chip.style.transform = `translate3d(${cx}px,${cy}px,0) rotate(${clamp((tx - cx) * .15, -12, 12)}deg)`; })();

/* /about.html#experience or #research: open at that part */
if (/^#(experience|research)$/.test(location.hash)) setTimeout(() => { const el = $(location.hash); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 90, behavior: 'instant' }); }, 450);


/* My process: a small building drawn in three passes as you scroll: a loose sketch, a clean model, then solid and shaded.
   Move the pointer over it (or drag) to turn it. Click a step to jump to it. */
const track = $('#procTrack'), cv = $('#procC'), cx2 = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const V = [[-1.2, 0, -.8], [1.2, 0, -.8], [1.2, 0, .8], [-1.2, 0, .8], [-1.2, 1, -.8], [1.2, 1, -.8], [1.2, 1, .8], [-1.2, 1, .8], [-1.2, 1.6, 0], [1.2, 1.6, 0],
  [-1.2, 1, -.3], [-.5, 1, -.3], [-.5, 1, .3], [-1.2, 1, .3], [-1.2, 2.1, -.3], [-.5, 2.1, -.3], [-.5, 2.1, .3], [-1.2, 2.1, .3]];
const F = [[0, 1, 5, 4, 0], [1, 2, 6, 5, 1], [2, 3, 7, 6, 0], [3, 0, 4, 7, 1], [4, 5, 9, 8, 2], [7, 6, 9, 8, 2], [4, 7, 8, 8, 3], [5, 6, 9, 9, 3],
  [10, 11, 15, 14, 1], [11, 12, 16, 15, 0], [12, 13, 17, 16, 1], [13, 10, 14, 17, 0], [14, 15, 16, 17, 2]];
const E = []; F.forEach(f => { for (let k = 0; k < 4; k++) { const a = f[k], b = f[(k + 1) % 4]; if (a === b) continue; if (!E.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a))) E.push([a, b]); } });
const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
let want = 0, sp = 0, yaw = -.7, pitch = .42, gy = 0, gp = 0, drag = null, vis = false, last = -1, rr = 0, W = 0, H = 0, dpr = 1;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function size() { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); pdraw(); }
function prog() { const r = track.getBoundingClientRect(), run = r.height - innerHeight; return run > 0 ? clamp(-r.top / run) : 0; }
function goStage(i) { const r = track.getBoundingClientRect(), run = r.height - innerHeight; scrollTo({ top: scrollY + r.top + run * (i + .5) / 3 - (i === 0 ? 0 : 0), behavior: calm.matches ? 'instant' : 'smooth' }); }
function stageUI(force) { const i = Math.min(2, Math.floor(want * 3)); if (i === last && !force) return; last = i;
  $$('#procSteps li').forEach((li, k) => li.classList.toggle('on', k === i)); $('#procN').textContent = `0${i + 1} ${T('prOf')} 03`; }
/* the building as a point cloud: dots along every edge (the sketch and the model) and dots scattered over every face (the build) */
const PT = []; E.forEach((e, k) => { const a = V[e[0]], b = V[e[1]], len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(6, Math.round(len * 16));
  for (let q = 0; q <= n; q++) { const t = q / n; PT.push({ p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], r: [rnd(k * 97 + q) - .5, rnd(k * 97 + q + .3) - .5, rnd(k * 97 + q + .6) - .5], o: (k + q / n) / E.length, f: -1 }); } });
F.forEach((f, i) => { const q = f.slice(0, 4), tri = q[2] === q[3]; for (let n = 0; n < 70; n++) { const u = rnd(i * 53 + n), v = rnd(i * 53 + n + .5); let w = [0, 0, 0];
    const A = V[q[0]], B = V[q[1]], C = V[q[2]], D = V[q[3]];
    for (let d = 0; d < 3; d++) w[d] = tri ? A[d] + (B[d] - A[d]) * u + (C[d] - A[d]) * v * (1 - u) : (A[d] * (1 - u) + B[d] * u) * (1 - v) + (D[d] * (1 - u) + C[d] * u) * v;
    PT.push({ p: w, r: [rnd(n + i) - .5, rnd(n + i + .2) - .5, rnd(n + i + .4) - .5], o: rnd(n * 7 + i), f: f[4] }); } });
const GR = []; for (let a = -8; a <= 8; a++) for (let b = -6; b <= 6; b++) GR.push([a * .3, 0, b * .3]);
let mx = -1e9, my = -1e9; cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }); cv.addEventListener('pointerleave', () => { mx = my = -1e9; });
function pdraw() { const st = sp, root = getComputedStyle(document.documentElement), col = n => root.getPropertyValue(n).trim().replace(/ /g, ',');
  const ink = col('--ink'), hot = col('--hot'), c = cx2; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  const draw = sm(0, .22, st), loose = 1 - sm(.3, .45, st), fill = sm(.62, .9, st), edges = 1 - fill * .55;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp2 = Math.sin(pitch), S = Math.min(W / 5.6, H / 3.9), ox = W / 2, oy = H * .62;
  const P = (v, sc) => { const x = v[0] + (sc ? sc[0] : 0), y = v[1] + (sc ? sc[1] : 0), z = v[2] + (sc ? sc[2] : 0); const x1 = x * cy - z * sy, z1 = x * sy + z * cy, y1 = y - .9, y2 = y1 * cp - z1 * sp2, z2 = y1 * sp2 + z1 * cp; return [ox + x1 * S, oy - y2 * S, z2]; };
  /* a dot, pushed away from the pointer */
  const dot = (x, y, r, a, hotc) => { const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy), R = 70; if (d < R) { const k = (1 - d / R) ** 2 * 26; x += dx / (d || 1) * k; y += dy / (d || 1) * k; }
    c.fillStyle = `rgba(${hotc ? hot : ink},${a})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  GR.forEach(g => { const p = P(g); dot(p[0], p[1], .9, .14); });
  PT.forEach(q => { if (q.f < 0) { if (q.o > draw * 1.15) return; const sc = loose * .22, p = P(q.p, [q.r[0] * sc, q.r[1] * sc, q.r[2] * sc]); dot(p[0], p[1], 1.5 + (1 - loose) * .4, (.35 + (1 - loose) * .55) * edges); }
    else { if (fill < .02 || q.o > fill * 1.1) return; const p = P(q.p), depth = clamp(.5 + p[2] * .25); dot(p[0], p[1], 1.6, (q.f === 2 || q.f === 3 ? .8 : .22 + .12 * q.f) * fill * (1.1 - depth * .5), q.f === 2 || q.f === 3); } });
  const dots = sm(.34, .5, st) * (1 - sm(.7, .85, st)); if (dots > .02) V.forEach(v => { const p = P(v); dot(p[0], p[1], 3.6, dots, true); }); }
function ptick() { rr = 0; want = prog(); stageUI(); const k = calm.matches ? 1 : .12;
  sp += (want - sp) * k; yaw += (gy - yaw) * .08; pitch += (gp - pitch) * .08; if (!drag && !calm.matches) gy += .0016; 
  pdraw(); if (vis) rr = requestAnimationFrame(ptick); }
cv.addEventListener('pointermove', e => { if (calm.matches) return; const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
  if (drag) { gy = drag.y + (e.clientX - drag.x) * .01; gp = clamp(drag.p + (e.clientY - drag.cy) * .006, .1, .9); } else { gy = -.7 + px * 1.6; gp = clamp(.42 - py * .5, .1, .9); } });
cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, cy: e.clientY, y: gy, p: gp }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointerup', () => { drag = null; }); cv.addEventListener('pointercancel', () => { drag = null; });
gy = yaw; gp = pitch;
new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !rr) rr = requestAnimationFrame(ptick); }, { rootMargin: '100px' }).observe(track);
addEventListener('resize', size); size();

/* the toolkit behaves like a dock: tiles swell as the pointer comes near */
const tkRow = $('#tk');
tkRow.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; $$('li', tkRow).forEach(li => { const r = li.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2)), k = Math.max(0, 1 - d / 170);
  li.style.setProperty('--k', (k * k).toFixed(3)); }); });
tkRow.addEventListener('pointerleave', () => $$('li', tkRow).forEach(li => li.style.setProperty('--k', 0)));

/* The story: one cloud of dots that scroll turns from shape to shape, one short line of my story for each. */
const stTrack = $('#stTrack'), stC = $('#stC'), sx = stC.getContext('2d'), stT = $('#stT'), stN = $('#stN'), SN = 5, NP = innerWidth < 768 ? 3200 : 6500;
const SHAPES = [
  /* a loose galaxy ring */ i => { const a = rnd(i * 1.7) * 6.283 + rnd(i * 3.1) * 1.4, r = .45 + Math.sqrt(rnd(i * 2.3)) * .55; return [Math.cos(a) * r, Math.sin(a) * r * .9]; },
  /* a vault: arches inside arches */ i => { const k = i % 4, r = 1 - k * .2, a = Math.PI * rnd(i * 1.3), j = (rnd(i * 5.1) - .5) * .02; return rnd(i * 7.7) < .12 ? [(rnd(i * 2.9) * 2 - 1) * (1 - (i % 4) * .2), .55 + (rnd(i) - .5) * .02] : [-Math.cos(a) * (r + j), .55 - Math.sin(a) * (r + j) * 1.0]; },
  /* two ribbons that cross */ i => { const t = rnd(i * 1.9) * 2 - 1, w = (rnd(i * 4.3) - .5) * .14, f = i % 2 ? 1 : -1; return [t * 1.5, Math.sin(t * 3.1 + (f > 0 ? 0 : 3.14)) * .4 * f * .9 + w]; },
  /* a warped lattice */ i => { const n = 80, gx = (i % n) / (n - 1) * 2 - 1, gy = (Math.floor(i / n) % n) / (n - 1) * 2 - 1, k = Math.floor(rnd(i * 9.1) * 4); return [gx * .9 + Math.sin(gy * 3) * .12, gy * .9 + Math.sin(gx * 3) * .12 + (k ? 0 : 0)]; },
  /* a ring around a bright core, like LOCAI */ i => { if (rnd(i * 6.1) < .1) { const a = rnd(i * 2.1) * 6.283, r = rnd(i * 3.7) * .08; return [Math.cos(a) * r, Math.sin(a) * r]; } const a = rnd(i * 1.1) * 6.283, r = .62 + (rnd(i * 4.9) - .5) * .12 + Math.sin(a * 5) * .03; return [Math.cos(a) * r, Math.sin(a) * r]; }
];
const PTS = Array.from({ length: NP }, (_, i) => ({ s: SHAPES.map(f => f(i)), d: rnd(i * .37), sw: (rnd(i * 8.8) - .5) * 2, z: rnd(i * 1.01), x: 0, y: 0 }));
let sW = 0, sH = 0, sD = 1, sP = 0, sWant = 0, sVis = false, sRaf = 0, sCh = -1, pmx = -1e9, pmy = -1e9;
function stSize() { const r = stC.getBoundingClientRect(); sD = Math.min(2, devicePixelRatio || 1); sW = r.width; sH = r.height; stC.width = Math.round(sW * sD); stC.height = Math.round(sH * sD); }
function stProg() { const r = stTrack.getBoundingClientRect(), run = r.height - innerHeight; return run > 0 ? clamp(-r.top / run) : 0; }
const ease = t => t * t * (3 - 2 * t);
function stTick(now) { sRaf = 0; sWant = stProg(); sP += (sWant - sP) * (calm.matches ? 1 : .1);
  const root = getComputedStyle(document.documentElement), bg = root.getPropertyValue('--bg').trim().replace(/ /g, ','), c = sx; c.setTransform(sD, 0, 0, sD, 0, 0); c.clearRect(0, 0, sW, sH);
  const cf = clamp(sP * SN, 0, SN - .0001), ci = Math.floor(cf), fr = cf - ci, tm = ci < SN - 1 ? clamp((fr - .62) / .38) : 0, t = now / 1000, R = Math.min(sW, sH) * (sW < 600 ? .36 : .4);
  const side = k => (sW < 600 ? 0 : (k % 2 ? .2 : -.2)), cxo = sW * (.5 + side(ci) + (side(ci + 1) - side(ci)) * ease(tm)), cyo = sH * (sW < 600 ? .36 : .5);
  const rot = Math.sin(t * .15) * .08;
  for (const p of PTS) { const a = p.s[ci], b = p.s[Math.min(SN - 1, ci + 1)], e = ease(clamp(tm * 1.5 - p.d * .5)), sw = Math.sin(e * Math.PI) * p.sw * .35;
    let x = a[0] + (b[0] - a[0]) * e + sw * (b[1] - a[1]), y = a[1] + (b[1] - a[1]) * e - sw * (b[0] - a[0]);
    x += Math.sin(t * .6 + p.d * 40) * .006; y += Math.cos(t * .5 + p.d * 33) * .006;
    const xr = x * Math.cos(rot) - y * Math.sin(rot), yr = x * Math.sin(rot) + y * Math.cos(rot); let px = cxo + xr * R * 1.05, py = cyo + yr * R * 1.05;
    const dx = px - pmx, dy = py - pmy, dd = Math.hypot(dx, dy); if (dd < 90) { const k = (1 - dd / 90) ** 2 * 30; px += dx / (dd || 1) * k; py += dy / (dd || 1) * k; }
    c.fillStyle = `rgba(${bg},${(.25 + p.z * .6).toFixed(2)})`; const z = .8 + p.z * 1.4; c.fillRect(px, py, z, z); }
  const op = ci === sCh ? 1 : 1; void op;
  if (ci !== sCh) { sCh = ci; stT.textContent = T('story')[ci]; stT.classList.toggle('r', sW >= 600 && ci % 2 === 0); stN.textContent = `0${ci + 1} / 0${SN}`; }
  stT.style.opacity = (sP >= 1 ? 1 : clamp(Math.min(fr / .12, (.74 - fr) / .12)) ).toFixed(2);
  if (sVis) sRaf = requestAnimationFrame(stTick); }
stC.addEventListener('pointermove', e => { const r = stC.getBoundingClientRect(); pmx = e.clientX - r.left; pmy = e.clientY - r.top; }); stC.addEventListener('pointerleave', () => { pmx = pmy = -1e9; });
new IntersectionObserver(es => { sVis = es[0].isIntersecting; if (sVis && !sRaf) sRaf = requestAnimationFrame(stTick); }, { rootMargin: '100px' }).observe(stTrack);
addEventListener('resize', stSize); stSize();
document.addEventListener('langchange', () => { sCh = -1; });


onLang(render); apply(); arrive();
})();

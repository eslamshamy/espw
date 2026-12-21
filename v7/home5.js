/* v6 home, after tcosta.com and nabilbakour.com: three views behind icon tabs (work, about, craft), a sidebar that pushes
   the page into a window, a shelf of project cards with a carousel / grid switch, a highlights viewer, the letter and
   background list, and the wall of fragments. */
(() => {
const root = document.documentElement, body = document.body;
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const AR = !!$('meta[name=page-lang]') || root.lang === 'ar';
if (AR) { root.lang = 'ar'; root.dir = 'rtl'; }
const lang = AR ? 'ar' : 'en';
const T = (k) => (I18N[lang] && I18N[lang][k] !== undefined ? I18N[lang][k] : I18N.en[k]);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMAIL = ['info', 'eslamshamy.com'].join('@');
const href = (p) => (p.caseId ? 'work/' + p.caseId + '/' : (p.href || 'work.html'));
const small = (src) => src.replace(/\.webp$/, '-800.webp');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const P = (s) => ALL_PROJECTS.find((p) => p.slug === s);
const X = (p) => p[lang] || p.en;
const catName = (c) => (CATS[c] ? CATS[c][lang] || CATS[c].en : c);
const DIR = AR ? -1 : 1;
const year = (p) => ((X(p).kind || '').match(/\d{4}/) || [''])[0];

/* ---------- words ---------- */
$$('[data-i18n]').forEach((el) => { const v = T(el.dataset.i18n); if (typeof v === 'string') el.textContent = v; });
/* the line under my name: the sentence, then where I design and study; the company is a small chip with its mark in front of its name (after ericsin.com) */
{ const p = $('.hero-tx > p:not(.pmsg)'); if (p) { p.removeAttribute('data-i18n'); p.textContent = '';
  const base = AR ? '../' : '', mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  const co = () => { const w = mk('a', 'hl'), i = document.createElement('img'); w.href = 'https://compredict.ai'; w.target = '_blank'; w.rel = 'noopener'; i.src = base + 'assets/logos/compredict-mark.png'; i.alt = ''; i.width = i.height = 16; w.append(i, T('kHeroCo')); return w; };
  const l1 = mk('span', 'sub-l', T('kHeroSub')), l2 = mk('span', 'sub-l');
  l2.append(T('kHeroNow') + ' ', co(), ' ', mk('span', 'sub-gap', '|'), ' ', mk('span', 'sub-ma', T('kHeroEdu')));
  p.append(l1, l2); } }
$$('[data-i18n-label]').forEach((el) => { const v = T(el.dataset.i18nLabel); if (typeof v === 'string') el.setAttribute('aria-label', v); });

/* ---------- the shelf: projects with a picture first, the rest after ---------- */
const ORDER = ['imet', 'sensors', 'bahrain', 'bauhausifier', 'dessau', 'a2o'];
const list = [...ORDER.map(P), ...ALL_PROJECTS.filter((p) => !ORDER.includes(p.slug) && p.img)].filter(Boolean);
const catsOf = (p) => (p.cats || []).map((c) => esc(CATS[c][AR ? 'ar' : 'en'])).join(' · ');
$('#track').innerHTML = list.map((p, i) => `<li style="--i:${i}" data-i="${i}"><a href="${href(p)}" aria-label="${esc(X(p).title)}"><div class="im"><img src="${small(p.img)}" alt="" decoding="async"><span class="pill" aria-hidden="true">${esc(X(p).title)}${year(p) ? ` <i dir="ltr">${year(p)}</i>` : ''}</span></div>
  <p class="cap"><b>${esc(X(p).title)}</b><span dir="ltr">${year(p)}</span></p><p class="cc">${catsOf(p)}</p></a></li>`).join('');
const track = $('#track'), shelf = $('#shelf');
const step = () => (track.firstElementChild ? track.firstElementChild.offsetWidth + 16 : 600);
const arrows = () => { if (shelf.dataset.mode === 'ring') { $('#prev').disabled = $('#next').disabled = false; return; } if (shelf.dataset.mode) { $('#prev').disabled = $('#next').disabled = true; return; } const m = track.scrollWidth - track.clientWidth - 2, x = Math.abs(track.scrollLeft);
  $('#prev').disabled = x < 2; $('#next').disabled = x > m; };
$('#prev').addEventListener('click', () => { if (shelf.dataset.mode === 'ring') return ringStep(-1); track.scrollBy({ left: (AR ? 1 : -1) * step(), behavior: CALM ? 'auto' : 'smooth' }); });
$('#next').addEventListener('click', () => { if (shelf.dataset.mode === 'ring') return ringStep(1); track.scrollBy({ left: (AR ? -1 : 1) * step(), behavior: CALM ? 'auto' : 'smooth' }); });
track.addEventListener('scroll', arrows, { passive: true }); addEventListener('resize', arrows);
/* drag the shelf with a mouse */
let drag = null;
track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || shelf.dataset.mode === 'grid' || body.classList.contains('morph')) return; drag = { x: e.clientX, s: track.scrollLeft, moved: false }; });
addEventListener('pointermove', (e) => { if (!drag) return; const d = e.clientX - drag.x; if (Math.abs(d) > 4) { drag.moved = true; track.style.scrollSnapType = 'none'; track.scrollLeft = drag.s - d; } });
addEventListener('pointerup', () => { if (drag && drag.moved) { track.style.scrollSnapType = ''; const kill = (ev) => { ev.preventDefault(); ev.stopPropagation(); }; track.addEventListener('click', kill, { capture: true, once: true }); setTimeout(() => track.removeEventListener('click', kill, true), 50); } drag = null; });
/* ---------- the ring: the same projects round the inside of a turning cylinder, after the certificates on adilkv.com ---------- */
const ring = $('#ring'), cam = $('#ringCam');
let deck = list.map((_, i) => i), M = list.length, N = list.length, STEP = 360 / N;
let rot = (AR ? -2 : 2) * (360 / list.length), tgt = rot, R = 1400, cw = 420, built = false, raf = 0, last = 0, hold = false, front = -1, rdrag = null;
let rTilt = 5;
const deckNow = () => { const h = window.__kHit && shelf.dataset.mode === 'ring' ? window.__kHit : null;
  const sub = list.map((_, i) => i).filter((i) => !h || h(i)); M = sub.length || 1;
  const k = sub.length && sub.length < 12 ? Math.ceil(12 / sub.length) : 1; return sub.length ? Array.from({ length: sub.length * k }, (_, n) => sub[n % sub.length]) : list.map((_, i) => i); };
const buildRing = () => { if (built) return; built = true;
  deck = deckNow(); N = deck.length; STEP = 360 / N;
  cam.innerHTML = deck.map((i) => { const p = list[i]; const ym = (X(p).kind || '').match(/\d{4}(\s*[–-]\s*\d{4})?(?!.*\d{4})/), y = ym ? ym[0] : '';
    return `<a href="${href(p)}" data-i="${i}" aria-label="${esc(X(p).title)}${y ? ', ' + esc(y) : ''}"><img src="${small(p.img)}" alt="" decoding="async" draggable="false"><span class="cl" aria-hidden="true"><b>${esc(X(p).title)}</b>${y ? `<i dir="ltr">${esc(y)}</i>` : ''}</span></a>`; }).join('');
  sizeRing(); };
const sizeRing = () => { if (!built) return; cw = innerWidth < 760 ? Math.min(innerWidth * .64, 300) : Math.min(420, innerWidth * .28);
  R = (cw + (innerWidth < 760 ? 14 : 22)) / (2 * Math.sin(Math.PI / N)); ring.style.setProperty('--cw', cw + 'px');
  $$('a', cam).forEach((a, i) => { a.style.transform = `rotateY(${-DIR * i * STEP}deg) translateZ(${-R}px) translateZ(var(--lz, 0px)) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))`; }); draw(); };
const mod = (n, m) => ((n % m) + m) % m;
const draw = () => { cam.style.transform = `translateZ(${R}px) translateY(${R * Math.sin(rTilt * Math.PI / 180)}px) rotateX(${-rTilt}deg) rotateY(${rot}deg)`;
  $$('a', cam).forEach((a, i) => { const e = mod(rot - DIR * i * STEP + 180, 360) - 180, ae = Math.abs(e);
    a.style.visibility = ae < 86 ? 'visible' : 'hidden'; a.style.opacity = ae < 66 ? 1 : Math.max(0, 1 - (ae - 66) / 20);   /* solid across the front of the wheel; only the far sides fade */ a.tabIndex = ae < STEP * 2.5 && !a.classList.contains('off') ? 0 : -1; });
  const f = mod(Math.round(DIR * rot / STEP), N);
  if (f !== front) { if (rdrag && window.__ktick) window.__ktick(); front = f; } };
let stageOn = true;   /* off screen the ring stops drawing altogether */
const tick = (t) => { if (!stageOn) { raf = 0; last = 0; return; } const dt = Math.min(50, t - (last || t)); last = t;
  if (body.classList.contains('morph')) { raf = requestAnimationFrame(tick); return; }
  if (!hold && !rdrag && !CALM && !document.hidden) tgt += DIR * dt * .003;
  rot += (tgt - rot) * (CALM ? 1 : .085); draw(); raf = requestAnimationFrame(tick); };
const ringOn = (on) => { cancelAnimationFrame(raf); raf = 0; last = 0; if (on) { buildRing(); raf = requestAnimationFrame(tick); } };
new IntersectionObserver((en) => { stageOn = en[0].isIntersecting; if (stageOn && !raf && document.body.dataset.v === 'work' && (shelf.dataset.mode === 'ring' || document.body.classList.contains('morph'))) ringOn(true); }).observe($('#stage'));
const ringStep = (d) => { tgt = (Math.round(tgt / STEP) + DIR * d) * STEP; if (CALM) { rot = tgt; draw(); } };
cam.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && e.target.closest('a[data-i]')) { if (!hold) tgt = rot + (tgt - rot) * .25; hold = true; } });
cam.addEventListener('pointerout', (e) => { if (!(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('#ringCam a[data-i]'))) hold = false; });
ring.addEventListener('focusin', (e) => { hold = true; const a = e.target.closest('a[data-i]'); if (!a) return; const i = [...cam.children].indexOf(a);
  const want = DIR * i * STEP; tgt = want + Math.round((tgt - want) / 360) * 360; });
ring.addEventListener('focusout', () => { hold = false; });
ring.addEventListener('pointerdown', (e) => { if (e.button || body.classList.contains('morph')) return; rdrag = { x: e.clientX, t: tgt, moved: false, id: e.pointerId }; });
addEventListener('pointermove', (e) => { if (!rdrag || e.pointerId !== rdrag.id) return; const dx = e.clientX - rdrag.x;
  if (Math.abs(dx) > 5) { rdrag.moved = true; ring.classList.add('drag'); } if (rdrag.moved) tgt = rdrag.t - dx * (STEP / cw) * 1.1; });
const endRing = () => { if (!rdrag) return; if (rdrag.moved) { tgt = Math.round(tgt / STEP) * STEP;
  const kill = (ev) => { ev.preventDefault(); ev.stopPropagation(); }; ring.addEventListener('click', kill, { capture: true, once: true }); setTimeout(() => ring.removeEventListener('click', kill, true), 60); }
  rdrag = null; ring.classList.remove('drag'); };
addEventListener('pointerup', endRing); addEventListener('pointercancel', endRing);
ring.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); tgt += e.deltaX * .06; } }, { passive: false });
addEventListener('resize', sizeRing);
const mode = (m) => { if (!['ring', 'grid', 'list'].includes(m)) m = 'ring'; shelf.dataset.mode = m; body.dataset.mode = m;
  ['Ring', 'Grid', 'List'].forEach((k) => $('#m' + k).setAttribute('aria-pressed', m === k.toLowerCase()));
  try { sessionStorage.setItem('k-mode', m); } catch (e) {} if (window.__kOff) window.__kOff(); ringOn(body.dataset.v === 'work' && (m === 'ring' || body.classList.contains('morph'))); if (window.__kw) window.__kw(); arrows(); if (window.__kj) window.__kj(); };
/* switching views: every picture on screen glides from its place in one view to its place in the other (motion.js); the list has no pictures, so its rows rise in */
const picsNow = () => shelf.dataset.mode === 'ring' ? $$('a[data-i]', cam).filter((a) => a.style.visibility !== 'hidden' && +a.style.opacity > .3).map((a) => [a.dataset.i, a])
  : shelf.dataset.mode === 'grid' ? $$('#track li:not([hidden])').map((li) => [li.dataset.i, li.querySelector('.im')]) : [];
const toMode = (m) => { if (m === shelf.dataset.mode) return; const y = scrollY; if (body.classList.contains('morph')) return mode(m);
  KM.swap(() => { mode(m); void document.body.offsetHeight; scrollTo({ top: y, behavior: 'instant' }); if (m === 'ring') { front = -1; draw(); } if (m === 'list' && !CALM) $$('.wl-r:not([hidden])', shelf).slice(0, 12).forEach((el, n) => el.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)', delay: n * 35, fill: 'backwards' })); }, picsNow); };
$('#mList').addEventListener('click', () => toMode('list')); $('#mGrid').addEventListener('click', () => toMode('grid')); $('#mRing').addEventListener('click', () => toMode('ring'));
{ let m = 'ring'; try { m = sessionStorage.getItem('k-mode') || 'ring'; } catch (e) {} mode(m); }

/* ---------- the hero: the stage pins while you scroll through the spacer under it. At the top the ring sits low and tilted
   round the greeting like a wheel; scrolling fades the greeting and lifts the same ring, flattening its tilt, into its place under
   "Selected work". Only the ring's transform, its tilt and two opacities change, read from scrollY, so nothing is measured mid-move. ---------- */
const hero = $('#hero'), heroTx = $('#heroTx'), headEl = $('.head'), heroSp = $('.hero-sp');
const FX = !CALM; if (FX) body.classList.add('fx', 'morph');
$('#headSub').textContent = T('kHeadSub').replace('{n}', list.length);
let HL0 = null, hRaf = 0, hLastP = -1, hE = 0;
const ease = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/* Each ring card has two poses written as the same list of transforms, so scrolling blends between them number by number:
   in the hero it lies flat (z = 0) on Guljan's wheel round the greeting; in the ring it sits on the cylinder, its pose folded
   together with the camera's (translate, tilt, turn). Nothing is measured while it moves. */
const hLayout = () => { if (!FX) return; buildRing(); const had = body.classList.contains('morph'); body.classList.add('morph');
  ring.style.transform = ''; const W = innerWidth, H = innerHeight, ph = W < 760;
  const sb = $('#stage').getBoundingClientRect(), rb = ring.getBoundingClientRect();
  let top = 0; for (let el = hero; el; el = el.offsetParent) top += el.offsetTop;
  const acw = ph ? Math.min(W * .56, 250) : Math.min(Math.max(W * .33, 300), 580);   /* five big cards on the hero arc */
  const AR0 = ph ? Math.max(W * 1.2, 420) : Math.max(W * .95, H * 1.25);              /* a flatter arc, so the outer cards reach the bottom corners */
  HL0 = { top, span: heroSp.offsetHeight, ox: rb.left + rb.width / 2, oy: rb.top + rb.height / 2 - sb.top,
    cx: W / 2, cy: H * (ph ? .92 : .99) - AR0, AR: AR0, astep: ph ? 21 : (W < 1100 ? 17 : 15), s0: acw / cw, fade: 3.1 };   /* fade 3.1: the centre card and two each side */
  const md = shelf.dataset.mode, c0x = rb.left + rb.width / 2, c0y = rb.top + rb.height / 2;
  HL0.tg = md === 'ring' ? null : list.map((_, i) => {
    const el = md === 'grid' ? $(`#track li[data-i="${i}"] .im`) : $(`#wlist .wl-r[data-i="${i}"]`);
    if (!el || el.closest('[hidden]')) return null; const r = el.getBoundingClientRect();
    if (md === 'grid') return { x: r.left + r.width / 2 - c0x, y: r.top + r.height / 2 - c0y, s: r.width / cw };
    const th = Math.min(r.height * .8, 60), tw = th * 1.6;            /* a list row: the card settles as a small thumbnail at the row's start */
    return { x: (AR ? r.right - tw / 2 : r.left + tw / 2) - c0x, y: r.top + r.height / 2 - c0y, s: tw / cw }; });
  HL0.md = md;
  if (!had) body.classList.remove('morph'); hLastP = -1; hFrame(); if (window.__kd) window.__kd(); };
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t;
/* ---------- the focus pull: at the top of the page the greeting is sharp and the work behind it is soft, dim and nearly grey, like the far
   end of a room; the first part of the scroll turns the lens to the work. Pointing at a card (or reaching it by key) looks ahead. ---------- */
let foc = -1, focTo = 0, focPk = 0, focRaf = 0, focT = 0;
const focSet = () => { const k = 1 - foc; ring.style.filter = k < .004 ? '' : `blur(${(k * (innerWidth < 760 ? 9 : 15)).toFixed(2)}px) saturate(${(1 - k * .75).toFixed(3)}) opacity(${(1 - k * .55).toFixed(3)})`; };
const focGoal = () => { const x = Math.min(1, focTo / .62), s = x * x * (3 - 2 * x); return Math.max(s, focPk && !body.matches('.playing, .mazing, .stacking') ? .8 : 0); };
const focTick = (now) => { const dt = Math.min(50, now - focT); focT = now; const g = focGoal(), d = g - foc; foc = Math.abs(d) < .003 ? g : foc + d * (1 - Math.exp(-dt / 85)); focSet(); focRaf = foc === g ? 0 : requestAnimationFrame(focTick); };
const focKick = () => { if (foc < 0) { foc = focGoal(); focSet(); return; } if (!focRaf && foc !== focGoal()) { focT = performance.now(); focRaf = requestAnimationFrame(focTick); } };
if (FX) { ring.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && e.target.closest('a')) { focPk = 1; focKick(); } });
  ring.addEventListener('pointerout', (e) => { if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('.ring-cam a')) { focPk = 0; focKick(); } });
  ring.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { focPk = 1; focKick(); } }); ring.addEventListener('focusout', () => { focPk = 0; focKick(); }); }
/* the lens has two rests, the greeting and the work: let go in between and the page carries on to one of them, at your pace first and
   its own at the end. Scrolling the other way, a press or a key takes over at once. */
let gl = 0, glEnd = 0, glDir = 0, hIdle = 0, hUser = 0, hY = scrollY, hDir = 1, hDown = false;
const glStop = () => { if (!gl) return; cancelAnimationFrame(gl); clearTimeout(glEnd); gl = 0; removeEventListener('wheel', glWheel); };
const glWheel = (e) => { if (Math.sign(e.deltaY) === -glDir && Math.abs(e.deltaY) > 3) glStop(); else if (e.cancelable && !e.ctrlKey) e.preventDefault(); };   /* what is left of the same push is absorbed */
const glide = (y, ms) => { glStop(); const y0 = scrollY, d = y - y0; if (Math.abs(d) < 2) return; glDir = Math.sign(d); const t0 = performance.now(); addEventListener('wheel', glWheel, { passive: false });
  if (window.KS) KS.play('focus', glDir);
  const f = (now) => { const x = Math.min(1, Math.max(0, (now - t0) / ms)); scrollTo({ top: y0 + d * (x < .35 ? 3.647 * x * x : 1 - Math.pow(1 - x, 3) * 2.0146), behavior: 'instant' }); if (x < 1) gl = requestAnimationFrame(f); else glEnd = setTimeout(glStop, 160); }; gl = requestAnimationFrame(f); };
const hSettle = () => { if (gl || hDown || !HL0 || body.dataset.v !== 'work' || performance.now() - hUser > 2500 || document.documentElement.classList.contains('vts') || body.matches('.playing, .mazing, .stacking, .qs-open') || getComputedStyle(body).overflowY === 'hidden') return;
  const p = (scrollY - HL0.top) / HL0.span; if (p <= .004 || p >= .996) return;
  const to = hDir > 0 ? (p > .06 ? 1 : 0) : (p < .8 ? 0 : 1); glide(HL0.top + (to ? HL0.span : 0), 480 + 720 * Math.sqrt(Math.abs(to - p))); };
if (FX) { const mark = () => { hUser = performance.now(); };
  addEventListener('wheel', (e) => { mark(); if (e.deltaY) hDir = Math.sign(e.deltaY); }, { passive: true }); addEventListener('keydown', (e) => { if (/^(Arrow|Page|Home|End| )/.test(e.key)) { mark(); glStop(); } });
  addEventListener('touchstart', () => { hDown = true; mark(); glStop(); }, { passive: true });
  for (const n of ['touchend', 'touchcancel']) addEventListener(n, (e) => { hDown = e.touches.length > 0; mark(); clearTimeout(hIdle); hIdle = setTimeout(hSettle, 170); }, { passive: true });
  addEventListener('pointerdown', glStop, { passive: true });
  addEventListener('scroll', () => { const y = scrollY; if (gl) { hY = y; return; } if (y !== hY) hDir = y > hY ? 1 : -1; hY = y; if (performance.now() - hUser < 2500) mark(); clearTimeout(hIdle); hIdle = setTimeout(hSettle, 170); }, { passive: true }); }
const hFrame = () => { hRaf = 0; if (!FX || !HL0 || body.dataset.v !== 'work') return;
  const p = Math.min(1, Math.max(0, (scrollY - HL0.top) / HL0.span));
  if (p === hLastP) return; hLastP = p; const e = ease(p); hE = e;
  const was = body.classList.contains('morph'), now = p < 1;
  if (was !== now) { body.classList.toggle('morph', now); ringOn(shelf.dataset.mode === 'ring' || now);
    if (!now) { tgt = rot; sizeRing(); } }                                   /* hand the cards back to the ring, exactly where they are */
  body.classList.toggle('inhero', p < .98);
  { const k = Math.min(1, p * 2.2); heroTx.style.opacity = 1 - k * k; heroTx.style.transform = k ? `translateY(${-p * 40}px) scale(${1 + k * .1})` : ''; heroTx.style.filter = k ? `blur(${(k * 16).toFixed(1)}px)` : ''; }   /* the greeting goes out of focus as the work comes in */
  focTo = p; focKick();
  heroTx.style.visibility = p > .5 ? 'hidden' : '';
  headEl.style.opacity = Math.min(1, Math.max(0, (p - .55) / .4));
  const xs = HL0.md === 'grid' ? [.9, .1] : HL0.md === 'list' ? [.7, .26] : [.8, .2];
  shelf.style.setProperty('--x', Math.min(1, Math.max(0, (p - xs[0]) / xs[1])));
  shelf.style.setProperty('--xc', Math.min(1, Math.max(0, (p - .55) / .4)));
  if (!now) return;
  cam.style.transform = 'none';
  const g = HL0, T5 = 5 * RAD, cards = cam.children;
  for (let i = 0; i < cards.length; i++) { const c = cards[i];
    const th = ((rot - DIR * i * STEP) % 360 + 540) % 360 - 180, tr = th * RAD, at = Math.abs(th);
    /* ring pose */
    const X1 = -R * Math.sin(tr), Y1 = R * Math.sin(T5) * (1 - Math.cos(tr)), Z1 = R * (1 - Math.cos(tr) * Math.cos(T5));
    const o1 = at < 66 ? 1 : Math.max(0, 1 - (at - 66) / 20);
    /* wheel pose: the ring's order laid round Guljan's circle, the card tilted along it */
    const ad = 90 + th * (g.astep / STEP), ar = ad * RAD;
    const X0 = g.cx + g.AR * Math.cos(ar) - g.ox, Y0 = g.cy + g.AR * Math.sin(ar) - g.oy, rz = (ad - 90) * .62;
    const o0 = at / STEP < g.fade - .55 ? 1 : 0;   /* in the hero the cards overlap, so each is either fully there or gone, never see-through */
    const Zh = (at / STEP) * 48, zs = 2400 / (2400 + Zh);   /* overlapping cards each get their own depth (outer ones in front, as in the ring), so they never cut through each other */
    let o = mix(o0, o1, e);
    if (g.tg) {   /* grid or list: the hero cards are dealt straight onto their cells, a little staggered, all landing as the scroll ends */
      const t = g.tg[+c.dataset.i], d = Math.min(.24, i * .014), ei = ease(Math.min(1, Math.max(0, (p - d) / (1 - d))));
      const BX = t ? t.x : X0, BY = t ? t.y : Y0 + 260, BS = t ? t.s : g.s0 * .6;
      o = t ? mix(o0, 1, Math.min(1, ei * 1.6)) : o0 * (1 - ei);
      c.style.transform = `translate3d(${mix(X0, BX, ei)}px, ${mix(Y0, BY, ei)}px, ${Zh * (1 - ei)}px) rotateZ(${rz * (1 - ei)}deg) scale(${mix(g.s0 * zs, BS, ei)}) translateZ(var(--lz, 0px)) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))`; }
    else c.style.transform = `translate3d(${mix(X0, X1, e)}px, ${mix(Y0, Y1, e)}px, ${mix(Zh, Z1, e)}px) rotateX(${-5 * e}deg) rotateY(${th * e}deg) rotateZ(${rz * (1 - e)}deg) scale(${mix(g.s0 * zs, 1, e)}) translateZ(var(--lz, 0px)) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))`;
    c.style.opacity = o; c.style.visibility = o > .01 ? 'visible' : 'hidden'; c.tabIndex = o > .5 ? 0 : -1; }
};
const hKick = () => { if (!hRaf) hRaf = requestAnimationFrame(hFrame); };
addEventListener('scroll', hKick, { passive: true });
addEventListener('resize', () => requestAnimationFrame(hLayout));
$('#goWork').addEventListener('click', (ev) => { ev.preventDefault(); const y = FX && HL0 ? HL0.top + HL0.span : $('.head').getBoundingClientRect().top + scrollY - 90; if (FX && HL0) glide(y, 1100); else scrollTo({ top: y, behavior: 'auto' }); });
window.__kw = () => requestAnimationFrame(hLayout);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(hLayout));

/* ---------- highlights: a stack of three, opening a viewer of twelve ---------- */
const HL = [['imet', 'imet-1'], ['bahrain', 'bahrain-pavilion-1'], ['bauhausifier', 'bauhausifier-2'], ['imet', 'imet-3'], ['holodeck', 'holodeck-dessau-1'], ['eons', 'eons-2'], ['bahrain', 'bahrain-pavilion-6'], ['biomorphic', 'biomorphic-shell-5'], ['imet', 'imet-7'], ['pottery', 'parametric-pottery-5'], ['fineline', 'fine-line-1'], ['desscover', 'desscover-6']].filter(([s]) => P(s));
$('#stk').innerHTML = HL.slice(0, 3).map(([, f]) => `<img src="img/${f}-800.webp" alt="">`).join('');
const lb = $('#lb'); let li = 0, back = null;
const show = (i) => { li = (i + HL.length) % HL.length; const [s, f] = HL[li], p = P(s);
  const im = $('#lbImg'); im.style.animation = 'none'; im.offsetWidth; im.style.animation = ''; im.src = `img/${f}.webp`;
  $('#lbT').textContent = X(p).title; $('#lbT').href = href(p); $('#lbN').textContent = `${li + 1} / ${HL.length}`; };
const open = () => { back = document.activeElement; lb.hidden = false; show(0); body.style.overflow = 'hidden'; $('#lbX').focus(); };
const close = () => { lb.hidden = true; body.style.overflow = ''; back && back.focus(); };
$('#reel').addEventListener('click', open); $('#lbX').addEventListener('click', close);
$('#lbP').addEventListener('click', () => show(li - 1)); $('#lbN2').addEventListener('click', () => show(li + 1));
lb.addEventListener('click', (e) => { if (e.target === lb) close(); });

/* ---------- about: the letter and the lists ---------- */
const md = (s) => esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)(?:\{(\w+)\})?/g, (m, t, u, k) => `<a${k ? ` class="hv" data-hv="${k}"` : ''} href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`)
    .replace(/\[([^\]]+)\]\{(\w+)\}/g, '<button type="button" class="hv" data-hv="$2">$1</button>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
$('#letter').innerHTML = T('kAbout').map((p) => `<p>${md(p)}</p>`).join('');
const row = (co, rl, when) => `<li><b>${esc(co)}</b><span>${esc(rl)}</span><em>${esc(when)}</em></li>`;
$('#bgl').innerHTML = row(T('gNowRole'), 'Compredict GmbH', T('kSince')) + T('xp').map(([w, r, c]) => row(r, c, w)).join('');   /* the role in bold, the company beside it */
$('#edu').innerHTML = T('gEduList').map(([w, r, c]) => row(c, r, w)).join('');
$('#mail').href = 'mailto:' + EMAIL; $('#mail').textContent = EMAIL;
/* the ID card (after the profile card on noviraj.com): portrait, name, role and place, two counts taken from the data, LinkedIn */
/* the back of the card: the words in the letter that carry a mark turn it over, to a picture of that part */
const HV = { compredict: 'sensors', code: 'play', bahrain: 'sakhir', zaha: 'murrine', bauhaus: 'bauhausifier', imet: 'imet' };
const HVP = { imet: '14% 40%', code: 'contain', bahrain: '62% 50%', zaha: '50% 50%', bauhaus: '50% 40%', compredict: '50% 50%' };
const HVJ = Object.fromEntries(Object.entries(HV).map(([k, s]) => [k, ALL_PROJECTS.find((p) => p.slug === s)]).filter(([, p]) => p));
const bkHtml = `<a class="gc-bk" href="#" tabindex="-1" aria-hidden="true"><i class="gc-slot" aria-hidden="true"></i><span class="gb-pic">${Object.entries(HVJ).map(([k, p]) => `<span class="gb" data-k="${k}"${HVP[k] === 'contain' ? ' style="background:#0f1014"' : ''}><img src="${small(p.img)}" alt="" decoding="async" style="${HVP[k] === 'contain' ? 'object-fit:contain;object-position:50% 38%' : 'object-position:' + (HVP[k] || '50% 50%')}"></span>`).join('')}</span><b class="gb-t"></b></a>`;
{ const nC = new Set(T('xp').map((x) => String(x[3] || '').split(/[,،]\s*/).pop())).size;
  $('#idc').innerHTML = `<div class="gc"><div class="gc-fl"><i class="gc-strap" aria-hidden="true"></i><div class="gc-in"><i class="gc-slot" aria-hidden="true"></i>
    <div class="gc-ph"><img src="assets/portrait-520.webp" srcset="assets/portrait-520.webp 520w, assets/portrait.webp 800w" sizes="300px" alt="" width="520" height="701" decoding="async"></div>
    <div class="gc-who"><h3>${esc(T('name'))}</h3><p class="gc-r">${esc(T('gNowRole'))} · COMPREDICT</p><p class="gc-l"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14s4.5-4.2 4.5-7.6a4.5 4.5 0 0 0-9 0C3.5 9.8 8 14 8 14z"/><circle cx="8" cy="6.4" r="1.6"/></svg>${esc(T('kIdLoc'))}</p></div>
    <div class="gc-f">${[['5+', 'kSt1'], ['5', 'kSt2'], ['3', 'kSt3'], ['2', 'kSt4']].map(([n, k]) => `<div><b dir="ltr">${n}</b><span>${esc(T(k))}</span></div>`).join('')}</div>
    <a class="gc-li" href="https://linkedin.com/in/eslamshamy" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5c0-1.2-.02-2.73-1.66-2.73-1.67 0-1.92 1.3-1.92 2.65V21h-4z"/></svg>LinkedIn</a>
  </div>${bkHtml}<i class="gc-clip" aria-hidden="true"></i></div></div>`;
  /* it tilts toward the pointer and a soft light follows it across the face */
  const gc = $('#idc .gc');
  if (!CALM && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let tr = 0; const set = (x, y, on) => { gc.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); gc.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      gc.style.setProperty('--tx', on ? ((.5 - y) * 7).toFixed(2) + 'deg' : '0deg'); gc.style.setProperty('--ty', on ? ((x - .5) * 8).toFixed(2) + 'deg' : '0deg'); };
    gc.addEventListener('pointermove', (e) => { const r = gc.getBoundingClientRect(); cancelAnimationFrame(tr); tr = requestAnimationFrame(() => set((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, true)); });
    gc.addEventListener('pointerleave', () => { cancelAnimationFrame(tr); set(.5, .2, false); }); }
  /* hover or focus a marked word and the card turns to its picture; leave and it turns back (a pause lets the pointer cross plain text to the next word without the card turning back and forth) */
  const bk = $('.gc-bk', gc), wide = matchMedia('(min-width: 1000px)'); let off = 0, cur = '';
  const turn = (k) => { const p = HVJ[k]; if (!p || !wide.matches) return; clearTimeout(off);
    if (k !== cur) { cur = k; $$('.gb', bk).forEach((g) => g.classList.toggle('on', g.dataset.k === k)); bk.href = href(p); $('.gb-t', bk).textContent = X(p).title; }
    gc.classList.add('flip'); bk.removeAttribute('aria-hidden'); bk.removeAttribute('tabindex'); };
  const back0 = () => { clearTimeout(off); off = setTimeout(() => { gc.classList.remove('flip'); cur = ''; bk.setAttribute('aria-hidden', 'true'); bk.tabIndex = -1; }, 380); };
  const hv = (e) => e.target.closest && e.target.closest('.hv');
  const L = $('#letter');
  L.addEventListener('mouseover', (e) => { const w = hv(e); if (w) turn(w.dataset.hv); });
  L.addEventListener('mouseout', (e) => { const w = hv(e); if (w && !w.contains(e.relatedTarget)) back0(); });
  L.addEventListener('focusin', (e) => { const w = hv(e); if (w) turn(w.dataset.hv); });
  L.addEventListener('focusout', (e) => { if (hv(e)) back0(); });
  L.addEventListener('click', (e) => { const w = hv(e); if (!w || w.tagName !== 'BUTTON' || !matchMedia('(hover: none)').matches) return; (gc.classList.contains('flip') && cur === w.dataset.hv) ? back0() : turn(w.dataset.hv); });
  gc.addEventListener('mouseenter', () => { if (gc.classList.contains('flip')) clearTimeout(off); }); gc.addEventListener('mouseleave', () => { if (gc.classList.contains('flip')) back0(); }); }

/* ---------- craft: every picture, filled the first time the view opens ---------- */
const WALL = ["pdf-can-company-1", "parametric-pottery-1", "pdf-murrine-3", "pdf-can-company-2", "biomorphic-shell-4", "eons-5", "fine-line-6", "bahrain-pavilion-10", "bahrain-pavilion-1", "pdf-murrine-4", "imet-5", "cover-ramada-palace", "desscover-5", "fine-line-3", "pdf-murrine-1", "fine-line-4", "eons-3", "pdf-bahrain-pavilion-pdf-4", "cover-sakhir-oasis", "bauhausifier-3", "bahrain-pavilion-8", "pdf-sakhir-oasis-2", "bauhausifier-5", "imet-4", "biomorphic-shell-1", "bahrain-pavilion-11", "imet-2", "cover-3d", "biomorphic-shell-5", "imet-8", "cover-al-rajhi-sunna", "parametric-pottery-6", "holodeck-dessau-6", "fine-line-2", "eons-6", "cover-mosque-of-unity", "biomorphic-shell-3", "pdf-ramada-palace-1", "imet-3", "cover-new-hope", "bauhausifier-2", "desscover-6", "bahrain-pavilion-12", "pdf-new-hope-2", "pdf-mosque-of-unity-1", "holodeck-dessau-5", "pdf-hidd-eskan-1", "biomorphic-shell-6", "pdf-new-hope-1", "eons-1", "imet-1", "imet-6", "parametric-pottery-2", "pdf-bahrain-pavilion-pdf-3", "eons-4", "holodeck-dessau-1", "desscover-2", "pdf-sakhir-oasis-1", "desscover-3", "parametric-pottery-4", "desscover-1", "pdf-new-hope-3", "cover-can-company", "desscover-4", "bauhausifier-6", "bahrain-pavilion-3", "pdf-bahrain-pavilion-pdf-2", "pdf-new-hope-4", "pdf-ramada-palace-2", "pdf-al-rajhi-sunna-2", "cover-logos", "bauhausifier-4", "pdf-al-rajhi-sunna-1", "pdf-murrine-2", "holodeck-dessau-3", "parametric-pottery-5", "pdf-hidd-eskan-2", "cover-murrine", "bahrain-pavilion-6", "holodeck-dessau-2", "holodeck-dessau-4", "bahrain-pavilion-9", "bahrain-pavilion-2", "cover-hidd-eskan", "imet-7", "bahrain-pavilion-5", "pdf-bahrain-pavilion-pdf-1", "fine-line-1", "bauhausifier-1", "parametric-pottery-3", "bahrain-pavilion-7", "bahrain-pavilion-4", "pdf-mosque-of-unity-2", "fine-line-5", "biomorphic-shell-2", "eons-2"];
const owner = (f) => { const base = f.replace(/^(pdf|cover)-/, '').replace(/(-pdf)?-\d+$/, '');
  return ALL_PROJECTS.find((p) => p.img && p.img.replace(/^img\/(cover-)?/, '').replace(/(-\d+)?\.(webp|svg)$/, '') === base); };

/* ---------- the sidebar ---------- */
const G = T('kG');
const grp = (h, items) => `<h4>${esc(h)}</h4>${items.join('')}`;
const lnk = (t, u, n = '', ext = false) => `<a href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''}><span>${esc(t)}</span><small>${esc(n)}</small></a>`;
const counts = (c) => ALL_PROJECTS.filter((p) => (p.cats || []).includes(c)).length;
$('#sbIn').innerHTML =
  grp(G[0][0], ORDER.map(P).filter(Boolean).map((p) => lnk(X(p).title, href(p), year(p))).concat(lnk(T('kAll'), 'work.html', '30'))) +
  grp(G[1][0], ['uiux', 'architecture', 'multimedia', 'installations', 'research', 'coding'].filter((c) => list.some((p) => (p.cats || []).includes(c))).map((c) => `<button type="button" data-cat="${c}"><span>${esc(catName(c))}</span><small>${list.filter((p) => (p.cats || []).includes(c)).length}</small></button>`)) +
  grp(G[2][0], [`<button type="button" data-open="recruiter"><span>${esc(T('kRV'))}</span><small>↗</small></button>`, lnk('LinkedIn', 'https://linkedin.com/in/eslamshamy', '↗', true), lnk(T('kThesis'), 'https://doi.org/10.25673/124351', '↗', true), lnk(T('kCV'), 'assets/Eslam-ElShamy-CV.pdf', 'PDF'), lnk(T('kMail'), 'mailto:' + EMAIL, '@')]) +
  grp(G[3][0], [`<button type="button" data-open="play"><span>${esc(T('kPlay'))}</span><small>P</small></button>`, `<button type="button" id="sbPg"><span>${esc(T('pg'))}</span><small>↘</small></button>`, lnk(T('gVoid'), 'void.html', '○')]) +
  `<div class="sb-ph">${grp(T('kPref'), [`<button type="button" id="sbPref"><span>${esc(AR ? 'المظهر واللغة' : 'Look and language')}</span></button>`, `<button type="button" id="sbSnd"><span>${esc(AR ? 'الصوت' : 'Sound')}</span><small></small></button>`])}</div>`;   /* on a phone the header has no room for these two */
$('#sbPref').addEventListener('click', () => { setSb(false); setTimeout(() => prefOpen(true), 380); });
$('#sbSnd').addEventListener('click', () => { const b = $('.snd-b'); if (b) b.click(); });
document.addEventListener('kpref', (e) => { const s = $('#sbSnd small'); if (s) s.textContent = e.detail.sound === 'on' ? T('kOn') : T('kOff'); });
$('#sbPg').addEventListener('click', () => { setSb(false); $('#pgTab').click(); });
const sb = $('#sb'), sbBtn = $('#sbBtn');
const setSb = (o) => { body.classList.toggle('sb-open', o); sbBtn.setAttribute('aria-expanded', o); if (o) sb.removeAttribute('inert'); else sb.setAttribute('inert', ''); try { localStorage.setItem('k-sb', o ? '1' : '0'); } catch (e) {} };
sbBtn.addEventListener('click', () => setSb(!body.classList.contains('sb-open')));
try { if (localStorage.getItem('k-sb') === '1' && innerWidth > 1100) setSb(true); } catch (e) {}

/* ---------- views ---------- */
const views = ['work', 'about', 'blog'];
const LINE = ['about', 'work', 'blog'];   /* the order they lie in, for the slide between them */
const go = (v, push, still) => { v = String(v || '').split('/')[0]; if (!views.includes(v)) v = 'work'; const was = body.dataset.v;
  if (was && was !== v) { /* About is not slid to: my photo grows out of the header into its card instead (below) */ const d = Math.sign(LINE.indexOf(v) - LINE.indexOf(was)); if (window.KS) KS.play('nav', d); if (!still && v !== 'about') { KM.slide(() => show1(v, push), d); return; } } show1(v, push); };
const show1 = (v, push) => { body.dataset.v = v;
  $$('.view').forEach((s) => { s.hidden = s.dataset.view !== v; });
  $$('#tabs a').forEach((a) => a.setAttribute('aria-selected', a.dataset.tab === v ? 'true' : 'false'));
  { const av = $('.top .av'); if (av) { if (v === 'about') av.setAttribute('aria-current', 'page'); else av.removeAttribute('aria-current'); } }
  ringOn(v === 'work' && (shelf.dataset.mode === 'ring' || FX));
  if (v === 'work') requestAnimationFrame(hLayout); else body.classList.remove('inhero', 'morph');
  if (push) { history.pushState(null, '', '#' + v); scrollTo(0, 0); }
  arrows(); };
document.addEventListener('click', (e) => { const a = e.target.closest('a[data-tab]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); go(a.dataset.tab, true); });
addEventListener('popstate', (e) => go(location.hash.slice(1), false, e.hasUAVisualTransition));
go(location.hash.slice(1) || 'work');

/* ---------- theme, language, scroll, keys ---------- */
/* theme now lives in the preferences panel below */
const switchLang = () => { const p = location.pathname, h = location.hash;
  const to = AR ? p.replace(/\/ar\//, '/') : p.replace(/\/([^/]*)$/, '/ar/$1');
  try { localStorage.setItem('lang', AR ? 'en' : 'ar'); } catch (e) {}
  if (window.LSW) LSW.nav(!AR, to + h); else location.href = to + h; };
const top = $('.top'), tt = $('#totop');
/* a hint under each header button */
{ const tip = document.createElement('div'); tip.className = 'top-tip'; tip.setAttribute('aria-hidden', 'true'); document.body.append(tip);
  let cur = null, tm = 0;
  const label = (el) => el.matches('.av') ? T('kAboutMe') : el.matches('.archv a') ? T('kArchiveTip') : (el.getAttribute('aria-label') || (el.querySelector('span') || el).textContent || '').trim();
  const hide = () => { clearTimeout(tm); cur = null; tip.classList.remove('on'); };
  const show = (el) => { const t = label(el); if (!t || el.getAttribute('aria-expanded') === 'true') return; cur = el; tip.textContent = t;
    const r = el.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = (r.bottom + 8 + 34 > innerHeight ? r.top - 8 - tip.offsetHeight : r.bottom + 8) + 'px'; tip.classList.add('on'); };
  const SEL = '.av, .tabs a, .tr .sq, #sbBtn, .qs-b, .archv a';   /* no hint on Download CV: it says what it does */
  document.addEventListener('pointerover', (e) => { if (e.pointerType === 'touch') return; const el = e.target.closest(SEL); if (!el || el === cur) return; hide(); tm = setTimeout(() => show(el), 280); });
  document.addEventListener('pointerout', (e) => { const el = e.target.closest(SEL); if (el && !el.contains(e.relatedTarget)) hide(); });
  document.addEventListener('focusin', (e) => { const el = e.target.closest(SEL); if (el && e.target.matches(':focus-visible')) show(el); });
  document.addEventListener('focusout', hide); document.addEventListener('click', hide); addEventListener('scroll', hide, { passive: true }); addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); }); }
addEventListener('scroll', () => { top.classList.toggle('sc', scrollY > 10); tt.classList.toggle('on', scrollY > innerHeight); }, { passive: true });
dispatchEvent(new Event('scroll'));   /* a page reloaded part-way down starts with the right blur */
tt.addEventListener('click', () => scrollTo({ top: 0, behavior: CALM ? 'auto' : 'smooth' }));
addEventListener('keydown', (e) => {
  if (!lb.hidden) { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(li + (AR ? -1 : 1)); if (e.key === 'ArrowLeft') show(li + (AR ? 1 : -1)); return; }
  if (/input|textarea/i.test(document.activeElement.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '[') setSb(!body.classList.contains('sb-open'));
  if (e.key === 'Escape' && body.classList.contains('sb-open')) setSb(false);
  if (body.dataset.v === 'work' && shelf.dataset.mode === 'ring' && /Arrow(Left|Right)/.test(e.key) && !e.target.closest('.seg')) { e.preventDefault(); ((e.key === 'ArrowRight') !== AR ? $('#next') : $('#prev')).click(); }
});

/* ================= extras, after tcosta.com and nabilbakour.com ================= */

/* ---------- interface preferences (Nabil): theme, corner style, tint, sound; kept in localStorage ---------- */
const PREF = { theme: (() => { try { const t = localStorage.getItem('k-mode'); return t === 'light' || t === 'dark' ? t : 'system'; } catch (e) { return 'system'; } })(), style: root.dataset.style || 'rounded', tint: root.style.getPropertyValue('--tint').trim() || '', sound: 'off' };
try { PREF.sound = localStorage.getItem('k-sound') === 'on' ? 'on' : 'off'; } catch (e) {}
const MQ = matchMedia('(prefers-color-scheme: light)'), isLight = () => (PREF.theme === 'system' ? MQ.matches : PREF.theme === 'light');
const pref = $('#pref'), prefBtn = $('#prefBtn');
const applyPref = () => {
  if (isLight()) root.dataset.theme = 'light'; else delete root.dataset.theme;
  $('meta[name=theme-color]').content = isLight() ? '#ffffff' : '#000';
  if (PREF.style === 'rounded') delete root.dataset.style; else root.dataset.style = PREF.style;
  if (PREF.tint) { root.style.setProperty('--tint', PREF.tint); root.dataset.tint = ''; } else { root.style.removeProperty('--tint'); delete root.dataset.tint; }
  $$('[data-k]', pref).forEach((g) => $$('[data-v]', g).forEach((b) => b.setAttribute('aria-pressed', String((g.dataset.k === 'theme' ? (isLight() ? 'light' : 'dark') : PREF[g.dataset.k]) === b.dataset.v))));
  if (PREF.tint && !$$('[data-k=tint] [data-v]', pref).some((b) => b.dataset.v === PREF.tint)) $('#tintPick').parentElement.setAttribute('aria-pressed', 'true'); else $('#tintPick').parentElement.removeAttribute('aria-pressed');
  try { localStorage.setItem('k-mode', PREF.theme); localStorage.setItem('k-style', PREF.style); localStorage.setItem('k-tint', PREF.tint); localStorage.setItem('k-sound', PREF.sound); } catch (e) {}
  document.dispatchEvent(new CustomEvent('kpref', { detail: PREF })); };
MQ.addEventListener('change', () => { if (PREF.theme === 'system') applyPref(); });   /* following the system: the page changes when the system does */
pref.addEventListener('click', (e) => { const b = e.target.closest('[data-k] [data-v]'); if (!b) return; const k = b.closest('[data-k]').dataset.k;
  PREF[k] = b.dataset.v; applyPref(); });
$('#tintPick').addEventListener('input', (e) => { PREF.tint = e.target.value; applyPref(); });
/* language, in the panel too: the same switch as the language button in the bar */
$$('[data-lang]', pref).forEach((b) => { b.setAttribute('aria-pressed', String((b.dataset.lang === 'ar') === AR));
  b.addEventListener('click', () => { if ((b.dataset.lang === 'ar') !== AR) switchLang(); }); });
const prefOpen = (o) => { pref.hidden = !o; prefBtn.setAttribute('aria-expanded', String(o)); if (o) { const f = $('[aria-pressed=true]', pref); (f || $('button', pref)).focus(); } };
prefBtn.addEventListener('click', (e) => { e.stopPropagation(); prefOpen(pref.hidden); });
document.addEventListener('click', (e) => { if (!pref.hidden && !pref.contains(e.target) && e.target !== prefBtn) prefOpen(false); });
applyPref();

/* ---------- sound (Nabil): tiny synthesised ticks, only when switched on ---------- */
/* the voice itself, the ticks and the switch in the header are sound.js, shared with the other pages; this is the games' plain beep */
function snd(...a) { if (window.KS) KS.tone(...a); }
window.__ktick = () => window.KS && KS.play('tap');

/* ---------- Play with the site (after tcosta's Impermanence): knock the top of the page down with a ball and paddle ---------- */
const h1 = $('#h-work'), play = $('#play');
/* each letter (each word in Arabic, so the script keeps its joins) becomes a brick */
$$('span, em', h1).forEach((el) => { const parts = AR ? el.textContent.split(/(\s+)/) : [...el.textContent];
  el.innerHTML = parts.map((c) => (/^\s+$/.test(c) ? c : `<i class="ch">${esc(c)}</i>`)).join(''); });
/* The story: each game has three levels. Clearing one brings the dots back as a new line of the story (taken from the About page), a short
   paragraph under it, and, in the brick game, those words are the next level's bricks. reset() puts my name and the greeting back. */
const KStory = (() => {
  let h1o = null, subo = null, lv = 0, pend = 0;
  const sub = () => $('.hero-tx > p:not(.pmsg)');
  const letters = (el) => { const parts = AR ? el.textContent.split(/(\s+)/) : [...el.textContent]; el.innerHTML = parts.map((c) => (/^\s+$/.test(c) ? c : `<i class="ch">${esc(c)}</i>`)).join(''); };
  const redo = () => requestAnimationFrame(() => { if (window.__kd) window.__kd(); });
  const putSub = () => { if (!pend) return; clearTimeout(pend); pend = 0; const p = sub(); if (p && subo != null) p.innerHTML = subo; subo = null; };
  const stash = () => { putSub(); if (h1o != null) return; h1o = h1.innerHTML; const p = sub(); subo = p ? p.innerHTML : null; };
  const set = (n) => { stash(); const c = T('kStory')[n - 1]; if (!c) return; lv = n;
    h1.innerHTML = `<span>${esc(c.h[0])}</span> <em>${esc(c.h[1])}</em>`; $$('span, em', h1).forEach(letters); h1.classList.add('story');
    const p = sub(); if (p) p.textContent = c.p; body.classList.add('storying'); redo(); };
  const reset = (later = 0) => { if (h1o == null) return; const h = h1o; h1o = null; lv = 0; body.classList.remove('storying');
    h1.innerHTML = h; h1.classList.remove('story'); redo();
    if (!later) { const p = sub(); if (p && subo != null) p.innerHTML = subo; subo = null; } else pend = setTimeout(putSub, later); };
  return { set, reset, stash, level: () => lv }; })();
window.KStory = KStory;
/* Play with the site: every piece of the top of the page is a brick, the header's buttons and links, my name (its dots
   burst), the line under it and View work. Some bricks drop a power-up: catch it with the paddle. */
const G2 = { on: false, raf: 0, bricks: [], balls: [], pad: null, cv: null, ctx: null, left: 0, msgT: 0, caps: [], pw: {}, keys: { l: 0, r: 0 }, t: 0, sub: null };
/* power-ups: an icon (drawn in a 20-unit box: s strokes, f fills), colour, seconds */
const PW = {
  wide: { s: 'M3 10h14M6 6.5 2.5 10 6 13.5M14 6.5l3.5 3.5-3.5 3.5', c: '#2fb9a8', d: 12 },                                   /* arrows apart: a wider paddle */
  multi: { f: 'M10 3.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM5 11.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM15 11.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2z', c: '#e9b949', d: 0 },   /* three balls */
  slow: { s: 'M10 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM10 6.2V10l2.8 1.8', c: '#6f9bff', d: 10 },                              /* a clock: slower */
  fire: { f: 'M10.2 2.5c.6 3.1 4.8 4.8 4.8 9.2a5 5 0 0 1-10 0c0-2.6 1.5-4 2.6-5.4.3 1.7 1.1 2.6 2.2 2.9-.5-2.6-.2-4.7.4-6.7z', c: '#ef6b6b', d: 8 },   /* a flame: through everything */
  glue: { f: 'M10 2.8c2.7 3.5 4.8 6.3 4.8 9a4.8 4.8 0 0 1-9.6 0c0-2.7 2.1-5.5 4.8-9z', c: '#c58cff', d: 12 } };          /* a drop of glue: the ball sticks */
for (const k in PW) { if (PW[k].s) PW[k].sp = new Path2D(PW[k].s); if (PW[k].f) PW[k].fp = new Path2D(PW[k].f); }
const HEART = new Path2D('M10 17s-6.5-4-6.5-8.6A3.6 3.6 0 0 1 10 6.1a3.6 3.6 0 0 1 6.5 2.3C16.5 13 10 17 10 17z');
const LIVES = 3;
const pwSay = (k) => { $('#playMsg').textContent = T('kPw_' + k); clearTimeout(G2.msgTo); G2.msgTo = setTimeout(() => { if (G2.on && !G2.msgT) $('#playMsg').textContent = ''; }, 1800); };
const gBricks = (level = 1) => {
  const out = [], sub = $('.hero-tx > p:not(.pmsg)');
  if (sub) { KStory.stash(); const words = sub.textContent.split(/(\s+)/);   /* the line under my name, one brick a word */
    sub.innerHTML = words.map((w) => (/^\s+$/.test(w) || !w ? w : `<i class="gw">${esc(w)}</i>`)).join(''); }
  const add = (el, dot, i) => { const r = el.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0) return;
    out.push({ el, dot, i, x: r.left, y: dot ? r.top + r.height * .18 : r.top, w: r.width, h: dot ? r.height * .7 : r.height, down: false, vx: 0, vy: 0, a: 0, va: 0, dx: 0, dy: 0 }); };
  if (level === 1) $$('.top .tl > *, .top .tabs a, .top .tr > *').forEach((el) => add(el, false));   /* the header's own pieces are only bricks in level 1 */
  $$('.ch', h1).forEach((el, i) => add(el, !!DOTS, i));
  $$('.hero-tx .gw').forEach((el) => add(el, false));
  if (level === 1) add($('#goWork'), false);
  out.forEach((br) => { br.el.style.transform = ''; br.el.style.opacity = ''; });
  return out; };
const gStop = (rebuild = true) => { if (!G2.on) return; G2.on = false; G2.tok = (G2.tok || 0) + 1; G2.msgT = 0; cancelAnimationFrame(G2.raf); body.classList.remove('playing'); G2.cv.remove(); if (DOTS) DOTS.home();
  if (rebuild) G2.bricks.forEach((b) => { b.el.style.transition = 'transform .9s var(--e), opacity .6s'; b.el.style.transform = ''; b.el.style.opacity = ''; b.el.style.pointerEvents = '';
    setTimeout(() => { b.el.style.transition = ''; }, 950); });
  KStory.reset(1000);   /* my name and the greeting come back; the line under it once the word-bricks have flown home */
  G2.pw = {}; G2.caps = []; $('#playMsg').textContent = ''; play.setAttribute('aria-pressed', 'false'); };
/* out of lives: everything knocked down flies back into place, and the next click starts again with three lives */
const gHome = (list) => list.forEach((b) => { if (b.dot) return; b.down = false; b.el.style.transition = 'transform .9s var(--e), opacity .6s'; b.el.style.transform = ''; b.el.style.opacity = ''; b.el.style.pointerEvents = '';
  setTimeout(() => { b.el.style.transition = ''; }, 950); });
const gOut = () => { G2.out = true; G2.tok = (G2.tok || 0) + 1; G2.caps = []; $('#playMsg').textContent = T('kOut'); if (DOTS) DOTS.home();
  if (G2.level > 1) { KStory.reset(); G2.level = 1; gHome(G2.bricks); G2.bricks = gBricks(1); G2.left = G2.bricks.length; return; }   /* back to level 1, with my name */
  G2.bricks.forEach((b) => { if (!b.down) return; b.down = false; b.dx = b.dy = b.a = b.vx = b.vy = b.va = 0;
    if (b.dot) return; b.el.style.transition = 'transform .9s var(--e), opacity .6s'; b.el.style.transform = ''; b.el.style.opacity = ''; b.el.style.pointerEvents = '';
    setTimeout(() => { b.el.style.transition = ''; }, 950); });
  G2.left = G2.bricks.length; };
const gRetry = () => { G2.out = false; G2.lives = LIVES; G2.hurt = 0; $('#playMsg').textContent = ''; G2.balls.forEach((b) => { b.glued = false; launch(b); }); };
const newBall = (x, y, vx, vy, stuck) => ({ x, y, vx, vy, r: 7, stuck, trail: [] });
const gStart = () => { if (G2.on || CALM) return;
  if (scrollY > 4) { scrollTo(0, 0); setTimeout(gStart, 350); return; }
  G2.on = true; body.classList.add('playing'); play.setAttribute('aria-pressed', 'true'); $('#playMsg').textContent = T('kPlayHint');
  const W = innerWidth, H = innerHeight, cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1);
  cv.className = 'gcv'; cv.width = W * dpr; cv.height = H * dpr; document.body.append(cv); G2.cv = cv; G2.ctx = cv.getContext('2d'); G2.ctx.scale(dpr, dpr);
  G2.level = 1; G2.bricks = gBricks(1); G2.left = G2.bricks.length; G2.caps = []; G2.pw = {}; G2.t = 0; G2.lives = LIVES; G2.out = false; G2.hurt = 0;
  G2.pad = { x: W / 2, tx: W / 2, v: 0, w0: Math.min(140, W * .32), w: Math.min(140, W * .32), y: H - 70, tilt: 0, sq: 0 };
  G2.balls = [newBall(W / 2, H - 84, 0, 0, true)];
  setTimeout(() => { if (G2.on) G2.balls.forEach((b) => b.stuck && launch(b)); }, 700);
  let last = performance.now();
  const loop = (t) => { const k = Math.min(2.5, (t - last) / 16.67); last = t;
    /* a few small physics steps a frame, so a fast ball never skips through a thin brick or the paddle */
    const n = Math.max(1, Math.ceil(k * 2)); for (let i = 0; i < n && G2.on; i++) gStep(k / n);
    if (G2.on) { gPaint(); G2.raf = requestAnimationFrame(loop); } };
  G2.raf = requestAnimationFrame(loop); };
const speed = () => Math.min(9, innerHeight / 90) * (G2.pw.slow ? .62 : 1);
const launch = (b) => { b = b || G2.balls[0]; if (!b) return; b.stuck = false; const a = (-90 + (Math.random() * 50 - 25)) * Math.PI / 180, s = speed(); b.vx = Math.cos(a) * s; b.vy = Math.sin(a) * s; };
const gPower = (k) => { const p = PW[k]; snd(880, .09, .05, 'triangle'); setTimeout(() => snd(1320, .09, .04, 'triangle'), 90); pwSay(k);
  if (k === 'multi') { const src = G2.balls.find((b) => !b.stuck) || G2.balls[0]; if (!src) return;
    for (const d of [-28, 28]) { const s = Math.hypot(src.vx, src.vy) || speed(), a = Math.atan2(src.vy || -1, src.vx) + d * Math.PI / 180;
      G2.balls.push(newBall(src.x, src.y, Math.cos(a) * s, Math.sin(a) * s, false)); } return; }
  if (k === 'slow' && !G2.pw.slow) G2.balls.forEach((b) => { b.vx *= .62; b.vy *= .62; });
  G2.pw[k] = G2.t + p.d * 60; };
const gStep = (k) => { const p = G2.pad, W = innerWidth, H = innerHeight; G2.t += k;
  /* power-ups wear off */
  for (const key in G2.pw) if (G2.t > G2.pw[key]) { if (key === 'slow') G2.balls.forEach((b) => { b.vx /= .62; b.vy /= .62; });
    if (key === 'glue') G2.balls.forEach((b) => { if (b.stuck && b.glued) { b.glued = false; launch(b); } }); delete G2.pw[key]; }
  /* the paddle: follows its target with a soft spring (pointer or held arrows), leans into the motion, squashes on a hit */
  if (G2.keys.l || G2.keys.r) p.tx += (G2.keys.r - G2.keys.l) * 11 * k;
  const ww = p.w0 * (G2.pw.wide ? 1.6 : 1); p.w += (ww - p.w) * Math.min(1, .15 * k);
  p.tx = Math.min(W - p.w / 2, Math.max(p.w / 2, p.tx));
  const ox = p.x, f = 1 - Math.pow(1 - .28, k); p.x += (p.tx - p.x) * f; p.v = (p.x - ox) / Math.max(k, .001);
  p.tilt += (Math.max(-1, Math.min(1, p.v / 30)) * .12 - p.tilt) * Math.min(1, .25 * k); p.sq *= Math.pow(.85, k);
  /* power-up capsules fall and are caught by the paddle */
  for (const c of G2.caps) { c.y += 2.4 * k; c.a += .05 * k;
    if (!c.got && c.y > p.y - 8 && c.y < p.y + 12 && Math.abs(c.x - p.x) < p.w / 2 + 14) { c.got = true; gPower(c.k); } }
  G2.caps = G2.caps.filter((c) => !c.got && c.y < H + 30);
  for (const b of G2.balls) {
    if (b.stuck) { if (b.off == null) b.off = 0; b.x = p.x + b.off; b.y = p.y - 14; continue; }
    b.x += b.vx * k; b.y += b.vy * k; b.trail.push(b.x, b.y); if (b.trail.length > 16) b.trail.splice(0, 2);
    if (b.x < b.r || b.x > W - b.r) { b.vx *= -1; b.x = Math.min(W - b.r, Math.max(b.r, b.x)); snd(700, .03, .02); }
    if (b.y < b.r) { b.vy = Math.abs(b.vy); b.y = b.r; snd(700, .03, .02); }
    if (b.vy > 0 && b.y > p.y - b.r - 3 && b.y < p.y + 8 && Math.abs(b.x - p.x) < p.w / 2 + b.r) {   /* paddle: the further from centre, the steeper; its own motion adds spin */
      const off = Math.max(-1, Math.min(1, (b.x - p.x) / (p.w / 2) + p.v / 120)), s = Math.min(Math.hypot(b.vx, b.vy) * 1.012, speed() * 1.5), a = (-90 + off * 58) * Math.PI / 180;
      b.vx = Math.cos(a) * s; b.vy = Math.sin(a) * s; p.sq = 1; snd(520, .05, .04, 'triangle');
      if (G2.pw.glue) { b.stuck = true; b.glued = true; b.off = b.x - p.x; setTimeout(() => { if (G2.on && b.glued) { b.glued = false; launch(b); } }, 1400); } }
    if (b.y > H + 30) b.lost = true;
    for (const br of G2.bricks) { if (br.down) continue;
      const cx = Math.max(br.x, Math.min(b.x, br.x + br.w)), cy = Math.max(br.y, Math.min(b.y, br.y + br.h));
      if ((b.x - cx) ** 2 + (b.y - cy) ** 2 < b.r * b.r) {
        if (!G2.pw.fire) { if (Math.abs(b.x - cx) > Math.abs(b.y - cy)) b.vx *= -1; else b.vy *= -1; }
        if (br.dot) DOTS.burst(br.i, b.vx, b.vy);
        br.down = true; br.vx = b.vx * .35 + (Math.random() - .5) * 3; br.vy = -3 - Math.random() * 3; br.va = (Math.random() - .5) * 14; G2.left--;
        br.el.style.pointerEvents = 'none';
        if (Math.random() < .2 && G2.left > 0) { const ks = Object.keys(PW); G2.caps.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, k: ks[Math.floor(Math.random() * ks.length)], a: 0 }); }
        snd(1100 + Math.random() * 900, .07, .045); if (!G2.pw.fire) break; } } }
  /* a lost ball: if it was the last one, a new one waits on the paddle */
  if (G2.balls.some((b) => b.lost)) { G2.balls = G2.balls.filter((b) => !b.lost);
    if (!G2.balls.length) { G2.lives--; G2.hurt = 1; G2.caps = [];
      for (const key in G2.pw) { if (key === 'slow') G2.balls.forEach((b) => { b.vx /= .62; b.vy /= .62; }); delete G2.pw[key]; }
      snd(300, .18, .05, 'triangle'); setTimeout(() => snd(200, .22, .05, 'triangle'), 140);
      const nb = newBall(p.x, p.y - 14, 0, 0, true); G2.balls.push(nb);
      if (G2.lives > 0) { $('#playMsg').textContent = G2.lives === 1 ? T('kLife1') : T('kLives');
        setTimeout(() => { if (G2.on && nb.stuck && !G2.out && !G2.msgT) launch(nb); }, 1100); }
      else gOut(); } }
  for (const br of G2.bricks) { if (!br.down || br.dot) continue;
    br.vy += .42 * k; br.dx += br.vx * k; br.dy += br.vy * k; br.a += br.va * k;
    br.el.style.transform = `translate(${br.dx}px, ${br.dy}px) rotate(${br.a}deg)`; br.el.style.opacity = Math.max(0, 1 - br.dy / (H * .9)); }
  if (G2.left === 0 && !G2.msgT) { G2.msgT = 1; G2.balls.forEach((b) => { b.stuck = true; b.off = 0; }); G2.balls.length = 1; G2.caps = []; G2.pw = {};
    const n = G2.level; snd(660, .1, .04); setTimeout(() => snd(880, .1, .04), 120); setTimeout(() => snd(1320, .2, .04), 240);
    KStory.set(n);   /* the dots come back as the next line of the story */
    if (n < 3) { $('#playMsg').textContent = T('kLvDone').replace('{n}', n);
      const tok = G2.tok = (G2.tok || 0) + 1;
      setTimeout(() => { if (!G2.on || G2.out || G2.tok !== tok) return; G2.level = n + 1; gHome(G2.bricks); G2.bricks = gBricks(G2.level); G2.left = G2.bricks.length; G2.msgT = 0;
        $('#playMsg').textContent = T('kLv').replace('{n}', G2.level); G2.balls.forEach((b) => { if (b.stuck) launch(b); }); }, 4800); }
    else { $('#playMsg').textContent = T('kPlayDone'); setTimeout(() => { G2.msgT = 0; gStop(true); $('#playMsg').textContent = ''; }, 8000); } } };
const gPaint = () => { const c = G2.ctx, p = G2.pad, cs = getComputedStyle(root), fg = cs.getPropertyValue('--fg').trim() || '#fff';
  const tint = cs.getPropertyValue('--tint').trim(), col = tint || fg;
  c.clearRect(0, 0, innerWidth, innerHeight);
  /* paddle, leaning and squashing; tinted by an active power-up */
  const act = Object.keys(G2.pw); const pc = act.length ? PW[act[act.length - 1]].c : col;
  c.save(); c.translate(p.x, p.y + 3); c.rotate(p.tilt); c.scale(1 + p.sq * .08, 1 - p.sq * .3);
  c.fillStyle = pc; c.beginPath(); c.roundRect ? c.roundRect(-p.w / 2, -3, p.w, 6, 3) : c.rect(-p.w / 2, -3, p.w, 6); c.fill(); c.restore();
  /* power-up timers under the paddle */
  act.filter((k) => PW[k].d).forEach((k, i) => { const left = Math.max(0, (G2.pw[k] - G2.t) / (PW[k].d * 60)), y = p.y + 16 + i * 6;
    c.fillStyle = PW[k].c; c.globalAlpha = .85; c.fillRect(p.x - p.w / 2, y, p.w * left, 2); c.globalAlpha = 1; });
  /* capsules */
  for (const k of G2.caps) { const P = PW[k.k]; c.save(); c.translate(k.x, k.y); c.rotate(Math.sin(k.a) * .25);
    c.shadowColor = P.c; c.shadowBlur = 14; c.fillStyle = P.c; c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
    c.translate(-8, -8); c.scale(.8, .8); c.fillStyle = c.strokeStyle = '#0b0b0c'; c.lineWidth = 2.2; c.lineCap = c.lineJoin = 'round';
    if (P.fp) c.fill(P.fp); if (P.sp) c.stroke(P.sp); c.restore(); }
  /* lives: three hearts in the bottom corner; the one just lost pops */
  G2.hurt = Math.max(0, (G2.hurt || 0) - .03);
  for (let i = 0; i < LIVES; i++) { const on = i < G2.lives, x = AR ? innerWidth - 28 - i * 24 : 20 + i * 24, y = innerHeight - 30, pop = !on && i === G2.lives ? G2.hurt : 0;
    c.save(); c.translate(x + 9, y + 9); c.scale(1 + pop * .6, 1 + pop * .6); c.translate(-9, -9); c.scale(.9, .9);
    c.globalAlpha = on ? 1 : .25 + pop * .5; c.fillStyle = on ? (tint || PW.fire.c) : 'transparent'; c.strokeStyle = on ? (tint || PW.fire.c) : fg; c.lineWidth = 1.6;
    if (on) c.fill(HEART); c.stroke(HEART); c.restore(); } c.globalAlpha = .7; c.fillStyle = fg; c.font = '500 12px ui-monospace, monospace'; c.textAlign = AR ? 'right' : 'left'; c.fillText(T('kLv').replace('{n}', G2.level), AR ? innerWidth - 28 - LIVES * 24 - 6 : 20 + LIVES * 24 + 6, innerHeight - 16); c.globalAlpha = 1;
  /* balls with a short fading trail; red while on fire */
  for (const b of G2.balls) { const bc = G2.pw.fire ? PW.fire.c : fg;
    for (let i = 0; i < b.trail.length; i += 2) { const t = i / b.trail.length; c.globalAlpha = t * .35; c.fillStyle = bc; c.beginPath(); c.arc(b.trail[i], b.trail[i + 1], b.r * (.4 + t * .5), 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1; c.shadowColor = G2.pw.fire ? PW.fire.c : col; c.shadowBlur = 16; c.fillStyle = bc; c.beginPath(); c.arc(b.x, b.y, b.r, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0; } };
addEventListener('pointermove', (e) => { if (G2.on) G2.pad.tx = e.clientX; }, { passive: true });
addEventListener('pointerdown', (e) => { if (!G2.on || e.target.closest('button, a')) return;
  if (G2.out) { setTimeout(gRetry, 0); return; }
  if (G2.msgT) return;   /* between levels the ball waits */
  G2.balls.forEach((b) => { if (b.stuck) { b.glued = false; launch(b); } }); });
addEventListener('keyup', (e) => { if (e.key === 'ArrowLeft') G2.keys.l = 0; if (e.key === 'ArrowRight') G2.keys.r = 0; });
addEventListener('blur', () => { G2.keys.l = G2.keys.r = 0; });
addEventListener('scroll', () => { if (G2.on && scrollY > innerHeight * .1) gStop(true); }, { passive: true });
/* Play with the site takes three games in turn: the brick-breaker above, the maze (maze.js), where my name is the walls, and the
   stack (stack.js), where my name is the walls of a well the pieces fall into */
const playToggle = () => { if (G2.on) return gStop(true); if (window.KMaze && KMaze.on()) return KMaze.stop(); if (window.KStack && KStack.on()) return KStack.stop();
  let n = 0; try { n = (+sessionStorage.getItem('k-game') || 0) % 3; sessionStorage.setItem('k-game', String(n + 1)); } catch (e) { n = (Math.random() * 3) | 0; }
  if (n === 1 && window.KMaze && KMaze.ok()) KMaze.start(); else if (n === 2 && window.KStack && KStack.ok()) KStack.start(); else gStart(); };
window.__kPlay = playToggle;
/* coming from the article about the games (work/play-with-the-site/): its Play button lands here with the game already starting */
try { if (sessionStorage.getItem('k-autoplay')) { sessionStorage.removeItem('k-autoplay'); setTimeout(() => { if (!G2.on) playToggle(); }, 2200); } } catch (e) {}
play.addEventListener('click', (e) => { e.stopPropagation(); playToggle(); });
window.__kG = G2;   /* test hook, like __kHit */

$$('[data-open=play]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); setSb(false); if (body.dataset.v !== 'work') go('work', true); setTimeout(() => { if (!G2.on && !(window.KMaze && KMaze.on())) playToggle(); }, 60); }));

/* ---------- keys (tcosta shows them as small chips): P play, , preferences, Esc closes ---------- */
addEventListener('keydown', (e) => {
  if (/input|textarea|select/i.test(document.activeElement.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') { if (G2.on) gStop(true); else if (window.KMaze && KMaze.on()) KMaze.stop(); else if (!pref.hidden) { prefOpen(false); prefBtn.focus(); } return; }
  if (!lb.hidden) return;
  const k = e.key.toLowerCase();
  if (k === 'p' && body.dataset.v === 'work') { e.preventDefault(); playToggle(); }
  if (k === ',') { e.preventDefault(); prefOpen(pref.hidden); }
  if (G2.on && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); e.stopImmediatePropagation(); G2.keys[e.key === 'ArrowLeft' ? 'l' : 'r'] = 1; }
  if (G2.on && e.key === ' ') { e.preventDefault(); G2.balls.forEach((b) => { if (b.stuck) { b.glued = false; launch(b); } }); }
}, true);


/* ---------- the dot layer (v2's intro physics, carried through v6) ----------
   The greeting is drawn as dots sampled from its own letters (the real text stays in the page, transparent, for reading
   machines and selection). The pointer scatters them, a held press swirls them, the game bursts a letter's dots and they
   settle as dust on the floor, then flow home. Scrolling carries each dot in a straight line to its place on a faint halo
   that turns with the wheel; a fast spin throws sparks. Disturbed dots take the tint until they are home. */
/* back from the void: void.js leaves its last frame as a night sheet of dots (sessionStorage 'scanDots', screen fractions).
   Show that frame at once, so the hand-over has no seam; the name's dots then start from those places and the sheet fades away. */
const FROMV = (() => { let d = null, to = 'hero'; try { if (sessionStorage.getItem('fromScan')) d = JSON.parse(sessionStorage.getItem('scanDots') || 'null');
  const vf = sessionStorage.getItem('k-voidfrom'); to = vf === 'contact' || vf === 'about' ? vf : 'hero';
  sessionStorage.removeItem('fromScan'); sessionStorage.removeItem('scanDots'); sessionStorage.removeItem('k-voidfrom'); } catch (e) {}
  if (!d || !d.length || (to === 'hero' && (scrollY > innerHeight * .5 || location.hash))) return null;
  if (to !== 'hero' && 'scrollRestoration' in history) history.scrollRestoration = 'manual';
  body.classList.add('fromv');   /* the heading's own text stays hidden until the dots draw it */
  const ov = document.createElement('div'); ov.className = 'voidout'; ov.setAttribute('aria-hidden', 'true'); const c = document.createElement('canvas'); ov.append(c); document.body.append(ov);
  const w = innerWidth, h = innerHeight, k = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'); c.width = w * k; c.height = h * k; g.scale(k, k);
  const INK = [230, 237, 255], ds0 = w < 760 ? 1.1 : 1.4;
  g.fillStyle = `rgb(${INK})`; for (const q of d) g.fillRect(q[0] * w - ds0 / 2, q[1] * h - ds0 / 2, ds0, ds0);
  let flown = false, gone = false;
  const end = () => { if (gone) return; gone = true; ov.classList.add('out'); setTimeout(() => ov.parentNode && ov.parentNode.removeChild(ov), 1200); };
  const guard = setTimeout(end, 3200);   /* never left standing if nothing takes the dots */
  /* the flight, drawn on the sheet itself so nothing hides it: every target point takes one of the void's dots, they hang a beat as
     stars, then leave in a wave along the reading direction; the night thins behind them and their ink turns into the page's */
  const fly = (T, sz, done) => { if (flown || gone) { done && done(); return; } flown = true; clearTimeout(guard);
    const probe = document.createElement('i'); probe.style.color = 'var(--fg)'; document.body.append(probe); const fgc = (getComputedStyle(probe).color.match(/\d+(\.\d+)?/g) || INK).slice(0, 3).map(Number); probe.parentNode.removeChild(probe);
    const n = d.length, xs = T.map((q) => q[0]), x0 = Math.min(...xs), span = Math.max(1, Math.max(...xs) - x0);
    const F = T.map((q, i) => { const s0 = d[(i * 7919) % n], u = (q[0] - x0) / span; return { sx: s0[0] * w + (Math.random() - .5) * 4, sy: s0[1] * h + (Math.random() - .5) * 4, tx: q[0], ty: q[1], dl: 300 + (AR ? 1 - u : u) * 600 + Math.random() * 220 }; });
    const DUR = 1000, END = 300 + 600 + 220 + DUR, t0 = performance.now(), ez = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, cl = (x) => Math.max(0, Math.min(1, x));
    const step = (t) => { const e = t - t0;
      ov.style.background = `rgba(4, 11, 31, ${(1 - ez(cl((e - 200) / 1500))).toFixed(3)})`;
      const ck = ez(cl((e - 250) / 1300)), col = INK.map((v, j) => Math.round(v + (fgc[j] - v) * ck)), ds = ds0 + (sz - ds0) * ck;
      g.clearRect(0, 0, w, h); g.fillStyle = `rgb(${col})`;
      for (const q of F) { const u = ez(cl((e - q.dl) / DUR)); g.fillRect(q.sx + (q.tx - q.sx) * u - ds / 2, q.sy + (q.ty - q.sy) * u - ds / 2, ds, ds); }
      if (e < END) return requestAnimationFrame(step);
      done && done(); gone = true; if (ov.parentNode) ov.parentNode.removeChild(ov); };
    requestAnimationFrame(step); };
  return { d, to, fly, done: end }; })();
window.__kFROMV = FROMV;
const DOTS = (() => { if (CALM) { if (FROMV) FROMV.done(); return null; }
  const stage = $('#stage'), cv = document.createElement('canvas'), cx = cv.getContext('2d');
  cv.className = 'dotcv'; cv.setAttribute('aria-hidden', 'true'); stage.prepend(cv);
  const DOT = .64, SS = 4;
  let P = [], SP = [], W = 0, H = 0, dpr = 1, s = 3, c0 = { x: 0, y: 0 }, rx = 600, first = true, raf = 0, vis = true, fr = 0;
  let fg = '#fff', acc = '#1034a6', mx = -1e4, my = -1e4, mg = 0, mgT = 0, orbit = 0, lastRot = null, lastTick = 0, hold0 = 0, gone = false;
  const colours = () => { const cs = getComputedStyle(root); fg = cs.getPropertyValue('--fg').trim() || fg; acc = cs.getPropertyValue('--acc').trim() || acc;
    /* on the dark sheet a deep pigment like Egyptian blue vanishes as 2px dots, so lift it toward white there */
    const m = /^#([0-9a-f]{6})$/i.exec(acc); if (m && root.dataset.theme !== 'light') { const n = parseInt(m[1], 16), up = (v) => Math.round(v + (255 - v) * .38);
      acc = `rgb(${up(n >> 16)}, ${up((n >> 8) & 255)}, ${up(n & 255)})`; } };
  const build = () => {
    if (!HL0 || body.dataset.v !== 'work') return;
    const sr = stage.getBoundingClientRect(), ph = innerWidth < 760; s = ph ? 1.2 : 1.5;   /* the grid the name is drawn on: fine, so the letters are dense */
    W = stage.offsetWidth; H = stage.offsetHeight; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    c0 = { x: HL0.ox - sr.left, y: HL0.oy + (ph ? 10 : 24) };
    rx = Math.min(W * (ph ? .62 : .48), R * 2400 / (2400 + R) * .9);
    /* measure the letters where they rest (no scroll lift, no entrance) */
    const tf = heroTx.style.transform; heroTx.style.transform = 'none';
    const chs = $$('.ch', h1), hr = h1.getBoundingClientRect(), pad = 20;
    const MB = null;   /* the hero is the name; KMono (mono.js) could draw the monogram here instead */
    const ow = Math.ceil((MB ? MB.w : hr.width) + pad * 2), oh = Math.ceil((MB ? MB.h : hr.height) + pad * 2), oc = document.createElement('canvas'); oc.width = ow * SS; oc.height = oh * SS;   /* drawn SS times larger, so the outline is known far finer than the dots */
    const o = oc.getContext('2d', { willReadFrequently: true }), info = []; o.scale(SS, SS);
    chs.forEach((el, ci) => { const r = el.getBoundingClientRect(), st = getComputedStyle(el); o.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
      o.fillStyle = '#000'; o.direction = AR ? 'rtl' : 'ltr'; o.textAlign = AR ? 'right' : 'left';
      const m = o.measureText(el.textContent), fa = m.fontBoundingBoxAscent || parseFloat(st.fontSize) * .8, fd = m.fontBoundingBoxDescent || parseFloat(st.fontSize) * .2;
      const base = r.top - hr.top + pad + (r.height - (fa + fd)) / 2 + fa;
      o.fillText(el.textContent, (AR ? r.right : r.left) - hr.left + pad, base);
      info.push({ cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2, l: r.left - hr.left + pad, r: r.right - hr.left + pad, t: r.top - hr.top + pad, b: r.bottom - hr.top + pad, em: !!el.closest('em') }); });
    heroTx.style.transform = tf;
    if (MB) { o.clearRect(0, 0, ow, oh); KMono.draw(o, pad, pad, MB.w, MB.h); }
    const px = o.getImageData(0, 0, ow * SS, oh * SS).data, OW = ow * SS, OH = oh * SS, offX = MB ? hr.left + hr.width / 2 - sr.left - ow / 2 : hr.left - sr.left - pad, offY = MB ? hr.top + hr.height / 2 - sr.top - oh / 2 : hr.top - sr.top - pad, emTop = Math.min(...info.filter((i) => i.em).map((i) => i.t)), emB = Math.max(...info.filter((i) => i.em).map((i) => i.b));
    const old = P; P = [];
    for (let gy = 0; gy < oh; gy += s) for (let gx = 0; gx < ow; gx += s) {
      /* how much of this cell the letter fills, and the middle of that part: inside a letter that is the cell's own middle; along an edge the dot moves
         onto the letter and fades with its share, so curves and diagonals run smooth instead of stepping along the grid */
      let n = 0, all = 0, sx = 0, sy = 0; const x1 = Math.min(OW, Math.round((gx + s) * SS)), y1 = Math.min(OH, Math.round((gy + s) * SS));
      for (let v = Math.round(gy * SS); v < y1; v++) for (let u = Math.round(gx * SS); u < x1; u++) { const al = px[(v * OW + u) * 4 + 3] / 255; all++; n += al; sx += (u + .5) * al; sy += (v + .5) * al; }
      const cov = all ? n / all : 0; if (cov < .1) continue; const x = sx / n / SS, y = sy / n / SS;
      let ci = MB ? -1 : info.findIndex((i) => x >= i.l - 1 && x <= i.r + 1 && y >= i.t && y <= i.b);
      if (MB) { const wx = x + offX + sr.left, wy = y + offY + sr.top; let bd = 1e12; info.forEach((i, k) => { const d = (i.cx - wx) ** 2 + (i.cy - wy) ** 2; if (d < bd) { bd = d; ci = k; } }); }
      if (ci < 0) ci = 0;
      const a = (!MB && info[ci].em ? mix(1, .78, (y - emTop) / Math.max(1, emB - emTop)) : 1) * Math.min(1, .15 + cov);
      const hx = x + offX + (MB ? (Math.random() - .5) * s * .9 : 0), hy = y + offY + (MB ? (Math.random() - .5) * s * .9 : 0), dx = hx - c0.x, dy = hy - c0.y;
      P.push({ hx, hy, a, ci, x: NaN, y: 0, vx: 0, vy: 0, hv: 0, free: false, dl: 0, r0: Math.hypot(dx, dy), a0: Math.atan2(dy, dx), k: Math.random(), j: (Math.random() - .5) * 10 }); }
    /* each dot's place on the halo: the letters fan out from the top of the ring in the direction they already lie, so every dot
       has a short, straight way out (the middle of the name rises to the top, its ends wrap round the sides to the bottom) */
    [...P].sort((u, v) => u.a0 - v.a0).forEach((q, i, A) => { q.d = -Math.PI / 2 + (i / A.length - .5) * Math.PI * 2; });
    /* a rebuild (resize, fonts, a view change) keeps every dot where it is now: it only gets a new letter to fly to */
    if (!first && old.length) P.forEach((p, i) => { const o = old[i % old.length]; if (!o || isNaN(o.x)) return; p.x = o.x; p.y = o.y; p.vx = o.vx; p.vy = o.vy; p.dl = o.dl; p.hv = o.hv; });
    if (first && FROMV && FROMV.to !== 'hero') first = false;   /* back from the void to the contact or About heading (dotfly.js, aboutdots.js): the name just rests */
    if (first && FROMV) { first = false;            /* back from the void: the sheet flies the void's dots into the name, then hands them over */
      cv.classList.add('wait'); P.forEach((p) => { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; p.dl = 0; p.hv = 0; });
      FROMV.fly(P.map((p) => [p.hx + sr.left, p.hy + sr.top]), s * DOT, () => cv.classList.remove('wait')); }
    if (first) { first = false;                     /* the opening: dust drifts in from a wide cloud and finds its letter, left to right */
      const t0 = performance.now(), span = Math.max(1, ...P.map((p) => p.hx)) - Math.min(...P.map((p) => p.hx));
      P.forEach((p) => { const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * Math.max(W, 700) * .5; p.x = W / 2 + Math.cos(a) * d; p.y = H * .3 + Math.sin(a) * d * .6;
        p.dl = t0 + 150 + ((AR ? span - (p.hx - P[0].hx) : p.hx - P[0].hx) / span) * 700 + Math.random() * 250; }); }
    body.classList.add('dotted'); colours();
    if (!raf && vis) raf = requestAnimationFrame(loop); };
  const loop = (t) => { raf = 0; if (!vis || body.dataset.v !== 'work' || !P.length) return;
    if (++fr % 30 === 0) colours();
    /* left alone, the cursor wanders on its own (cursor.js); the dots part round it as if it were the pointer */
    const kc = window.KCUR, mz = window.KMaze && KMaze.on() ? KMaze.push() : null, fl = !mz && kc && kc.fly && !mgT;
    const e = hE, ring1 = shelf.dataset.mode === 'ring', sr = stage.getBoundingClientRect(), lx = (mz ? mz.x : fl ? kc.x : mx) - sr.left, ly = (mz ? mz.y : fl ? kc.y : my) - sr.top;
    const rv = lastRot === null ? 0 : rot - lastRot; lastRot = rot;
    if (e < .001) orbit = 0; else orbit += (.0016 + Math.max(-.08, Math.min(.08, rv * RAD * .55))) * (DIR || 1) * e;   /* the halo only turns once it is a halo */
    mg += (mgT - mg) * .12;
    /* hold long enough and the swirl becomes a drain: the dots spiral into the pointer and the page falls into the void */
    const hp = hold0 && e < .3 && !gone ? Math.min(1, Math.max(0, (t - hold0 - 250) / 2750)) : 0;   /* three seconds of holding */
    if (hold0 || hp) holdVeil(hp);   /* only its own hold: the contact heading's hold (dotfly.js) uses the same veil */
    if (hp >= 1) { gone = true; hold0 = 0; mgT = 0; intoVoid(sr); }
    const Rr = mz ? mz.r : innerWidth < 760 ? 48 : 74, VR = Rr * 2.6 * (1 + hp * 2.2), floor = innerHeight - sr.top - 18;
    let pushed = 0;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    const ds = s * DOT;   /* every dot the same size */
    for (let pass = 0; pass < 2; pass++) { cx.fillStyle = pass ? acc : fg;
      for (const p of P) {
        if (pass === 0) {   /* move */
          let tx, ty;
          if (e > .001) { const r = rx * (.86 + p.k * .28), a = p.d + orbit;   /* a straight line from the letter to its place on the halo */
            tx = mix(p.hx, c0.x + r * Math.cos(a), e); ty = mix(p.hy, c0.y + r * Math.sin(a) * .26, e); }
          else { tx = p.hx; ty = p.hy; }
          if (p.mz) { tx = p.mz[0]; ty = p.mz[1]; }   /* the maze game has borrowed this dot for a wall (maze.js) */
          if (isNaN(p.x)) { p.x = tx; p.y = ty; }
          if (p.free) { p.vy += .32; p.vx *= .985; p.x += p.vx; p.y += p.vy;
            if (p.y > floor) { p.y = floor - Math.random() * 2; p.vy *= -.28; p.vx *= .7; } p.hv = 1; }
          else if (t < p.dl) { p.vx *= .9; p.vy *= .9; p.x += p.vx + Math.sin(t / 500 + p.k * 9) * .12; p.y += p.vy; }
          else { const dx = p.x - lx, dy = p.y - ly, d2 = dx * dx + dy * dy;
            if (mg > .02) { if (d2 < VR * VR) { const dd = Math.sqrt(d2) || 1, f = (1 - dd / VR) * 1.2 * mg * (1 + hp * 2.5); p.vx += -dx / dd * f * .6 + dy / dd * f; p.vy += -dy / dd * f * .6 - dx / dd * f; p.hv = 1; pushed++; } }
            else if (d2 < Rr * Rr) { const dd = Math.sqrt(d2) || 1, f = 1 - dd / Rr; p.vx += dx / dd * f * f * 3; p.vy += dy / dd * f * f * 3; p.hv = 1; pushed++; }
            const hv = p.hv; if (hv) p.hv = hv > .02 ? hv * .96 : 0;
            if (e > .001 && !p.hv && mg < .02 && Math.abs(tx - p.x) + Math.abs(ty - p.y) < 40) { p.x = tx; p.y = ty; p.vx = p.vy = 0; }   /* scrolling: exactly where the scroll puts it, no spring, no wobble */
            else { const k = (e > .001 ? .05 : .075 - .02 * hv) * (1 - .85 * mg), dmp = 1.04 / ((1 + Math.sqrt(k)) ** 2);   /* just past critical damping: a dot glides home and stops, it doesn't ring */
              p.vx = (p.vx + (tx - p.x) * k) * dmp; p.vy = (p.vy + (ty - p.y) * k) * dmp; p.x += p.vx; p.y += p.vy; } }
          p.hot = p.hv > .05 && Math.abs(tx - p.x) + Math.abs(ty - p.y) > 2.5; }
        if (!!p.hot !== (pass === 1)) continue;
        /* draw: full strength as letters, a faint ring in the halo (front of the ring a little brighter); off the ring view, fade away */
        let al = p.a; if (e > .001) { const front = Math.sin(p.d + orbit) > 0 ? .6 : .3; al = mix(p.a, front * (.6 + p.k * .6), e); if (!ring1) al *= 1 - e; }
        if (t < p.dl) al *= .35 + .65 * Math.min(1, Math.max(0, 1 - (p.dl - t) / 900));
        if (al < .02) continue; cx.globalAlpha = Math.min(1, al); cx.fillRect(p.x - ds / 2, p.y - ds / 2, ds, ds); } }
    /* sparks off a fast spin */
    if (e > .5 && ring1 && Math.abs(rv) > .7 && SP.length < 220) for (let i = 0; i < 3; i++) { const a = Math.random() * Math.PI * 2, r = rx * (.9 + Math.random() * .2);
      SP.push({ x: c0.x + r * Math.cos(a), y: c0.y + r * Math.sin(a) * .26, vx: -Math.sin(a) * rv * 1.6 + (Math.random() - .5), vy: (Math.random() - .7) * 2, l: 1 }); }
    if (SP.length) { cx.fillStyle = acc; SP = SP.filter((q) => { q.x += q.vx; q.y += q.vy; q.vy += .05; q.vx *= .97; q.l -= .022; if (q.l <= 0) return false;
      cx.globalAlpha = q.l * .9; cx.fillRect(q.x - 1.2, q.y - 1.2, 2.4, 2.4); return true; }); }
    if (hp > 0) { cx.globalAlpha = .9; cx.strokeStyle = acc; cx.lineWidth = 2; cx.beginPath();   /* the hold's progress, round the pointer */
      cx.arc(lx, ly, 20 + 6 * hp, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hp); cx.stroke(); }
    cx.globalAlpha = 1;
    if (pushed > 24 && t - lastTick > 110) { lastTick = t; snd(2600 + Math.random() * 900, .016, .012); }
    raf = requestAnimationFrame(loop); };
  new IntersectionObserver((en) => { vis = en[0].isIntersecting && !document.hidden; if (vis && !raf && P.length) raf = requestAnimationFrame(loop); }).observe(stage);
  document.addEventListener('visibilitychange', () => { vis = !document.hidden; if (vis && !raf && P.length) raf = requestAnimationFrame(loop); });
  addEventListener('pointermove', (ev) => { mx = ev.clientX; my = ev.clientY; }, { passive: true });
  document.addEventListener('pointerleave', () => { mx = my = -1e4; });
  addEventListener('pointerdown', (ev) => { if (G2.on || (window.KMaze && KMaze.on()) || body.dataset.v !== 'work' || ev.button || ev.target.closest('a, button, input, label, .pref, .sb, .top, .frag, .lb, .ctl, .kg, .kg-panel')) return; mgT = 1;
    /* the void only opens while the guide is off screen; with him out, a hold just swirls the dots */
    /* and only from the name itself, or close to it: a hold anywhere else just swirls the dots */
    const nr = h1.getBoundingClientRect(), near = ev.clientX > nr.left - 60 && ev.clientX < nr.right + 60 && ev.clientY > nr.top - 50 && ev.clientY < nr.bottom + 50;
    hold0 = !near || (window.KGuide && KGuide.active && KGuide.active()) ? 0 : performance.now(); });
  const relH = () => { if (hold0) holdVeil(0); mgT = 0; hold0 = 0; }; addEventListener('pointerup', relH); addEventListener('pointercancel', relH);
  /* while holding, the page dims from the edges in toward the pointer, so the three seconds read as falling in */
  let veil = null;
  const holdVeil = (hp) => { if (!veil) { if (!hp) return; veil = document.createElement('div'); veil.className = 'voidveil'; veil.setAttribute('aria-hidden', 'true'); document.body.append(veil); }
    if (gone) return; const k = hp * hp * (3 - 2 * hp); veil.style.opacity = String(Math.min(.92, k * 1.05)); veil.style.setProperty('--x', mx + 'px'); veil.style.setProperty('--y', my + 'px'); veil.style.setProperty('--r', (60 + (1 - k) * 90) + 'vmax'); };
  /* into the void: the night of the void rises over the page while the drained dots drift where the swirl left them; then the void
     page takes the same dots from the same places (sessionStorage 'toScan', void.js) and settles them straight into its opening words */
  const intoVoid = (sr, pts, from) => { snd(70, .9, .09, 'sine'); try { sessionStorage.setItem('k-voidfrom', from || (pts ? 'contact' : 'hero')); } catch (e) {}
    const ov = document.createElement('div'); ov.className = 'voidin'; ov.setAttribute('aria-hidden', 'true'); const c = document.createElement('canvas'); ov.append(c); document.body.append(ov);
    const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'); c.width = w * d; c.height = h * d; g.scale(d, d);
    const D0 = (pts || P.map((p) => [p.x + sr.left, p.y + sr.top, p.vx, p.vy])).map((q) => ({ x: q[0], y: q[1], tx: q[0] + q[2] * 14, ty: q[1] + q[3] * 14, dl: Math.random() * .25 })), ds = Math.max(1.1, s * .46);
    const t0 = performance.now(), DUR = CALM ? 300 : 1100, ez = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const fgc = getComputedStyle(root).getPropertyValue('--fg').trim();
    const step = (t) => { const k = Math.min(1, (t - t0) / DUR);
      ov.style.background = `rgba(4, 11, 31, ${ez(Math.min(1, k * 1.5)).toFixed(3)})`;
      g.clearRect(0, 0, w, h); g.fillStyle = k < .5 ? fgc || '#fff' : 'rgb(230,237,255)';
      for (const q of D0) { const u = ez(Math.min(1, Math.max(0, (k - q.dl) / (1 - q.dl)))); g.fillRect(q.x + (q.tx - q.x) * u - ds / 2, q.y + (q.ty - q.y) * u - ds / 2, ds, ds); }
      if (k < 1) return requestAnimationFrame(step);
      try { sessionStorage.setItem('toScan', JSON.stringify(D0.map((q) => [+(q.tx / w).toFixed(4), +(q.ty / h).toFixed(4)]))); } catch (e) {}
      location.href = 'void.html'; };
    if (veil) { veil.style.transition = 'opacity .6s'; veil.style.opacity = '0'; }
    requestAnimationFrame(step); };
  addEventListener('pageshow', (ev) => { if (ev.persisted) { $$('.voidin').forEach((o) => o.remove()); if (veil) { veil.style.transition = ''; veil.style.opacity = '0'; } gone = false; } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(build));
  new MutationObserver(colours).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-tint', 'data-style'] });   /* the dots take a new theme's colour even when this canvas is off screen (dotfly.js draws with it) */
  return { build, colours,
    halo: () => { const sr = stage.getBoundingClientRect(); return P.map((p) => { const r = rx * (.86 + p.k * .28), a = p.d + orbit;
      return [c0.x + r * Math.cos(a) + sr.left, c0.y + r * Math.sin(a) * .26 + sr.top, (Math.sin(a) > 0 ? .6 : .3) * (.6 + p.k * .6), p.k]; }); },
    size: () => (innerWidth < 760 ? 2 : 3), dot: () => s * DOT, fg: () => fg, acc: () => acc,
    hide: (o) => { cv.style.opacity = o ? '0' : ''; },
    /* the contact heading's dots (dotfly.js) share the hold: the same veil, the same three seconds, the same fall into the void */
    holdMs: 3000, veil: (hp) => holdVeil(hp), gone: () => gone,
    toVoid: (pts, from) => { if (gone) return; gone = true; intoVoid(stage.getBoundingClientRect(), pts, from); },
    points: () => { const sr = stage.getBoundingClientRect(); return P.map((p) => [p.hx + sr.left, p.hy + sr.top, p.ci]); },
    /* lend the dots to the maze: one screen spot each (null gives them back), leaving in a wave from left to right */
    form: (spots) => { const sr = stage.getBoundingClientRect(), t = performance.now();
      P.forEach((p, i) => { const q = spots && spots[i]; p.mz = q ? [q[0] - sr.left, q[1] - sr.top] : null; p.free = false; p.hv = 1; p.dl = t + (q ? (p.hx / W) * 380 : Math.random() * 300); if (!raf && vis) raf = requestAnimationFrame(loop); }); },
    burst: (ci, bx, by) => P.forEach((p) => { if (p.ci !== ci) return; p.free = true; p.vx = bx * .3 + (Math.random() - .5) * 5; p.vy = -1 - Math.random() * 5 + by * .15; }),
    home: () => { const t = performance.now(); P.forEach((p) => { if (!p.free) return; p.free = false; p.vx = p.vy = 0; p.dl = t + 200 + Math.random() * 900; }); } };
})();
window.__kd = () => DOTS && DOTS.build(); window.__kDOTS = DOTS; window.__kSnd = (...a) => snd(...a);


/* ---------- project card hover, after the earlier site's reel: the card leans toward the pointer, the picture pushes in,
   the name and year slide up, and the cursor becomes a round Open button ---------- */
const curB = document.createElement('div'); curB.className = 'curb'; curB.setAttribute('aria-hidden', 'true'); curB.innerHTML = `<span>${esc(T('kOpen'))}</span>`; document.body.append(curB);
const CB = { x: -200, y: -200, tx: -200, ty: -200, on: false, raf: 0 }, TL = new Map();
const cbTick = () => { CB.x += (CB.tx - CB.x) * .22; CB.y += (CB.ty - CB.y) * .22; curB.style.transform = `translate3d(${CB.x}px, ${CB.y}px, 0)`;
  let busy = Math.abs(CB.tx - CB.x) + Math.abs(CB.ty - CB.y) > .3;
  TL.forEach((v, a) => { v.x += (v.tx - v.x) * .14; v.y += (v.ty - v.y) * .14; const li = a.closest('#track li'), hs = li ? [a, li] : [a];   /* a grid picture's shortlist star lives on its li: it leans and lifts with the card */
    hs.forEach((h) => { h.style.setProperty('--rx', v.x.toFixed(2) + 'deg'); h.style.setProperty('--ry', v.y.toFixed(2) + 'deg'); h.style.setProperty('--px', v.y.toFixed(2)); h.style.setProperty('--py', (-v.x).toFixed(2)); });
    if (Math.abs(v.tx - v.x) + Math.abs(v.ty - v.y) > .02) busy = true; else if (!v.tx && !v.ty) { hs.forEach((h) => { h.style.removeProperty('--rx'); h.style.removeProperty('--ry'); h.style.removeProperty('--px'); h.style.removeProperty('--py'); }); TL.delete(a); } });
  CB.raf = busy || CB.on ? requestAnimationFrame(cbTick) : 0; };
const cbGo = () => { if (!CB.raf) CB.raf = requestAnimationFrame(cbTick); };
cam.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const a = e.target.closest('a[data-i]');
  CB.tx = e.clientX; CB.ty = e.clientY; if (!CB.on) { CB.x = CB.tx; CB.y = CB.ty; }
  const on = !!a && !rdrag && !G2.on; if (on !== CB.on) { CB.on = on; curB.classList.toggle('on', on); }
  if (a && !body.classList.contains('morph')) { const b = a.getBoundingClientRect(), v = TL.get(a) || { x: 0, y: 0, tx: 0, ty: 0 };
    v.ty = ((e.clientX - b.left) / b.width - .5) * 14; v.tx = ((e.clientY - b.top) / b.height - .5) * -14; TL.set(a, v); }
  cbGo(); });
cam.addEventListener('pointerout', (e) => { const a = e.target.closest('a[data-i]'); if (!a || (e.relatedTarget && a.contains(e.relatedTarget))) return;
  const v = TL.get(a); if (v) { v.tx = 0; v.ty = 0; }
  if (!(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('#ringCam a[data-i]'))) { CB.on = false; curB.classList.remove('on'); } cbGo(); });
addEventListener('pointerdown', () => curB.classList.add('down')); addEventListener('pointerup', () => curB.classList.remove('down'));


/* ---------- list view (after the earlier site's index) and the category filter shared by the grid and the list ---------- */
const wlist = $('#wlist'), catsEl = $('#cats'), wlPrev = $('#wlPrev'), CL = AR ? 'ar' : 'en';
const typeOf = (p) => (X(p).kind || '').split('·').map((s) => s.replace(/\s*\d{4}(\s*[–-]\s*\d{4})?/, '').trim()).filter(Boolean).join(' · ');
const yearOf = (p) => { const m = (X(p).kind || '').match(/\d{4}(\s*[–-]\s*\d{4})?(?!.*\d{4})/); return m ? m[0] : '—'; };
wlist.innerHTML = `<div class="wl-hd" aria-hidden="true"><span>${esc(T('kHProj'))}</span><span>${esc(T('kHType'))}</span><span>${esc(T('kHCat'))}</span><span>${esc(T('kHYear'))}</span><span></span></div>` +
  list.map((p, i) => `<a class="wl-r" href="${href(p)}" data-i="${i}"><b class="wl-t">${esc(X(p).title)}</b><span class="wl-k">${esc(typeOf(p))}</span><span class="wl-c">${catsOf(p)}</span><span class="wl-y" dir="ltr">${esc(yearOf(p))}</span><span class="wl-go" aria-hidden="true">${AR ? '↖' : '↗'}</span></a>`).join('') +
  `<p class="wl-none" hidden>${esc(T('kNone'))}</p>`;
wlPrev.innerHTML = list.map((p) => `<img src="${small(p.img)}" alt="" decoding="async" loading="lazy">`).join('');
const rowsL = $$('.wl-r', wlist), itemsG = $$('#track li'), prevImgs = [...wlPrev.children];

/* categories: only those the shown projects actually use, each with its count */
let cat = 'all'; try { cat = sessionStorage.getItem('k-cat') || 'all'; } catch (e) {}
const used = Object.keys(CATS).filter((k) => list.some((p) => (p.cats || []).includes(k)));
if (cat !== 'all' && !used.includes(cat)) cat = 'all';
catsEl.innerHTML = ['all', ...used].map((k) => `<button type="button" data-k="${k}" aria-pressed="${k === cat}">${esc(k === 'all' ? T('kAllC') : CATS[k][CL])}<sup dir="ltr">${k === 'all' ? list.length : list.filter((p) => p.cats.includes(k)).length}</sup></button>`).join('');
const hit = (i) => cat === 'all' || (list[i].cats || []).includes(cat);
window.__kHit = hit;
const ringOff = () => { if (!built) return; const k = deckNow(); if (k.join() === deck.join()) return; built = false; buildRing(); rot = tgt = Math.round(tgt / STEP) * STEP; front = -1; draw(); hLastP = -1; };
window.__kOff = ringOff;
const setCat = (k, anim = true) => { cat = k; try { sessionStorage.setItem('k-cat', k); } catch (e) {}
  $$('button', catsEl).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
  itemsG.forEach((li) => { li.hidden = !hit(+li.dataset.i); }); rowsL.forEach((r) => { r.hidden = !hit(+r.dataset.i); });
  $('.wl-none', wlist).hidden = rowsL.some((r) => !r.hidden);
  if (anim && !CALM) { const box = shelf.dataset.mode === 'list' ? rowsL : itemsG;
    box.filter((el) => !el.hidden).slice(0, 12).forEach((el, n) => el.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)', delay: n * 35, fill: 'backwards' })); }
  ringOff();
  if (window.__kj) window.__kj(); if (window.KS) KS.play('swap'); if (window.__kw) window.__kw(); };
catsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.dataset.k === cat) return;
  if (shelf.dataset.mode === 'grid' && !body.classList.contains('morph')) KM.swap((vt) => setCat(b.dataset.k, !vt), picsNow); else setCat(b.dataset.k); });
setCat(cat, false);

/* the grid as justified rows: every row runs the full width, its pictures share one height and keep their own proportions.
   Under 640px each picture takes the whole width at its own shape. Widths are whole pixels, the last in a row takes the rest. */
const justify = () => {
  if (shelf.dataset.mode !== 'grid') { itemsG.forEach((li) => { li.style.width = li.style.height = ''; }); return; }
  const cs = getComputedStyle(track), W = track.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  if (W < 50) return;
  const G = innerWidth < 760 ? 8 : 12, T = Math.max(210, Math.min(340, innerWidth * .21));
  const vis = itemsG.filter((li) => !li.hidden), ratio = (li) => { const im = li.querySelector('img'); return im && im.naturalWidth ? im.naturalWidth / im.naturalHeight : 1.4; };
  const put = (li, w, h) => { li.style.width = w + 'px'; li.style.height = h + 'px'; };
  if (innerWidth < 640) { vis.forEach((li) => put(li, Math.floor(W), Math.round(W / ratio(li)))); return; }
  let row = [], sum = 0;
  const close = (last) => { if (!row.length) return; const gaps = G * (row.length - 1);
    let h = (W - gaps) / sum; if (last && h > T * 1.25) h = T;   /* a short last row keeps the usual height instead of blowing up */
    h = Math.round(h); let used = 0;
    row.forEach(([li, r], n) => { const w = n === row.length - 1 && !(last && h === T) ? Math.floor(W - gaps - used) : Math.floor(r * h); used += w; put(li, w, h); });
    row = []; sum = 0; };
  vis.forEach((li) => { const r = ratio(li); row.push([li, r]); sum += r; if (sum * T + G * (row.length - 1) >= W) close(false); });
  close(true); };
window.__kj = justify;
let jRaf = 0; const jSoon = () => { if (!jRaf) jRaf = requestAnimationFrame(() => { jRaf = 0; justify(); }); };
addEventListener('resize', jSoon);
itemsG.forEach((li) => { const im = li.querySelector('img'); if (im && !im.complete) im.addEventListener('load', jSoon, { once: true }); });
justify();

/* grid pictures behave like the carousel's cards: they lean toward the pointer, lift, push the picture in, slide their name down from the top,
   and the cursor becomes the Open disc (the lean and the disc reuse the carousel's own state above) */
const gridA = (e) => (shelf.dataset.mode === 'grid' && e.pointerType === 'mouse') ? e.target.closest('#track a') : null;
track.addEventListener('pointermove', (e) => { const a = gridA(e); CB.tx = e.clientX; CB.ty = e.clientY; if (!CB.on) { CB.x = CB.tx; CB.y = CB.ty; }
  const on = !!a && !G2.on; if (on !== CB.on) { CB.on = on; curB.classList.toggle('on', on); }
  if (a && !CALM) { const b = a.getBoundingClientRect(), v = TL.get(a) || { x: 0, y: 0, tx: 0, ty: 0 };
    v.ty = ((e.clientX - b.left) / b.width - .5) * 14; v.tx = ((e.clientY - b.top) / b.height - .5) * -14; TL.set(a, v); }
  cbGo(); });
track.addEventListener('pointerout', (e) => { const a = e.target.closest('#track a'); if (!a || (e.relatedTarget && a.contains(e.relatedTarget))) return;
  const v = TL.get(a); if (v) { v.tx = 0; v.ty = 0; }
  if (!(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('#track a'))) { CB.on = false; curB.classList.remove('on'); } cbGo(); });

/* the index preview: a picture that trails the pointer, leaning with its speed, and cross-fades with a soft blur */
const PV = { x: 0, y: 0, tx: 0, ty: 0, on: false, cur: -1, raf: 0 };
const pvTick = () => { const vx = PV.tx - PV.x; PV.x += vx * .16; PV.y += (PV.ty - PV.y) * .16;
  wlPrev.style.transform = `translate3d(${PV.x + (AR ? -260 : 28)}px, ${PV.y - 110}px, 0) rotate(${Math.max(-8, Math.min(8, vx * .06))}deg)`;
  PV.raf = PV.on || Math.abs(vx) > .5 ? requestAnimationFrame(pvTick) : 0; };
wlist.addEventListener('pointerover', (e) => { const r = e.target.closest('.wl-r'); if (!r || e.pointerType !== 'mouse' || innerWidth < 900) return;
  if (!PV.on) { PV.x = PV.tx = e.clientX; PV.y = PV.ty = e.clientY; } PV.on = true; wlPrev.classList.add('on');
  const i = +r.dataset.i; if (i !== PV.cur) { PV.cur = i; prevImgs.forEach((im) => im.classList.remove('was')); prevImgs.forEach((im) => { if (im.classList.contains('on')) { im.classList.remove('on'); im.classList.add('was'); } }); prevImgs[i].classList.add('on'); snd(2200, .018, .014); }
  if (!PV.raf) PV.raf = requestAnimationFrame(pvTick); });
wlist.addEventListener('pointermove', (e) => { PV.tx = e.clientX; PV.ty = e.clientY; });
const pvOff = () => { PV.on = false; wlPrev.classList.remove('on'); };
wlist.addEventListener('pointerleave', pvOff); addEventListener('scroll', () => { if (PV.on && !wlist.matches(':hover')) pvOff(); }, { passive: true });


/* ---------- the sidebar's fields open the grid with that category ---------- */
document.addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (!b) return;
  if (innerWidth < 1100) setSb(false); if (body.dataset.v !== 'work') go('work', true);
  mode('grid'); setCat(b.dataset.cat);
  requestAnimationFrame(() => requestAnimationFrame(() => { const y = FX && HL0 ? HL0.top + HL0.span : shelf.getBoundingClientRect().top + scrollY - 90; scrollTo({ top: y, behavior: CALM ? 'auto' : 'smooth' }); })); });
/* grid pictures keep their own proportions, so the landing spots are measured again as each one arrives */
let imT = 0; $$('#track img').forEach((im) => { if (!im.complete) im.addEventListener('load', () => { clearTimeout(imT); imT = setTimeout(() => window.__kw && window.__kw(), 120); }, { once: true }); });


/* ---------- the profile photo grows into the About card: the round crop opens out into the card's portrait, then the rest of the card arrives ---------- */
{ const av = $('.top .av'); let busy = false;
  if (av) av.addEventListener('click', async (e) => { if (CALM || e.metaKey || e.ctrlKey || body.dataset.v === 'about') return;
    e.preventDefault(); e.stopPropagation(); if (busy) return; busy = true;
    const a = av.getBoundingClientRect(), fly = document.createElement('div'), card = $('#idc .gc-ph img'), im = new Image(); fly.className = 'av-fly'; im.alt = ''; im.src = (card && card.currentSrc) || 'assets/portrait-520.webp';
    await im.decode().catch(() => {}); fly.append(im);
    go('about', true); const ph = $('#idc .gc-ph'), gc = $('#idc .gc'); if (!ph) { busy = false; return; }
    /* where the portrait will rest: its box now, less whatever the view's own entrance is still shifting it by */
    const r = ph.getBoundingClientRect(); let dy = 0; for (let el = ph; el && el !== body; el = el.parentElement) { const t = getComputedStyle(el).transform; if (t !== 'none' && el !== gc) dy += new DOMMatrixReadOnly(t).m42; }
    const w = r.width, H = r.height, x = r.left, y = r.top - dy, rad = Math.max(0, parseFloat(getComputedStyle(ph.parentElement).borderTopLeftRadius) - 2) || 0;
    /* the flyer is the finished portrait at its finished size. It starts as a round crop of the face, scaled down onto the profile photo; only its transform and clip change */
    const d = H * .62, cx = w * .52 - d / 2, cy = H * .02, k = a.width / d;
    fly.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${H}px`;
    const from = { transform: `translate(${a.left - x - cx * k}px, ${a.top - y - cy * k}px) scale(${k})`, clipPath: `inset(${cy}px ${w - cx - d}px ${H - cy - d}px ${cx}px round ${d / 2}px ${d / 2}px ${d / 2}px ${d / 2}px)` };
    fly.style.transform = from.transform; fly.style.clipPath = from.clipPath; body.append(fly); ph.style.visibility = 'hidden'; gc.style.opacity = '0';
    /* two frames for the About page to lay itself out, so its first, heavy frame is not part of the movement */
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const E = 'cubic-bezier(.65,0,.35,1)', D = 700; gc.style.opacity = '';
      gc.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: D * .5, easing: 'ease-out', fill: 'backwards' });
      $('.gc-who', gc).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: D + 110, easing: 'ease-in-out', fill: 'backwards' });   /* the name waits for the photo to land */
      fly.animate([from, { transform: 'none', clipPath: `inset(0px 0px 0px 0px round ${rad}px ${rad}px 0px 0px)` }], { duration: D, easing: E, fill: 'forwards' });
      /* landed: the real portrait is under it, pixel for pixel, so fading the flyer only brings up the name and the shade on top */
      setTimeout(() => { ph.style.visibility = ''; fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => { fly.remove(); busy = false; }; }, D + 110); })); }, true); }

arrows();

/* ---------- opening a project: the clicked card carries the transition name, so it glides into the middle of the project
   page (home5.css, case6.css); coming back, the card of the project just left takes it again, if it is on screen ---------- */
const VT = 'pcard';
document.addEventListener('click', (e) => { const a = e.target.closest('#ringCam a[data-i], #track li a'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  $$('[style*="view-transition-name"]').forEach((el) => { el.style.viewTransitionName = ''; });
  (a.querySelector('.im') || a).style.viewTransitionName = VT; });
addEventListener('pageshow', () => { $$('#ringCam a, #track .im').forEach((el) => { el.style.viewTransitionName = ''; }); });   /* back from the cache: no stale name */
/* closing a project (its ✕ or "back to all work") lands back on Selected work, not the hero: the page opens already scrolled
   to the shelf, the ring turned so that project faces front (in the grid, its cell in view), and that card takes the name so
   the cover glides back into it */
let backId = ''; try { if (sessionStorage.getItem('k-back')) { backId = sessionStorage.getItem('k-from') || ''; sessionStorage.removeItem('k-back'); sessionStorage.removeItem('k-from'); } } catch (er) {}
let backEl = null;
if (backId && body.dataset.v === 'work') {
  /* nothing else moves while the cover glides back: no entrance fades on the page, and the ring holds still until it lands */
  root.classList.add('vtb'); hold = true; let rel = () => { hold = false; rel = () => {}; };
  addEventListener('pagereveal', (e) => { if (e.viewTransition) e.viewTransition.finished.finally(() => setTimeout(rel, 250)); else rel(); }, { once: true }); setTimeout(() => rel(), 2500);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const href = 'work/' + backId + '/', md = shelf.dataset.mode;
  if (FX) hLayout();
  if (md === 'ring') { if (!built) buildRing(); const k = [...cam.children].findIndex((a) => a.getAttribute('href') === href);
    if (k >= 0) { rot = tgt = DIR * k * STEP; } }
  const y = FX && HL0 ? HL0.top + HL0.span : shelf.getBoundingClientRect().top + scrollY - 90;
  scrollTo({ top: y, behavior: 'instant' }); hLastP = -1; if (FX) hFrame(); if (md === 'ring') { front = -1; draw(); }
  const card = md === 'ring' ? [...cam.children].find((a) => a.getAttribute('href') === href)
    : md === 'grid' ? $(`#track li a[href="${href}"]`) : $(`#wlist a[href="${href}"]`);
  if (card && md !== 'ring') { const r = card.getBoundingClientRect(); if (r.bottom > innerHeight - 40 || r.top < 80) scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: 'instant' }); }
  backEl = card ? (card.querySelector('.im') || card) : null; }
addEventListener('pagereveal', (e) => { if (!e.viewTransition || !backEl) return; const el = backEl; backEl = null;
  el.style.viewTransitionName = VT; e.viewTransition.finished.finally(() => { el.style.viewTransitionName = ''; }); });
})();

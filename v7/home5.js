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
const PRE = AR ? 'ar/' : '';   /* the Arabic pages live under ar/, and links resolve from the site root */
const href = (p) => (p.caseId ? PRE + 'work/' + p.caseId + '/' : (p.href || PRE + 'work.html'));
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
  const U = UNIVERSE[KU.get()], l1 = mk('span', 'sub-l', U ? U.line[AR ? 1 : 0] : T('kHeroSub')), l2 = mk('span', 'sub-l');
  l2.append(T('kHeroNow') + ' ', co(), ' ', mk('span', 'sub-gap', '|'), ' ', mk('span', 'sub-ma', T('kHeroEdu')));
  p.append(l1, l2); } }
/* beside my photo in the bar: where I am and, under it, that I am open to work (content/now.md); a press on that goes down to the contact section */
{ const N = window.NOW || {}, st = document.createElement('div'); st.className = 'av-st'; const l = document.createElement('span'); l.textContent = (AR && N.place_ar) || N.place || T('kHeroBase'); st.append(l);
  if (N.open_to_work) { const o = document.createElement('a'), d = document.createElement('i'); o.className = 'ow'; o.href = '#contact'; d.className = 'ow-d'; o.append(d, T('kHeroOpen')); st.append(o); }
  $('.top .av').after(st); }
$$('[data-i18n-label]').forEach((el) => { const v = T(el.dataset.i18nLabel); if (typeof v === 'string') el.setAttribute('aria-label', v); });

/* ---------- the shelf: projects with a picture first, the rest after ---------- */
/* the home page shows four fields only; a project in none of them lives in the archive (work.html), which keeps every field.
   Seen through a universe (cc-boot.js, projects-data.js) it shows that universe's fields, its own projects first. */
let ORDER, HOME, list; const atHome = (p) => (p.cats || []).some((c) => HOME.includes(c));
const deal = () => { const U = UNIVERSE[KU.get()]; HOME = U ? U.home : ['graphic', 'multimedia', 'uiux', 'coding']; ORDER = (U ? U.first : ['imet', 'sensors', 'bahrain', 'bauhausifier', 'dessau', 'a2o']).filter((s) => { const p = P(s); return p && p.img; });
  list = [...ORDER.map(P), ...ALL_PROJECTS.filter((p) => !ORDER.includes(p.slug) && p.img)].filter((p) => p && atHome(p)); }; deal();
const catsOf = (p) => HOME.filter((c) => (p.cats || []).includes(c)).map((c) => esc(CATS[c][AR ? 'ar' : 'en'])).join(' · ');
const dealGrid = () => { $('#track').innerHTML = list.map((p, i) => `<li style="--i:${i}" data-i="${i}"><a href="${href(p)}" aria-label="${esc(X(p).title)}"><div class="im"><img src="${small(p.img)}" alt="" decoding="async" loading="lazy"><span class="pill" aria-hidden="true">${esc(X(p).title)}${year(p) ? ` <i dir="ltr">${year(p)}</i>` : ''}</span></div>
  <p class="cap"><b>${esc(X(p).title)}</b><span dir="ltr">${year(p)}</span></p><p class="cc">${catsOf(p)}</p></a></li>`).join(''); }; dealGrid();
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
/* ---------- the row: the projects as one line of big cards (the idea is from luissoma.com). The page's own scroll carries it: after the
   hero the stage stays pinned and the row moves sideways, card by card; on a phone the same cards stand in a column and scroll with the
   page. Each card leafs through a few of its project's own pictures. ---------- */
const ring = $('#ring'), cam = $('#ringCam'), spacer = $('.hero-sp');
const REEL = { imet: ['imet-4', 'imet-3', 'imet-8'], bahrain: ['bahrain-pavilion-11', 'bahrain-pavilion-9'], bauhausifier: ['bauhausifier-3', 'bauhausifier-5'], biomorphic: ['biomorphic-shell-6', 'biomorphic-shell-3', 'biomorphic-shell-2'],
  pottery: ['parametric-pottery-3', 'parametric-pottery-6'], holodeck: ['holodeck-dessau-4', 'holodeck-dessau-2'], desscover: ['desscover-3', 'desscover-4'], eons: ['eons-1', 'eons-6'], fineline: ['fine-line-5', 'fine-line-3'] };
const SPX = .8;   /* page scrolled for one pixel of row */
let CH = [], CY = [], deck = [], N = 0, cw = 900, ch = 560, GAP = 14, PAD = 40, RW = 1440, travel = 0, pos = 0, tgt = 0, vel = 0, col = false, built = false, raf = 0, last = 0, hold = false, front = 0, rdrag = null;
const deckNow = () => { const h = window.__kHit && shelf.dataset.mode === 'ring' ? window.__kHit : null, all = list.map((_, i) => i), sub = all.filter((i) => !h || h(i)); return sub.length ? sub : all; };
const buildRing = () => { if (built) return; built = true; deck = deckNow(); N = deck.length; const big = innerWidth >= 760 && Math.min((innerHeight - 384) * 1.62, innerWidth * .78) * (devicePixelRatio || 1) > 1000;   /* the large file only where the card shows more than the small one has */
  cam.innerHTML = deck.map((i, n) => { const p = list[i], m = (X(p).kind || '').match(/\d{4}(\s*[–-]\s*\d{4})?(?!.*\d{4})/), y = m ? m[0] : '', src = (f) => (big ? f : small(f)), more = (REEL[p.slug] || []).map((f) => `img/${f}.webp`).filter((f) => f !== p.img);
    return `<a${innerWidth >= 760 || !(REEL[p.slug] || []).length ? '' : ' class="tall"'} href="${href(p)}" data-i="${i}" data-slug="${p.slug}" aria-label="${esc(X(p).title)}${y ? ', ' + esc(y) : ''}"><span class="rc"><span class="rp"><img class="on" src="${src(p.img)}" alt="" decoding="async"${n > 2 ? ' loading="lazy"' : ''} draggable="false">${more.map((f) => `<img data-src="${src(f)}" alt="" decoding="async" draggable="false">`).join('')}</span>
      <span class="pill" aria-hidden="true">${esc(X(p).title)}${y ? ` <i dir="ltr">${esc(y)}</i>` : ''}</span></span><span class="cd" aria-hidden="true">${esc(X(p).desc || '')}</span></a>`; }).join('');
  if (window.__ksv) window.__ksv(); sizeRing(); near(); };   /* the shortlist stars, as on the grid (shortlist.js) */
/* on a phone a card is out of focus until it has come well into the window */
const nearO = CALM ? null : new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('near'); nearO.unobserve(e.target); } }), { rootMargin: '0px 0px -20% 0px' }), near = () => { if (nearO) [...cam.children].forEach((a) => nearO.observe(a)); };
const rowOn = () => shelf.dataset.mode === 'ring' && !col && !CALM;   /* pinned, and moved by the scroll */
const sizeRing = () => { if (!built) return; const W = innerWidth, H = innerHeight, st = $('#stage').getBoundingClientRect(), mo = ring.style.transform; ring.style.transform = 'none'; const rb = ring.getBoundingClientRect(); ring.style.transform = mo;
  col = W < 760; RW = ring.clientWidth || W; PAD = parseFloat(getComputedStyle($('.head')).paddingLeft) || 40;
  /* a phone's column: photographs stand tall, a drawing, a logo or an interface lies in its own shape, so nothing of it is cut away */
  if (col) { cw = RW - PAD * 2; GAP = 132; travel = 0; let y = 0; CH = [...cam.children].map((a) => Math.round(a.classList.contains('tall') ? Math.min(cw * 1.25, H * .68) : cw / 1.5)); ch = CH[0] || cw; CY = CH.map((h) => { const c = y + h / 2 - ch / 2; y += h + GAP; return c; }); CY.end = y; }
  else { const top = rb.width ? rb.top - st.top : 230; ch = Math.round(Math.min(Math.max(250, H - top - 154), RW * .5)); cw = Math.round(Math.min(ch * 1.62, RW * .78)); GAP = 14; travel = Math.max(0, PAD * 2 + N * cw + (N - 1) * GAP - RW); }
  ring.style.clipPath = ''; ring.style.setProperty('--cw', cw + 'px'); ring.style.setProperty('--ch', ch + 'px'); ring.style.setProperty('--rh', (col ? CY.end - 40 : ch) + 'px'); [...cam.children].forEach((a, i) => (col ? a.style.setProperty('--ch', CH[i] + 'px') : a.style.removeProperty('--ch')));
  spacer.style.height = rowOn() ? `calc(90svh + ${Math.round(travel * SPX)}px)` : ''; draw(); };
const rowX = (n) => DIR * (PAD + cw / 2 + n * (cw + GAP) - RW / 2 - pos), rowY = (n) => CY[n] || 0;
const rowPos = (n) => Math.min(travel, Math.max(0, PAD + cw / 2 + n * (cw + GAP) - RW / 2));   /* where the row stands with card n in the middle */
/* the cards are dug out of the sand by the scroll: the one in front stands free and straight, the ones beside it lean away and are buried deeper the further
   off they are (sand.js heaps the sand on them and lets it run off as they rise). The pointer pulls a buried one part of the way out */
const DEEP = .24, UP = []; let upI = -1, upRaf = 0, upT = 0;
const dig = (d) => { const v = Math.min(1, Math.max(0, (Math.abs(d) - .3) / .7)); return v * v * (3 - 2 * v); };
const pose = (n, k = 1) => { if (!window.KSand || !KSand.up || col || shelf.dataset.mode !== 'ring') return ''; const d = DIR * rowX(n) / (cw + GAP), s = dig(d) * (1 - .6 * (UP[n] || 0)) * k; if (s < .001) return '';
  return ` translateY(${(s * ch * DEEP + ch / 2).toFixed(2)}px) rotate(${(DIR * s * (Math.sign(d) * 3.2 + Math.sin(n * 2.4) * .8)).toFixed(3)}deg) translateY(${-ch / 2}px)`; };
const upTick = (t) => { const dt = Math.min(50, t - upT); upT = t; let busy = false; for (let i = 0; i < N; i++) { const g = i === upI ? 1 : 0, u = UP[i] || 0; if (u === g) continue; UP[i] = Math.abs(g - u) < .004 ? g : u + (g - u) * (1 - Math.exp(-dt / 150)); busy = true; } if (busy) draw(); upRaf = busy ? requestAnimationFrame(upTick) : 0; };
const upGo = (i) => { if (i === upI) return; upI = i; if (!upRaf && !CALM) { upT = performance.now(); upRaf = requestAnimationFrame(upTick); } };
cam.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') upGo([...cam.children].indexOf(e.target.closest('a'))); }); cam.addEventListener('pointerleave', () => upGo(-1));
addEventListener('k-sand', () => draw());
const draw = () => { if (!built || CALM) return; if (body.classList.contains('morph')) { hFrame(true); return; }
  $$('a', cam).forEach((a, i) => { a.style.transform = col ? `translate3d(0, ${rowY(i)}px, 0)` : `translate3d(${rowX(i)}px, 0, 0)${pose(i)}`; a.style.opacity = ''; a.style.visibility = ''; a.tabIndex = 0; });
  const f = col ? front : Math.max(0, Math.min(N - 1, Math.round((pos + RW / 2 - PAD - cw / 2) / (cw + GAP))));
  ahead(); if (f !== front) { if (rdrag && window.__ktick) window.__ktick(); front = f; } };
const rowGoal = () => (rowOn() && HL0 ? Math.min(travel, Math.max(0, (scrollY - HL0.top - HL0.span) / SPX)) : 0);
let stageOn = true;   /* off screen the row stops altogether */
const tick = (t) => { raf = 0; if (!stageOn || CALM) { last = 0; return; } const dt = Math.max(1, Math.min(50, t - (last || t - 16))); last = t; tgt = rowGoal();
  const d = tgt - pos, was = pos; if (Math.abs(d) < .3) pos = tgt; else pos += d * (1 - Math.exp(-dt / 85)); vel = (pos - was) / dt * 16.7;
  if (pos !== was) draw(); if (pos !== tgt) raf = requestAnimationFrame(tick); else { last = 0; vel = 0; } };
const ringOn = (on) => { cancelAnimationFrame(raf); raf = 0; last = 0; if (on) { buildRing(); draw(); raf = requestAnimationFrame(tick); } };
addEventListener('scroll', () => { if (built && !raf && rowOn() && body.dataset.v === 'work') raf = requestAnimationFrame(tick); }, { passive: true });
new IntersectionObserver((en) => { stageOn = en[0].isIntersecting; if (stageOn && !raf && document.body.dataset.v === 'work' && (shelf.dataset.mode === 'ring' || document.body.classList.contains('morph'))) ringOn(true); }).observe($('#stage'));
/* the scroll that brings card n to the middle */
const rowAt = (n) => { n = Math.max(0, Math.min(N - 1, n)); if (rowOn()) return HL0.top + HL0.span + rowPos(n) * SPX; const r = cam.children[n].getBoundingClientRect(); return scrollY + r.top + r.height / 2 - innerHeight / 2; };
const ringStep = (d) => { if (CALM) { ring.scrollBy({ left: d * DIR * (cw + GAP), top: 0 }); return; }
  let n = front; if (col) { let b = 1e9; [...cam.children].forEach((a, i) => { const r = a.getBoundingClientRect(), q = Math.abs(r.top + r.height / 2 - innerHeight / 2); if (q < b) { b = q; n = i; } }); }
  glide(rowAt(n + d), 760, true); };
/* reached by key: the row (or the page) brings the card in */
ring.addEventListener('focusin', (e) => { const a = e.target.closest('a[data-i]'); if (!a || CALM || !HL0 || !a.matches(':focus-visible') || body.classList.contains('morph')) return; const n = [...cam.children].indexOf(a); if (rowOn()) glide(rowAt(n), 520, true); });
/* pulled sideways by hand: the pull becomes page scroll, so the row has one position and one only */
ring.addEventListener('pointerdown', (e) => { if (e.button || !rowOn() || body.classList.contains('morph')) return; rdrag = { x: e.clientX, y: scrollY, moved: false, id: e.pointerId }; });
addEventListener('pointermove', (e) => { if (!rdrag || e.pointerId !== rdrag.id) return; const dx = e.clientX - rdrag.x;
  if (Math.abs(dx) > 5 && !rdrag.moved) { rdrag.moved = true; ring.classList.add('drag'); } if (rdrag.moved) scrollTo({ top: Math.max(HL0.top + HL0.span, Math.min(HL0.top + HL0.span + travel * SPX, rdrag.y - dx * DIR * SPX * 1.15)), behavior: 'instant' }); });
const endRing = () => { if (!rdrag) return; if (rdrag.moved) {
  const kill = (ev) => { ev.preventDefault(); ev.stopPropagation(); }; ring.addEventListener('click', kill, { capture: true, once: true }); setTimeout(() => ring.removeEventListener('click', kill, true), 60); }
  rdrag = null; ring.classList.remove('drag'); };
addEventListener('pointerup', endRing); addEventListener('pointercancel', endRing);
ring.addEventListener('wheel', (e) => { if (rowOn() && !body.classList.contains('morph') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); scrollBy({ top: e.deltaX * DIR * SPX, behavior: 'instant' }); } }, { passive: false });
addEventListener('resize', sizeRing);
/* the covers just ahead of where the row stands are fetched as it moves, so it never shows an empty card and never fetches one nobody goes to */
let settled = false; function ahead() { if (!settled || !built || col) return;   /* a phone's column is left to the browser: it fetches a screen or two ahead */
  const w = cw + GAP, at = (x) => (x + RW / 2 - PAD - cw / 2) / w, a = Math.floor(Math.min(at(pos), at(tgt))) - 1, b = Math.ceil(Math.max(at(pos), at(tgt))) + 3; if (ahead.a === a && ahead.b === b && ahead.d === deck) return; ahead.a = a; ahead.b = b; ahead.d = deck;
  for (let i = Math.max(0, a); i <= Math.min(N - 1, b); i++) { const im = cam.children[i] && cam.children[i].querySelector('.rp img[loading]'); if (im) im.removeAttribute('loading'); } }
addEventListener('load', () => setTimeout(() => { settled = true; ahead(); }, 900)); addEventListener('k-list', () => setTimeout(ahead, 100));
/* the pictures: every couple of seconds one of the cards in view turns to its next one */
let leaf = 0; if (!CALM) setInterval(() => { if (!built || !stageOn || document.hidden || body.dataset.v !== 'work' || body.classList.contains('playing') || !(shelf.dataset.mode === 'ring' || body.classList.contains('morph'))) return;
  const on = [...cam.children].filter((a) => { if (a.querySelectorAll('.rp img').length < 2 || a.style.visibility === 'hidden') return false; const r = a.getBoundingClientRect(); return r.right > 40 && r.left < innerWidth - 40 && r.bottom > 60 && r.top < innerHeight - 40; }); if (!on.length) return;
  const a = on[leaf++ % on.length], im = [...a.querySelectorAll('.rp img')], k = im.findIndex((x) => x.classList.contains('on')), nx = im[(k + 1) % im.length]; if (nx.dataset.src) { if (body.classList.contains('morph')) return;   /* behind the hero they are out of focus: not worth a download */ nx.src = nx.dataset.src; nx.removeAttribute('data-src'); }
  (nx.decode ? nx.decode() : Promise.resolve()).then(() => { im.forEach((x) => x.classList.remove('was')); if (k >= 0) im[k].classList.replace('on', 'was'); nx.classList.add('on'); }).catch(() => {}); }, 2100);
const mode = (m) => { if (!['ring', 'grid', 'list'].includes(m)) m = 'ring'; shelf.dataset.mode = m; body.dataset.mode = m;
  ['Ring', 'Grid', 'List'].forEach((k) => $('#m' + k).setAttribute('aria-pressed', m === k.toLowerCase()));
  try { sessionStorage.setItem('k-mode', m); } catch (e) {} if (window.__kOff) window.__kOff(); if (built) sizeRing(); ringOn(body.dataset.v === 'work' && (m === 'ring' || body.classList.contains('morph'))); if (window.__kw) window.__kw(); arrows(); if (window.__kj) window.__kj(); };
/* switching views: every picture on screen glides from its place in one view to its place in the other (motion.js); the list has no pictures, so its rows rise in */
const picsNow = () => shelf.dataset.mode === 'ring' ? $$('a[data-i]', cam).filter((a) => a.style.visibility !== 'hidden' && +a.style.opacity > .3).map((a) => [list[a.dataset.i].slug, a])
  : shelf.dataset.mode === 'grid' ? $$('#track li:not([hidden])').map((li) => [list[li.dataset.i].slug, li.querySelector('.im')]) : [];
const toMode = (m) => { if (m === shelf.dataset.mode) return; const y = HL0 ? Math.min(scrollY, HL0.top + HL0.span) : scrollY; if (body.classList.contains('morph')) return mode(m);
  KM.swap(() => { mode(m); void document.body.offsetHeight; scrollTo({ top: y, behavior: 'instant' }); if (m === 'ring') { pos = 0; draw(); } if (m === 'list' && !CALM) $$('.wl-r:not([hidden])', shelf).slice(0, 12).forEach((el, n) => el.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)', delay: n * 35, fill: 'backwards' })); }, picsNow); };
$('#mList').addEventListener('click', () => toMode('list')); /* the grid takes its shape from its pictures, so they are there before it opens */
const gridPics = () => { const im = $$('#track img[loading]'); im.forEach((x) => x.removeAttribute('loading')); return Promise.race([Promise.all($$('#track li:not([hidden]) img').slice(0, 9).map((x) => x.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 1200))]); };
$('#mGrid').addEventListener('pointerenter', gridPics, { once: true }); $('#mGrid').addEventListener('click', () => { if (shelf.dataset.mode !== 'grid') gridPics().then(() => toMode('grid')); }); $('#mRing').addEventListener('click', () => toMode('ring'));
{ let m = 'ring'; try { m = sessionStorage.getItem('k-mode') || 'ring'; } catch (e) {} mode(m); }

/* ---------- the hero: my name, what I do and where, set on the upper edge of a row of cards that is still dark and out of focus. Scrolling
   sends the words out of focus and brings the cards in: they sharpen, take their colour and grow into the row under "Selected work", while the
   dots of the name pour down and become the line under it. Read from scrollY, so nothing is measured mid-move. ---------- */
const hero = $('#hero'), heroTx = $('#heroTx'), headEl = $('.head'), heroSp = $('.hero-sp');
const FX = !CALM; if (FX) body.classList.add('fx', 'morph');
/* the opening plays when someone arrives, not when they come back from a page of the site */
let sameSite = false; try { sameSite = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
/* and only the first time: whoever comes again finds the words already there */
let came = false; try { came = localStorage.getItem('k-came') === '1'; localStorage.setItem('k-came', '1'); } catch (e) {}
const fromVoid = !!(window.KFly && KFly.under);
const OPEN = FX && !sameSite && !fromVoid && !location.hash && scrollY < 8 && !root.classList.contains('fromv') && !came; if (OPEN) { body.classList.add('opening'); setTimeout(() => body.classList.replace('opening', 'opened'), 2700); } else if (came) body.classList.add('opened');
/* on arrival the view does not fade in on top of that; it does again when one comes back to it from another view */
if (OPEN || came) { const w = $('#v-work'); if (w) { w.style.animation = 'none'; new MutationObserver((_, o) => { if (body.dataset.v !== 'work') { w.style.animation = ''; o.disconnect(); } }).observe(body, { attributes: true, attributeFilter: ['data-v'] }); } }
$('#headSub').textContent = T('kHeadSub').replace('{n}', list.length);
let HL0 = null, hRaf = 0, hLastP = -1, hE = 0;
const ease = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/* every card has two poses, both plain translate and scale: small on the hero's row, and its place in the row, the grid or the list */
const hLayout = () => { if (!FX) return; buildRing(); const had = body.classList.contains('morph'); body.classList.add('morph'); HL0 = null;
  ring.style.transform = ''; sizeRing(); const H = innerHeight, md = shelf.dataset.mode;
  const sb = $('#stage').getBoundingClientRect(), rb = ring.getBoundingClientRect();
  let top = 0; for (let el = hero; el; el = el.offsetParent) top += el.offsetTop;
  const h0 = col ? ch : H * .455, y0 = H * (col ? .76 : .53);
  HL0 = { top, span: heroSp.offsetHeight - (rowOn() ? Math.round(travel * SPX) : 0), ox: rb.left + rb.width / 2, oy: rb.top + ch / 2 - sb.top, s0: h0 / ch, hy: y0 + h0 / 2 };
  const c0x = rb.left + rb.width / 2, c0y = rb.top + ch / 2;
  HL0.tg = md === 'ring' ? null : list.map((_, i) => {
    const el = md === 'grid' ? $(`#track li[data-i="${i}"] .im`) : $(`#wlist .wl-r[data-i="${i}"]`);
    if (!el || el.closest('[hidden]')) return null; const r = el.getBoundingClientRect();
    if (md === 'grid') return { x: r.left + r.width / 2 - c0x, y: r.top + r.height / 2 - c0y, s: r.width / cw };
    const th = Math.min(r.height * .8, 60), tw = th * 1.6;            /* a list row: the card settles as a small thumbnail at the row's start */
    return { x: (AR ? r.right - tw / 2 : r.left + tw / 2) - c0x, y: r.top + r.height / 2 - c0y, s: tw / cw }; });
  HL0.md = md; pos = tgt = rowGoal();
  if (!had) body.classList.remove('morph'); hFrame(true); if (!body.classList.contains('morph')) draw(); if (window.__kd) window.__kd(); };
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t;
/* ---------- the focus pull: at the top of the page the greeting is sharp and the work behind it is soft, dim and nearly grey, like the far
   end of a room; the first part of the scroll turns the lens to the work. Until it is sharp the cards take no notice of the pointer; reaching one by key looks ahead. ---------- */
let foc = -1, focTo = 0, focPk = 0, focRaf = 0, focT = 0;
const focSet = () => { const k = 1 - foc; ring.classList.toggle('soft', k > .03); ring.style.filter = k < .004 ? '' : `blur(${(k * (innerWidth < 760 ? 9 : 15)).toFixed(2)}px) saturate(${(1 - k * .8).toFixed(3)}) opacity(${(1 - k * .6).toFixed(3)})`; };
const focGoal = () => { const x = Math.min(1, focTo / .62), s = x * x * (3 - 2 * x); return Math.max(s, focPk && !body.matches('.playing, .mazing, .stacking') ? .8 : 0); };
const focTick = (now) => { const dt = Math.min(50, now - focT); focT = now; const g = focGoal(), d = g - foc; foc = Math.abs(d) < .003 ? g : foc + d * (1 - Math.exp(-dt / 85)); focSet(); focRaf = foc === g ? 0 : requestAnimationFrame(focTick); };
const focKick = () => { if (foc < 0) { foc = focGoal(); focSet(); return; } if (!focRaf && foc !== focGoal()) { focT = performance.now(); focRaf = requestAnimationFrame(focTick); } };
if (FX) { ring.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { focPk = 1; focKick(); } }); ring.addEventListener('focusout', () => { focPk = 0; focKick(); }); }
/* the glide to a rest: at your pace first and its own at the end. Scrolling the other way, a press or a key takes over at once. */
let gl = 0, glEnd = 0, glDir = 0, hIdle = 0, hUser = 0, hY = scrollY, hDir = 1, hDown = false;
const glStop = () => { if (!gl) return; cancelAnimationFrame(gl); clearTimeout(glEnd); gl = 0; removeEventListener('wheel', glWheel); };
const glWheel = (e) => { if (Math.sign(e.deltaY) === -glDir && Math.abs(e.deltaY) > 3) glStop(); else if (e.cancelable && !e.ctrlKey) e.preventDefault(); };   /* what is left of the same push is absorbed */
const glide = (y, ms, quiet) => { glStop(); const y0 = scrollY, d = y - y0; if (Math.abs(d) < 2) return; glDir = Math.sign(d); const t0 = performance.now(); addEventListener('wheel', glWheel, { passive: false });
  if (window.KS && !quiet) KS.play('focus', glDir);
  const f = (now) => { const x = Math.min(1, Math.max(0, (now - t0) / ms)); scrollTo({ top: y0 + d * (x < .35 ? 3.647 * x * x : 1 - Math.pow(1 - x, 3) * 2.0146), behavior: 'instant' }); if (x < 1) gl = requestAnimationFrame(f); else glEnd = setTimeout(glStop, 160); }; gl = requestAnimationFrame(f); };
/* the page is magnetic: every section has a rest. One that fits the window rests in its middle; a taller one is free to read from its
   heading to its end. Let go between two rests and the page carries on to the section you were heading for. Rests are [from, to] in scroll. */
const rests = () => { const vh = innerHeight, max = root.scrollHeight - vh, v = body.dataset.v, S = [], pg = (el) => { const r = el.getBoundingClientRect(); return r.height ? [r.top + scrollY, r.height] : null; };
  const put = (a, b) => { a = Math.min(max, Math.max(0, a)); S.push([a, Math.min(max, Math.max(a, b))]); };
  const sec = (el, head, at) => { const b = el && pg(el), h = head && pg(head); if (!b) return; if (!h && b[1] <= vh) return put(b[0] + b[1] / 2 - vh / 2, 0); put((h || b)[0] - vh * at, b[0] + b[1] - vh); };
  if (v === 'work') { const a = HL0.top + HL0.span, e = pg($('.archv')); put(HL0.top, 0); put(a, rowOn() ? a + travel * SPX : !e ? 0 : e[0] + e[1] + 22 - vh);
    sec($('.voices'), $('.voices .vo-h'), .24); }
  else { const view = $('#v-' + v), b = view && pg(view); if (!b) return S; const subs = $$(':scope > .abx', view).filter(pg);
    put(0, (subs.length ? pg(subs[0])[0] : b[0] + b[1]) - vh); subs.forEach((el) => sec(el, pg(el)[1] > vh ? el : null, .1)); }
  { const h = pg($('.contact .c-head')); if (h && max - (h[0] - vh * .24) < 160) put(max, 0); else sec($('.contact'), $('.contact .c-head'), .24); }   /* the dots have written both headings once they stand at 24% (dotfly.js) */
  return S.sort((a, b) => a[0] - b[0]); };
const hSettle = () => { if (gl || hDown || !HL0 || performance.now() - hUser > 2500 || document.documentElement.classList.contains('vts') || body.matches('.playing, .mazing, .stacking, .qs-open') || getComputedStyle(body).overflowY === 'hidden') return;
  const f = document.activeElement; if (f && f.matches('input, textarea, select')) return;   /* never while someone is writing */
  const y = scrollY, S = rests(); for (let i = 0; i < S.length - 1; i++) { const a = S[i][1], b = S[i + 1][0]; if (y <= a + 3 || y >= b - 3) continue;
    const p = (y - a) / (b - a), to = hDir > 0 ? (p > .06 ? 1 : 0) : (p < .94 ? 0 : 1); glide(to ? b : a, 480 + 720 * Math.sqrt(Math.abs(to - p) * Math.min(1, (b - a) / innerHeight))); return; } };
if (FX) { const mark = () => { hUser = performance.now(); };
  addEventListener('wheel', (e) => { mark(); if (e.deltaY) hDir = Math.sign(e.deltaY); }, { passive: true }); addEventListener('keydown', (e) => { if (/^(Arrow|Page|Home|End| )/.test(e.key)) { mark(); glStop(); } });
  addEventListener('touchstart', () => { hDown = true; mark(); glStop(); }, { passive: true });
  for (const n of ['touchend', 'touchcancel']) addEventListener(n, (e) => { hDown = e.touches.length > 0; mark(); clearTimeout(hIdle); hIdle = setTimeout(hSettle, 170); }, { passive: true });
  addEventListener('pointerdown', glStop, { passive: true });
  addEventListener('scroll', () => { const y = scrollY; if (gl) { hY = y; return; } if (y !== hY) hDir = y > hY ? 1 : -1; hY = y; if (performance.now() - hUser < 2500) mark(); clearTimeout(hIdle); hIdle = setTimeout(hSettle, 170); }, { passive: true }); }
const hFrame = (force) => { hRaf = 0; if (!FX || !HL0 || body.dataset.v !== 'work') return;
  const p = Math.min(1, Math.max(0, (scrollY - HL0.top) / HL0.span));
  if (p === hLastP && force !== true) return; hLastP = p; const e = ease(p); hE = e;
  const was = body.classList.contains('morph'), now = p < 1;
  if (was !== now) { body.classList.toggle('morph', now); ringOn(shelf.dataset.mode === 'ring' || now);
    if (!now) draw(); }                                   /* hand the cards back to the row, exactly where they are */
  body.classList.toggle('inhero', p < .98);
  { const k = Math.min(1, p * 2.2); heroTx.style.opacity = 1 - k * k; heroTx.style.transform = k ? `translateY(${-p * 46}px)` : ''; heroTx.style.filter = k ? `blur(${(k * 16).toFixed(1)}px)` : ''; }   /* the greeting goes out of focus as the work comes in */
  focTo = p; focKick();
  heroTx.style.visibility = p > .5 ? 'hidden' : '';
  headEl.style.opacity = Math.min(1, Math.max(0, (p - .55) / .4));
  const xs = HL0.md === 'grid' ? [.9, .1] : HL0.md === 'list' ? [.7, .26] : [.8, .2];
  shelf.style.setProperty('--x', Math.min(1, Math.max(0, (p - xs[0]) / xs[1])));
  shelf.style.setProperty('--xc', Math.min(1, Math.max(0, (p - .55) / .4)));
  if (!now) return;
  cam.style.transform = 'none';
  const g = HL0, cards = cam.children, w0 = cw * g.s0, dk = ease(Math.min(1, Math.max(0, (e - .6) / .4)));
  for (let i = 0; i < cards.length; i++) { const c = cards[i];
    const X0 = col ? 0 : DIR * (PAD + w0 / 2 + i * (w0 + 10) - RW / 2), Y0 = g.hy - g.oy + (col ? rowY(i) : 0); let o = 1;
    if (g.tg) {   /* grid or list: the hero cards are dealt straight onto their cells, a little staggered, all landing as the scroll ends */
      const t = g.tg[+c.dataset.i], d = Math.min(.24, i * .014), ei = ease(Math.min(1, Math.max(0, (p - d) / (1 - d))));
      const BX = t ? t.x : X0, BY = t ? t.y : Y0 + 260, BS = t ? t.s : g.s0 * .6; o = t ? 1 : 1 - ei;
      c.style.transform = `translate3d(${mix(X0, BX, ei)}px, ${mix(Y0, BY, ei)}px, 0) scale(${mix(g.s0, BS, ei)})`; }
    else c.style.transform = `translate3d(${mix(X0, col ? 0 : rowX(i), e)}px, ${mix(Y0, col ? rowY(i) : 0, e)}px, 0) scale(${mix(g.s0, 1, e)})${pose(i, dk)}`;
    const yy = mix(Y0, col ? rowY(i) : 0, e), seen = g.tg || (col ? yy < innerHeight : Math.abs(mix(X0, rowX(i), e)) < RW / 2 + cw);   /* what is out of the window is not blurred for nothing */
    c.style.opacity = o; c.style.visibility = o > .01 && seen ? 'visible' : 'hidden'; c.tabIndex = o > .5 ? 0 : -1; }
};
const hKick = () => { if (!hRaf) hRaf = requestAnimationFrame(() => hFrame()); };
addEventListener('scroll', () => hKick(), { passive: true });
addEventListener('resize', () => requestAnimationFrame(hLayout));
$('#goWork').addEventListener('click', (ev) => { ev.preventDefault(); const y = FX && HL0 ? HL0.top + HL0.span : $('.head').getBoundingClientRect().top + scrollY - 90; if (FX && HL0) glide(y, 1100); else scrollTo({ top: y, behavior: 'auto' }); });
window.__kw = () => requestAnimationFrame(hLayout);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(hLayout));

/* ---------- highlights: a stack of three, opening a viewer of twelve ---------- */
const HL = [['imet', 'imet-1'], ['bahrain', 'bahrain-pavilion-1'], ['bauhausifier', 'bauhausifier-2'], ['imet', 'imet-3'], ['holodeck', 'holodeck-dessau-1'], ['eons', 'eons-2'], ['bahrain', 'bahrain-pavilion-6'], ['biomorphic', 'biomorphic-shell-5'], ['imet', 'imet-7'], ['pottery', 'parametric-pottery-5'], ['fineline', 'fine-line-1'], ['desscover', 'desscover-6']].filter(([s]) => P(s));
$('#stk').innerHTML = HL.slice(0, 3).map(([, f]) => `<img src="img/${f}-800.webp" alt="" loading="lazy" decoding="async">`).join('');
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
const bkHtml = `<a class="gc-bk" href="#" tabindex="-1" aria-hidden="true"><i class="gc-slot" aria-hidden="true"></i><span class="gb-pic">${Object.entries(HVJ).map(([k, p]) => `<span class="gb" data-k="${k}"${HVP[k] === 'contain' ? ' style="background:#0f1014"' : ''}><img src="${small(p.img)}" alt="" loading="lazy" decoding="async" style="${HVP[k] === 'contain' ? 'object-fit:contain;object-position:50% 38%' : 'object-position:' + (HVP[k] || '50% 50%')}"></span>`).join('')}</span><b class="gb-t"></b></a>`;
{ const nC = new Set(T('xp').map((x) => String(x[3] || '').split(/[,،]\s*/).pop())).size;
  $('#idc').innerHTML = `<div class="gc"><div class="gc-fl"><i class="gc-strap" aria-hidden="true"></i><div class="gc-in"><i class="gc-slot" aria-hidden="true"></i>
    <div class="gc-ph"><img src="assets/portrait-520.webp" srcset="assets/portrait-520.webp 520w, assets/portrait.webp 800w" sizes="300px" alt="" width="520" height="701" loading="lazy" decoding="async"></div>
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
if (AR) $$('.archv a').forEach((a) => a.setAttribute('href', PRE + 'work.html'));
const G = T('kG');
const grp = (h, items) => `<h4>${esc(h)}</h4>${items.join('')}`;
const lnk = (t, u, n = '', ext = false) => `<a href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''}><span>${esc(t)}</span><small>${esc(n)}</small></a>`;
/* what I am doing now (content/now.md, brought here by the build), the newest article, and a short foot of links. The shortlist (shortlist.js) goes on top once something is starred */
const N0 = window.NOW || {}, nUp = N0.updated ? new Intl.DateTimeFormat(AR ? 'ar-u-nu-latn' : 'en-GB', { month: 'long', year: 'numeric' }).format(new Date(N0.updated + 'T12:00:00')) : '';
const nIn = (u) => (/^\//.test(u) ? PRE + u.slice(1) : u), nRow = (x) => { const tx = `<span>${esc((AR && x.text_ar) || x.text)}</span>${x.note ? `<small>${esc((AR && x.note_ar) || x.note)}</small>` : ''}`; return x.link ? `<a class="nw-r" href="${esc(nIn(x.link))}"${/^http/.test(x.link) ? ' target="_blank" rel="noopener"' : ''}>${tx}</a>` : `<p class="nw-r">${tx}</p>`; };
const nSec = (h, rows) => (rows && rows.length ? `<h4>${esc(h)}</h4>${rows.map(nRow).join('')}` : ''), NW = AR ? { now: 'الآن', on: 'أعمل على', read: 'أقرأ', learn: 'أتعلم', post: 'أحدث مقال', say: 'تواصل معي', up: 'حُدّث في ', links: 'روابط' } : { now: 'Now', on: 'Working on', read: 'Reading', learn: 'Learning', post: 'Latest article', say: 'Get in touch', up: 'Updated ', links: 'Links' };
const nPost = () => { const i = typeof POSTS === 'undefined' ? -1 : POSTS.reduce((b, p, k) => (p.draft ? b : b < 0 || p.date > POSTS[b].date ? k : b), -1); if (i < 0) return ''; const p = POSTS[i], b = (v) => (Array.isArray(v) ? v[AR ? 1 : 0] || v[0] : v || '');
  return `<h4>${esc(NW.post)}</h4><a class="nw-p" href="${(AR && p.hasAr !== false ? 'ar/' : '') + 'blog/' + p.slug + '/'}" data-slug="${esc(p.slug)}">${p.cover ? `<img data-src="${esc(p.coverS || p.cover)}" alt="" decoding="async">` : ''}<span>${b(p.title)}</span><small>${b(p.tag)}${p.mins ? ` · <bdi>${p.mins}</bdi> ${T('wMin')}` : ''}</small></a>`; };
$('#sbIn').innerHTML = `<section class="nw"><p class="nw-h">${esc(NW.now)}</p>${N0.open_to_work ? `<p class="nw-o"><i class="ow-d"></i>${esc(T('kHeroOpen'))}</p>` : ''}<p class="nw-w">${esc((AR && N0.place_ar) || N0.place || T('kHeroBase'))} · <time dir="ltr"></time></p>${N0.open_to_work ? `<button type="button" class="nw-b" data-contact>${esc(NW.say)}</button>` : ''}
  ${nSec(NW.on, N0.working_on)}${nSec(NW.read, N0.reading)}${nSec(NW.learn, N0.learning)}${nPost()}</section>` +
  `<div class="nw-f">` + grp(NW.links, [`<button type="button" data-open="recruiter"><span>${esc(T('kRV'))}</span><small>↗</small></button>`, lnk('LinkedIn', 'https://linkedin.com/in/eslamshamy', '↗', true), lnk(T('kThesis'), 'https://doi.org/10.25673/124351', '↗', true), lnk(T('kCV'), 'assets/Eslam-ElShamy-CV.pdf', 'PDF'), lnk(T('kMail'), 'mailto:' + EMAIL, '@'), `<button type="button" data-open="play"><span>${esc(T('kPlay'))}</span><small>P</small></button>`, `<button type="button" id="sbPg"><span>${esc(T('pg'))}</span><small>↘</small></button>`, lnk(T('gVoid'), 'void.html', '○')]) + `${nUp ? `<p class="nw-u">${esc(NW.up + nUp)}</p>` : ''}</div>` +
  `<div class="sb-ph">${grp(T('kPref'), [`<button type="button" id="sbPref"><span>${esc(AR ? 'المظهر واللغة' : 'Look and language')}</span></button>`, `<button type="button" id="sbSnd" role="switch" aria-checked="false"><span>${esc(AR ? 'الصوت' : 'Sound')}</span><span class="tgl" aria-hidden="true"><i></i></span></button>`])}</div>`;   /* on a phone the header has no room for these two */
{ const tm = $('.nw-w time'), f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }), tk = () => { tm.textContent = f.format(new Date()); }; tk(); setInterval(tk, 15000); }
document.addEventListener('click', (e) => { const c = e.target.closest('.ow, [data-contact]'); if (c) { e.preventDefault(); if (innerWidth < 1100) setSb(false); const s = $('.contact'); if (s) s.scrollIntoView({ behavior: CALM ? 'auto' : 'smooth' }); return; }
  const a = e.target.closest('.nw-p'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; const i = POSTS.findIndex((p) => p.slug === a.dataset.slug), r = $(`.bl-r[data-i="${i}"]`); if (!r) return; e.preventDefault(); if (innerWidth < 1100) setSb(false); go('blog', true); setTimeout(() => r.click(), 420); });
$('#sbPref').addEventListener('click', () => { setSb(false); setTimeout(() => prefOpen(true), 380); });
$$('#sbSnd, #hSnd').forEach((s) => s.addEventListener('click', () => { const b = $('#pref [data-k=sound] [data-v]'); if (b) b.click(); }));
$('#sbPg').addEventListener('click', () => { setSb(false); $('#pgTab').click(); });
const sb = $('#sb'), sbBtn = $('#sbBtn');
const setSb = (o) => { if (o !== body.classList.contains('sb-open')) setTimeout(() => window.__kd && window.__kd(), 620);   /* my name's dots are laid again where it now stands */
  if (o) $$('#sb img[data-src]').forEach((im) => { im.src = im.dataset.src; im.removeAttribute('data-src'); });
  body.classList.toggle('sb-open', o); sbBtn.setAttribute('aria-expanded', o); if (o) sb.removeAttribute('inert'); else sb.setAttribute('inert', ''); try { localStorage.setItem('k-sb', o ? '1' : '0'); } catch (e) {} };
sbBtn.addEventListener('click', () => setSb(!body.classList.contains('sb-open')));
try { if (localStorage.getItem('k-sb') === '1' && innerWidth > 1100) setSb(true); } catch (e) {}

/* ---------- views ---------- */
const views = ['work', 'about', 'blog'];
const LINE = ['about', 'work', 'blog'];   /* the order they lie in, for the slide between them */
/* how far each step of the history was scrolled. The browser puts that back before the old page has left, so the old one would jump: here it stays where it was, and the page coming back arrives where it was read */
const WAS = {}; let at = (history.state && history.state.at) || Date.now(), ats = at;
try { if (!history.state || !history.state.at) history.replaceState({ ...history.state, at }, ''); } catch (e) {}
addEventListener('scroll', () => { if (!root.classList.contains('vts')) WAS[at] = scrollY; }, { passive: true });
const go = (v, push, still, then, held) => { v = String(v || '').split('/')[0]; if (!views.includes(v)) v = 'work'; const was = body.dataset.v;
  if (v !== was && window.KGAME && KGAME.busy()) playStop(); if (v !== was && window.KSmash) KSmash.stop();   /* a game does not come along to another section */
  if (was && was !== v) { /* then: what has to happen the moment the page is there (the photo growing into its card, below) */ const d = Math.sign(LINE.indexOf(v) - LINE.indexOf(was)); if (window.KS) KS.play('nav', d); if (!still) { KM.slide(() => { show1(v, push); if (then) then(); }, d, held); return; } } show1(v, push); if (then) then(); };
const show1 = (v, push) => { body.dataset.v = v;
  $$('.view').forEach((s) => { s.hidden = s.dataset.view !== v; });
  $$('#tabs a').forEach((a) => a.setAttribute('aria-selected', a.dataset.tab === v ? 'true' : 'false'));
  { const av = $('.top .av'); if (av) { if (v === 'about') av.setAttribute('aria-current', 'page'); else av.removeAttribute('aria-current'); } }
  ringOn(v === 'work' && (shelf.dataset.mode === 'ring' || FX));
  if (v !== 'work') body.classList.remove('inhero', 'morph');
  if (push) { at = ++ats; history.pushState({ at }, '', '#' + v); scrollTo(0, 0); }
  if (v === 'work') { if (HL0) hLayout(); else requestAnimationFrame(hLayout); }   /* laid out at once when coming back, so the cards take part in the slide */
  arrows(); };
document.addEventListener('click', (e) => { const a = e.target.closest('a[data-tab]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); go(a.dataset.tab, true); });
addEventListener('popstate', (e) => { const y0 = scrollY, was = body.dataset.v; at = (history.state && history.state.at) || 0; let y = WAS[at];
  go(location.hash.slice(1), false, e.hasUAVisualTransition, () => { if (y !== undefined) { scrollTo({ top: y, behavior: 'instant' }); if (body.dataset.v === 'work' && HL0) hFrame(); } });
  if (was === body.dataset.v && root.classList.contains('vts')) requestAnimationFrame(() => { if (was !== body.dataset.v) return; if (y === undefined) y = scrollY; scrollTo({ top: y0, behavior: 'instant' }); }); });
go(location.hash.slice(1) || 'work');

/* ---------- theme, language, scroll, keys ---------- */
/* theme now lives in the preferences panel below */
const switchLang = () => { const p = location.pathname, h = location.hash;
  const to = AR ? p.replace(/\/ar\//, '/') : p.replace(/\/([^/]*)$/, '/ar/$1');
  try { localStorage.setItem('lang', AR ? 'en' : 'ar'); } catch (e) {}
  location.href = to + h; };   /* motion.js opens the other language through one of its letters */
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
/* the archive link sits under the view switcher: where the link comes to rest at the end of the work, the switcher goes up with it instead of being run over */
{ const ar = $('.archv'), ct = $('#ctl'); let up = 0; const ride = () => { const r = body.dataset.v === 'work' ? ar.getBoundingClientRect() : null, n = r && r.height ? Math.max(0, Math.round(innerHeight - 22 - r.bottom)) : 0; body.classList.toggle('atend', n > 0); if (n !== up) { up = n; ct.style.translate = n ? `0 ${-n}px` : ''; } }; addEventListener('scroll', ride, { passive: true }); addEventListener('resize', ride); }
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
const pref = $('#pref'), prefBtn = $('#prefBtn'); document.body.append(pref);   /* out of the page's own layer: nothing can lie over the settings */
const applyPref = () => {
  if (isLight()) root.dataset.theme = 'light'; else delete root.dataset.theme;
  $('meta[name=theme-color]').content = isLight() ? '#ffffff' : '#000';
  if (PREF.style === 'rounded') delete root.dataset.style; else root.dataset.style = PREF.style;
  if (PREF.tint) { root.style.setProperty('--tint', PREF.tint); root.dataset.tint = PREF.tint === '#1034a6' ? 'base' : ''; } else { root.style.removeProperty('--tint'); delete root.dataset.tint; }
  $$('[data-k]', pref).forEach((g) => $$('[data-v]:not([role=switch])', g).forEach((b) => b.setAttribute('aria-pressed', String((g.dataset.k === 'theme' ? (isLight() ? 'light' : 'dark') : PREF[g.dataset.k]) === b.dataset.v))));
  if (PREF.tint && !$$('[data-k=tint] [data-v]', pref).some((b) => b.dataset.v === PREF.tint)) $('#tintPick').parentElement.setAttribute('aria-pressed', 'true'); else $('#tintPick').parentElement.removeAttribute('aria-pressed');
  try { localStorage.setItem('k-mode', PREF.theme); localStorage.setItem('k-style', PREF.style); localStorage.setItem('k-tint', PREF.tint || 'none'); localStorage.setItem('k-sound', PREF.sound); } catch (e) {}
  document.dispatchEvent(new CustomEvent('kpref', { detail: PREF })); };
MQ.addEventListener('change', () => { if (PREF.theme === 'system') applyPref(); });   /* following the system: the page changes when the system does */
pref.addEventListener('click', (e) => { const b = e.target.closest('[data-k] [data-v]'); if (!b) return; const k = b.closest('[data-k]').dataset.k;
  PREF[k] = b.dataset.v; applyPref(); });
$('#tintPick').addEventListener('input', (e) => { PREF.tint = e.target.value; applyPref(); });
/* language, in the panel too: the same switch as the language button in the bar */
$$('[data-lang]', pref).forEach((b) => { b.dataset.lang = AR ? 'en' : 'ar'; b.setAttribute('aria-label', AR ? 'اللغة: العربية. التبديل إلى الإنجليزية' : 'Language: English. Switch to Arabic');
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
    if (!later) { const p = sub(); if (p && subo != null) { p.innerHTML = subo; if (p.animate) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' }); } subo = null; } else pend = setTimeout(putSub, later); };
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
const gSay = (t, o) => KDust.hint(t, o);   /* one line for every game: it stays to be read, then crumbles like dust (dust.js) */
const pwSay = (k) => gSay(T('kPw_' + k), { hold: 2200 });
const gBricks = (level = 1) => {
  const out = [], sub = $('.hero-tx > p:not(.pmsg)');
  if (sub) { KStory.stash();   /* the line under my name, one brick a word, each left where it stands; the company's chip is a brick of its own */
    const w = document.createTreeWalker(sub, NodeFilter.SHOW_TEXT), ns = []; while (w.nextNode()) if (w.currentNode.data.trim() && !w.currentNode.parentElement.closest('.hl, .gw')) ns.push(w.currentNode);
    ns.forEach((n) => { const f = document.createDocumentFragment(); n.data.split(/(\s+)/).forEach((t) => { if (!t) return; if (/^\s+$/.test(t)) { f.append(t); return; } const i = document.createElement('i'); i.className = 'gw'; i.textContent = t; f.append(i); }); n.replaceWith(f); }); }
  /* measured where it rests: a piece still flying home from the last round is put down first */
  const add = (el, dot, i) => { if (!dot) { el.style.transition = 'none'; el.style.transform = ''; el.style.opacity = ''; el.style.pointerEvents = ''; }
    const r = el.getBoundingClientRect(); if (!dot) el.style.transition = ''; if (!r.width || !r.height || r.bottom < 0) return;
    out.push({ el, dot, i, x: r.left, y: dot ? r.top + r.height * .18 : r.top, w: r.width, h: dot ? r.height * .7 : r.height, down: false, vx: 0, vy: 0, a: 0, va: 0, dx: 0, dy: 0 }); };
  if (level === 1) $$('.top .tl > *, .top .tabs a, .top .tabs .qs-b, .top .tr > *').forEach((el) => add(el, false));   /* the header's own pieces are only bricks in level 1 */
  $$('.ch', h1).forEach((el, i) => add(el, !!DOTS, i));
  $$('.hero-tx .gw, .hero-tx > p .hl').forEach((el) => add(el, false));
  if (window.KOrb) { KOrb.spots().forEach((q) => out.push({ el: null, orb: q.n, x: q.x, y: q.y, w: q.w, h: q.h, down: false })); add($('.uv-l'), false); }   /* the planets, their sun and the line under them (universe.js) */
  return out; };
/* the page is a playfield while any game is on; the last one to leave turns the light back on */
const KGAME = window.KGAME = { quiet: false, busy: () => G2.on || !!(window.KMaze && KMaze.on()) || !!(window.KStack && KStack.on()),
  free: () => { const m = window.KMaze && KMaze.on(), s = window.KStack && KStack.on(); body.classList.toggle('mazing', !!(m || s)); body.classList.toggle('stacking', !!s); const pl = body.classList.contains('playing'), on = G2.on || !!(m || s); body.classList.toggle('playing', on); if (pl && !on && window.__kd) requestAnimationFrame(window.__kd); } };
const gStop = (rebuild = true) => { if (!G2.on) return; G2.on = false; G2.tok = (G2.tok || 0) + 1; G2.msgT = 0; cancelAnimationFrame(G2.raf); KGAME.free(); G2.cv.remove(); if (DOTS) DOTS.home(); if (window.KOrb) KOrb.hold(false);
  if (rebuild) G2.bricks.forEach((b) => { if (!b.el) return; b.el.style.transition = 'transform .9s var(--e), opacity .6s'; b.el.style.transform = ''; b.el.style.opacity = ''; b.el.style.pointerEvents = '';
    setTimeout(() => { b.el.style.transition = ''; }, 950); });
  KStory.reset(KStory.level() ? 0 : 1000);   /* my name and the greeting come back; the line under it once the word-bricks have flown home. After a story both come at once: its paragraph has another height, and the name stands on it */
  G2.pw = {}; G2.caps = []; G2.keys.l = G2.keys.r = 0; if (!KGAME.quiet) gSay(''); play.setAttribute('aria-pressed', 'false'); };
/* out of lives: everything knocked down flies back into place, and the next click starts again with three lives */
const gHome = (list) => list.forEach((b) => { if (b.orb != null) { KOrb.back(); return; } if (b.dot) return; b.down = false; b.el.style.transition = 'transform .9s var(--e), opacity .6s'; b.el.style.transform = ''; b.el.style.opacity = ''; b.el.style.pointerEvents = '';
  setTimeout(() => { b.el.style.transition = ''; }, 950); });
const gOut = () => { G2.out = true; G2.tok = (G2.tok || 0) + 1; G2.caps = []; G2.pw = {}; if (DOTS) DOTS.home();
  gSay(T(matchMedia('(pointer: coarse)').matches ? 'kOutT' : 'kOut'), { hold: 7000, then: () => { if (G2.on && G2.out) gStop(true); } });   /* left alone, the page comes back once the line has blown away */
  if (G2.level > 1) { KStory.reset(); G2.level = 1; gHome(G2.bricks); G2.bricks = gBricks(1); G2.left = G2.bricks.length; return; }   /* back to level 1, with my name */
  G2.bricks.forEach((b) => { if (!b.down) return; b.down = false; b.dx = b.dy = b.a = b.vx = b.vy = b.va = 0;
    if (b.orb != null) { KOrb.back(); return; } if (b.dot) return; b.el.style.transition = 'transform .9s var(--e), opacity .6s'; b.el.style.transform = ''; b.el.style.opacity = ''; b.el.style.pointerEvents = '';
    setTimeout(() => { b.el.style.transition = ''; }, 950); });
  G2.left = G2.bricks.length; };
const gRetry = () => { G2.out = false; G2.lives = LIVES; G2.hurt = 0; gSay(T('kLv').replace('{n}', G2.level), { hold: 2000 }); G2.balls.forEach((b) => { b.glued = false; launch(b); }); };
const newBall = (x, y, vx, vy, stuck) => ({ x, y, vx, vy, r: 7, stuck, trail: [] });
const gStart = () => { if (KGAME.busy() || CALM || body.dataset.v !== 'work') return;
  if (scrollY > 4) { scrollTo({ top: 0, behavior: 'instant' }); setTimeout(gStart, 80); return; }
  G2.on = true; const tk = G2.tok = (G2.tok || 0) + 1; G2.msgT = 0; KDust.resized(true); body.classList.add('playing'); if (DOTS) DOTS.build(); play.setAttribute('aria-pressed', 'true'); gSay(T(matchMedia('(pointer: coarse)').matches ? 'kPlayHintT' : 'kPlayHint'));
  const W = innerWidth, H = innerHeight, cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1);
  cv.className = 'gcv'; cv.width = W * dpr; cv.height = H * dpr; document.body.append(cv); G2.cv = cv; G2.ctx = cv.getContext('2d'); G2.ctx.scale(dpr, dpr);
  if (window.KOrb) KOrb.hold(true); G2.level = 1; G2.bricks = gBricks(1); G2.left = G2.bricks.length; G2.caps = []; G2.pw = {}; G2.t = 0; G2.lives = LIVES; G2.out = false; G2.hurt = 0;
  G2.pad = { x: W / 2, tx: W / 2, v: 0, w0: Math.min(140, W * .32), w: Math.min(140, W * .32), y: H - 70, tilt: 0, sq: 0 };
  G2.balls = [newBall(W / 2, H - 84, 0, 0, true)];
  setTimeout(() => { if (G2.on && G2.tok === tk) G2.balls.forEach((b) => b.stuck && launch(b)); }, 700);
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
        if (br.dot) DOTS.burst(br.i, b.vx, b.vy); if (br.orb != null) KOrb.burst(br.orb, b.vx, b.vy);
        br.down = true; br.vx = b.vx * .35 + (Math.random() - .5) * 3; br.vy = -3 - Math.random() * 3; br.va = (Math.random() - .5) * 14; G2.left--;
        if (br.el) br.el.style.pointerEvents = 'none'; if (br.el && !br.dot) br.el.style.transition = 'none';   /* the fall is drawn frame by frame: a transition of its own would drag behind and shake it */
        if (Math.random() < .2 && G2.left > 0) { const ks = Object.keys(PW); G2.caps.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, k: ks[Math.floor(Math.random() * ks.length)], a: 0 }); }
        snd(1100 + Math.random() * 900, .07, .045); if (!G2.pw.fire) break; } } }
  /* a lost ball: if it was the last one, a new one waits on the paddle */
  if (G2.balls.some((b) => b.lost)) { G2.balls = G2.balls.filter((b) => !b.lost);
    if (!G2.balls.length) { G2.lives--; G2.hurt = 1; G2.caps = [];
      for (const key in G2.pw) { if (key === 'slow') G2.balls.forEach((b) => { b.vx /= .62; b.vy /= .62; }); delete G2.pw[key]; }
      snd(300, .18, .05, 'triangle'); setTimeout(() => snd(200, .22, .05, 'triangle'), 140);
      const nb = newBall(p.x, p.y - 14, 0, 0, true); G2.balls.push(nb);
      if (G2.lives > 0) { gSay(G2.lives === 1 ? T('kLife1') : T('kLives'), { hold: 3600 });
        setTimeout(() => { if (G2.on && nb.stuck && !G2.out && !G2.msgT) launch(nb); }, 1100); }
      else gOut(); } }
  for (const br of G2.bricks) { if (!br.down || br.dot || !br.el) continue;
    br.vy += .42 * k; br.dx += br.vx * k; br.dy += br.vy * k; br.a += br.va * k;
    br.el.style.transform = `translate(${br.dx}px, ${br.dy}px) rotate(${br.a}deg)`; br.el.style.opacity = Math.max(0, 1 - br.dy / (H * .9)); }
  if (G2.left === 0 && !G2.msgT) { G2.msgT = 1; G2.balls.forEach((b) => { b.stuck = true; b.off = 0; }); G2.balls.length = 1; G2.caps = []; G2.pw = {};
    const n = G2.level; snd(660, .1, .04); setTimeout(() => snd(880, .1, .04), 120); setTimeout(() => snd(1320, .2, .04), 240);
    KStory.set(n);   /* the dots come back as the next line of the story */
    G2.t0 = performance.now(); const tok = G2.tok = (G2.tok || 0) + 1;
    if (n < 3) { gSay(T('kLvDone').replace('{n}', n), { hold: 5200 });
      const on = G2.onward = () => { if (!G2.on || G2.out || G2.tok !== tok || !G2.onward) return; G2.onward = null; G2.level = n + 1; gHome(G2.bricks); G2.bricks = gBricks(G2.level); G2.left = G2.bricks.length; G2.msgT = 0;
        gSay(T('kLv').replace('{n}', G2.level), { hold: 2200 }); G2.balls.forEach((b) => { if (b.stuck) launch(b); }); }; setTimeout(on, 6800); }
    else { gSay(T('kPlayDone'), { hold: 7500, then: G2.onward = () => { G2.onward = null; if (G2.on && G2.tok === tok) gStop(true); } }); } } };
/* the story has been read: a click or Space goes on without waiting for the rest */
const gOnward = () => { if (G2.onward && performance.now() - G2.t0 > 1400) G2.onward(); };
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
  if (G2.msgT) { gOnward(); return; }   /* between levels the ball waits */
  G2.pad.tx = e.clientX;
  G2.balls.forEach((b) => { if (b.stuck) { b.glued = false; launch(b); } }); });
addEventListener('keyup', (e) => { if (e.key === 'ArrowLeft') G2.keys.l = 0; if (e.key === 'ArrowRight') G2.keys.r = 0; });
addEventListener('blur', () => { G2.keys.l = G2.keys.r = 0; });
addEventListener('scroll', () => { if (G2.on && scrollY > innerHeight * .1) gStop(true); }, { passive: true });
addEventListener('touchmove', (e) => { if (G2.on) e.preventDefault(); }, { passive: false });   /* a finger steers the paddle instead of scrolling the page away */
addEventListener('resize', () => { if (G2.on && KDust.resized()) gStop(true); });   /* the bricks stand where they were measured */
/* Play with the site takes three games in turn: the brick-breaker above, the maze (maze.js), where my name is the walls, and the
   stack (stack.js), where my name is the walls of a well the pieces fall into */
const playStop = window.__kPlayStop = () => { gStop(true); if (window.KMaze) KMaze.stop(); if (window.KStack) KStack.stop(); };
let gWait = false;
const playToggle = () => { if (CALM || gWait || (window.KSmash && KSmash.on())) return;
  if (KGAME.busy()) { const g = window.KMaze && KMaze.on() ? KMaze : window.KStack && KStack.on() ? KStack : null;
    if (g && g.ended()) return g.again(); if (G2.on && G2.out) return gRetry(); return playStop(); }   /* after a loss P plays the same game again, as the line says */
  let n = 0; try { n = (+sessionStorage.getItem('k-game') || 0) % 3; sessionStorage.setItem('k-game', String(n + 1)); } catch (e) { n = (Math.random() * 3) | 0; }
  if (!n) { gStart(); return; }   /* the maze and the stack are fetched the first time they are played (later.js) */
  gWait = true; KLater(n === 1 ? 'maze' : 'stack').catch(() => {}).then(() => { gWait = false; if (KGAME.busy() || body.dataset.v !== 'work' || (window.KSmash && KSmash.on())) return;
    if (n === 1 && window.KMaze && KMaze.ok()) KMaze.start(); else if (n === 2 && window.KStack && KStack.ok()) KStack.start(); else gStart(); }); };
window.__kPlay = playToggle;
/* coming from the article about the games (work/play-with-the-site/): its Play button lands here with the game already starting */
try { if (sessionStorage.getItem('k-autoplay')) { sessionStorage.removeItem('k-autoplay'); setTimeout(() => { if (!KGAME.busy()) playToggle(); }, 2200); } } catch (e) {}
play.addEventListener('click', (e) => { e.stopPropagation(); playToggle(); });
window.__kG = G2;   /* test hook, like __kHit */

$$('[data-open=play]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); setSb(false); if (body.dataset.v !== 'work') go('work', true); setTimeout(() => { if (!KGAME.busy()) playToggle(); }, 60); }));

/* ---------- keys (tcosta shows them as small chips): P play, , preferences, Esc closes ---------- */
addEventListener('keydown', (e) => {
  if (/input|textarea|select/i.test(document.activeElement.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (window.KSmash && KSmash.on()) return;
  if (e.key === 'Escape') { if (KGAME.busy()) playStop(); else if (!pref.hidden) { prefOpen(false); prefBtn.focus(); } return; }
  if (!lb.hidden) return;
  const k = KDust.key(e);
  if (k === 'p' && body.dataset.v === 'work' && !e.repeat) { e.preventDefault(); playToggle(); return; }
  if (k === ',' && !KGAME.busy()) { e.preventDefault(); prefOpen(pref.hidden); }
  if (G2.on && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); e.stopImmediatePropagation(); G2.keys[e.key === 'ArrowLeft' ? 'l' : 'r'] = 1; }
  if (G2.on && /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); }   /* they would scroll the page out of the game */
  if (G2.on && e.key === ' ') { e.preventDefault(); if (G2.out) { gRetry(); return; } if (G2.msgT) { gOnward(); return; } G2.balls.forEach((b) => { if (b.stuck) { b.glued = false; launch(b); } }); }
}, true);


/* ---------- the dot layer (v2's intro physics, carried through v6) ----------
   The greeting is drawn as dots sampled from its own letters (the real text stays in the page, transparent, for reading
   machines and selection). The pointer scatters them, a held press swirls them, the game bursts a letter's dots and they
   settle as dust on the floor, then flow home. Scrolling pours them down into the sand the projects stand in (sand.js). Disturbed dots take the tint until they are home. */
const DOTS = (() => { if (CALM) return null;
  const stage = $('#stage'), cv = document.createElement('canvas'), cx = cv.getContext('2d');
  cv.className = 'dotcv'; cv.setAttribute('aria-hidden', 'true'); stage.prepend(cv);
  const LT = window.KLT, DOT = LT.DOT;   /* the look and the feel of the dots are shared with every other word in particles (letters.js) */
  let P = [], WV = [], wink = null, W = 0, H = 0, dpr = 1, s = 3, c0 = { x: 0, y: 0 }, first = true, raf = 0, vis = true, fr = 0;
  let fg = '#fff', acc = '#6a6a6e', mx = -1e4, my = -1e4, mg = 0, mgT = 0, lastTick = 0, hold0 = 0, gone = false;
  /* where the row of projects stands, for the sand under it (sand.js): the ground's place in the window and how far the row has gone. A dot of the name lands on that ground */
  const floor = () => { const sr = stage.getBoundingClientRect(), up = UP.map((u, i) => [i, u || 0]).filter((q) => q[1]).sort((a, b) => b[1] - a[1]); const F = { x: sr.left, top: sr.top, w: RW, yc: sr.top + (HL0 ? HL0.oy + ch / 2 : 600), bot: sr.top + innerHeight, pos, travel, vel, S: cw + GAP, pad: PAD, gap: GAP, rise: Math.min(52, ch * .1), e: hE, on: !!HL0 && !col && shelf.dataset.mode === 'ring',
    btn: ['.archv', '.ctl', '.totop'].map((q) => $(q)).filter(Boolean).map((b) => b.getBoundingClientRect()).filter((r) => r.width).map((r) => [r.left + r.width / 2, r.top + r.height / 2, r.width / 2 + 2, r.height / 2 + 2]), cw, ch, n: N, deep: ch * DEEP, up: [...(up[0] || [-1, 0]), ...(up[1] || [-1, 0])] };
    /* how far below the row the sand still covers a card; there the buried ones are cut, so that they never lie under the view switcher. On their way up the cards hang lower, and the switcher is not there yet */
    const lo = Math.max(8, Math.min(48, ...F.btn.map((q) => q[1] - q[3] - F.yc - 4))); F.lo = lo + (170 - lo) * (1 - Math.max(0, Math.min(1, (hE - .85) / .15)));
    const cut = F.on && hE > .6 && KSand.up ? `inset(-400px -100vw ${-Math.round(F.lo * .6)}px)` : ''; if (ring.style.clipPath !== cut) ring.style.clipPath = cut; return F; };
  let FL = null; const spot = (p) => { const q = window.KSand && FL && FL.on ? KSand.ground(FL, p.u, p.z) : [FL ? FL.x + p.u * W : 0, FL ? FL.bot : 0, 0]; p.l = q[2]; return [q[0] - (FL ? FL.x : 0), q[1] - (FL ? FL.top : 0)]; };
  const lit = (p) => { const l = p.l === undefined ? .5 : p.l; return (root.dataset.theme === 'light' ? .25 + .7 * (1 - l) : .15 + .8 * l) * (.5 + p.k * .5); };
  const colours = () => { [fg, acc] = LT.inks(); };
  const build = () => {
    if (!HL0 || body.dataset.v !== 'work') return;
    const sr = stage.getBoundingClientRect(), ph = innerWidth < 760; s = LT.grid();
    W = stage.offsetWidth; H = Math.min(stage.offsetHeight, innerHeight); dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    c0 = { x: HL0.ox - sr.left, y: col ? stage.offsetHeight - 60 : HL0.oy + ch / 2 + 17 };
    /* measure the letters where they rest (no scroll lift, no entrance) */
    const tf = heroTx.style.transform; heroTx.style.transform = 'none';
    const chs = $$('.ch', h1), hr = h1.getBoundingClientRect(), pad = 20;
    const ow = Math.ceil(hr.width + pad * 2), oh = Math.ceil(hr.height + pad * 2), info = [], ink = [];
    chs.forEach((el) => { const r = el.getBoundingClientRect(), st = getComputedStyle(el); ink.push((o) => { o.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`; o.direction = AR ? 'rtl' : 'ltr'; o.textAlign = AR ? 'right' : 'left';
      const m = o.measureText(el.textContent), fa = m.fontBoundingBoxAscent || parseFloat(st.fontSize) * .8, fd = m.fontBoundingBoxDescent || parseFloat(st.fontSize) * .2;
      const base = r.top - hr.top + pad + (r.height - (fa + fd)) / 2 + fa;
      o.fillText(el.textContent, (AR ? r.right : r.left) - hr.left + pad, base); });
      info.push({ cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2, l: r.left - hr.left + pad, r: r.right - hr.left + pad, t: r.top - hr.top + pad, b: r.bottom - hr.top + pad }); });
    heroTx.style.transform = tf;
    const offX = hr.left - sr.left - pad, offY = hr.top - sr.top - pad;
    const old = P; P = [];
    for (const [x, y, a] of LT.sample(ow, oh, s, (o) => ink.forEach((f) => f(o)), Math.min(...info.map((i) => i.t)), Math.max(...info.map((i) => i.b)))) {
      const ci = Math.max(0, info.findIndex((i) => x >= i.l - 1 && x <= i.r + 1 && y >= i.t && y <= i.b)), hx = x + offX, hy = y + offY, dx = hx - c0.x, dy = hy - c0.y;
      P.push({ hx, hy, a, ci, x: NaN, y: 0, vx: 0, vy: 0, hv: 0, free: false, dl: 0, r0: Math.hypot(dx, dy), a0: Math.atan2(dy, dx), k: Math.random(), z: Math.pow(Math.random(), 2.4) * .7 }); }
    [...P].sort((u, v) => u.hx - v.hx).forEach((q, i, A) => { q.u = (i + .5) / A.length; });
    /* a rebuild (resize, fonts, a view change) keeps every dot where it is now: it only gets a new letter to fly to */
    if (!first && old.length) P.forEach((p, i) => { const o = old[i % old.length]; if (!o || isNaN(o.x)) return; p.x = o.x; p.y = o.y; p.vx = o.vx; p.vy = o.vy; p.dl = o.dl; p.hv = o.hv; });
    if (first) { first = false;                     /* the opening: dust drifts in from a wide cloud and finds its letter, left to right */
      const t0 = performance.now(), span = Math.max(1, ...P.map((p) => p.hx)) - Math.min(...P.map((p) => p.hx));
      P.forEach((p) => { if (OPEN) { p.kn = [Math.sqrt(Math.random()) * 11, Math.random() * 6.283]; p.x = W / 2; p.y = innerHeight / 2; } else [p.x, p.y] = LT.cloud(W / 2, H * .3, W);
        p.dl = t0 + (OPEN ? 420 : 150) + ((AR ? span - (p.hx - P[0].hx) : p.hx - P[0].hx) / span) * 700 + Math.random() * 250; }); }
    body.classList.add('dotted'); colours();
    if (!raf && vis) raf = requestAnimationFrame(loop); };
  const loop = (t) => { raf = 0; if (!vis || body.dataset.v !== 'work' || !P.length) return;
    if (++fr % 30 === 0) colours();
    /* left alone, the cursor wanders on its own (cursor.js); the dots part round it as if it were the pointer */
    const kc = window.KCUR, mz = window.KMaze && KMaze.on() ? KMaze.push() : null, fl = !mz && kc && kc.fly && !mgT;
    const e = hE, ring1 = shelf.dataset.mode === 'ring', sr = stage.getBoundingClientRect(), still = G2.on || !!(window.KStack && KStack.on()),   /* a brick holds still: neither the pointer that steers nor the wandering cursor parts the letters */
      lx = still ? -1e4 : (mz ? mz.x : fl ? kc.x : mx) - sr.left, ly = (mz ? mz.y : fl ? kc.y : my) - sr.top;
    mg += (mgT - mg) * .12;
    /* hold long enough and the swirl becomes a drain: the dots spiral into the pointer and the page falls into the void */
    const hp = hold0 && e < .3 && !gone ? Math.min(1, Math.max(0, (t - hold0 - 250) / 2750)) : 0;   /* three seconds of holding */
    if (hold0 || hp) holdVeil(hp);   /* only its own hold: the contact heading's hold (dotfly.js) uses the same veil */
    if (hp >= 1) { gone = true; hold0 = 0; mgT = 0; intoVoid(sr); }
    WV = WV.filter((q) => t - q.t < 1500); if (!WV.length) wink = null;   /* a wave from the picked planet (universe.js): it runs through the letters and lifts them as it passes */
    const Rr = mz ? mz.r : LT.radius(), foot = innerHeight - sr.top - 18; FL = floor();
    let pushed = 0;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    const ds = s * DOT;   /* every dot the same size */
    for (let pass = 0; pass < 2; pass++) { cx.fillStyle = pass ? wink || acc : fg;
      for (const p of P) {
        if (pass === 0) {   /* move */
          let tx, ty;
          if (e > .001) { const q = spot(p), ep = Math.min(1, Math.max(0, e * 1.4 - p.k * .4));   /* the name pours: each dot in its own time, sideways first and then down */
            tx = mix(p.hx, q[0], ep); ty = mix(p.hy, q[1], ep * ep); }
          else { tx = p.hx; ty = p.hy; }
          if (p.mz) { tx = p.mz[0]; ty = p.mz[1]; }   /* the maze game has borrowed this dot for a wall (maze.js) */
          if (isNaN(p.x)) { p.x = tx; p.y = ty; }
          if (p.free) { if (p.rest) { p.hv = 1; p.hot = true; } else { p.vy += .32; p.vx *= .985; p.x += p.vx; p.y += p.vy;
            if (p.y > foot) { p.y = foot - Math.random() * 2; p.vy *= -.28; p.vx *= .7; if (Math.abs(p.vy) < .6) { p.rest = true; p.vx = p.vy = 0; } } p.hv = 1; } }   /* once it has bounced out it lies still */
          else if (t < p.dl && p.kn && !mz) { const a = p.kn[1] + t * .005 * (1.6 - p.kn[0] / 11), r = p.kn[0] * (.75 + .25 * Math.sin(t * .006 + p.k)); p.x = W / 2 + Math.cos(a) * r; p.y = innerHeight / 2 + Math.sin(a) * r; p.vx = p.vy = 0; }
          else if (t < p.dl) { p.vx *= .9; p.vy *= .9; p.x += p.vx + Math.sin(t / 500 + p.k * 9) * .12; p.y += p.vy; }
          else { for (const q of WV) { const r = (t - q.t) * .62, dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1, b = Math.abs(d - r); if (b < 34) { const f = (1 - b / 34) * .95; p.vx += dx / d * f * .5 + (p.k - .5) * f * .9; p.vy += dy / d * f; p.hv = 1; } }
            pushed += LT.push(p, p.x - lx, p.y - ly, Rr, mg, hp); const hv = LT.cool(p);
            if (e > .001 && !p.hv && mg < .02 && (e > .98 || Math.abs(tx - p.x) + Math.abs(ty - p.y) < 40)) { p.x = tx; p.y = ty; p.vx = p.vy = 0; }   /* scrolling: exactly where the scroll puts it, no spring, no wobble */
            else { LT.pull(p, tx - p.x, ty - p.y, e > .001 ? .05 : .075 - .02 * hv, mg); p.x += p.vx; p.y += p.vy; } }
          p.hot = p.hv > .05 && Math.abs(tx - p.x) + Math.abs(ty - p.y) > 2.5; }
        if (!!p.hot !== (pass === 1)) continue;
        /* draw: full strength as letters; in the ground, as the light falls there. No ground under the grid, the list or the phone's column */
        let al = p.a; if (e > .001) { al = mix(p.a, lit(p), e); if (!ring1 || col) al *= 1 - e; }
        if (t < p.dl) al *= .35 + .65 * Math.min(1, Math.max(0, 1 - (p.dl - t) / 900));
        if (al < .02) continue; cx.globalAlpha = Math.min(1, al); cx.fillRect(p.x - ds / 2, p.y - ds / 2, ds, ds); } }
    if (hp > 0) LT.dial(cx, lx, ly, hp, acc);
    cx.globalAlpha = 1;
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
  const holdVeil = (hp) => { if (!gone) LT.veil(hp, mx, my); };
  const intoVoid = (sr, pts, from) => { snd(70, .9, .09, 'sine'); LT.fall(pts || P.map((p) => [p.x + sr.left, p.y + sr.top, p.vx, p.vy]), from || (pts ? 'contact' : 'hero')); };
  addEventListener('pageshow', (ev) => { if (ev.persisted) gone = false; });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(build));
  new MutationObserver(colours).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-tint', 'data-style'] });   /* the dots take a new theme's colour even when this canvas is off screen (dotfly.js draws with it) */
  return { build, colours,
    floor,
    halo: () => { const sr = stage.getBoundingClientRect(); FL = floor(); return P.map((p) => { const q = spot(p); return [q[0] + sr.left, q[1] + sr.top, col || shelf.dataset.mode !== 'ring' ? .3 : lit(p), p.k]; }); },
    wave: (x, y, c) => { const sr = stage.getBoundingClientRect(); if (hE > .3 || G2.on || WV.length > 3) return; WV.push({ x: x - sr.left, y: y - sr.top, t: performance.now() }); wink = c; colours(); if (!raf && vis) raf = requestAnimationFrame(loop); },
    dot: () => s * DOT, fg: () => fg, acc: () => acc,
    hide: (o) => { cv.style.opacity = o ? '0' : ''; },
    /* the contact heading's dots (dotfly.js) share the hold: the same veil, the same three seconds, the same fall into the void */
    veil: (hp) => holdVeil(hp), gone: () => gone,
    toVoid: (pts, from) => { if (gone) return; gone = true; intoVoid(stage.getBoundingClientRect(), pts, from); },
    points: () => { const sr = stage.getBoundingClientRect(); return P.map((p) => [p.hx + sr.left, p.hy + sr.top, p.ci]); },
    /* lend the dots to the maze: one screen spot each (null gives them back), leaving in a wave from left to right */
    form: (spots) => { const sr = stage.getBoundingClientRect(), t = performance.now();
      P.forEach((p, i) => { const q = spots && spots[i]; p.mz = q ? [q[0] - sr.left, q[1] - sr.top] : null; p.free = false; p.hv = 1; p.dl = t + (q ? (p.hx / W) * 380 : Math.random() * 300); if (!raf && vis) raf = requestAnimationFrame(loop); }); },
    burst: (ci, bx, by) => P.forEach((p) => { if (p.ci !== ci) return; p.free = true; p.rest = false; p.vx = bx * .3 + (Math.random() - .5) * 5; p.vy = -1 - Math.random() * 5 + by * .15; }),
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
  const on = !!a && !rdrag && !G2.on && !e.target.closest('.sv'); if (on !== CB.on) { CB.on = on; curB.classList.toggle('on', on); }
  if (a && !CALM && !rdrag) { const b = a.getBoundingClientRect(), v = TL.get(a) || { x: 0, y: 0, tx: 0, ty: 0 };   /* the same lean as a grid picture */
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
const dealList = () => { wlist.innerHTML = `<div class="wl-hd" aria-hidden="true"><span>${esc(T('kHProj'))}</span><span>${esc(T('kHType'))}</span><span>${esc(T('kHCat'))}</span><span>${esc(T('kHYear'))}</span><span></span></div>` +
  list.map((p, i) => `<a class="wl-r" href="${href(p)}" data-i="${i}"><b class="wl-t">${esc(X(p).title)}</b><span class="wl-k">${esc(typeOf(p))}</span><span class="wl-c">${catsOf(p)}</span><span class="wl-y" dir="ltr">${esc(yearOf(p))}</span><span class="wl-go" aria-hidden="true">${AR ? '↖' : '↗'}</span></a>`).join('') +
  `<p class="wl-none" hidden>${esc(T('kNone'))}</p>`;
wlPrev.innerHTML = list.map((p) => `<img data-src="${small(p.img)}" alt="" decoding="async">`).join('');
  rowsL = $$('.wl-r', wlist); itemsG = $$('#track li'); prevImgs = [...wlPrev.children]; }; let rowsL, itemsG, prevImgs; dealList();

/* categories: only those the shown projects actually use, each with its count */
let cat = 'all'; try { cat = sessionStorage.getItem('k-cat') || 'all'; } catch (e) {}
const dealCats = () => { const used = HOME.filter((k) => list.some((p) => (p.cats || []).includes(k)));
if (cat !== 'all' && !used.includes(cat)) cat = 'all';
catsEl.innerHTML = ['all', ...used].map((k) => `<button type="button" data-k="${k}" aria-pressed="${k === cat}">${esc(k === 'all' ? T('kAllC') : CATS[k][CL])}<sup dir="ltr">${k === 'all' ? list.length : list.filter((p) => p.cats.includes(k)).length}</sup></button>`).join(''); }; dealCats();
const hit = (i) => cat === 'all' || (list[i].cats || []).includes(cat);
window.__kHit = hit;
const ringOff = () => { if (!built) return; if (deckNow().join() === deck.join()) return; built = false; pos = 0; front = 0; buildRing(); if (rowOn() && HL0 && !body.classList.contains('morph') && scrollY > HL0.top + HL0.span) scrollTo({ top: HL0.top + HL0.span, behavior: 'instant' }); };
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
  const cs = getComputedStyle(track), W = Math.floor(track.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + .001);
  if (W < 50) return;
  const G = innerWidth < 760 ? 8 : 12, T = Math.max(210, Math.min(340, innerWidth * .21));
  const vis = itemsG.filter((li) => !li.hidden), ratio = (li) => { const im = li.querySelector('img'); return im && im.naturalWidth ? im.naturalWidth / im.naturalHeight : 1.4; };
  const put = (li, w, h) => { li.style.width = w + 'px'; li.style.height = h + 'px'; li.style.setProperty('--ih', h + 'px'); };   /* on a phone the title stands under the picture, so the picture keeps this height and the card grows */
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
const jWatch = () => itemsG.forEach((li) => { const im = li.querySelector('img'); if (im && !im.complete) im.addEventListener('load', jSoon, { once: true }); }); jWatch();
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
  const i = +r.dataset.i; if (i !== PV.cur) { PV.cur = i; prevImgs.forEach((im) => im.classList.remove('was')); prevImgs.forEach((im) => { if (im.classList.contains('on')) { im.classList.remove('on'); im.classList.add('was'); } }); prevImgs[i].classList.add('on'); [i, i + 1, i - 1, i + 2].forEach((k) => { const im = prevImgs[k]; if (im && im.dataset.src) { im.src = im.dataset.src; im.removeAttribute('data-src'); } }); }
  if (!PV.raf) PV.raf = requestAnimationFrame(pvTick); });
wlist.addEventListener('pointermove', (e) => { PV.tx = e.clientX; PV.ty = e.clientY; });
const pvOff = () => { PV.on = false; wlPrev.classList.remove('on'); };
wlist.addEventListener('pointerleave', pvOff); addEventListener('scroll', () => { if (PV.on && !wlist.matches(':hover')) pvOff(); }, { passive: true });


/* grid pictures keep their own proportions, so the landing spots are measured again as each one arrives */
let imT = 0; const imWatch = () => $$('#track img').forEach((im) => { if (!im.complete) im.addEventListener('load', () => { clearTimeout(imT); imT = setTimeout(() => window.__kw && window.__kw(), 120); }, { once: true }); }); imWatch();

/* ---------- another universe: the opening line, the shelf, its fields, the sidebar and the colour all follow at once ---------- */
{ const redeal = () => { deal(); cat = 'all'; dealGrid(); dealList(); dealCats(); built = false; front = 0; pos = 0; setCat('all', false);
    if (shelf.dataset.mode === 'ring' || body.classList.contains('morph')) { buildRing(); draw(); } jWatch(); justify(); imWatch(); dispatchEvent(new CustomEvent('k-list')); if (HL0) hLayout(); };
  let n = 0; document.addEventListener('kuni', () => { const me = ++n; if (window.KGAME && KGAME.busy()) playStop(); PREF.tint = KU.tint(); applyPref();
    const l1 = $('.hero-tx .sub-l'), U = UNIVERSE[KU.get()], say = () => { l1.textContent = U ? U.line[AR ? 1 : 0] : T('kHeroSub'); if (window.__kd) window.__kd(); };
    if (CALM) { say(); redeal(); return; }
    l1.animate([{ opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(8px)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = (e) => { if (me !== n) return; say(); e.target.cancel(); l1.animate([{ opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' }); };
    if (body.dataset.v !== 'work') return redeal();
    /* below the hero the pictures in both glide to their new places; behind the greeting the wheel goes out and comes back with the new cards */
    if (!body.classList.contains('morph')) { const y = HL0 ? Math.min(scrollY, HL0.top + HL0.span) : scrollY; KM.swap(() => { redeal(); scrollTo({ top: y, behavior: 'instant' }); }, picsNow); return; }
    ring.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' }).onfinish = (e) => { if (me !== n) { e.target.cancel(); return; } redeal(); e.target.cancel(); ring.animate([{ opacity: 0, translate: '0 60px' }, { opacity: 1, translate: '0 0' }], { duration: 1000, easing: 'cubic-bezier(.16,1,.3,1)' }); }; });
  addEventListener('pageshow', (e) => { if (!e.persisted) return; let k = 'all'; try { k = localStorage.getItem('k-uni') || 'all'; } catch (er) {} if (KU.get() !== k) { KU.sync(); document.dispatchEvent(new CustomEvent('kuni', { detail: KU.get() })); } }); }


/* ---------- the profile photo grows into the About card: the round crop opens out into the card's portrait, then the rest of the card arrives ---------- */
{ const av = $('.top .av'); let busy = false;
  const warm = () => { const im = $('#idc .gc-ph img'); if (im) im.loading = 'eager'; }; if (av) ['pointerenter', 'pointerdown', 'focus'].forEach((n) => av.addEventListener(n, warm, { once: true }));   /* the portrait is on its way before the press ends */
  if (av) av.addEventListener('click', async (e) => { if (CALM || e.metaKey || e.ctrlKey || body.dataset.v === 'about') return;
    e.preventDefault(); e.stopPropagation(); if (busy) return; busy = true;
    const a = av.getBoundingClientRect(), fly = document.createElement('div'), card = $('#idc .gc-ph img'), im = new Image(); fly.className = 'av-fly'; im.alt = ''; im.src = (card && card.currentSrc) || 'assets/portrait-520.webp';
    await im.decode().catch(() => {}); fly.append(im);
    go('about', true, false, () => { const ph = $('#idc .gc-ph'), gc = $('#idc .gc'); if (!ph) { busy = false; return; }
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
      setTimeout(() => { ph.style.visibility = ''; fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => { fly.remove(); busy = false; }; }, D + 110); })); }, '.gc'); }, true); }

arrows();

/* ---------- opening a project and coming back (door in motion.js): which picture leaves, and which one the cover returns to ---------- */
const D2 = KM.door, byId = (id) => PRE + 'work/' + id + '/', projOf = (id) => list.find((p) => p.caseId === id), cardOf = (id) => { const h = byId(id), md = shelf.dataset.mode;
  if (md === 'ring' || body.classList.contains('morph')) { if (!built) buildRing(); return [...cam.children].find((a) => a.getAttribute('href') === h); } const a = $(md === 'grid' ? `#track li a[href="${h}"]` : `#wlist a[href="${h}"]`); return a && !a.hidden && !(a.closest('li') || a).hidden ? a : null; };
const frameOf = (a) => a && (a.querySelector('.rp') || a.querySelector('.im'));
const onShelf = (a) => a && a.matches('#ringCam a, #track li a, #wlist a');
D2.find = (id, a) => { if (!onShelf(a)) return null; if (!a.matches('.wl-r')) return frameOf(a); const p = projOf(id);
  return wlPrev.classList.contains('on') && wlPrev.checkVisibility() && a.matches(':hover') ? wlPrev : p && p.img ? D2.ghost(a, small(p.img)) : null; };
/* the card a project came from, brought into view if it is not: the row turned to it, the grid or list scrolled to it */
const bring = (id, force) => { if (force && FX && HL0) { scrollTo({ top: HL0.top + HL0.span, behavior: 'instant' }); pos = tgt = rowGoal(); hFrame(true); }   /* past the hero first: only there is the shelf in its own view */
  const a = cardOf(id); if (!a) return null; const md = shelf.dataset.mode, f = frameOf(a) || a, r0 = f.getBoundingClientRect(), whole = r0.top > 60 && r0.bottom < innerHeight - 20 && r0.left > -r0.width * .3 && r0.right < innerWidth + r0.width * .3;
  a.classList.add('near'); $$('img[loading]', a).forEach((im) => im.removeAttribute('loading'));
  if (force || !whole) { const kn = md === 'ring' ? [...cam.children].indexOf(a) : -1;
    if (FX && HL0 && (force || rowOn())) { scrollTo({ top: HL0.top + HL0.span + (kn > 0 && rowOn() ? rowPos(kn) * SPX : 0), behavior: 'instant' }); pos = tgt = rowGoal(); hFrame(true); } else if (force) scrollTo({ top: shelf.getBoundingClientRect().top + scrollY - 90, behavior: 'instant' });
    if (md === 'ring') draw();
    if (!(md === 'ring' && rowOn())) { const r = f.getBoundingClientRect(); if (r.bottom > innerHeight - 40 || r.top < 80) scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: 'instant' }); } }
  return a; };
D2.land = (id) => { if (body.dataset.v !== 'work') return null; const l = D2.last; if (l && l[0] === id && l[1] && !l[1].closest('#ringCam, #track, #wlPrev, .vtghost')) return l[1];   /* opened from somewhere else on this page (the recruiter view): back to that picture */
  const a = bring(id); if (!a) return null; if (!a.matches('.wl-r')) return frameOf(a); const p = projOf(id); wlPrev.classList.remove('on'); return p && p.img ? D2.ghost(a, small(p.img), true) : null; };
/* a page loaded anew after a project (its close button, or a browser that did not keep this page): it opens already scrolled to that project */
let backId = ''; try { if (sessionStorage.getItem('k-back')) { backId = sessionStorage.getItem('k-from') || ''; sessionStorage.removeItem('k-back'); sessionStorage.removeItem('k-from'); }
  const d = D2.came(), nav = performance.getEntriesByType('navigation')[0]; if (!backId && d && d[0] && !d[1] && nav && nav.type === 'back_forward') backId = d[0]; } catch (er) {}
if (backId && body.dataset.v === 'work') {
  /* nothing else moves while the cover glides back: no entrance fades on the page, and the ring holds still until it lands */
  root.classList.add('vtb'); hold = true; let rel = () => { hold = false; rel = () => {}; };
  addEventListener('pagereveal', (e) => { if (e.viewTransition) e.viewTransition.finished.finally(() => setTimeout(rel, 250)); else rel(); }, { once: true }); setTimeout(() => rel(), 2500);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (FX) hLayout();
  if (!bring(backId, true)) scrollTo({ top: FX && HL0 ? HL0.top + HL0.span : shelf.getBoundingClientRect().top + scrollY - 90, behavior: 'instant' }); }
})();

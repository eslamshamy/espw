(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const root = document.documentElement, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const pad = (n, l = 2) => String(n).padStart(l, '0');
const EMAIL = ['info', 'eslamshamy.com'].join('@');   /* built here so the address isn't sitting in the page source for scrapers */
const LOWEND = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;   /* fewer dots on modest devices */
const SLUG_OF = { 'explore-imet': 'imet', 'ai-memory-box': 'memory', 'compredict-brand': 'compredict', 'tectonic-chair': 'chair', 'misaha-podcast': 'misaha' };
const CASE_OF = { 'explore-imet': 'imet', 'bauhausifier': 'bauhausifier', 'ai-memory-box': 'memory-box' };
const N = 5; // highlights on the home reel; the full list lives on the projects page

/* ---------- language ---------- */
let lang = 'en'; try { if (localStorage.getItem('lang') === 'ar') lang = 'ar'; } catch (e) {} try { const pl = document.querySelector('meta[name=page-lang]'); if (pl) lang = pl.content; } catch (e) {}   /* the /ar/ pages are Arabic whatever was chosen before */
const T = k => I18N[lang][k], rtl = () => lang === 'ar';
/* "reduce motion": the dots stop drifting and the reel stops leaning; they still answer the pointer */
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* coming from the scan: its points were flattened onto these exact spots, so the loader's first dots start there (read once) */
let SCAN_DOTS = null, handed = false;
try { if (root.classList.contains('from-scan')) SCAN_DOTS = JSON.parse(sessionStorage.getItem('scanDots') || 'null'); sessionStorage.removeItem('scanDots'); } catch (e) {}
const takeScanDots = () => { const v = SCAN_DOTS; SCAN_DOTS = null; if (v) handed = true; return Array.isArray(v) && v.length ? v : null; };
/* ---------- who is visiting: architecture, design or research (?for=… or the chooser on the intro) ---------- */
const WHO = ['all', 'architecture', 'design', 'research']; let who = 'all';
try { const q = new URLSearchParams(location.search).get('for'); if (WHO.includes(q)) localStorage.setItem('for', q); const s = localStorage.getItem('for'); if (WHO.includes(s)) who = s; } catch (e) {}
document.body.dataset.accent = who;   /* a universe only changes the accent colour */
const LEAD = { all: ['sensors', 'imet', 'dessau', 'thissite'], architecture: ['bahrain', 'murrine', 'biomorphic', 'mosque', 'newhope'], design: ['sensors', 'dessau', 'a2o', 'bauhausifier', 'compredict'], research: ['imet', 'memory', 'newlands', 'bahrain', 'newhope'] };
let reel = [];
/* the three facts under each reel card (Context, Year, Country) and its categories, from the one project list */
const factsOf = s => { const a = ALL_PROJECTS.find(q => q.slug === s); if (!a) return {}; const m = projMeta(a, rtl() ? 'ar' : 'en'); return { ctx: m.ctx, country: m.country, cats: a.cats }; };
const reelOf = () => !LEAD[who] ? PROJECTS.slice(0, N).map((p, i) => Object.assign({}, p, rtl() ? I18N.ar.projects[i] : null, { cs: CASE_OF[p.slug] }, factsOf(SLUG_OF[p.slug] || p.slug)))
  : LEAD[who].map(s => { const p = ALL_PROJECTS.find(q => q.slug === s), x = p[rtl() ? 'ar' : 'en'], w = x.title.split(' '), yr = (x.kind.match(/\d{4}/) || [''])[0];
    return { slug: s, scene: p.scene, cs: p.caseId, href: p.href || 'work.html', cta: T('viewAll'), title: w.length > 1 ? [w.slice(0, -1).join(' '), w[w.length - 1]] : ['', w[0]], years: yr, desc: x.desc, ...factsOf(s) }; });
const heroTxt = k => k === 1 && who !== 'all' ? T('whoLine')[who] : T('heroSeq')[k];
const capOf = () => '';
function setWho(w) { who = w; document.body.dataset.accent = w; try { localStorage.setItem('for', w); } catch (e) {} render(); }
/* crossing over: the sheet tears from the click, the cloud stutters, and a note says where you landed */
/* changing universe: one quiet glitch for all of them, inside the interface itself: the text recompiles, a few things twitch,
   a render line passes and a console line reports it */
let shifting = false;
/* hovering a universe word: the interface hums, a couple of labels twitch a fraction of a pixel */
let hg = 0;
/* hovering a universe word previews it: the dots lean toward that universe's way of drawing and take on its colour (eased in and out) */
const PEEK = { w: '', m: 0, k: '' }, WIDE = matchMedia('(min-width: 901px)');
/* each universe's three halftone inks: greens for the architect, print colours for the designer, yellows for the researcher */
const PEEKS = { architecture: ['rgb(22,132,92)', 'rgb(96,190,140)', 'rgb(12,80,56)'], design: ['rgb(230,59,31)', 'rgb(242,185,15)', 'rgb(31,63,216)'], research: ['rgb(242,185,15)', 'rgb(222,142,18)', 'rgb(150,108,8)'] };
const GLY = '01<>/{}[]=_;:#$*+', coding = new Map(); let recompiling = false;
/* hovering a universe: nothing moves; now and then a label's letters run through code glyphs, left to right, and come back */
function hoverGlitch(on, now) { clearInterval(hg);
  if (now) coding.forEach((o, el) => { clearInterval(el._gl); el._gl = 0; if (el.firstChild && el.firstChild.nodeType === 3) el.firstChild.nodeValue = o; coding.delete(el); });   /* the switch reads the real text, so restore it at once */
  if (!on || CALM) return;
  const pool = $$('#nav a, .hero-b > span:not(#rolesSw), .hero-b a, .hero-r span, #rolesSw button').filter(el => { const r = el.getBoundingClientRect();
    return el.childNodes.length === 1 && el.firstChild.nodeType === 3 && el.textContent.trim().length > 1 && r.width && r.top < innerHeight && r.bottom > 0; });
  const code = el => { if (el._gl || recompiling) return;   /* never while the page is recompiling: it would save half-scrambled text as the original */
    const t = el.firstChild, o = t.nodeValue, n = o.length; let i = -1; coding.set(el, o);
    el._gl = setInterval(() => { i++;
      if (i > n + 1) { clearInterval(el._gl); el._gl = 0; coding.delete(el); if (el.firstChild === t) t.nodeValue = o; return; }
      t.nodeValue = [...o].map((c, k) => c !== ' ' && k >= i - 2 && k <= i ? GLY[Math.random() * GLY.length | 0] : c).join(''); }, 34); };
  const tick = () => { if (Math.random() < .8) { const el = pool[Math.random() * pool.length | 0]; if (el) code(el); } };
  tick(); hg = setInterval(tick, 300); }
function glitch(w, first) { hoverGlitch(false, true); const b = document.body, GL = '01<>/{}[]=+*#_;:|$%&';
  /* 1. the text on screen corrupts into code and decodes again, word by word, as if the page were being recompiled */
  const nodes = [], tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, { acceptNode: n => { const t = n.nodeValue.trim(), el = n.parentElement;
    if (t.length < 2 || t.length > 42 || !el || el.closest('script, style, canvas, #pg, #glog, svg, #loader, #curtain, #rd, #toast, #menu')) return NodeFilter.FILTER_REJECT;
    const r = el.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
  const run = () => { recompiling = true; nodes.length = 0; while (tw.nextNode() && nodes.length < 90) nodes.push({ n: tw.currentNode, o: tw.currentNode.nodeValue, d: Math.random() * .35 });
    const t0 = performance.now(), D = 620;
    (function f(now) { const p = Math.min(1, (now - t0) / D);
      nodes.forEach(q => { if (!q.n.isConnected) return; const k = (p - q.d) / .55, s = q.o; q.n.nodeValue = k >= 1 ? s : [...s].map((c, i) => c === ' ' || k > i / s.length ? c : GL[Math.random() * GL.length | 0]).join(''); });
      if (p < 1) requestAnimationFrame(f); else { nodes.forEach(q => { if (q.n.isConnected) q.n.nodeValue = q.o; }); recompiling = false; } })(t0); };
  /* 2. a few elements twitch a pixel with a thin colour fringe */
  const pool = $$('#nav a, #nav button, .hero-b span, .hero-b a, h1, h2, h3, .mono').filter(el => { const r = el.getBoundingClientRect(); return r.width && r.top < innerHeight && r.bottom > 0; });
  let ticks = 0; const jit = setInterval(() => { $$('.gl-j').forEach(el => el.classList.remove('gl-j')); if (++ticks > 7) return clearInterval(jit);
    for (let i = 0; i < 5; i++) { const el = pool[Math.random() * pool.length | 0]; if (el) { el.style.setProperty('--gx', (Math.random() < .5 ? -1 : 1) * (1 + Math.random() * 2) + 'px'); el.classList.add('gl-j'); } } }, 70);
  /* 3. one fine render line sweeps down the sheet */
  const ln = $('#glline') || b.appendChild(Object.assign(document.createElement('i'), { id: 'glline' })); ln.classList.remove('go'); void ln.offsetWidth; ln.classList.add('go');
  /* 4. a console line types what just happened */
  if (!first || w !== 'all') { const lg = $('#glog') || b.appendChild(Object.assign(document.createElement('div'), { id: 'glog', className: 'mono' })), cmd = `/eslamverse.load("${w}")`;
    clearInterval(lg._i); clearTimeout(lg._t); lg.classList.add('on'); let i = 0; lg.innerHTML = '<span></span><b></b>';
    lg._i = setInterval(() => { lg.firstChild.textContent = cmd.slice(0, ++i); if (i >= cmd.length) { clearInterval(lg._i); setTimeout(() => lg.lastChild.textContent = ': Done;', 160); lg._t = setTimeout(() => lg.classList.remove('on'), 1700); } }, 18); }
  /* the swap itself happens at once, then the new page decodes into place */
  setWho(w); requestAnimationFrame(run); setTimeout(() => { shifting = false; }, 650); }
let lastSw = 0;
function jump(w, e, first) { const now = performance.now(), quick = !first && (shifting || now - lastSw < 1000); lastSw = now;
  if (quick) { hoverGlitch(false, true); document.body.classList.remove('peek'); PEEK.w = ''; setWho(w); return; }   /* flicking between worlds: no glitch, just the new world at once */
  if (shifting) return; shifting = true; document.body.classList.remove('peek'); PEEK.w = '';
  P.forEach(p => { const a = Math.random() * 6.283, f = 3 + Math.random() * 8; p.vx += Math.cos(a) * f; p.vy += Math.sin(a) * f; });   /* a gentle stir, not a burst */
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setWho(w); shifting = false; return; } glitch(w, first); }

/* ---------- theme (circular wipe from the toggle) ---------- */
let ink = '17,17,17', hot = '230,59,31';
const readCols = () => { const s = getComputedStyle(root), g = n => s.getPropertyValue(n).trim().split(/\s+/).join(','), b = root.classList.contains('blue');
  ink = g('--ink'); hot = getComputedStyle(document.body).getPropertyValue('--hot').trim().split(/\s+/).join(',') || (b ? g('--yel') : g('--blue')); const tt = $('#themeT'); if (tt) tt.textContent = T(b ? 'blueprint' : 'paper'); };
try { if (localStorage.getItem('sheet') === 'blue') root.classList.add('blue'); } catch (e) {}
const wipe = (e, fn) => { root.style.setProperty('--tx', e.clientX + 'px'); root.style.setProperty('--ty', e.clientY + 'px'); document.startViewTransition && !document.hidden ? (vt => { ['ready', 'finished', 'updateCallbackDone'].forEach(k => vt[k].catch(() => {})); return vt; })(document.startViewTransition(fn)) : fn(); };
/* v3: one sheet colour, no switch */;
$('#lang').addEventListener('click', e => { if (document.querySelector('meta[name=page-lang]')) { try { localStorage.setItem('lang', 'en'); } catch (e) {} LSW.nav(false, location.pathname.replace(/\/ar\//, '/') + location.search + location.hash); return; }   /* an /ar/ address switches to its English twin */ LSW.inPage(!rtl(), () => { lang = rtl() ? 'en' : 'ar'; try { localStorage.setItem('lang', lang); } catch (e) {} render(); }); });

/* ---------- render everything that carries text ---------- */
const track = $('#track'), ruler = $('#ruler'), state = $('#state'), endcard = $('#endcard'), secs = $$('[data-sec]'), secName = $('#secName'); let secI = -1;
$('#allN').textContent = ALL_PROJECTS.length;
let cards = [], rBtns = [], sWords = [], mqW = 0;
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target); $$('[data-count]', e.target).forEach(countUp); }), { threshold: .2 });
function render() { if (window.bfOn) { bfIn.innerHTML = briefHTML(); $('#bfX').addEventListener('click', ev => setBrief(false, ev)); }
  root.lang = lang; root.dir = rtl() ? 'rtl' : 'ltr';
  $$('[data-i18n]').forEach(el => el.textContent = T(el.dataset.i18n)); $$('[data-i18n-html]').forEach(el => el.innerHTML = T(el.dataset.i18nHtml));
  $('#menuT').textContent = T(document.body.classList.contains('menu') ? 'close' : 'menu'); readCols();
  $('#mqIn').innerHTML = T('marquee').map(w => `<span>${w}</span><i>✕</i>`).join('').repeat(4); mqW = 0;

  /* the universe switch: four dots in the header (and a labelled row in the phone menu), usable from anywhere on the page */
  [['#uniSw', false], ['#menuUni', true]].forEach(([sel, lab]) => { const el = $(sel); if (!el) return;
    el.innerHTML = WHO.map((k, i) => `<button type="button" data-w="${k}" class="${k === who ? 'on' : ''}" aria-pressed="${k === who}" aria-label="${T('who')[k]}"${lab ? '' : ' data-tip="verse"'}><i></i>${lab ? `<span>${T('who')[k]}</span>` : ''}</button>`).join('');
    $$('button', el).forEach(b => b.addEventListener('click', e => { if (b.dataset.w !== who) jump(b.dataset.w, e); })); });
  exploreSync(); const rs = $('#rolesSw'); if (rs) { rs.classList.toggle('picked', who !== 'all');
  rs.innerHTML = WHO.slice(1).map(k => `<button type="button" data-w="${k}" class="${k === who ? 'on' : ''}" aria-pressed="${k === who}" title="${k === who ? T('swBack') : T('swTo')}">${T('rolesW')[k]}</button>`).join('<i>·</i>');
  $$('button', rs).forEach(b => { const on = () => { PEEK.w = b.dataset.w; rs.dataset.peek = b.dataset.w; document.body.dataset.peek = b.dataset.w; document.body.classList.add('peek'); hoverGlitch(true); }, off = () => { PEEK.w = ''; rs.removeAttribute('data-peek'); document.body.removeAttribute('data-peek'); document.body.classList.remove('peek'); hoverGlitch(false); };
    b.addEventListener('pointerenter', on); b.addEventListener('focus', on); b.addEventListener('pointerleave', off); b.addEventListener('blur', off);
    b.addEventListener('click', e => jump(b.dataset.w === who ? 'all' : b.dataset.w, e)); }); }
  const hud = $('#hud'), H = null;   /* the intro callouts are retired */ hud.innerHTML = H ? H.map((x, i) => `<div class="co c${i + 1}"><b class="mono">${x[0]}</b><span class="mono">${x[1]}</span><i class="ld"></i><i class="nd"></i></div>`).join('') : '';
  if (H) $$('.co span', hud).forEach((s, i) => setTimeout(() => scramble(s, H[i][1]), 500 + i * 180));
  const cvb = $('.cv-btn'), cvf = 'Eslam-ElShamy-CV' + (who === 'all' ? '' : '-' + who) + '.pdf'; cvb.href = 'assets/' + cvf; cvb.setAttribute('download', cvf);
  $$('.card', track).forEach(c => c.remove()); ruler.querySelectorAll('button').forEach(b => b.remove());
  reel = reelOf(); reel.forEach((p, i) => { const ar = rtl() ? '↖' : '↗', cs = p.cs;
    endcard.insertAdjacentHTML('beforebegin', `<article class="card" id="${p.slug}">
      <div class="num" dir="ltr">${pad(i + 1)}</div>
      <i class="u-bg" aria-hidden="true"><span class="u-cap">${capOf(p, i)}</span></i>
      <a class="frame" ${cs ? `href="${rtl() ? 'ar/' : ''}work/${cs}/" data-leave` : `href="${p.href}" target="_blank" rel="noopener"`} data-cursor="curOpen" draggable="false"><canvas aria-hidden="true"></canvas><span class="tag mono">${cs ? T('caseStudy') : p.cta} ${ar}</span></a>
      <div class="info"><h3><span><b>${p.title[0]}</b></span><span><b>${p.title[1]}</b></span></h3>
        <dl class="mono"><div><dt>${T('cFor')}</dt><dd>${p.ctx || p.org || '—'}</dd></div><div><dt>${T('cYear')}</dt><dd dir="ltr">${p.years || '—'}</dd></div><div><dt>${T('cSheet')}</dt><dd>${p.country || '—'}</dd></div></dl>
        <p>${p.desc}</p>${(p.cats || []).length ? `<div class="cats mono">${p.cats.map(c => `<span>${CATS[c][rtl() ? 'ar' : 'en']}</span>`).join('')}</div>` : ''}</div></article>`);
    ruler.insertAdjacentHTML('beforeend', `<button type="button" aria-label="${p.title.join(' ')}"><span class="mono">${pad(i + 1)}</span></button>`); });
  cards = $$('.card').map(el => ({ el, num: $('.num', el), frame: $('.frame', el), cv: $('canvas', el) })); rBtns = $$('button', ruler);
  cards.forEach(c => { c.frame.addEventListener('pointermove', e => { const b = c.frame.getBoundingClientRect();
      c.frame.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 7 + 'deg'); c.frame.style.setProperty('--rx', ((e.clientY - b.top) / b.height - .5) * -7 + 'deg'); });
    c.frame.addEventListener('pointerleave', () => { c.frame.style.setProperty('--rx', '0deg'); c.frame.style.setProperty('--ry', '0deg'); });
    c.frame.addEventListener('click', e => { if (wasDrag) return e.preventDefault(); if (c.frame.hasAttribute('data-leave')) { e.preventDefault(); document.body.classList.add('leaving'); setTimeout(() => location.href = c.frame.href, window.NAVDELAY ?? 900); } }); });
  rBtns.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: cardY(i), behavior: 'smooth' })));

  state.innerHTML = T('about').split(' ').map(w => `<span>${w}</span>`).join(' '); sWords = $$('span', state);
  $$('.rv, .stats').forEach(el => io.observe(el));
  activeCard = -2; tx = 0; secI = -1; measure(); buildTargets(true); document.dispatchEvent(new Event('langchange'));
}
function countUp(el) { const n = +el.dataset.count, s = el.dataset.suf || '', a = performance.now();
  (function f(now) { const p = clamp((now - a) / 1400), v = 1 - Math.pow(1 - p, 4); el.textContent = Math.round(n * v) + s; if (p < 1) requestAnimationFrame(f); })(a); }

/* ---------- loader ---------- */
const loader = $('#loader'), t0 = performance.now(), DUR = root.classList.contains('from-scan') ? 1300 : 2000; let introT = 0;
const SEEN = root.classList.contains('seen'); try { sessionStorage.setItem('seen', '1'); localStorage.setItem('seen', '1'); } catch (e) {}
const LD = { on: false };   /* while the loader is up the intro's own dots are alive underneath it */
const opened = () => { document.body.classList.remove('loading'); document.body.classList.add('ready'); introT = performance.now(); };
if (SEEN) { loader.classList.add('done'); loader.style.display = 'none'; opened(); }
else {
  /* a progress line sits exactly on the header's lower edge, with the name, title and a status word above it. The dots under the dark sheet are the
     intro's real dots (same positions, same fade-in, same pointer physics), shown only below that line; the loader paints them light. At 100% the sheet
     turns from dark to light while the dots turn from light to dark, so the intro is simply already there */
  LD.on = true; const cv = $('#ldCv'), g = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), rgb = c => c.match(/[\d.]+/g).slice(0, 3).map(Number), cs = getComputedStyle(loader);
  const DARK = rgb(cs.backgroundColor), LIGHT = rgb(cs.color), LINE = 56; let tDone = 0, fin = false;
  const fit = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }; fit(); addEventListener('resize', fit);
  const mixc = u => LIGHT.map((c, i) => Math.round(c + (ink.split(',')[i] - c) * u)).join(',');
  loader.classList.add('in');
  requestAnimationFrame(function frame(now) {
    const e = now - t0, prog = clamp(e / DUR), v = prog < .5 ? 2 * prog * prog : 1 - Math.pow(-2 * prog + 2, 2) / 2, u = tDone ? clamp((now - tDone) / 1400) : 0, eu = u * u * (3 - 2 * u);
    $('#ldBar').style.transform = `scaleX(${v})`; $('#ldMsg').textContent = T('ldMsgs')[Math.min(3, Math.floor(v * 3.99))];
    if (prog >= 1 && !fin) { fin = true; setTimeout(() => { LD.on = false; tDone = performance.now(); loader.classList.add('done'); opened(); }, 350); }
    g.clearRect(0, 0, innerWidth, innerHeight); loader.style.backgroundColor = `rgba(${DARK.join(',')},${1 - eu})`;
    g.save(); g.beginPath(); g.rect(0, LINE, innerWidth, innerHeight); g.clip(); g.fillStyle = `rgb(${mixc(eu)})`;
    for (const p of P) { if (p.a < .02) continue; g.globalAlpha = Math.min(1, p.a); g.fillRect(p.x, p.y, dot, dot); }
    g.restore();
    if (u >= 1) { loader.style.display = 'none'; removeEventListener('resize', fit); return; }
    requestAnimationFrame(frame); });
}

/* ---------- text scramble (Latin only) ---------- */
const GL = 'ABCDEFGHIKLMNOPRSTUVXYZ/—+';
function scramble(el, txt) { if (rtl()) return el.textContent = txt; clearInterval(el._s); let f = 0; el._s = setInterval(() => {
  el.textContent = [...txt].map((c, i) => i < f / 2 || c === ' ' ? c : GL[Math.random() * GL.length | 0]).join(''); if (f++ > txt.length * 2) { clearInterval(el._s); el.textContent = txt; } }, 28); }

/* ---------- cursor, with its coordinates riding along ---------- */
let W = innerWidth, H = innerHeight, px = W * .5, py = H * .4, cx = px, cy = py, moved = false;
const cur = $('#cur'), curT = $('#curT'), chip = $('#chip'), hx = $('#xh .hx'), vx = $('#xh .vx'), xy = $('#xy');
let chipX = 0, chipY = 0, chipR = 0;
let realX = px, realY = py, lastMove = performance.now(), fly = 0;   /* after a few still seconds over the hero, the cursor flies a slow loop through the cloud */
addEventListener('pointermove', e => { px = realX = e.clientX; py = realY = e.clientY; lastMove = performance.now(); fly = 0; moved = true; cur.classList.add('on'); cur.classList.remove('fly');
  const t = e.target.closest ? e.target : document.body, tag = t.closest('[data-cursor]'), row = t.closest('[data-chip]');
  cur.classList.toggle('tag', !!tag); if (tag) curT.textContent = T(dragging ? 'curDrag' : tag.dataset.cursor);
  cur.classList.toggle('link', !tag && !!t.closest('a, button, .xrow, input, textarea'));
  chip.classList.toggle('on', !!row); if (row) chip.textContent = row.dataset.chip;
  xy.classList.toggle('on', !tag && !row); xy.textContent = pad(Math.round(px), 4) + ', ' + pad(Math.round(py), 4); });
addEventListener('pointerdown', () => cur.classList.add('down')); addEventListener('pointerup', () => cur.classList.remove('down'));
document.addEventListener('pointerleave', () => { cur.classList.remove('on'); xy.classList.remove('on'); });
const menuBtn = $('#menuBtn'); menuBtn.addEventListener('pointerenter', () => scramble($('#menuT'), $('#menuT').textContent));

/* magnetic buttons */
$$('.mag').forEach(b => { const s = $('span', b);
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    b.style.transform = `translate(${x * .3}px,${y * .4}px)`; s.style.transform = `translate(${x * .15}px,${y * .2}px)`; b.style.transition = s.style.transition = 'transform .15s'; });
  b.addEventListener('pointerleave', () => { b.style.transition = s.style.transition = 'transform .9s cubic-bezier(.19,1,.22,1), color .4s'; b.style.transform = s.style.transform = ''; }); });

/* contact form: opens the visitor's mail app, like v1 */
const form = $('#form'), send = $('#send');
form.addEventListener('input', () => send.disabled = !form.message.value.trim());
const FORM_URL = (window.SITE && SITE.formEndpoint) || '', formT0 = performance.now();
form.addEventListener('submit', async e => { e.preventDefault(); if (send.disabled) return; const lab = $('span', send), say = t => { lab.textContent = t; }, rest = () => setTimeout(() => say(T('send')), 3400);
  if (form.email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value.trim())) { say(T('invalid')); return rest(); }
  if (form._gotcha.value) { say(T('sent')); form.reset(); send.disabled = true; return rest(); }                  /* a bot filled the hidden field: it is told it worked, and nothing is sent */
  let last = 0; try { last = +localStorage.getItem('lastSend') || 0; } catch (err) {} if (Date.now() - last < 30000) { say(T('wait')); return rest(); }   /* one message every 30 seconds */
  const mail = () => { const body = form.message.value + (form.name.value ? '\n\n' + form.name.value : '') + (form.email.value ? '\n' + form.email.value : '');
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(form.subject.value || 'Hello') + '&body=' + encodeURIComponent(body); say(T('sending')); rest(); };
  if (!FORM_URL) return mail();                                                                                      /* no form service set up: open the visitor's mail app */
  if (performance.now() - formT0 < 4000) { say(T('wait')); return rest(); }                                          /* nobody writes a message in four seconds */
  say(T('sendingNow'));
  try { const fd = new FormData(form); Object.entries(SITE.formExtra || {}).forEach(([k, v]) => fd.append(k, v));
    const r = await fetch(FORM_URL, { method: 'POST', body: fd, headers: { Accept: 'application/json' } }); if (!r.ok) throw new Error('bad status');
    try { localStorage.setItem('lastSend', String(Date.now())); } catch (err) {} say(T('sent')); form.reset(); send.disabled = true; rest(); }
  catch (err) { say(T('sendFail')); setTimeout(mail, 1500); } });
const toast = $('#toast'); $('#mail').textContent = EMAIL; const mm = $('#menuMail'); if (mm) { mm.href = 'mailto:' + EMAIL; mm.textContent = EMAIL; }
{ let ly = scrollY, lastG = 0; addEventListener('scroll', () => { const d = Math.abs(scrollY - ly), n = performance.now(); ly = scrollY;
  if (false && d > 140 && n - lastG > 2600) { lastG = n; const o = WHO.filter(k => k !== 'all' && k !== who), b = document.body;
    b.dataset.ghost = o[Math.random() * o.length | 0]; b.classList.add('glitch'); setTimeout(() => { b.classList.remove('glitch'); delete b.dataset.ghost; }, 160); } }, { passive: true }); }
$('#mail').addEventListener('click', async () => { try { await navigator.clipboard.writeText(EMAIL); toast.textContent = T('copied'); } catch (e) { toast.textContent = EMAIL; }
  toast.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => toast.classList.remove('on'), 1800); });

/* ---------- menu + navigation ---------- */
const setMenu = on => { document.body.classList.toggle('menu', on); menuBtn.setAttribute('aria-expanded', on); $('#menu').setAttribute('aria-hidden', !on); scramble($('#menuT'), T(on ? 'close' : 'menu')); };
menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu')));
$$('.menu-in a').forEach((a, i) => a.style.setProperty('--i', i));
/* page-to-page: five columns drop, then we leave */
endcard.addEventListener('click', e => { e.preventDefault(); if (wasDrag) return; document.body.classList.add('leaving'); setTimeout(() => location.href = endcard.href, window.NAVDELAY ?? 900); });
addEventListener('pageshow', () => document.body.classList.remove('leaving'));
/* menu: Work goes straight to the full projects page */
$$('a[data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); document.body.classList.add('leaving'); setTimeout(() => { location.href = a.href; }, window.NAVDELAY ?? 900); }));
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const el = $(a.getAttribute('href'));
  /* a section opens with its heading just under the header: the big top padding is skipped (the intro, the project reel and the dark contact panel start at their own top) */
  const go = () => { const pt = ['hero', 'work', 'contact'].includes(el.id) ? 0 : (parseFloat(getComputedStyle(el).paddingTop) || 0) - 84;
    scrollTo({ top: el.id === 'hero' ? 0 : Math.max(0, el.getBoundingClientRect().top + scrollY + pt), behavior: 'smooth' }); };
  if (document.body.classList.contains('menu')) { setMenu(false); setTimeout(go, 450); } else go(); });
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const tickClock = () => { const v = fmt.format(new Date()); $$('.clk').forEach(el => el.textContent = v); }; tickClock(); setInterval(tickClock, 1000);

/* ---------- layout ---------- */
const work = $('#work'), pin = $('#pin'), hero = $('#hero'), nav = $('#nav'), giant = $('#giant'), contact = $('#contact');
let trackW = 0, workTop = 0, span = 1, activeCard = -2, tx = 0;
function measure() { W = innerWidth; H = innerHeight; trackW = track.scrollWidth; span = Math.max(1, trackW - W); work.style.height = span + H + 'px'; workTop = work.offsetTop; }
let rsT; addEventListener('resize', () => { measure(); clearTimeout(rsT); rsT = setTimeout(() => buildTargets(false), 200); });
const cardY = i => { const c = cards[i].el.getBoundingClientRect(), t = track.getBoundingClientRect(), d = rtl() ? t.right - c.right : c.left - t.left; return workTop + clamp(d - (W - c.width) / 2, 0, span); };
/* the sections in reading order, for the arrow keys */
const SECS = ['hero', 'work', 'about', 'explore', 'voices', 'blog', 'contact'].map(id => document.getElementById(id));
const secDest = el => { const pt = ['hero', 'work', 'contact'].includes(el.id) ? 0 : (parseFloat(getComputedStyle(el).paddingTop) || 0) - 84; return el.id === 'hero' ? 0 : Math.max(0, el.getBoundingClientRect().top + scrollY + pt); };   /* same landing spot as the menu links */
const live = () => SECS.filter(s => s && !s.hidden);   /* sections hidden for want of content (testimonials, blog) are skipped */
const secNow = () => { let k = 0; live().forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) k = i; }); return k; };
let secLast = { i: 0, t: -9999 };
const secGo = d => { const base = performance.now() - secLast.t < 1100 ? secLast.i : secNow(), i = clamp(base + d, 0, live().length - 1);   /* quick repeated presses add up, even while the page is still gliding */
  secLast = { i, t: performance.now() }; scrollTo({ top: secDest(live()[i]), behavior: 'smooth' }); };
window.SECNAV = { go: secGo };
/* /#experience, /#blog ... open straight at that section once the page is ready (shared links, the 404 page's shortcuts) */
if (/^#(experience|research)$/.test(location.hash)) location.replace((rtl() ? 'ar/' : '') + 'about.html' + location.hash);   /* experience and research now live on the about page */
{ const el = [...SECS].find(x => x && x.id === location.hash.slice(1)); if (el && el.id !== 'hero') { const t = setInterval(() => { if (document.body.classList.contains('ready')) { clearInterval(t); setTimeout(() => scrollTo({ top: secDest(el), behavior: 'instant' }), 350); } }, 100); } }
const blogShown = () => { const r = $('#blog').getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; };
/* left / right arrows: previous / next section (mirrored in Arabic). Inside the project reel they step through the projects first and carry on into the next
   section at either end; in the blog the same happens with the booklets (blog.js) */
addEventListener('keydown', e => {
  if (e.key === 'Escape') return setMenu(false);
  const b = document.body, t = e.target;
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || !b.classList.contains('ready') || b.classList.contains('pg') || b.classList.contains('reading') || b.classList.contains('menu')
    || (t.closest && t.closest('input, textarea, select, [contenteditable=true]'))) return;
  let d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; if (rtl()) d = -d;
  if (blogShown()) return;   /* the blog deck handles its own arrows */
  e.preventDefault(); const y = scrollY;
  if (y >= workTop - 10 && y <= workTop + span + 10) {
    let i = Math.max(-1, activeCard) + d;
    while (i >= 0 && i < reel.length && Math.abs(cardY(i) - y) < 12) i += d;   /* the last cards share one end position: skip any press that wouldn't move */
    if (i < 0) { if (y > workTop + 10) scrollTo({ top: workTop, behavior: 'smooth' }); else secGo(-1); }   /* back to the first project, then out to the intro */
    else if (i < reel.length) scrollTo({ top: cardY(i), behavior: 'smooth' });
    else secGo(1);   /* past the last project: on to Experience */
    return; }
  secGo(d);
});
let dragging = false, wasDrag = false, dragX = 0, dragMoved = 0;
pin.addEventListener('pointerdown', e => { if (e.button) return; dragging = true; wasDrag = false; dragX = e.clientX; dragMoved = 0; pin.classList.add('drag'); });
addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - dragX; dragX = e.clientX; dragMoved += Math.abs(dx); if (dragMoved > 6) wasDrag = true; scrollBy(0, dx * (rtl() ? 1.6 : -1.6)); });
const endDrag = () => { dragging = false; pin.classList.remove('drag'); setTimeout(() => wasDrag = false, 50); }; addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);

/* ---------- front page: dots drift in, spell three lines, then draw the journey ---------- */
const pts = $('#pts'), pc = pts.getContext('2d'), heroC = $('.hero-c'), tagEl = $('.tagline');
let P = [], pdpr = 1, dot = 2, dotTo = 2, textMid = 0, si = -1, elapsed = 0, stageT = 0, lastDraw = 0, capT;
const SCATTER_MS = 2400, LOOP_TO = 2; // after the last shape, return to the quote
const SEQ = [{ txt: 0, ms: 4500 }, { txt: 1, ms: 4800 }, { txt: 2, ms: 10000, cap: () => T('quoteBy') },
  { shape: 'towers', j: 0, ms: 6000 }, { shape: 'pyramids', j: 1, ms: 6000 }, { shape: 'castillo', j: 2, ms: 6000 }, { shape: 'mosque', j: 3, ms: 6000 }, { shape: 'bridge', j: 4, ms: 6000 }, { shape: 'bauhaus', j: 5, ms: 6500 }, { shape: 'dome', j: 6, ms: 6500 }];
/* each shape is drawn solid into a box (x, y, w, h); the dots then fill whatever is painted */
/* a small kit for drawing a shape in box units: a runs across the box from the middle (1 = the box height), b runs down it */
const kit = (o, x, y, w, h) => { const cx = x + w / 2, H = (a, b) => [cx + a * h, y + b * h];
  const poly = pts => { o.beginPath(); pts.forEach((q, i) => { const [u, v] = H(q[0], q[1]); i ? o.lineTo(u, v) : o.moveTo(u, v); }); o.closePath(); };
  const rect = (a1, b1, a2, b2) => poly([[a1, b1], [a2, b1], [a2, b2], [a1, b2]]);
  const seg = (a1, b1, a2, b2) => { const [u, v] = H(a1, b1), [p, q] = H(a2, b2); o.moveTo(u, v); o.lineTo(p, q); };
  const arch = (a, r, spring, top, bot) => poly([[a - r, bot], [a - r, spring], [a - r * .86, top + (spring - top) * .42], [a - r * .4, top + (spring - top) * .1], [a, top], [a + r * .4, top + (spring - top) * .1], [a + r * .86, top + (spring - top) * .42], [a + r, spring], [a + r, bot]]);
  const dome = (a, r, by, hh) => { const L = H(a - r, by), R = H(a + r, by), T = H(a, by - hh); o.beginPath(); o.moveTo(L[0], L[1]); o.bezierCurveTo(L[0] - r * h * .1, L[1] - hh * h * .6, L[0] + r * h * .5, T[1] + hh * h * .05, T[0], T[1]); o.bezierCurveTo(R[0] - r * h * .5, T[1] + hh * h * .05, R[0] + r * h * .1, R[1] - hh * h * .6, R[0], R[1]); o.closePath(); o.fill(); };
  const finial = (a, top, len) => { o.lineWidth = Math.max(2, h * .008); o.lineCap = 'round'; o.beginPath(); seg(a, top, a, top - len); o.stroke(); const b = H(a, top - len); o.beginPath(); o.arc(b[0], b[1], Math.max(2, h * .013), 0, 6.283); o.fill(); };
  const cut = f => { o.globalCompositeOperation = 'destination-out'; f(); o.globalCompositeOperation = 'source-over'; };
  return { H, poly, rect, seg, arch, dome, finial, cut }; };
const SHAPES = {
  towers(o, x, y, w, h) { // Manama: Bahrain World Trade Center, two sail towers joined by three bridges that each carry a wind turbine
    const cx = x + w / 2, tw = h * .64, gap = tw * .3, base = y + h * .96, ix = gap / 2, ox = tw / 2;
    [-1, 1].forEach(s => { o.beginPath(); o.moveTo(cx + s * ox, base); o.quadraticCurveTo(cx + s * (ox * .55), y + h * .5, cx + s * (ix + gap * .08), y); o.lineTo(cx + s * ix, y + h * .1); o.lineTo(cx + s * ix, base); o.closePath(); o.fill(); });
    o.globalCompositeOperation = 'destination-out'; o.lineWidth = Math.max(1.5, h * .006);                                                      /* the bands of glass on the sails */
    for (let k = .2; k < .94; k += .055) { o.beginPath(); o.moveTo(cx - ox, y + h * k); o.lineTo(cx - ix - 2, y + h * k); o.moveTo(cx + ix + 2, y + h * k); o.lineTo(cx + ox, y + h * k); o.stroke(); }
    o.globalCompositeOperation = 'source-over';
    o.strokeStyle = o.fillStyle; o.lineCap = 'round'; const R = gap * .7, rot = [.35, 1.2, 2.1];
    [.36, .58, .8].forEach((k, n) => { const yy = y + h * k, lw = Math.max(3, h * .014);
      const blades = c => { for (let b = 0; b < 3; b++) { const an = rot[n] + b * 2.094; o.lineWidth = c; o.beginPath(); o.moveTo(cx, yy); o.lineTo(cx + Math.cos(an) * R, yy + Math.sin(an) * R); o.stroke(); } };
      o.globalCompositeOperation = 'destination-out'; blades(lw + h * .02); o.globalCompositeOperation = 'source-over';                                /* clears the sail behind each blade so it reads */
      o.fillRect(cx - ix - 1, yy - h * .012, gap + 2, h * .024);                                                                                       /* the bridge */
      o.beginPath(); o.ellipse(cx - ix, yy, h * .018, h * .022, 0, 0, 6.283); o.ellipse(cx + ix, yy, h * .018, h * .022, 0, 0, 6.283); o.fill();      /* its pods */
      o.beginPath(); o.arc(cx, yy, h * .014, 0, 6.283); o.fill(); blades(lw); });                                                                       /* the hub and the three blades */
    o.fillRect(cx - ox * 1.2, base, ox * 2.4, h * .04); },
  pyramids(o, x, y, w, h) { // Egypt: the three pyramids of Giza, the largest at the back, with the courses of stone
    const { H, poly, seg, cut } = kit(o, x, y, w, h), base = .86;
    const pyr = (ax, ay, hl, hr, back) => {
      if (!back) cut(() => { o.lineWidth = Math.max(8, h * .035); o.lineJoin = 'round'; poly([[hl, base], [ax, ay], [hr, base]]); o.stroke(); });        /* a gap around a pyramid in front */
      poly([[hl, base], [ax, ay], [hr, base]]); o.fill();
      cut(() => { o.lineWidth = Math.max(2, h * .008); o.beginPath(); for (let b = ay + .1; b < base - .03; b += .09) { const k = (b - ay) / (base - ay); seg(ax - (ax - hl) * k + .012, b, ax + (hr - ax) * k - .012, b); } o.stroke(); }); };   /* the courses */
    pyr(-.1, .1, -.64, .44, true); pyr(.5, .34, .2, .84, false); pyr(-.66, .52, -.86, -.38, false);
    o.beginPath(); const sun = H(.7, .16); o.arc(sun[0], sun[1], h * .05, 0, 6.283); o.fill();                                                        /* the sun */
    o.fillRect(H(-.88, 0)[0], y + h * (base + .02), 1.76 * h, h * .022); },
  castillo(o, x, y, w, h) { // Mexico: El Castillo, nine terraces, one central stair and the temple on top
    const { H, poly, rect, seg, cut } = kit(o, x, y, w, h), base = .86, bw = .76, dx = .0625, st = .067, L = [[-bw, base]];
    for (let k = 0; k < 9; k++) { const hw = bw - k * dx, t = base - (k + 1) * st; L.push([-hw, t], [-(hw - dx), t]); }
    poly(L.concat(L.map(q => [-q[0], q[1]]).reverse())); o.fill();
    const top = base - 9 * st; rect(-.17, top - .13, .17, top + .01); o.fill(); rect(-.2, top - .16, .2, top - .125); o.fill();                         /* the temple and its roof */
    cut(() => { o.lineWidth = Math.max(2, h * .009); o.beginPath(); seg(-.08, base, -.08, top + .02); seg(.08, base, .08, top + .02); for (let b = top + .06; b < base - .01; b += .036) seg(-.062, b, .062, b); o.stroke();
      rect(-.045, top - .115, .045, top + .01); o.fill(); });
    o.fillRect(H(-.84, 0)[0], y + h * (base + .02), 1.68 * h, h * .022); },
  mosque(o, x, y, w, h) { // Pakistan: the Badshahi Mosque, refined: pointed arches, onion domes, a framed portal and four minarets with open pavilions
    const { H, poly, rect, seg, arch, dome, finial, cut } = kit(o, x, y, w, h), base = .86;
    rect(-.72, .625, .72, base); o.fill(); rect(-.17, .48, .17, base); o.fill();                                                                     /* the prayer hall and the portal */
    dome(0, .145, .48, .2); dome(-.37, .115, .625, .2); dome(.37, .115, .625, .2); finial(0, .28, .09);   /* the three domes */
    [[-.67, .04, .5, .052], [.67, .04, .5, .052], [-.555, .03, .55, .042], [.555, .03, .55, .042]].forEach(q => {                                      /* the minarets */
      const a = q[0], hw = q[1], t = q[2], r = q[3]; rect(a - hw, t, a + hw, base); o.fill(); rect(a - hw - .014, t - .012, a + hw + .014, t + .014); o.fill();
      rect(a - hw * .85, t - .065, a + hw * .85, t - .01); o.fill(); dome(a, r, t - .065, r * 1.2); finial(a, t - .065 - r * 1.2, .035);
      cut(() => { rect(a - hw * .38, t - .055, a + hw * .38, t - .02); o.fill(); o.lineWidth = Math.max(1.6, h * .006); o.beginPath(); [.62, .74].forEach(k => seg(a - hw, t + (base - t) * k, a + hw, t + (base - t) * k)); o.stroke(); }); });   /* an open pavilion and two bands on each shaft */
    cut(() => { for (let a = -.62; a < .63; a += .052) if (Math.abs(a) > .22 && Math.abs(a) < .6) { rect(a - .012, .632, a + .012, .655); o.fill(); }                  /* the battlements */
      [-.52, -.43, -.34, -.25, .25, .34, .43, .52].forEach(a => { arch(a, .03, .76, .705, base - .005); o.fill(); });                                      /* the pointed bays */
      o.lineWidth = Math.max(1.8, h * .0065); o.beginPath(); seg(-.135, .56, -.135, .84); seg(.135, .56, .135, .84); seg(-.135, .56, .135, .56); o.stroke();   /* the frame of the portal */
      arch(0, .085, .7, .6, base - .005); o.fill(); });                                                                                              /* the great iwan */
    arch(0, .045, .79, .735, base - .005); o.fill(); cut(() => { arch(0, .03, .805, .76, base - .005); o.fill(); });                                  /* the doorway deep inside it */
    o.fillRect(H(-.76, 0)[0], y + h * (base + .01), 1.52 * h, h * .022); },
  bridge(o, x, y, w, h) { // Venice: the Rialto Bridge, a single stone arch under two arcades of shops and a raised central pavilion
    const cx = x + w / 2, deck = d => y + h * (.46 + .15 * d * d * 4), roof = d => y + h * (.18 + (Math.abs(d) - .1) / .36 * .13);              /* d = distance from the middle, in widths */
    o.beginPath(); o.moveTo(x, y + h * .8); o.lineTo(x, deck(.5)); for (let i = 1; i <= 24; i++) o.lineTo(x + w * i / 24, deck(i / 24 - .5)); o.lineTo(x + w, y + h * .8); o.closePath(); o.fill();   /* the bridge body */
    [-1, 1].forEach(s => { o.beginPath(); o.moveTo(cx + s * w * .46, deck(.46) + 2); o.lineTo(cx + s * w * .46, roof(.46)); o.lineTo(cx + s * w * .1, y + h * .18); o.lineTo(cx + s * w * .1, deck(.1) + 2); o.closePath(); o.fill(); });  /* the arcades */
    o.fillRect(cx - w * .1, y + h * .1, w * .2, h * .4); o.beginPath(); o.moveTo(cx - w * .12, y + h * .1); o.lineTo(cx, y); o.lineTo(cx + w * .12, y + h * .1); o.closePath(); o.fill();   /* the pavilion and its pediment */
    o.globalCompositeOperation = 'destination-out';
    o.beginPath(); o.ellipse(cx, y + h * .9, w * .32, h * .37, 0, 0, 6.283); o.fill();                                                          /* the arch */
    o.beginPath(); o.arc(cx, y + h * .24, h * .075, Math.PI, 0); o.rect(cx - h * .075, y + h * .24, h * .15, h * .12); o.fill();               /* the pavilion's opening */
    for (let i = 0; i < 5; i++) [-1, 1].forEach(s => { const d = .14 + i * .075, wx = cx + s * w * d, r = h * .038, top = roof(d) + h * .05, bot = deck(d) - h * .035;
      if (bot - top > r * 1.5) { o.beginPath(); o.arc(wx, top + r, r, Math.PI, 0); o.rect(wx - r, top + r, r * 2, bot - top - r); o.fill(); } });  /* the arched shop fronts */
    o.lineWidth = Math.max(1.5, h * .01); o.beginPath(); for (let i = 0; i <= 24; i++) { const px = x + w * i / 24, py = deck(i / 24 - .5) - h * .012; i ? o.lineTo(px, py) : o.moveTo(px, py); } o.stroke();   /* a thin line under the balustrade */
    o.globalCompositeOperation = 'source-over'; o.lineWidth = Math.max(2, h * .022); o.lineCap = 'round';
    [.9, .98].forEach((k, r) => { o.beginPath(); for (let i = 0; i <= 60; i++) { const px2 = x + w * i / 60, py2 = y + h * k + Math.sin(i * .7 + r * 2) * h * .014; i ? o.lineTo(px2, py2) : o.moveTo(px2, py2); } o.stroke(); }); },
  bauhaus(o, x, y, w, h) { // Dessau: the glass workshop wing, the tower with the stacked sign, the block behind
    const { H, poly, rect, seg, cut } = kit(o, x, y, w, h), sh = .06, base = .88;                                                                  /* everything is shifted a little to the right to centre it */
    const A = a => a + sh;
    poly([[A(-.8), .4], [A(-.14), .12], [A(-.14), base], [A(-.8), .78]]); o.fill();                                                                  /* the glass wing */
    rect(A(-.14), .06, A(.36), base); o.fill();                                                                                                      /* the tower */
    rect(A(.4), .2, A(.66), base); o.fill();                                                                                                         /* the white block */
    o.fillRect(H(A(-.84), 0)[0], y + h * (base + .02), 1.56 * h, h * .022);                                                                           /* the ground */
    cut(() => { const Q = (s, t) => { const TL = [A(-.75), .45], TR = [A(-.18), .185], BR = [A(-.18), .73], BL = [A(-.75), .7]; return [(TL[0] * (1 - s) + TR[0] * s) * (1 - t) + (BL[0] * (1 - s) + BR[0] * s) * t, (TL[1] * (1 - s) + TR[1] * s) * (1 - t) + (BL[1] * (1 - s) + BR[1] * s) * t]; };
      for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const s0 = Math.pow(i / 9, 1.2), s1 = Math.pow((i + 1) / 9, 1.2), ds = (s1 - s0) * .12, t0 = j / 3 + .04, t1 = (j + 1) / 3 - .04; poly([Q(s0 + ds, t0), Q(s1 - ds, t0), Q(s1 - ds, t1), Q(s0 + ds, t1)]); o.fill(); }   /* the panes of the curtain wall */
      [[.14, .2, .32, .3], [.14, .4, .32, .5], [.14, .6, .32, .7]].forEach(q => { rect(A(q[0]), q[1], A(q[2]), q[3]); o.fill(); });                  /* the windows of the tower */
      [.3, .47, .64].forEach(b => { rect(A(.46), b, A(.6), b + .06); o.fill(); });                                                                  /* and of the block behind */
      o.lineWidth = Math.max(2, h * .008); o.beginPath(); seg(A(-.14), .1, A(-.14), base); seg(A(.38), .12, A(.38), base); o.stroke();                /* the joints between the volumes */
      rect(A(-.22), .685, A(.16), .745); o.fill(); rect(A(-.05), .745, A(-.01), base); o.fill();
      o.font = `400 ${h * .07}px "Readex Pro", sans-serif`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.direction = 'ltr'; 'BAUHAUS'.split('').forEach((ch, i) => { const p = H(A(-.015 + .0), .16 + i * .08); o.fillText(ch, p[0], p[1]); }); });   /* the sign, cut out of the wall */
    rect(A(-.2), .7, A(.14), .73); o.fill(); },
  dome(o, x, y, w, h) { // Plymouth: the 360 dome
    const cx = x + w / 2, by = y + h * .9, r = Math.min(w * .5, h * .88);
    o.beginPath(); o.arc(cx, by, r, Math.PI, 0); o.closePath(); o.fill(); o.fillRect(cx - r * 1.08, by, r * 2.16, h * .06);
    o.globalCompositeOperation = 'destination-out'; o.lineWidth = Math.max(2, h * .013);
    [.28, .55, .8].forEach(k => { o.beginPath(); o.ellipse(cx, by, r * k, r, 0, Math.PI, 0); o.stroke(); }); o.beginPath(); o.moveTo(cx, by); o.lineTo(cx, by - r); o.stroke();
    [.3, .58, .82].forEach(k => { const yy = by - r * k, rx = Math.sqrt(1 - k * k) * r; o.beginPath(); o.ellipse(cx, yy, rx, rx * .12, 0, 0, Math.PI); o.stroke(); });
    o.beginPath(); o.arc(cx, by, r * .16, Math.PI, 0); o.fill(); o.globalCompositeOperation = 'source-over'; },
};
function fitLines(o, text, isAr, maxW, maxH, font) { // pick the line count that lets the type be largest
  const words = text.split(' '); let best = null;
  for (let L = 1; L <= Math.min(5, words.length); L++) { const tg = text.length / L, lines = []; let cu = '';
    words.forEach(x => { if (cu && lines.length < L - 1 && (cu + ' ' + x).length > tg * 1.08) { lines.push(cu); cu = x; } else cu = cu ? cu + ' ' + x : x; }); lines.push(cu);
    o.font = font(200); const mw = Math.max(...lines.map(l => o.measureText(l).width)), lh = isAr ? 1.32 : 1.02, fs = Math.min(200 * maxW / mw, maxH / (lines.length * lh));
    if (!best || fs > best.fs * 1.02) best = { fs, lines, lh }; }
  return best;
}
/* targets for each step are worked out once and kept, and the next step is prepared ahead of time, so a change never stalls a frame */
const SKIN = 'all';   /* the cloud keeps one look in every universe */
const tgCache = new Map(), PRINT = ['rgb(230,59,31)', 'rgb(242,185,15)', 'rgb(31,63,216)'];
function getTargets(i) {
  const hh = hero.offsetHeight, mob = W < 768, isAr = rtl(), st = SEQ[i], mid = hh * .45, tg = []; if (!W || !hh) return null;
  if (!st) { const sd = takeScanDots(); if (sd) { sd.forEach(q => tg.push([q[0] * W, q[1] * hh])); tg.sort((p, q) => p[0] - q[0]); return { tg, dot: 2, maxY: hh * .6 }; }
    const n = mob || LOWEND ? 1500 : 3200; for (let k = 0; k < n; k++) tg.push([Math.random() * W, hh * (.06 + Math.random() * .86)]); tg.sort((p, q) => p[0] - q[0]); return { tg, dot: 2, maxY: hh * .6 }; }
  const key = [i, lang, W, hh, who].join('|'); if (tgCache.has(key)) return tgCache.get(key);
  const o = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); o.canvas.width = W; o.canvas.height = hh; let g = 3.2;
  if (st.shape) { const bw = Math.min(W * (mob ? .82 : .46), hh * .42 * 1.8), bh = bw / 1.8;
    /* every landmark is drawn on its own, measured, and then scaled so that all of them take about the same room on the screen */
    const t = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); t.canvas.width = W; t.canvas.height = hh; t.fillStyle = t.strokeStyle = o.fillStyle; SHAPES[st.shape](t, (W - bw) / 2, mid - bh / 2, bw, bh);
    const td = t.getImageData(0, 0, W, hh).data; let x0 = W, x1 = 0, y0b = hh, y1b = 0;
    for (let yy = 0; yy < hh; yy += 2) for (let xx = 0; xx < W; xx += 2) if (td[(yy * W + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0b) y0b = yy; if (yy > y1b) y1b = yy; }
    if (x1 > x0 && y1b > y0b) { const sw = x1 - x0 + 2, sh = y1b - y0b + 2, sc = Math.min(Math.sqrt(bw * bh) * .88 / Math.sqrt(sw * sh), bw * 1.12 / sw, bh * 1.2 / sh);
      o.drawImage(t.canvas, x0, y0b, sw, sh, W / 2 - sw * sc / 2, mid - sh * sc / 2, sw * sc, sh * sc); }
    if (mob) g = 2.8; }
  else { const font = s => `400 ${s}px "Milan Display", sans-serif`;
    const L = fitLines(o, heroTxt(st.txt), isAr, W * (mob ? .86 : .8), hh * (mob ? .46 : .42), font), fs = Math.min(L.fs, hh * .27);
    o.font = font(fs); o.textAlign = 'center'; o.textBaseline = 'middle'; o.direction = isAr ? 'rtl' : 'ltr';
    L.lines.forEach((l, k) => o.fillText(l, W / 2, mid + (k - (L.lines.length - 1) / 2) * fs * L.lh)); g = clamp(fs / 26, 2.2, 3.6); }
  if (LOWEND) g *= 1.35;
  const y0 = Math.floor(hh * .08), y1 = Math.ceil(hh * .86), d = o.getImageData(0, y0, W, y1 - y0).data; let maxY = 0;
  const A = (x, y) => { x |= 0; y |= 0; return x >= 0 && x < W && y >= y0 && y < y1 && d[((y - y0) * W + x) * 4 + 3] > 128; };
  if (SKIN === 'architecture') { /* outlines only, like a line drawing, plus a dimension line underneath */
    const s = Math.max(1.8, g * .62), e = s * 1.7; let x0 = W, x1 = 0;
    for (let y = y0; y < y1; y += s) for (let x = 0; x < W; x += s) if (A(x, y) && (!A(x - e, y) || !A(x + e, y) || !A(x, y - e) || !A(x, y + e))) { tg.push([x, y]); if (y > maxY) maxY = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
    if (x1 > x0) { const dy = maxY + Math.max(18, hh * .035); for (let x = x0; x <= x1; x += s * 1.6) tg.push([x, dy]);
      [x0, x1].forEach(x => { for (let k = -4; k <= 4; k++) tg.push([x, dy + k * s]); for (let k = 1; k < 5; k++) tg.push([x + (x === x0 ? k : -k) * s, dy + (x === x0 ? -k : k) * s * .9]); });
      maxY = dy + 4 * s; } }
  else { const gg = SKIN === 'design' ? g * 1.45 : SKIN === 'research' ? g * 1.15 : g;
    for (let y = y0; y < y1; y += gg) for (let x = 0; x < W; x += gg) if (A(x, y)) { tg.push([x + (SKIN === 'design' && ((y / gg) | 0) % 2 ? gg / 2 : 0), y]); if (y > maxY) maxY = y; } }
  tg.sort((p, q) => p[0] - q[0]); const res = { tg, dot: g * (SKIN === 'architecture' ? .42 : SKIN === 'design' ? .8 : .58), maxY }; tgCache.set(key, res); return res;
}
function buildTargets(soft) {
  const hh = hero.offsetHeight, isAr = rtl(); if (!W || !hh) return;
  pdpr = Math.min(devicePixelRatio || 1, 2); const nw = Math.round(W * pdpr), nh = Math.round(hh * pdpr); if (pts.width !== nw || pts.height !== nh) { pts.width = nw; pts.height = nh; }
  textMid = hh * .45; const res = getTargets(si); if (!res) return; const tg = res.tg, st = SEQ[si], maxY = res.maxY; dotTo = res.dot; if (!soft) dot = dotTo;
  const n = tg.length; if (!n) return;
  /* soft hand-over: survivors keep their left-to-right order so nobody crosses the page; surplus dots fade out, new ones fade in where they belong */
  const alive = P.filter(p => !p.dead), dying = P.filter(p => p.dead);
  for (let i = alive.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0, a = alive[i]; alive[i] = alive[j]; alive[j] = a; }
  const keep = alive.slice(0, n).sort((a, b) => a.x - b.x); alive.slice(n).forEach(p => { p.dead = true; dying.push(p); });
  const fresh = new Set(); while (fresh.size < n - keep.length) fresh.add(Math.random() * n | 0);
  const next = []; let k = 0;
  tg.forEach((q, i) => { let p;
    if (fresh.has(i)) { const a = Math.random() * 6.283, r = .3 + Math.random(), far = !st || !introT; p = { x: q[0] + (far ? 0 : (Math.random() - .5) * 60), y: q[1] + (far ? 0 : (Math.random() - .5) * 60), vx: 0, vy: 0, a: 0, rx: Math.cos(a) * r, ry: Math.sin(a) * r, hot: Math.random() < .045 }; p.tx = p.x; p.ty = p.y; }
    else p = keep[k++];
    p.ox = p.tx; p.oy = p.ty; p.tx = q[0]; p.ty = q[1]; p.dl = soft ? (isAr ? 1 - q[0] / W : q[0] / W) * 700 + Math.random() * 700 : 0; next.push(p); });
  P = next.concat(dying); stageT = performance.now(); if (handed) { handed = false; P.forEach(p => { p.a = 1; }); }
  const capTop = Math.round(maxY + Math.max(26, hh * .045)) + 'px';
  const cap = !st ? '' : st.cap ? st.cap() : st.shape ? T('journey')[st.j] : ''; clearTimeout(capT); tagEl.classList.remove('show');
  capT = setTimeout(() => { heroC.style.top = capTop; tagEl.textContent = cap; tagEl.classList.toggle('show', !!cap); }, soft ? 650 : 0);
  if (soft) setTimeout(() => getTargets(si + 1 >= SEQ.length ? LOOP_TO : si + 1), 1500);
}
function go(i) { si = i >= SEQ.length ? LOOP_TO : i; elapsed = 0; buildTargets(true); }
/* on the intro: a click moves to the next scene; press and hold, and the dots lean toward the pointer like iron filings to a magnet */
const MAG = { on: false, x: 0, y: 0, m: 0, t: 0, sx: 0, sy: 0, hold: 0 };
const magAt = e => { MAG.x = e.clientX; MAG.y = e.clientY + scrollY; };
/* a quick click throws the dots out from the pointer (reach 2.2 radii, a push of 14-32 with a little jitter), then they spring home */
const burst = (x, y) => { if (CALM) return; const E = 170 * 2.2;
  for (const p of P) { if (p.dead) continue; const dx = p.x - x, dy = p.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    if (d < E) { const a = (1 - d / E) * (14 + Math.random() * 18); p.vx += dx / d * a + (Math.random() - .5) * 4; p.vy += dy / d * a + (Math.random() - .5) * 4; p.hv = 1; } } };
pts.addEventListener('pointerdown', e => { magAt(e); MAG.sx = e.clientX; MAG.sy = e.clientY; MAG.t = performance.now(); clearTimeout(MAG.hold);
  MAG.hold = setTimeout(() => { MAG.hold = 0; MAG.on = true; }, 220); });   /* only a press held this long becomes the magnet */
addEventListener('pointermove', e => { if (MAG.on || MAG.hold) magAt(e); }, { passive: true });
addEventListener('pointerup', e => { const short = !!MAG.hold; clearTimeout(MAG.hold); MAG.hold = 0; MAG.on = false;
  if (short && e.target === pts && Math.hypot(e.clientX - MAG.sx, e.clientY - MAG.sy) < 8 && introT) { burst(e.clientX, e.clientY + scrollY); go(si + 1); } });
addEventListener('pointercancel', () => { clearTimeout(MAG.hold); MAG.hold = 0; MAG.on = false; });
function drawPts(t, y) {
  const hh = pts.height / pdpr, now = performance.now(); pc.setTransform(pdpr, 0, 0, pdpr, 0, 0); pc.clearRect(0, 0, W, hh);
  if (introT && !MAG.on) { elapsed += Math.min(100, now - (lastDraw || now));   /* holding the magnet pauses the scenes */ if (elapsed > (si < 0 ? SCATTER_MS : SEQ[si].ms)) go(si + 1); } lastDraw = now;
  dot += (dotTo - dot) * .05;
  MAG.m += ((MAG.on ? 1 : 0) - MAG.m) * (MAG.on ? .06 : .045); const mg = MAG.m > .02 && !CALM ? MAG.m : 0;
  const D = clamp(y / (H * .8)), R = CALM ? Math.min(105, W * .11) : (Math.min(105, W * .11) + clamp(W * .1, 90, 125)) / 2, drift = si < 0 && !CALM, live = !!introT || LD.on, since = now - stageT; let gone = false;
  const uni = SKIN, mx = moved && fine ? px : -999, my = moved && fine ? py + y : -999;
  if (PEEK.w) PEEK.k = PEEK.w; PEEK.m += ((PEEK.w ? 1 : 0) - PEEK.m) * (CALM ? 1 : .07); const pm = PEEK.m > .01 && PEEK.k !== uni ? PEEK.m : 0, pk = PEEK.k;
  const drawDot = (p, pass) => {
      if (uni === 'design') { const c = p.cg ?? (p.cg = Math.random() * 12 | 0), z = dot * (.45 + 1.35 * Math.abs(p.ry) / 1.3); pc.fillStyle = c === 0 ? PRINT[0] : c === 1 ? PRINT[1] : c === 2 ? PRINT[2] : `rgb(${pass ? hot : ink})`;
        pc.beginPath(); pc.arc(p.x + z / 2, p.y + z / 2, z / 2, 0, 6.283); pc.fill(); }
      else if (pm) { /* hovering a universe: the dots turn into the designer's halftone, in that universe's own colours */
        const c = p.cg ?? (p.cg = Math.random() * 12 | 0), zd = dot * (.45 + 1.35 * Math.abs(p.ry) / 1.3), z = dot + (zd - dot) * pm;
        pc.beginPath(); pc.arc(p.x + z / 2, p.y + z / 2, z / 2, 0, 6.283); pc.fill();
        if (c < 3) { const ga = pc.globalAlpha, fs = pc.fillStyle; pc.globalAlpha = ga * pm; pc.fillStyle = PEEKS[pk][c]; pc.fill(); pc.globalAlpha = ga; pc.fillStyle = fs; } }
      else pc.fillRect(p.x, p.y, dot, dot);
  };
  for (let pass = -1; pass < 2; pass++) { pc.fillStyle = `rgb(${pass > 0 ? hot : ink})`;   /* pass -1 moves every dot; 0 and 1 draw the ink dots, then the accent ones (the always-accent dots and any the pointer has moved) */
    for (const p of P) { if (pass >= 0) { if (!!(p.hot || p.dsp) === (pass === 1) && p.a >= .02) { pc.globalAlpha = p.a > .98 ? 1 : p.a; drawDot(p, pass); } continue; }
      if (p.dead) { p.a -= .014; p.vx *= .96; p.vy *= .96; p.x += p.vx + p.rx * .25; p.y += p.vy + p.ry * .25; if (p.a <= .02) { gone = true; continue; } }
      else { p.a += ((live ? 1 : 0) - p.a) * (drift ? .018 : .03); const late = since < p.dl, bx = late ? p.ox : p.tx, by = late ? p.oy : p.ty;
        let gx = bx + p.rx * D * W * .55 + (drift ? Math.sin(t * .4 + p.ry * 9) * 16 : 0), gy = by + p.ry * D * H * .6 - D * 60 + (drift ? Math.cos(t * .33 + p.rx * 9) * 16 : 0), dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (PEEK.m > .01 && !CALM) { const e = 1 + .025 * PEEK.m; gx = W / 2 + (gx - W / 2) * e; gy = hh * .45 + (gy - hh * .45) * e;   /* hovering a universe: the cloud swells a touch */
          if (Math.random() < .1) { p.vx += (Math.random() - .5) * .7 * PEEK.m; p.vy += (Math.random() - .5) * .7 * PEEK.m; } }   /* and a few dots shiver */
        if (mg) { const ax = MAG.x - p.x, ay = MAG.y - p.y, a2 = ax * ax + ay * ay, VR = R * 2.5;   /* a held press: the dots are pulled in and swirled round the pointer */
          if (a2 < VR * VR) { const dd = Math.sqrt(a2) || 1, f = (1 - dd / VR) * 1.2 * mg; p.vx += ax / dd * f * .6 - ay / dd * f; p.vy += ay / dd * f * .6 + ax / dd * f; p.hv = 1; } }
        else if (d2 < R * R) { const dd = Math.sqrt(d2) || 1, f = 1 - dd / R; if (CALM) { p.vx += dx / dd * f * f * 1.1; p.vy += dy / dd * f * f * 1.1; } else { const s = 4.5; p.vx += dx / dd * f * f * s; p.vy += dy / dd * f * f * s; p.hv = 1; } }   /* a push that fades quickly toward the edge */
        /* dots the pointer has disturbed snap back on springier physics (a stiffer spring and lighter damping than the calm flow, halfway to the particle writer's), then ease back to the calm flow used for scene changes */
        const hv = p.hv || 0; if (hv) p.hv = hv > .02 ? hv * .975 : 0; const k = (.007 + .0215 * hv) * (mg ? 1 - .85 * mg : 1), dmp = .88 - .02 * hv;
        p.vx = (p.vx + (gx - p.x) * k) * dmp; p.vy = (p.vy + (gy - p.y) * k) * dmp; p.x += p.vx; p.y += p.vy;

        p.dsp = hv > .02 && Math.abs(gx - p.x) + Math.abs(gy - p.y) > 3; }   /* dots the pointer has moved turn the accent colour until they are home */
    } }
  if (uni === 'research' && P.length) { /* a network: each dot reaches for a neighbour, and a few become nodes */
    pc.globalAlpha = .4; pc.strokeStyle = `rgb(${ink})`; pc.lineWidth = .7; pc.beginPath(); const L = P.length, rr = 64 * 64;
    for (let i = 0; i < L; i += 6) { const p = P[i]; if (p.dead || p.a < .3) continue; for (const j of [i + 19, i + 47]) { const q = P[j]; if (!q || q.dead) continue; const dx = q.x - p.x, dy = q.y - p.y; if (dx * dx + dy * dy < rr) { pc.moveTo(p.x, p.y); pc.lineTo(q.x, q.y); } } }
    pc.stroke(); pc.globalAlpha = .9; pc.strokeStyle = `rgb(${hot})`; pc.lineWidth = 1.2; pc.beginPath();
    for (let i = 0; i < L; i += 61) { const p = P[i]; if (p.dead || p.a < .5) continue; pc.moveTo(p.x + 4.5, p.y); pc.arc(p.x, p.y, 4.5, 0, 6.283); } pc.stroke(); }
  pc.globalAlpha = 1; if (gone) P = P.filter(p => !p.dead || p.a > .02);
}

/* ---------- loop ---------- */
let last = performance.now(), ly = scrollY, vel = 0, mqX = 0, lastY = scrollY;
const mqIn = $('#mqIn'), rulerM = $('#rulerM');
render();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000), k = 1 - Math.pow(.001, dt), t = now / 1000, y = scrollY, R = rtl(); last = now;
  vel = lerp(vel, y - ly, .2); ly = y;

  if (fine && moved && !CALM && !PEEK.w && y < H * .5 && !document.body.classList.contains('menu') && !document.body.classList.contains('pg') && !document.body.classList.contains('reading')) {
    const idle = now - lastMove - 3500;
    if (idle > 0) { fly = Math.min(1, fly + dt / 1.6); const s = idle / 1000, e = fly * fly * (3 - 2 * fly);   /* eases out of the pointer's spot into the loop */
      const ax = W * (.5 + .3 * Math.sin(s * .42) + .07 * Math.sin(s * 1.27 + 2)), ay = H * (.42 + .17 * Math.sin(s * .61 + 1) + .05 * Math.cos(s * 1.9));
      px = realX + (ax - realX) * e; py = realY + (ay - realY) * e; if (!cur.classList.contains('fly')) { cur.classList.remove('link', 'tag'); cur.classList.add('fly'); } } }
  /* v3: no universe words in the hero, so nothing flies up into the header */
  cx = lerp(cx, px, fine ? .3 : 1); cy = lerp(cy, py, fine ? .3 : 1);
  cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; hx.style.transform = `translate3d(0,${py}px,0)`; vx.style.transform = `translate3d(${px}px,0,0)`;
  xy.style.transform = `translate3d(${px + (px > W - 120 ? -96 : 14)}px,${py + (py > H - 40 ? -24 : 14)}px,0)`;
  const ox = chipX; chipX = lerp(chipX, px + 18, .14); chipY = lerp(chipY, py + 18, .14); chipR = lerp(chipR, clamp((chipX - ox) * 1.2, -18, 18), .2);
  chip.style.transform = `translate3d(${chipX}px,${chipY}px,0) rotate(${chipR}deg)`;

  nav.classList.remove('hide');   /* the header stays in every section */


  let si = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < H * .5) si = i; });
  document.body.classList.toggle('pg-off', !(y < H * .6 || si === secs.length - 1));
  if (si !== secI) { secI = si; scramble(secName, si ? T(secs[si].dataset.sec) : ''); }

  if (y < H * 1.15) drawPts(t, y);

  if (!mqW) mqW = mqIn.scrollWidth / 4;
  if (mqW) { mqX -= (60 + Math.abs(vel) * 14) * dt * (vel < -1 ? -1 : 1); if (mqX < -mqW) mqX += mqW; if (mqX > 0) mqX -= mqW;
    mqIn.style.transform = `translate3d(${R ? -mqX : mqX}px,0,0) skewX(${clamp(vel * -.5, -14, 14)}deg)`; }

  const p = clamp((y - workTop) / span); tx = lerp(tx, p * span * (R ? 1 : -1), k * 1.3);
  if (y > workTop - H && y < workTop + span + H) {
    track.style.transform = `translate3d(${tx}px,0,0) skewX(${CALM ? 0 : clamp(vel * -.12, -4, 4)}deg)`;
    rulerM.style.insetInlineStart = p * 100 + '%';
    let best = -1, bd = 1e9;
    cards.forEach((c, i) => { const r = c.el.getBoundingClientRect(), mid = r.left + r.width / 2, d = Math.abs(mid - W / 2);
      if (d < bd) { bd = d; best = i; }
      if ((R ? r.right > W * .12 : r.left < W * .88) && y > workTop - H * .4) c.el.classList.add('in');
      if (r.right > 0 && r.left < W) { c.num.style.transform = `translate3d(${(mid - W / 2) * .16}px,0,0)`;
        const cv = c.cv, b = cv.getBoundingClientRect(), dp = Math.min(devicePixelRatio || 1, 2), cw = Math.round(b.width / 1.02 * dp), ch = Math.round(b.height / 1.02 * dp);
        if (cw > 0 && (Math.abs(cv.width - cw) > 40 || Math.abs(cv.height - ch) > 40)) { cv.width = cw; cv.height = ch; }
        if (cv.width) SCENES[reel[i].scene](cv.getContext('2d'), cv.width, cv.height, t); } });
    if (cards.length && p < .02) best = -1;
    if (best !== activeCard) { activeCard = best; rBtns.forEach((b, i) => b.classList.toggle('on', i === best)); }
  }

  const sr = state.getBoundingClientRect();
  if (sr.top < H && sr.bottom > 0) { const s2 = clamp((H * .82 - sr.top) / (sr.height + H * .25)), n = Math.floor(s2 * sWords.length * 1.05); sWords.forEach((w, i) => w.classList.toggle('on', i < n)); }
  const gr = contact.getBoundingClientRect();
  if (giant && gr.top < H) giant.style.transform = `translate3d(${clamp((gr.bottom - H) * -.12, -200, 200) + vel * -.6}px,0,0)`;
}
requestAnimationFrame(frame);
addEventListener('load', () => { measure(); buildTargets(false); });
document.fonts && document.fonts.ready.then(() => Promise.all([document.fonts.load('400 100px "Milan Display"'), document.fonts.load('700 100px "Readex Pro"', 'إسلام')]).catch(() => {})).then(() => { mqW = 0; tgCache.clear(); measure(); buildTargets(false); getTargets(0); });

/* the number keys 1-4 switch universe; a visitor can turn them off in the menu (single-key shortcuts must be switchable, WCAG 2.1.4) */
let SHORT = true; try { SHORT = localStorage.getItem('keys') !== 'off'; } catch (e) {}
/* a tiny info bubble under whatever carries data-tip (the language and sheet buttons, the universe dots, the logo, the CV) */
const tip = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'tip', className: 'mono' })); tip.setAttribute('role', 'tooltip');
let tipT = 0, tipEl = null;
const tipText = el => { const k = el.dataset.tip; if (k === 'verse') return `${T('verse')[el.dataset.w]}${SHORT ? '  ·  ' + (WHO.indexOf(el.dataset.w) + 1) : ''}`; if (k === 'theme') return T(root.classList.contains('blue') ? 'tipPaper' : 'tipBlue'); return T(k) || ''; };
const tipShow = el => { tip.textContent = tipText(el); const r = el.getBoundingClientRect(), w = tip.offsetWidth;
  tip.style.left = clamp(r.left + r.width / 2, w / 2 + 8, innerWidth - w / 2 - 8) + 'px'; tip.style.top = (r.bottom + 8) + 'px'; tip.classList.add('on'); };
const tipHide = () => { clearTimeout(tipT); tip.classList.remove('on'); tipEl = null; };
document.addEventListener('pointerover', e => { if (!fine) return; const el = e.target.closest && e.target.closest('[data-tip]'); if (el === tipEl) return; clearTimeout(tipT); tip.classList.remove('on'); tipEl = el; if (el) tipT = setTimeout(() => tipShow(el), 260); });
document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el && el.matches(':focus-visible')) { tipEl = el; tipShow(el); } });
document.addEventListener('focusout', tipHide); addEventListener('scroll', tipHide, { passive: true });
document.addEventListener('pointerdown', () => { if (tipEl) { const el = tipEl; tipHide(); tipEl = el; setTimeout(() => { if (tipEl === el && el.isConnected && el.matches(':hover')) tipShow(el); }, 500); } });   /* after a click, the bubble comes back with the new wording */

const keysBtn = $('#keysBtn'), paintKeys = () => { keysBtn.textContent = T(SHORT ? 'keysOn' : 'keysOff'); keysBtn.setAttribute('aria-pressed', String(SHORT)); };
keysBtn.addEventListener('click', () => { SHORT = !SHORT; try { localStorage.setItem('keys', SHORT ? 'on' : 'off'); } catch (e) {} paintKeys(); });
document.addEventListener('langchange', paintKeys); paintKeys();

/* keyboard: 1 everything, 2 architect, 3 designer, 4 researcher (not while typing, nor in the playground or a post) */
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; const t = e.target;
  if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
  const b = document.body; if (b.classList.contains('pg') || b.classList.contains('reading')) return;
  const k = SHORT && WHO[{ '1': 0, '2': 1, '3': 2, '4': 3 }[e.key]]; if (!k) return; e.preventDefault();
  if (k !== who) jump(k); });
/* ---------- into the void: press and hold the intro and the dots fly into the void's opening scene (this universe's opening line over its floor ring),
   placed exactly where the void's camera will show it, so the void page picks the same dots up and settles them into its 3D points ---------- */
(() => {
  const href = () => rtl() ? 'ar/void.html' : 'void.html';
  /* the scan's own camera for its first room, so the targets land where its points will be */
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; };
  const look = (e, c) => { let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
    let xx = zz, xz = -zx; l = Math.hypot(xx, xz); xx /= l; xz /= l; const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    return [xx, yx, zx, 0, 0, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]; };
  const mul = (a, b) => { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = v; } return o; };
  async function scanTargets(M) {
    const w = innerWidth, h = innerHeight, AR = rtl(), small = Math.min(w, h) < 700, tall = h > w, TW = tall ? .72 : 1, STEP = small ? 4 : 2, asp = w / h, z = tall ? 25 : 21;
    const VP = mul(persp((small && asp < 1 ? 74 : 56) * Math.PI / 180, asp, .1, 140), look([0, 2.6, z], [0, 3.6, z - 20]));
    const pr = (x, y, zz) => { const cx = VP[0] * x + VP[4] * y + VP[8] * zz + VP[12], cy = VP[1] * x + VP[5] * y + VP[9] * zz + VP[13], cw = VP[3] * x + VP[7] * y + VP[11] * zz + VP[15]; return [(cx / cw * .5 + .5) * w, (.5 - cy / cw * .5) * h]; };
    const font = AR ? '700 190px "Readex Pro"' : '190px "Milan Display"', str = (who === 'all' ? T('heroSeq')[0] : T('whoLine')[who]).replace(/’/g, "'");
    try { await Promise.race([document.fonts.load(font, str), new Promise(r => setTimeout(r, 400))]); } catch (e) {}
    const CW = 1400, CH = 300, c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d', { willReadFrequently: true });
    x.font = font; x.direction = AR ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const mw = x.measureText(str).width, k = Math.min(1, (CW - 60) / mw); x.translate(CW / 2, CH / 2); x.scale(k, k); x.fillStyle = '#000'; x.fillText(str, 0, 0);
    const d = x.getImageData(0, 0, CW, CH).data, u = 24 * TW / CW, TP = [];
    for (let j = 0; j < CH; j += STEP) for (let i = 0; i < CW; i += STEP) if (d[(j * CW + i) * 4 + 3] > 140) TP.push(pr((i - CW / 2) * u, 2.6 + (CH / 2 - j) * u, 0));
    for (let i = TP.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0, t = TP[i]; TP[i] = TP[j]; TP[j] = t; }
    const nR = Math.round(M * .12), out = [];
    for (let i = 0; i < nR; i++) { const a = Math.random() * 6.283; out.push(pr(Math.cos(a) * 8.5, .03, Math.sin(a) * 8.5)); }
    for (let i = 0; out.length < M && TP.length; i++) out.push(TP[i % TP.length]);
    return out; }
  let going = false;
  async function enter(to) { if (going) return; going = true;
    if (CALM) { location.href = to; return; }
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), dp = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
    cv.className = 'to-scan'; cv.width = w * dp; cv.height = h * dp; document.body.appendChild(cv); g.scale(dp, dp);
    const rgb = c => c.match(/[\d.]+/g).slice(0, 3).map(Number), INK = rgb(getComputedStyle(document.body).color), BG = rgb(getComputedStyle(document.body).backgroundColor), SB = [12, 12, 12], SI = [240, 236, 226];
    const top = hero.getBoundingClientRect().top; let ds = P.filter(p => !p.dead && p.a > .05 && p.y + top > -10 && p.y + top < h + 10).map(p => ({ x: p.x, y: p.y + top }));
    if (ds.length < 400) ds = Array.from({ length: 2400 }, () => ({ x: Math.random() * w, y: Math.random() * h }));
    const M = Math.min(ds.length, Math.min(w, h) < 700 ? 1500 : 3200), tg = await scanTargets(M);
    /* pair them so nobody crosses the screen: both sets cut into vertical strips, and matched top to bottom inside each strip */
    for (let i = ds.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0, t = ds[i]; ds[i] = ds[j]; ds[j] = t; }
    const fly = ds.slice(0, M), rest = ds.slice(M), K = Math.max(1, Math.round(Math.sqrt(M) / 2)), by = (A, f) => A.sort(f);
    by(fly, (p, q) => p.x - q.x); by(tg, (p, q) => p[0] - q[0]);
    for (let s = 0; s < K; s++) { const a = Math.floor(s * M / K), b = Math.floor((s + 1) * M / K), A = fly.slice(a, b).sort((p, q) => p.y - q.y), B = tg.slice(a, b).sort((p, q) => p[1] - q[1]);
      A.forEach((p, i) => { p.tx = B[i][0]; p.ty = B[i][1]; p.d = Math.random() * .3; p.sw = (Math.random() - .5) * 90; }); }
    const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(','), t0 = performance.now(), DURS = 1500, d0 = dot;
    requestAnimationFrame(function f(now) { const t = Math.min(1, (now - t0) / DURS), ub = Math.min(1, t * 1.7), ue = ub * ub * (3 - 2 * ub);
      g.clearRect(0, 0, w, h); g.fillStyle = `rgba(${mix(BG, SB, 1)},${ue})`; g.fillRect(0, 0, w, h); g.fillStyle = `rgb(${mix(INK, SI, ue)})`;
      for (const p of fly) { const q = Math.max(0, Math.min(1, (t - p.d) / (1 - p.d))), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2, dx = p.tx - p.x, dy = p.ty - p.y, l = Math.hypot(dx, dy) || 1, bend = Math.sin(e * Math.PI) * p.sw;
        const sz = d0 + (2 - d0) * e; g.fillRect(p.x + dx * e - dy / l * bend - sz / 2, p.y + dy * e + dx / l * bend - sz / 2, sz, sz); }
      g.globalAlpha = Math.max(0, 1 - t * 3); for (const p of rest) g.fillRect(p.x, p.y, d0, d0); g.globalAlpha = 1;
      if (t < 1) requestAnimationFrame(f);
      else { try { sessionStorage.setItem('toScan', JSON.stringify(fly.map(p => [+(p.tx / w).toFixed(4), +(p.ty / h).toFixed(4)]))); } catch (e) {} location.href = to; } }); }
  /* press and hold the intro: the magnet gathers the dots while a ring fills round the pointer; let go early and nothing happens */
  const ring = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'holdR', className: 'mono' })); ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML = '<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="23"/><circle cx="26" cy="26" r="23" pathLength="1"/></svg><span></span>';
  const arc = ring.querySelectorAll('circle')[1], lab = ring.querySelector('span'), HOLD = 1500, WAIT = 260; let hd = null;
  const stop = () => { if (!hd) return; cancelAnimationFrame(hd.raf); hd = null; ring.classList.remove('on'); };
  pts.addEventListener('pointerdown', e => { if (e.button || going || scrollY > innerHeight * .5) return; stop(); lab.textContent = T('holdScan');
    hd = { t: performance.now(), x: e.clientX, y: e.clientY };
    const step = now => { if (!hd) return; const p = (now - hd.t - WAIT) / HOLD; ring.style.transform = `translate3d(${hd.x}px,${hd.y}px,0)`;
      if (p > 0) { ring.classList.add('on'); arc.style.strokeDashoffset = String(1 - Math.min(1, p)); }
      if (p >= 1) { stop(); MAG.on = false; enter(href()); return; } hd.raf = requestAnimationFrame(step); };
    hd.raf = requestAnimationFrame(step); });
  addEventListener('pointermove', e => { if (hd) { hd.x = e.clientX; hd.y = e.clientY; } }, { passive: true });
  addEventListener('pointerup', stop); addEventListener('pointercancel', stop); addEventListener('blur', stop);
  pts.addEventListener('contextmenu', e => { if (hd) e.preventDefault(); });
  addEventListener('pageshow', e => { if (e.persisted) { going = false; stop(); document.querySelectorAll('.to-scan').forEach(c => c.remove()); } });
})();
/* ---------- v3: the Explore door. The universes, the void and the playground are one click away for anyone who wants to play, out of the way for anyone who doesn't ---------- */
function exploreSync() { $$('#explore [data-w]').forEach(b => { const on = b.dataset.w === who; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
$$('#explore [data-w]').forEach(b => b.addEventListener('click', e => { const w = b.dataset.w === who ? 'all' : b.dataset.w; jump(w, e); }));
const hm = $('#heroMail'); if (hm) hm.href = 'mailto:' + EMAIL;
exploreSync();

/* ---------- v3: recruiter view. One click turns the site into a single dense page: role, three cases with one-line outcomes, experience, CV and contact.
   Opens from the header, or straight from a link with ?view=recruiter, so it can be sent to someone ---------- */
const BRIEF = {
  close: ['Back to the full site', 'العودة إلى الموقع كاملاً'],
  k: ['Recruiter view', 'عرض سريع'],
  role: ['Product Designer at COMPREDICT', 'مصمم منتجات في COMPREDICT'],
  sum: ['I design B2B SaaS tools such as DataPilot end to end, from the problem and the flows to high-fidelity UI, prototypes, testing with users and hand-off. Trained as an architect, with a Master’s in Integrated Design from Bauhaus Dessau (grade 1.4) and the Google UX Design Professional Certificate. I prototype in code.',
        'أصمم أدوات B2B SaaS مثل DataPilot من البداية إلى النهاية: من المشكلة ومسارات الاستخدام إلى الواجهات عالية الدقة والنماذج الأولية والاختبار مع المستخدمين والتسليم. خلفيتي معمارية، وأحمل ماجستير التصميم المتكامل من باوهاوس ديساو (تقدير 1.4) وشهادة Google UX Design الاحترافية. أبني نماذجي الأولية بالكود.'],
  casesK: ['Three case studies', 'ثلاث دراسات حالة'],
  cases: [
    ['compredict-sensors', ['COMPREDICT Virtual Sensors', 'حساسات COMPREDICT الافتراضية'], ['Made an invisible software product visible: a scroll-driven 3D site that visits 11 sensors on one car.', 'جعلت منتجاً برمجياً غير مرئي مرئياً: موقع ثلاثي الأبعاد يزور 11 حساساً على سيارة واحدة.'], ['Design and front-end · 2026', 'التصميم والواجهة · 2026']],
    ['imet', ['Explore Imet', 'استكشف إيمت'], ['Participatory research with the public and AI, shown in Europe’s largest 360° dome of its kind; thesis nominated for the Dessau Design Award.', 'بحث تشاركي مع الجمهور والذكاء الاصطناعي، عُرض في أكبر قبة 360° من نوعها في أوروبا؛ ورُشّحت الأطروحة لجائزة ديساو للتصميم.'], ['UX research · Master’s thesis · 2026', 'أبحاث تجربة المستخدم · أطروحة ماجستير · 2026']],
    ['digital-dessau', ['Digital Dessau', 'ديساو الرقمية'], ['A live 3D map of 26 landmarks, each with five ways in, from walking it to redesigning it.', 'خريطة ثلاثية الأبعاد منشورة لـ 26 معلماً، لكل منها خمس طرق، من التجوّل فيه إلى إعادة تصميمه.'], ['Concept, UI and build · beta', 'الفكرة والواجهة والبناء · نسخة تجريبية']],
  ],
  xpK: ['Experience', 'الخبرة'],
  xp: [
    [['Product Designer', 'مصمم منتجات'], ['COMPREDICT GmbH, Dessau', 'COMPREDICT، ديساو'], ['May 2025 – now', 'مايو 2025 – الآن'], ['B2B SaaS product design end to end; rebuilt the company’s visual brand system.', 'تصميم منتجات B2B SaaS من البداية إلى النهاية؛ وأعدت بناء نظام الهوية البصرية للشركة.']],
    [['Trainee Architect', 'معماري متدرب'], ['Zaha Hadid Architects, Venice', 'زها حديد للعمارة، البندقية'], ['Jun – Jul 2024', 'يونيو – يوليو 2024'], ['Worked with a local stakeholder and an interdisciplinary team on site-specific proposals.', 'عملت مع جهة محلية وفريق متعدد التخصصات على مقترحات خاصة بالموقع.']],
    [['Art Director', 'مدير فني'], ['Space Studio, Manama', 'Space Studio، المنامة'], ['Aug 2023 – May 2024', 'أغسطس 2023 – مايو 2024'], ['Identity and content strategy for the Misaha podcast: 30,000+ subscribers and 2 million views in its first year.', 'الهوية واستراتيجية المحتوى لبودكاست مساحة: أكثر من 30,000 مشترك ومليونا مشاهدة في عامه الأول.']],
    [['Design and Sales Consultant', 'مستشار تصميم ومبيعات'], ['Chughtaiz Entreprise, Lahore', 'Chughtaiz، لاهور'], ['Feb – Jul 2023', 'فبراير – يوليو 2023'], ['Led 5 designers through more than 50 interior projects.', 'قدت 5 مصممين في أكثر من 50 مشروعاً داخلياً.']],
  ],
  edK: ['Education', 'التعليم'],
  ed: [
    [['Master of Integrated Design · grade 1.4', 'ماجستير التصميم المتكامل · تقدير 1.4'], ['Anhalt University, Bauhaus Dessau · 2024 – 2026', 'جامعة أنهالت، باوهاوس ديساو · 2024 – 2026']],
    [['Master of Design, exchange · Distinction', 'ماجستير التصميم، تبادل · امتياز'], ['Arts University Plymouth · 2026', 'جامعة الفنون في بليموث · 2026']],
    [['Bachelor of Architecture', 'بكالوريوس العمارة'], ['University of Bahrain · 2016 – 2021', 'جامعة البحرين · 2016 – 2021']],
  ],
  skK: ['Tools and skills', 'الأدوات والمهارات'],
  sk: [['Figma · prototyping · UX flows · user research and testing · design systems', 'Figma · النماذج الأولية · مسارات الاستخدام · أبحاث المستخدم واختباره · أنظمة التصميم'], ['HTML, CSS, JavaScript and React · Claude Design · Lovable · Cursor', 'HTML وCSS وJavaScript وReact · Claude Design · Lovable · Cursor'], ['Arabic (native) · English (C2) · German (A2)', 'العربية (الأم) · الإنجليزية (C2) · الألمانية (A2)']],
  open: ['Open case study', 'افتح دراسة الحالة'],
};
const bf = $('#brief'), bfIn = $('#bfIn'), recBtn = $('#recBtn');
function briefHTML() { const L = x => x[rtl() ? 1 : 0], pre = rtl() ? 'ar/' : '', arr = rtl() ? '←' : '→';
  return `<header class="bf-top"><p class="mono">${L(BRIEF.k)}</p><button type="button" class="bf-x mono" id="bfX">${L(BRIEF.close)} <span aria-hidden="true">×</span></button></header>
  <div class="bf-id"><h2>${T('name')}</h2><p class="bf-role">${L(BRIEF.role)}</p><p class="bf-sum">${L(BRIEF.sum)}</p>
    <div class="bf-act"><a class="bf-btn on" href="assets/Eslam-ElShamy-CV.pdf" download="Eslam-ElShamy-CV.pdf">${T('cv')} ↓</a><a class="bf-btn" href="mailto:${EMAIL}" dir="ltr">${EMAIL}</a><a class="bf-btn" href="https://linkedin.com/in/eslamshamy" target="_blank" rel="noopener">${T('nLinkedIn')} ${rtl() ? '↖' : '↗'}</a></div></div>
  <section class="bf-sec"><p class="mono">${L(BRIEF.casesK)}</p><ol class="bf-cases">${BRIEF.cases.map((c, i) => `<li><a href="${pre}work/${c[0]}/"><span class="mono" dir="ltr">0${i + 1}</span><div><b>${L(c[1])}</b><p>${L(c[2])}</p><small class="mono">${L(c[3])}</small></div><i aria-hidden="true">${arr}</i></a></li>`).join('')}</ol></section>
  <div class="bf-cols"><section class="bf-sec"><p class="mono">${L(BRIEF.xpK)}</p><ul class="bf-list">${BRIEF.xp.map(x => `<li><b>${L(x[0])}</b><span>${L(x[1])} · ${L(x[2])}</span><p>${L(x[3])}</p></li>`).join('')}</ul></section>
    <div><section class="bf-sec"><p class="mono">${L(BRIEF.edK)}</p><ul class="bf-list">${BRIEF.ed.map(x => `<li><b>${L(x[0])}</b><span>${L(x[1])}</span></li>`).join('')}</ul></section>
    <section class="bf-sec"><p class="mono">${L(BRIEF.skK)}</p><ul class="bf-list">${BRIEF.sk.map(x => `<li><span>${L(x)}</span></li>`).join('')}</ul></section></div></div>`; }
let bfOpen = false, bfBack = null;
function setBrief(on, e) { if (on === bfOpen) return; const go = () => { bfOpen = on; window.bfOn = on; document.body.classList.toggle('brief', on); bf.hidden = !on; bf.setAttribute('aria-hidden', !on); recBtn.setAttribute('aria-expanded', on);
    if (on) { bfIn.innerHTML = briefHTML(); bf.scrollTop = 0; $('#bfX').addEventListener('click', ev => setBrief(false, ev)); } };
  if (on) bfBack = document.activeElement;
  const ev = e && e.clientX != null ? e : { clientX: innerWidth - 120, clientY: 40 };
  wipe(ev, go);
  try { const u = new URL(location.href); on ? u.searchParams.set('view', 'recruiter') : u.searchParams.delete('view'); history.replaceState(history.state, '', u); } catch (er) {}
  setTimeout(() => { if (on) { const x = $('#bfX'); if (x) x.focus({ preventScroll: true }); } else if (bfBack) bfBack.focus({ preventScroll: true }); }, 60); }
recBtn.addEventListener('click', e => setBrief(!bfOpen, e));
addEventListener('keydown', e => { if (e.key === 'Escape' && bfOpen) setBrief(false); });
if (new URLSearchParams(location.search).get('view') === 'recruiter') { try { localStorage.setItem('seen', '1'); } catch (e) {} setBrief(true); }

})();

/* header turns into a rounded pill after a little scrolling */
(() => { const n = document.getElementById('nav'); if (!n) return; const f = () => n.classList.toggle('scrolled', (window.scrollY || document.documentElement.scrollTop || 0) > 24);
  addEventListener('scroll', f, { passive: true }); document.addEventListener('scroll', f, { passive: true, capture: true }); f(); })();

/* footer reveal: wide desktop only; the wrapper takes the block's height so the page can slide away from it */
(() => { const c = document.getElementById('contact'), inner = c && c.querySelector('.c-in'); if (!inner) return;
  const mq = matchMedia('(min-width: 1200px) and (hover: hover) and (pointer: fine)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const fit = () => { c.classList.remove('reveal'); c.style.removeProperty('height'); if (!mq.matches || calm.matches) return;
    c.classList.add('reveal'); const h = Math.ceil(inner.getBoundingClientRect().height);
    if (h > 0 && h <= innerHeight + 1) c.style.height = h + 'px'; else c.classList.remove('reveal'); };   /* a block taller than the screen can't be pinned: it scrolls normally */
  let raf = 0; const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
  addEventListener('resize', again, { passive: true }); addEventListener('load', again, { once: true }); document.fonts && document.fonts.ready.then(again);
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (!c.classList.contains('reveal')) return; const h = Math.ceil(inner.getBoundingClientRect().height); if (h && Math.abs(h - parseFloat(c.style.height || 0)) > 1) again(); }); ro.observe(inner); }
  mq.addEventListener && mq.addEventListener('change', again); fit(); })();

/* ---------- the contact shutter (scrubbed by scroll, with a little ease) ---------- */
(() => {
  const c = document.getElementById('contact'); if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const sh = document.createElement('div'); sh.className = 'shutter'; sh.setAttribute('aria-hidden', 'true');
  const N = 14, RH = innerWidth < 768 ? 56 : 72, rows = Array.from({ length: N }, () => sh.appendChild(document.createElement('i'))), v = new Array(N).fill(1); c.prepend(sh); let raf = 0;
  const step = () => { raf = 0; const top = c.getBoundingClientRect().top, D = Math.max(300, Math.min(c.offsetHeight, 760)), pr = clamp((innerHeight - top) / D, 0, 1), u = (innerHeight - top) / RH, i0 = Math.min(N - 1 - pr * (N + 5.2), u - 1); /* the dark starts at the bottom edge of the screen the moment the panel appears, then the bands open upward */ let busy = false;   /* the bands are gone by the time the page can scroll no further, whatever the screen height */
    rows.forEach((r, i) => { let t = clamp(1 - .2 * (i - i0), 0, 1); if (t > .88) t = 1; else if (t < .12) t = 0;   /* no hairline slivers */
      v[i] += (t - v[i]) * .5; if (Math.abs(t - v[i]) > .003) busy = true; else v[i] = t; r.style.transform = `scaleY(${v[i].toFixed(3)})`; });
    sh.style.visibility = v[0] < .002 && v[N - 1] < .002 ? 'hidden' : ''; if (busy) raf = requestAnimationFrame(step); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  /* the panel's top edge sits on a whole device pixel: a fractional edge leaves a hairline where the clipped layers meet */
  const snap = () => { c.style.marginTop = ''; const d = devicePixelRatio || 1, y = c.getBoundingClientRect().top + scrollY, o = Math.round(y * d) / d - y; if (Math.abs(o) > .001) c.style.marginTop = o + 'px'; };
  snap(); addEventListener('load', snap, { once: true }); addEventListener('resize', snap, { passive: true }); document.fonts && document.fonts.ready.then(snap); setTimeout(snap, 1500); setTimeout(snap, 4000);
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick, { passive: true }); kick();
})();

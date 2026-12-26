/* v7 archive (work.html): every project, product and AI work first, as a grid of covers or a dated index, filtered by kind.
   The bar, the preferences panel and the saved choices are the project pages' own (case6.css, cc-boot.js). */
(() => {
const root = document.documentElement, D = document;
const $ = (s, c = D) => c.querySelector(s), $$ = (s, c = D) => [...c.querySelectorAll(s)];
const AR = !!$('meta[name=page-lang]'); if (AR) { root.lang = 'ar'; root.dir = 'rtl'; }
const L = AR ? 1 : 0, lang = AR ? 'ar' : 'en', pre = AR ? 'ar/' : '';
const W = {
  all: ['Archive', 'الأرشيف'], work: ['Work', 'الأعمال'], about: ['About', 'نبذة'], close: ['Back to the home page', 'العودة إلى الصفحة الرئيسية'],
  filter: ['Filter by field', 'تصفية حسب المجال'], view: ['View', 'العرض'], grid: ['Grid', 'شبكة'], list: ['Index', 'فهرس'], wall: ['Wall', 'جدار'], everything: ['All', 'الكل'],
  shown: ['{n} projects', '{n} مشروعًا'], soon: ['No write-up yet', 'لا توجد دراسة بعد'], foot: ['© 2026 Eslam El-Shamy · Product Designer', '© 2026 إسلام الشامي · مصمم منتجات'], contact: ['Contact', 'تواصل'],
  pref: ['Interface preferences', 'تفضيلات الواجهة'], langL: ['Language', 'اللغة'], themeL: ['Theme', 'المظهر'], light: ['Light', 'فاتح'], dark: ['Dark', 'داكن'], style: ['Style', 'الشكل'],
  square: ['Square', 'مربّع'], rounded: ['Rounded', 'مستدير'], glass: ['Glass', 'زجاجي'], tint: ['Tint', 'اللون'], tintNone: ['No tint', 'بلا لون'], tintPick: ['Pick any colour', 'اختر أي لون'],
  sound: ['Sound', 'الصوت'], on: ['On', 'تشغيل'], off: ['Off', 'إيقاف'] };
const w = (k) => (W[k] ? W[k][L] : k);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

$$('[data-w]').forEach((el) => { if (W[el.dataset.w]) el.textContent = w(el.dataset.w); });
$$('[data-wl]').forEach((el) => { if (W[el.dataset.wl]) el.setAttribute('aria-label', w(el.dataset.wl)); });
const close = $('#close'); close.setAttribute('aria-label', w('close')); close.href = pre + 'index.html';
$$('.tabs a').forEach((a, i) => { a.href = pre + 'index.html#' + (i ? 'about' : 'work'); });
$('.arc-ft a').href = pre + 'index.html#contact';
/* the old phone in the sand under the archive: it rings once a visit when you get down to it, and answering takes you to it (basement/#phone) */
{ const ph = $('#ring'); ph.href = `basement/${AR ? '?l=ar' : ''}#phone`; $('span', ph).textContent = AR ? 'أجب على الهاتف' : 'Answer the phone';
  const io = new IntersectionObserver((e) => { if (!e[0].isIntersecting) return; io.disconnect(); try { if (sessionStorage.getItem('k-rang')) return; sessionStorage.setItem('k-rang', '1'); } catch (er) { /* it rings every time */ } ph.classList.add('ringing'); }, { threshold: .9 }); io.observe(ph); }

/* preferences: the same panel and saved choices as the home and project pages */
const PREF = { theme: (() => { try { const t = localStorage.getItem('k-mode'); return t === 'light' || t === 'dark' ? t : 'system'; } catch (e) { return 'system'; } })(), style: root.dataset.style || 'rounded', tint: root.style.getPropertyValue('--tint').trim() || '', sound: 'off' };
try { PREF.sound = localStorage.getItem('k-sound') === 'on' ? 'on' : 'off'; } catch (e) {}
const MQ = matchMedia('(prefers-color-scheme: light)'), isLight = () => (PREF.theme === 'system' ? MQ.matches : PREF.theme === 'light');
const pref = $('#pref'), prefBtn = $('#prefBtn'), tcm = $('meta[name=theme-color]'), pick = $('#tintPick'); document.body.append(pref);   /* out of the page's own layer: nothing can lie over the settings */
prefBtn.setAttribute('aria-label', w('pref'));
const applyPref = (save) => {
  if (isLight()) root.dataset.theme = 'light'; else delete root.dataset.theme;
  if (tcm) tcm.content = isLight() ? '#f5f3ef' : '#0c0d0f';
  if (PREF.style === 'rounded') delete root.dataset.style; else root.dataset.style = PREF.style;
  if (PREF.tint) { root.style.setProperty('--tint', PREF.tint); root.dataset.tint = PREF.tint === '#1034a6' ? 'base' : ''; } else { root.style.removeProperty('--tint'); delete root.dataset.tint; }
  $$('[data-k]', pref).forEach((g) => $$('[data-v]:not([role=switch])', g).forEach((b) => b.setAttribute('aria-pressed', String((g.dataset.k === 'theme' ? (isLight() ? 'light' : 'dark') : PREF[g.dataset.k]) === b.dataset.v))));
  if (pick) { const own = PREF.tint && !$$('[data-k=tint] [data-v]', pref).some((b) => b.dataset.v === PREF.tint); pick.parentElement.toggleAttribute('aria-pressed', !!own); if (own) pick.parentElement.setAttribute('aria-pressed', 'true'); }
  if (save) try { localStorage.setItem('k-mode', PREF.theme); localStorage.setItem('k-style', PREF.style); localStorage.setItem('k-tint', PREF.tint || 'none'); localStorage.setItem('k-sound', PREF.sound); } catch (e) {} };
MQ.addEventListener('change', () => { if (PREF.theme === 'system') applyPref(); });
pref.addEventListener('click', (e) => { const b = e.target.closest('[data-k] [data-v]'); if (!b) return; PREF[b.closest('[data-k]').dataset.k] = b.dataset.v; applyPref(true); });
if (pick) pick.addEventListener('input', (e) => { PREF.tint = e.target.value; applyPref(true); });
$$('[data-lang]', pref).forEach((b) => { b.dataset.lang = AR ? 'en' : 'ar'; b.setAttribute('aria-label', AR ? 'اللغة: العربية. التبديل إلى الإنجليزية' : 'Language: English. Switch to Arabic');
  b.addEventListener('click', () => { if ((b.dataset.lang === 'ar') === AR) return; try { localStorage.setItem('lang', b.dataset.lang); } catch (e) {} location.href = (AR ? '' : 'ar/') + 'work.html' + location.search; }); });
const prefOpen = (o) => { pref.hidden = !o; prefBtn.setAttribute('aria-expanded', String(o)); if (o) { const f = $('[aria-pressed=true]', pref); (f || $('button', pref)).focus(); } else if (pref.contains(D.activeElement)) prefBtn.focus(); };
prefBtn.addEventListener('click', (e) => { e.stopPropagation(); prefOpen(pref.hidden); });
D.addEventListener('click', (e) => { if (!pref.hidden && !pref.contains(e.target) && !prefBtn.contains(e.target)) prefOpen(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pref.hidden) prefOpen(false); });
applyPref(false);

/* the projects: the home page's own order first, then the rest, newest first */
const FIRST = ['imet', 'sensors', 'bahrain', 'bauhausifier', 'dessau', 'a2o'];
const X = (p) => p[lang] || p.en;
const year = (p) => +(((X(p).kind || '').match(/\d{4}/) || [0])[0]);
const own = [...FIRST.map((s) => ALL_PROJECTS.find((p) => p.slug === s)).filter(Boolean),
  ...ALL_PROJECTS.filter((p) => !FIRST.includes(p.slug)).sort((a, b) => year(b) - year(a))];
let all = uniSort(own, KU.get());   /* the visitor's universe (cc-boot.js) puts its own projects first */
const catName = (c) => (typeof CATS !== 'undefined' && CATS[c] ? CATS[c][lang] || CATS[c].en : c);
/* the home page's own fields, in its own order (the keys of CATS) */
const KINDS = Object.keys(CATS).filter((c) => all.some((p) => (p.cats || []).includes(c)));
$('#nmY').textContent = String(all.length);

const params = new URLSearchParams(location.search);
let kind = KINDS.includes(params.get('k')) ? params.get('k') : '', view = ['list', 'wall'].includes(params.get('v')) ? params.get('v') : 'grid';
try { const v = sessionStorage.getItem('a7-view'); if (!params.get('v') && (v === 'list' || v === 'wall')) view = v; } catch (e) {}
const F = $('#arcF'), G = $('#arcG');
F.innerHTML = [['', w('everything'), all.length], ...KINDS.map((c) => [c, catName(c), all.filter((p) => (p.cats || []).includes(c)).length])]
  .map(([k, label, n]) => `<button type="button" data-k7="${k}"><span>${esc(label)}</span><small dir="ltr">${n}</small></button>`).join('');

const small = (src) => (/\.webp$/.test(src) ? src.replace(/\.webp$/, '-800.webp') : src);
const href = (p) => (p.caseId ? pre + 'work/' + p.caseId + '/' : '');
const card = (p, i) => { const x = X(p), u = href(p), y = year(p), k = (x.kind || '').split('·')[0].trim(), tag = u ? 'a' : 'div';
  const pic = p.img ? `<span class="pic"><img src="${esc(small(p.img))}" alt="" loading="${i < 6 ? 'eager' : 'lazy'}" decoding="async" data-full="${esc(p.img)}"></span>`
    : `<span class="pic none" aria-hidden="true"><b>${esc(x.title)}</b></span>`;
  const lab = `<span class="pill" aria-hidden="true">${esc(x.title)}${y ? ` <i dir="ltr">${y}</i>` : ''}</span>`;
  return `<li data-s="${esc(p.slug)}" style="--i:${Math.min(i, 12)}"><${tag} class="it${u ? '' : ' off'}"${u ? ` href="${u}" aria-label="${esc(x.title)}"` : ''}>${pic.replace(/<\/span>$/, lab + '</span>')}
    <span class="yr" dir="ltr">${y || ''}</span><b class="tt">${esc(x.title)}</b><span class="kd">${esc(k)}</span>
    ${x.desc ? `<span class="ds">${esc(x.desc)}</span>` : ''}${u ? '' : `<small class="soon">${esc(w('soon'))}</small>`}
    <i class="ar" aria-hidden="true">${u ? (AR ? '↖' : '↗') : ''}</i></${tag}></li>`; };
const render = (still) => {
  const shown = all.filter((p) => !kind || (p.cats || []).includes(kind));
  G.dataset.view = view; G.innerHTML = view === 'wall' ? '' : shown.map(card).join('');
  if (view === 'wall') KWall.show(shown.map((p) => ({ slug: p.slug, img: p.img, scene: p.scene, seed: p.seed, title: X(p).title, meta: X(p).kind || '', href: href(p) }))); else KWall.hide();
  $$('[data-k7]', F).forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.k7 === kind)); if (view === 'wall' && b.dataset.k7 === kind) F.scrollLeft += b.getBoundingClientRect().left + b.offsetWidth / 2 - F.getBoundingClientRect().left - F.clientWidth / 2; });
  $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
  /* a cover whose small copy is missing falls back to the full picture, then to the title */
  $$('img', G).forEach((im) => im.addEventListener('error', () => { if (im.dataset.full && im.src.indexOf(im.dataset.full) < 0) { im.src = im.dataset.full; return; }
    const s = im.parentElement; s.classList.add('none'); s.innerHTML = `<b>${esc(im.closest('li').querySelector('.tt').textContent)}</b>`; }, { once: false }));
  $$('img', G).forEach((im) => { if (!im.complete) im.addEventListener('load', jSoon, { once: true }); });
  justify();
  G.classList.remove('in'); void G.offsetWidth; if (still !== true) G.classList.add('in');
  const q = new URLSearchParams(); if (kind) q.set('k', kind); if (view !== 'grid') q.set('v', view);
  history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); };
/* the grid as justified rows, the way the Work page lays it out: every row runs the full width, its pictures share one height and keep their own proportions
   (under 640px each picture takes the whole width at its own shape) */
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const justify = () => { const items = $$('li', G);
  if (view !== 'grid') { items.forEach((li) => { li.style.width = li.style.height = ''; }); return; }
  const cs = getComputedStyle(G), Wd = Math.floor(G.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + .001);   /* rounded down: half a pixel too much would push the last picture of a row onto the next */
  if (Wd < 50) return;
  const Gp = innerWidth < 760 ? 8 : 12, T = Math.max(210, Math.min(340, innerWidth * .21));
  const ratio = (li) => { const im = li.querySelector('img'); return im && im.naturalWidth ? im.naturalWidth / im.naturalHeight : 1.4; };
  const put = (li, w2, h) => { li.style.width = w2 + 'px'; li.style.height = h + 'px'; li.style.setProperty('--ih', h + 'px'); };
  if (innerWidth < 640) { items.forEach((li) => put(li, Math.floor(Wd), Math.round(Wd / ratio(li)))); return; }
  let row = [], sum = 0;
  const closeRow = (last) => { if (!row.length) return; const gaps = Gp * (row.length - 1);
    let h = (Wd - gaps) / sum; if (last && h > T * 1.25) h = T;
    h = Math.round(h); let used = 0;
    row.forEach(([li, r2], n) => { const w2 = n === row.length - 1 && !(last && h === T) ? Math.floor(Wd - gaps - used) : Math.floor(r2 * h); used += w2; put(li, w2, h); });
    row = []; sum = 0; };
  items.forEach((li) => { const r2 = ratio(li); row.push([li, r2]); sum += r2; if (sum * T + Gp * (row.length - 1) >= Wd) closeRow(false); });
  closeRow(true); };
let jRaf = 0; const jSoon = () => { if (!jRaf) jRaf = requestAnimationFrame(() => { jRaf = 0; justify(); }); };
addEventListener('resize', jSoon);
/* the lean toward the pointer, like the Work page's cards */
const TL = new Map(); let tRaf = 0;
const tick = () => { let busy = false;
  TL.forEach((v, a) => { v.x += (v.tx - v.x) * .14; v.y += (v.ty - v.y) * .14; a.style.setProperty('--rx', v.x.toFixed(2) + 'deg'); a.style.setProperty('--ry', v.y.toFixed(2) + 'deg'); a.style.setProperty('--px', v.y.toFixed(2)); a.style.setProperty('--py', (-v.x).toFixed(2));
    if (Math.abs(v.tx - v.x) + Math.abs(v.ty - v.y) > .02) busy = true; else if (!v.tx && !v.ty) { ['--rx', '--ry', '--px', '--py'].forEach((k) => a.style.removeProperty(k)); TL.delete(a); } });
  tRaf = busy ? requestAnimationFrame(tick) : 0; };
G.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || view !== 'grid' || CALM) return; const a = e.target.closest('a.it'); if (!a) return;
  const b = a.getBoundingClientRect(), v = TL.get(a) || { x: 0, y: 0, tx: 0, ty: 0 };
  v.ty = ((e.clientX - b.left) / b.width - .5) * 14; v.tx = ((e.clientY - b.top) / b.height - .5) * -14; TL.set(a, v); if (!tRaf) tRaf = requestAnimationFrame(tick); });
G.addEventListener('pointerout', (e) => { const a = e.target.closest('a.it'); if (!a || (e.relatedTarget && a.contains(e.relatedTarget))) return; const v = TL.get(a); if (v) { v.tx = 0; v.ty = 0; } if (!tRaf) tRaf = requestAnimationFrame(tick); });
F.addEventListener('click', (e) => { const b = e.target.closest('[data-k7]'); if (!b || b.dataset.k7 === kind) return; KM.swap((vt) => { kind = b.dataset.k7; render(vt); }, pics); });
/* a change of category or view: the pictures in both glide to their new places (motion.js) */
const pics = () => view === 'wall' ? KWall.pics() : view === 'grid' ? $$('li', G).map((li) => [li.dataset.s, li.querySelector('.pic')]) : [];
D.addEventListener('kuni', () => { PREF.tint = KU.tint(); applyPref(false); all = uniSort(own, KU.get()); KM.swap(render, pics); });
/* opening a project and coming back (door in motion.js): the grid's or the wall's own picture, and for the list one that is there only for the trip */
const byCase = (id) => all.find((p) => p.caseId === id), shotOf = (id, a) => { const p = byCase(id), li = p && $(`li[data-s="${p.slug}"]`, G); if (view === 'grid') return li && li.querySelector('.pic'); const row = a || (li && li.querySelector('.it')); return row && p.img ? KM.door.ghost(row, small(p.img), !a) : null; };
KM.door.find = (id, a) => { if (!a || !a.matches('a.it, .wc, .wall-cap')) return null; return a.matches('.wc') ? a : a.matches('.wall-cap') ? (KWall.pics()[0] || [])[1] : shotOf(id, a); };
KM.door.land = (id) => { const p = byCase(id); if (!p) return null; if (view === 'wall') return KWall.to(p.slug); G.classList.remove('in');
  const li = $(`li[data-s="${p.slug}"]`, G); if (!li) return null; const r = li.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 20) scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: 'instant' }); $$('img[loading]', li).forEach((im) => im.removeAttribute('loading')); return shotOf(id); };
$$('[data-view]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.view === view) return; KM.swap((vt) => { view = b.dataset.view; try { sessionStorage.setItem('a7-view', view); } catch (e) {} render(vt && view === 'grid'); }, pics); }));
render();
})();

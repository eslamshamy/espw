/* v7 archive (work.html): every project, product and AI work first, as a grid of covers or a dated index, filtered by kind.
   The bar, the preferences panel and the saved choices are the project pages' own (case6.css, cc-boot.js). */
(() => {
const root = document.documentElement, D = document;
const $ = (s, c = D) => c.querySelector(s), $$ = (s, c = D) => [...c.querySelectorAll(s)];
const AR = !!$('meta[name=page-lang]'); if (AR) { root.lang = 'ar'; root.dir = 'rtl'; }
const L = AR ? 1 : 0, lang = AR ? 'ar' : 'en', pre = AR ? 'ar/' : '';
const W = {
  all: ['All work', 'كل الأعمال'], work: ['Work', 'الأعمال'], about: ['About', 'نبذة'], close: ['Back to the home page', 'العودة إلى الصفحة الرئيسية'],
  sub: ['Every project in one place. Filter by field, or switch to the index.', 'كل المشاريع في مكان واحد. صفِّ حسب المجال، أو انتقل إلى الفهرس.'],
  filter: ['Filter by field', 'تصفية حسب المجال'], view: ['View', 'العرض'], grid: ['Grid', 'شبكة'], list: ['Index', 'فهرس'], everything: ['All', 'الكل'],
  shown: ['{n} projects', '{n} مشروعًا'], soon: ['No write-up yet', 'لا توجد دراسة بعد'], foot: ['© 2026 Eslam ElShamy · Product Designer', '© 2026 إسلام الشامي · مصمم منتجات'], contact: ['Contact', 'تواصل'],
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

/* preferences: the same panel and saved choices as the home and project pages */
const PREF = { theme: root.dataset.theme === 'light' ? 'light' : 'dark', style: root.dataset.style || 'rounded', tint: root.style.getPropertyValue('--tint').trim() || '', sound: 'off' };
try { PREF.sound = localStorage.getItem('k-sound') === 'on' ? 'on' : 'off'; } catch (e) {}
const pref = $('#pref'), prefBtn = $('#prefBtn'), tcm = $('meta[name=theme-color]'), pick = $('#tintPick');
prefBtn.setAttribute('aria-label', w('pref'));
const applyPref = (save) => {
  if (PREF.theme === 'light') root.dataset.theme = 'light'; else delete root.dataset.theme;
  if (tcm) tcm.content = PREF.theme === 'light' ? '#f5f3ef' : '#0c0d0f';
  if (PREF.style === 'rounded') delete root.dataset.style; else root.dataset.style = PREF.style;
  if (PREF.tint) { root.style.setProperty('--tint', PREF.tint); root.dataset.tint = ''; } else { root.style.removeProperty('--tint'); delete root.dataset.tint; }
  $$('[data-k]', pref).forEach((g) => $$('[data-v]', g).forEach((b) => b.setAttribute('aria-pressed', String(PREF[g.dataset.k] === b.dataset.v))));
  if (pick) { const own = PREF.tint && !$$('[data-k=tint] [data-v]', pref).some((b) => b.dataset.v === PREF.tint); pick.parentElement.toggleAttribute('aria-pressed', !!own); if (own) pick.parentElement.setAttribute('aria-pressed', 'true'); }
  if (save) try { localStorage.setItem('k-theme', PREF.theme); localStorage.setItem('k-style', PREF.style); localStorage.setItem('k-tint', PREF.tint); localStorage.setItem('k-sound', PREF.sound); } catch (e) {} };
pref.addEventListener('click', (e) => { const b = e.target.closest('[data-k] [data-v]'); if (!b) return; PREF[b.closest('[data-k]').dataset.k] = b.dataset.v; applyPref(true); });
if (pick) pick.addEventListener('input', (e) => { PREF.tint = e.target.value; applyPref(true); });
$$('[data-lang]', pref).forEach((b) => { b.setAttribute('aria-pressed', String((b.dataset.lang === 'ar') === AR));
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
const all = [...FIRST.map((s) => ALL_PROJECTS.find((p) => p.slug === s)).filter(Boolean),
  ...ALL_PROJECTS.filter((p) => !FIRST.includes(p.slug)).sort((a, b) => year(b) - year(a))];
const catName = (c) => (typeof CATS !== 'undefined' && CATS[c] ? CATS[c][lang] || CATS[c].en : c);
/* the home page's own fields, in its own order (the keys of CATS) */
const KINDS = Object.keys(CATS).filter((c) => all.some((p) => (p.cats || []).includes(c)));
$('#nmY').textContent = String(all.length);

const params = new URLSearchParams(location.search);
let kind = KINDS.includes(params.get('k')) ? params.get('k') : '', view = params.get('v') === 'list' ? 'list' : 'grid';
try { if (!params.get('v') && sessionStorage.getItem('a7-view') === 'list') view = 'list'; } catch (e) {}
const F = $('#arcF'), G = $('#arcG'), N = $('#arcN');
F.innerHTML = [['', w('everything'), all.length], ...KINDS.map((c) => [c, catName(c), all.filter((p) => (p.cats || []).includes(c)).length])]
  .map(([k, label, n]) => `<button type="button" data-k7="${k}"><span>${esc(label)}</span><small dir="ltr">${n}</small></button>`).join('');

const small = (src) => (/\.webp$/.test(src) ? src.replace(/\.webp$/, '-800.webp') : src);
const href = (p) => (p.caseId ? pre + 'work/' + p.caseId + '/' : '');
const card = (p, i) => { const x = X(p), u = href(p), y = year(p), k = (x.kind || '').split('·')[0].trim(), tag = u ? 'a' : 'div';
  const pic = p.img ? `<span class="pic"><img src="${esc(small(p.img))}" alt="" loading="${i < 6 ? 'eager' : 'lazy'}" decoding="async" data-full="${esc(p.img)}"></span>`
    : `<span class="pic none" aria-hidden="true"><b>${esc(x.title)}</b></span>`;
  return `<li style="--i:${Math.min(i, 12)}"><${tag} class="it${u ? '' : ' off'}"${u ? ` href="${u}"` : ''}>${pic}
    <span class="yr" dir="ltr">${y || ''}</span><b class="tt">${esc(x.title)}</b><span class="kd">${esc(k)}</span>
    ${x.desc ? `<span class="ds">${esc(x.desc)}</span>` : ''}${u ? '' : `<small class="soon">${esc(w('soon'))}</small>`}
    <i class="ar" aria-hidden="true">${u ? (AR ? '↖' : '↗') : ''}</i></${tag}></li>`; };
const render = () => {
  const shown = all.filter((p) => !kind || (p.cats || []).includes(kind));
  G.dataset.view = view; G.innerHTML = shown.map(card).join('');
  N.textContent = w('shown').replace('{n}', shown.length);
  $$('[data-k7]', F).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k7 === kind)));
  $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
  /* a cover whose small copy is missing falls back to the full picture, then to the title */
  $$('img', G).forEach((im) => im.addEventListener('error', () => { if (im.dataset.full && im.src.indexOf(im.dataset.full) < 0) { im.src = im.dataset.full; return; }
    const s = im.parentElement; s.classList.add('none'); s.innerHTML = `<b>${esc(im.closest('li').querySelector('.tt').textContent)}</b>`; }, { once: false }));
  G.classList.remove('in'); void G.offsetWidth; G.classList.add('in');
  const q = new URLSearchParams(); if (kind) q.set('k', kind); if (view === 'list') q.set('v', 'list');
  history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); };
F.addEventListener('click', (e) => { const b = e.target.closest('[data-k7]'); if (!b) return; kind = b.dataset.k7; render(); });
$$('[data-view]').forEach((b) => b.addEventListener('click', () => { view = b.dataset.view; try { sessionStorage.setItem('a7-view', view); } catch (e) {} render(); }));
render();
})();

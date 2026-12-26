/* v6 project pages, after nabilbakour.com's: a row of every project's cover with this one in the middle (its neighbours,
   the arrows, the arrow keys or a swipe move to theirs, in place, with its own address), "project details" down to the
   write-up, a contents list that follows the reading, pictures that open full size, and back to top.
   The text comes from case-data.js (each page loads only its own cases/<id>.js; others load when you move to them). */
(() => {
const root = document.documentElement, D = document;
const $ = (s, c = D) => c.querySelector(s), $$ = (s, c = D) => [...c.querySelectorAll(s)];
const AR = !!$('meta[name=page-lang]'); if (AR) { root.lang = 'ar'; root.dir = 'rtl'; }
const L = AR ? 1 : 0, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const W = {
  work: ['Work', 'الأعمال'], about: ['About', 'نبذة'], details: ['Project details', 'تفاصيل المشروع'], index: ['Index', 'المحتويات'],
  overview: ['Overview', 'نظرة عامة'], gallery: ['Gallery', 'الصور'], top: ['Back to top', 'العودة إلى الأعلى'], copy: ['© 2026 Eslam El-Shamy', '© 2026 إسلام الشامي'], back: ['Back to all work', 'العودة إلى كل الأعمال'],
  close: ['Back to all work', 'العودة إلى كل الأعمال'], prev: ['Previous project', 'المشروع السابق'], next: ['Next project', 'المشروع التالي'],
  view: ['View full image', 'عرض الصورة كاملة'], viewOf: ['View full image: ', 'عرض الصورة كاملة: '], lang: ['اقرأ بالعربية', 'Read in English'],
  theme: ['Switch light or dark', 'التبديل بين الفاتح والداكن'], closeV: ['Close', 'إغلاق'], glance: ['At a glance', 'باختصار'], impact: ['Outcomes', 'النتائج'], dec: ['Decision', 'قرار'], nextP: ['Next project', 'المشروع التالي'],
  covers: ['All projects', 'كل المشاريع'], focus: ['Show ', 'اعرض '],
  pref: ['Interface preferences', 'تفضيلات الواجهة'], langL: ['Language', 'اللغة'], themeL: ['Theme', 'المظهر'], light: ['Light', 'فاتح'], dark: ['Dark', 'داكن'], style: ['Style', 'الشكل'],
  square: ['Square', 'مربّع'], rounded: ['Rounded', 'مستدير'], glass: ['Glass', 'زجاجي'], tint: ['Tint', 'اللون'], tintNone: ['No tint', 'بلا لون'], tintPick: ['Pick any colour', 'اختر أي لون'],
  sound: ['Sound', 'الصوت'], on: ['On', 'تشغيل'], off: ['Off', 'إيقاف'], keys: ['Keys', 'المفاتيح'], kProj: ['Projects', 'المشاريع'], kPref: ['Preferences', 'التفضيلات'] };
const w = (k) => W[k][L];
/* the pages that have something to play under them: a hole in the page, down to that game in the basement */
const DOWN = { 'digital-dessau': ['race', ['Race through it', 'تسابق فيها'], ['Dessau GP, in the basement', 'سباق ديساو، في القبو']], bauhausifier: ['canvas', ['Make one yourself', 'اصنع واحدة بنفسك'], ["Kandinsky's Canvas, in the basement", 'لوحة كاندينسكي، في القبو']],
  'play-with-the-site': ['arcade', ['Keep playing', 'واصل اللعب'], ['Crit Night, in the basement', 'Crit Night، في القبو']], 'this-site': ['', ['See where the toys went', 'شاهد أين ذهبت الألعاب'], ['The basement, under the sand', 'القبو، تحت الرمل']] };
const hole = `<svg viewBox="0 0 72 32" aria-hidden="true">${[[34, 14, 1.3, '.1 4.2'], [26, 10.500, 1.5, '.1 3.6'], [18, 7, 1.7, '.1 3.1'], [10, 3.800, 1.9, '.1 2.7']].map(([a, b, s, d], i) => `<ellipse cx="36" cy="${15 + i * .9}" rx="${a}" ry="${b}" stroke-width="${s}" stroke-dasharray="${d}"/>`).join('')}</svg>`;
const t = (v) => (Array.isArray(v) ? (v[L] !== undefined && v[L] !== '' ? v[L] : v[0]) : (v || ''));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rich = (s) => esc(t(s)).replace(/\*(.+?)\*/g, '<em>$1</em>');   /* *words* are the emphasis the case texts use */
const plain = (s) => t(s).replace(/\*/g, '');
const pre = AR ? 'ar/' : '';

$$('[data-w]').forEach((el) => { el.textContent = w(el.dataset.w); });
{ const pm = $('.pg-made'); if (pm && AR) pm.innerHTML = 'صُمّم وبُني بـ <span class="hrt">🤍</span> في <a href="https://dessau.eslamshamy.com" target="_blank" rel="noopener">دساو</a>'; }
$$('[data-wl]').forEach((el) => { el.setAttribute('aria-label', w(el.dataset.wl)); });
$('#close').setAttribute('aria-label', w('close')); { const rl = $('#rvLink'); if (rl) { rl.href = pre + 'index.html?view=recruiter'; rl.setAttribute('aria-label', AR ? 'عرض سريع' : 'Recruiter view'); rl.title = rl.getAttribute('aria-label'); } } $('#close').href = pre + 'index.html#work';
$$('.tabs a').forEach((a, i) => { a.href = pre + 'index.html#' + (i ? 'about' : 'work'); });
$('#cvP').setAttribute('aria-label', w('prev')); $('#cvN').setAttribute('aria-label', w('next'));
$('#cv').setAttribute('aria-label', w('covers'));
$('#prefBtn').setAttribute('aria-label', w('pref'));
$('#lbX').setAttribute('aria-label', w('closeV')); $('#lbP').setAttribute('aria-label', w('prev')); $('#lbN').setAttribute('aria-label', w('next'));
let twin = (AR ? '' : 'ar/') + 'work/';   /* this project's page in the other language, set by render() */

/* interface preferences: the home page's panel (theme, corners, tint, sound), the same saved choices; cc-boot.js applied them before paint */
const PREF = { theme: (() => { try { const t = localStorage.getItem('k-mode'); return t === 'light' || t === 'dark' ? t : 'system'; } catch (e) { return 'system'; } })(), style: root.dataset.style || 'rounded', tint: root.style.getPropertyValue('--tint').trim() || '', sound: 'off' };
try { PREF.sound = localStorage.getItem('k-sound') === 'on' ? 'on' : 'off'; } catch (e) {}
const MQ = matchMedia('(prefers-color-scheme: light)'), isLight = () => (PREF.theme === 'system' ? MQ.matches : PREF.theme === 'light');
const pref = $('#pref'), prefBtn = $('#prefBtn'), tcm = $('meta[name=theme-color]'); document.body.append(pref);   /* out of the page's own layer: nothing can lie over the settings */
const applyPref = (save) => {
  if (isLight()) root.dataset.theme = 'light'; else delete root.dataset.theme;
  if (tcm) tcm.content = isLight() ? '#ffffff' : '#000';
  if (PREF.style === 'rounded') delete root.dataset.style; else root.dataset.style = PREF.style;
  if (PREF.tint) { root.style.setProperty('--tint', PREF.tint); root.dataset.tint = PREF.tint === '#1034a6' ? 'base' : ''; } else { root.style.removeProperty('--tint'); delete root.dataset.tint; }
  $$('[data-k]', pref).forEach((g) => $$('[data-v]:not([role=switch])', g).forEach((b) => b.setAttribute('aria-pressed', String((g.dataset.k === 'theme' ? (isLight() ? 'light' : 'dark') : PREF[g.dataset.k]) === b.dataset.v))));
  const own = PREF.tint && !$$('[data-k=tint] [data-v]', pref).some((b) => b.dataset.v === PREF.tint); $('#tintPick').parentElement.toggleAttribute('aria-pressed', !!own); if (own) $('#tintPick').parentElement.setAttribute('aria-pressed', 'true');
  if (save) try { localStorage.setItem('k-mode', PREF.theme); localStorage.setItem('k-style', PREF.style); localStorage.setItem('k-tint', PREF.tint || 'none'); localStorage.setItem('k-sound', PREF.sound); } catch (e) {} };
MQ.addEventListener('change', () => { if (PREF.theme === 'system') applyPref(); });
pref.addEventListener('click', (e) => { const b = e.target.closest('[data-k] [data-v]'); if (!b) return; const k = b.closest('[data-k]').dataset.k;
  PREF[k] = b.dataset.v; applyPref(true); });
$('#tintPick').addEventListener('input', (e) => { PREF.tint = e.target.value; applyPref(true); });
/* language, in the panel too: this project's page in the other language, like the language button in the bar */
$$('[data-lang]', pref).forEach((b) => { b.dataset.lang = AR ? 'en' : 'ar'; b.setAttribute('aria-label', AR ? 'اللغة: العربية. التبديل إلى الإنجليزية' : 'Language: English. Switch to Arabic');
  b.addEventListener('click', () => { if ((b.dataset.lang === 'ar') === AR) return; try { localStorage.setItem('lang', b.dataset.lang); } catch (e) {} location.href = twin; }); });
const prefOpen = (o) => { pref.hidden = !o; prefBtn.setAttribute('aria-expanded', String(o)); if (o) { const f = $('[aria-pressed=true]', pref); (f || $('button', pref)).focus(); } else if (pref.contains(D.activeElement)) prefBtn.focus(); };
prefBtn.addEventListener('click', (e) => { e.stopPropagation(); prefOpen(pref.hidden); });
D.addEventListener('click', (e) => { if (!pref.hidden && !pref.contains(e.target) && !prefBtn.contains(e.target)) prefOpen(false); });
addEventListener('keydown', (e) => { if (e.target.closest('input, textarea') || e.metaKey || e.ctrlKey || e.altKey || !$('#lb').hidden) return;
  if (e.key === ',') { e.preventDefault(); prefOpen(pref.hidden); } if (e.key === 'Escape' && !pref.hidden) prefOpen(false); });
applyPref(false); D.addEventListener('kuni', () => { PREF.tint = KU.tint(); applyPref(false); });

/* ---------- the projects: every project with a case study, in the projects list's order ---------- */
const DATA = window.CASES_DATA || { cases: {} }, cache = Object.assign({}, DATA.cases);
const cur0 = ($('meta[name=case-id]') || {}).content || new URLSearchParams(location.search).get('id') || Object.keys(cache)[0];
const PJ = uniSort(ALL_PROJECTS.filter((p) => p.caseId), KU.get());
const ids = PJ.map((p) => p.caseId); if (!ids.includes(cur0)) { ids.push(cur0); PJ.push({ caseId: cur0, cats: [], img: null, en: {}, ar: {} }); }
const X = (p) => (AR ? p.ar : p.en) || p.en || {};
const yearOf = (p, c) => { const m = (X(p).kind || '').match(/\d{4}(\s*[–-]\s*\d{4})?/); if (m) return m[0];
  const h = c && c.blocks.find((b) => b.type === 'hero'), y = h && (h.meta || []).find((r) => /year/i.test(t(r[0]) + r[0][0])); return y ? t(y[1]) : ''; };
const titleOf = (p, c) => X(p).title || (c ? t(c.name) : p.caseId);
let i0 = ids.indexOf(cur0), cur = i0;

/* ---------- the covers ---------- */
const track = $('#cvT'), landed = KM.door.came(); KM.door.cover = () => $('.cv-c.on', track);
track.innerHTML = PJ.map((p, i) => { const pic = p.img, svg = pic && /\.svg$/.test(pic);
  /* webp covers start as the 800px copy the home page already loaded (so a card arriving from there lands on its picture), then sharpen */
  const sm = /\.webp$/.test(pic || '') && !(i === i0 && landed && landed[4].endsWith(pic)) ? pic.replace(/\.webp$/, '-800.webp') : pic;   /* the picture that is on its way here is already loaded: the same file, so nothing blinks */
  const face = pic ? `<img src="${esc(sm)}"${sm !== pic ? ` data-full="${esc(pic)}"` : ''} alt="" decoding="${i === i0 ? 'sync' : 'async'}"${Math.abs(i - i0) > 2 ? ' loading="lazy"' : ''} draggable="false">`
    : `<span class="ty" aria-hidden="true"><i>${esc(X(p).kind || '')}</i><b>${esc(X(p).title || p.caseId)}</b></span>`;
  return `<a class="cv-c${svg ? ' svg' : ''}" href="${pre}work/${p.caseId}/" data-i="${i}" draggable="false">${face}</a>`; }).join('');
const cards = $$('.cv-c', track);
const gapPx = () => parseFloat(getComputedStyle(track).columnGap) || 24;   /* the real gap: the variable is still a clamp() when read */
const cwPx = () => parseFloat(getComputedStyle(cards[0]).width) || cards[0].offsetWidth;   /* layout width, not the scaled one, with its fraction */
/* the current card's centre sits on the page's centre; in Arabic the row runs right to left from its right edge */
if (AR) { track.style.left = 'auto'; track.style.right = '50%'; }
const place = (anim, extra = 0) => { const d = cur * (cwPx() + gapPx()) + cwPx() / 2;
  track.classList.toggle('go', !!anim && !CALM);
  track.style.transform = `translate3d(${(AR ? d : -d) + extra}px, -50%, 0)`; };
const label = () => cards.forEach((a, i) => { const p = PJ[i], on = i === cur;
  a.classList.toggle('on', on); a.tabIndex = Math.abs(i - cur) <= 1 ? 0 : -1;
  if (on) { a.removeAttribute('href'); a.setAttribute('role', 'button'); a.setAttribute('aria-label', w('viewOf') + titleOf(p, cache[p.caseId])); }
  else { a.href = `${pre}work/${p.caseId}/`; a.removeAttribute('role'); a.setAttribute('aria-label', w('focus') + titleOf(p, cache[p.caseId])); } });
const arrows = () => { $('#cvP').disabled = cur === 0; $('#cvN').disabled = cur === PJ.length - 1; };

/* ---------- loading another project's text ---------- */
const load = (id) => cache[id] ? Promise.resolve(cache[id]) : new Promise((res, rej) => {
  const s = D.createElement('script'); s.src = `cases/${id}.js`; s.onload = () => { const d = window.CASES_DATA; if (d && d.cases[id] && d.cases[id].blocks) { cache[id] = d.cases[id]; res(cache[id]); } else rej(); }; s.onerror = rej; D.head.append(s); });

/* ---------- the write-up ---------- */
const art = $('#art'), ixNav = $('#ix');
let gal = [], shownId = '', playP = null;
/* "Play with the site" has chapters with working demos: their code and styles (play/) load only when that project is on screen */
const ensurePlay = () => playP || (playP = new Promise((res, rej) => { if (window.KPlay) return res();
  const l = D.createElement('link'); l.rel = 'stylesheet'; l.href = 'play/play.css?v=1'; D.head.append(l);
  const s = D.createElement('script'); s.src = 'play/play.js?v=1'; s.onload = () => res(); s.onerror = () => { playP = null; rej(); }; D.head.append(s); }));
const render = (id) => {
  const c = cache[id], p = PJ[ids.indexOf(id)]; if (!c) return;
  if (window.KPlay) KPlay.destroy(); shownId = id;
  const B = c.blocks || [], hero = B.find((b) => b.type === 'hero') || {}, yr = yearOf(p, c), nm = titleOf(p, c);
  gal = []; const toc = [['ov', w('overview')]]; let n = 0, h = '';
  /* pictures: in the story, one column of frames; the gallery, the Work grid's masonry (its columns, corners, zoom and caption pill) */
  const pics = (items, grid) => `<div class="gal${grid ? ' grid' : ''}">${items.map(([src, cap], j) => { const k = gal.push({ src, cap }) - 1;
    return `<button type="button" class="${/\.svg$/.test(src) ? 'svg' : ''}" data-g="${k}" style="--i:${j}" aria-label="${esc(w('viewOf') + (cap || nm))}"><img src="${esc(src)}" alt="${esc(cap || '')}" loading="lazy" decoding="async">${grid && cap ? `<span class="pill" aria-hidden="true">${esc(cap)}</span>` : ''}</button>`; }).join('')}</div>`;
  /* overview: name and year, the one line, the fields, the opening paragraph, the links, the facts */
  const cats = (p.cats || []).map((k) => (CATS[k] ? CATS[k][AR ? 'ar' : 'en'] : k));
  const kind = (X(p).kind || '').split('·')[0].trim() || plain(hero.k || '').split('·').pop().trim();   /* short: "Immersive media" */
  const tags = [...new Set([kind, ...cats].filter(Boolean))];
  const links = B.filter((b) => b.type === 'links').flatMap((b) => b.links || []);
  const facts = [...(hero.meta || []), ...B.filter((b) => b.type === 'tldr').flatMap((b) => b.rows || [])].filter((r) => !/^year$/i.test(r[0][0] || r[0]));
  h += `<section id="ov" class="hd"><h1>${esc(nm)}</h1>${yr ? `<span class="yr" dir="ltr">${esc(yr)}</span>` : ''}
    ${hero.h ? `<p class="one">${rich(hero.h)}</p>` : ''}
    ${hero.impact ? `<ul class="impact" aria-label="${esc(w('impact'))}">${hero.impact.map((r) => `<li><b dir="auto">${esc(t(r[0]))}</b><span>${esc(t(r[1]))}</span></li>`).join('')}</ul>` : ''}
    ${tags.length ? `<ul class="tags">${tags.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${hero.p ? `<p class="lead">${rich(hero.p)}</p>` : ''}
    ${links.length ? `<ul class="lk">${links.map(([tx, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t(tx))}<i aria-hidden="true">${AR ? '↖' : '↗'}</i></a></li>`).join('')}</ul>` : ''}
    ${facts.length ? `<dl class="facts" aria-label="${esc(w('glance'))}">${facts.map((r) => `<dt>${esc(t(r[0]))}</dt><dd>${rich(r[1])}</dd>`).join('')}</dl>` : ''}</section>`;
  /* each part of the story, in order, as plain text: a label, a heading, its paragraphs and its list */
  const paras = (v) => { if (!v) return ''; const a = Array.isArray(v) && Array.isArray(v[0]) ? v : [v]; return a.map((x) => `<p>${rich(x)}</p>`).join(''); };
  const list = (rows, cls) => `<ol class="ol${cls ? ' ' + cls : ''}">${rows.map((r) => cls === 'tm' ? `<li><i dir="auto">${esc(t(r[0]))}</i><span>${rich(r[1])}</span></li>`
    : `<li><div><b>${rich(r[0])}</b>${r[1] ? `<span>${rich(r[1])}</span>` : ''}</div></li>`).join('')}</ol>`;
  const galI = [];
  for (const b of B) {
    if (b.type === 'play') { if (!window.KPlay) continue;   /* the chapters and their demos, drawn by play/play.js */
      for (const x of KPlay.sections(AR ? 'ar' : 'en')) { const sid = 's' + (++n); toc.push([sid, x.nav]); h += `<section id="${sid}" class="pgx"><h2>${esc(x.k)}</h2><h3>${esc(x.h)}</h3>${x.body}</section>`; } continue; }
    if (['hero', 'tldr', 'links', 'toy'].includes(b.type)) continue;
    if (b.type === 'gallery') { galI.push(...(b.items || []).map((it) => [it[1], t(it[2])])); continue; }
    if (b.type === 'quote') { h += `<section><blockquote><p>${rich(b.q)}</p>${b.by ? `<cite>${esc(t(b.by))}</cite>` : ''}</blockquote></section>`; continue; }
    const sid = 's' + (++n), lab = t(b.nav || b.k); if (lab) toc.push([sid, lab]);
    let body = '';
    if (b.type === 'text') { body = paras(b.p);
      if (b.stats) body += `<ul class="stats">${b.stats.map((s) => `<li><b dir="ltr">${esc(s[0] + (s[1] || ''))}</b><span>${esc(t(s[2]))}</span></li>`).join('')}</ul>`;
      if (b.callout) body += `<blockquote><p>${rich(b.callout)}</p></blockquote>`; }
    else if (b.type === 'steps' || b.type === 'story') body = paras(b.p) + list(b.steps || []);
    else if (b.type === 'cards') body = paras(b.p) + list(b.cards || [], 'ul');
    /* v7: the calls I made and why (a heading, then each decision with its reason), and what I would do differently */
    else if (b.type === 'decisions') body = paras(b.p) + `<ol class="dec">${(b.items || []).map((r, j) => `<li><small dir="ltr">${esc(w('dec'))} ${String(j + 1).padStart(2, '0')}</small><b>${rich(r[0])}</b><span>${rich(r[1])}</span></li>`).join('')}</ol>`;
    else if (b.type === 'retro') body = `<div class="retro">${paras(b.p)}</div>`;
    else if (b.type === 'accordion') body = paras(b.p) + list(b.items || [], 'ul');
    else if (b.type === 'timeline') body = paras(b.p) + list(b.items || [], 'tm');
    else if (b.type === 'compare') body = `<div class="pair">${[b.a, b.b].map((x) => pics([[x[0], t(x[1])]])).join('')}</div>`;
    else body = paras(b.p);
    h += `<section id="${sid}">${b.k ? `<h2>${esc(t(b.k))}</h2>` : ''}${b.h ? `<h3>${rich(b.h)}</h3>` : ''}${body}</section>`; }
  if (galI.length) { toc.push(['gal', w('gallery')]); h += `<section id="gal"><h2>${esc(w('gallery'))}</h2>${pics(galI, true)}</section>`; }
  const ni = (ids.indexOf(id) + 1) % ids.length, np = PJ[ni];
  if (DOWN[id]) { const [g, a, b] = DOWN[id]; h += `<a class="down" href="basement/${AR ? '?l=ar' : ''}${g ? '#' + g : ''}">${hole}<span><b>${esc(a[L])}</b><small>${esc(b[L])}</small></span></a>`; }
  h += `<a class="back" href="${pre}index.html#work"><span aria-hidden="true">${AR ? '→' : '←'}</span> ${esc(w('back'))}</a>
    <a class="next" href="${pre}work/${np.caseId}/" data-next="${ni}"><small>${esc(w('nextP'))}</small><b>${esc(titleOf(np, cache[np.caseId]))}</b></a>`;
  art.innerHTML = h;
  if (B.some((b) => b.type === 'play')) { if (window.KPlay) KPlay.init(); else ensurePlay().then(() => { if (shownId === id) render(id); }).catch(() => {}); }
  ixNav.innerHTML = toc.map(([s, l]) => `<a href="#${s}">${esc(l)}</a>`).join('');
  /* a picture that is not there yet leaves no empty frame; a gallery left with none goes, with its line in the contents */
  $$('.gal img', art).forEach((im) => im.addEventListener('error', () => { const g = im.closest('.gal'); im.closest('button').remove();
    if (g.children.length) { jgal(); return; } const s = g.closest('section');
    if (s && s.id === 'gal') { s.remove(); const l = $('a[href="#gal"]', ixNav); if (l) l.remove(); } else g.remove(); }));
  $$('.gal.grid img', art).forEach((im) => { if (!im.complete) im.addEventListener('load', jgSoon, { once: true }); }); jgal();
  spy(); galSpy();
  /* the text below the covers rises in as it is read, the title and the next project's name line by line (motion.js) */
  KM.lines($('#ov h1', art)); KM.lines($('.next b', art)); KM.rise([...$$('section', art).filter((s) => s.id !== 'ov' && !s.parentElement.closest('section')), $('.next small', art)]);
  /* the bar and the page's own title */
  $('#nmT').textContent = nm; $('#nmY').textContent = yr;
  D.title = `${nm} - ${AR ? 'إسلام الشامي - مصمم متعدد التخصصات' : 'Eslam El-Shamy - Interdisciplinary Designer'}`;
  twin = (AR ? '' : 'ar/') + `work/${id}/`;
  /* for the sidebar (companion.js) */
  window.KCASE = { id, title: nm, year: yr, toc, facts: facts.map((r) => [t(r[0]).replace(/^\*|\*$/g, ''), plain(r[1]), r[0][0] || r[0]]), links: links.map(([tx, u]) => [t(tx), u]), next: [np.caseId, titleOf(np, cache[np.caseId]), ni], list: PJ, go: (i) => { go(i); scrollTo({ top: 0, behavior: CALM ? 'auto' : 'smooth' }); }, relay: jgSoon };
  dispatchEvent(new Event('kcase'));
};

/* the gallery runs the page's full width, under the contents list's column: the list steps aside while it is on screen */
let gio = null;
/* the gallery as justified rows, the same as the Work grid: each row runs the full width at one height, every picture keeps its shape */
const jgal = () => { $$('.gal.grid').forEach((g) => { const W = g.clientWidth; if (W < 50) return;
  const G = innerWidth < 760 ? 8 : 12, T = Math.max(210, Math.min(340, innerWidth * .21)), items = [...g.children];
  const ratio = (b) => { const im = b.querySelector('img'); return im && im.naturalWidth ? im.naturalWidth / im.naturalHeight : 1.4; };
  const put = (b, w, h) => { b.style.width = w + 'px'; b.style.height = h + 'px'; };
  if (innerWidth < 640) { items.forEach((b) => put(b, Math.floor(W), Math.round(W / ratio(b)))); return; }
  let row = [], sum = 0;
  const close = (last) => { if (!row.length) return; const gaps = G * (row.length - 1); let h = (W - gaps) / sum; const keep = last && h > T * 1.25; if (keep) h = T;
    h = Math.round(h); let used = 0; row.forEach(([b, r], n) => { const w = n === row.length - 1 && !keep ? Math.floor(W - gaps - used) : Math.floor(r * h); used += w; put(b, w, h); }); row = []; sum = 0; };
  items.forEach((b) => { const r = ratio(b); row.push([b, r]); sum += r; if (sum * T + G * (row.length - 1) >= W) close(false); }); close(true); }); };
let jgRaf = 0; const jgSoon = () => { if (!jgRaf) jgRaf = requestAnimationFrame(() => { jgRaf = 0; jgal(); }); };
addEventListener('resize', jgSoon);
const galSpy = () => { if (gio) gio.disconnect(); const g = $('#gal .gal'), ix = $('.ix'); ix.classList.remove('away'); if (!g) return;
  gio = new IntersectionObserver(([e]) => ix.classList.toggle('away', e.isIntersecting), { rootMargin: '-90px 0px -10% 0px' }); gio.observe(g); };
/* the contents list follows what is being read */
let io = null;
const spy = () => { if (io) io.disconnect(); const links = $$('a', ixNav), secs = links.map((a) => D.getElementById(a.hash.slice(1))).filter(Boolean);
  io = new IntersectionObserver((en) => { en.forEach((e) => { if (!e.isIntersecting) return; links.forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + e.target.id)); }); },
    { rootMargin: '-30% 0px -60% 0px' }); secs.forEach((s) => io.observe(s)); };

/* ---------- moving to another project ---------- */
let busy = 0;
const go = (i, push = true) => { i = Math.max(0, Math.min(PJ.length - 1, i)); if (i === cur && push) return;
  const id = PJ[i].caseId, my = ++busy; cur = i; label(); arrows(); place(true);
  const nm = $('.nm'); nm.classList.remove('swap'); void nm.offsetWidth; nm.classList.add('swap');
  $('#nmT').textContent = titleOf(PJ[i], cache[id]); $('#nmY').textContent = yearOf(PJ[i], cache[id]);
  if (push) history.pushState({ i, d: ((history.state && history.state.d) || 0) + 1, src: !!(history.state && history.state.src) }, '', `${pre}work/${id}/`);
  load(id).then(() => { if (my !== busy) return; render(id); art.classList.remove('swap'); void art.offsetWidth; art.classList.add('swap'); label(); })
    .catch(() => { location.href = `${pre}work/${id}/`; });
  [i - 1, i + 1].forEach((k) => { if (PJ[k]) load(PJ[k].caseId).catch(() => {}); });   /* the neighbours' text, ready for the next move */
};
/* leaving: back to the page this project was opened from, as it was left (its view, its filter, its place), however many projects were leafed through here.
   Opened by itself, or from another language, the close button is a plain link to the home page's projects */
try { const s = JSON.parse(sessionStorage.getItem('k-src') || 'null'), nav = performance.getEntriesByType('navigation')[0]; sessionStorage.removeItem('k-src'); if (s && Date.now() - s[1] < 9000 && landed && !landed[0] && nav && nav.type === 'navigate' && !history.state) history.replaceState({ i: i0, d: 0, src: true }, ''); } catch (e) {}
{ let late = 0; const x = $('#close'); addEventListener('pagehide', () => clearTimeout(late));
  x.addEventListener('click', (e) => { const s = history.state; if (!s || !s.src || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); try { sessionStorage.removeItem('k-back'); sessionStorage.removeItem('k-from'); } catch (er) {}
    history.go(-((s.d || 0) + 1)); late = setTimeout(() => { location.href = x.href; }, 2500); }); }
addEventListener('popstate', (e) => { const m = location.pathname.match(/work\/([^/]+)\/?$/), i = m ? ids.indexOf(m[1]) : -1; if (i >= 0) go(i, false); });
$('#cvP').addEventListener('click', () => go(cur - 1)); $('#cvN').addEventListener('click', () => go(cur + 1));
track.addEventListener('click', (e) => { const a = e.target.closest('.cv-c'); if (!a || moved) { e.preventDefault(); return; } e.preventDefault();
  const i = +a.dataset.i; if (i === cur) { if (PJ[i].img) openLb([{ src: PJ[i].img, cap: titleOf(PJ[i]) }], 0, a); } else go(i); });
art.addEventListener('click', (e) => { const nx = e.target.closest('[data-next]'); if (nx) { e.preventDefault(); go(+nx.dataset.next); scrollTo({ top: 0, behavior: CALM ? 'auto' : 'smooth' }); return; }
  const g = e.target.closest('[data-g]'); if (g) openLb(gal, +g.dataset.g, g); });
addEventListener('keydown', (e) => { if (!$('#lb').hidden || !pref.hidden || e.target.closest('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (scrollY > innerHeight * .6) return;   /* the covers listen only while they are on screen */
  if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + (AR ? -1 : 1)); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur + (AR ? 1 : -1)); } });
/* drag or swipe */
let drag = null, moved = false;
track.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; moved = false; });
addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x;
  if (!moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) moved = true;
  if (moved) place(false, dx * .9); });
const endDrag = (e) => { if (!drag) return; const dx = e.clientX - drag.x; drag = null;
  if (moved) { const step = cwPx() + gapPx(), k = Math.round(-dx / step) || (Math.abs(dx) > 60 ? -Math.sign(dx) : 0); if (k) go(cur + (AR ? -k : k)); else place(true); setTimeout(() => { moved = false; }, 0); } };
addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
addEventListener('resize', () => place(false));

/* ---------- back to top ---------- */
const tt = $('#totop'), det = $('#details');
addEventListener('scroll', () => { const on = scrollY > det.offsetTop + 200; tt.classList.toggle('on', on); tt.tabIndex = on ? 0 : -1; }, { passive: true });
tt.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: CALM ? 'auto' : 'smooth' }); $('#close').focus({ preventScroll: true }); });
$('#ixH').addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: CALM ? 'auto' : 'smooth' }); });
$('#cvGo').addEventListener('click', (e) => { e.preventDefault(); det.scrollIntoView({ behavior: CALM ? 'auto' : 'smooth' }); });

/* ---------- full-size viewer ---------- */
const lb = $('#lb'), lbI = $('#lbI'), lbC = $('#lbC');
let LB = [], li = 0, back = null;
const show = () => { const g = LB[li]; lbI.src = g.src; lbI.alt = g.cap || ''; lbC.textContent = g.cap || ''; $('#lbP').hidden = $('#lbN').hidden = LB.length < 2; };
const openLb = (list, i, from) => { LB = list; li = i; back = from; show(); lb.hidden = false; D.body.style.overflow = 'hidden'; $('#lbX').focus(); };
const closeLb = () => { lb.hidden = true; D.body.style.overflow = ''; if (back) back.focus(); };
$('#lbX').addEventListener('click', closeLb);
$('#lbP').addEventListener('click', () => { li = (li - 1 + LB.length) % LB.length; show(); });
$('#lbN').addEventListener('click', () => { li = (li + 1) % LB.length; show(); });
lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
lb.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb();
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { li = (li + ((e.key === 'ArrowRight') !== AR ? 1 : -1) + LB.length) % LB.length; show(); }
  if (e.key === 'Tab') { const f = $$('button:not([hidden])', lb), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); } } });

/* ---------- start ---------- */
/* the first layout is set without its transitions: arriving from the home page the cover must already sit still in the middle
   for the card gliding onto it, not grow and fade in underneath the glide */
track.classList.add('still'); label(); arrows(); place(false); render(cur0);
requestAnimationFrame(() => requestAnimationFrame(() => track.classList.remove('still')));
/* sharpen the covers near the middle once the page has settled, the rest as they come near */
const sharpen = (im) => { if (!im || !im.dataset.full) return; const f = new Image(); f.onload = () => { im.src = f.src; }; f.src = im.dataset.full; delete im.dataset.full; };
addEventListener('load', () => setTimeout(() => cards.forEach((a, i) => { if (Math.abs(i - cur) <= 1) sharpen(a.querySelector('img')); }), 700));
track.addEventListener('transitionend', () => cards.forEach((a, i) => { if (Math.abs(i - cur) <= 1) sharpen(a.querySelector('img')); }));
/* leaving for the home page: remember which project, so its card there can take the cover back */
D.addEventListener('click', (e) => { const a = e.target.closest('a[href]'); if (a && /index\.html/.test(a.getAttribute('href'))) { try { sessionStorage.setItem('k-from', PJ[cur].caseId); if (/#work$/.test(a.getAttribute('href'))) sessionStorage.setItem('k-back', '1'); else sessionStorage.removeItem('k-back'); } catch (er) {} } }, true);
history.replaceState(Object.assign({}, history.state, { i: cur }), '');
[cur - 1, cur + 1].forEach((k) => { if (PJ[k]) load(PJ[k].caseId).catch(() => {}); });
/* a card without a picture takes its project's own colour */
PJ.forEach((p, i) => { if (!p.img) { const c = cache[p.caseId]; if (c && c.acc) cards[i].style.setProperty('--cc', c.acc); else load(p.caseId).then((d) => d.acc && cards[i].style.setProperty('--cc', d.acc)).catch(() => {}); } });
})();

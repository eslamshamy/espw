/* Blog (back from v3, in v7's theme): articles as cards in a stack. Flip through with the arrows, a drag or the keys;
   open one and it reads in a sheet (#blog/slug). The articles live in posts-data.js. */
(() => {
if (typeof POSTS === 'undefined' || !POSTS.length || !document.getElementById('bDeck')) { const t = document.getElementById('tabBlog'); if (t) t.hidden = true; return; }
const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rtl = () => root.dir === 'rtl', T = (k) => I18N[root.lang === 'ar' ? 'ar' : 'en'][k] || '', pad = (n) => String(n).padStart(2, '0'), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const B = (x) => Array.isArray(x) ? x[rtl() ? 1 : 0] : (x == null ? '' : x);
const deck = $('#bDeck'), list = $('#bList'), rd = $('#rd'), sheet = $('#rdSheet'), scr = $('#rdScroll');
const fmt = (d) => new Intl.DateTimeFormat(rtl() ? 'ar-u-nu-latn' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d + 'T12:00:00')).toUpperCase();
const postUrl = (p) => new URL((rtl() && p.hasAr !== false ? 'ar/' : '') + 'blog/' + p.slug + '/', document.baseURI).href;
let cur = 0, open = -1, sortBy = 'latest', from = null;
const order = () => POSTS.sort((a, c) => (sortBy === 'reads' ? (c.reads || 0) - (a.reads || 0) : 0) || (a.date < c.date ? 1 : a.date > c.date ? -1 : 0));
const inBlog = () => document.body.dataset.v === 'blog';

const n = () => POSTS.length, num = (i) => pad(n() - i);
const ARROW = '<svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.75 11H12v5.25M21.25 12a9.25 9.25 0 1 1-18.5 0 9.25 9.25 0 0 1 18.5 0"/></g><circle cx="12" cy="8" r=".7" fill="currentColor"/></svg>';
let pos = 0, tgt = 0, raf = 0, drag = null, moved = 0;
const pitch = () => deck.offsetWidth * 1.22;
function render() {
  $('#bStage').setAttribute('aria-label', T('wShelf'));
  deck.innerHTML = POSTS.map((p, i) => { return `<article class="wf" data-i="${i}" data-t="${i % 5}">
      <div class="wf-pg" aria-hidden="true"><p>${B(p.tldr)}</p></div>
      <a class="wf-c" href="${postUrl(p)}" draggable="false">
        <span class="wf-top mono"><span>${rtl() ? 'إسلام الشامي' : 'Eslam El-Shamy'}</span></span>
        ${p.draft ? `<span class="wf-draft mono">${T('wDraft')}</span>` : ''}
        ${p.cover ? `<img class="wf-ph" src="${p.coverS || p.cover}" alt="" loading="lazy" decoding="async" draggable="false">` : `<b class="wf-n" aria-hidden="true" dir="ltr">${num(i)}</b>`}
        <h2>${B(p.title)}</h2>
        <span class="wf-foot mono"><span class="tag">${B(p.tag)}</span><span dir="${rtl() ? 'rtl' : 'ltr'}">${fmt(p.date)}</span></span>
      </a><span class="wf-dim" aria-hidden="true"></span></article>`; }).join('');
  list.innerHTML = `<p class="mono bl-n">${T('wAll')} · <span dir="ltr">${pad(POSTS.length)}</span></p>` + POSTS.map((p, i) => `<a href="${postUrl(p)}" class="bl-r" data-i="${i}"><b>${B(p.title)}</b><span class="mono">${B(p.tag)} · <span dir="ltr">${fmt(p.date)}</span></span></a>`).join('');
  $$('.wf', deck).forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); const i = +b.dataset.i; if (moved > 6) return; if (i !== cur) return go(i); openPost(i, b); }));
  $$('.bl-r', list).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const i = +a.dataset.i; go(i); openPost(i); }));
  pos = tgt = cur = clamp(cur, 0, n() - 1); lay(); ui(); if (open >= 0) fill(open); }
/* the shelf: the front folder faces you with its pages peeking out of the notch; the others stand turned away to either side */
function lay() { const s = rtl() ? -1 : 1, fw = deck.offsetWidth;
  $$('.wf', deck).forEach((b) => { const k = +b.dataset.i - pos, a = Math.abs(k), m = Math.min(a, 1), x = Math.sign(k) * (a <= 1 ? a * 1.22 : 1.22 + (a - 1) * 1.02) * fw * s;
    b.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${(-70 * m).toFixed(1)}px) rotateY(${(s * 24 * m).toFixed(2)}deg) scale(${(1 - .05 * m).toFixed(3)})`;
    b.style.zIndex = 100 - Math.round(a * 10); b.style.setProperty('--o', (1 - m).toFixed(3)); b.style.setProperty('--d', (m * .42).toFixed(3));
    const far = a > 3.4; b.style.visibility = far ? 'hidden' : ''; b.style.pointerEvents = far ? 'none' : ''; }); }
function ui() { $$('.wf', deck).forEach((b) => { const on = +b.dataset.i === cur; b.classList.toggle('front', on); $('.wf-c', b).tabIndex = on ? 0 : -1; });
  if (deck.contains(document.activeElement)) $('.wf.front .wf-c', deck).focus({ preventScroll: true });   /* keyboard focus travels with the shelf */
  $('#bCnt').textContent = pad(cur + 1) + ' / ' + pad(n()); $('#bPrev').disabled = cur === 0; $('#bNext').disabled = cur === n() - 1;
  $('#bPrev').style.transform = $('#bNext').style.transform = rtl() ? 'scaleX(-1)' : '';
}
const step = () => { raf = 0; if (!drag) { const d = tgt - pos; if (Math.abs(d) < .0008) { pos = tgt; lay(); return; } pos += d * (matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : .14); } lay(); raf = requestAnimationFrame(step); };
const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
const go = (i) => { const c = clamp(i, 0, n() - 1); if (c !== cur) { cur = c; ui(); } tgt = cur; kick(); };
$('#bPrev').addEventListener('click', () => go(cur - 1)); $('#bNext').addEventListener('click', () => go(cur + 1));
$$('#bSort button').forEach((bt) => bt.addEventListener('click', () => { if (open >= 0 || sortBy === bt.dataset.s) return; sortBy = bt.dataset.s;
  $$('#bSort button').forEach((x) => x.setAttribute('aria-pressed', String(x === bt))); order(); cur = 0; render(); }));
/* drag the shelf: it follows the pointer and settles on the nearest folder, a flick carries it one further */
const stage = $('#bStage');
stage.addEventListener('pointerdown', (e) => { if (e.button > 0 || (e.target.closest && e.target.closest('.wi'))) return; drag = { x: e.clientX, p: pos, lx: e.clientX, lt: performance.now(), v: 0 }; moved = 0; stage.classList.add('drag'); });
addEventListener('pointermove', (e) => { if (!drag) return; const sg = rtl() ? -1 : 1, dx = (e.clientX - drag.x) * sg; moved = Math.max(moved, Math.abs(dx)); const t = performance.now();
  if (t > drag.lt) { drag.v = (e.clientX - drag.lx) / (t - drag.lt) * sg; drag.lx = e.clientX; drag.lt = t; }
  pos = clamp(drag.p - dx / pitch(), -.35, n() - .65); lay(); });
addEventListener('pointerup', () => { if (!drag) return; const v = drag.v; drag = null; stage.classList.remove('drag'); go(Math.round(pos - clamp(v * 140 / pitch(), -.6, .6)));
  setTimeout(() => { moved = 0; }, 0); });
let wl = 0; stage.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return; e.preventDefault(); const now = performance.now(); if (now - wl < 420) return; wl = now; go(cur + (e.deltaX > 0 ? 1 : -1) * (rtl() ? -1 : 1)); }, { passive: false });
addEventListener('resize', () => { if (inBlog()) lay(); });
addEventListener('keydown', (e) => {
  if (open >= 0) { if (e.key === 'Escape') { e.stopPropagation(); closePost(); } return; }
  if (!inBlog() || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || (e.target.closest && e.target.closest('input, textarea, select, button, [contenteditable=true]')) || (e.target.closest && e.target.closest('a') && !e.target.closest('.wf-c'))) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(cur + (e.key === 'ArrowRight' ? 1 : -1) * (rtl() ? -1 : 1)); }
  if (e.key === 'Enter' && !(e.target.closest && e.target.closest('.wf-c'))) openPost(cur); }, true);   /* on the folder's own link, Enter is the click */

/* the reader */
const refs = (p) => { const r = (rtl() && p.refsAr) || p.refs; return r && r.length ? `<section class="rd-refs"><h3 class="mono">${T('wRefs')}</h3><ol>${r.map((x) => `<li>${x}</li>`).join('')}</ol></section>` : ''; };
function fill(i) { const p = POSTS[i];
  let hk = 0; const body = (rtl() && p.bodyAr ? p.bodyAr : p.body).map((b) => b[0] === 'ul' || b[0] === 'ol' ? `<${b[0]}>${b[1].map((li) => `<li>${li}</li>`).join('')}</${b[0]}>` : b[0] === 'h' ? `<h2 id="rdh${hk++}">${B(b[1])}</h2>` : b[0] === 'q' ? `<blockquote>${B(b[1])}</blockquote>`
    : b[0] === 'img' ? `<figure><img src="${b[1]}" alt="${String(B(b[2])).replace(/"/g, '&quot;')}" loading="lazy"></figure>` : `<p>${B(b[1])}</p>`).join('');
  const pv = i > 0 ? POSTS[i - 1] : null, nx = i < POSTS.length - 1 ? POSTS[i + 1] : null;
  sheet.innerHTML = `<header class="rd-h mono"><span>${T('wBy')}</span><button type="button" class="rd-share mono" id="rdShare">${T('wCopyLink')}</button></header>
    <p class="mono rd-d"><span>${B(p.tag)}</span> · <span dir="ltr">${fmt(p.date)}</span>${p.mins ? ` · <span dir="ltr">${p.mins}</span> ${T('wMin')}` : ''}${p.draft ? ` · <b>${T('wDraft')}</b>` : ''}</p>
    <h1 id="rdT">${B(p.title)}</h1>
    <div class="rd-tl"><p class="mono">${T('wTldr')}</p><p>${B(p.tldr)}</p></div>
    <div class="rd-body">${body}</div>${refs(p)}
    <div class="rd-sig"><span class="mono">${T('wSign')}</span><span class="sig-w" data-sig="${T('wSignName')}">${T('wSignName')}</span></div>
    <nav class="rd-nav">${pv ? `<a href="${postUrl(pv)}" data-i="${i - 1}"><span class="mono">${rtl() ? 'السابق' : 'Previous'}</span>${B(pv.title)}</a>` : '<span></span>'}${nx ? `<a href="${postUrl(nx)}" data-i="${i + 1}"><span class="mono">${rtl() ? 'التالي' : 'Next'}</span>${B(nx.title)}</a>` : ''}</nav>`;
  if (window.sigInit) sigInit(sheet);
  tocBuild();
  $$('.rd-nav a', sheet).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const j = +a.dataset.i; go(j); swap(j); }));
  $('#rdShare').addEventListener('click', (e) => { const b = e.currentTarget, u = postUrl(p), done = () => { b.textContent = T('wCopied'); setTimeout(() => { b.textContent = T('wCopyLink'); }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(done, () => {}); else done(); }); }
/* the table of contents: a bar docked at the bottom of the reader. Its ring fills as you read; open it for the headings, the one you are in is marked */
const E = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/* under the contents: the projects the article links to, and the other articles */
const extras = (p) => { if (!p) return ''; const lk = (window.POSTLINKS || []).find((x) => x.slug === p.slug), ids = lk ? lk.ids : [], ar = rtl(), pre = ar ? 'ar/' : '', X = (q) => (ar && q.ar) || q.en;
  const pr = ids.map((id) => ALL_PROJECTS.find((q) => q.caseId === id)).filter(Boolean).slice(0, 3), more = POSTS.filter((q) => q !== p && !q.draft).slice(0, 3);
  return (pr.length ? `<h4>${ar ? 'مشاريع في هذا المقال' : 'Projects in this article'}</h4>${pr.map((q) => `<a class="cp-r" href="${pre}work/${q.caseId}/">${q.img ? `<img src="${q.img.replace(/\.webp$/, '-800.webp')}" alt="" loading="lazy" decoding="async">` : `<i class="cp-n" aria-hidden="true">${E(X(q).title[0])}</i>`}<span>${E(X(q).title)}</span></a>`).join('')}` : '')
    + (more.length ? `<h4>${ar ? 'مقالات أخرى' : 'More articles'}</h4>${more.map((q) => `<a class="rd-m" href="${postUrl(q)}" data-slug="${q.slug}">${B(q.title)}</a>`).join('')}` : ''); };
function tocBuild() { const old = $('#rdToc'); if (old) old.remove(); const hs = $$('.rd-body h2', sheet), P = POSTS[open < 0 ? cur : open], ex = extras(P); if (!hs.length && !ex) return;
  const nav = document.createElement('nav'); nav.className = 'rd-toc'; nav.id = 'rdToc'; nav.setAttribute('aria-label', T('wToc'));
  nav.innerHTML = `<button type="button" class="rd-th mono" aria-expanded="false" aria-controls="rdTl"><svg class="rd-ring" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><circle class="rd-rp" cx="8" cy="8" r="6.5" pathLength="100"/></svg><span>${rtl() ? 'المحتويات' : 'Contents'}</span><span class="rd-min"></span><svg class="rd-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 10l4-4 4 4"/></svg></button>
    <div id="rdTl" class="rd-tlb"><ol class="rd-tl2">${hs.map((h, k) => `<li><a href="#rdh${k}" data-k="${k}">${E(h.textContent)}</a></li>`).join('')}</ol>${ex}</div>`;
  rd.appendChild(nav);
  const bt = $('.rd-th', nav), setOpen = (o) => { nav.classList.toggle('open', o); bt.setAttribute('aria-expanded', String(o)); };
  bt.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  $$('.rd-m', nav).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const j = POSTS.findIndex((p) => p.slug === a.dataset.slug); go(j); swap(j); }));
  $$('.rd-tl2 a', nav).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const h = $('#rdh' + a.dataset.k, sheet); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); setOpen(false); }));
  prog(); }
const prog = () => { const m = scr.scrollHeight - scr.clientHeight, f = m > 0 ? clamp(scr.scrollTop / m, 0, 1) : 0; $('#rdProg').style.transform = `scaleX(${f})`;
  const t = $('#rdToc'); if (!t) return; { const p = POSTS[open], n = p && p.mins ? Math.ceil(p.mins * (1 - f)) : 0; $('.rd-min', t).textContent = !p || !p.mins ? '' : f > .97 || !n ? '✓' : rtl() ? `بقي ${n} د` : `${n} min left`; } $('.rd-rp', t).style.strokeDasharray = `${(f * 100).toFixed(1)} 100`;
  const top = scr.getBoundingClientRect().top + 130; let a = -1; $$('.rd-body h2', sheet).forEach((h, k) => { if (h.getBoundingClientRect().top <= top) a = k; });
  $$('.rd-tl2 a', t).forEach((x, k) => x.classList.toggle('on', k === a)); };
scr.addEventListener('scroll', prog, { passive: true });
function openPost(i) { open = i; from = document.activeElement; const bk = $(`.wf[data-i="${i}"]`, deck); if (bk) { bk.classList.add('lift'); setTimeout(() => bk.classList.remove('lift'), 900); } fill(i); rd.hidden = false; root.classList.add('abm-open'); scr.scrollTop = 0; prog();
  try { history.replaceState(null, '', '#blog/' + POSTS[i].slug); } catch (e) {}
  requestAnimationFrame(() => rd.classList.add('on')); $('#rdX').focus({ preventScroll: true }); }
function swap(j) { const done = () => { open = j; fill(j); scr.scrollTop = 0; prog(); try { history.replaceState(null, '', '#blog/' + POSTS[j].slug); } catch (e) {} };
  if (!sheet.animate) return done();
  sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180 }).finished.then(() => { done(); sheet.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); }); }
function closePost() { if (open < 0) return; rd.classList.remove('on'); open = -1; try { history.replaceState(null, '', '#blog'); } catch (e) {}
  setTimeout(() => { rd.hidden = true; root.classList.remove('abm-open'); if (from && from.focus) from.focus({ preventScroll: true }); }, 380); }
$('#rdX').addEventListener('click', closePost); $('.rd-bg').addEventListener('click', closePost);
document.addEventListener('langchange', render); render();
/* arriving on #blog/slug */
const m0 = location.hash.match(/^#blog\/(.+)$/); if (m0) { const i0 = POSTS.findIndex((p) => p.slug === decodeURIComponent(m0[1])); if (i0 >= 0) { go(i0); openPost(i0); } }
addEventListener('hashchange', () => { if (open >= 0 && !/^#blog\//.test(location.hash)) closePost(); });

})();

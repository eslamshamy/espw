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

function render() {
  deck.innerHTML = POSTS.map((p, i) => `<article class="bk" data-i="${i}">
      <div class="bk-page" aria-hidden="true"><p>${B(p.tldr)}</p></div>
      <a class="bk-cover" href="${postUrl(p)}" draggable="false">
        <span class="mono bk-top"><span>${T('wBy')}</span></span>
        ${p.draft ? `<span class="mono bk-draft">${T('wDraft')}</span>` : ''}
        ${p.cover ? `<img class="bk-ph" src="${p.cover}" alt="" loading="lazy" decoding="async" draggable="false">` : '<span class="bk-ph" aria-hidden="true"></span>'}
        <h2>${B(p.title)}</h2>
        <p class="bk-sub">${B(p.tldr)}</p>
        <span class="bk-foot mono"><span class="tag">${B(p.tag)}</span><span dir="${rtl() ? 'rtl' : 'ltr'}">${fmt(p.date)}</span></span>
      </a></article>`).join('');
  list.innerHTML = `<p class="mono bl-n">${T('wAll')} · <span dir="ltr">${pad(POSTS.length)}</span></p>` + POSTS.map((p, i) => `<a href="${postUrl(p)}" class="bl-r" data-i="${i}"><b>${B(p.title)}</b><span class="mono">${B(p.tag)} · <span dir="ltr">${fmt(p.date)}</span></span></a>`).join('');
  $$('.bk', deck).forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); const i = +b.dataset.i; if (moved > 6) return; if (i !== cur) return go(i); openPost(i, b); }));
  $$('.bl-r', list).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const i = +a.dataset.i; go(i); openPost(i); }));
  lay(); if (open >= 0) fill(open);
}
/* the stack: the front card, the next ones fanned behind it, the read ones off to the side */
function lay() { const n = POSTS.length, s = rtl() ? -1 : 1;
  $$('.bk', deck).forEach((b) => { const k = +b.dataset.i - cur;
    b.style.zIndex = 50 - Math.abs(k); b.classList.toggle('front', k === 0);
    b.style.transform = k < 0 ? `translate3d(${s * -120}%, 4%, 0) rotate(${s * -10}deg)` : `translate3d(${s * k * 30}px, ${-k * 18}px, 0) scale(${1 - k * .05})`;
    b.style.opacity = k < 0 || k > 3 ? 0 : 1 - k * .16; b.style.pointerEvents = k < 0 || k > 3 ? 'none' : ''; b.toggleAttribute('inert', k !== 0); });
  $('#bCnt').textContent = pad(cur + 1) + ' / ' + pad(n); $('#bPrev').disabled = cur === 0; $('#bNext').disabled = cur === n - 1;
  $('#bPrev').style.transform = $('#bNext').style.transform = rtl() ? 'scaleX(-1)' : ''; }
const go = (i) => { cur = clamp(i, 0, POSTS.length - 1); lay(); };
$('#bPrev').addEventListener('click', () => go(cur - 1)); $('#bNext').addEventListener('click', () => go(cur + 1));
$$('#bSort button').forEach((bt) => bt.addEventListener('click', () => { if (open >= 0 || sortBy === bt.dataset.s) return; sortBy = bt.dataset.s;
  $$('#bSort button').forEach((x) => x.setAttribute('aria-pressed', String(x === bt))); order(); cur = 0; render(); }));
let down = false, sx = 0, moved = 0;
deck.addEventListener('pointerdown', (e) => { down = true; sx = e.clientX; moved = 0; });
addEventListener('pointermove', (e) => { if (down) moved = Math.abs(e.clientX - sx); });
addEventListener('pointerup', (e) => { if (!down) return; down = false; const d = (e.clientX - sx) * (rtl() ? -1 : 1); if (Math.abs(d) > 60) go(cur + (d < 0 ? 1 : -1)); setTimeout(() => { moved = 0; }, 0); });
let wl = 0; deck.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return; e.preventDefault(); const now = performance.now(); if (now - wl < 420) return; wl = now; go(cur + (e.deltaX > 0 ? 1 : -1)); }, { passive: false });
addEventListener('keydown', (e) => {
  if (open >= 0) { if (e.key === 'Escape') { e.stopPropagation(); closePost(); } return; }
  if (!inBlog() || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || (e.target.closest && e.target.closest('input, textarea, select, button, a, [contenteditable=true]'))) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(cur + (e.key === 'ArrowRight' ? 1 : -1) * (rtl() ? -1 : 1)); }
  if (e.key === 'Enter') openPost(cur); }, true);

/* the reader */
const refs = (p) => { const r = (rtl() && p.refsAr) || p.refs; return r && r.length ? `<section class="rd-refs"><h3 class="mono">${T('wRefs')}</h3><ol>${r.map((x) => `<li>${x}</li>`).join('')}</ol></section>` : ''; };
function fill(i) { const p = POSTS[i];
  const body = (rtl() && p.bodyAr ? p.bodyAr : p.body).map((b) => b[0] === 'ul' || b[0] === 'ol' ? `<${b[0]}>${b[1].map((li) => `<li>${li}</li>`).join('')}</${b[0]}>` : b[0] === 'h' ? `<h2>${B(b[1])}</h2>` : b[0] === 'q' ? `<blockquote>${B(b[1])}</blockquote>`
    : b[0] === 'img' ? `<figure><img src="${b[1]}" alt="${String(B(b[2])).replace(/"/g, '&quot;')}" loading="lazy"></figure>` : `<p>${B(b[1])}</p>`).join('');
  const pv = i > 0 ? POSTS[i - 1] : null, nx = i < POSTS.length - 1 ? POSTS[i + 1] : null;
  sheet.innerHTML = `<header class="rd-h mono"><span>${T('wBy')}</span><button type="button" class="rd-share mono" id="rdShare">${T('wCopyLink')}</button></header>
    <p class="mono rd-d"><span>${B(p.tag)}</span> · <span dir="ltr">${fmt(p.date)}</span>${p.mins ? ` · <span dir="ltr">${p.mins}</span> ${T('wMin')}` : ''}${p.draft ? ` · <b>${T('wDraft')}</b>` : ''}</p>
    <h1 id="rdT">${B(p.title)}</h1>
    <div class="rd-tl"><p class="mono">${T('wTldr')}</p><p>${B(p.tldr)}</p></div>
    <div class="rd-body">${body}</div>${refs(p)}
    <div class="rd-sig"><span class="mono">${T('wSign')}</span><b>${T('wSignName')}</b></div>
    <nav class="rd-nav">${pv ? `<a href="${postUrl(pv)}" data-i="${i - 1}"><span class="mono">${rtl() ? 'السابق' : 'Previous'}</span>${B(pv.title)}</a>` : '<span></span>'}${nx ? `<a href="${postUrl(nx)}" data-i="${i + 1}"><span class="mono">${rtl() ? 'التالي' : 'Next'}</span>${B(nx.title)}</a>` : ''}</nav>`;
  $$('.rd-nav a', sheet).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const j = +a.dataset.i; go(j); swap(j); }));
  $('#rdShare').addEventListener('click', (e) => { const b = e.currentTarget, u = postUrl(p), done = () => { b.textContent = T('wCopied'); setTimeout(() => { b.textContent = T('wCopyLink'); }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(done, () => {}); else done(); }); }
const prog = () => { const m = scr.scrollHeight - scr.clientHeight; $('#rdProg').style.transform = `scaleX(${m > 0 ? clamp(scr.scrollTop / m, 0, 1) : 0})`; };
scr.addEventListener('scroll', prog, { passive: true });
function openPost(i) { open = i; from = document.activeElement; const bk = $(`.bk[data-i="${i}"]`, deck); if (bk) { bk.classList.add('lift'); setTimeout(() => bk.classList.remove('lift'), 900); } fill(i); rd.hidden = false; root.classList.add('abm-open'); scr.scrollTop = 0; prog();
  try { history.replaceState(null, '', '#blog/' + POSTS[i].slug); } catch (e) {}
  requestAnimationFrame(() => rd.classList.add('on')); $('#rdX').focus({ preventScroll: true }); }
function swap(j) { const done = () => { open = j; fill(j); scr.scrollTop = 0; prog(); try { history.replaceState(null, '', '#blog/' + POSTS[j].slug); } catch (e) {} };
  if (!sheet.animate) return done();
  sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180 }).finished.then(() => { done(); sheet.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.19,1,.22,1)' }); }); }
function closePost() { if (open < 0) return; rd.classList.remove('on'); open = -1; try { history.replaceState(null, '', '#blog'); } catch (e) {}
  setTimeout(() => { rd.hidden = true; root.classList.remove('abm-open'); if (from && from.focus) from.focus({ preventScroll: true }); }, 380); }
$('#rdX').addEventListener('click', closePost); $('.rd-bg').addEventListener('click', closePost);
document.addEventListener('langchange', render); render();
/* arriving on #blog/slug */
const m0 = location.hash.match(/^#blog\/(.+)$/); if (m0) { const i0 = POSTS.findIndex((p) => p.slug === decodeURIComponent(m0[1])); if (i0 >= 0) { go(i0); openPost(i0); } }
addEventListener('hashchange', () => { if (open >= 0 && !/^#blog\//.test(location.hash)) closePost(); });

})();

/* Blog (v2 homepage): every note is a booklet in a stack. Flip through with the wheel, arrows or a drag;
   open the front one and it unfolds into a reading sheet (#blog/slug). Articles live in posts-data.js. */
/* no published articles yet: the blog stays out of the page and the menus, and comes back by itself with the first real post */
if (!POSTS.some(p => !p.draft)) { const sec = document.getElementById('blog'); if (sec) { sec.hidden = true; sec.style.display = 'none'; if (typeof SECS !== 'undefined' && SECS.includes(sec)) SECS.splice(SECS.indexOf(sec), 1); }
  document.querySelectorAll('a[href="#blog"], a[data-v="blog"]').forEach(a => { a.hidden = true; a.style.display = 'none'; }); }
(() => {
const toBlog = smooth => { const s = document.getElementById('blog'); scrollTo({ top: Math.max(0, s.offsetTop + (parseFloat(getComputedStyle(s).paddingTop) || 0) - 84), behavior: smooth ? 'smooth' : 'instant' }); };
const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rtl = () => root.dir === 'rtl', T = k => I18N[root.lang === 'ar' ? 'ar' : 'en'][k], pad = (n, l = 2) => String(n).padStart(l, '0'), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const onLang = f => document.addEventListener('langchange', f), inView = () => { const r = $('#blog').getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; };
const B = x => Array.isArray(x) ? x[rtl() ? 1 : 0] : (x == null ? '' : x);
const deck = $('#deck'), list = $('#wList'), rd = $('#rd'), sheet = $('#rdSheet'), scr = $('#rdScroll');
let cur = 0, open = -1;
const fmt = d => { const t = new Date(d + 'T12:00:00'); return new Intl.DateTimeFormat(rtl() ? 'ar-u-nu-latn' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(t).toUpperCase(); };

/* two orders: newest first, or most read (the "reads" number of each article; ties go to the newer one) */
let sortBy = 'latest';
const byOrder = () => POSTS.sort((a, c) => (sortBy === 'reads' ? (c.reads || 0) - (a.reads || 0) : 0) || (a.date < c.date ? 1 : a.date > c.date ? -1 : 0));
$$('#wSort button').forEach(bt => bt.addEventListener('click', () => { if (open >= 0 || sortBy === bt.dataset.s) return; sortBy = bt.dataset.s;
  $$('#wSort button').forEach(x => x.classList.toggle('on', x === bt)); byOrder(); cur = 0; render(); }));
function render() {
  deck.innerHTML = POSTS.map((p, i) => `<article class="bk" data-i="${i}">
      <div class="bk-page" aria-hidden="true"><p>${B(p.tldr)}</p></div>
      <a class="bk-cover" href="?p=${p.slug}" draggable="false" data-cursor="curOpen">
        <span class="mono bk-top"><span>${T('wBy')}</span></span>
        ${p.draft ? `<span class="mono bk-draft">${T('wDraft')}</span>` : ''}
        ${p.cover ? `<img class="bk-ph" src="${p.cover}" alt="" loading="lazy" decoding="async">` : '<span class="bk-ph" aria-hidden="true"></span>'}
        <h2>${B(p.title)}</h2>
        <p class="bk-sub">${B(p.tldr)}</p>
        <span class="bk-foot mono"><span class="tag">${B(p.tag)}</span><span dir="${rtl() ? 'rtl' : 'ltr'}">${fmt(p.date)}</span></span>
      </a></article>`).join('');
  list.innerHTML = `<p class="mono dim">${T('wAll')} · <span dir="ltr">${pad(POSTS.length)}</span></p>` + POSTS.map((p, i) => `<a href="?p=${p.slug}" class="wl" data-i="${i}">
      <b>${B(p.title)}<small>${B(p.tldr)}</small></b><span class="mono tag">${B(p.tag)}</span><span class="mono" dir="${rtl() ? 'rtl' : 'ltr'}">${fmt(p.date)}</span><i>${rtl() ? '←' : '→'}</i></a>`).join('');
  $$('.bk', deck).forEach(b => b.addEventListener('click', e => { const i = +b.dataset.i; e.preventDefault(); if (moved > 6) return; if (i !== cur) return go(i); openPost(i, b); }));
  $$('.wl', list).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const i = +a.dataset.i; go(i); toBlog(true); setTimeout(() => openPost(i, $(`.bk[data-i="${i}"]`, deck)), 650); }));
  lay(); if (open >= 0) fill(open);
}

/* the stack: the front booklet, the next ones fanned behind it, the read ones gone off to the side */
function lay() { const n = POSTS.length, s = rtl() ? -1 : 1;
  $$('.bk', deck).forEach(b => { const k = +b.dataset.i - cur;
    b.style.zIndex = 50 - Math.abs(k); b.classList.toggle('front', k === 0);
    b.style.transform = k < 0 ? `translate3d(${s * -130}%, 8%, 0) rotate(${s * -14}deg)` : `translate3d(${s * k * 34}px, ${-k * 22}px, 0) rotate(${s * k * 3.2}deg) scale(${1 - k * .055})`;
    b.style.opacity = k < 0 ? 0 : k > 3 ? 0 : 1 - k * .14; b.style.pointerEvents = k < 0 || k > 3 ? 'none' : ''; });
  $('#dPrev').textContent = rtl() ? '→' : '←'; $('#dNext').textContent = rtl() ? '←' : '→';   /* the first button is on the right in Arabic */
  $('#dCnt').textContent = pad(cur + 1) + ' / ' + pad(n); $('#dPrev').disabled = cur === 0; $('#dNext').disabled = cur === n - 1; }
const go = i => { const n = clamp(i, 0, POSTS.length - 1); cur = n; lay(); };
$('#dPrev').addEventListener('click', () => go(cur - 1)); $('#dNext').addEventListener('click', () => go(cur + 1));
let wl = 0; deck.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; const d = e.deltaX; if (Math.abs(d) < 12) return; e.preventDefault();
  const now = performance.now(); if (now - wl < 420) return; wl = now; go(cur + (d > 0 ? 1 : -1)); }, { passive: false });
let down = false, sx = 0, moved = 0;
deck.addEventListener('pointerdown', e => { down = true; sx = e.clientX; moved = 0; });
addEventListener('pointermove', e => { if (down) moved = Math.abs(e.clientX - sx); });
addEventListener('pointerup', e => { if (!down) return; down = false; const d = (e.clientX - sx) * (rtl() ? -1 : 1); if (Math.abs(d) > 60) go(cur + (d < 0 ? 1 : -1)); setTimeout(() => moved = 0, 0); });
addEventListener('keydown', e => { if (open >= 0) { if (e.key === 'Escape') closePost(); return; } if (!inView()) return;
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !(e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) && !(e.target.closest && e.target.closest('input, textarea, select, [contenteditable=true]'))) {
    const d = (e.key === 'ArrowRight' ? 1 : -1) * (rtl() ? -1 : 1), n = cur + d; e.preventDefault();
    if (n < 0 || n > POSTS.length - 1) { if (window.SECNAV) SECNAV.go(d); } else go(n); }   /* past the first or last booklet the arrow carries on to the neighbouring section */
  if (e.key === 'Enter' && document.activeElement === document.body) openPost(cur, $(`.bk[data-i="${cur}"]`, deck)); });

/* the reader */
const refs = p => { const r = (rtl() && p.refsAr) || p.refs; return r && r.length ? `<section class="rd-refs"><h2 id="sr">${T('wRefs')}</h2><ol>${r.map(x => `<li>${x}</li>`).join('')}</ol></section>` : ''; };
function fill(i) { const p = POSTS[i]; let h = 0;
  sheet.innerHTML = `<header class="rd-h mono"><span>${T('wBy')}</span><span class="rd-hr"><button type="button" class="rd-share mono" id="rdShare">${T('wShare')}</button></span></header>
    <p class="mono rd-d"><span dir="${rtl() ? 'rtl' : 'ltr'}">${fmt(p.date)}</span>${p.mins ? ` · <span dir="ltr">${p.mins}</span> ${T('wMin')}` : ''}${p.draft ? ` · <b>${T('wDraft')}</b>` : ''}</p>
    <h1>${B(p.title)}</h1>
    <div class="rd-tl"><p class="mono">${T('wTldr')}</p><p>${B(p.tldr)}</p></div>
    <div class="rd-body">${(rtl() && p.bodyAr ? p.bodyAr : p.body).map(b => b[0] === 'ul' || b[0] === 'ol' ? `<${b[0]}>${b[1].map(li => `<li>${li}</li>`).join('')}</${b[0]}>` : b[0] === 'h' ? `<h2 id="s${++h}">${B(b[1])}</h2>` : b[0] === 'q' ? `<blockquote>${B(b[1])}</blockquote>`
      : b[0] === 'img' ? `<figure><img src="${b[1]}" alt="${String(B(b[2])).replace(/"/g, '&quot;')}" loading="lazy"><figcaption class="mono">${B(b[2])}</figcaption></figure>` : `<p>${B(b[1])}</p>`).join('')}</div>
    ${refs(p)}
    <div class="rd-sig"><span class="mono">${T('wSign')}</span><span class="sig-w" data-sig="${T('wSignName')}">${T('wSignName')}</span></div>
    <nav class="rd-nav mono">${i > 0 ? `<a href="?p=${POSTS[i - 1].slug}" data-i="${i - 1}">${rtl() ? '→' : '←'} ${B(POSTS[i - 1].title)}</a>` : '<span></span>'}${i < POSTS.length - 1 ? `<a href="?p=${POSTS[i + 1].slug}" data-i="${i + 1}">${B(POSTS[i + 1].title)} ${rtl() ? '←' : '→'}</a>` : ''}</nav>`;
  if (window.sigInit) sigInit(sheet);
  $('#rdTocL').innerHTML = $$('h2', sheet).map((x, k) => `<li><a href="#${x.id}"><span dir="ltr">${pad(k + 1)}</span> ${x.textContent}</a></li>`).join('');
  $$('#rdTocL a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $(a.getAttribute('href'), sheet); scr.scrollTo({ top: t.offsetTop - 90, behavior: 'smooth' }); $('#rdToc').classList.remove('open'); }));
  $$('.rd-nav a', sheet).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const j = +a.dataset.i; go(j); swap(j); }));
 }

/* the front booklet grows into the sheet, from exactly where it sits */
const postUrl = i => new URL((rtl() && POSTS[i].hasAr !== false ? 'ar/' : '') + 'blog/' + POSTS[i].slug + '/', document.baseURI).href;   /* a real page, so previews and search engines can read it */
/* while the reader is open the address bar shows the post's real page, blog/<name>/ (what you copy is a working link); closing puts the home address back.
   Relative addresses on this page (images, links) must not follow the address bar, so the first time the reader opens the page's own folder is pinned as its base. */
let homePath = null;
const setAddr = i => { try { if (homePath === null) { homePath = location.pathname + location.search;
      if (!document.querySelector('base')) { const bs = document.createElement('base'); bs.href = new URL('.', location.href).href; document.head.prepend(bs); } }
    history.replaceState(null, '', new URL(postUrl(i)).pathname); } catch (e) {} };
const unsetAddr = () => { try { history.replaceState(null, '', (homePath === null ? location.pathname + location.search : homePath) + '#blog'); homePath = null; } catch (e) {} };
document.addEventListener('click', e => { const s = e.target.closest('#rdShare'); if (!s || open < 0 || !window.openShare) return;
  openShare(s, { url: postUrl(open), title: String(B(POSTS[open].title)).replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"'), copy: T('wCopyLink'), copied: T('wCopied'), email: T('wEmail') }); });
function openPost(i, from, push = true) { open = i; fill(i); setAddr(i); rd.hidden = false; document.body.classList.add('reading'); scr.scrollTop = 0; prog();
  const r = from && from.getBoundingClientRect(), t = sheet.getBoundingClientRect();
  rd.classList.remove('in'); void rd.offsetWidth; rd.classList.add('in');
  if (r && r.width && sheet.animate) { const sx = r.width / t.width, sy = r.height / Math.min(t.height, innerHeight), dx = r.left - t.left, dy = r.top - t.top;
    sheet.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, borderRadius: '14px', opacity: .6 }, { transform: 'none', borderRadius: '4px', opacity: 1 }], { duration: 750, easing: 'cubic-bezier(.19,1,.22,1)' });
    from.classList.add('lift'); setTimeout(() => from.classList.remove('lift'), 800); }
  $('#rdX').focus({ preventScroll: true }); }
function swap(j) { sheet.animate && sheet.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-30px)' }], { duration: 260, easing: 'ease-in' }).finished.then(() => { open = j; fill(j); setAddr(j); scr.scrollTop = 0;
  sheet.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.19,1,.22,1)' }); }); }
function closePost(push = true) { if (open < 0) return; const b = $(`.bk[data-i="${open}"]`, deck), r = b && b.getBoundingClientRect(), t = sheet.getBoundingClientRect();
  unsetAddr();
  const done = () => { rd.hidden = true; rd.classList.remove('in', 'out'); document.body.classList.remove('reading'); open = -1; render(); };
  rd.classList.add('out');
  if (r && sheet.animate) sheet.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${r.left - t.left}px, ${r.top - t.top}px) scale(${r.width / t.width}, ${r.height / Math.min(t.height, innerHeight)})`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.7,0,.3,1)' }).finished.then(done);
  else done(); }
$('#rdX').addEventListener('click', () => closePost()); $('.rd-bg').addEventListener('click', () => closePost());
$('#rdTocB').addEventListener('click', () => $('#rdToc').classList.toggle('open'));
const prog = () => { const m = scr.scrollHeight - scr.clientHeight; $('#rdProg').style.transform = `scaleX(${m > 0 ? clamp(scr.scrollTop / m) : 0})`; };
scr.addEventListener('scroll', prog, { passive: true });

onLang(render); render();
/* arriving on #blog/slug: wait for the loader, bring the blog into view and open the post */
{ const m0 = location.hash.match(/^#blog\/(.+)$/), i0 = m0 ? POSTS.findIndex(p => p.slug === decodeURIComponent(m0[1])) : -1;
  if (m0 && i0 < 0) { location.replace('/404.html'); return; }
  if (i0 >= 0) { const wait = () => { if (!document.body.classList.contains('ready')) return setTimeout(wait, 120);
      toBlog(false); go(i0); setTimeout(() => openPost(i0, $(`.bk[data-i="${i0}"]`, deck)), 450); }; wait(); } }
})();

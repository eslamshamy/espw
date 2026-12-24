/* Shortlist: a visitor stars projects (on the Work cards and list, and on a project page) and the sidebar keeps them as a list that can be copied,
   emailed or shared, with the CV link added. Nothing leaves the browser: the list lives in localStorage ('k-list') and is shared between the home page and
   the project pages. window.KList is the small API; the home page decorates its cards, the sidebar block and the badge on the sidebar button. */
(() => {
'use strict';
const D = document, root = D.documentElement, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const AR = !!$('meta[name=page-lang]') || root.lang === 'ar', KEY = 'k-list', pre = AR ? 'ar/' : '';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const W = AR ? { h: 'قائمتي المختارة', hint: 'ضع نجمة على المشاريع التي تهمك لتجمع منها قائمة تُرسلها لفريقك.', copy: 'انسخ الروابط', mail: 'أرسلها بالبريد', share: 'شارك', clear: 'امسح القائمة',
    save: 'أضف إلى قائمتي', saved: 'في قائمتي', add: (t) => 'أضف إلى القائمة: ' + t, del: (t) => 'احذف من القائمة: ' + t, copied: 'نُسخت الروابط', full: 'القائمة', review: 'راجعها', n: (n) => n + ' في القائمة',
    sub: 'مشاريع من ملف أعمال إسلام الشامي', cv: 'السيرة الذاتية', intro: 'هذه المشاريع التي اخترتها من الموقع:' }
  : { h: 'Shortlist', hint: 'Star the projects that matter to you and build a list you can send to your team.', copy: 'Copy links', mail: 'Email the list', share: 'Share', clear: 'Clear the list',
    save: 'Save to shortlist', saved: 'In your shortlist', add: (t) => 'Add to shortlist: ' + t, del: (t) => 'Remove from shortlist: ' + t, copied: 'Links copied', full: 'Shortlist', review: 'Review', n: (n) => n + ' in your shortlist',
    sub: 'Projects from Eslam El-Shamy’s portfolio', cv: 'CV', intro: 'The projects I picked from the site:' };
const read = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter((x) => typeof x === 'string').slice(0, 40) : []; } catch (e) { return []; } };
let ids = read();
const emit = () => { try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch (e) {} dispatchEvent(new CustomEvent('k-list')); };
addEventListener('storage', (e) => { if (e.key === KEY) { ids = read(); dispatchEvent(new CustomEvent('k-list')); } });
const proj = (slug) => (typeof ALL_PROJECTS !== 'undefined' ? ALL_PROJECTS.find((p) => p.slug === slug) : null);
const bySlugTitle = (t) => (typeof ALL_PROJECTS !== 'undefined' ? ALL_PROJECTS.find((p) => (p.en && p.en.title === t) || (p.ar && p.ar.title === t)) : null);
const X = (p) => (AR && p.ar ? p.ar : p.en);
const url = (p) => pre + (p.caseId ? 'work/' + p.caseId + '/' : 'work.html');
const abs = (u) => new URL(u, D.baseURI).href;
const yearOf = (p) => ((X(p).kind || '').match(/\d{4}/) || [''])[0];
const items = () => ids.map(proj).filter(Boolean);

let tEl = null;
function toast(msg, label, fn) { if (!tEl) { tEl = D.createElement('div'); tEl.className = 'sl-toast'; tEl.setAttribute('role', 'status'); D.body.append(tEl); }
  tEl.innerHTML = `<span>${esc(msg)}</span>${label ? `<button type="button">${esc(label)}</button>` : ''}`; const b = $('button', tEl); if (b) b.addEventListener('click', () => { tEl.classList.remove('on'); fn(); });
  tEl.classList.remove('on'); void tEl.offsetWidth; tEl.classList.add('on'); clearTimeout(tEl._t); tEl._t = setTimeout(() => tEl.classList.remove('on'), label ? 4200 : 2200); }

const text = () => { const L = items(); return [W.intro, ''].concat(L.map((p, i) => `${i + 1}. ${X(p).title}${yearOf(p) ? ' (' + yearOf(p) + ')' : ''}\n   ${abs(url(p))}`), ['', W.cv + ': ' + abs('assets/Eslam-ElShamy-CV.pdf')]).join('\n'); };
const API = {
  ids: () => ids.slice(), has: (s) => ids.includes(s), items, W, toast, text,
  toggle(s) { const was = ids.includes(s); ids = was ? ids.filter((x) => x !== s) : ids.concat(s); emit(); return !was; },
  remove(s) { ids = ids.filter((x) => x !== s); emit(); }, clear() { ids = []; emit(); },
  copy() { const t = text(); const ok = () => toast(W.copied); (navigator.clipboard ? navigator.clipboard.writeText(t).then(ok, () => toast(t)) : toast(t)); },
  mail() { location.href = 'mailto:?subject=' + encodeURIComponent(W.sub) + '&body=' + encodeURIComponent(text()); },
  share() { if (navigator.share) navigator.share({ title: W.sub, text: text() }).catch(() => {}); else API.copy(); }
};
window.KList = API;

/* the star on a project page: one button in the bar, pressed when the project is already in the list */
function pagePart() { const btn = $('#svBtn'); if (!btn) return;
  const slug = () => { const id = ($('meta[name=case-id]') || {}).content || (location.pathname.match(/work\/([^/]+)\/?$/) || [])[1]; const p = typeof ALL_PROJECTS !== 'undefined' && ALL_PROJECTS.find((q) => q.caseId === id); return p ? p.slug : null; };
  const paint = () => { const s = slug(), on = s && API.has(s); btn.setAttribute('aria-pressed', String(!!on)); btn.setAttribute('aria-label', on ? W.saved : W.save); btn.title = on ? W.saved : W.save; btn.hidden = !s; };
  btn.addEventListener('click', () => { const s = slug(); if (!s) return; const on = API.toggle(s); if (on) toast(W.n(ids.length), W.review, () => { try { sessionStorage.setItem('k-open-sb', '1'); } catch (e) {} location.href = pre + 'index.html#work'; }); });
  addEventListener('k-list', paint); addEventListener('popstate', () => setTimeout(paint, 0)); new MutationObserver(paint).observe($('#nmT') || D.body, { childList: true, characterData: true, subtree: true }); paint(); }

/* the home page: stars on the cards and rows, the sidebar block, the badge */
const STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.9l2.2 4.5 5 .7-3.6 3.5.9 5L10 14.2 5.5 16.6l.9-5L2.8 8.1l5-.7z"/></svg>';
function homePart() { const sbIn = $('#sbIn'); if (!sbIn) return;
  const mk = (cls, t) => { const b = D.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = STAR; b.setAttribute('aria-label', W.add(t)); return b; };
  const stars = () => { $$('#ringCam a').forEach((a) => { if ($('.sv', a)) return; const p = proj(a.dataset.slug); if (!p) return; const b = D.createElement('span'); b.className = 'sv sv-c'; b.setAttribute('role', 'button'); b.tabIndex = 0; b.dataset.sv = p.slug; b.innerHTML = STAR; b.setAttribute('aria-label', W.add(X(p).title)); $('.rc', a).append(b); });
  if ($('#track .sv')) return; $$('#track li').forEach((li) => { const t = ($('.cap b', li) || {}).textContent, p = t && bySlugTitle(t); if (!p) return; const b = mk('sv', t); b.dataset.sv = p.slug; li.append(b); });
  $$('#wlist .wl-r').forEach((r) => { const t = ($('.wl-t', r) || {}).textContent, p = t && bySlugTitle(t); if (!p) return; const b = D.createElement('span'); b.className = 'sv sv-r'; b.setAttribute('role', 'button'); b.tabIndex = 0; b.dataset.sv = p.slug; b.innerHTML = STAR; b.setAttribute('aria-label', W.add(t)); r.append(b); }); }; stars();   /* again when the shelf is dealt anew for another universe */
  const box = D.createElement('div'); box.className = 'sl'; box.id = 'sbShort'; sbIn.prepend(box);
  const badge = D.createElement('i'); badge.className = 'sl-badge'; badge.hidden = true; const sbBtn = $('#sbBtn'); if (sbBtn) sbBtn.append(badge);
  const paint = () => { const L = items(); stars();
    $$('[data-sv]').forEach((b) => { const s = b.dataset.sv, on = API.has(s), p = proj(s), t = p ? X(p).title : ''; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? W.del(t) : W.add(t)); });
    badge.hidden = !L.length; badge.textContent = L.length; box.hidden = !L.length;
    box.innerHTML = `<h4>${esc(W.h)}${L.length ? `<small dir="ltr">${L.length}</small>` : ''}</h4>` + (L.length
      ? L.map((p) => `<div class="sl-i"><a href="${url(p)}"><span>${esc(X(p).title)}</span><small dir="ltr">${esc(yearOf(p))}</small></a><button type="button" class="sl-x" data-rm="${p.slug}" aria-label="${esc(W.del(X(p).title))}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8"/></svg></button></div>`).join('')
        + `<div class="sl-a"><button type="button" data-a="copy">${esc(W.copy)}</button><button type="button" data-a="mail">${esc(W.mail)}</button>${navigator.share ? `<button type="button" data-a="share">${esc(W.share)}</button>` : ''}<button type="button" data-a="clear" class="sl-c">${esc(W.clear)}</button></div>`
      : `<p class="sl-hint">${esc(W.hint)}</p>`); };
  const hit = (e) => { const s = e.target.closest('[data-sv]'); if (s) { e.preventDefault(); e.stopPropagation(); const on = API.toggle(s.dataset.sv); if (on && !$('body').classList.contains('sb-open')) { badge.classList.remove('pop'); void badge.offsetWidth; badge.classList.add('pop'); } return; }
    const r = e.target.closest('[data-rm]'); if (r) { API.remove(r.dataset.rm); return; }
    const a = e.target.closest('[data-a]'); if (a) API[a.dataset.a](); };
  D.addEventListener('click', (e) => { if (e.target.closest('#sbShort, .sv')) hit(e); }, true);
  D.addEventListener('keydown', (e) => { const s = e.target.closest && e.target.closest('.sv-r, .sv-c'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); API.toggle(s.dataset.sv); } });
  addEventListener('k-list', paint); window.__ksv = paint; paint();
  try { if (sessionStorage.getItem('k-open-sb')) { sessionStorage.removeItem('k-open-sb'); if (sbBtn && !$('body').classList.contains('sb-open')) sbBtn.click(); } } catch (e) {} }

pagePart(); homePart();
})();

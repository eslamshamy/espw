/* What's new: a bell next to the settings button opens the latest things on the site, notes and projects, newest first (after the
   notification panel on carterogunsola.com). Built from posts-data.js and projects-data.js, so it updates itself when either changes.
   A dot on the bell shows that something is new since your last look. */
(() => {
const D = document, $ = (s, c = D) => c.querySelector(s);
const btn = $('#nfBtn'), pref = $('#prefBtn');
if (!btn || typeof ALL_PROJECTS === 'undefined') return;
const AR = () => D.documentElement.dir === 'rtl', L = () => (AR() ? 1 : 0);
const W = { head: ["What’s new", 'الجديد'], all: ['View all', 'عرض الكل'], proj: ['Project', 'مشروع'], post: ['Writing', 'كتابة'], draft: ['Draft', 'مسودة'],
  ago: [(n, u) => `${n}${u} ago`, (n, u) => `منذ ${n} ${u}`], u: [['d', 'w', 'mo', 'y'], ['يوم', 'أسبوع', 'شهر', 'سنة']], label: ['What’s new', 'الجديد'] };
const w = (k) => W[k][L()];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pick = (v) => (Array.isArray(v) ? v[L()] || v[0] : v);
const plain = (v) => { const t = D.createElement('textarea'); t.innerHTML = String(v).replace(/<[^>]*>/g, ''); return t.value; };   /* some texts carry entities or tags */

/* how long ago, from a date (notes have one; projects only have a year, and show it) */
const ago = (iso) => { const d = (Date.now() - new Date(iso + 'T12:00:00').getTime()) / 864e5; if (!(d >= 0)) return iso;
  const [n, u] = d < 7 ? [Math.max(1, Math.round(d)), 0] : d < 30 ? [Math.round(d / 7), 1] : d < 365 ? [Math.round(d / 30), 2] : [Math.round(d / 365), 3];
  return w('ago')(n, W.u[L()][u]); };
const year = (p) => +((((p[AR() ? 'ar' : 'en'] || p.en).kind || p.en.kind || '').match(/\d{4}/) || [0])[0]);

/* the list: notes by date, projects with a write-up by year (a year's notes before its projects), newest first */
const items = () => {
  const posts = (typeof POSTS !== 'undefined' ? POSTS : []).map((p, i) => ({ id: 'p:' + p.slug, k: p.date, kind: w('post'), when: ago(p.date), draft: p.draft,
    title: plain(pick(p.title)), desc: plain(pick(p.tldr || '')).replace(/^\[[^\]]*\]\s*/, ''), post: i, href: '#blog/' + p.slug }));
  const projs = ALL_PROJECTS.filter((p) => p.caseId && year(p)).map((p) => { const x = p[AR() ? 'ar' : 'en'] || p.en;
    return { id: 'w:' + p.slug, k: year(p) + '-00', kind: w('proj'), when: String(year(p)), title: x.title, desc: x.desc || '', href: (AR() ? 'ar/' : '') + 'work/' + p.caseId + '/' }; });
  return [...posts, ...projs].sort((a, b) => (a.k < b.k ? 1 : a.k > b.k ? -1 : 0)).slice(0, 8); };

const nf = D.createElement('div'); nf.className = 'nf'; nf.id = 'nf'; nf.hidden = true; nf.setAttribute('role', 'dialog');
D.body.appendChild(nf); btn.setAttribute('aria-controls', 'nf');
const render = () => { const it = items(); nf.setAttribute('aria-label', w('head')); btn.setAttribute('aria-label', w('label'));
  nf.innerHTML = `<p class="nf-h">${esc(w('head'))}</p><ul class="nf-l">${it.map((x) => `<li><a class="nf-i" href="${esc(x.href)}"${x.post != null ? ` data-post="${x.post}"` : ''}>
    <span class="nf-m"><b>${esc(x.kind)}</b><span dir="auto">${esc(x.when)}</span>${x.draft ? `<em>${esc(w('draft'))}</em>` : ''}</span>
    <span class="nf-t">${esc(x.title)}</span>${x.desc ? `<span class="nf-d">${esc(x.desc)}</span>` : ''}
    <i class="nf-a" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3.5 8.5l5-5M4.5 3.5h4v4"/></svg></i></a></li>`).join('')}</ul>
    <a class="nf-all" href="${AR() ? 'ar/' : ''}work.html">${esc(w('all'))} <span aria-hidden="true">${AR() ? '←' : '→'}</span></a>`;
  /* the dot: the newest item has changed since you last opened the panel */
  let seen = ''; try { seen = localStorage.getItem('k-nf') || ''; } catch (e) {}
  btn.classList.toggle('new', !!it[0] && it[0].id !== seen); return it; };
let list = render();
const open = (o) => { nf.hidden = !o; btn.setAttribute('aria-expanded', String(o)); btn.classList.toggle('on', o);
  if (o) { const p = $('#pref'); if (p && !p.hidden && pref) pref.click();
    try { if (list[0]) localStorage.setItem('k-nf', list[0].id); } catch (e) {} btn.classList.remove('new'); const f = $('a', nf); if (f) f.focus({ preventScroll: true }); } };
btn.addEventListener('click', (e) => { e.stopPropagation(); open(nf.hidden); });
if (pref) pref.addEventListener('click', () => { if (!nf.hidden) open(false); });
D.addEventListener('click', (e) => { if (!nf.hidden && !nf.contains(e.target) && !btn.contains(e.target)) open(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !nf.hidden) { open(false); btn.focus(); } });
/* a note opens in the page's own reader: switch to Writing, then open it */
nf.addEventListener('click', (e) => { const a = e.target.closest('[data-post]'); if (!a) return; e.preventDefault(); open(false);
  const tab = $('.top .tabs a[data-tab="blog"]'); if (tab && D.body.dataset.v !== 'blog') tab.click();
  setTimeout(() => { const r = $(`.bl-r[data-i="${a.dataset.post}"]`); if (r) r.click(); else location.hash = a.getAttribute('href'); }, 380); });
D.addEventListener('langchange', () => { list = render(); });
})();

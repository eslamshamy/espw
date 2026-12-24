/* The sidebar on a project page: a reading companion. How far you are, the contents, who did what, the articles that mention this project, others
   like it, and the next one. It opens where the contents list stands, so the text keeps its place; on a phone it slides over the page. case6.js fills
   window.KCASE and says 'kcase' each time another project is shown. The [ key opens and closes it, as on the home page. */
(() => {
'use strict';
const D = document, root = D.documentElement, body = D.body, $ = (s, c = D) => c.querySelector(s), $$ = (s, c = D) => [...c.querySelectorAll(s)];
if (!window.KCASE) return;
const AR = !!$('meta[name=page-lang]'), L = AR ? 1 : 0, pre = AR ? 'ar/' : '', CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const W = { side: ['Project sidebar', 'الشريط الجانبي للمشروع'], toc: ['Contents', 'المحتويات'], facts: ['The project', 'المشروع'], posts: ['In the blog', 'في المدونة'], like: ['Similar projects', 'مشاريع مشابهة'], next: ['Next project', 'المشروع التالي'],
  left: [(n) => `${n} min left`, (n) => `بقي ${n} د`], done: ['Read to the end', 'وصلت إلى النهاية'], cv: ['CV', 'السيرة الذاتية'], rv: ['Recruiter view', 'عرض سريع'], say: ['Contact', 'تواصل'] };
const w = (k) => W[k][L];
const btn = D.createElement('button'); btn.type = 'button'; btn.className = 'sq'; btn.id = 'sbBtn'; btn.setAttribute('aria-controls', 'cp'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', w('side')); btn.title = w('side') + ' [';
btn.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="4" width="15" height="12" rx="2.5"/><path d="M7.5 4v12"/></svg>'; $('#close').after(btn);
const cp = D.createElement('aside'); cp.className = 'cp'; cp.id = 'cp'; cp.setAttribute('aria-label', w('side')); cp.setAttribute('inert', '');
const veil = D.createElement('div'); veil.className = 'cp-v'; body.append(veil, cp);

/* the short facts: who, with whom, when, with what; the problem and the outcome are already the first thing in the text */
const FIRST = ['Role', 'My role', 'Client', 'Partner', 'Team', 'Timeline', 'Period', 'Year', 'Term', 'Built with', 'Tools'], SKIP = /^(problem|approach|outcome|method|category|type)$/i;
const facts = (F) => { const seen = new Set(), ok = F.filter((r) => { const k = r[2].toLowerCase(); if (SKIP.test(k) || seen.has(k)) return false; seen.add(k); return true; });
  const at = (r) => { const i = FIRST.indexOf(r[2]); return i < 0 ? 50 : i; }; return ok.map((r, i) => [r, at(r) + i / 100]).sort((a, b) => a[1] - b[1]).slice(0, 5).map((x) => x[0]); };
const row = (href, img, title, small, attr = '') => `<a class="cp-r" href="${esc(href)}"${attr}>${img ? `<img src="${esc(img)}" alt="" loading="lazy" decoding="async">` : `<i class="cp-n" aria-hidden="true">${esc(title.trim()[0] || '')}</i>`}<span>${esc(title)}${small ? `<small>${esc(small)}</small>` : ''}</span></a>`;
const X = (p) => (AR ? p.ar : p.en) || p.en || {}, pic = (p) => (p.img || '').replace(/\.webp$/, '-800.webp'), kind = (p) => (X(p).kind || '').split('·')[0].trim();
let words = 0, secs = [], links = [];
const like = (C) => { const me = C.list.find((p) => p.caseId === C.id), cats = (me && me.cats) || []; if (!cats.length) return [];
  return C.list.map((p, i) => [p, i, (p.cats || []).filter((c) => cats.includes(c)).length / Math.sqrt((p.cats || []).length || 1)]).filter(([p, , n]) => n && p.caseId !== C.id && p.caseId !== C.next[0]).sort((a, b) => b[2] - a[2] || a[1] - b[1]).slice(0, 3); };
function fill() { const C = window.KCASE, F = facts(C.facts), P = (window.POSTLINKS || []).filter((p) => p.ids.includes(C.id)), S = like(C), n = C.list[C.next[2]];
  cp.innerHTML = `<div class="cp-t"><b>${esc(C.title)}</b><span class="cp-l"></span><i class="cp-b"><i></i></i></div>
    <h4>${esc(w('toc'))}</h4><nav class="cp-c" aria-label="${esc(w('toc'))}">${C.toc.map(([s, l]) => `<a href="#${s}">${esc(l)}</a>`).join('')}</nav>
    ${F.length || C.links.length ? `<h4>${esc(w('facts'))}</h4>` : ''}${F.length ? `<dl>${F.map((r) => `<div><dt>${esc(r[0])}</dt><dd dir="auto">${esc(r[1])}</dd></div>`).join('')}</dl>` : ''}
    ${C.links.length ? `<p class="cp-k">${C.links.map(([tx, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(tx)} <i aria-hidden="true">${AR ? '↖' : '↗'}</i></a>`).join('')}</p>` : ''}
    ${P.length ? `<h4>${esc(w('posts'))}</h4><p class="cp-k">${P.map((p) => `<a href="${(AR && p.hasAr ? 'ar/' : '') + 'blog/' + p.slug + '/'}">${Array.isArray(p.title) ? p.title[L] || p.title[0] : p.title}</a>`).join('')}</p>` : ''}
    ${S.length ? `<h4>${esc(w('like'))}</h4>${S.map(([p, i]) => row(`${pre}work/${p.caseId}/`, pic(p), X(p).title, kind(p), ` data-i="${i}"`)).join('')}` : ''}
    <h4>${esc(w('next'))}</h4>${row(`${pre}work/${C.next[0]}/`, n && pic(n), C.next[1], n && kind(n), ` data-i="${C.next[2]}"`)}
    <p class="cp-f"><a href="assets/Eslam-ElShamy-CV.pdf">${esc(w('cv'))}</a><a href="${pre}index.html?view=recruiter">${esc(w('rv'))}</a><a href="${pre}index.html#contact">${esc(w('say'))}</a></p>`;
  links = $$('.cp-c a', cp); secs = links.map((a) => D.getElementById(a.hash.slice(1))); words = (($('#art') || {}).innerText || '').split(/\s+/).length; cp.scrollTop = 0; read(); }
/* how far: from the first line of the text to the end of its last part */
let q = 0;
function read() { q = 0; const art = $('#art'); if (!art) return; const r = art.getBoundingClientRect(), f = Math.max(0, Math.min(1, (innerHeight * .6 - r.top) / Math.max(1, r.height))), left = Math.ceil(words / 200 * (1 - f));
  $('.cp-b i', cp).style.transform = `scaleX(${f.toFixed(3)})`; $('.cp-l', cp).textContent = f > .97 || !left ? w('done') : w('left')(left);
  let on = 0; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .38) on = i; }); links.forEach((a, i) => a.toggleAttribute('aria-current', i === on)); }
const soon = () => { if (!q) q = requestAnimationFrame(read); };
addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); addEventListener('kcase', fill);

const wide = () => innerWidth >= 1000, isOn = () => root.classList.contains('cp-on');
const set = (o, keep = true) => { root.classList.toggle('cp-on', o); btn.setAttribute('aria-expanded', String(o)); cp.toggleAttribute('inert', !o); if (o) read(); if (window.KCASE.relay) setTimeout(window.KCASE.relay, 20);
  if (keep && wide()) try { localStorage.setItem('k-cp', o ? '1' : '0'); } catch (e) {} };
btn.addEventListener('click', () => set(!isOn())); veil.addEventListener('click', () => set(false));
addEventListener('keydown', (e) => { if (e.target.closest('input, textarea') || e.metaKey || e.ctrlKey || e.altKey || !$('#lb').hidden) return;
  if (e.key === '[') set(!isOn()); if (e.key === 'Escape' && isOn() && $('#pref').hidden) { set(false); if (cp.contains(D.activeElement)) btn.focus(); } });
cp.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  if (a.dataset.i !== undefined) { e.preventDefault(); if (!wide()) set(false); window.KCASE.go(+a.dataset.i); return; }
  if (a.closest('.cp-c')) { e.preventDefault(); if (!wide()) set(false); const s = D.getElementById(a.hash.slice(1)); if (s) scrollTo({ top: s.getBoundingClientRect().top + scrollY - 96, behavior: CALM ? 'auto' : 'smooth' }); } });
fill(); try { if (localStorage.getItem('k-cp') === '1' && wide()) { root.classList.add('cp-now'); set(true, false); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('cp-now'))); } } catch (e) {}
})();

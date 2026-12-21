/* Motion, in one place (with motion.css): one observer for the whole page, the one scroll reveal, line reveals for big headings, and the
   picture-to-picture switch used by the ring, grid, list and categories. Everything here does nothing under reduced motion. */
(() => {
'use strict';
const D = document, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* see(el, fn, share): calls fn once, the first time that share of the element is on screen */
const waits = new Map();
const io = new IntersectionObserver((en) => { let n = 0; en.forEach((e) => { const w = waits.get(e.target); if (!w || !e.isIntersecting || e.intersectionRatio < w.share) return;
  waits.delete(e.target); io.unobserve(e.target); w.fn(e.target, n++); }); }, { rootMargin: '0px 0px -6% 0px', threshold: [0, .12, .25, .35, .4] });
const see = (el, fn, share = 0) => { if (!el) return; if (waits.has(el)) { const a = waits.get(el), f0 = a.fn; a.fn = (x, n) => { f0(x, n); fn(x, n); }; return; } waits.set(el, { fn, share }); io.observe(el); };

/* rise(list): what is already on screen stays as it is; the rest rises in when it is reached, neighbours a beat apart */
const rise = (els) => { if (CALM) return; [...els].forEach((el) => { if (!el || el.classList.contains('rise')) return;
  const r = el.getClientRects().length ? el.getBoundingClientRect() : null; if (r && r.top < innerHeight && r.bottom > 0) return;
  el.classList.add('rise');
  see(el, (x, n) => { const k = Math.min(n, 5); x.style.setProperty('--rn', k); x.classList.add('in');
    setTimeout(() => { x.classList.remove('rise', 'in'); x.style.removeProperty('--rn'); }, 1000 + k * 60); }); }); };

/* lines(el): splits a plain-text heading into the lines it really breaks into, brings them up one after another, then puts the text back */
const lines = (el) => { if (CALM || !el || el.children.length || el.classList.contains('lns')) return; const txt = el.textContent; if (!txt.trim()) return;
  const r = el.getClientRects().length ? el.getBoundingClientRect() : null; if (r && r.top < innerHeight && r.bottom > 0) return;
  el.classList.add('lns'); el.style.opacity = '0';
  see(el, () => { const ws = txt.trim().split(/\s+/); el.innerHTML = ''; ws.forEach((w, i) => { const s = D.createElement('span'); s.textContent = w; el.append(i ? ' ' : '', s); });
    const rows = []; let top = null; [...el.children].forEach((s, i) => { const t = s.offsetTop; if (top === null || Math.abs(t - top) > 4) { rows.push([]); top = t; } rows[rows.length - 1].push(ws[i]); });
    el.innerHTML = ''; rows.forEach((w, i) => { const m = D.createElement('span'), s = D.createElement('span'); m.className = 'lnm'; s.style.setProperty('--l', i); s.textContent = w.join(' '); m.append(s); el.append(i ? ' ' : '', m); });
    el.style.opacity = ''; void el.offsetWidth; el.classList.add('in');
    setTimeout(() => { if (el.classList.contains('lns')) { el.textContent = txt; el.classList.remove('lns', 'in'); } }, 1000 + rows.length * 90); }); };

/* swap(change, pics): runs change() inside a view transition. pics() lists [key, element] pairs for the pictures now on screen, asked before and
   after, so a picture that is in both glides from one place to the other. A second switch while one is running simply takes over. */
let turn = 0, named = [];
const clear = () => { named.forEach((el) => { el.style.viewTransitionName = ''; el.style.viewTransitionClass = ''; }); named = []; };
const name = (pics) => { const seen = new Set(); for (const [k, el] of pics()) { if (named.length >= 18) break; if (seen.has(k)) continue; const r = el.getBoundingClientRect();
  if (r.width < 8 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue; seen.add(k); el.style.viewTransitionName = 'kc-' + k; el.style.viewTransitionClass = 'kcard'; named.push(el); } };
const swap = (change, pics) => { if (CALM || !D.startViewTransition || D.hidden) { change(false); return; }
  const me = ++turn; clear(); if (pics) name(pics); D.documentElement.classList.add('vtm');
  const t = D.startViewTransition(() => { clear(); change(true); if (pics) name(pics); });
  t.ready.catch(() => {}); t.finished.catch(() => {}).finally(() => { if (me !== turn) return; clear(); D.documentElement.classList.remove('vtm'); }); };

/* slide(change, dir): the pages of the site lie side by side in the order of the header; moving between them slides that way, and only the
   header, the cursor and the guide stay put. Inside the home page it is called by go(); between documents the two events below do it. */
const R = D.documentElement, AR = R.lang === 'ar'; let trip = 0, cut = null, lost = false;
const slide = (change, dir) => { if (CALM || !dir || !D.startViewTransition || D.hidden || D.body.classList.contains('sb-open')) { change(); return; }
  const me = ++trip; R.style.setProperty('--sd', dir * (AR ? -1 : 1)); R.classList.add('vtk', 'vts', 'vtp');
  const t = cut = D.startViewTransition(change); t.ready.catch(() => {}); t.finished.catch(() => {}).finally(() => { if (me === trip) R.classList.remove('vtk', 'vts', 'vtp'); }); };
/* a press while the pages are still sliding is not lost: the slide jumps to its end and the press lands on what is under it */
D.addEventListener('pointerdown', (e) => { lost = false; if (!cut || !R.classList.contains('vtp') || e.target !== R) return; lost = true; cut.skipTransition(); }, true);
D.addEventListener('click', (e) => { if (!lost || e.target !== R) return; lost = false; const el = D.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('a, button'); if (b) b.click(); }, true);
/* where a page lies: about, work, blog, archive; a project page is not in the row, its cover grows out of its card instead */
const spot = () => { const p = location.pathname; if (/\/work(\.html)?$/.test(p)) return 3; if (/\/(index\.html)?$/.test(p) && D.getElementById('views')) return ({ about: 0, blog: 2 })[(D.body && D.body.dataset.v) || location.hash.slice(1).split('/')[0]] ?? 1; return -1; };
const put = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} }, get = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
addEventListener('pageswap', (e) => { put('k-spot', JSON.stringify([spot(), AR, Date.now()])); if (e.viewTransition && !CALM) R.classList.add('vtk'); });
addEventListener('pagereveal', (e) => { let f = null; try { f = JSON.parse(get('k-spot')); } catch (er) {} try { sessionStorage.removeItem('k-spot'); } catch (er) {}
  R.classList.remove('vtk', 'vts', 'vtp'); if (!f || Date.now() - f[2] > 8000 || f[1] !== AR) return;
  const a = f[0], b = spot(), dir = a >= 0 && b >= 0 ? Math.sign(b - a) : 0;
  if (window.KS) { if (dir) KS.play('nav', dir); else if (a >= 0 && b < 0) KS.play('open'); else if (b >= 0 && a < 0) KS.play('close'); }
  if (!e.viewTransition || CALM) return; R.classList.add('vtk'); if (dir) { R.style.setProperty('--sd', dir * (AR ? -1 : 1)); R.classList.add('vts'); }
  e.viewTransition.finished.catch(() => {}).finally(() => R.classList.remove('vtk', 'vts')); });

window.KM = { see, rise, lines, swap, slide, calm: CALM };
})();

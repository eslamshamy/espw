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

/* slide(change, dir): the pages of the site lie side by side in the order of the header, and moving between them flows that way. The sheet
   stays where it is; the pieces on it (heading, filters, pictures, letter...) stream off one after another and the next page's stream in
   behind them, all covering the same distance, so it reads as one long swipe. The header, the cursor and the guide stay put. Inside the
   home page it is called by go(); between documents the two events below do it. held: a piece the caller moves itself (the photo). */
const R = D.documentElement, AR = R.lang === 'ar'; let trip = 0, cut = null, lost = false, parts = [];
const FLOWS = window.CSS && CSS.supports('view-transition-class', 'a');
const PIECES = '.dotcv, .hero-tx, .wbody .head, #cats, #ring, #track > li, #wlist, .archv, .ctl, #v-about .gc, #v-about > :not(.idc), #bStage > *, .kw, .contact .c-head, .contact form, .contact .c-side, .c-foot, .bkf, .dotfly, .sandcv, .arc-hd h1, .arc-dots, .arc-f, .arc-g > li, .wall, .wall-cap';
const loose = () => { parts.forEach((el) => { el.style.viewTransitionName = ''; el.style.viewTransitionClass = ''; }); parts = []; };
const flow = (side, dir, held) => { loose(); const seen = [];
  D.querySelectorAll(PIECES).forEach((el) => { if (held && el.matches(held)) return; const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.bottom < 1 || r.top > innerHeight - 1 || r.right < 0 || r.left > innerWidth || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
    seen.push([el, Math.round(Math.max(0, r.top) / 60) * 1e4 + (dir > 0 ? r.left : innerWidth - r.right)]); });
  seen.sort((a, b) => a[1] - b[1]).slice(0, 18).forEach(([el], n) => { el.style.viewTransitionName = 'kf' + side + n; el.style.viewTransitionClass = el.matches('.c-foot') ? 'kff' : 'kf' + side + ' kd' + (el.matches('.bkf') ? 0 : Math.min(n, 7)); parts.push(el);
    /* the cards and the booklets hang over the edge of the screen, so they go that much further, or their corners would be there too early and too late */
    const w = el.matches('.ring') ? 'kwr' : el.matches('.bkf') ? 'kwb' : ''; if (w) { let o = 0; el.querySelectorAll('.ring-cam a, .bkf-b').forEach((c) => { const r = c.getBoundingClientRect(); if (getComputedStyle(c).visibility !== 'hidden') o = Math.max(o, -r.left, r.right - innerWidth); });
      el.style.viewTransitionClass += ' ' + w; R.style.setProperty('--' + w, Math.round(Math.min(o, innerWidth * 1.5) + 50) + 'px'); } }); };
const slide = (change, dir, held) => { if (CALM || !dir || !D.startViewTransition || D.hidden || D.body.classList.contains('sb-open')) { change(); return; }
  const me = ++trip, sd = dir * (AR ? -1 : 1); R.style.setProperty('--sd', sd); R.classList.add('vtk', 'vts', 'vtp'); R.classList.toggle('vtf', FLOWS); R.classList.toggle('vth', !!held); if (FLOWS) { R.classList.add('flowed'); flow('o', sd); }
  const t = cut = D.startViewTransition(() => { loose(); change(); if (FLOWS && me === trip) flow('n', sd, held); });
  t.ready.catch(() => {}); t.finished.catch(() => {}).finally(() => { if (me === trip) { loose(); R.classList.remove('vtk', 'vts', 'vtp', 'vtf', 'vth'); } }); };
/* a press while the pages are still sliding is not lost: the slide jumps to its end and the press lands on what is under it */
D.addEventListener('pointerdown', (e) => { lost = false; if (!cut || !R.classList.contains('vtp') || e.target !== R) return; lost = true; cut.skipTransition(); }, true);
D.addEventListener('click', (e) => { if (!lost || e.target !== R) return; lost = false; const el = D.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('a, button'); if (b) b.click(); }, true);
/* From one language to the other: the new page opens inside a letter of its own script, an ain on the way into Arabic, an e on the way into English. The letter
   (the site's display face) grows in the middle of the screen, solid in the tint, and then one falls into its thickest stroke, where the page is already opening.
   Each letter: its outline, its box, and the place in it to fall through. The page stays where it was scrolled to */
const GLYPH = { ar: ['M693 -520 695 -518 694 -247Q133 -279 166 -101Q207 130 631 133H884L891 179L551 471H491Q340 471 188 354Q37 237 37 -6Q39 -182 243 -350Q91 -492 91 -624Q93 -996 392 -1000Q455 -1000 512 -960Q569 -919 610 -851Q650 -783 665 -631L655 -626Q595 -645 528 -655Q461 -665 402 -665Q157 -664 159 -594Q163 -511 414 -509Q481 -509 636 -540L671 -547L693 -522Z', [37, -1000, 891, 471], [505, 300]], en: ['M385 27Q285 27 204 -21Q122 -69 75 -156Q28 -242 28 -356Q28 -443 59 -514Q93 -587 146 -638Q200 -689 270 -717Q340 -745 416 -745Q515 -745 585 -704Q655 -661 690 -596Q726 -530 726 -458Q726 -429 721 -394H338Q366 -298 424 -249Q481 -200 556 -200Q609 -200 649 -218Q689 -236 728 -271L749 -253Q687 -115 599 -46Q510 27 385 27ZM328 -437 457 -457 454 -488Q443 -598 421 -650Q396 -703 369 -703Q342 -703 328 -671Q314 -639 314 -584Q314 -499 328 -437Z', [28, -745, 749, 27], [172, -410]] };
const tongue = (vt, f) => { if (f[3] > 4 && f[4] === innerWidth) { let touched = false; const no = () => { touched = true; }, put = () => { if (!touched) scrollTo({ top: f[3], behavior: 'instant' }); }; ['wheel', 'touchstart', 'keydown'].forEach((k) => addEventListener(k, no, { once: true, passive: true })); put(); D.addEventListener('DOMContentLoaded', () => { put(); requestAnimationFrame(put); setTimeout(put, 120); }, { once: true }); }
  if (!vt || CALM) return; R.classList.add('klang'); if (window.KS) KS.play('open');
  const [d, b, a] = GLYPH[AR ? 'ar' : 'en'], W = innerWidth, H = innerHeight, cmds = [...d.matchAll(/([MLHVQZ])([^MLHVQZ]*)/g)].map(([, c, n]) => [c, (n.match(/-?\d+/g) || []).map(Number)]), mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2, s1 = Math.min(H * .62 / (b[3] - b[1]), W * .7 / (b[2] - b[0])), s2 = Math.hypot(W, H) / 2 / 118;
  /* the outline at scale s, with its point (ax, ay) at (x, y) */
  const path = (s, ax, ay, x, y) => { let px = 0, py = 0; return cmds.map(([c, n]) => { if (c === 'Z') return 'Z'; if (c === 'H') n = [n[0], py]; if (c === 'V') n = [px, n[0]]; let o = c === 'Q' ? 'Q' : c === 'M' ? 'M' : 'L'; for (let i = 0; i < n.length; i += 2) { if (c === 'M' && i === 2) o += 'L'; px = n[i]; py = n[i + 1]; o += ((px - ax) * s + x).toFixed(1) + ' ' + ((py - ay) * s + y).toFixed(1) + ' '; } return o; }).join(''); };
  const io3 = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), back = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2)), MS = 1500, A = 560, B = 640;
  const at = (ms, k) => { if (ms < B) { const s = Math.max(.0001, s1 * back(ms / A)) * k; return path(s, mx, my, W / 2, H / 2); } const e = io3((ms - B) / (MS - B)), s = s1 * Math.pow(s2 / s1, e) * k, x = W / 2 + (a[0] - mx) * s1 * (1 - e), y = H / 2 + (a[1] - my) * s1 * (1 - e); return path(s, a[0], a[1], x, y); };
  const n = 44, neu = [], old = [], box = `M-9 -9L${W + 9} -9L${W + 9} ${H + 9}L-9 ${H + 9}Z`; for (let i = 0; i <= n; i++) { const t = i / n * MS; const e = io3((t - B - 60) / (MS - B - 60)), x = W / 2 + (a[0] - mx) * s1 * (1 - io3((t - B) / (MS - B))), y = H / 2 + (a[1] - my) * s1 * (1 - io3((t - B) / (MS - B))); neu.push(`path("${path(Math.max(.0001, s1 * .16 * Math.pow(s2 / s1 / .16, e) * Math.min(1, Math.max(0, (t - B - 60) / 180))), a[0], a[1], x, y)}")`); old.push(`path(evenodd, "${box}${at(t, 1)}")`); }
  vt.ready.then(() => { const o = { duration: MS, easing: 'linear', fill: 'both' }; R.animate({ clipPath: neu }, { ...o, pseudoElement: '::view-transition-new(root)' }); R.animate({ clipPath: old }, { ...o, pseudoElement: '::view-transition-old(root)' }); }).catch(() => {});
  vt.finished.catch(() => {}).finally(() => R.classList.remove('klang')); };
/* on a phone the page is quiet: the header and everything that floats leave while one reads down, and are back with the first pull up (bar.css) */
{ const small = matchMedia('(max-width: 759px)'); let y0 = Math.max(0, scrollY), run = 0; const loud = () => { run = 0; D.body.classList.remove('quiet'); };
  addEventListener('scroll', () => { const y = Math.max(0, Math.min(scrollY, R.scrollHeight - innerHeight)), d = y - y0; y0 = y; if (!small.matches || y < 70) return loud(); if (Math.sign(d) !== Math.sign(run)) run = 0; run += d;
    if (run < -28) loud(); else if (run > 24 && !D.querySelector('.top [aria-expanded=true], .top :focus-visible') && !D.body.matches('.sb-open, .playing, .smashing, .qs-open')) D.body.classList.add('quiet'); }, { passive: true });
  D.addEventListener('focusin', (e) => { if (e.target.closest('.top, .ctl, .archv, .totop')) loud(); }); small.addEventListener('change', loud); }
/* where a page lies: about, work, blog, archive; a project page is not in the row, its cover grows out of its card instead */
const spot = (u) => { const p = u ? u.pathname : location.pathname, h = (u || location).hash.slice(1).split('/')[0]; if (/\/(basement|void)\//.test(p)) return -1; if (/\/work(\.html)?$/.test(p)) return 3; if (/\/(index\.html)?$/.test(p) && (u || D.getElementById('views'))) return ({ about: 0, blog: 2 })[(!u && D.body && D.body.dataset.v) || h] ?? 1; return -1; };
const put = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} }, get = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
addEventListener('pageswap', (e) => { const u = e.activation && e.activation.entry && e.activation.entry.url; put('k-spot', JSON.stringify([spot(), AR, Date.now(), Math.round(scrollY), innerWidth])); if (!e.viewTransition || CALM) return;
  if (u && /\/ar\//.test(new URL(u).pathname) !== AR) { R.classList.add('klang'); return; } R.classList.add('vtk');
  const a = spot(), b = u ? spot(new URL(u)) : -1; if (FLOWS && a >= 0 && b >= 0 && a !== b) flow('o', Math.sign(b - a) * (AR ? -1 : 1)); });
addEventListener('pagereveal', (e) => { let f = null; try { f = JSON.parse(get('k-spot')); } catch (er) {} try { sessionStorage.removeItem('k-spot'); } catch (er) {}
  loose(); R.classList.remove('vtk', 'vts', 'vtp', 'vtf', 'vth', 'klang'); if (!f || Date.now() - f[2] > 8000) return; if (f[1] !== AR) { tongue(e.viewTransition, f); return; }
  const a = f[0], b = spot(), dir = a >= 0 && b >= 0 ? Math.sign(b - a) : 0;
  if (window.KS) { if (dir) KS.play('nav', dir); else if (a >= 0 && b < 0) KS.play('open'); else if (b >= 0 && a < 0) KS.play('close'); }
  if (!e.viewTransition || CALM) return; R.classList.add('vtk'); if (dir) { R.style.setProperty('--sd', dir * (AR ? -1 : 1)); R.classList.add('vts'); if (FLOWS) { R.classList.add('vtf', 'flowed'); flow('n', dir * (AR ? -1 : 1)); } }
  e.viewTransition.finished.catch(() => {}).finally(() => { loose(); R.classList.remove('vtk', 'vts', 'vtf'); }); });

window.KM = { see, rise, lines, swap, slide, calm: CALM };
})();

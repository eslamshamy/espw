/* Switching language: a line crosses the screen in the new language's reading direction (right to left into Arabic, left to right into English).
   Behind the line the page is already in the other language, and its words break into code glyphs and rebuild as the line passes over them;
   ahead of it the old page holds still (kept by a view transition where the browser has one). The ع / EN button breaks into dots and reforms.
   It runs in place (the home page and the pages that swap their text), and across a page load (the /ar/ twins and the void) through a note
   left in sessionStorage. With reduced motion the page cross-fades for a moment, with no movement. */
(() => {
  const root = document.documentElement, D = 950, KEY = 'lsw';
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   /* the same curve as the CSS reveal: cubic-bezier(.65, 0, .35, 1) */
  const when = p => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (ease(m) < p) a = m; else b = m; } return a * D; };   /* when the line reaches p */
  const CODE = '01<>/{}[]=+*#_;:|$%&', ARAB = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';

  /* the line itself, kept in the page so it rides on the edge of the reveal */
  function line(toAr) { const el = document.createElement('i'); el.className = 'lsw-line'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el);
    const W = innerWidth, a = el.animate([{ transform: `translateX(${toAr ? W : 0}px)` }, { transform: `translateX(${toAr ? 0 : W}px)` }], { duration: D, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' });
    a.finished.then(() => el.remove(), () => el.remove()); }

  /* the words on screen: scrambled until the line reaches them, then they decode into the new language */
  function decode(toAr) { const W = innerWidth, H = innerHeight, pool = toAr ? ARAB + CODE : CODE, nodes = [];
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => { const t = n.nodeValue.trim(), el = n.parentElement;
      if (t.length < 1 || t.length > 80 || !el || el.closest('script, style, canvas, svg, .clk, #glog, .glog, .tags, #loader, [contenteditable]')) return NodeFilter.FILTER_REJECT;
      const r = el.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    while (tw.nextNode() && nodes.length < 160) { const n = tw.currentNode, r = n.parentElement.getBoundingClientRect(), x = Math.max(0, Math.min(W, r.left + r.width / 2));
      nodes.push({ n, o: n.nodeValue, at: when(toAr ? 1 - x / W : x / W) }); }
    if (!nodes.length) return; const t0 = performance.now(), DEC = 320;
    const scr = (s, k) => [...s].map((c, i) => c === ' ' || c === '\n' || k > i / s.length ? c : pool[Math.random() * pool.length | 0]).join('');
    (function f(now) { const t = now - t0; let busy = false;
      for (const q of nodes) { if (!q.n.isConnected || q.done) continue; const k = (t - q.at) / DEC;
        if (k >= 1) { q.n.nodeValue = q.o; q.done = true; } else { q.n.nodeValue = scr(q.o, Math.max(0, k)); busy = true; } }
      if (busy) requestAnimationFrame(f); else nodes.forEach(q => { if (q.n.isConnected) q.n.nodeValue = q.o; }); })(t0); }

  /* the ع / EN button breaks into dots and reforms */
  function pop() { const b = document.getElementById('lang'); if (!b) return; b.classList.remove('lsw-pop'); void b.offsetWidth; b.classList.add('lsw-pop'); setTimeout(() => b.classList.remove('lsw-pop'), 900); }

  function play(toAr) { line(toAr); decode(toAr); pop(); }
  const dirClass = toAr => { root.classList.remove('lsw-ar', 'lsw-en'); root.classList.add(toAr ? 'lsw-ar' : 'lsw-en'); };
  const clear = () => root.classList.remove('lsw-ar', 'lsw-en');

  /* in place: swap() changes the language; the reveal, the line and the decoding run together */
  function inPage(toAr, swap) {
    if (calm()) { if (document.startViewTransition && !document.hidden) { const vt = document.startViewTransition(() => { swap(); }); ['ready', 'updateCallbackDone', 'finished'].forEach(k => vt[k].catch(() => {})); } else swap(); return; }   /* reduced motion: a short fade, no movement */
    if (document.startViewTransition && !document.hidden) { dirClass(toAr);
      const vt = document.startViewTransition(() => { swap(); play(toAr); });
      ['ready', 'updateCallbackDone'].forEach(k => vt[k].catch(() => {})); vt.finished.then(clear, clear); }
    else { swap(); play(toAr); } }

  /* across a page load: leave a note, and the next page plays the sweep as it appears */
  function nav(toAr, href) { if (!calm()) try { sessionStorage.setItem(KEY, toAr ? 'ar' : 'en'); } catch (e) {} location.href = href; }
  let incoming = null; try { incoming = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {}
  if (incoming && !calm()) { const toAr = incoming === 'ar'; dirClass(toAr); let done = false;
    const go = () => { if (done) return; done = true; const start = () => { play(toAr); setTimeout(clear, D + 100); }; document.body ? start() : addEventListener('DOMContentLoaded', start, { once: true }); };
    addEventListener('pagereveal', go, { once: true }); addEventListener('DOMContentLoaded', () => setTimeout(go, 0), { once: true }); }

  window.LSW = { inPage, nav };
})();

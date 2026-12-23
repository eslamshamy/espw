/* What the games say (home5.js, maze.js, stack.js, smash.js): one line for all of them, near the board. A hint comes up, stays long enough
   to be read, then crumbles: its letters turn into dots that drift off like dust. KDust.hint(text, { y, hold, then }) shows one, KDust.hint('')
   lets the current one go; KDust.off(el) crumbles any text on the page (the element itself is left hidden for its owner to change).
   Also the round Stop button that a phone needs while a game is on, since "Play with the site" is hidden then. */
(() => {
const D = document, root = D.documentElement, body = D.body, AR = root.lang === 'ar', CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const box = D.createElement('p'); box.className = 'ghint'; box.setAttribute('aria-live', 'polite'); box.setAttribute('role', 'status'); body.append(box);

/* ---------- letters into dust ---------- */
let cv = null, cx = null, P = [], raf = 0, last = 0;
const size = () => { const k = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * k; cv.height = innerHeight * k; cx.setTransform(k, 0, 0, k, 0, 0); };
const run = (t) => { const dt = Math.min(2.5, (t - last) / 16.67); last = t; cx.clearRect(0, 0, innerWidth, innerHeight);
  P = P.filter((p) => { p.dl -= dt; let a = p.a;
    if (p.dl <= 0) { p.l -= p.v * dt; if (p.l <= 0) return false; const age = 1 - p.l;
      p.vx += (p.wx - p.vx) * .03 * dt; p.vy += (p.wy - p.vy) * .03 * dt;
      p.x += (p.vx + Math.sin(p.y * .03 + p.k + age * 5) * .35 * age) * dt; p.y += (p.vy + Math.cos(p.x * .025 + p.k) * .22 * age) * dt; a *= Math.min(1, p.l * 1.5); }
    cx.globalAlpha = a; cx.fillStyle = p.c; const s = p.s * (.55 + .45 * p.l); cx.fillRect(p.x - s / 2, p.y - s / 2, s, s); return true; });
  cx.globalAlpha = 1;
  if (P.length) raf = requestAnimationFrame(run); else { raf = 0; cv.remove(); cv = null; } };
const spray = (list) => { if (!list.length) return; if (!cv) { cv = D.createElement('canvas'); cv.className = 'dustcv'; cv.setAttribute('aria-hidden', 'true'); body.append(cv); cx = cv.getContext('2d'); size(); }
  P.push(...list); if (!raf) { last = performance.now(); raf = requestAnimationFrame(run); } };

/* the letters as they stand on the screen, word by word (Arabic keeps its joins), as [x, y, strength] */
const points = (el, s) => { const r = el.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) return [];
  const words = [], w = D.createTreeWalker(el, NodeFilter.SHOW_TEXT), rg = D.createRange();
  while (w.nextNode()) { const n = w.currentNode, st = getComputedStyle(n.parentElement), re = /\S+/g; let m;
    while ((m = re.exec(n.data))) { rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const q = rg.getBoundingClientRect(); if (q.width) words.push([m[0], q, st]); } }
  return KLT.sample(Math.ceil(r.width) + 8, Math.ceil(r.height) + 8, s, (o) => words.forEach(([t, q, st]) => { o.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`; o.direction = AR ? 'rtl' : 'ltr'; o.textAlign = 'left';
    const f = o.measureText(t), up = f.fontBoundingBoxAscent || parseFloat(st.fontSize) * .8, dn = f.fontBoundingBoxDescent || parseFloat(st.fontSize) * .2;
    o.fillText(t, q.left - r.left + 4, q.top - r.top + 4 + (q.height - up - dn) / 2 + up); })).map(([x, y, a]) => [x + r.left - 4, y + r.top - 4, a]); };
const off = (el, quick) => { if (!el || CALM || !window.KLT) return; const st = getComputedStyle(el); if (+st.opacity < .05 || st.visibility === 'hidden') return;
  const r = el.getBoundingClientRect(), big = r.width * r.height > 4e4, pts = points(el, big ? 1.5 : 1.2), c = st.color, op = +st.opacity;
  /* it goes in the direction the line is read, a little unevenly, and the air takes it up and along */
  spray(pts.map(([x, y, a]) => { const u = (x - r.left) / r.width; return { x, y, a: a * op, c, s: big ? 1.3 : 1.15, l: 1, k: Math.random() * 6.3, v: (.009 + Math.random() * .012) * (quick ? 3.4 : 1),
    dl: ((AR ? 1 - u : u) * 34 + Math.random() * 22) * (quick ? .12 : 1), vx: 0, vy: 0, wx: (AR ? -1 : 1) * (.35 + Math.random() * .9), wy: -.15 - Math.random() * .75 }; })); };

/* ---------- the line itself ---------- */
let to = 0, after = 0, up = 0;
const drop = (quick) => { clearTimeout(to); to = 0; if (!box.classList.contains('on')) return; if (performance.now() - up > 260) off(box, quick); box.classList.add('cut'); box.classList.remove('on'); };
const hint = (text, o = {}) => { clearTimeout(after); const was = box.classList.contains('on'); drop(!!text); if (!text) return;   /* a newer line sends the old one off at once and waits for it to clear */
  box.textContent = text; box.style.maxWidth = o.w ? Math.round(o.w) + 'px' : ''; box.style.transitionDelay = was ? '.28s' : ''; box.style.top = Math.round(Math.min(innerHeight - 84, Math.max(70, o.y || innerHeight * .74))) + 'px'; void box.offsetWidth; box.classList.remove('cut'); box.classList.add('on'); up = performance.now();
  const hold = o.hold || Math.max(2400, Math.min(7000, 1500 + text.length * 65));   /* long enough to read it twice */
  to = setTimeout(() => { drop(); if (o.then) after = setTimeout(o.then, CALM ? 200 : 1500); }, hold); };
addEventListener('resize', () => { if (cv) { P = []; } });

/* ---------- Stop, for hands without an Esc key ---------- */
const stop = D.createElement('button'); stop.type = 'button'; stop.className = 'gstop'; stop.setAttribute('aria-label', AR ? 'أوقف اللعبة' : 'Stop the game');
stop.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>'; body.append(stop);
stop.addEventListener('click', (e) => { e.stopPropagation(); if (window.KSmash && KSmash.on()) KSmash.stop(); else if (window.__kPlayStop) __kPlayStop(); });

window.KDust = { hint, off, spray };
/* a phone's address bar sliding in or out also resizes the window; only a real change of size ends a game */
window.KDust.resized = (() => { let w = innerWidth, h = innerHeight; return (mark) => { if (mark) { w = innerWidth; h = innerHeight; return false; } return innerWidth !== w || Math.abs(innerHeight - h) > 130; }; })();
/* Arabic keyboards send Arabic letters: the letter games know is then the one printed on the key's place */
window.KDust.key = (e) => (e.key.length > 1 ? e.key : /^[\x20-\x7e]$/.test(e.key) ? e.key.toLowerCase() : /^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : e.key);
})();

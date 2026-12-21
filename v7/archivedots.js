/* The archive's title as particles: the word "Archive" is drawn by dots that fly in from around it and settle into the letters, and the pointer
   pushes them aside (they spring back). The real heading stays in the page, see-through, for reading machines and selection.
   Reduced motion: the dots are simply there, still. Colour follows the theme (the text colour). */
(() => {
const D = document, h = D.querySelector('.arc-hd h1'); if (!h) return;
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = D.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'arc-dots'; cv.setAttribute('aria-hidden', 'true'); h.append(cv);
const probe = D.createElement('span'); probe.style.cssText = 'position:absolute;visibility:hidden;color:var(--fg)'; h.append(probe);
const PAD = 40; let W = 0, H = 0, dpr = 1, P = [], raf = 0, mx = -1e4, my = -1e4, t0 = 0, col = '#fff', step = 5;

const sample = () => {
  const cs = getComputedStyle(h), fs = parseFloat(cs.fontSize);
  const range = D.createRange(); range.selectNodeContents(h.firstChild && h.firstChild.nodeType === 3 ? h.firstChild : h);
  const hr = h.getBoundingClientRect(); if (!hr.width) return;
  W = Math.ceil(hr.width + PAD * 2); H = Math.ceil(hr.height + PAD * 2); dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.left = -PAD + 'px'; cv.style.top = -PAD + 'px';
  const oc = D.createElement('canvas'); oc.width = W; oc.height = H; const o = oc.getContext('2d'), rtl = cs.direction === 'rtl';
  o.fillStyle = '#000'; o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; o.direction = rtl ? 'rtl' : 'ltr'; o.textBaseline = 'alphabetic';
  if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing;
  const txt = h.textContent.trim(), m = o.measureText(txt), asc = m.fontBoundingBoxAscent || fs * .8, desc = m.fontBoundingBoxDescent || fs * .2;
  const lh = parseFloat(cs.lineHeight) || hr.height;
  o.textAlign = rtl ? 'right' : 'left';
  o.fillText(txt, rtl ? W - PAD : PAD, PAD + (hr.height - (asc + desc)) / 2 + asc + (lh - hr.height) * 0);
  const px = o.getImageData(0, 0, W, H).data; step = Math.max(3, Math.round(fs / 19));
  const old = P.length; P = [];
  for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (px[(y * W + x) * 4 + 3] > 120) {
    const a = Math.random() * 6.283, r = 120 + Math.random() * 380;
    P.push({ tx: x, ty: y, x: CALM ? x : W / 2 + Math.cos(a) * r, y: CALM ? y : H / 2 + Math.sin(a) * r * .6, vx: 0, vy: 0, dl: Math.random() * .5, s: 1 }); }
  t0 = performance.now(); if (old && !CALM) P.forEach((p) => { p.x = p.tx; p.y = p.ty; p.dl = 0; });
};

const draw = (now) => {
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = col;
  const r0 = Math.max(.7, step * .24), push = 90, k = (now - t0) / 1000; let busy = false;
  const hr = cv.getBoundingClientRect(), lx = mx - hr.left, ly = my - hr.top;
  for (const p of P) {
    if (!CALM) {
      const arrive = Math.min(1, Math.max(0, (k - p.dl) / 1.1)); const e = 1 - Math.pow(1 - arrive, 3);
      let fx = (p.tx - p.x) * (.02 + .1 * e), fy = (p.ty - p.y) * (.02 + .1 * e);
      if (arrive > .6) { const dx = p.x - lx, dy = p.y - ly, d2 = dx * dx + dy * dy; if (d2 < push * push) { const d = Math.sqrt(d2) || 1, f = (1 - d / push) * 2.2; fx += dx / d * f * 3; fy += dy / d * f * 3; } }
      p.vx = (p.vx + fx) * .82; p.vy = (p.vy + fy) * .82; p.x += p.vx; p.y += p.vy;
      if (Math.abs(p.vx) + Math.abs(p.vy) > .05 || Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > .4 || arrive < 1) busy = true;
    }
    g.beginPath(); g.arc(p.x, p.y, r0 * p.s, 0, 6.283); g.fill(); }
  raf = busy && on ? requestAnimationFrame(draw) : 0;   /* once the letters are still, nothing runs until the pointer moves near them */
};
let on = true, was = false; new IntersectionObserver((en) => { on = en[0].isIntersecting; if (on) go(); }).observe(h);
const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
const colour = () => { col = getComputedStyle(probe).color; go(); };

const build = () => { sample(); colour(); go(); };
addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; mx = e.clientX; my = e.clientY; const r = cv.getBoundingClientRect(), near = mx > r.left - 90 && mx < r.right + 90 && my > r.top - 90 && my < r.bottom + 90; if (near || was) go(); was = near; });
addEventListener('pointerleave', () => { mx = my = -1e4; });
D.addEventListener('pointerleave', () => { mx = my = -1e4; });
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(build, 150); });
new MutationObserver(colour).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-tint', 'style', 'data-style'] });
matchMedia('(prefers-color-scheme: light)').addEventListener('change', colour);
h.classList.add('dotted');
(D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(build));
})();

/* Words written in particles: one recipe for all of them, so they look and behave alike: the name in the hero (home5.js), the "Kind words"
   and contact headings (dotfly.js), the Archive title (archivedots.js) and the 404 (404.js).
   Look: a fine grid; a dot on a letter's edge moves onto the letter and fades with its share of the cell, so curves run smooth; the word
   fades a little toward its foot. Feel: the pointer parts the dots and they glide home without ringing, a press swirls them, a moved dot
   takes the tint until it is home, and a press held for three seconds drains them and opens the void. */
(() => {
const D = document, root = D.documentElement, SS = 4, DOT = .64, HOLD = 3000;
const phone = () => innerWidth < 760, grid = () => (phone() ? 1.2 : 1.5), radius = () => (phone() ? 48 : 74);
const ez = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

/* paint(ctx) writes the word on a w by h sheet in black; back come [x, y, strength] points. top/foot: where the fade starts and ends */
const sample = (w, h, s, paint, top = 0, foot = 0) => {
  const oc = D.createElement('canvas'), OW = oc.width = Math.ceil(w * SS), OH = oc.height = Math.ceil(h * SS), o = oc.getContext('2d', { willReadFrequently: true });
  o.scale(SS, SS); o.fillStyle = '#000'; paint(o);
  const px = o.getImageData(0, 0, OW, OH).data, pts = [];
  for (let gy = 0; gy < h; gy += s) for (let gx = 0; gx < w; gx += s) {
    let n = 0, all = 0, sx = 0, sy = 0; const x1 = Math.min(OW, Math.round((gx + s) * SS)), y1 = Math.min(OH, Math.round((gy + s) * SS));
    for (let v = Math.round(gy * SS); v < y1; v++) for (let u = Math.round(gx * SS); u < x1; u++) { const al = px[(v * OW + u) * 4 + 3] / 255; all++; n += al; sx += (u + .5) * al; sy += (v + .5) * al; }
    const cov = all ? n / all : 0; if (cov < .1) continue; const y = sy / n / SS;
    pts.push([sx / n / SS, y, Math.min(1, .15 + cov) * (foot > top ? 1 - .22 * Math.min(1, Math.max(0, (y - top) / (foot - top))) : 1)]); }
  return pts; };

/* the pointer's hand on one dot: dx, dy from the pointer to the dot; mg how far a press has taken hold, hp how far a hold has gone */
const push = (p, dx, dy, R, mg, hp = 0) => { const d2 = dx * dx + dy * dy;
  if (mg > .02) { const V = R * 2.6 * (1 + hp * 2.2); if (d2 >= V * V) return 0; const d = Math.sqrt(d2) || 1, f = (1 - d / V) * 1.2 * mg * (1 + hp * 2.5); p.vx += -dx / d * f * .6 + dy / d * f; p.vy += -dy / d * f * .6 - dx / d * f; }
  else { if (d2 >= R * R) return 0; const d = Math.sqrt(d2) || 1, f = 1 - d / R; p.vx += dx / d * f * f * 3; p.vy += dy / d * f * f * 3; }
  p.hv = 1; return 1; };
/* the way home: gx, gy are what is left to go. Just past critical damping: a dot glides home and stops */
const cool = (p) => { const hv = p.hv; if (hv) p.hv = hv > .02 ? hv * .96 : 0; return hv || 0; };
const pull = (p, gx, gy, k0, mg) => { const k = k0 * (1 - .85 * mg), dmp = 1.04 / ((1 + Math.sqrt(k)) ** 2); p.vx = (p.vx + gx * k) * dmp; p.vy = (p.vy + gy * k) * dmp; };

/* the two inks. On the dark sheet a deep pigment like Egyptian blue vanishes as small dots, so it is lifted toward white there */
const inks = () => { const cs = getComputedStyle(root), fg = cs.getPropertyValue('--fg').trim() || '#fff'; let acc = cs.getPropertyValue('--acc').trim() || '#6a6a6e';
  const m = /^#([0-9a-f]{6})$/i.exec(acc); if (m && root.dataset.theme !== 'light') { const n = parseInt(m[1], 16), up = (v) => Math.round(v + (255 - v) * .38); acc = `rgb(${up(n >> 16)}, ${up((n >> 8) & 255)}, ${up(n & 255)})`; }
  return [fg, acc]; };
/* where the opening cloud leaves a dot: wide and flat around the middle of its stage */
const cloud = (cx, cy, w) => { const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * Math.max(w, 700) * .5; return [cx + Math.cos(a) * d, cy + Math.sin(a) * d * .6]; };
/* the hold's progress, round the pointer */
const dial = (g, x, y, hp, ink) => { g.globalAlpha = .9; g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 20 + 6 * hp, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hp); g.stroke(); g.globalAlpha = 1; };

/* while holding, the page dims from the edges in toward the pointer, so the three seconds read as falling in */
let sheet = null;
const veil = (hp, x, y) => { if (!sheet) { if (!hp) return; sheet = D.createElement('div'); sheet.className = 'voidveil'; sheet.setAttribute('aria-hidden', 'true'); D.body.append(sheet); }
  const k = hp * hp * (3 - 2 * hp); sheet.style.opacity = String(Math.min(.92, k * 1.05)); sheet.style.setProperty('--x', x + 'px'); sheet.style.setProperty('--y', y + 'px'); sheet.style.setProperty('--r', (60 + (1 - k) * 90) + 'vmax'); };
/* into the void: the drained dots ([x, y] on screen) go on into the vortex the void opens from (sandveil.js) */
const fall = (pts) => { const to = root.lang === 'ar' ? 'ar/void.html' : 'void.html'; if (sheet) { sheet.style.transition = 'opacity .9s'; sheet.style.opacity = '0'; } if (window.KFly) KFly.go(to, pts); else location.href = to; };
/* back with the browser's own button: nothing of the fall is left standing */
addEventListener('pageshow', (e) => { if (!e.persisted) return; if (sheet) { sheet.style.transition = ''; sheet.style.opacity = '0'; } });

window.KLT = { DOT, HOLD, grid, radius, sample, push, cool, pull, inks, cloud, dial, veil, fall };
})();

/* v4: the dot cloud from the original (v3) front page, as the background of the card layout.
   The dots drift in, spell three lines, then draw the journey (Bahrain, Egypt, Mexico, Pakistan, Venice, Dessau, Plymouth).
   Move the pointer through them and they scatter; click to skip to the next scene; press and hold to pull them in.
   The middle of this file is v3's main.js section "front page: dots drift in…" as it was, with the page scroll taken out
   (the cloud is fixed behind everything here); the lines around it supply what that section used from the rest of main.js. */
(() => {
if (!document.getElementById('pts')) return;
const $ = (s) => document.querySelector(s), root = document.documentElement;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOWEND = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;   /* fewer dots on modest devices */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
let lang = root.lang === 'ar' ? 'ar' : 'en'; const T = (k) => I18N[lang][k], rtl = () => lang === 'ar';
let who = document.body.dataset.accent || 'all';
const heroTxt = (k) => k === 1 && who !== 'all' ? T('whoLine')[who] : T('heroSeq')[k];
let SCAN_DOTS = null, handed = false;
try { if (root.classList.contains('from-scan')) SCAN_DOTS = JSON.parse(sessionStorage.getItem('scanDots') || 'null'); sessionStorage.removeItem('scanDots'); } catch (e) {}
const takeScanDots = () => { const v = SCAN_DOTS; SCAN_DOTS = null; if (v) handed = true; return Array.isArray(v) && v.length ? v : null; };
const PEEK = { w: '', m: 0, k: '' };
const PEEKS = { architecture: ['rgb(22,132,92)', 'rgb(96,190,140)', 'rgb(12,80,56)'], design: ['rgb(230,59,31)', 'rgb(242,185,15)', 'rgb(31,63,216)'], research: ['rgb(242,185,15)', 'rgb(222,142,18)', 'rgb(150,108,8)'] };
const ink = '230,237,255', hot = '127,216,255';   /* light dots on the dark sheet, the accent in light blue */
const LD = { on: false }; let introT = performance.now();
let W = innerWidth, H = innerHeight, px = W * .5, py = H * .4, moved = false;
addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; moved = true; }, { passive: true });
root.addEventListener('mouseleave', () => { moved = false; });
const hero = $('.cr-dots');

const pts = $('#pts'), pc = pts.getContext('2d'), heroC = $('.hero-c'), tagEl = $('.tagline');
let P = [], pdpr = 1, dot = 2, dotTo = 2, textMid = 0, si = -1, elapsed = 0, stageT = 0, lastDraw = 0, capT;
const SCATTER_MS = 2400, LOOP_TO = 2; // after the last shape, return to the quote
const SEQ = [{ txt: 0, ms: 4500 }, { txt: 1, ms: 4800 }, { txt: 2, ms: 10000, cap: () => T('quoteBy') },
  { shape: 'towers', j: 0, ms: 6000 }, { shape: 'pyramids', j: 1, ms: 6000 }, { shape: 'castillo', j: 2, ms: 6000 }, { shape: 'mosque', j: 3, ms: 6000 }, { shape: 'bridge', j: 4, ms: 6000 }, { shape: 'bauhaus', j: 5, ms: 6500 }, { shape: 'dome', j: 6, ms: 6500 }];
/* each shape is drawn solid into a box (x, y, w, h); the dots then fill whatever is painted */
/* a small kit for drawing a shape in box units: a runs across the box from the middle (1 = the box height), b runs down it */
const kit = (o, x, y, w, h) => { const cx = x + w / 2, H = (a, b) => [cx + a * h, y + b * h];
  const poly = pts => { o.beginPath(); pts.forEach((q, i) => { const [u, v] = H(q[0], q[1]); i ? o.lineTo(u, v) : o.moveTo(u, v); }); o.closePath(); };
  const rect = (a1, b1, a2, b2) => poly([[a1, b1], [a2, b1], [a2, b2], [a1, b2]]);
  const seg = (a1, b1, a2, b2) => { const [u, v] = H(a1, b1), [p, q] = H(a2, b2); o.moveTo(u, v); o.lineTo(p, q); };
  const arch = (a, r, spring, top, bot) => poly([[a - r, bot], [a - r, spring], [a - r * .86, top + (spring - top) * .42], [a - r * .4, top + (spring - top) * .1], [a, top], [a + r * .4, top + (spring - top) * .1], [a + r * .86, top + (spring - top) * .42], [a + r, spring], [a + r, bot]]);
  const dome = (a, r, by, hh) => { const L = H(a - r, by), R = H(a + r, by), T = H(a, by - hh); o.beginPath(); o.moveTo(L[0], L[1]); o.bezierCurveTo(L[0] - r * h * .1, L[1] - hh * h * .6, L[0] + r * h * .5, T[1] + hh * h * .05, T[0], T[1]); o.bezierCurveTo(R[0] - r * h * .5, T[1] + hh * h * .05, R[0] + r * h * .1, R[1] - hh * h * .6, R[0], R[1]); o.closePath(); o.fill(); };
  const finial = (a, top, len) => { o.lineWidth = Math.max(2, h * .008); o.lineCap = 'round'; o.beginPath(); seg(a, top, a, top - len); o.stroke(); const b = H(a, top - len); o.beginPath(); o.arc(b[0], b[1], Math.max(2, h * .013), 0, 6.283); o.fill(); };
  const cut = f => { o.globalCompositeOperation = 'destination-out'; f(); o.globalCompositeOperation = 'source-over'; };
  return { H, poly, rect, seg, arch, dome, finial, cut }; };
const SHAPES = {
  towers(o, x, y, w, h) { // Manama: Bahrain World Trade Center, two sail towers joined by three bridges that each carry a wind turbine
    const cx = x + w / 2, tw = h * .64, gap = tw * .3, base = y + h * .96, ix = gap / 2, ox = tw / 2;
    [-1, 1].forEach(s => { o.beginPath(); o.moveTo(cx + s * ox, base); o.quadraticCurveTo(cx + s * (ox * .55), y + h * .5, cx + s * (ix + gap * .08), y); o.lineTo(cx + s * ix, y + h * .1); o.lineTo(cx + s * ix, base); o.closePath(); o.fill(); });
    o.globalCompositeOperation = 'destination-out'; o.lineWidth = Math.max(1.5, h * .006);                                                      /* the bands of glass on the sails */
    for (let k = .2; k < .94; k += .055) { o.beginPath(); o.moveTo(cx - ox, y + h * k); o.lineTo(cx - ix - 2, y + h * k); o.moveTo(cx + ix + 2, y + h * k); o.lineTo(cx + ox, y + h * k); o.stroke(); }
    o.globalCompositeOperation = 'source-over';
    o.strokeStyle = o.fillStyle; o.lineCap = 'round'; const R = gap * .7, rot = [.35, 1.2, 2.1];
    [.36, .58, .8].forEach((k, n) => { const yy = y + h * k, lw = Math.max(3, h * .014);
      const blades = c => { for (let b = 0; b < 3; b++) { const an = rot[n] + b * 2.094; o.lineWidth = c; o.beginPath(); o.moveTo(cx, yy); o.lineTo(cx + Math.cos(an) * R, yy + Math.sin(an) * R); o.stroke(); } };
      o.globalCompositeOperation = 'destination-out'; blades(lw + h * .02); o.globalCompositeOperation = 'source-over';                                /* clears the sail behind each blade so it reads */
      o.fillRect(cx - ix - 1, yy - h * .012, gap + 2, h * .024);                                                                                       /* the bridge */
      o.beginPath(); o.ellipse(cx - ix, yy, h * .018, h * .022, 0, 0, 6.283); o.ellipse(cx + ix, yy, h * .018, h * .022, 0, 0, 6.283); o.fill();      /* its pods */
      o.beginPath(); o.arc(cx, yy, h * .014, 0, 6.283); o.fill(); blades(lw); });                                                                       /* the hub and the three blades */
    o.fillRect(cx - ox * 1.2, base, ox * 2.4, h * .04); },
  pyramids(o, x, y, w, h) { // Egypt: the three pyramids of Giza, the largest at the back, with the courses of stone
    const { H, poly, seg, cut } = kit(o, x, y, w, h), base = .86;
    const pyr = (ax, ay, hl, hr, back) => {
      if (!back) cut(() => { o.lineWidth = Math.max(8, h * .035); o.lineJoin = 'round'; poly([[hl, base], [ax, ay], [hr, base]]); o.stroke(); });        /* a gap around a pyramid in front */
      poly([[hl, base], [ax, ay], [hr, base]]); o.fill();
      cut(() => { o.lineWidth = Math.max(2, h * .008); o.beginPath(); for (let b = ay + .1; b < base - .03; b += .09) { const k = (b - ay) / (base - ay); seg(ax - (ax - hl) * k + .012, b, ax + (hr - ax) * k - .012, b); } o.stroke(); }); };   /* the courses */
    pyr(-.1, .1, -.64, .44, true); pyr(.5, .34, .2, .84, false); pyr(-.66, .52, -.86, -.38, false);
    o.beginPath(); const sun = H(.7, .16); o.arc(sun[0], sun[1], h * .05, 0, 6.283); o.fill();                                                        /* the sun */
    o.fillRect(H(-.88, 0)[0], y + h * (base + .02), 1.76 * h, h * .022); },
  castillo(o, x, y, w, h) { // Mexico: El Castillo, nine terraces, one central stair and the temple on top
    const { H, poly, rect, seg, cut } = kit(o, x, y, w, h), base = .86, bw = .76, dx = .0625, st = .067, L = [[-bw, base]];
    for (let k = 0; k < 9; k++) { const hw = bw - k * dx, t = base - (k + 1) * st; L.push([-hw, t], [-(hw - dx), t]); }
    poly(L.concat(L.map(q => [-q[0], q[1]]).reverse())); o.fill();
    const top = base - 9 * st; rect(-.17, top - .13, .17, top + .01); o.fill(); rect(-.2, top - .16, .2, top - .125); o.fill();                         /* the temple and its roof */
    cut(() => { o.lineWidth = Math.max(2, h * .009); o.beginPath(); seg(-.08, base, -.08, top + .02); seg(.08, base, .08, top + .02); for (let b = top + .06; b < base - .01; b += .036) seg(-.062, b, .062, b); o.stroke();
      rect(-.045, top - .115, .045, top + .01); o.fill(); });
    o.fillRect(H(-.84, 0)[0], y + h * (base + .02), 1.68 * h, h * .022); },
  mosque(o, x, y, w, h) { // Pakistan: the Badshahi Mosque, refined: pointed arches, onion domes, a framed portal and four minarets with open pavilions
    const { H, poly, rect, seg, arch, dome, finial, cut } = kit(o, x, y, w, h), base = .86;
    rect(-.72, .625, .72, base); o.fill(); rect(-.17, .48, .17, base); o.fill();                                                                     /* the prayer hall and the portal */
    dome(0, .145, .48, .2); dome(-.37, .115, .625, .2); dome(.37, .115, .625, .2); finial(0, .28, .09);   /* the three domes */
    [[-.67, .04, .5, .052], [.67, .04, .5, .052], [-.555, .03, .55, .042], [.555, .03, .55, .042]].forEach(q => {                                      /* the minarets */
      const a = q[0], hw = q[1], t = q[2], r = q[3]; rect(a - hw, t, a + hw, base); o.fill(); rect(a - hw - .014, t - .012, a + hw + .014, t + .014); o.fill();
      rect(a - hw * .85, t - .065, a + hw * .85, t - .01); o.fill(); dome(a, r, t - .065, r * 1.2); finial(a, t - .065 - r * 1.2, .035);
      cut(() => { rect(a - hw * .38, t - .055, a + hw * .38, t - .02); o.fill(); o.lineWidth = Math.max(1.6, h * .006); o.beginPath(); [.62, .74].forEach(k => seg(a - hw, t + (base - t) * k, a + hw, t + (base - t) * k)); o.stroke(); }); });   /* an open pavilion and two bands on each shaft */
    cut(() => { for (let a = -.62; a < .63; a += .052) if (Math.abs(a) > .22 && Math.abs(a) < .6) { rect(a - .012, .632, a + .012, .655); o.fill(); }                  /* the battlements */
      [-.52, -.43, -.34, -.25, .25, .34, .43, .52].forEach(a => { arch(a, .03, .76, .705, base - .005); o.fill(); });                                      /* the pointed bays */
      o.lineWidth = Math.max(1.8, h * .0065); o.beginPath(); seg(-.135, .56, -.135, .84); seg(.135, .56, .135, .84); seg(-.135, .56, .135, .56); o.stroke();   /* the frame of the portal */
      arch(0, .085, .7, .6, base - .005); o.fill(); });                                                                                              /* the great iwan */
    arch(0, .045, .79, .735, base - .005); o.fill(); cut(() => { arch(0, .03, .805, .76, base - .005); o.fill(); });                                  /* the doorway deep inside it */
    o.fillRect(H(-.76, 0)[0], y + h * (base + .01), 1.52 * h, h * .022); },
  bridge(o, x, y, w, h) { // Venice: the Rialto Bridge, a single stone arch under two arcades of shops and a raised central pavilion
    const cx = x + w / 2, deck = d => y + h * (.46 + .15 * d * d * 4), roof = d => y + h * (.18 + (Math.abs(d) - .1) / .36 * .13);              /* d = distance from the middle, in widths */
    o.beginPath(); o.moveTo(x, y + h * .8); o.lineTo(x, deck(.5)); for (let i = 1; i <= 24; i++) o.lineTo(x + w * i / 24, deck(i / 24 - .5)); o.lineTo(x + w, y + h * .8); o.closePath(); o.fill();   /* the bridge body */
    [-1, 1].forEach(s => { o.beginPath(); o.moveTo(cx + s * w * .46, deck(.46) + 2); o.lineTo(cx + s * w * .46, roof(.46)); o.lineTo(cx + s * w * .1, y + h * .18); o.lineTo(cx + s * w * .1, deck(.1) + 2); o.closePath(); o.fill(); });  /* the arcades */
    o.fillRect(cx - w * .1, y + h * .1, w * .2, h * .4); o.beginPath(); o.moveTo(cx - w * .12, y + h * .1); o.lineTo(cx, y); o.lineTo(cx + w * .12, y + h * .1); o.closePath(); o.fill();   /* the pavilion and its pediment */
    o.globalCompositeOperation = 'destination-out';
    o.beginPath(); o.ellipse(cx, y + h * .9, w * .32, h * .37, 0, 0, 6.283); o.fill();                                                          /* the arch */
    o.beginPath(); o.arc(cx, y + h * .24, h * .075, Math.PI, 0); o.rect(cx - h * .075, y + h * .24, h * .15, h * .12); o.fill();               /* the pavilion's opening */
    for (let i = 0; i < 5; i++) [-1, 1].forEach(s => { const d = .14 + i * .075, wx = cx + s * w * d, r = h * .038, top = roof(d) + h * .05, bot = deck(d) - h * .035;
      if (bot - top > r * 1.5) { o.beginPath(); o.arc(wx, top + r, r, Math.PI, 0); o.rect(wx - r, top + r, r * 2, bot - top - r); o.fill(); } });  /* the arched shop fronts */
    o.lineWidth = Math.max(1.5, h * .01); o.beginPath(); for (let i = 0; i <= 24; i++) { const px = x + w * i / 24, py = deck(i / 24 - .5) - h * .012; i ? o.lineTo(px, py) : o.moveTo(px, py); } o.stroke();   /* a thin line under the balustrade */
    o.globalCompositeOperation = 'source-over'; o.lineWidth = Math.max(2, h * .022); o.lineCap = 'round';
    [.9, .98].forEach((k, r) => { o.beginPath(); for (let i = 0; i <= 60; i++) { const px2 = x + w * i / 60, py2 = y + h * k + Math.sin(i * .7 + r * 2) * h * .014; i ? o.lineTo(px2, py2) : o.moveTo(px2, py2); } o.stroke(); }); },
  bauhaus(o, x, y, w, h) { // Dessau: the glass workshop wing, the tower with the stacked sign, the block behind
    const { H, poly, rect, seg, cut } = kit(o, x, y, w, h), sh = .06, base = .88;                                                                  /* everything is shifted a little to the right to centre it */
    const A = a => a + sh;
    poly([[A(-.8), .4], [A(-.14), .12], [A(-.14), base], [A(-.8), .78]]); o.fill();                                                                  /* the glass wing */
    rect(A(-.14), .06, A(.36), base); o.fill();                                                                                                      /* the tower */
    rect(A(.4), .2, A(.66), base); o.fill();                                                                                                         /* the white block */
    o.fillRect(H(A(-.84), 0)[0], y + h * (base + .02), 1.56 * h, h * .022);                                                                           /* the ground */
    cut(() => { const Q = (s, t) => { const TL = [A(-.75), .45], TR = [A(-.18), .185], BR = [A(-.18), .73], BL = [A(-.75), .7]; return [(TL[0] * (1 - s) + TR[0] * s) * (1 - t) + (BL[0] * (1 - s) + BR[0] * s) * t, (TL[1] * (1 - s) + TR[1] * s) * (1 - t) + (BL[1] * (1 - s) + BR[1] * s) * t]; };
      for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const s0 = Math.pow(i / 9, 1.2), s1 = Math.pow((i + 1) / 9, 1.2), ds = (s1 - s0) * .12, t0 = j / 3 + .04, t1 = (j + 1) / 3 - .04; poly([Q(s0 + ds, t0), Q(s1 - ds, t0), Q(s1 - ds, t1), Q(s0 + ds, t1)]); o.fill(); }   /* the panes of the curtain wall */
      [[.14, .2, .32, .3], [.14, .4, .32, .5], [.14, .6, .32, .7]].forEach(q => { rect(A(q[0]), q[1], A(q[2]), q[3]); o.fill(); });                  /* the windows of the tower */
      [.3, .47, .64].forEach(b => { rect(A(.46), b, A(.6), b + .06); o.fill(); });                                                                  /* and of the block behind */
      o.lineWidth = Math.max(2, h * .008); o.beginPath(); seg(A(-.14), .1, A(-.14), base); seg(A(.38), .12, A(.38), base); o.stroke();                /* the joints between the volumes */
      rect(A(-.22), .685, A(.16), .745); o.fill(); rect(A(-.05), .745, A(-.01), base); o.fill();
      o.font = `400 ${h * .07}px "Readex Pro", sans-serif`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.direction = 'ltr'; 'BAUHAUS'.split('').forEach((ch, i) => { const p = H(A(-.015 + .0), .16 + i * .08); o.fillText(ch, p[0], p[1]); }); });   /* the sign, cut out of the wall */
    rect(A(-.2), .7, A(.14), .73); o.fill(); },
  dome(o, x, y, w, h) { // Plymouth: the 360 dome
    const cx = x + w / 2, by = y + h * .9, r = Math.min(w * .5, h * .88);
    o.beginPath(); o.arc(cx, by, r, Math.PI, 0); o.closePath(); o.fill(); o.fillRect(cx - r * 1.08, by, r * 2.16, h * .06);
    o.globalCompositeOperation = 'destination-out'; o.lineWidth = Math.max(2, h * .013);
    [.28, .55, .8].forEach(k => { o.beginPath(); o.ellipse(cx, by, r * k, r, 0, Math.PI, 0); o.stroke(); }); o.beginPath(); o.moveTo(cx, by); o.lineTo(cx, by - r); o.stroke();
    [.3, .58, .82].forEach(k => { const yy = by - r * k, rx = Math.sqrt(1 - k * k) * r; o.beginPath(); o.ellipse(cx, yy, rx, rx * .12, 0, 0, Math.PI); o.stroke(); });
    o.beginPath(); o.arc(cx, by, r * .16, Math.PI, 0); o.fill(); o.globalCompositeOperation = 'source-over'; },
};
function fitLines(o, text, isAr, maxW, maxH, font) { // pick the line count that lets the type be largest
  const words = text.split(' '); let best = null;
  for (let L = 1; L <= Math.min(5, words.length); L++) { const tg = text.length / L, lines = []; let cu = '';
    words.forEach(x => { if (cu && lines.length < L - 1 && (cu + ' ' + x).length > tg * 1.08) { lines.push(cu); cu = x; } else cu = cu ? cu + ' ' + x : x; }); lines.push(cu);
    o.font = font(200); const mw = Math.max(...lines.map(l => o.measureText(l).width)), lh = isAr ? 1.32 : 1.02, fs = Math.min(200 * maxW / mw, maxH / (lines.length * lh));
    if (!best || fs > best.fs * 1.02) best = { fs, lines, lh }; }
  return best;
}
/* targets for each step are worked out once and kept, and the next step is prepared ahead of time, so a change never stalls a frame */
const SKIN = 'all';   /* the cloud keeps one look in every universe */
const tgCache = new Map(), PRINT = ['rgb(230,59,31)', 'rgb(242,185,15)', 'rgb(31,63,216)'];
function getTargets(i) {
  const hh = hero.offsetHeight, mob = W < 768, isAr = rtl(), st = SEQ[i], mid = hh * .45, tg = []; if (!W || !hh) return null;
  if (!st) { const sd = takeScanDots(); if (sd) { sd.forEach(q => tg.push([q[0] * W, q[1] * hh])); tg.sort((p, q) => p[0] - q[0]); return { tg, dot: 2, maxY: hh * .6 }; }
    const n = mob || LOWEND ? 1500 : 3200; for (let k = 0; k < n; k++) tg.push([Math.random() * W, hh * (.06 + Math.random() * .86)]); tg.sort((p, q) => p[0] - q[0]); return { tg, dot: 2, maxY: hh * .6 }; }
  const key = [i, lang, W, hh, who].join('|'); if (tgCache.has(key)) return tgCache.get(key);
  const o = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); o.canvas.width = W; o.canvas.height = hh; let g = 3.2;
  if (st.shape) { const bw = Math.min(W * (mob ? .82 : .46), hh * .42 * 1.8), bh = bw / 1.8;
    /* every landmark is drawn on its own, measured, and then scaled so that all of them take about the same room on the screen */
    const t = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); t.canvas.width = W; t.canvas.height = hh; t.fillStyle = t.strokeStyle = o.fillStyle; SHAPES[st.shape](t, (W - bw) / 2, mid - bh / 2, bw, bh);
    const td = t.getImageData(0, 0, W, hh).data; let x0 = W, x1 = 0, y0b = hh, y1b = 0;
    for (let yy = 0; yy < hh; yy += 2) for (let xx = 0; xx < W; xx += 2) if (td[(yy * W + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0b) y0b = yy; if (yy > y1b) y1b = yy; }
    if (x1 > x0 && y1b > y0b) { const sw = x1 - x0 + 2, sh = y1b - y0b + 2, sc = Math.min(Math.sqrt(bw * bh) * .88 / Math.sqrt(sw * sh), bw * 1.12 / sw, bh * 1.2 / sh);
      o.drawImage(t.canvas, x0, y0b, sw, sh, W / 2 - sw * sc / 2, mid - sh * sc / 2, sw * sc, sh * sc); }
    if (mob) g = 2.8; }
  else { const font = s => `600 ${s}px Sora, "Readex Pro", sans-serif`;
    const L = fitLines(o, heroTxt(st.txt), isAr, W * (mob ? .86 : .8), hh * (mob ? .46 : .42), font), fs = Math.min(L.fs, hh * .27);
    o.font = font(fs); o.textAlign = 'center'; o.textBaseline = 'middle'; o.direction = isAr ? 'rtl' : 'ltr';
    L.lines.forEach((l, k) => o.fillText(l, W / 2, mid + (k - (L.lines.length - 1) / 2) * fs * L.lh)); g = clamp(fs / 26, 2.2, 3.6); }
  if (LOWEND) g *= 1.35;
  const y0 = Math.floor(hh * .08), y1 = Math.ceil(hh * .86), d = o.getImageData(0, y0, W, y1 - y0).data; let maxY = 0;
  const A = (x, y) => { x |= 0; y |= 0; return x >= 0 && x < W && y >= y0 && y < y1 && d[((y - y0) * W + x) * 4 + 3] > 128; };
  if (SKIN === 'architecture') { /* outlines only, like a line drawing, plus a dimension line underneath */
    const s = Math.max(1.8, g * .62), e = s * 1.7; let x0 = W, x1 = 0;
    for (let y = y0; y < y1; y += s) for (let x = 0; x < W; x += s) if (A(x, y) && (!A(x - e, y) || !A(x + e, y) || !A(x, y - e) || !A(x, y + e))) { tg.push([x, y]); if (y > maxY) maxY = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
    if (x1 > x0) { const dy = maxY + Math.max(18, hh * .035); for (let x = x0; x <= x1; x += s * 1.6) tg.push([x, dy]);
      [x0, x1].forEach(x => { for (let k = -4; k <= 4; k++) tg.push([x, dy + k * s]); for (let k = 1; k < 5; k++) tg.push([x + (x === x0 ? k : -k) * s, dy + (x === x0 ? -k : k) * s * .9]); });
      maxY = dy + 4 * s; } }
  else { const gg = SKIN === 'design' ? g * 1.45 : SKIN === 'research' ? g * 1.15 : g;
    for (let y = y0; y < y1; y += gg) for (let x = 0; x < W; x += gg) if (A(x, y)) { tg.push([x + (SKIN === 'design' && ((y / gg) | 0) % 2 ? gg / 2 : 0), y]); if (y > maxY) maxY = y; } }
  tg.sort((p, q) => p[0] - q[0]); const res = { tg, dot: g * (SKIN === 'architecture' ? .42 : SKIN === 'design' ? .8 : .58), maxY }; tgCache.set(key, res); return res;
}
function buildTargets(soft) {
  const hh = hero.offsetHeight, isAr = rtl(); if (!W || !hh) return;
  pdpr = Math.min(devicePixelRatio || 1, 2); const nw = Math.round(W * pdpr), nh = Math.round(hh * pdpr); if (pts.width !== nw || pts.height !== nh) { pts.width = nw; pts.height = nh; }
  textMid = hh * .45; const res = getTargets(si); if (!res) return; const tg = res.tg, st = SEQ[si], maxY = res.maxY; dotTo = res.dot; if (!soft) dot = dotTo;
  const n = tg.length; if (!n) return;
  /* soft hand-over: survivors keep their left-to-right order so nobody crosses the page; surplus dots fade out, new ones fade in where they belong */
  const alive = P.filter(p => !p.dead), dying = P.filter(p => p.dead);
  for (let i = alive.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0, a = alive[i]; alive[i] = alive[j]; alive[j] = a; }
  const keep = alive.slice(0, n).sort((a, b) => a.x - b.x); alive.slice(n).forEach(p => { p.dead = true; dying.push(p); });
  const fresh = new Set(); while (fresh.size < n - keep.length) fresh.add(Math.random() * n | 0);
  const next = []; let k = 0;
  tg.forEach((q, i) => { let p;
    if (fresh.has(i)) { const a = Math.random() * 6.283, r = .3 + Math.random(), far = !st || !introT; p = { x: q[0] + (far ? 0 : (Math.random() - .5) * 60), y: q[1] + (far ? 0 : (Math.random() - .5) * 60), vx: 0, vy: 0, a: 0, rx: Math.cos(a) * r, ry: Math.sin(a) * r, hot: Math.random() < .045 }; p.tx = p.x; p.ty = p.y; }
    else p = keep[k++];
    p.ox = p.tx; p.oy = p.ty; p.tx = q[0]; p.ty = q[1]; p.dl = soft ? (isAr ? 1 - q[0] / W : q[0] / W) * 700 + Math.random() * 700 : 0; next.push(p); });
  P = next.concat(dying); stageT = performance.now(); if (handed) { handed = false; P.forEach(p => { p.a = 1; }); }
  const capTop = Math.round(maxY + Math.max(26, hh * .045)) + 'px';
  const cap = !st ? '' : st.cap ? st.cap() : st.shape ? T('journey')[st.j] : ''; clearTimeout(capT); tagEl.classList.remove('show');
  capT = setTimeout(() => { heroC.style.top = capTop; tagEl.textContent = cap; tagEl.classList.toggle('show', !!cap); }, soft ? 650 : 0);
  if (soft) setTimeout(() => getTargets(si + 1 >= SEQ.length ? LOOP_TO : si + 1), 1500);
}
function go(i) { si = i >= SEQ.length ? LOOP_TO : i; elapsed = 0; buildTargets(true); }
/* on the intro: a click moves to the next scene; press and hold, and the dots lean toward the pointer like iron filings to a magnet */
const MAG = { on: false, x: 0, y: 0, m: 0, t: 0, sx: 0, sy: 0, hold: 0 };
const magAt = e => { MAG.x = e.clientX; MAG.y = e.clientY; };
/* a quick click throws the dots out from the pointer (reach 2.2 radii, a push of 14-32 with a little jitter), then they spring home */
const burst = (x, y) => { if (CALM) return; const E = 170 * 2.2;
  for (const p of P) { if (p.dead) continue; const dx = p.x - x, dy = p.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    if (d < E) { const a = (1 - d / E) * (14 + Math.random() * 18); p.vx += dx / d * a + (Math.random() - .5) * 4; p.vy += dy / d * a + (Math.random() - .5) * 4; p.hv = 1; } } };
pts.addEventListener('pointerdown', e => { magAt(e); MAG.sx = e.clientX; MAG.sy = e.clientY; MAG.t = performance.now(); clearTimeout(MAG.hold);
  MAG.hold = setTimeout(() => { MAG.hold = 0; MAG.on = true; }, 220); });   /* only a press held this long becomes the magnet */
addEventListener('pointermove', e => { if (MAG.on || MAG.hold) magAt(e); }, { passive: true });
addEventListener('pointerup', e => { const short = !!MAG.hold; clearTimeout(MAG.hold); MAG.hold = 0; MAG.on = false;
  if (short && e.target === pts && Math.hypot(e.clientX - MAG.sx, e.clientY - MAG.sy) < 8 && introT) { burst(e.clientX, e.clientY); go(si + 1); } });
addEventListener('pointercancel', () => { clearTimeout(MAG.hold); MAG.hold = 0; MAG.on = false; });
function drawPts(t, y) {
  const hh = pts.height / pdpr, now = performance.now(); pc.setTransform(pdpr, 0, 0, pdpr, 0, 0); pc.clearRect(0, 0, W, hh);
  if (introT && !MAG.on) { elapsed += Math.min(100, now - (lastDraw || now));   /* holding the magnet pauses the scenes */ if (elapsed > (si < 0 ? SCATTER_MS : SEQ[si].ms)) go(si + 1); } lastDraw = now;
  dot += (dotTo - dot) * .05;
  MAG.m += ((MAG.on ? 1 : 0) - MAG.m) * (MAG.on ? .06 : .045); const mg = MAG.m > .02 && !CALM ? MAG.m : 0;
  const D = clamp(y / (H * .8)), R = CALM ? Math.min(105, W * .11) : (Math.min(105, W * .11) + clamp(W * .1, 90, 125)) / 2, drift = si < 0 && !CALM, live = !!introT || LD.on, since = now - stageT; let gone = false;
  const uni = SKIN, mx = moved && fine ? px : -999, my = moved && fine ? py + y : -999;
  if (PEEK.w) PEEK.k = PEEK.w; PEEK.m += ((PEEK.w ? 1 : 0) - PEEK.m) * (CALM ? 1 : .07); const pm = PEEK.m > .01 && PEEK.k !== uni ? PEEK.m : 0, pk = PEEK.k;
  const drawDot = (p, pass) => {
      if (uni === 'design') { const c = p.cg ?? (p.cg = Math.random() * 12 | 0), z = dot * (.45 + 1.35 * Math.abs(p.ry) / 1.3); pc.fillStyle = c === 0 ? PRINT[0] : c === 1 ? PRINT[1] : c === 2 ? PRINT[2] : `rgb(${pass ? hot : ink})`;
        pc.beginPath(); pc.arc(p.x + z / 2, p.y + z / 2, z / 2, 0, 6.283); pc.fill(); }
      else if (pm) { /* hovering a universe: the dots turn into the designer's halftone, in that universe's own colours */
        const c = p.cg ?? (p.cg = Math.random() * 12 | 0), zd = dot * (.45 + 1.35 * Math.abs(p.ry) / 1.3), z = dot + (zd - dot) * pm;
        pc.beginPath(); pc.arc(p.x + z / 2, p.y + z / 2, z / 2, 0, 6.283); pc.fill();
        if (c < 3) { const ga = pc.globalAlpha, fs = pc.fillStyle; pc.globalAlpha = ga * pm; pc.fillStyle = PEEKS[pk][c]; pc.fill(); pc.globalAlpha = ga; pc.fillStyle = fs; } }
      else pc.fillRect(p.x, p.y, dot, dot);
  };
  for (let pass = -1; pass < 2; pass++) { pc.fillStyle = `rgb(${pass > 0 ? hot : ink})`;   /* pass -1 moves every dot; 0 and 1 draw the ink dots, then the accent ones (the always-accent dots and any the pointer has moved) */
    for (const p of P) { if (pass >= 0) { if (!!(p.hot || p.dsp) === (pass === 1) && p.a >= .02) { pc.globalAlpha = p.a > .98 ? 1 : p.a; drawDot(p, pass); } continue; }
      if (p.dead) { p.a -= .014; p.vx *= .96; p.vy *= .96; p.x += p.vx + p.rx * .25; p.y += p.vy + p.ry * .25; if (p.a <= .02) { gone = true; continue; } }
      else { p.a += ((live ? 1 : 0) - p.a) * (drift ? .018 : .03); const late = since < p.dl, bx = late ? p.ox : p.tx, by = late ? p.oy : p.ty;
        let gx = bx + p.rx * D * W * .55 + (drift ? Math.sin(t * .4 + p.ry * 9) * 16 : 0), gy = by + p.ry * D * H * .6 - D * 60 + (drift ? Math.cos(t * .33 + p.rx * 9) * 16 : 0), dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (PEEK.m > .01 && !CALM) { const e = 1 + .025 * PEEK.m; gx = W / 2 + (gx - W / 2) * e; gy = hh * .45 + (gy - hh * .45) * e;   /* hovering a universe: the cloud swells a touch */
          if (Math.random() < .1) { p.vx += (Math.random() - .5) * .7 * PEEK.m; p.vy += (Math.random() - .5) * .7 * PEEK.m; } }   /* and a few dots shiver */
        if (mg) { const ax = MAG.x - p.x, ay = MAG.y - p.y, a2 = ax * ax + ay * ay, VR = R * 2.5;   /* a held press: the dots are pulled in and swirled round the pointer */
          if (a2 < VR * VR) { const dd = Math.sqrt(a2) || 1, f = (1 - dd / VR) * 1.2 * mg; p.vx += ax / dd * f * .6 - ay / dd * f; p.vy += ay / dd * f * .6 + ax / dd * f; p.hv = 1; } }
        else if (d2 < R * R) { const dd = Math.sqrt(d2) || 1, f = 1 - dd / R; if (CALM) { p.vx += dx / dd * f * f * 1.1; p.vy += dy / dd * f * f * 1.1; } else { const s = 4.5; p.vx += dx / dd * f * f * s; p.vy += dy / dd * f * f * s; p.hv = 1; } }   /* a push that fades quickly toward the edge */
        /* dots the pointer has disturbed snap back on springier physics (a stiffer spring and lighter damping than the calm flow, halfway to the particle writer's), then ease back to the calm flow used for scene changes */
        const hv = p.hv || 0; if (hv) p.hv = hv > .02 ? hv * .975 : 0; const k = (.007 + .0215 * hv) * (mg ? 1 - .85 * mg : 1), dmp = .88 - .02 * hv;
        p.vx = (p.vx + (gx - p.x) * k) * dmp; p.vy = (p.vy + (gy - p.y) * k) * dmp; p.x += p.vx; p.y += p.vy;

        p.dsp = hv > .02 && Math.abs(gx - p.x) + Math.abs(gy - p.y) > 3; }   /* dots the pointer has moved turn the accent colour until they are home */
    } }
  if (uni === 'research' && P.length) { /* a network: each dot reaches for a neighbour, and a few become nodes */
    pc.globalAlpha = .4; pc.strokeStyle = `rgb(${ink})`; pc.lineWidth = .7; pc.beginPath(); const L = P.length, rr = 64 * 64;
    for (let i = 0; i < L; i += 6) { const p = P[i]; if (p.dead || p.a < .3) continue; for (const j of [i + 19, i + 47]) { const q = P[j]; if (!q || q.dead) continue; const dx = q.x - p.x, dy = q.y - p.y; if (dx * dx + dy * dy < rr) { pc.moveTo(p.x, p.y); pc.lineTo(q.x, q.y); } } }
    pc.stroke(); pc.globalAlpha = .9; pc.strokeStyle = `rgb(${hot})`; pc.lineWidth = 1.2; pc.beginPath();
    for (let i = 0; i < L; i += 61) { const p = P[i]; if (p.dead || p.a < .5) continue; pc.moveTo(p.x + 4.5, p.y); pc.arc(p.x, p.y, 4.5, 0, 6.283); } pc.stroke(); }
  pc.globalAlpha = 1; if (gone) P = P.filter(p => !p.dead || p.a > .02);
}


/* ---------- v4: the loop, sizes, language and universe ---------- */
const paused = () => document.hidden || document.body.classList.contains('pg') || document.body.classList.contains('brief');
const panelOpen = () => /^(about|work|contact)$/.test(document.body.dataset.panel || '');
let restAt = 0;
function frame(now) { requestAnimationFrame(frame);
  if (paused()) { lastDraw = now; return; }
  /* behind an open panel the cloud settles for a moment, then holds still (the last frame stays on the canvas) until the panel closes */
  if (panelOpen()) { if (!restAt) restAt = now; if (now - restAt > 900) { lastDraw = now; return; } } else restAt = 0;
  const w = document.body.dataset.accent || 'all'; if (w !== who) { who = w; if (si >= 0) buildTargets(true); }   /* a universe changes the second line */
  drawPts(now / 1000, 0); }
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (innerWidth === W && Math.abs(innerHeight - H) < 120) return; W = innerWidth; H = innerHeight; tgCache.clear(); buildTargets(false); }, 200); });
document.addEventListener('langchange', () => { const l = root.lang === 'ar' ? 'ar' : 'en'; if (l === lang) return; lang = l; buildTargets(true); });
buildTargets(false); requestAnimationFrame(frame);
document.fonts && document.fonts.ready.then(() => Promise.all([document.fonts.load('600 100px Sora'), document.fonts.load('700 100px "Readex Pro"', 'إسلام')]).catch(() => {})).then(() => { tgCache.clear(); buildTargets(false); getTargets(0); });

/* ---------- into the void: press and hold the intro and the dots fly into the void's opening scene (this universe's opening line over its floor ring),
   placed exactly where the void's camera will show it, so the void page picks the same dots up and settles them into its 3D points ---------- */
(() => {
  const href = () => rtl() ? 'ar/void.html' : 'void.html';
  /* the scan's own camera for its first room, so the targets land where its points will be */
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; };
  const look = (e, c) => { let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
    let xx = zz, xz = -zx; l = Math.hypot(xx, xz); xx /= l; xz /= l; const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    return [xx, yx, zx, 0, 0, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]; };
  const mul = (a, b) => { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = v; } return o; };
  async function scanTargets(M) {
    const w = innerWidth, h = innerHeight, AR = rtl(), small = Math.min(w, h) < 700, tall = h > w, TW = tall ? .72 : 1, STEP = small ? 4 : 2, asp = w / h, z = tall ? 25 : 21;
    const VP = mul(persp((small && asp < 1 ? 74 : 56) * Math.PI / 180, asp, .1, 140), look([0, 2.6, z], [0, 3.6, z - 20]));
    const pr = (x, y, zz) => { const cx = VP[0] * x + VP[4] * y + VP[8] * zz + VP[12], cy = VP[1] * x + VP[5] * y + VP[9] * zz + VP[13], cw = VP[3] * x + VP[7] * y + VP[11] * zz + VP[15]; return [(cx / cw * .5 + .5) * w, (.5 - cy / cw * .5) * h]; };
    const font = AR ? '700 190px "Readex Pro"' : '190px "Milan Display"', str = (who === 'all' ? T('heroSeq')[0] : T('whoLine')[who]).replace(/’/g, "'");
    try { await Promise.race([document.fonts.load(font, str), new Promise(r => setTimeout(r, 400))]); } catch (e) {}
    const CW = 1400, CH = 300, c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d', { willReadFrequently: true });
    x.font = font; x.direction = AR ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const mw = x.measureText(str).width, k = Math.min(1, (CW - 60) / mw); x.translate(CW / 2, CH / 2); x.scale(k, k); x.fillStyle = '#000'; x.fillText(str, 0, 0);
    const d = x.getImageData(0, 0, CW, CH).data, u = 24 * TW / CW, TP = [];
    for (let j = 0; j < CH; j += STEP) for (let i = 0; i < CW; i += STEP) if (d[(j * CW + i) * 4 + 3] > 140) TP.push(pr((i - CW / 2) * u, 2.6 + (CH / 2 - j) * u, 0));
    for (let i = TP.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0, t = TP[i]; TP[i] = TP[j]; TP[j] = t; }
    const nR = Math.round(M * .12), out = [];
    for (let i = 0; i < nR; i++) { const a = Math.random() * 6.283; out.push(pr(Math.cos(a) * 8.5, .03, Math.sin(a) * 8.5)); }
    for (let i = 0; out.length < M && TP.length; i++) out.push(TP[i % TP.length]);
    return out; }
  let going = false;
  async function enter(to) { if (going) return; going = true;
    if (CALM) { location.href = to; return; }
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), dp = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
    cv.className = 'to-scan'; cv.width = w * dp; cv.height = h * dp; document.body.appendChild(cv); g.scale(dp, dp);
    const rgb = c => c.match(/[\d.]+/g).slice(0, 3).map(Number), INK = rgb(getComputedStyle(document.body).color), BG = rgb(getComputedStyle(document.body).backgroundColor), SB = [4, 11, 31], SI = [230, 237, 255];
    const top = hero.getBoundingClientRect().top; let ds = P.filter(p => !p.dead && p.a > .05 && p.y + top > -10 && p.y + top < h + 10).map(p => ({ x: p.x, y: p.y + top }));
    if (ds.length < 400) ds = Array.from({ length: 2400 }, () => ({ x: Math.random() * w, y: Math.random() * h }));
    const M = Math.min(ds.length, Math.min(w, h) < 700 ? 1500 : 3200), tg = await scanTargets(M);
    /* pair them so nobody crosses the screen: both sets cut into vertical strips, and matched top to bottom inside each strip */
    for (let i = ds.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0, t = ds[i]; ds[i] = ds[j]; ds[j] = t; }
    const fly = ds.slice(0, M), rest = ds.slice(M), K = Math.max(1, Math.round(Math.sqrt(M) / 2)), by = (A, f) => A.sort(f);
    by(fly, (p, q) => p.x - q.x); by(tg, (p, q) => p[0] - q[0]);
    for (let s = 0; s < K; s++) { const a = Math.floor(s * M / K), b = Math.floor((s + 1) * M / K), A = fly.slice(a, b).sort((p, q) => p.y - q.y), B = tg.slice(a, b).sort((p, q) => p[1] - q[1]);
      A.forEach((p, i) => { p.tx = B[i][0]; p.ty = B[i][1]; p.d = Math.random() * .3; p.sw = (Math.random() - .5) * 90; }); }
    const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(','), t0 = performance.now(), DURS = 1500, d0 = dot;
    requestAnimationFrame(function f(now) { const t = Math.min(1, (now - t0) / DURS), ub = Math.min(1, t * 1.7), ue = ub * ub * (3 - 2 * ub);
      g.clearRect(0, 0, w, h); g.fillStyle = `rgba(${mix(BG, SB, 1)},${ue})`; g.fillRect(0, 0, w, h); g.fillStyle = `rgb(${mix(INK, SI, ue)})`;
      for (const p of fly) { const q = Math.max(0, Math.min(1, (t - p.d) / (1 - p.d))), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2, dx = p.tx - p.x, dy = p.ty - p.y, l = Math.hypot(dx, dy) || 1, bend = Math.sin(e * Math.PI) * p.sw;
        const sz = d0 + (2 - d0) * e; g.fillRect(p.x + dx * e - dy / l * bend - sz / 2, p.y + dy * e + dx / l * bend - sz / 2, sz, sz); }
      g.globalAlpha = Math.max(0, 1 - t * 3); for (const p of rest) g.fillRect(p.x, p.y, d0, d0); g.globalAlpha = 1;
      if (t < 1) requestAnimationFrame(f);
      else { try { sessionStorage.setItem('toScan', JSON.stringify(fly.map(p => [+(p.tx / w).toFixed(4), +(p.ty / h).toFixed(4)]))); } catch (e) {} location.href = to; } }); }
  /* press and hold the intro: the magnet gathers the dots while a ring fills round the pointer; let go early and nothing happens */
  const ring = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'holdR', className: 'mono' })); ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML = '<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="23"/><circle cx="26" cy="26" r="23" pathLength="1"/></svg><span></span>';
  const arc = ring.querySelectorAll('circle')[1], lab = ring.querySelector('span'), HOLD = 1500, WAIT = 260; let hd = null;
  const stop = () => { if (!hd) return; cancelAnimationFrame(hd.raf); hd = null; ring.classList.remove('on'); };
  pts.addEventListener('pointerdown', e => { if (e.button || going || paused()) return; stop(); lab.textContent = T('holdScan');
    hd = { t: performance.now(), x: e.clientX, y: e.clientY };
    const step = now => { if (!hd) return; const p = (now - hd.t - WAIT) / HOLD; ring.style.transform = `translate3d(${hd.x}px,${hd.y}px,0)`;
      if (p > 0) { ring.classList.add('on'); arc.style.strokeDashoffset = String(1 - Math.min(1, p)); }
      if (p >= 1) { stop(); MAG.on = false; held1 = true; try { sessionStorage.setItem('held', '1'); } catch (e) {} enter(href()); return; } hd.raf = requestAnimationFrame(step); };
    hd.raf = requestAnimationFrame(step); });
  addEventListener('pointermove', e => { if (hd) { hd.x = e.clientX; hd.y = e.clientY; } }, { passive: true });
  addEventListener('pointerup', stop); addEventListener('pointercancel', stop); addEventListener('blur', stop);
  pts.addEventListener('contextmenu', e => { if (hd) e.preventDefault(); });
  /* v4: a hint. A pointer resting on the dots for 2.5 s shows the ring and its label, until the visitor has held once */
  let hintT = 0, held1 = false; try { held1 = sessionStorage.getItem('held') === '1'; } catch (e) {}
  const unhint = () => { clearTimeout(hintT); ring.classList.remove('hint'); };
  if (fine) addEventListener('pointermove', e => { unhint(); if (held1 || hd || going || e.target !== pts || paused() || panelOpen()) return;
    const x = e.clientX, y = e.clientY;
    hintT = setTimeout(() => { if (hd || going || paused()) return; lab.textContent = T('holdScan'); arc.style.strokeDashoffset = '1'; ring.style.transform = `translate3d(${x}px,${y}px,0)`; ring.classList.add('hint'); }, 2500); }, { passive: true });
  pts.addEventListener('pointerdown', unhint);
  addEventListener('pageshow', e => { if (e.persisted) { going = false; stop(); document.querySelectorAll('.to-scan').forEach(c => c.remove()); } });
})();
})();

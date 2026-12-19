/* v5 "Constellation": one field of stars behind the home page.
   SKY.show(state) moves the stars into a new picture: the name (text), a landmark from the path (shape), a project's cover (img, as a halftone of stars),
   slow orbits (orbit), or a loose field (field). Stars a picture doesn't need stay behind as a faint, twinkling sky.
   The pointer pushes stars aside; a click throws them; press and hold the sky to gather them and step into the void.
   The landmark drawings (SHAPES) are the original front page's, unchanged. */
(() => {
const cv = document.getElementById('sky'); if (!cv) return;
const g = cv.getContext('2d');
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const LOW = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
const INK = '230,237,255', HOT = '127,216,255';
let W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
const N = () => (W < 760 || LOW ? 1400 : 3400);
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

/* ---------- targets: draw the picture off screen, then put a star on every lit cell ---------- */
const cache = new Map();
const off = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c.getContext('2d', { willReadFrequently: true }); };
function fitLines(o, text, maxW, maxH, font, ar, maxL = 3) {
  const words = text.split(' '); let best = null;
  for (let L = 1; L <= Math.min(maxL, words.length); L++) { const tg = text.length / L, lines = []; let cu = '';
    words.forEach((x) => { if (cu && lines.length < L - 1 && (cu + ' ' + x).length > tg * 1.08) { lines.push(cu); cu = x; } else cu = cu ? cu + ' ' + x : x; }); lines.push(cu);
    o.font = font(200); const mw = Math.max(...lines.map((l) => o.measureText(l).width)), lh = ar ? 1.3 : .98, fs = Math.min(200 * maxW / mw, maxH / (lines.length * lh));
    if (!best || fs > best.fs * 1.04) best = { fs, lines, lh }; }
  return best; }
function scan(o, bx, by, bw, bh, step, keep) {
  const d = o.getImageData(0, 0, o.canvas.width, o.canvas.height).data, cw = o.canvas.width, out = [];
  let row = 0; for (let y = 0; y < o.canvas.height; y += step, row++) for (let x = row % 2 ? step / 2 : 0; x < cw; x += step) { const i = ((y | 0) * cw + (x | 0)) * 4; if (keep(d, i)) out.push([bx + x + (Math.random() - .5) * step * .18, by + y + (Math.random() - .5) * step * .18]); }
  return out; }
function textTargets(s) {
  const ar = document.documentElement.lang === 'ar', b = s.box, o = off(b.w, b.h);
  const font = (z) => ar ? `700 ${z}px "Readex Pro", sans-serif` : `600 ${z}px Sora, sans-serif`;
  const L = fitLines(o, s.txt, b.w, b.h, font, ar, s.lines || 3), fs = L.fs;
  o.font = font(fs); o.textAlign = s.align === 'start' ? (ar ? 'right' : 'left') : 'center'; o.textBaseline = 'middle'; o.direction = ar ? 'rtl' : 'ltr'; o.fillStyle = '#fff';
  if (!ar) o.letterSpacing = (fs * -.02) + 'px';
  const ax = s.align === 'start' ? (ar ? b.w : 0) : b.w / 2, tot = L.lines.length * fs * L.lh;
  L.lines.forEach((l, k) => o.fillText(l, ax, (b.h - tot) / 2 + fs * L.lh * (k + .5)));
  const step = Math.max(2.4, Math.min(5, fs / 30)) * (LOW ? 1.3 : 1);
  return { pts: scan(o, b.x, b.y, b.w, b.h, step, (d, i) => d[i + 3] > 120), dot: step * .52 }; }
function shapeTargets(s) {
  const b = s.box, o = off(b.w, b.h), bw = Math.min(b.w, b.h * 1.8), bh = bw / 1.8;
  o.fillStyle = o.strokeStyle = '#fff'; SHAPES[s.name](o, (b.w - bw) / 2, (b.h - bh) / 2, bw, bh);
  const step = Math.max(2.6, Math.sqrt(b.w * b.h / (N() * 1.1))) ;
  return { pts: scan(o, b.x, b.y, b.w, b.h, step, (d, i) => d[i + 3] > 128), dot: Math.min(2.6, step * .5) }; }
const IMGS = new Map();
const loadImg = (src) => IMGS.get(src) || (IMGS.set(src, new Promise((res) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; })), IMGS.get(src));
function imgTargets(s, im) {
  const b = s.box, n = N(), step = Math.max(3, Math.sqrt(b.w * b.h / (n * 1.6))), cw = Math.ceil(b.w / step), ch = Math.ceil(b.h / step), o = off(cw, ch);
  const r = Math.max(cw / im.naturalWidth, ch / im.naturalHeight), iw = im.naturalWidth * r, ih = im.naturalHeight * r;
  o.fillStyle = '#000'; o.fillRect(0, 0, cw, ch); o.drawImage(im, (cw - iw) / 2, (ch - ih) / 2, iw, ih);
  const d = o.getImageData(0, 0, cw, ch).data, out = [];
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const i = (y * cw + x) * 4, L = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
    if (Math.random() < Math.pow(L, 1.35) * 1.15) out.push([b.x + (x + Math.random()) * step, b.y + (y + Math.random()) * step]); }
  return { pts: out, dot: Math.min(2.4, step * .45) }; }

/* ---------- the stars ---------- */
let P = [], state = { type: 'field' }, stageT = 0, dot = 1.8, dotTo = 1.8, orbit = null, alphaOn = 1;
const mk = (x, y) => ({ x, y, vx: 0, vy: 0, tx: x, ty: y, a: 0, ta: .3, tw: .6 + Math.random() * 1.8, ph: Math.random() * 6.28, hot: Math.random() < .05, dl: 0, on: false, z: .6 + Math.random() * .8 });
function size() { W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const n = N(); while (P.length < n) P.push(mk(Math.random() * W, Math.random() * H)); if (P.length > n) P.length = n; }
function ambient(p, keep) { if (!keep || p.on) { p.tx = Math.random() * W; p.ty = Math.random() * H; } p.on = false; p.ta = .12 + Math.random() * .3; }
function assign(pts, soft) {
  const n = P.length; if (pts.length > n * .92) { for (let i = pts.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0, t = pts[i]; pts[i] = pts[j]; pts[j] = t; } pts.length = Math.floor(n * .92); }
  pts.sort((a, b) => a[0] - b[0]);
  /* the stars nearest in left-to-right order take the picture, so nobody crosses the whole screen; the rest become the sky */
  const order = P.slice().sort((a, b) => a.x - b.x), m = pts.length, pick = new Set();
  for (let i = 0; i < m; i++) pick.add(order[Math.min(n - 1, Math.floor(i * n / m))]);
  let k = 0; const rtl = document.documentElement.dir === 'rtl';
  order.forEach((p) => { if (pick.has(p) && k < m) { const q = pts[k++]; p.tx = q[0]; p.ty = q[1]; p.on = true; p.ta = alphaOn * (.75 + Math.random() * .25); p.dl = soft ? ((rtl ? W - q[0] : q[0]) / W) * 500 + Math.random() * 350 : 0; } else { ambient(p, true); p.dl = 0; } });
  stageT = performance.now(); if (CALM) P.forEach((p) => { p.x = p.tx; p.y = p.ty; p.a = p.ta; }); }
let token = 0;
async function show(s, soft = true) {
  if (scrollShift) { P.forEach((p) => { if (p.on) { p.y -= scrollShift; p.ty -= scrollShift; } }); scrollShift = 0; }
  const my = ++token; state = s; orbit = null; alphaOn = s.alpha ?? 1;
  if (s.type === 'field') { P.forEach((p) => { ambient(p, false); p.ta = (s.alpha ?? 1) * (.12 + Math.random() * .38); p.dl = Math.random() * 400; }); stageT = performance.now(); dotTo = 1.7; if (CALM) P.forEach((p) => { p.x = p.tx; p.y = p.ty; p.a = p.ta; }); return; }
  if (s.type === 'orbit') { const b = s.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, R = Math.min(b.w, b.h) / 2; orbit = { cx, cy, R };
    P.forEach((p, i) => { const ring = i % 7, onR = i % 3 !== 0; p.on = onR; p.ring = ring; p.th = Math.random() * 6.283; p.rr = R * (.22 + ring * .12) * (.97 + Math.random() * .06); p.sp = (.05 + (6 - ring) * .018) * (ring % 2 ? 1 : -1); p.ta = onR ? alphaOn * (.4 + Math.random() * .5) : .12 + Math.random() * .25; if (!onR) ambient(p, true); p.dl = Math.random() * 600; });
    stageT = performance.now(); dotTo = 1.6; return; }
  const key = JSON.stringify([s.type, s.txt || s.name || s.src, Math.round(s.box.x), Math.round(s.box.y), Math.round(s.box.w), Math.round(s.box.h), W, H, document.documentElement.lang]);
  let res = cache.get(key);
  if (!res) {
    if (s.type === 'text') res = textTargets(s);
    else if (s.type === 'shape') res = shapeTargets(s);
    else if (s.type === 'img') { const im = await loadImg(s.src); if (my !== token) return; if (!im) return show({ type: 'field', alpha: .8 }); res = imgTargets(s, im); }
    cache.set(key, res); if (cache.size > 40) cache.delete(cache.keys().next().value);
  }
  if (my !== token) return;
  dotTo = res.dot; assign(res.pts.map((q) => q.slice()), soft);
}

/* ---------- pointer: push, throw, and the long press into the void ---------- */
let mx = -9999, my = -9999; const MAG = { on: false, m: 0, x: 0, y: 0 };
addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (MAG.on || hold) { MAG.x = e.clientX; MAG.y = e.clientY; } }, { passive: true });
document.addEventListener('pointerleave', () => { mx = my = -9999; });
const burst = (x, y) => { if (CALM) return; for (const p of P) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1; if (d < 340) { const f = (1 - d / 340) * (10 + Math.random() * 16); p.vx += dx / d * f; p.vy += dy / d * f; } } };
const ring = document.getElementById('hold'), arc = ring && ring.querySelectorAll('circle')[1], lab = ring && ring.querySelector('span');
let hold = null, going = false; const HOLD = 1400, WAIT = 240;
const stop = () => { if (!hold) return; cancelAnimationFrame(hold.raf); hold = null; MAG.on = false; ring && ring.classList.remove('on'); };
cv.addEventListener('pointerdown', (e) => { if (e.button || going) return; stop(); MAG.x = e.clientX; MAG.y = e.clientY;
  hold = { t: performance.now(), x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY };
  const step = (now) => { if (!hold) return; const k = (now - hold.t - WAIT) / HOLD; if (ring) ring.style.transform = `translate3d(${MAG.x}px,${MAG.y}px,0)`;
    if (k > 0) { MAG.on = true; if (ring) { ring.classList.add('on'); lab.textContent = V5.T('v5Hold'); arc.style.strokeDashoffset = String(1 - Math.min(1, k)); } }
    if (k >= 1) { going = true; stop(); try { sessionStorage.setItem('held', '1'); } catch (e) {} location.href = 'void.html'; return; }
    hold.raf = requestAnimationFrame(step); };
  hold.raf = requestAnimationFrame(step); });
addEventListener('pointerup', (e) => { if (hold && performance.now() - hold.t < WAIT + 60 && Math.hypot(e.clientX - hold.sx, e.clientY - hold.sy) < 8) burst(e.clientX, e.clientY); stop(); });
addEventListener('pointercancel', stop); addEventListener('blur', stop);
addEventListener('pageshow', (e) => { if (e.persisted) { going = false; stop(); } });
/* a hint: a pointer resting on the sky for three seconds shows the ring and its words, until the visitor has held once */
let hintT = 0, held = false; try { held = sessionStorage.getItem('held') === '1'; } catch (e) {}
if (FINE && ring) addEventListener('pointermove', (e) => { clearTimeout(hintT); ring.classList.remove('hint'); if (held || hold || e.target !== cv) return;
  const x = e.clientX, y = e.clientY; hintT = setTimeout(() => { if (hold) return; lab.textContent = V5.T('v5Hold'); arc.style.strokeDashoffset = '1'; ring.style.transform = `translate3d(${x}px,${y}px,0)`; ring.classList.add('hint'); }, 3000); }, { passive: true });

/* ---------- the loop ---------- */
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const t = now / 1000, since = now - stageT; dot += (dotTo - dot) * .06;
  MAG.m += ((MAG.on ? 1 : 0) - MAG.m) * .06;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const R = 120, sy = scrollShift;
  for (let pass = 0; pass < 2; pass++) { g.fillStyle = `rgb(${pass ? HOT : INK})`;
    for (const p of P) {
      if (pass === 0) {
        if (orbit && p.on) { p.th += p.sp * .016; p.tx = orbit.cx + Math.cos(p.th) * p.rr; p.ty = orbit.cy + Math.sin(p.th) * p.rr * .42; }
        const late = since < p.dl; const gx = late ? p.x : p.tx, gy = late ? p.y : p.ty;
        if (!CALM) {
          const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
          if (MAG.m > .02) { const ax = MAG.x - p.x, ay = MAG.y - p.y, a2 = ax * ax + ay * ay, VR = 300; if (a2 < VR * VR) { const dd = Math.sqrt(a2) || 1, f = (1 - dd / VR) * 1.3 * MAG.m; p.vx += ax / dd * f * .6 - ay / dd * f; p.vy += ay / dd * f * .6 + ax / dd * f; } }
          else if (d2 < R * R && FINE) { const dd = Math.sqrt(d2) || 1, f = 1 - dd / R; p.vx += dx / dd * f * f * 3.2; p.vy += dy / dd * f * f * 3.2; p.hv = 1; }
          const k = p.on ? .028 : .006, dmp = p.on ? .86 : .92;
          p.vx = (p.vx + (gx - p.x) * k) * dmp; p.vy = (p.vy + (gy - p.y) * k) * dmp; p.x += p.vx; p.y += p.vy;
          if (!p.on) { p.tx += Math.sin(t * .2 + p.ph) * .05; p.ty += Math.cos(t * .17 + p.ph) * .05 - .02; if (p.ty < -10) { p.ty = H + 10; p.y = p.ty; } }
          p.a += (p.ta * (late ? .5 : 1) - p.a) * .05;
          if (p.hv) p.hv = p.hv > .02 ? p.hv * .96 : 0;
        }
        continue;
      }
    }
    for (const p of P) { const hot = p.hot || (p.hv > .1 && !CALM); if (hot !== (pass === 1)) continue;
      let a = p.a; if (!p.on) a *= .55 + .45 * Math.sin(t * p.tw + p.ph); if (a < .02) continue;
      if (p.on) a *= .82 + .18 * Math.sin(t * p.tw * 1.6 + p.ph); g.globalAlpha = Math.min(1, a); const z = p.on ? dot * (.55 + .55 * p.z) : 1.4 * p.z; g.fillRect(p.x - z / 2, p.y - z / 2 - (p.on ? sy : 0), z, z); } }
  g.globalAlpha = 1;
}
let scrollShift = 0;
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const w = innerWidth, h = innerHeight; if (w === W && Math.abs(h - H) < 140) return; size(); cache.clear(); window.dispatchEvent(new Event('skyresize')); }, 200); });
size(); P.forEach((p) => { p.a = 0; });
window.SKY = { show, shift(v) { scrollShift = v; }, get state() { return state; }, get W() { return W; }, get H() { return H; } };
requestAnimationFrame(frame);
})();

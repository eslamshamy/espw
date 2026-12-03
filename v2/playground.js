/* The playground: a hidden panel behind the side arrow, with four small toys sharing one canvas. */
(() => {
const $ = (s, r = document) => r.querySelector(s), root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const ar = () => root.lang === 'ar', T = k => I18N[ar() ? 'ar' : 'en'][k];
const pg = $('#pg'), tab = $('#pgTab'), cv = $('#pgC'), c = cv.getContext('2d'), ui = $('#pgUi'), hint = $('#pgHint'), tabs = $('#pgTabs'), glc = $('#pgGL'), hud = $('#pgHud'), msg = $('#pgMsg');
let open = false, cur = 0, w = 0, h = 0, dpr = 1, raf = 0, col = {};
const ptr = { x: -999, y: -999, down: false, sx: 0, sy: 0 };
/* two editions: Bauhaus (four exercises side by side) and the 3310 (the phone on its own) */
let V2 = false, V3 = false; try { const pv = localStorage.getItem('pgv'); V2 = pv === '2'; V3 = pv === '3'; } catch (e) {} if (/[?&]pg=3310/.test(location.search)) V2 = true; if (/[?&]pg=(rpg|flat)/.test(location.search)) { V2 = false; V3 = true; }
const setHud = s => { if (hud.textContent !== s) hud.textContent = s; };
const readCols = () => { const s = getComputedStyle(root), g = n => s.getPropertyValue(n).trim().split(/\s+/).join(',');
  col = { bg: g('--ink'), fg: g('--bg'), red: g('--red'), blue: g('--blue'), yel: g('--yel') }; col.hot = root.classList.contains('blue') ? col.blue : col.yel; try { const hv = getComputedStyle(document.body).getPropertyValue('--hot').trim().split(/\s+/).join(','); if (/^\d+,\d+,\d+$/.test(hv)) col.hot = hv; } catch (e) {} };
const rgb = (k, a = 1) => `rgba(${col[k]},${a})`;
const btn = (key, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pg-btn'; b.textContent = T(key); b.addEventListener('click', fn); ui.appendChild(b); return b; };
const face = () => ar() ? '"Readex Pro"' : 'Readex Pro';

/* ---------- 1. Dot writer ---------- */
const writer = { P: [], text: '',
  setup() { const inp = document.createElement('input'); inp.className = 'pg-in'; inp.maxLength = 36; inp.placeholder = T('pgType'); inp.value = this.text; inp.setAttribute('aria-label', T('pgType'));
    inp.addEventListener('input', () => { this.text = inp.value; this.build(); }); ui.appendChild(inp); btn('pgSave', () => this.save()); this.build(); },
  /* the words as an image: just the text, cropped with a margin, drawn from the settled dots at high resolution */
  save() { if (!this.P.length) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; this.P.forEach(q => { if (q.tx < x0) x0 = q.tx; if (q.ty < y0) y0 = q.ty; if (q.tx > x1) x1 = q.tx; if (q.ty > y1) y1 = q.ty; });
    const bw = x1 - x0, bh = y1 - y0, pad = Math.max(60, Math.max(bw, bh) * .14), W0 = bw + pad * 2, H0 = bh + pad * 2, k = Math.max(2, 1800 / W0), o = document.createElement('canvas'); o.width = Math.round(W0 * k); o.height = Math.round(H0 * k);
    const g = o.getContext('2d'); g.fillStyle = rgb('bg'); g.fillRect(0, 0, o.width, o.height); const s = Math.max(2, this.dot * k);
    for (let pass = 0; pass < 2; pass++) { g.fillStyle = rgb(pass ? 'hot' : 'fg'); this.P.forEach(q => { if (q.hot === !!pass) g.fillRect((q.tx - x0 + pad) * k, (q.ty - y0 + pad) * k, s, s); }); }
    const name = (this.text.trim() || 'dots').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'dots';
    o.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png'); },
  build() { if (!w) return; const text = (this.text.trim() || T('pgType')), o = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); o.canvas.width = w; o.canvas.height = h;
    const words = text.split(' '), font = s => `${ar() ? 700 : 800} ${s}px ${face()}, sans-serif`; let best = null;
    for (let L = 1; L <= Math.min(3, words.length); L++) { const tg = text.length / L, lines = []; let cu = '';
      words.forEach(x => { if (cu && lines.length < L - 1 && (cu + ' ' + x).length > tg * 1.08) { lines.push(cu); cu = x; } else cu = cu ? cu + ' ' + x : x; }); lines.push(cu);
      o.font = font(200); const mw = Math.max(...lines.map(l => o.measureText(l).width)), fs = Math.min(200 * w * .84 / mw, h * .6 / (lines.length * 1.15), h * .34); if (!best || fs > best.fs * 1.02) best = { fs, lines }; }
    o.font = font(best.fs); o.textAlign = 'center'; o.textBaseline = 'middle'; o.direction = ar() ? 'rtl' : 'ltr';
    if (this.text.trim()) best.lines.forEach((l, i) => o.fillText(l, w / 2, h / 2 + (i - (best.lines.length - 1) / 2) * best.fs * 1.15));
    else { const u = Math.min(w / 7, h * .3); best.fs = u * .9; o.fillStyle = '#000';   /* nothing typed yet: the five forms */
      for (let k = 0; k < 5; k++) { const cx = w / 2 + (k - 2) * u * 1.3, cy = h / 2, r = u * .48; o.beginPath();
        if (k === 0) o.arc(cx, cy, r, 0, 6.283); else if (k === 1) o.rect(cx - r * .85, cy - r * .85, r * 1.7, r * 1.7);
        else if (k === 2) { o.moveTo(cx, cy - r); o.lineTo(cx + r, cy + r * .8); o.lineTo(cx - r, cy + r * .8); o.closePath(); }
        else if (k === 3) { o.arc(cx, cy + r * .35, r, Math.PI, 0); o.closePath(); } else o.rect(cx - r, cy - r * .28, r * 2, r * .56); o.fill(); } }
    const g = clamp(best.fs / 24, 2.4, 4), d = o.getImageData(0, 0, w, h).data, tg = []; this.dot = g * .56;
    for (let y = 0; y < h; y += g) for (let x = 0; x < w; x += g) if (d[((y | 0) * w + (x | 0)) * 4 + 3] > 128) tg.push(x, y);
    const n = tg.length / 2, P = this.P; while (P.length < n) P.push({ x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0, hot: Math.random() < .06 }); P.length = n;
    for (let i = n - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0, a = P[i]; P[i] = P[j]; P[j] = a; }
    P.forEach((p, i) => { p.tx = tg[i * 2]; p.ty = tg[i * 2 + 1]; p.vx += (Math.random() - .5) * 30; p.vy += (Math.random() - .5) * 30; }); },
  frame() { setHud(`${this.P.length} ${T('pgDots')}`); c.fillStyle = rgb('bg'); c.fillRect(0, 0, w, h); const R = 120, s = this.dot;
    for (let pass = 0; pass < 2; pass++) { c.fillStyle = rgb(pass ? 'hot' : 'fg'); for (const p of this.P) { if (p.hot !== !!pass) continue;
      const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy; if (d2 < R * R) { const dd = Math.sqrt(d2) || 1, f = 1 - dd / R; p.vx += dx / dd * f * f * 8; p.vy += dy / dd * f * f * 8; }
      p.vx = (p.vx + (p.tx - p.x) * .05) * .84; p.vy = (p.vy + (p.ty - p.y) * .05) * .84; p.x += p.vx; p.y += p.vy; c.fillRect(p.x, p.y, s, s); } } },
};

/* ---------- 3. Composer ---------- */
const composer = { shapes: [], live: null, kinds: ['circle', 'square', 'tri', 'half', 'bar'], inks: ['red', 'blue', 'yel', 'ink'],
  setup() { if (!this.shapes.length) this.shuffle(); btn('pgAdd', () => this.shapes.push(Object.assign(this.pick(), { x: .12 + Math.random() * .76, y: .14 + Math.random() * .72, s: .06 + Math.random() * .2, rot: Math.random() * Math.PI }))); btn('pgShuffle', () => this.shuffle()); btn('pgClear', () => this.shapes = []);
    btn('pgSave', () => { const a = document.createElement('a'); a.download = 'composition.png'; a.href = cv.toDataURL('image/png'); a.click(); }); },
  pick() { return { kind: this.kinds[Math.random() * 5 | 0], ink: this.inks[Math.random() * 4 | 0] }; },
  shuffle() { this.shapes = Array.from({ length: 8 }, () => Object.assign(this.pick(), { x: .12 + Math.random() * .76, y: .14 + Math.random() * .72, s: .06 + Math.random() * .2, rot: (Math.random() * 8 | 0) * Math.PI / 4 })); },
  down() { this.live = Object.assign(this.pick(), { x: ptr.x / w, y: ptr.y / h, s: .04, rot: 0 }); },
  move() { if (!this.live) return; const dx = ptr.x - this.live.x * w, dy = ptr.y - this.live.y * h; this.live.s = Math.max(.04, Math.hypot(dx, dy) / Math.min(w, h)); this.live.rot = Math.atan2(dy, dx); },
  up() { if (this.live) { this.shapes.push(this.live); this.live = null; } },
  put(q) { const u = Math.min(w, h), s = q.s * u; c.save(); c.translate(q.x * w, q.y * h); c.rotate(q.rot); c.fillStyle = q.ink === 'ink' ? '#141414' : rgb(q.ink); c.globalCompositeOperation = 'multiply'; c.beginPath();
    if (q.kind === 'circle') c.arc(0, 0, s, 0, 6.283); else if (q.kind === 'square') c.rect(-s, -s, s * 2, s * 2); else if (q.kind === 'tri') { c.moveTo(0, -s * 1.15); c.lineTo(s, s * .6); c.lineTo(-s, s * .6); c.closePath(); }
    else if (q.kind === 'half') { c.arc(0, 0, s, 0, Math.PI); c.closePath(); } else c.rect(-s * 1.6, -s * .09, s * 3.2, s * .18); c.fill(); c.restore(); },
  frame() { setHud(`${this.shapes.length} ${T('pgForms')}`); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#efe8d8'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(20,20,20,.1)'; c.lineWidth = 1;
    for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo(w * i / 12, 0); c.lineTo(w * i / 12, h); c.stroke(); }
    this.shapes.forEach(q => this.put(q)); if (this.live) this.put(this.live); c.globalCompositeOperation = 'source-over'; },
};

/* ---------- 4. Form memory ---------- */
const memory = { seq: [], idx: 0, phase: 'idle', at: 0, flash: -1, flashAt: 0, score: 0, best: 0,
  setup() { try { this.best = +localStorage.getItem('pgBest') || 0; } catch (e) {} this.phase = 'idle'; this.seq = []; this.score = 0; btn('pgStart', () => this.start()); },
  start() { this.seq = [Math.random() * 4 | 0]; this.score = 0; this.show(); },
  show() { this.phase = 'show'; this.at = performance.now() + 500; this.idx = 0; },
  pads() { const s = Math.min(w, h) * .25, g = s * .14, cx = w / 2, cy = h * .54; return [[cx - s - g / 2, cy - s - g / 2], [cx + g / 2, cy - s - g / 2], [cx - s - g / 2, cy + g / 2], [cx + g / 2, cy + g / 2]].map(p => [p[0], p[1], s]); },
  down(k) { if (this.phase !== 'input') return; const i = k != null ? k : this.pads().findIndex(p => ptr.x > p[0] && ptr.x < p[0] + p[2] && ptr.y > p[1] && ptr.y < p[1] + p[2]); if (i < 0) return;
    this.flash = i; this.flashAt = performance.now();
    if (i !== this.seq[this.idx]) { this.phase = 'fail'; this.at = performance.now(); if (this.score > this.best) { this.best = this.score; try { localStorage.setItem('pgBest', this.best); } catch (e) {} } return; }
    if (++this.idx === this.seq.length) { this.score = this.seq.length; this.seq.push(Math.random() * 4 | 0); this.show(); this.at += 400; } },
  frame() { c.fillStyle = rgb('bg'); c.fillRect(0, 0, w, h); const now = performance.now(), pads = this.pads(), inks = ['red', 'blue', 'yel', 'fg']; let lit = -1;
    if (this.phase === 'show') { const k = Math.floor((now - this.at) / 620); if (k >= this.seq.length) this.phase = 'input'; else if (k >= 0 && (now - this.at) % 620 < 430) lit = this.seq[k]; }
    if (now - this.flashAt < 220) lit = this.flash; const shake = this.phase === 'fail' && now - this.at < 450 ? Math.sin(now * .06) * 8 : 0;
    pads.forEach((p, i) => { const on = i === lit, s = p[2], k = on ? 1.06 : 1; c.save(); c.translate(p[0] + s / 2 + shake, p[1] + s / 2); c.scale(k, k); c.globalAlpha = on ? 1 : .3;
      c.strokeStyle = rgb('fg', .5); c.lineWidth = 1; c.strokeRect(-s / 2, -s / 2, s, s); c.fillStyle = rgb(inks[i]); const r = s * .3; c.beginPath();
      if (i === 0) c.arc(0, 0, r, 0, 6.283); else if (i === 1) c.rect(-r, -r, r * 2, r * 2); else if (i === 2) { c.moveTo(0, -r * 1.1); c.lineTo(r * 1.1, r * .8); c.lineTo(-r * 1.1, r * .8); c.closePath(); } else { c.arc(0, r * .4, r * 1.1, Math.PI, 0); c.closePath(); }
      c.fill(); c.restore(); });
    c.globalAlpha = 1; c.fillStyle = rgb('fg'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = ar() ? 'rtl' : 'ltr';
    c.font = `700 ${Math.max(16, h * .045)}px ${face()}, sans-serif`;
    const msg = { idle: T('pgStart'), show: T('pgWatch'), input: T('pgTurn'), fail: T('pgWrong') }[this.phase]; c.fillText(msg, w / 2, pads[0][1] - h * .09);
    setHud(`${T('pgScore')} ${this.score}   ·   ${T('pgBest')} ${Math.max(this.best, this.score)}`); },
};

/* ---------- 5. Architect's Run (ported from the earlier site, redrawn as a line drawing in the sheet colours) ---------- */
const LX = [-2.4, 0, 2.4];
const run = { gl: true, state: 'idle', ready: false, failed: false, loading: false, best: 0, score: 0, last: 0, obst: [], rings: [], pillars: [],
  setup() { try { this.best = +localStorage.getItem('runBest') || 0; } catch (e) {} this.play = btn('pgPlay', () => this.begin()); this.state = 'idle'; this.label();
    if (window.THREE) return this.build(); if (this.loading) return; this.loading = true;
    const s = document.createElement('script'); s.src = 'assets/vendor/three.min.js';
    s.onload = () => { if (toys[cur] === this && open) this.build(); }; s.onerror = () => { this.failed = true; this.label(); }; document.head.appendChild(s); },
  leave() { this.state = 'idle'; glc.style.touchAction = ''; },
  label() { hud.textContent = `${T('pgScore')} ${Math.floor(this.score)}   ·   ${T('pgBest')} ${this.best}`;
    msg.textContent = this.failed ? T('pgNoGL') : this.state === 'over' ? T('pgOver') : this.state === 'idle' ? T('pgRunTitle') : '';
    if (this.play) { this.play.textContent = T(this.state === 'over' ? 'pgAgain' : 'pgPlay'); this.play.hidden = this.failed || this.state === 'play' || this.state === 'dying'; } },
  build() { const T3 = window.THREE, C3 = k => new T3.Color(`rgb(${col[k]})`);
    try {
      if (!this.renderer) { this.renderer = new T3.WebGLRenderer({ canvas: glc, antialias: true }); this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); }
      const sc = this.scene = new T3.Scene(); sc.background = C3('bg'); sc.fog = new T3.Fog(C3('bg'), 30, 105);
      this.camera = new T3.PerspectiveCamera(62, 2, .1, 260); this.camera.position.set(0, 3.4, 7);
      const line = (k, op = 1) => new T3.LineBasicMaterial({ color: C3(k), transparent: op < 1, opacity: op });
      const solid = (geo, fill, edge = 'fg') => { const m = new T3.Mesh(geo, new T3.MeshBasicMaterial({ color: C3(fill) })); m.add(new T3.LineSegments(new T3.EdgesGeometry(geo), line(edge))); return m; };
      this.solid = solid;
      /* the road is a drafting grid: fixed lane lines, cross lines that slide toward you */
      const lg = [], cg = []; [-3.6, -1.2, 1.2, 3.6].forEach(x => lg.push(x, 0, 10, x, 0, -210)); for (let i = 0; i < 44; i++) cg.push(-3.6, 0, -i * 5, 3.6, 0, -i * 5);
      const seg = (arr, m) => { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(arr, 3)); return new T3.LineSegments(g, m); };
      sc.add(seg(lg, line('fg', .55))); this.cross = seg(cg, line('fg', .3)); sc.add(this.cross);
      /* towers along both edges */
      this.pillars = []; const pg2 = new T3.BoxGeometry(.6, 5, .6); for (let i = 0; i < 18; i++) { const p = solid(pg2, 'bg'); p.position.set(i % 2 ? 5.6 : -5.6, 2.5, -i * 6); sc.add(p); this.pillars.push(p); }
      /* three primaries on the horizon */
      const far = k => new T3.MeshBasicMaterial({ color: C3(k), fog: false }), bk = new T3.Group(); bk.position.set(0, 17, -175);
      const ci = new T3.Mesh(new T3.CircleGeometry(16, 48), far('red')); ci.position.x = -18; const sq = new T3.Mesh(new T3.PlaneGeometry(26, 26), far('blue')); sq.position.set(6, 4, .1);
      const tr = new T3.Mesh(new T3.CircleGeometry(18, 3), far('yel')); tr.position.set(30, -2, .2); bk.add(ci, sq, tr); sc.add(bk);
      /* the player: a paper pyramid riding a ring */
      const body = solid(new T3.ConeGeometry(.62, 1.8, 4), 'fg', 'bg'); body.rotation.x = -Math.PI / 2; body.position.z = -.2;
      const ring = new T3.Mesh(new T3.TorusGeometry(.78, .06, 8, 32), new T3.MeshBasicMaterial({ color: C3('yel') })); ring.rotation.x = Math.PI / 2; ring.position.y = -.55;
      this.player = new T3.Group(); this.player.add(body, ring); this.body = body; this.pring = ring; sc.add(this.player);
      this.G = { box: new T3.BoxGeometry(1.8, .9, 1.6), cone: new T3.ConeGeometry(1, 2.6, 4), cyl: new T3.CylinderGeometry(.9, .9, 2.2, 20), torus: new T3.TorusGeometry(.55, .11, 10, 28), ringM: new T3.MeshBasicMaterial({ color: C3('yel') }) };
      this.obst = []; this.rings = []; this.lane = 1; this.py = .7; this.vy = 0; this.speed = 14; this.spawnD = 18; this.shake = 0; this.dying = 0; this.sceneT = 0; this.ready = true; this.resize();
    } catch (e) { this.failed = true; } this.label(); },
  resize() { if (!this.renderer || !w || !h) return; this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); },
  addObstacle(l, z) { const k = Math.random(); let m, hh;
    if (k < .45) { hh = .9; m = this.solid(this.G.box, 'red'); } else if (k < .8) { hh = 2.6; m = this.solid(this.G.cone, 'yel'); } else { hh = 2.2; m = this.solid(this.G.cyl, 'blue'); }
    m.position.set(LX[l], hh / 2, z); m.userData = { h: hh }; this.scene.add(m); this.obst.push(m); },
  addRing(l, z) { const m = new window.THREE.Mesh(this.G.torus, this.G.ringM); m.position.set(LX[l], 1.4, z); this.scene.add(m); this.rings.push(m); },
  spawnRow() { const z = -100, lanes = [0, 1, 2].sort(() => Math.random() - .5), r = Math.random();
    if (r < .5) { this.addObstacle(lanes[0], z); if (Math.random() < .6) this.addRing(lanes[1], z - 2); }
    else if (r < .8) { this.addObstacle(lanes[0], z); this.addObstacle(lanes[1], z); if (Math.random() < .7) this.addRing(lanes[2], z); }
    else for (let i = 0; i < 4; i++) this.addRing(lanes[0], z - i * 3); },
  begin() { if (!this.ready || this.failed) return; [...this.obst, ...this.rings].forEach(m => this.scene.remove(m)); this.obst = []; this.rings = [];
    this.score = 0; this.speed = 14; this.spawnD = 16; this.lane = 1; this.py = .7; this.vy = 0; this.dying = 0; this.shake = 0; this.player.position.set(0, .7, 0); this.player.rotation.set(0, 0, 0);
    this.state = 'play'; glc.style.touchAction = 'none'; this.label(); glc.focus({ preventScroll: true }); },
  die() { this.state = 'dying'; this.dying = .7; this.shake = .5; glc.style.touchAction = ''; const s = Math.floor(this.score); if (s > this.best) { this.best = s; try { localStorage.setItem('runBest', s); } catch (e) {} } },
  key(k) { if (this.state !== 'play') return false;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') this.lane = Math.max(0, this.lane - 1); else if (k === 'ArrowRight' || k === 'd' || k === 'D') this.lane = Math.min(2, this.lane + 1);
    else if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === ' ') { if (this.py <= .71) this.vy = 12.5; } else return false; return true; },
  swipe(dx, dy) { if (this.state !== 'play') return; if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) this.key(dx < 0 ? 'ArrowLeft' : 'ArrowRight'); else this.key('ArrowUp'); },
  frame(t) { if (!this.ready || this.failed) return; const dt = Math.min(.05, (t - this.last) || 0); this.last = t; this.sceneT += dt;
    const playing = this.state === 'play', sp = playing ? this.speed : this.state === 'dying' ? 2 : 6, P = this.player;
    this.cross.position.z = (this.cross.position.z + sp * dt) % 5; this.pillars.forEach(p => { p.position.z += sp * dt; if (p.position.z > 8) p.position.z -= 108; });
    if (playing || this.state === 'dying') { this.obst.forEach(o => o.position.z += sp * dt); this.rings.forEach(r => { r.position.z += sp * dt; r.rotation.y += dt * 3.2; });
      for (let i = this.obst.length - 1; i >= 0; i--) if (this.obst[i].position.z > 10) { this.scene.remove(this.obst[i]); this.obst.splice(i, 1); }
      for (let i = this.rings.length - 1; i >= 0; i--) if (this.rings[i].position.z > 10) { this.scene.remove(this.rings[i]); this.rings.splice(i, 1); }
      this.vy -= 38 * dt; this.py += this.vy * dt; if (this.py <= .7) { this.py = .7; this.vy = 0; } }
    const tx = LX[this.lane], px = P.position.x; P.position.x += (tx - px) * Math.min(1, dt * 14); P.rotation.z = (px - tx) * .14; P.position.y = this.py; this.pring.rotation.z += dt * 5; this.body.rotation.y += dt * .6;
    if (this.state === 'idle' || this.state === 'over') P.position.y = .7 + Math.sin(this.sceneT * 2.4) * .12;
    const cam = this.camera; cam.position.x += (P.position.x * .45 - cam.position.x) * Math.min(1, dt * 4); cam.position.y = 3.4 + (this.shake > 0 ? (Math.random() - .5) * this.shake * 1.6 : 0); this.shake = Math.max(0, this.shake - dt); cam.lookAt(P.position.x * .2, 1, -10);
    if (playing) { this.speed = Math.min(32, this.speed + dt * .35); this.score += sp * dt * .5; this.spawnD -= sp * dt;
      if (this.spawnD <= 0) { this.spawnRow(); this.spawnD = 14 + Math.random() * 10 - Math.min(6, this.speed * .1); }
      for (const o of this.obst) { const z = o.position.z; if (z > -1.3 && z < 1.3 && Math.abs(o.position.x - P.position.x) < 1.15 && (this.py - .7) < o.userData.h - .05) { this.die(); break; } }
      for (let i = this.rings.length - 1; i >= 0; i--) { const r = this.rings[i]; if (Math.abs(r.position.z) < 1.1 && Math.abs(r.position.x - P.position.x) < 1.2 && Math.abs(r.position.y - this.py) < 1.3) { this.scene.remove(r); this.rings.splice(i, 1); this.score += 10; } }
      hud.textContent = `${T('pgScore')} ${Math.floor(this.score)}   ·   ${T('pgBest')} ${this.best}`; }
    if (this.state === 'dying') { this.dying -= dt; if (this.dying <= 0) { this.state = 'over'; this.label(); } }
    this.renderer.render(this.scene, cam); },
};
addEventListener('keydown', e => { if (open && toys[cur] === run && run.key(e.key)) e.preventDefault();
  if (open && toys[cur] === memory && /^[1-4]$/.test(e.key) && e.target.tagName !== 'INPUT') { memory.down(+e.key - 1); e.preventDefault(); } });
{ let sx = 0, sy = 0; glc.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; }); glc.addEventListener('pointerup', e => run.swipe(e.clientX - sx, e.clientY - sy)); }

/* ---------- 6. The 3310: a brick phone you can turn, take apart and see as a blueprint. It plays Snake II on an 84 × 48 screen ---------- */
const pkc = $('#pgPK'), PW = 84, PH = 48, SS = 3;
const pocket = { gl: true, pk: true, ready: false, loading: false, mode: 'view', st: 'idle', sel: 0, best: 0, rx: 0, ry: 0, drag: null, last: 0, k: 0, xk: 0, zoom: 1,
  setup() { try { this.best = +localStorage.getItem('snakeBest') || 0; } catch (e) {}
    this.mb = ['play', 'apart', 'xray'].map(m => { const b = btn('pk_' + m, () => this.setMode(this.mode === m ? 'view' : m)); b.dataset.m = m; return b; }); this.mark();
    const cvEl = pkc.parentElement, back = document.createElement('button'); back.type = 'button'; back.className = 'pg-btn pk-back'; back.textContent = T('pk_back'); cvEl.appendChild(back);
    const full = on => { cvEl.classList.toggle('full', on); this.nat = false; const R = cvEl.requestFullscreen || cvEl.webkitRequestFullscreen;
      if (on && R) { try { Promise.resolve(R.call(cvEl)).then(() => { this.nat = true; }).catch(() => {}); } catch (e) {} } else if (!on && document.fullscreenElement) document.exitFullscreen(); setTimeout(size, 80); this.full = on; };
    btn('pk_full', () => full(!this.full)).classList.add('pk-z'); back.addEventListener('click', () => full(false));
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && this.nat && this.full) full(false); });
    hud.textContent = T('pkKeys'); this.hudSt = null;
    const go = () => (document.fonts && document.fonts.load ? Promise.all([document.fonts.load('400 20px "Jersey 10"'), document.fonts.load('800 20px Archivo')]).catch(() => {}) : Promise.resolve()).then(() => { if (toys[cur] === this && open) this.build(); });
    if (window.THREE) return go(); if (this.loading) return; this.loading = true;
    const s = document.createElement('script'); s.src = 'assets/vendor/three.min.js';
    s.onload = go; s.onerror = () => { msg.textContent = T('pgNoGL'); }; document.head.appendChild(s); },
  leave() { pkc.style.cursor = ''; },
  setMode(m) { this.mode = m; this.mark(); this.zoom = 1; this.free = false; this.rx = ((this.rx + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; this.ry = ((this.ry + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; },
  mark() { (this.mb || []).forEach(b => b.classList.toggle('on', b.dataset.m === this.mode)); },
  resize() { if (!this.ready) return; const cw = pkc.clientWidth, ch = pkc.clientHeight; if (!cw || !ch) return; this.cw = cw; this.ch = ch; this.r.setSize(cw, ch, false); this.cam.aspect = cw / ch; this.cam.updateProjectionMatrix(); this.fit = Math.max(13, 2.2 / (Math.tan(16 * Math.PI / 180) * (cw / ch))); },

  build() { if (this.ready) return this.resize(); const T3 = window.THREE;
    try { this.r = new T3.WebGLRenderer({ canvas: pkc, antialias: true, alpha: true }); } catch (e) { msg.textContent = T('pgNoGL'); return; }
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setClearColor(0x000000, 0);
    const sc = this.scene = new T3.Scene(); this.cam = new T3.PerspectiveCamera(32, 1, .1, 100); this.cam.position.set(0, 0, 13);
    sc.add(new T3.HemisphereLight(0xffffff, 0x2e3236, 1)); const dl = new T3.DirectionalLight(0xffffff, .8); dl.position.set(4, 6, 8); sc.add(dl);
    const dl2 = new T3.DirectionalLight(0xffffff, .35); dl2.position.set(-5, -2, 3); sc.add(dl2); const dl3 = new T3.DirectionalLight(0xffffff, .55); dl3.position.set(2, 4, -7); sc.add(dl3);   /* a rim light so the gloss shows on the back too */
    this.grid = new T3.GridHelper(30, 60, 0xffffff, 0xffffff); this.grid.rotation.x = Math.PI / 2; this.grid.position.z = -3.5; this.grid.material.transparent = true; this.grid.material.opacity = 0; sc.add(this.grid);
    const dev = this.dev = new T3.Group(); sc.add(dev); this.parts = []; this.keys = [];
    /* the outline of the phone: rounded top, a slight waist, a wider rounded bottom */
    const body = (sx, sy) => { const s = new T3.Shape(), p = (x, y) => [x * sx, y * sy];
      s.moveTo(...p(0, -2.8)); s.bezierCurveTo(...p(.85, -2.8), ...p(1.24, -2.72), ...p(1.24, -2.05)); s.bezierCurveTo(...p(1.24, -.9), ...p(1.08, .3), ...p(1.1, 1.65));
      s.bezierCurveTo(...p(1.12, 2.62), ...p(.8, 2.8), ...p(0, 2.8)); s.bezierCurveTo(...p(-.8, 2.8), ...p(-1.12, 2.62), ...p(-1.1, 1.65));
      s.bezierCurveTo(...p(-1.08, .3), ...p(-1.24, -.9), ...p(-1.24, -2.05)); s.bezierCurveTo(...p(-1.24, -2.72), ...p(-.85, -2.8), ...p(0, -2.8)); return s; };
    const ext = (shape, d, bev) => { const g = new T3.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * .8, bevelSegments: 4, curveSegments: 18 }); g.translate(0, 0, -d / 2); return g; };
    const rr = (bw, bh, r) => { const s = new T3.Shape(), x = -bw / 2, y = -bh / 2; s.moveTo(x + r, y); s.lineTo(x + bw - r, y); s.quadraticCurveTo(x + bw, y, x + bw, y + r); s.lineTo(x + bw, y + bh - r); s.quadraticCurveTo(x + bw, y + bh, x + bw - r, y + bh); s.lineTo(x + r, y + bh); s.quadraticCurveTo(x, y + bh, x, y + bh - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
    const mat = (c, o) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: .08 }, o || {}));
    const part = (geo, m, pos, off, name, parent) => { const me = new T3.Mesh(geo, m); me.position.set(pos[0], pos[1], pos[2]);
      const e = new T3.LineSegments(new T3.EdgesGeometry(geo, 28), new T3.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); me.add(e);
      me.userData = { home: me.position.clone(), off: new T3.Vector3(off[0], off[1], off[2]), edge: e, name, tr: !!m.transparent }; (parent || dev).add(me); this.parts.push(me); return me; };
    const tex = (cw, ch, draw) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; draw(c.getContext('2d'), cw, ch); const t = new T3.CanvasTexture(c); t.anisotropy = 4; return t; };
    const grey = '#273043', dark = '#2f3337', silver = '#cfd4d8';
    part(new T3.BoxGeometry(1.8, 2.3, .26), new T3.MeshStandardMaterial({ map: tex(256, 320, (x, W, H) => { x.fillStyle = '#26292c'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8e4da'; x.font = '800 34px Archivo, sans-serif'; x.textAlign = 'center';
      x.fillText('esl.am', W / 2, 90); x.font = '400 20px "JetBrains Mono", monospace'; x.fillText('Li-ion · 900 mAh', W / 2, 140); x.fillText('3.6 V', W / 2, 172); x.fillRect(40, 220, W - 80, 2); x.fillText('ESLAM ELSHAMY', W / 2, 260); }), roughness: .6 }), [0, -1, -.12], [0, 0, -1.7]);   /* the battery */
    const pcb = part(ext(body(.9, .94), .04, .01), mat(`rgb(${col.blue})`, { roughness: .4 }), [0, 0, .02], [0, 0, -.8]);                 /* the board */
    [[0, 1.3, .9, .5], [-.4, .2, .5, .4], [.45, .3, .4, .4], [0, -1.6, 1, .3]].forEach(q => { const ch = new T3.Mesh(new T3.BoxGeometry(q[2], q[3], .08), mat('#151515')); ch.position.set(q[0], q[1], .07); pcb.add(ch); });
    const sc2 = document.createElement('canvas'); sc2.width = PW * SS; sc2.height = PH * SS; this.sx = sc2.getContext('2d'); this.stex = new T3.CanvasTexture(sc2);
    /* the hand-built phone, used only if the real model can't be loaded */
    const proc = () => {
    part(ext(body(1, 1), .28, .22), mat(grey, { roughness: .5 }), [0, 0, -.3], [0, 0, -2.6]);                                                  /* the back cover */
    part(ext(body(.95, .97), .14, .03), mat('#1d1f22'), [0, 0, .14], [0, 0, 0]);                                                         /* the inner frame */
    /* the front cover with its screen window */
    part(ext(body(1, 1), .1, .14), mat(grey, { roughness: .45 }), [0, 0, .3], [0, 0, 1.1]);
    part(new T3.ExtrudeGeometry(rr(1.72, 1.42, .2), { depth: .04, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }), mat(dark, { roughness: .3 }), [0, 1.25, .45], [0, 0, 1.5]);
    this.lcd = part(new T3.PlaneGeometry(1.5, 1.08), new T3.MeshBasicMaterial({ map: this.stex }), [0, 1.24, .515], [0, 0, 2.6]);            /* the screen */
    part(new T3.PlaneGeometry(.7, .16), new T3.MeshBasicMaterial({ map: tex(256, 64, (x, W, H) => { x.fillStyle = '#e9ecee'; x.font = '800 40px Archivo, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('esl.am', W / 2, H / 2 + 2); }), transparent: true }), [0, 2.17, .49], [0, 0, 1.1]);
    [-.18, -.06, .06, .18].forEach(x => part(new T3.CylinderGeometry(.025, .025, .04, 10).rotateX(Math.PI / 2), mat('#222'), [x, 2.47, .47], [0, 0, 1.1]));   /* the earpiece */
    /* keys: the oval Navi key, C, the rocker, and the twelve-key pad, each with its label */
    const kmat = mat(silver, { roughness: .35 }), label = t => new T3.MeshBasicMaterial({ map: tex(96, 48, (x, W, H) => { x.fillStyle = '#2b2f33'; x.font = '400 30px Readex Pro, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, W / 2, H / 2 + 2); }), transparent: true });
    const key = (name, x, y, kw, kh, rot, m, txt) => { const g = new T3.CylinderGeometry(.5, .5, .12, 32); g.rotateX(Math.PI / 2); g.scale(kw, kh, 1); const k = part(g, m || kmat, [x, y, .49], [0, 0, 2.1], name); k.rotation.z = rot || 0;
      if (txt) { const l = new T3.Mesh(new T3.PlaneGeometry(kw * .7, kh * .62), label(txt)); l.position.z = .065; k.add(l); } this.keys.push(k); return k; };
    key('nav', 0, .22, 1.05, .34, 0, mat('#a9bfd3', { roughness: .3 }));
    key('c', -.78, .06, .46, .22, -.35, kmat, 'C'); key('up', .7, .2, .42, .2, .3, kmat, '▲'); key('down', .82, -.07, .42, .2, .3, kmat, '▼');
    [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['*', '0', '#']].forEach((row, r) => row.forEach((t, c) => key(t, (c - 1) * .62, -.5 - r * .46, .5, .3, (c - 1) * -.08, kmat, t)));
    };
    this.parts[0].userData.inner = this.parts[1].userData.inner = true;   /* battery and board: only seen when the phone is taken apart */
    const fin = () => { this.ray = new T3.Raycaster(); this.ready = true; this.resize(); this.bindPtr(); this.last = performance.now() / 1000; };
    /* the phone ships as a small packed file (tools/lib/pack-model.js); the OBJ is only the source */
    const unpack = buf => { const dv = new DataView(buf), hl = dv.getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), al = n => n + (4 - n % 4) % 4, grp = new T3.Group(); let o = al(4 + hl);
      meta.forEach(m => { const q = new Uint16Array(buf, o, m.v * 3); o += al(m.v * 6); const nn = new Int8Array(buf, o, m.v * 3); o += al(m.v * 3); const d = m.big ? new Int32Array(buf, o, m.i) : new Int16Array(buf, o, m.i); o += al(m.i * (m.big ? 4 : 2));
        const P = new Float32Array(m.v * 3), N = new Float32Array(m.v * 3); for (let i = 0; i < m.v * 3; i++) { const k = i % 3; P[i] = m.min[k] + q[i] / 65535 * (m.max[k] - m.min[k]); N[i] = nn[i] / 127; }
        const idx = m.big ? new Uint32Array(m.i) : new Uint16Array(m.i); let a = 0; for (let i = 0; i < m.i; i++) { a = m.big ? a + d[i] : (a + d[i]) & 65535; idx[i] = a; }
        const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.BufferAttribute(P, 3)); if (m.n) geo.setAttribute('normal', new T3.BufferAttribute(N, 3)); geo.setIndex(new T3.BufferAttribute(idx, 1));
        const me = new T3.Mesh(geo, new T3.MeshStandardMaterial()); me.name = m.name; grp.add(me); }); return grp; };
    const packed = () => fetch('assets/nokia3310.bin').then(r => { if (!r.ok) throw new Error('no packed model'); return r.arrayBuffer(); }).then(b => { this.model(T3, unpack(b), part, mat, tex); fin(); });
    const real = () => fetch('assets/nokia3310.obj').then(r => { if (!r.ok) throw new Error('no model'); return r.text(); }).then(src => { this.model(T3, new T3.OBJLoader().parse(src), part, mat, tex); fin(); }).catch(() => { proc(); fin(); });
    packed().catch(() => { if (T3.OBJLoader) real(); else { const s = document.createElement('script'); s.src = 'assets/vendor/OBJLoader.js'; s.onload = real; s.onerror = () => { proc(); fin(); }; document.head.appendChild(s); } }); },

  /* the real 3310: the model is in metres, lying on its back with the top towards -z; stand it up and scale it to the scene */
  model(T3, root, part, mat, tex) { const S = 29.3, g = new T3.Group(); this.focusY = .68; g.rotation.x = Math.PI / 2; g.scale.setScalar(S); g.position.set(0, -.0805 * S, -.015 * S); this.dev.add(g);
    /* almost matte, like the real phone's soft-touch plastic: no clear coat, rough keys, only a faint sheen on the chrome */
    const M = { housing: mat('#29324a', { roughness: .84, metalness: .02 }), face: mat('#c4c9cd', { roughness: .66, metalness: .12 }), trim: mat('#121212', { roughness: .8 }), chrome: mat('#d6dadd', { metalness: .55, roughness: .5 }),
      gold: mat('#c9952b', { metalness: .6, roughness: .55 }), frame: mat('#1b1d20', { roughness: .85 }), key: mat('#e4e7ea', { roughness: .7, metalness: .04 }), nav: mat('#eceef0', { roughness: .66, metalness: .04 }), side: mat('#c2c7cc', { roughness: .7, metalness: .06 }) };
    M.backbadge = M.trim;
    const lc = document.createElement('canvas'); lc.width = 520; lc.height = 300; this.lx = lc.getContext('2d'); this.ltex = new T3.CanvasTexture(lc); this.ltex.anisotropy = 4; M.lens = new T3.MeshBasicMaterial({ map: this.ltex });
    const OFF = { housing: -2.6, gold: -2.6, backbadge: -2.6, frame: -.25, face: 1.1, trim: 1.1, lens: 1.75, chrome: 2.2 }, KEY = { star: '*', hash: '#' };
    const SUB = { 1: 'oo', 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz', 0: '⎵', '*': '+', '#': '⇧' }, INK = '#1d2638';
    const decal = (w, h, draw) => new T3.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, map: tex(w, h, draw) });
    /* the key faces, set like the real ones: a bold figure with its letters beside it (letters lead on the right-hand column) */
    const face = (t, s, right) => decal(192, 96, (x, W, H) => { x.fillStyle = INK; x.textBaseline = 'alphabetic'; const fs = /[*#]/.test(t) ? 62 : 54;
      if (!s) { x.font = `400 ${fs}px Readex Pro, sans-serif`; x.textAlign = 'center'; x.fillText(t, W / 2, H * .72); return; }
      x.font = `400 ${fs}px Readex Pro, sans-serif`; const tw = x.measureText(t).width; x.font = '400 30px Readex Pro, sans-serif'; const sw = x.measureText(s).width, gap = 4, x0 = (W - tw - sw - gap) / 2;
      if (right) { x.fillText(s, x0, H * .8); x.font = `400 ${fs}px Readex Pro, sans-serif`; x.fillText(t, x0 + sw + gap, H * .62); }
      else { x.font = `400 ${fs}px Readex Pro, sans-serif`; x.fillText(t, x0, H * .62); x.font = '400 30px Readex Pro, sans-serif'; x.fillText(s, x0 + tw + gap, H * .8); } });
    /* the esl.am badge, its letters filling the black plate */
    const badge = () => decal(512, 128, (x, W, H) => { x.fillStyle = '#0b0b0b'; x.beginPath(); x.moveTo(14, 0); x.lineTo(W - 14, 0); x.quadraticCurveTo(W, 0, W, 14); x.lineTo(W, H - 14); x.quadraticCurveTo(W, H, W - 14, H); x.lineTo(14, H); x.quadraticCurveTo(0, H, 0, H - 14); x.lineTo(0, 14); x.quadraticCurveTo(0, 0, 14, 0); x.fill();
      x.fillStyle = '#f4f4f2'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 100px Archivo, sans-serif'; const k = Math.min(W * .84 / x.measureText('esl.am').width, 1.05); x.font = `800 ${Math.round(100 * k)}px Archivo, sans-serif`; x.fillText('esl.am', W / 2, H / 2 + 4); });
    const meshes = []; root.traverse(o => { if (o.isMesh) meshes.push(o); });
    meshes.forEach(o => { const raw = o.name, [n, a] = raw.split('@'), ang = +a || 0, geo = o.geometry; if (!geo.attributes.normal) geo.computeVertexNormals(); geo.computeBoundingBox(); const bb = geo.boundingBox;
      if (n === 'lens') { const p = geo.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + .0371) / .0742; uv[i * 2 + 1] = (p.getZ(i) + .0847) / -.0428; } geo.setAttribute('uv', new T3.BufferAttribute(uv, 2)); }
      const key = n.indexOf('key_') === 0, id = key ? (KEY[n.slice(4)] || n.slice(4)) : null;
      const me = part(geo, key ? (id === 'nav' ? M.nav : id === 'c' || id === 'rock' ? M.side : M.key) : (M[n] || M.housing), [0, 0, 0], [0, (key ? 2.2 : OFF[n] || 0) / S, 0], id, g);
      if (n === 'trim') { const b = new T3.Mesh(new T3.PlaneGeometry(.0246, .0059), badge()); b.rotation.x = -Math.PI / 2; b.position.set(0, .03428, -.1396); me.add(b); }
      if (n === 'backbadge') { const q = geo.attributes.position, uv = new Float32Array(q.count * 2), bw = bb.max.x - bb.min.x, bh = bb.max.z - bb.min.z;
        for (let i = 0; i < q.count; i++) { uv[i * 2] = (bb.max.x - q.getX(i)) / bw; uv[i * 2 + 1] = (bb.max.z - q.getZ(i)) / bh; } geo.setAttribute('uv', new T3.BufferAttribute(uv, 2));
        me.material = new T3.MeshStandardMaterial({ map: badge().map, roughness: .3, metalness: .1 }); }
      if (!key) return;
      me.userData.m = true; me.userData.cz = (bb.min.z + bb.max.z) / 2; this.keys.push(me);
      /* the key's own size along its tilt, so the face sits square on it */
      const p = geo.attributes.position, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, ca = Math.cos(-ang), sa = Math.sin(-ang); let hw = 0, hh = 0;
      for (let i = 0; i < p.count; i++) { const dx = p.getX(i) - cx, dz = p.getZ(i) - cz; hw = Math.max(hw, Math.abs(dx * ca + dz * sa)); hh = Math.max(hh, Math.abs(-dx * sa + dz * ca)); }
      let l = null;
      if (/^[0-9*#]$/.test(id)) l = new T3.Mesh(new T3.PlaneGeometry(hw * 1.7, hh * 1.7), face(id, SUB[id], cx > .01));
      else if (id === 'nav') l = new T3.Mesh(new T3.PlaneGeometry(hw * 1.5, hh * 1.4), decal(256, 64, (x, W, H) => { x.strokeStyle = '#2f8fe6'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(W * .3, H * .38); x.quadraticCurveTo(W / 2, H * .72, W * .7, H * .38); x.stroke(); }));
      else if (id === 'c') l = new T3.Mesh(new T3.PlaneGeometry(hw * 1.1, hh * 1.4), decal(96, 96, (x, W, H) => { x.strokeStyle = INK; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.arc(W * .58, H / 2, W * .2, Math.PI * .62, Math.PI * 1.38); x.stroke(); }));
      else if (id === 'rock') l = new T3.Mesh(new T3.PlaneGeometry(hw * 1.2, hh * 1.4), decal(128, 96, (x, W, H) => { x.strokeStyle = INK; x.lineWidth = 6; x.lineCap = 'round';
        x.beginPath(); x.moveTo(W * .58, H * .3); x.lineTo(W * .72, H * .3); x.lineTo(W * .78, H * .42); x.stroke(); x.beginPath(); x.moveTo(W * .3, H * .58); x.lineTo(W * .34, H * .7); x.lineTo(W * .46, H * .7); x.stroke(); }));
      if (l) { l.rotation.set(-Math.PI / 2, 0, ang); l.position.set(cx, bb.max.y + .00012, cz); me.add(l); } }); },
  /* the lens: a dark border with the mark where the badge would be, and the green display in its middle */
  lens() { const x = this.lx, W = 520, H = 300; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3d4247'); g.addColorStop(1, '#2b2f33'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.beginPath(); x.moveTo(52, 0); x.lineTo(468, 0); x.lineTo(468, 270); x.quadraticCurveTo(468, 298, 440, 298); x.lineTo(80, 298); x.quadraticCurveTo(52, 298, 52, 270); x.closePath(); x.clip();   /* the display fills the whole window */
    x.fillStyle = '#9ccfa6'; x.fillRect(52, 0, 416, 300); x.drawImage(this.sx.canvas, 60, 40, 400, 229); const v = x.createRadialGradient(W / 2, 166, 80, W / 2, 166, 280); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,40,10,.22)'); x.fillStyle = v; x.fillRect(52, 0, 416, 300); x.restore();
    const s = x.createLinearGradient(0, 0, W, H); s.addColorStop(0, 'rgba(255,255,255,.08)'); s.addColorStop(.45, 'rgba(255,255,255,0)'); x.fillStyle = s; x.fillRect(0, 0, W, H); this.ltex.needsUpdate = true; },

  /* ---- input ---- */
  bindPtr() { const ndc = e => { const r = pkc.getBoundingClientRect(); return new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); };
    const hit = e => { this.ray.setFromCamera(ndc(e), this.cam); const h = this.ray.intersectObjects(this.keys, true).find(h => h.object.isMesh && !h.object.isLineSegments);   /* only key surfaces count, never the hidden blueprint outlines */ if (!h) return null; let o = h.object; while (o && !(o.userData && o.userData.name)) o = o.parent; if (!o) return null;
      let n = o.userData.name; if (n === 'rock') n = o.worldToLocal(h.point.clone()).z < o.userData.cz ? 'up' : 'down'; return { o, n }; };
    pkc.addEventListener('pointerdown', e => { const r = hit(e); if (r) return this.press(r.n, r.o); this.drag = { x: e.clientX, y: e.clientY, rx: this.rx, ry: this.ry }; pkc.setPointerCapture(e.pointerId); });
    pkc.addEventListener('pointermove', e => { const r = pkc.getBoundingClientRect(); this.px = (e.clientX - r.left) / r.width - .5; this.py = (e.clientY - r.top) / r.height - .5;
      if (this.drag) { this.ry = this.drag.ry + (e.clientX - this.drag.x) * .01; this.rx = this.drag.rx + (e.clientY - this.drag.y) * .01; if (Math.abs(e.clientX - this.drag.x) + Math.abs(e.clientY - this.drag.y) > 4) this.free = true; } else pkc.style.cursor = hit(e) ? 'pointer' : 'grab'; });
    pkc.addEventListener('pointerup', () => { this.drag = null; });
    pkc.addEventListener('wheel', e => { e.preventDefault(); this.zoom = clamp(this.zoom * Math.exp(e.deltaY * .0012), .3, 2.2); }, { passive: false });
    const tp = new Map(), gap = () => { const [a, b] = [...tp.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }; let pin = 0;     /* two fingers: pinch to zoom */
    pkc.addEventListener('pointerdown', e => { tp.set(e.pointerId, [e.clientX, e.clientY]); if (tp.size === 2) { pin = gap(); this.drag = null; } }, true);
    pkc.addEventListener('pointermove', e => { if (!tp.has(e.pointerId)) return; tp.set(e.pointerId, [e.clientX, e.clientY]); if (tp.size === 2 && pin) { const d = gap(); this.zoom = clamp(this.zoom * pin / d, .3, 2.2); pin = d; e.stopImmediatePropagation(); } }, true);
    ['pointerup', 'pointercancel'].forEach(t => pkc.addEventListener(t, e => { tp.delete(e.pointerId); if (tp.size < 2) pin = 0; }, true));
    addEventListener('keydown', e => { if (!open || toys[cur] !== this || e.target.tagName === 'INPUT') return;
      if (this.st === 'msg' && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.length === 1 && true) { e.preventDefault(); e.stopPropagation(); const m = this.mt; if (m.text.length < 160) { m.text += e.key; m.k = null; } this.beep(); return; }
      if (e.key === 'Escape' && this.full) { e.preventDefault(); e.stopPropagation(); pkc.parentElement.querySelector('.pk-back').click(); return; }
      if (this.st === 'msg' && /^Arrow/.test(e.key)) return;
      const m = { ArrowUp: '2', ArrowDown: '8', ArrowLeft: '4', ArrowRight: '6', Enter: 'nav', ' ': 'nav', Backspace: 'c', Escape: null, z: 'nav', x: 'c' }[e.key] || (/^[0-9*#]$/.test(e.key) ? e.key : null);
      if (!m) return; e.preventDefault(); e.stopPropagation(); this.press(m); }); },
  sendMsg() { const m = this.mt, text = m.text.trim(); if (!text) { this.st = 'menu'; return; }
    let last = 0; try { last = +localStorage.getItem('lastSend') || 0; } catch (e) {}
    if (Date.now() - last < 30000) { this.st = 'sent'; this.note = 'Wait a bit|then retry'; return; }
    this.st = 'sent'; this.note = 'Sending...'; this.busy = true; this.ab = new AbortController(); const done = t => { this.note = t; this.busy = false; this.tm = 0; }, FU = (window.SITE && SITE.formEndpoint) || '';
    const mail = () => { location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Message from the 3310') + '&body=' + encodeURIComponent(text); m.text = ''; done('Opening|your mail|app'); };
    if (!FU) { this.tm = setTimeout(mail, 1200); return; }
    const fd = new FormData(); fd.append('message', text); fd.append('subject', 'Message from the 3310'); Object.entries(SITE.formExtra || {}).forEach(([k, v]) => fd.append(k, v));
    fetch(FU, { method: 'POST', body: fd, headers: { Accept: 'application/json' }, signal: this.ab.signal }).then(r => { if (!r.ok) throw 0; try { localStorage.setItem('lastSend', String(Date.now())); } catch (e) {} m.text = ''; done('Sent!'); }).catch(e => { if (e && e.name === 'AbortError') return; this.tm = setTimeout(mail, 800); }); },
  cancelSend() { clearTimeout(this.tm); this.tm = 0; try { this.ab.abort(); } catch (e) {} this.busy = false; this.st = 'msg'; },
  beep() { try { const A = this.ac || (this.ac = new (window.AudioContext || window.webkitAudioContext)()), o = A.createOscillator(), g = A.createGain(); o.type = 'square'; o.frequency.value = 1760; g.gain.value = .025; o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + .045); } catch (e) {} },
  press(n, mesh) { const k = mesh || this.keys.find(k => k.userData.name === n); if (k) { const ax = k.userData.m ? 'y' : 'z', d = k.userData.m ? .0011 : .05; k.position[ax] -= d; setTimeout(() => k.position[ax] += d, 120); } this.beep();
    const s = this.st, up = n === 'up' || n === '2', dn = n === 'down' || n === '8', ok = n === 'nav' || n === '5';
    if (this.press2(s, n, up, dn, ok)) return;
    if (s === 'idle') { if (/^[0-9*#]$/.test(n)) { this.dial = ((this.dial || '') + n).slice(-14);
        if (this.dial.endsWith('2411#')) { this.dial = ''; this.st = 'secret'; this.t0 = performance.now(); this.unlocked = true; try { localStorage.setItem('secret3310', '1'); } catch (e) {} this.jingle(); } return; } if (n === 'c') { this.dial = (this.dial || '').slice(0, -1); return; }
      if (n === 'nav') { if (this.dial) { this.dial = ''; return; } this.st = 'menu'; this.sel = 0; } return; }
    if (s === 'menu') { const L = this.items(), N = L.length; if (up) this.sel = (this.sel + N - 1) % N; if (dn) this.sel = (this.sel + 1) % N; if (n === 'c') this.st = 'idle'; if (ok) this.start(L[this.sel][1]); return; }
    if (s === 'info') { if (n === 'c' || ok) this.st = 'menu'; return; }
    if (s === 'sent') { if (this.busy) { if (ok || n === 'c') this.cancelSend(); return; } if (ok || n === 'c') this.st = this.note === 'Sent!' ? 'idle' : this.note === 'Wait a bit|then retry' ? 'msg' : 'menu'; return; }
    if (s === 'msg') { const m = this.mt, MAP = { '2': 'abc2', '3': 'def3', '4': 'ghi4', '5': 'jkl5', '6': 'mno6', '7': 'pqrs7', '8': 'tuv8', '9': 'wxyz9', '0': ' 0', '1': '.,?!1' };
      if (ok) return this.sendMsg(); if (n === 'c') { if (m.text) { m.text = m.text.slice(0, -1); m.k = null; } else this.st = 'menu'; return; }
      if (n === 'up' || n === 'down') return;
      if (MAP[n]) { const now = performance.now(); if (m.k === n && now - m.t < 900 && m.text) { const ch = MAP[n]; m.i = (m.i + 1) % ch.length; m.text = m.text.slice(0, -1) + ch[m.i]; } else if (m.text.length < 160) { m.k = n; m.i = 0; m.text += MAP[n][0]; } m.t = now; } return; }
    if (s === 'secret') { if (ok) this.start('impact'); if (n === 'c') this.st = 'idle'; return; }
    if (s === 'impact') { const g = this.im; if (n === 'c') { this.st = 'menu'; return; } if (g.over) { if (ok) this.start('impact'); return; } if (up) g.ty = Math.max(11, g.ty - 4); if (dn) g.ty = Math.min(PH - 8, g.ty + 4); if (ok) this.shoot(); return; }
    if (s === 'snake') { const g = this.sn; if (n === 'c') { this.st = 'menu'; return; } if (g.over) { if (ok) this.start('snake'); return; }
      const d = { '2': [0, -1], up: [0, -1], '8': [0, 1], down: [0, 1], '4': [-1, 0], '6': [1, 0] }[n]; if (d && !(d[0] === -g.dir[0] && d[1] === -g.dir[1])) g.next = d; return; }
    if (s === 'stack') { if (n === 'c') { this.st = 'menu'; return; } if (ok || n === '5') this.tw.over ? this.start('stack') : this.drop(); } },

  /* ---- games ---- */
  items() { if (this.unlocked == null) { try { this.unlocked = localStorage.getItem('secret3310') === '1'; } catch (e) { this.unlocked = false; } }
    return [['Snake II', 'snake'], ['Runner', 'runner'], ['Stack', 'stack'], ['Messages', 'msg'], ['Info', 'info']].concat(this.unlocked ? [['Impact *', 'impact']] : []); },
  /* a rising little tune when the secret opens */
  jingle() { try { const A = this.ac || (this.ac = new (window.AudioContext || window.webkitAudioContext)()); [1047, 1319, 1568, 2093, 1568, 2093].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + i * .11;
      o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.03, t); g.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + .11); }); } catch (e) {} },
  shoot() { const g = this.im; if (g.shots.length < 4) g.shots.push({ x: 11, y: g.y + 2 }); },
  start(g) { this.st = g; if (this.start2(g)) return;
    if (g === 'msg') this.mt = { text: this.mt && this.mt.text || '', k: null, i: 0, t: 0 };
    if (g === 'impact') { let best = 0; try { best = +localStorage.getItem('impactBest') || 0; } catch (e) {} this.im = { y: 26, ty: 26, shots: [], foes: [], booms: [], stars: Array.from({ length: 14 }, () => ({ x: Math.random() * PW, y: 11 + Math.random() * (PH - 12), s: 6 + Math.random() * 14 })), lives: 3, score: 0, best, t: 0, fire: 0, spawn: 1, hurt: 0, over: false }; }
    if (g === 'snake') { this.sn = { body: [[6, 4], [5, 4], [4, 4], [3, 4]], dir: [1, 0], next: [1, 0], food: null, score: 0, t: 0, step: .17, over: false }; this.food(); }
    if (g === 'stack') this.tw = { blocks: [{ x: 27, w: 30 }], c: { x: 0, w: 30, dir: 1, sp: 26 }, over: false, scroll: 0 }; },
  food() { const g = this.sn, C = 20, R = 9; let f; do f = [Math.random() * C | 0, Math.random() * R | 0]; while (g.body.some(b => b[0] === f[0] && b[1] === f[1])); g.food = f; },
  tick(dt) { const g = this.sn; if (g.over) return; g.t += dt; if (g.t < g.step) return; g.t = 0; g.dir = g.next;
    const hd = [g.body[0][0] + g.dir[0], g.body[0][1] + g.dir[1]];
    if (hd[0] < 0 || hd[1] < 0 || hd[0] >= 20 || hd[1] >= 9 || g.body.some(b => b[0] === hd[0] && b[1] === hd[1])) { g.over = true; if (g.score > this.best) { this.best = g.score; try { localStorage.setItem('snakeBest', g.score); } catch (e) {} } return; }
    g.body.unshift(hd); if (hd[0] === g.food[0] && hd[1] === g.food[1]) { g.score += 7; g.step = Math.max(.07, g.step - .006); this.food(); } else g.body.pop(); },
  drop() { const t = this.tw, top = t.blocks[t.blocks.length - 1], c = t.c; let l = Math.max(c.x, top.x), r = Math.min(c.x + c.w, top.x + top.w);
    if (Math.abs(c.x - top.x) < 1.5) { l = top.x; r = top.x + top.w; }
    if (r - l < 1) { t.over = true; return; } t.blocks.push({ x: l, w: r - l }); t.c = { x: c.dir > 0 ? 0 : PW - (r - l), w: r - l, dir: -c.dir, sp: Math.min(80, c.sp + 4) }; },

  /* ---- the screen, at 84 × 48 ---- */
  drawScreen(t, dt) { const x = this.sx, BG = '#9ccfa6', I = '#15241a'; x.setTransform(SS, 0, 0, SS, 0, 0); x.imageSmoothingEnabled = false;
    x.fillStyle = BG; x.fillRect(0, 0, PW, PH); x.fillStyle = I; x.textBaseline = 'alphabetic';
    const txt = (s, X, Y, sz, al) => { x.font = `400 ${(sz || 7) * 1.55}px "Jersey 10", monospace`; x.textAlign = al || 'left'; x.fillText(s, X, Y); };
    const s = this.st;
    if (s === 'idle') { [4, 3, 2, 2, 1].forEach((bw, i) => { x.fillRect(1, 2 + i * 7, bw, 5); x.fillRect(PW - 1 - bw, 2 + i * 7, bw, 5); });                /* signal and battery, top to bottom */
      x.fillRect(1, 38, 3, 1); x.fillRect(2, 38, 1, 4); x.fillRect(PW - 4, 37, 3, 5); x.fillStyle = BG; x.fillRect(PW - 3, 38, 1, 3); x.fillStyle = I;      /* antenna, battery */
      if (this.dial) { const d = this.dial; txt(d, PW - 6, 30, d.length > 9 ? 8 : 11, 'right'); txt('Clear', PW / 2, 44, 8, 'center'); } else { const f = this._clk || (this._clk = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric', hour12: false })),
        q = Object.fromEntries(f.formatToParts(new Date()).map(o => [o.type, o.value]));
      txt(q.hour + (Math.floor(t) % 2 ? ' ' : ':') + q.minute, PW / 2, 21, 11, 'center'); txt(q.day + '.' + q.month + '.' + q.year, PW / 2, 31, 7, 'center'); txt('Menu', PW / 2, 44, 8, 'center'); } }   /* the time and date in Berlin, like the real phone */
    else if (s === 'menu') { txt('Menu', PW / 2, 8, 7, 'center'); x.fillRect(0, 10, PW, 1); const items = this.items().map(q => q[0]), N = items.length, V = 4, off = clamp(this.sel - V + 1, 0, Math.max(0, N - V)), sp = 8.6;
      items.slice(off, off + V).forEach((it, j) => { const i = off + j, y = 19.5 + j * sp; if (i === this.sel) { x.fillRect(2, y - 7, PW - (N > V ? 9 : 4), 9); x.fillStyle = BG; } txt(it, 6, y, 7); x.fillStyle = I; });
      if (N > V) { x.fillRect(PW - 3, 13, 1, PH - 15); const th = Math.max(5, (PH - 15) * V / N), ty = 13 + (PH - 15 - th) * off / (N - V); x.fillRect(PW - 4, Math.round(ty), 3, Math.round(th)); }
      txt(`${this.sel + 1}`, PW - 4, 8, 6, 'right'); }
    else if (s === 'msg') { const m = this.mt; txt('Write', 3, 8, 7); txt(String(160 - m.text.length), PW - 3, 8, 6, 'right'); x.fillRect(0, 10, PW, 1);
      const cur = Math.floor(t * 2) % 2 ? '_' : ' ', words = (m.text + cur).split(' '), lines = [''], W = PW - 6; x.font = `400 ${7 * 1.55}px "Jersey 10", monospace`;
      words.forEach(w => { while (x.measureText(w).width > W) { let k = w.length - 1; while (k > 1 && x.measureText(w.slice(0, k)).width > W) k--; if (lines[lines.length - 1]) lines.push(''); lines[lines.length - 1] = w.slice(0, k); lines.push(''); w = w.slice(k); }
        const t2 = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w; if (lines[lines.length - 1] && x.measureText(t2).width > W) lines.push(w); else lines[lines.length - 1] = t2; });
      lines.slice(-3).forEach((l, i) => txt(l, 3, 19 + i * 8, 7)); txt(m.text.trim() ? 'Send' : 'Back', PW / 2, 46, 7, 'center'); }
    else if (s === 'info') { txt('Info', 3, 8, 7); x.fillRect(0, 10, PW, 1); ['Eslam:', 'Thanks for', 'dropping by!', 'Say hello: info@', 'eslamshamy.com'].forEach((l, i) => txt(l, 3, 18 + i * 7, 6)); }
    else if (s === 'sent') { (this.note || '').split('|').forEach((l, i, a) => txt(l, PW / 2, 22 - (a.length - 1) * 4.5 + i * 9, 9, 'center')); if (this.busy) txt('Cancel', PW / 2, 46, 7, 'center'); }
    else if (s === 'snake') { const g = this.sn; this.tick(dt); txt(String(g.score).padStart(4, '0'), 2, 7, 7); txt(`HI ${this.best}`, PW - 2, 7, 6, 'right');
      x.strokeStyle = I; x.lineWidth = 1; x.strokeRect(1.5, 9.5, 81, 37);
      g.body.forEach(b => x.fillRect(2 + b[0] * 4, 10 + b[1] * 4, 3, 3));
      if (Math.floor(t * 4) % 2 || g.over) { const f = g.food; x.fillRect(2 + f[0] * 4 + 1, 10 + f[1] * 4, 1, 1); x.fillRect(2 + f[0] * 4, 10 + f[1] * 4 + 1, 3, 1); x.fillRect(2 + f[0] * 4 + 1, 10 + f[1] * 4 + 2, 1, 1); }
      if (g.over) { x.fillStyle = BG; x.fillRect(8, 16, 68, 24); x.fillStyle = I; x.strokeRect(8.5, 16.5, 67, 23); txt('Game over!', PW / 2, 25, 7, 'center'); txt(`Score ${g.score}`, PW / 2, 34, 6, 'center'); } }
    else if (s === 'stack') { const tw = this.tw, bh = 3, g0 = PH - 2;
      if (!tw.over) { const c = tw.c; c.x += c.dir * c.sp * dt; if (c.x < 0) { c.x = 0; c.dir = 1; } if (c.x + c.w > PW) { c.x = PW - c.w; c.dir = -1; } }
      const n = tw.blocks.length, want = Math.max(0, (n + 1) * bh - (PH - 14)); tw.scroll += (want - tw.scroll) * Math.min(1, dt * 6);
      tw.blocks.forEach((b, i) => { const y = g0 - (i + 1) * bh + tw.scroll; if (y < PH) x.fillRect(Math.round(b.x), Math.round(y), Math.round(b.w), bh - 1); });
      if (!tw.over) x.fillRect(Math.round(tw.c.x), Math.round(g0 - (n + 1) * bh + tw.scroll), Math.round(tw.c.w), bh - 1);
      x.fillStyle = BG; x.fillRect(0, 0, PW, 9); x.fillStyle = I; txt(`Floors ${n - 1}`, 2, 7, 7);
      if (tw.over) { x.fillStyle = BG; x.fillRect(10, 16, 64, 18); x.fillStyle = I; x.strokeRect(10.5, 16.5, 63, 17); txt('Topped out', PW / 2, 27, 7, 'center'); } }
    else if (s === 'secret') { const a = (performance.now() - this.t0) / 1000;     /* the reveal: a burst of stars, then the message */
      for (let i = 0; i < 18; i++) { const an = i / 18 * 6.283, r = Math.min(40, a * 70) * (.6 + (i % 3) * .2); x.fillRect(Math.round(PW / 2 + Math.cos(an + a) * r), Math.round(PH / 2 + Math.sin(an + a) * r * .55), 1, 1); }
      if (a > .5) { x.fillStyle = BG; x.fillRect(4, 9, PW - 8, 31); x.fillStyle = I; x.strokeRect(4.5, 9.5, PW - 9, 30); txt('* SECRET *', PW / 2, 17, 7, 'center'); txt('You unlocked a', PW / 2, 26, 6, 'center'); txt('secret game!', PW / 2, 34, 6, 'center');
        if (Math.floor(a * 2.5) % 2) txt('Play', PW / 2, 46, 7, 'center'); } }
    else if (s === 'impact') { this.impact(x, dt, txt, BG, I); }
    else if (this.GAMES2.includes(s)) this.draw2(s, x, t, dt, txt, BG, I);
    this.stex.needsUpdate = true; },
  /* Impact: a tiny side-scrolling shooter. Up and down to move, it fires on its own, 5 or Navi fires faster */
  impact(x, dt, txt, BG, I) { const g = this.im, spr = (rows, X, Y) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') x.fillRect(Math.round(X) + i, Math.round(Y) + j, 1, 1); }));
    const SHIP = ['##     ', '####   ', '#######', '####   ', '##     '], FOE = ['.###.', '##.##', '#####', '#.#.#'], FOE2 = ['#...#', '.###.', '##.##', '.#.#.'];
    if (!g.over) { g.t += dt; g.y += (g.ty - g.y) * Math.min(1, dt * 12); g.fire -= dt; if (g.fire <= 0) { this.shoot(); g.fire = .42; } g.hurt = Math.max(0, g.hurt - dt);
      g.spawn -= dt; if (g.spawn <= 0) { g.foes.push({ x: PW + 2, y: 11 + Math.random() * (PH - 16), v: 16 + Math.random() * 10 + Math.min(30, g.t * .8), w: Math.random() * 6.283, k: Math.random() < .5 }); g.spawn = Math.max(.45, 1.3 - g.t * .02); }
      g.shots.forEach(b => b.x += 90 * dt); g.shots = g.shots.filter(b => b.x < PW);
      g.foes.forEach(f => { f.x -= f.v * dt; f.w += dt * 3; f.y += Math.sin(f.w) * .25; }); g.foes = g.foes.filter(f => f.x > -6);
      g.foes = g.foes.filter(f => { const hit = g.shots.find(b => b.x > f.x - 1 && b.x < f.x + 5 && b.y > f.y - 1 && b.y < f.y + 4); if (hit) { hit.x = PW + 9; g.score += 5; g.booms.push({ x: f.x, y: f.y, t: 0 }); return false; }
        if (!g.hurt && f.x < 10 && f.x > 1 && Math.abs(f.y + 2 - (g.y + 2)) < 4) { g.lives--; g.hurt = 1.2; g.booms.push({ x: f.x, y: f.y, t: 0 }); if (g.lives <= 0) { g.over = true; if (g.score > g.best) { g.best = g.score; try { localStorage.setItem('impactBest', g.score); } catch (e) {} } } return false; } return true; });
      g.stars.forEach(st => { st.x -= st.s * dt; if (st.x < 0) { st.x = PW; st.y = 11 + Math.random() * (PH - 12); } }); }
    g.stars.forEach(st => x.fillRect(Math.round(st.x), Math.round(st.y), 1, 1));
    if (!(g.hurt && Math.floor(g.hurt * 10) % 2)) spr(SHIP, 2, g.y);
    g.shots.forEach(b => x.fillRect(Math.round(b.x), Math.round(b.y), 3, 1));
    g.foes.forEach(f => spr(Math.floor(f.w * 2) % 2 ? FOE : FOE2, f.x, f.y));
    g.booms = g.booms.filter(b => (b.t += dt) < .35); g.booms.forEach(b => { const r = 1 + b.t * 10; [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]].forEach(d => x.fillRect(Math.round(b.x + 2 + d[0] * r), Math.round(b.y + 2 + d[1] * r), 1, 1)); });
    x.fillStyle = BG; x.fillRect(0, 0, PW, 9); x.fillStyle = I; x.fillRect(0, 9, PW, 1);
    for (let i = 0; i < g.lives; i++) spr(['.#.#.', '#####', '.###.', '..#..'], 2 + i * 7, 2);
    txt(String(g.score).padStart(5, '0'), PW - 2, 7, 7, 'right');
    if (g.over) { x.fillStyle = BG; x.fillRect(10, 15, 64, 26); x.fillStyle = I; x.strokeRect(10.5, 15.5, 63, 25); txt('Game over', PW / 2, 24, 7, 'center'); txt(`Score ${g.score}`, PW / 2, 32, 6, 'center'); txt(`Best ${g.best}`, PW / 2, 39, 6, 'center'); } },

  frame() { if (!this.ready) return; const now = performance.now() / 1000, dt = Math.min(.05, now - this.last), m = this.mode; this.last = now;
    if (this.st !== this.hudSt) { this.hudSt = this.st; const L = T('pkL') || {}; setHud(L[this.st] || T('pkKeys')); }   /* the keys for whatever is on the screen */
    if (pkc.clientWidth !== this.cw || pkc.clientHeight !== this.ch) this.resize();
    this.drawScreen(now, dt); if (this.lx) this.lens();
    const ak = m === 'apart' ? 1 : 0, xk = m === 'xray' ? 1 : 0; this.k += (ak - this.k) * Math.min(1, dt * 4); this.xk += (xk - this.xk) * Math.min(1, dt * 5);
    this.parts.forEach(p => { const u = p.userData; if (!u.name || this.k > .01) p.position.copy(u.home).addScaledVector(u.off, this.k); if (u.inner && this.lx) p.visible = this.k > .04;
      const mt = p.material; mt.transparent = this.xk > .01 || u.tr; mt.opacity = 1 - this.xk * .93; mt.depthWrite = this.xk < .5; u.edge.material.opacity = this.xk; });
    this.grid.material.opacity = this.xk * .14; pkc.style.background = this.xk > .02 ? `rgba(${col.blue},${this.xk})` : '';
    const play = (m === 'play' || (!V2 && ['snake', 'stack', 'impact', 'secret'].includes(this.st))) && m !== 'apart' && m !== 'xray';   /* Pocket keeps the whole phone in view, so its keys stay in reach */ if (play !== this.wasPlay) { this.wasPlay = play; this.zoom = 1; }
    if (!this.drag && play) { const T2 = 2 * Math.PI, ty = Math.round(this.ry / T2) * T2, tx = Math.round(this.rx / T2) * T2; this.ry += (ty - this.ry) * Math.min(1, dt * 4); this.rx += (tx - this.rx) * Math.min(1, dt * 4); }
    else if (!this.drag && !(this.free && m === 'view')) { if (m === 'view') { this.ry += ((this.px || 0) * .5 - this.ry) * Math.min(1, dt * 3); this.rx += ((this.py || 0) * .35 - this.rx) * Math.min(1, dt * 3); }
      else if (m === 'xray') this.ry += dt * .45; else { this.ry += (-.7 - this.ry) * Math.min(1, dt * 2); this.rx += (.25 - this.rx) * Math.min(1, dt * 2); } }
    this.dev.rotation.set(this.rx, this.ry, 0);
    const fy = this.focusY || 1.24, A = (this.cw / this.ch) || 1.5, kk = Math.min(1, dt * 3.5), c = this.cam.position;
    const tz = (play ? Math.max(4.4, 2 / (.8 * .5735 * A)) : (this.fit || 13) * (m === 'apart' ? 1.3 : V2 && m === 'view' ? .8 : 1)) * this.zoom, ty = play ? fy : 0;
    c.z += (tz - c.z) * kk; c.y += (ty - c.y) * kk; this.look = (this.look || 0) + (ty - (this.look || 0)) * kk; this.cam.lookAt(0, this.look, 0);
    this.r.render(this.scene, this.cam); },
};

/* ---------- 6b. Runner: a little figure on the 3310's screen, jumping the course's forms ---------- */
/* the forms as pixel tests: circle, square, triangle */
const inForm = (k, dx, dy, r) => k === 0 ? dx * dx + dy * dy <= r * r : k === 1 ? Math.abs(dx) <= r * .85 && Math.abs(dy) <= r * .85 : dy >= -r && dy <= r * .8 && Math.abs(dx) <= (dy + r) * .62;
/* the runner, 7 × 9 pixels: two running frames and a jump */
const RUNNER = [
  ['....##.', '....##.', '...#...', '..####.', '.#.#..#', '...##..', '..#..#.', '.#....#', '#......'],
  ['....##.', '....##.', '...#...', '...###.', '..#.#..', '...##..', '...#.#.', '..#...#', '..#....'],
  ['....##.', '....##.', '#..#...', '.#####.', '...#..#', '..###..', '.#...#.', '......#', '.......'],
];
Object.assign(pocket, {
  GAMES2: ['runner'],
  best2(k, v) { try { if (v != null) localStorage.setItem('pk_' + k, v); return +localStorage.getItem('pk_' + k) || 0; } catch (e) { return v || 0; } },
  start2(g) { if (g !== 'runner') return false; this.rn = { y: 0, vy: 0, obs: [], t: 0, spawn: 1.2, speed: 34, score: 0, best: this.best2('runner'), over: false }; return true; },
  press2(s, n, up, dn, ok) { if (s !== 'runner') return false; const g = this.rn;
    if (n === 'c') { this.st = 'menu'; return true; }
    if (g.over) { if (ok) this.start('runner'); return true; }
    if ((ok || up) && g.y === 0 && g.vy === 0) g.vy = 118; return true; },
  draw2(s, x, t, dt, txt, BG, I) { const g = this.rn, G = 44;
    const form = (k, cx, cy, r) => { const R = Math.ceil(r) + 1, X0 = Math.round(cx), Y0 = Math.round(cy); for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) if (inForm(k, xx, yy, r)) x.fillRect(X0 + xx, Y0 + yy, 1, 1); };
    if (!g.over) { g.t += dt; g.speed = 34 + Math.min(40, g.t * 1.4); g.score = Math.floor(g.t * 10);
      if (g.y > 0 || g.vy > 0) { g.y += g.vy * dt; g.vy -= 420 * dt; if (g.y <= 0) { g.y = 0; g.vy = 0; } }
      g.spawn -= dt; if (g.spawn <= 0) { const k = Math.random() * 4 | 0; g.obs.push({ x: PW + 5, k, w: k === 3 ? 3 : 7, h: k === 3 ? 10 : k === 1 ? 6 : 7 }); g.spawn = .85 + Math.random() * 1.1 - Math.min(.35, g.t * .01); }
      g.obs.forEach(o => o.x -= g.speed * dt); g.obs = g.obs.filter(o => o.x > -8);
      if (g.obs.some(o => o.x - o.w / 2 < 15.5 && o.x + o.w / 2 > 11.5 && g.y < o.h - 1)) { g.over = true; if (g.score > g.best) g.best = this.best2('runner', g.score); } }
    x.fillRect(0, G + 1, PW, 1); for (let i = 0; i < 6; i++) x.fillRect(Math.round(((i * 17 - g.t * g.speed) % 102 + 102) % 102) - 9, G + 3, 2, 1);
    g.obs.forEach(o => { if (o.k === 3) x.fillRect(Math.round(o.x - 1), G + 1 - o.h, 3, o.h); else form(o.k, o.x, G + 1 - o.h / 2, o.h / 2); });
    /* the figure: legs swap with the speed while running, tucks up in the air, stands still once it's over */
    const fr = g.over ? RUNNER[1] : g.y > 0 ? RUNNER[2] : RUNNER[Math.floor(g.t * g.speed / 6) % 2], top = Math.round(G - 8 - g.y);
    fr.forEach((row, j) => [...row].forEach((c, i) => { if (c === '#') x.fillRect(10 + i, top + j, 1, 1); }));
    x.fillStyle = BG; x.fillRect(0, 0, PW, 9); x.fillStyle = I; x.fillRect(0, 9, PW, 1);
    txt(`HI ${g.best}`, 2, 7, 6); txt(String(g.score).padStart(5, '0'), PW - 2, 7, 7, 'right');
    if (g.over) { x.fillStyle = BG; x.fillRect(12, 16, 60, 22); x.fillStyle = I; x.lineWidth = 1; x.strokeStyle = I; x.strokeRect(12.5, 16.5, 59, 21); txt('Game over', PW / 2, 25, 7, 'center'); txt(`Score ${g.score}`, PW / 2, 33, 6, 'center'); } },
});

/* ---------- 6. The Room: a point-and-click pixel adventure about me (click to walk, click things to snoop) + four side missions ---------- */
const K = 2, WW = 1080, WH = 192, FY = 160, CRED = 'des.incom.org/project/6352', CREDURL = 'https://des.incom.org/project/6352';
const HIDE = () => typeof EMAIL !== 'undefined' ? EMAIL : 'info@eslamshamy.com';
const L2 = (a, b) => ar() ? b : a, P2 = p => p[ar() ? 1 : 0];
const mload = () => { try { return JSON.parse(localStorage.getItem('rpgM')) || {}; } catch (e) { return {}; } }, msave = o => { try { localStorage.setItem('rpgM', JSON.stringify(o)); } catch (e) {} };
const BINS = [{ de: 'Gelbe Tonne', t: ['plastic & metal packaging', 'عبوات بلاستيك ومعدن'], col: '#e6c02a' }, { de: 'Papiertonne', t: ['paper & cardboard', 'ورق وكرتون'], col: '#2f6fd0' }, { de: 'Biotonne', t: ['food & garden waste', 'بقايا طعام وحديقة'], col: '#7a5230' }, { de: 'Restmüll', t: ['everything else', 'كل ما تبقى'], col: '#3a3a46' }, { de: 'Pfandautomat', t: ['deposit bottles', 'زجاجات بوديعة'], col: '#3fae6a' }];
const ITEMS = [['🍌', 'Bananenschale', ['banana peel', 'قشرة موز'], 2], ['🍎', 'Apfelrest', ['apple core', 'بقايا تفاحة'], 2], ['🥚', 'Eierschalen', ['eggshells', 'قشر بيض'], 2], ['🍃', 'Laub', ['leaves', 'أوراق شجر'], 2],
  ['📰', 'Zeitung', ['newspaper', 'جريدة'], 1], ['📦', 'Karton', ['cardboard box', 'صندوق كرتون'], 1], ['✉️', 'Briefumschlag', ['envelope', 'ظرف'], 1],
  ['🥫', 'Konservendose', ['tin can', 'علبة معدنية'], 0], ['🧴', 'Shampooflasche', ['shampoo bottle', 'زجاجة شامبو'], 0], ['🧃', 'Saftkarton', ['juice carton', 'علبة عصير'], 0],
  ['🍾', 'Pfandflasche', ['deposit bottle', 'زجاجة بوديعة'], 4], ['🥤', 'PET-Flasche', ['PET bottle with Pfand', 'قارورة PET بوديعة'], 4],
  ['🪥', 'Zahnbürste', ['toothbrush', 'فرشاة أسنان'], 3], ['🧦', 'Alte Socke', ['worn-out sock', 'جورب قديم'], 3], ['🩹', 'Pflaster', ['plaster', 'لاصق جروح'], 3]];
const MIS = {
  trash: { ti: ['Trash Sorter', 'فرز النفايات'], d: ['Things fall from the sky. Send each one to the right bin before it lands. Three misses and it is over.', 'أشياء تسقط من السماء. أرسل كلاً منها إلى الحاوية الصحيحة قبل أن تصل الأرض. ثلاث أخطاء وتنتهي اللعبة.'], goal: ['Learn how Germany sorts its waste. Beat your high score.', 'تعلّم كيف تفرز ألمانيا نفاياتها. وحطّم رقمك القياسي.'], hint: ['Click a bin or press 1 to 5', 'انقر على حاوية أو اضغط من 1 إلى 5'] },
  road: { ti: ['Road Rules', 'قواعد الطريق'], d: ['Seven street-smart questions: how to walk a German city, the unwritten rules, and which building does what.', 'سبعة أسئلة عن المشي في المدينة الألمانية، والقواعد غير المكتوبة، ووظيفة كل مبنى.'], goal: ['Learn pedestrian rules and find your way around town.', 'تعلّم قواعد المشاة واعرف طريقك في المدينة.'], hint: ['Click an answer or press 1 to 3', 'انقر على إجابة أو اضغط من 1 إلى 3'] },
  doc: { ti: ['Bureaucracy Battle', 'معركة البيروقراطية'], d: ['The official calls your appointment. Hand over exactly the documents they need. Too many or too few costs a heart.', 'الموظف ينادي موعدك. قدّم الأوراق المطلوبة بالضبط. الزيادة أو النقص يكلفانك قلباً.'], goal: ['Learn which papers each appointment needs, and a few German words.', 'تعلّم الأوراق التي يحتاجها كل موعد، وبعض الكلمات الألمانية.'], hint: ['Pick the documents, then submit', 'اختر الأوراق ثم قدّمها'] },
  deutsch: { ti: ['Deutschtreff', 'Deutschtreff'], d: ['Your German meeting point. Ten quick questions on greetings, everyday phrases, numbers and der, die, das. Tap the speaker to hear the German.', 'نقطة لقائك مع الألمانية. عشرة أسئلة سريعة عن التحيات والعبارات اليومية والأرقام وder وdie وdas. اضغط على السماعة لتسمع النطق.'], goal: ['Learn basic German. Get 7 of 10 to complete it.', 'تعلّم الألمانية الأساسية. أجب عن 7 من 10 لإنجازها.'], hint: ['Click an answer or press 1 to 3', 'انقر على إجابة أو اضغط من 1 إلى 3'] },
  comm: { ti: ['Finding Community', 'العثور على مجتمع'], d: ['Three places, six conversations. Answer well and your Belonging Meter grows.', 'ثلاثة أماكن وست محادثات. أجب جيداً ويرتفع مقياس الانتماء.'], goal: ['Practise small talk and learn real ways to meet people.', 'تدرّب على الحديث العابر وتعلّم طرقاً حقيقية للتعرف على الناس.'], hint: ['Click a reply or press 1 to 3', 'انقر على رد أو اضغط من 1 إلى 3'] },
};
const DTR = [['Hello', 'مرحباً', 'Hallo'], ['Good morning', 'صباح الخير', 'Guten Morgen'], ['Good evening', 'مساء الخير', 'Guten Abend'], ['Goodbye', 'مع السلامة', 'Auf Wiedersehen'], ['Please', 'من فضلك', 'Bitte'], ['Thank you', 'شكراً', 'Danke'], ['Excuse me, sorry', 'عذراً', 'Entschuldigung'], ['Yes', 'نعم', 'Ja'], ['No', 'لا', 'Nein'], ['I do not understand', 'لا أفهم', 'Ich verstehe nicht'], ['Do you speak English?', 'هل تتكلم الإنجليزية؟', 'Sprechen Sie Englisch?'], ['Where is the station?', 'أين المحطة؟', 'Wo ist der Bahnhof?'], ['The bill, please', 'الحساب من فضلك', 'Die Rechnung, bitte'], ['One coffee, please', 'قهوة واحدة من فضلك', 'Einen Kaffee, bitte'], ['How much is it?', 'كم الثمن؟', 'Wie viel kostet das?'], ['My name is…', 'اسمي…', 'Ich heiße…'], ['Water', 'ماء', 'Wasser'], ['Three', 'ثلاثة', 'drei'], ['Seven', 'سبعة', 'sieben'], ['Twelve', 'اثنا عشر', 'zwölf'], ['Twenty', 'عشرون', 'zwanzig'], ['See you tomorrow', 'أراك غداً', 'Bis morgen']];
const DART = [['Brot', 'das', 'bread', 'خبز'], ['Wasser', 'das', 'water', 'ماء'], ['Milch', 'die', 'milk', 'حليب'], ['Kaffee', 'der', 'coffee', 'قهوة'], ['Tisch', 'der', 'table', 'طاولة'], ['Tür', 'die', 'door', 'باب'], ['Buch', 'das', 'book', 'كتاب'], ['Stadt', 'die', 'city', 'مدينة'], ['Straße', 'die', 'street', 'شارع'], ['Haus', 'das', 'house', 'بيت'], ['Apfel', 'der', 'apple', 'تفاحة'], ['Zug', 'der', 'train', 'قطار'], ['Schlüssel', 'der', 'key', 'مفتاح'], ['Fenster', 'das', 'window', 'نافذة']];
const DCTX = [['Wie geht’s?', 'How are you?', 'كيف حالك؟', 'Gut, danke!', ['Ich heiße Anna.', 'Auf Wiedersehen!']], ['Wie heißen Sie?', 'What is your name?', 'ما اسمك؟', 'Ich heiße Sam.', ['Danke, gut.', 'Bis morgen!']], ['Woher kommen Sie?', 'Where are you from?', 'من أين أنت؟', 'Ich komme aus Italien.', ['Ich bin 30 Jahre alt.', 'Danke, gut.']], ['Möchten Sie etwas trinken?', 'Would you like something to drink?', 'هل تريد شيئاً للشرب؟', 'Ja, ein Wasser, bitte.', ['Nein, ich bin Lehrer.', 'Gute Nacht!']], ['Wie spät ist es?', 'What time is it?', 'كم الساعة؟', 'Es ist drei Uhr.', ['Ich heiße Uhr.', 'Das ist mein Haus.']], ['Danke schön!', 'Thank you very much!', 'شكراً جزيلاً!', 'Bitte schön!', ['Guten Morgen!', 'Ich verstehe nicht.']]];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ROAD = [
  { q: ['The pedestrian light is red. There is no car in sight. You…', 'إشارة المشاة حمراء ولا توجد سيارة في الأفق. أنت…'], o: [['Cross quickly', 'تعبر بسرعة'], ['Wait for green', 'تنتظر الإشارة الخضراء']], a: 1, e: ['Germans wait, even on empty streets. Crossing on red can cost a fine, and children are watching.', 'الألمان ينتظرون حتى في الشارع الفارغ. العبور على الأحمر قد يكلف غرامة، والأطفال يراقبون.'] },
  { q: ['A red-paved strip runs beside the sidewalk. It is…', 'شريط أحمر الرصف بجانب الرصيف. إنه…'], o: [['Part of the sidewalk', 'جزء من الرصيف'], ['A bike path: keep off it', 'مسار دراجات: ابتعد عنه'], ['A parking spot', 'موقف سيارات']], a: 1, e: ['It is a Radweg. Cyclists ride fast and expect it clear. Walk on the grey pavement.', 'إنه ممر الدراجات (Radweg). الدراجون سريعون ويتوقعون أن يكون خالياً. امشِ على الرصيف الرمادي.'] },
  { q: ['A car approaches a zebra crossing (Zebrastreifen) and you want to cross. You…', 'سيارة تقترب من ممر مشاة (Zebrastreifen) وتريد العبور. أنت…'], o: [['Step out calmly, with eye contact', 'تخطو بهدوء مع تواصل بصري'], ['Wait until no car is in sight', 'تنتظر حتى تختفي كل السيارات'], ['Run across', 'تركض عبر الشارع']], a: 0, e: ['Drivers have to let you cross at a zebra. Still, make eye contact so you know they saw you.', 'على السائقين أن يتركوك تعبر عند ممر المشاة. ومع ذلك تواصل بصرياً لتتأكد أنهم رأوك.'] },
  { q: ['It is 9 pm and you need medicine. Where do you go?', 'الساعة التاسعة مساءً وتحتاج دواءً. إلى أين تذهب؟'], map: 'apo', e: ['The Apotheke. Closed ones post the nearest emergency pharmacy (Notdienst) on the door.', 'إلى الصيدلية (Apotheke). الصيدليات المغلقة تعلّق على بابها عنوان أقرب صيدلية مناوبة (Notdienst).'] },
  { q: ['You moved in last week. Where do you register your address (Anmeldung)?', 'انتقلت إلى سكنك الأسبوع الماضي. أين تسجّل عنوانك (Anmeldung)؟'], map: 'amt', e: ['The Bürgeramt. You have to register within two weeks, and appointments fill up fast: book early.', 'في مكتب المواطنين (Bürgeramt). عليك التسجيل خلال أسبوعين، والمواعيد تمتلئ بسرعة، فاحجز مبكراً.'] },
  { q: ['It is Sunday afternoon and you start drilling a shelf. Your neighbour…', 'بعد ظهر يوم الأحد وبدأت تثقب الحائط لرف. جارك…'], o: [['Will not mind', 'لن يهتم'], ['Will complain: Sonntagsruhe', 'سيشتكي: Sonntagsruhe'], ['Will bring cake', 'سيحضر كعكة']], a: 1, e: ['Sunday is a quiet day (Ruhetag). Loud work is off-limits, and most shops are closed too.', 'الأحد يوم هدوء (Ruhetag). الأعمال المزعجة ممنوعة ومعظم المتاجر مغلقة.'] },
  { q: ['You have an empty deposit bottle. Where does it go?', 'معك زجاجة فارغة عليها وديعة. أين تذهب بها؟'], map: 'sup', e: ['Back to any supermarket. The Pfandautomat gives you a receipt worth the deposit.', 'إلى أي سوبرماركت. جهاز Pfandautomat يعطيك إيصالاً بقيمة الوديعة.'] },
];
const MAPB = [['apo', 'Apotheke', 'صيدلية', '#3fae6a', '✚'], ['amt', 'Bürgeramt', 'مكتب المواطنين', '#c0392b', '🏛'], ['sup', 'Supermarkt', 'سوبرماركت', '#e6a52a', '🛒'], ['bhf', 'Bahnhof', 'محطة قطار', '#2f6fd0', '🚆'], ['doc', 'Hausarzt', 'طبيب الأسرة', '#8e5bd0', '⚕']];
const DOCS = { pass: ['Reisepass', 'passport', 'جواز السفر'], reg: ['Meldebescheinigung', 'registration certificate', 'شهادة التسجيل'], land: ['Wohnungsgeberbestätigung', 'landlord confirmation', 'تأكيد المؤجر'], rent: ['Mietvertrag', 'rental contract', 'عقد الإيجار'], ins: ['Krankenversicherungsnachweis', 'health insurance proof', 'إثبات التأمين الصحي'], photo: ['Biometrisches Passfoto', 'biometric photo', 'صورة بيومترية'], job: ['Arbeitsvertrag', 'employment contract', 'عقد العمل'], form: ['Ausgefülltes Formular', 'filled-in form', 'نموذج مملوء'], tax: ['Steuer-ID', 'tax ID', 'الرقم الضريبي'], lic: ['Führerschein', 'driving licence', 'رخصة القيادة'] };
const APPT = [
  { ti: ['Anmeldung', 'Register your address', 'تسجيل العنوان'], need: ['pass', 'land', 'form'], terms: ['Anmeldung = address registration', 'Wohnsitz = place of residence', 'Unterschrift = signature'], tar: ['Anmeldung = تسجيل العنوان', 'Wohnsitz = مكان الإقامة', 'Unterschrift = التوقيع'] },
  { ti: ['Bankkonto eröffnen', 'Open a bank account', 'فتح حساب بنكي'], need: ['pass', 'reg'], terms: ['Konto = account', 'Antrag = application', 'Nachname = last name'], tar: ['Konto = حساب', 'Antrag = طلب', 'Nachname = اسم العائلة'] },
  { ti: ['Aufenthaltstitel', 'Apply for a residence permit', 'طلب تصريح إقامة'], need: ['pass', 'photo', 'ins', 'job', 'form', 'reg'], terms: ['Aufenthaltstitel = residence permit', 'Geburtsdatum = date of birth (TT.MM.JJJJ)', 'Vorname = first name'], tar: ['Aufenthaltstitel = تصريح إقامة', 'Geburtsdatum = تاريخ الميلاد (يوم.شهر.سنة)', 'Vorname = الاسم الأول'] },
];
const DHAND = ['pass', 'reg', 'land', 'rent', 'ins', 'photo', 'job', 'form', 'tax'];
const COMM = [
  { place: ['Language café', 'مقهى اللغات'], npc: ['Lena', 'لينا'], bg: '#3b2a4a', skin: '#e0b08a', col: '#c0527a', tip: ['Look for Sprachcafés, tandem partners and VHS courses: people there come to meet newcomers.', 'ابحث عن مقاهي اللغات وشركاء التبادل ودورات VHS: الناس هناك جاؤوا للتعرف على الوافدين.'],
    x: [{ s: ['Hi! Is this your first time here?', 'مرحباً! هل هذه أول مرة لك هنا؟'], r: [['Yes! I just arrived. Do you come often?', 'نعم! وصلت للتو. هل تأتين كثيراً؟', 25, 'A friendly answer plus a question keeps the chat going.'], ['Yes.', 'نعم.', 5, 'Short answers close the door. Add a question.'], ['(look at your phone)', '(تنظر إلى هاتفك)', -5, 'Phones say "do not talk to me".']] },
      { s: ['I come every week. What brings you to Germany?', 'آتي كل أسبوع. ما الذي جاء بك إلى ألمانيا؟'], r: [['Work and studies. What about you?', 'العمل والدراسة. وأنتِ؟', 25, 'Share a little, then ask back.'], ['Work.', 'العمل.', 8, 'True, but give them something to ask about.'], ['Long story.', 'قصة طويلة.', 0, 'Mysterious, but it does not build trust.']] }] },
  { place: ['Sports club (Verein)', 'نادٍ رياضي (Verein)'], npc: ['Jonas', 'يوناس'], bg: '#20384a', skin: '#d9a47e', col: '#2f6fd0', tip: ['Germany loves clubs (Vereine): sports, music, gardening, chess. Most offer a free trial session.', 'تحب ألمانيا الأندية (Vereine): رياضة وموسيقى وبستنة وشطرنج. معظمها يقدم حصة تجريبية مجانية.'],
    x: [{ s: ['Willkommen! Want to join a trial session?', 'أهلاً بك! هل تريد المشاركة في حصة تجريبية؟'], r: [['Gern! Do I need my own gear?', 'بكل سرور! هل أحتاج معداتي الخاصة؟', 25, '"Gern" is warm, and a practical question shows real interest.'], ['Maybe later.', 'ربما لاحقاً.', 5, 'Polite, but "later" often means never.'], ['No.', 'لا.', -5, 'A flat no ends the chat.']] },
      { s: ['After training we usually have a drink together. Coming?', 'بعد التدريب نشرب شيئاً معاً عادةً. هل تأتي؟'], r: [['Sure, I would love to!', 'طبعاً، يسعدني ذلك!', 25, 'The after-training drink is where friendships start.'], ['Next time.', 'في المرة القادمة.', 8, 'Fine, but say which time.'], ['(leave quickly)', '(تغادر بسرعة)', -5, 'Leaving at once is read as disinterest.']] }] },
  { place: ['The courtyard', 'فناء العمارة'], npc: ['Frau Becker', 'السيدة بيكر'], bg: '#2f4a38', skin: '#e8c4a0', col: '#8a6bb0', tip: ['Introduce yourself to your neighbours early. Courtyard parties and Hausgemeinschaft events are easy first steps.', 'عرّف بنفسك لجيرانك مبكراً. حفلات الفناء وفعاليات سكان العمارة بداية سهلة.'],
    x: [{ s: ['Hallo! You must be the new neighbour.', 'مرحباً! لا بد أنك الجار الجديد.'], r: [['Hallo! Yes. Sorry in advance for any noise.', 'مرحباً! نعم. أعتذر مسبقاً عن أي إزعاج.', 25, 'A greeting and a small courtesy go a long way.'], ['Hi.', 'أهلاً.', 5, 'A bit cold. Smile and say your name.'], ['(walk past)', '(تمر بدون كلام)', -5, 'Not greeting neighbours is noticed.']] },
      { s: ['There is a courtyard party on Saturday. Come by!', 'هناك حفل في الفناء يوم السبت. تعال!'], r: [['I would love to! Can I bring something?', 'يسعدني! هل أحضر شيئاً؟', 25, 'Bringing something is the polite thing to do.'], ['I will see.', 'سأرى.', 8, 'Give a yes or a no, it helps them plan.'], ['I do not do parties.', 'لا أحب الحفلات.', -5, 'Honest, but it closes the door.']] }] },
];
const rpg = { x: 40, tx: 40, dir: 1, step: 0, mov: false, pend: null, dlg: null, keys: {}, coffee: 0, steam: 0, last: 0, ready: false, btns: [], hov: null, bg: null, ms: null, panel: false, M: {}, dust: [], y: 160, ty: 160, ph: 0, tod: null, lamp: true, parts: [], cat: null, L: null, lm: null, nz: null, tw: [], blink: 0, idle: 0, kr: null, lamp2: true, sat: null,
  HS: [
    { id: 'door', x0: 6, x1: 52, y0: 46, y1: 132, sx: 30, ti: ['Say hello', 'قل مرحباً'], tx: () => [L2('The door is always open.\nWrite to me:', 'الباب مفتوح دائماً.\nراسلني على:'), HIDE()], act: ['Write me', 'راسلني'] },
    { id: 'win', x0: 56, x1: 136, y0: 22, y1: 98, sx: 98, ti: ['The view', 'المنظر'], tx: () => [L2('Based in Germany.\nLanguages: Arabic, English, Deutsch.', 'أقيم في ألمانيا.\nاللغات: العربية والإنجليزية والألمانية.')] },
    { id: 'post', x0: 142, x1: 170, y0: 34, y1: 94, sx: 156, ti: ['Bauhaus Dessau', 'باوهاوس ديساو'], tx: () => [L2('Master’s degree from Anhalt University at Bauhaus Dessau.\nThe poster is Bauhaus-ish. Obviously.', 'ماجستير من جامعة أنهالت في باوهاوس ديساو.\nالملصق باوهاوسي الطابع، طبعاً.')] },
    { id: 'road', x0: 176, x1: 246, y0: 34, y1: 104, sx: 210, ms: 'road' },
    { id: 'chair', x0: 278, x1: 306, y0: 125, y1: 160, sx: 292, ti: ['Desk chair', 'كرسي المكتب'], sit: { x: 292, y: 160, k: 'chair' } },
    { id: 'sign', x0: 252, x1: 352, y0: 24, y1: 52, sx: 302, ti: ['LOCAI', 'LOCAI'], tx: () => [L2('Co-founder of LOCAI, the Lab of Creative/Critical AI.\nHuman-AI co-design, done in the open.', 'شريك مؤسس في LOCAI، مختبر الذكاء الاصطناعي الإبداعي/النقدي.\nتصميم مشترك بين الإنسان والذكاء الاصطناعي، في العلن.')] },
    { id: 'pc', x0: 266, x1: 312, y0: 62, y1: 124, sx: 292, ti: ['Eslam ElShamy', 'إسلام الشامي'], tx: () => [L2('Architect, designer and researcher.\nI work where human-AI co-design, immersive media and digital fabrication meet.', 'معماري ومصمم وباحث.\nأعمل حيث يلتقي التصميم المشترك مع الذكاء الاصطناعي والوسائط الغامرة والتصنيع الرقمي.')] },
    { id: 'cork', x0: 392, x1: 444, y0: 38, y1: 98, sx: 418, ti: ['Experience', 'الخبرة'], tx: () => [L2('Over five years of design experience.\nZaha Hadid Architects.\nMateriability Research Group.', 'أكثر من خمس سنوات من الخبرة في التصميم.\nزها حديد للعمارة.\nمجموعة Materiability البحثية.')] },
    { id: 'shelf', x0: 452, x1: 506, y0: 34, y1: 128, sx: 479, ti: ['Digital fabrication', 'التصنيع الرقمي'], tx: () => [L2('From screen to material.\nModels, prototypes and fabrication tests live on these shelves.', 'من الشاشة إلى المادة.\nالنماذج والتجارب تعيش على هذه الرفوف.')] },
    { id: 'cab', x0: 514, x1: 550, y0: 78, y1: 154, sx: 532, ms: 'doc' },
    { id: 'bins', x0: 556, x1: 616, y0: 108, y1: 154, sx: 586, ms: 'trash' },
    { id: 'board', x0: 574, x1: 656, y0: 34, y1: 98, sx: 615, ms: 'deutsch' },
    { id: 'tab', x0: 620, x1: 670, y0: 108, y1: 158, sx: 645, ms: 'comm' },
    { id: 'lamp', x0: 340, x1: 356, y0: 86, y1: 106, sx: 348, ti: ['Desk lamp', 'مصباح المكتب'], quiet: 1, run() { this.lamp = !this.lamp; this.spark(348, 96, '#ffd27a', 6); } },
    { id: 'dead', x0: 746, x1: 790, y0: 32, y1: 98, sx: 768, ti: ['Deadpool', 'ديدبول'], tx: () => [L2('Maximum effort.\nThe poster is staying. It is non-negotiable.', 'أقصى جهد.\nالملصق باقٍ في مكانه. غير قابل للنقاش.')] },
    { id: 'tv', x0: 814, x1: 946, y0: 60, y1: 126, sx: 880, ti: ['Living room', 'غرفة المعيشة'], tx: () => [L2('The living room.\nMovie nights and racing games happen here.', 'غرفة المعيشة.\nهنا تكون ليالي الأفلام وسباقات الألعاب.')] },
    { id: 'ps5', x0: 947, x1: 966, y0: 96, y1: 128, sx: 957, ti: ['PlayStation 5', 'بلايستيشن 5'], tx: () => [L2('PS5, always ready.\nTwo controllers on the sofa. Co-op keeps the peace.', 'بلايستيشن 5 جاهز دائماً.\nيدّان للتحكم على الأريكة. اللعب التعاوني يحفظ السلام.')] },
    { id: 'sofa', x0: 970, x1: 1062, y0: 92, y1: 152, sx: 1016, ti: ['Sofa', 'الأريكة'], sit: { x: 1016, y: 150, k: 'sofa' } },
    { id: 'lamp2', x0: 1062, x1: 1080, y0: 46, y1: 154, sx: 1058, quiet: 1, ti: ['Floor lamp', 'مصباح أرضي'], run() { this.lamp2 = !this.lamp2; this.spark(1071, 56, '#ffd27a', 6); } },
    { id: 'cof', x0: 676, x1: 710, y0: 90, y1: 132, sx: 694, ti: ['Coffee', 'قهوة'], tx() { const n = rpg.coffee; return [n < 2 ? L2('Brewing… done. Ideas load faster now.', 'تُحضَّر… جاهزة. الأفكار تُحمَّل أسرع الآن.') : L2('Cup number ' + n + '. This is fine.', 'الفنجان رقم ' + n + '. كل شيء بخير.')]; }, run() { this.coffee++; this.steam = 3; } },
  ],
  setup() { this.ready = false; this.x = this.tx = 40; this.y = this.ty = FY; this.parts = []; this.sat = null; this.cat = { x: 250, y: 172, tx: 250, ty: 172, st: 'sit', t: 0, dir: 1, z: 0, hop: 0 }; this.kr = { x: 830, y: 170, tx: 830, ty: 170, dir: -1, ph: 0, mov: false, wait: 2 }; this.tw = Array.from({ length: 32 }, (_, i) => ({ x: 372 + i * 22, p: i * 1.7 })); this.dlg = null; this.pend = null; this.last = 0; this.btns = []; this.ms = null; this.panel = false; this.M = mload();
    this.dust = Array.from({ length: 26 }, (_, i) => ({ x: (i * 97) % WW, y: 20 + (i * 53) % 130, v: .6 + (i % 5) * .25, p: i }));
    this.go = () => { this.ready = true; this.build(); };
    (document.fonts && document.fonts.load ? Promise.all([document.fonts.load('400 14px "Jersey 10"'), document.fonts.load('500 14px "Readex Pro"')]).catch(() => {}) : Promise.resolve()).then(() => { if (toys[cur] === this && open) this.go(); });
    if (!this.kd) { this.kd = e => { if (!open || toys[cur] !== this || e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase();
        if (this.ms) { if (this.ms.key && this.ms.key(k)) e.preventDefault(); return; }
        if (this.panel) { if (k === 'enter' || k === ' ') { this.panel = false; e.preventDefault(); } return; }
        if (['arrowleft', 'arrowright', 'a', 'd', 'arrowup', 'arrowdown', 'w', 's'].includes(k)) { this.keys[k] = true; this.pend = null; this.sat = null; if (this.dlg) this.dlg = null; e.preventDefault(); }
        else if (['e', 'enter', ' '].includes(k)) { this.interact(); e.preventDefault(); } };
      this.ku = e => { delete this.keys[e.key.toLowerCase()]; }; addEventListener('keydown', this.kd); addEventListener('keyup', this.ku); } },
  leave() { this.keys = {}; this.ms = null; cv.style.cursor = ''; },
  esc() { if (this.ms) { this.ms = null; return true; } if (this.panel) { this.panel = false; return true; } if (this.dlg) { this.dlg = null; return true; } return false; },
  near() { return this.HS.find(s => Math.abs(this.x - s.sx) < 20) || null; },
  interact() { if (this.sat) { this.sat = null; return; } if (this.dlg) { this.dlg = null; return; } const s = this.near(); if (s) this.open(s); },
  open(s) { this.pend = null; if (s.sit) { this.sat = s.sit; this.x = this.tx = s.sit.x; this.y = this.ty = s.sit.y; this.dir = 1; this.spark(s.sit.x, s.sit.y - 8, 'rgba(220,210,200,.6)', 3); return; } if (s.ms) { this.startM(s.ms); return; } if (s.run) s.run.call(this); if (s.quiet) return; this.dlg = { s, t0: performance.now() }; },
  startM(id) { this.panel = false; this.dlg = null; this.keys = {}; this.ms = MG[id](this); this.ms.id = id; },
  done(id, ok, best) { const m = this.M; if (best != null && best > (m[id] || 0)) m[id] = best; if (ok) m[id + 'Ok'] = 1; msave(m); },
  nDone() { return ['trash', 'road', 'doc', 'comm', 'deutsch'].filter(k => this.M[k + 'Ok']).length; },
  world(px, py) { return [px / this.s + this.cam - this.off, py / this.s]; },
  down() { if (!this.ready) return; for (const b of this.btns) if (ptr.x >= b.x && ptr.x <= b.x + b.w && ptr.y >= b.y && ptr.y <= b.y + b.h) { b.fn(); return; }
    if (this.ms) { this.ms.click && this.ms.click(ptr.x, ptr.y); return; } if (this.panel) { this.panel = false; return; }
    if (this.dlg) { this.dlg = null; return; } const [wx, wy] = this.world(ptr.x, ptr.y), s = this.HS.find(q => wx >= q.x0 && wx <= q.x1 && wy >= q.y0 && wy <= q.y1);
    const ct = this.cat; if (ct && Math.abs(wx - ct.x) < 11 && wy > ct.y - 16 && wy < ct.y + 4) { ct.hop = .5; ct.st = 'sit'; ct.t = 0; this.spark(ct.x, ct.y - 12, '#ff5a6e', 5, 1); this.pend = null; return; }
    const kr = this.kr; if (kr && Math.abs(wx - kr.x) < 11 && wy > kr.y - 38 && wy < kr.y + 4) { this.pend = null; this.keys = {}; this.dlg = { s: { ti: ['Karen', 'كارين'], sx: kr.x, tx: () => [L2('My partner. Froggy hoodie, always.\nShe is carrying Chipotle, so dinner is sorted.', 'شريكتي. بلوزة الضفدع دائماً.\nتحمل وجبة تشيبوتلي، إذن العشاء محلول.')] }, t0: performance.now() }; kr.wait = 4; return; }
    this.keys = {}; this.sat = null; this.pend = s || null; this.tx = clamp(s ? (s.sit ? s.sit.x : s.sx) : wx, 14, WW - 14); this.ty = s ? (s.sit ? s.sit.y : FY) : clamp(wy < 134 ? FY : wy, 146, 184); },
  move() { if (!this.ready || this.dlg || this.ms || this.panel) { cv.style.cursor = ''; return; } const [wx, wy] = this.world(ptr.x, ptr.y); this.hov = this.HS.find(q => wx >= q.x0 && wx <= q.x1 && wy >= q.y0 && wy <= q.y1) || null; const ct = this.cat; const kr = this.kr; this.hk = !!kr && Math.abs(wx - kr.x) < 11 && wy > kr.y - 38 && wy < kr.y + 4; this.hcat = !!ct && Math.abs(wx - ct.x) < 11 && wy > ct.y - 16 && wy < ct.y + 4; cv.style.cursor = this.hov || this.hcat || this.hk ? 'pointer' : ''; },
  /* ---- little drawing kit for the overlays (all in CSS pixels) ---- */
  fnt(n) { return ar() ? `500 ${Math.round(n * .78)}px "Readex Pro", sans-serif` : `400 ${Math.round(n * 1.2)}px "Jersey 10", monospace`; },
  txt(s, x, y, n, col, al, mw, lh) { c.font = this.fnt(n); c.fillStyle = col; c.textBaseline = 'top'; const rtl = ar(); c.direction = rtl ? 'rtl' : 'ltr'; lh = lh || Math.round(n * 1.45); mw = mw || 1e9; const lines = [];
    String(s).split('\n').forEach(p => { let ln = ''; p.split(' ').forEach(wd => { const u = ln ? ln + ' ' + wd : wd; if (c.measureText(u).width > mw && ln) { lines.push(ln); ln = wd; } else ln = u; }); lines.push(ln); });
    c.textAlign = al === 'center' ? 'center' : ((al === 'end') !== rtl ? 'right' : 'left'); lines.forEach((l, i) => c.fillText(l, x, y + i * lh)); return lines.length * lh; },
  box(x, y, bw, bh, fill, bd, th) { th = th || 3; if (bd) { c.fillStyle = bd; c.fillRect(x - th, y - th, bw + th * 2, bh + th * 2); } c.fillStyle = fill; c.fillRect(x, y, bw, bh); },
  bt(label, x, y, bw, bh, fn, o) { o = o || {}; const hot = ptr.x >= x && ptr.x <= x + bw && ptr.y >= y && ptr.y <= y + bh; c.fillStyle = o.sel ? rgb('hot') : hot ? '#3a3f78' : o.fill || '#2a2e55'; c.fillRect(x, y, bw, bh); c.fillStyle = o.sel ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.12)'; c.fillRect(x, y, bw, 2); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x, y + bh - 2, bw, 2);
    this.txt(label, x + bw / 2, y + bh / 2 - (o.n || 17) * .62, o.n || 17, o.sel ? '#0f1024' : o.col || '#e8e8f4', 'center', bw - 12); this.btns.push({ x, y, w: bw, h: bh, fn }); return bw; },
  scan() { c.fillStyle = '#0c0d1c'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.025)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1); },
  hdr(title, right) { this.txt(title.toUpperCase(), ar() ? w - 64 : 16, 12, 22, rgb('hot'), 'start'); if (right) this.txt(right, ar() ? 16 : w - 64, 14, 18, '#e8e8f4', 'end'); c.textAlign = 'left';
    this.bt('✕', w - 52, 8, 38, 34, () => { this.ms = null; }, { n: 16 }); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(12, 50, w - 24, 1);
    if (this.ms && this.ms.id === 'deutsch') return; const hh = 12; c.font = this.fnt(hh); const lab = L2('Mission idea: ', 'فكرة المهمة: ') + CRED, tw = c.measureText(lab).width + 16, hit = ptr.y > h - 26 && ptr.x > w / 2 - tw / 2 && ptr.x < w / 2 + tw / 2;
    this.txt(lab, w / 2, h - 22, hh, hit ? rgb('hot') : '#7d82b0', 'center'); this.btns.push({ x: w / 2 - tw / 2, y: h - 28, w: tw, h: 26, fn: () => window.open(CREDURL, '_blank', 'noopener') }); },
  hearts(n, x, y) { for (let i = 0; i < 3; i++) this.txt(i < n ? '♥' : '♡', x + i * 22, y, 20, i < n ? '#ff5a6e' : '#555a80', 'start'); },
  man(g, x, fy, st, o) { o = o || {}; const R = (a, b, cw, ch, k) => { g.fillStyle = k; g.fillRect(Math.round(x + a), Math.round(fy + b), cw, ch); }, bob = this.mov && st ? -1 : 0, d = o.dir || this.dir, sk = o.skin || '#e0b08a', hc = o.hood || rgb('hot');
    R(-7, -1, 14, 2, 'rgba(0,0,0,.3)'); const la = this.mov ? (st ? 2 : -2) : 0; R(-4 + la / 2, -10, 3, 9, '#1c1f36'); R(1 - la / 2, -10, 3, 9, '#1c1f36'); R(-5 + la / 2, -2, 4, 2, '#e8e8f0'); R(1 - la / 2, -2, 4, 2, '#e8e8f0');
    R(-5, -20 + bob, 10, 11, hc); R(-5, -20 + bob, 10, 1, 'rgba(255,255,255,.3)'); R(-6, -19 + bob, 2, 9, 'rgba(0,0,0,.25)'); R(4, -19 + bob, 2, 9, 'rgba(0,0,0,.25)'); R(-2, -20 + bob, 4, 2, 'rgba(0,0,0,.22)'); R(-1, -16 + bob, 2, 5, 'rgba(0,0,0,.12)');
    R(-4, -27 + bob, 8, 7, sk); R(-4, -28 + bob, 8, 3, '#1c1410'); R(d > 0 ? 2 : -4, -27 + bob, 2, 5, '#1c1410'); R(d > 0 ? 1 : -3, -24 + bob, 1, 1, '#1c1410'); R(d > 0 ? 3 : -5, -24 + bob, 1, 1, '#1c1410'); },
  /* the room, painted once at its own tiny resolution: wallpaper, panelling, planks, furniture with highlights and shadows */
  build() { if (!this.ready) return; const b = document.createElement('canvas'); b.width = WW * K; b.height = WH * K; const g = b.getContext('2d'); g.imageSmoothingEnabled = false; g.scale(K, K);
    const R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, S = (x, y, w, h, k) => { R(x, y, w, h, k); R(x, y, w, 1, 'rgba(255,255,255,.2)'); R(x, y + h - 1, w, 1, 'rgba(0,0,0,.3)'); R(x, y, 1, h, 'rgba(255,255,255,.08)'); R(x + w - 1, y, 1, h, 'rgba(0,0,0,.2)'); },
      D = (x, y, w, h, k, n) => { for (let i = 0; i < n; i++) R(x + (i * 37 + i * i * 7) % w, y + (i * 53 + i * i * 3) % h, 1, 1, k); };
    const td = this.todNow(), night = td === 'night', dusk = td === 'dusk';
    /* walls: striped wallpaper, crown moulding, panelled lower wall, skirting */
    R(0, 0, WW, 134, '#2b2f52'); for (let x = 0; x < WW; x += 8) { R(x, 0, 2, 100, '#2f3459'); R(x + 5, 0, 1, 100, '#272b4b'); } D(0, 0, WW, 100, '#363c66', 220);
    R(0, 0, WW, 7, '#1c1f3b'); R(0, 7, WW, 1, '#3d4375'); R(0, 8, WW, 2, 'rgba(0,0,0,.25)');
    R(0, 100, WW, 28, '#232746'); R(0, 100, WW, 2, '#3a4070'); R(0, 102, WW, 1, 'rgba(0,0,0,.35)'); for (let x = 4; x < WW; x += 44) { R(x, 108, 36, 16, '#1f2340'); R(x, 108, 36, 1, 'rgba(0,0,0,.4)'); R(x, 123, 36, 1, 'rgba(255,255,255,.07)'); R(x, 108, 1, 16, 'rgba(0,0,0,.3)'); R(x + 35, 108, 1, 16, 'rgba(255,255,255,.05)'); }
    R(0, 128, WW, 6, '#15172b'); R(0, 128, WW, 1, '#3a4070'); R(0, 133, WW, 1, 'rgba(0,0,0,.5)');
    /* floor: planks with stagger, grain and a darker edge along the wall */
    for (let y = 134, r = 0; y < WH; y += 9, r++) { R(0, y, WW, 9, r % 2 ? '#684630' : '#6e4a34'); R(0, y, WW, 1, 'rgba(0,0,0,.35)'); R(0, y + 1, WW, 1, 'rgba(255,255,255,.06)'); for (let x = (r * 53) % 71; x < WW; x += 71) R(x, y, 1, 9, 'rgba(0,0,0,.35)'); }
    D(0, 134, WW, 58, '#80583c', 260); D(0, 134, WW, 58, '#563827', 200); for (let i = 0; i < 8; i++) R(0, 134 + i, WW, 1, `rgba(0,0,0,${.28 - i * .035})`);
    /* the light from the window falls on wall and floor */
    g.fillStyle = night ? 'rgba(120,150,255,.07)' : 'rgba(255,236,170,.1)'; g.beginPath(); g.moveTo(66, 28); g.lineTo(128, 28); g.lineTo(220, 192); g.lineTo(120, 192); g.fill();
    /* door with panels, a lit gap and a welcome mat */
    S(6, 46, 46, 82, '#2a1a14'); S(10, 50, 38, 78, '#5a3a26'); [[14, 54], [30, 54], [14, 88], [30, 88]].forEach(([x, y], i) => { const hh = i < 2 ? 28 : 34; R(x, y, 14, hh, '#46301e'); R(x, y, 14, 1, 'rgba(0,0,0,.4)'); R(x, y + hh - 1, 14, 1, 'rgba(255,255,255,.1)'); R(x + 2, y + 2, 10, hh - 4, '#4f3522'); });
    R(40, 90, 4, 4, '#e0b84a'); R(41, 91, 2, 2, '#fff2a0'); R(10, 127, 38, 1, '#ffd98a'); R(8, 148, 46, 10, '#7a2f35'); R(8, 148, 46, 1, '#a8484f'); for (let x = 10; x < 52; x += 4) R(x, 150, 2, 6, '#5d2228'); R(8, 148, 2, 10, '#5d2228'); R(52, 148, 2, 10, '#5d2228');
    g.font = '400 11px "Jersey 10", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f0d9a0'; g.fillText('HALLO', 31, 153);
    /* window with curtains, a skyline, a sill and a plant */
    S(60, 24, 72, 72, '#cdbb9c'); const sky = night ? '#0d1030' : dusk ? '#b96a78' : '#7fb2e5'; R(64, 28, 64, 64, sky); if (night) { for (let i = 0; i < 20; i++) R(66 + (i * 31) % 58, 30 + (i * 19) % 34, 1, 1, i % 3 ? '#fff6d0' : '#8aa0ff'); R(108, 34, 8, 8, '#f4f0d0'); R(111, 33, 8, 8, sky); }
    else if (dusk) { R(70, 62, 52, 4, '#e8a070'); R(80, 56, 32, 4, '#d88a78'); } else { }
    R(64, 70, 64, 22, night ? '#171a3a' : dusk ? '#4a3a5a' : '#5d7a99'); [[66, 60, 9, 32], [77, 66, 11, 26], [90, 54, 9, 38], [101, 62, 12, 30], [115, 67, 10, 25], [124, 72, 4, 20]].forEach(([x, y, ww, hh]) => { R(x, y, ww, hh, night ? '#1f2347' : dusk ? '#3a2f4f' : '#47617c'); R(x, y, ww, 1, 'rgba(255,255,255,.12)'); if (night || dusk) for (let yy = y + 3; yy < y + hh - 2; yy += 5) for (let xx = x + 2; xx < x + ww - 2; xx += 4) R(xx, yy, 2, 2, (xx * 3 + yy) % 7 < 3 ? '#e8c860' : '#2a2e55'); });
    R(95, 28, 2, 64, '#cdbb9c'); R(64, 58, 64, 2, '#cdbb9c'); S(54, 94, 84, 5, '#b5a283'); R(54, 99, 84, 2, 'rgba(0,0,0,.35)');
    [[60, 24, 14], [118, 24, 14]].forEach(([x, y, ww], i) => { S(x, y, ww, 72, '#8a2f3a'); for (let k = 2; k < ww - 1; k += 4) R(x + k, y + 1, 1, 70, 'rgba(0,0,0,.22)'); for (let k = 4; k < ww - 1; k += 4) R(x + k, y + 1, 1, 70, 'rgba(255,255,255,.08)'); R(x + (i ? -2 : ww - 2), 60, 4, 4, '#e0b84a'); }); R(56, 22, 80, 3, '#5a3a26'); R(56, 22, 80, 1, '#8a5d3b');
    R(86, 84, 9, 10, '#a0502e'); R(86, 84, 9, 1, '#c8703c'); [[88, 74, 2, 10], [92, 76, 2, 8], [84, 78, 4, 2], [94, 78, 4, 2]].forEach(([x, y, ww, hh]) => R(x, y, ww, hh, '#3f8f5a'));
    /* Bauhaus poster */
    S(142, 34, 28, 56, '#2a2a2e'); R(144, 36, 24, 52, '#efe6cf'); R(147, 39, 18, 18, '#c0392b'); R(147, 39, 18, 2, '#d8584a'); g.fillStyle = '#1f3f8f'; g.beginPath(); g.arc(156, 69, 7, 0, 7); g.fill(); R(152, 65, 3, 2, '#3f5fb0'); g.fillStyle = '#e0b84a'; g.beginPath(); g.moveTo(146, 86); g.lineTo(156, 73); g.lineTo(166, 86); g.fill(); R(146, 41, 1, 44, '#222'); R(146, 59, 22, 1, '#222'); R(149, 60, 8, 1, '#222');
    /* city map poster, and the pedestrian light with its green little man */
    S(176, 38, 52, 58, '#3a2a1c'); R(179, 41, 46, 52, '#e6dcc0'); for (let i = 0; i < 6; i++) R(179, 48 + i * 8, 46, 1, '#b8ad90'); for (let i = 0; i < 5; i++) R(184 + i * 9, 41, 1, 52, '#b8ad90'); R(188, 56, 18, 12, '#8fc08a'); R(206, 70, 14, 10, '#8fc08a'); g.strokeStyle = '#6fa3d8'; g.lineWidth = 3; g.beginPath(); g.moveTo(179, 82); g.quadraticCurveTo(200, 72, 225, 86); g.stroke(); R(200, 51, 5, 5, '#c0392b'); R(201, 56, 3, 3, '#c0392b'); g.strokeStyle = '#c0392b'; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath(); g.moveTo(184, 88); g.lineTo(198, 62); g.lineTo(202, 56); g.stroke(); g.setLineDash([]);
    R(236, 56, 4, 44, '#3a3a48'); S(230, 44, 16, 22, '#1c1c24'); R(233, 47, 10, 7, '#3a1a1a'); R(233, 56, 10, 8, '#1f5a34'); R(237, 57, 2, 2, '#5cff9a'); R(236, 59, 4, 3, '#5cff9a'); R(235, 62, 2, 2, '#5cff9a'); R(239, 62, 2, 2, '#5cff9a'); R(235, 59, 1, 2, '#5cff9a'); R(240, 59, 1, 2, '#5cff9a');
    /* LOCAI neon sign */
    S(252, 24, 100, 28, '#101226'); R(255, 27, 94, 22, '#181b36'); g.font = '400 22px "Jersey 10", monospace'; g.fillStyle = 'rgba(255,95,168,.35)'; g.fillText('LOCAI', 302, 39); g.fillStyle = '#ff5fa8'; g.fillText('LOCAI', 302, 38); R(258, 46, 88, 1, '#6ee7ff'); R(258, 30, 1, 1, '#6ee7ff'); R(344, 30, 1, 1, '#6ee7ff');
    /* desk with drawers, chair, monitor, keyboard, mouse, mug, notebook, lamp */
    S(246, 118, 112, 6, '#8a5d3b'); R(246, 118, 112, 2, '#a87a52'); R(250, 124, 6, 36, '#6d4a33'); R(348, 124, 6, 36, '#6d4a33'); S(256, 124, 92, 14, '#74503a'); S(262, 126, 30, 10, '#5a3d29'); R(275, 130, 4, 2, '#e0b84a'); S(298, 126, 30, 10, '#5a3d29'); R(311, 130, 4, 2, '#e0b84a');
    S(266, 66, 44, 38, '#cfc7b2'); R(269, 69, 38, 31, '#0b1a12'); R(269, 69, 38, 1, 'rgba(255,255,255,.1)'); R(284, 104, 10, 12, '#b8b09a'); R(276, 114, 26, 4, '#a8a08a'); R(264, 112, 42, 5, '#e4dcc6'); for (let i = 0; i < 10; i++) R(266 + i * 4, 113, 3, 2, '#9a927e'); R(310, 113, 6, 4, '#e4dcc6'); R(311, 114, 2, 2, '#9a927e');
    R(324, 108, 8, 10, '#f4f0e0'); R(324, 108, 8, 1, '#fff'); R(332, 111, 3, 4, '#f4f0e0'); R(325, 109, 6, 2, '#5a3a26'); R(334, 106, 10, 12, '#e8d9a8'); R(335, 108, 8, 1, '#b8a870'); R(335, 111, 8, 1, '#b8a870'); R(336, 114, 5, 1, '#b8a870');
    R(342, 98, 3, 20, '#3a3a48'); R(332, 92, 14, 3, '#3a3a48'); R(344, 90, 8, 8, '#e0b84a'); R(346, 92, 4, 4, '#fff2a0'); g.fillStyle = 'rgba(255,230,140,.1)'; g.beginPath(); g.moveTo(346, 98); g.lineTo(336, 118); g.lineTo(358, 118); g.fill();
    S(280, 140, 24, 5, '#7a2f35'); R(284, 122, 16, 18, '#5d2228'); R(284, 122, 16, 1, '#8a3a40'); R(291, 145, 2, 10, '#2a2a34'); R(284, 155, 16, 2, '#2a2a34'); R(283, 157, 3, 2, '#111'); R(298, 157, 3, 2, '#111');
    /* plants */
    S(362, 106, 14, 16, '#a0502e'); R(360, 104, 18, 3, '#7a3b20'); [[367, 80, 3, 24], [373, 86, 3, 18], [358, 90, 8, 3], [374, 92, 8, 3], [369, 74, 3, 8], [362, 78, 3, 14], [376, 82, 3, 12]].forEach(([x, y, ww, hh]) => { R(x, y, ww, hh, '#3f8f5a'); R(x, y, 1, hh, '#5cb878'); });
    S(366, 122, 6, 28, '#6d4a33');
    /* corkboard with pinned notes, a polaroid and string */
    S(392, 38, 52, 60, '#6b4a2a'); R(395, 41, 46, 54, '#b08350'); D(395, 41, 46, 54, '#98693c', 70); D(395, 41, 46, 54, '#c89a62', 50);
    [[398, 44, 14, 11, '#f4e27a'], [416, 46, 16, 13, '#8fd3c7'], [399, 60, 12, 15, '#f2a3b8'], [416, 64, 20, 11, '#f4f0e0'], [402, 80, 14, 10, '#f4e27a'], [420, 80, 14, 11, '#c9b6f0']].forEach(([x, y, ww, hh, k]) => { R(x, y, ww, hh, k); R(x + ww / 2 - 1, y + 1, 2, 2, '#c0392b'); R(x + 2, y + 5, ww - 4, 1, 'rgba(0,0,0,.25)'); R(x + 2, y + 7, ww - 6, 1, 'rgba(0,0,0,.18)'); R(x + ww, y + 1, 1, hh, 'rgba(0,0,0,.2)'); });
    g.strokeStyle = '#c0392b'; g.lineWidth = 1; g.beginPath(); g.moveTo(405, 46); g.lineTo(424, 52); g.lineTo(405, 66); g.lineTo(426, 70); g.lineTo(409, 84); g.stroke();
    /* tall bookshelf with books, a model, a vase and rolled drawings */
    S(452, 34, 54, 94, '#5a3d29'); R(455, 37, 48, 88, '#2a1a12'); [58, 80, 102].forEach(y => { S(455, y, 48, 3, '#7a5439'); });
    const bk = (x0, y0, y1, cols) => { let x = x0; cols.forEach(k => { const ww = 3 + (x * 7 % 3), dy = (x * 5) % 4; R(x, y0 + dy, ww, y1 - y0 - dy, k); R(x, y0 + dy, 1, y1 - y0 - dy, 'rgba(255,255,255,.18)'); x += ww; }); };
    bk(457, 42, 58, ['#c0392b', '#1f3f8f', '#e0b84a', '#4a8f5f', '#8e5bd0', '#e8dfc8', '#c0392b', '#2a6f8f']); R(488, 48, 12, 10, '#eee8d8'); R(490, 44, 8, 4, '#d8d0bc'); R(492, 41, 4, 3, '#eee8d8'); for (let i = 0; i < 3; i++) R(490 + i * 3, 51, 2, 3, '#2a2e4d');
    bk(457, 64, 80, ['#2a6f8f', '#e0b84a', '#c0392b', '#e8dfc8', '#1f3f8f', '#4a8f5f']); R(484, 68, 10, 12, '#e8742a'); R(486, 65, 6, 3, '#e8742a'); R(484, 68, 10, 1, '#ffb070'); R(496, 70, 5, 10, '#2a2a34');
    R(458, 88, 4, 14, '#e8dfc8'); R(463, 86, 4, 16, '#d8c9a8'); R(468, 90, 4, 12, '#e8dfc8'); R(478, 84, 18, 18, '#f4f0e0'); R(478, 84, 18, 1, '#fff'); g.strokeStyle = '#2a6f8f'; g.lineWidth = 1; g.strokeRect(481.5, 87.5, 11, 11); R(484, 91, 5, 5, '#2a6f8f'); bk(458, 108, 124, ['#8e5bd0', '#e0b84a', '#c0392b', '#2a2a34', '#4a8f5f', '#1f3f8f', '#e8dfc8']);
    /* filing cabinet, with a stack of forms, a stamp and a sticky note; and a wall clock */
    S(514, 96, 36, 58, '#6f8a82'); [[100, 14], [116, 14], [132, 14]].forEach(([y, hh]) => { S(517, y, 30, hh, '#7f9a92'); R(526, y + 4, 12, 2, '#2a2a34'); R(524, y + 8, 16, 3, '#e8e8e0'); }); R(514, 153, 36, 2, 'rgba(0,0,0,.4)');
    S(518, 86, 22, 10, '#e8e8e0'); R(520, 84, 20, 3, '#f4f4ee'); R(522, 80, 20, 4, '#d8d8cc'); R(540, 90, 6, 6, '#c0392b'); R(541, 86, 4, 4, '#2a2a34'); R(520, 98, 8, 6, '#f4e27a'); R(530, 96, 3, 3, '#c0392b');
    S(520, 46, 22, 22, '#e8dfc8'); g.fillStyle = '#f7f2e4'; g.beginPath(); g.arc(531, 57, 9, 0, 7); g.fill(); g.strokeStyle = '#2a2a34'; g.lineWidth = 1; g.beginPath(); g.arc(531, 57, 9, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; R(Math.round(531 + Math.cos(a) * 7), Math.round(57 + Math.sin(a) * 7), 1, 1, '#2a2a34'); }
    /* recycling bins: yellow, blue, brown, black and a crate of deposit bottles */
    [['#e6c02a', 558], ['#2f6fd0', 570], ['#7a5230', 582], ['#3a3a46', 594]].forEach(([k, x]) => { S(x, 120, 11, 32, k); R(x - 1, 117, 13, 5, 'rgba(0,0,0,.35)'); R(x - 1, 117, 13, 1, 'rgba(255,255,255,.3)'); R(x + 2, 124, 7, 6, 'rgba(255,255,255,.55)'); R(x + 3, 126, 5, 1, 'rgba(0,0,0,.4)'); R(x + 1, 151, 3, 3, '#111'); R(x + 7, 151, 3, 3, '#111'); });
    S(607, 136, 12, 16, '#3fae6a'); for (let i = 0; i < 3; i++) { R(609 + i * 3, 128, 2, 10, '#9fe0b8'); R(609 + i * 3, 126, 2, 2, '#e8e8f0'); } R(608, 142, 10, 1, 'rgba(0,0,0,.3)');
    /* a chalkboard for the German lessons */
    S(576, 36, 78, 58, '#7a5439'); R(579, 39, 72, 52, '#26382f'); D(579, 39, 72, 52, '#31483d', 60); R(579, 39, 72, 1, 'rgba(0,0,0,.4)'); g.font = '400 18px "Jersey 10", monospace'; g.textAlign = 'left'; g.fillStyle = 'rgba(240,240,225,.92)'; g.fillText('Guten Tag!', 584, 52); g.font = '400 13px "Jersey 10", monospace'; g.fillStyle = 'rgba(240,240,225,.75)'; g.fillText('der  die  das', 584, 68); g.fillStyle = '#e0b84a'; g.fillText('1 2 3 \u2192 eins zwei drei', 584, 82); R(578, 92, 74, 3, '#5a3d29'); R(600, 90, 8, 2, '#f4f0e0'); R(612, 90, 5, 2, '#e8a0b8');
    /* round table with two stools and two mugs */
    R(624, 134, 40, 4, '#8a5d3b'); R(624, 134, 40, 1, '#c89a62'); R(642, 138, 4, 14, '#5a3d29'); R(632, 152, 24, 3, '#5a3d29'); R(628, 126, 6, 8, '#f4f0e0'); R(629, 127, 4, 2, '#5a3a26'); R(654, 126, 6, 8, '#e8742a'); R(655, 127, 4, 2, '#5a3a26'); R(622, 142, 12, 4, '#2f6fd0'); R(626, 146, 2, 8, '#2a2a34'); R(654, 142, 12, 4, '#c0527a'); R(658, 146, 2, 8, '#2a2a34');
    /* coffee machine on its table */
    R(676, 112, 36, 4, '#8a5d3b'); R(676, 112, 36, 1, '#c89a62'); R(680, 116, 4, 12, '#6d4a33'); R(704, 116, 4, 12, '#6d4a33'); S(682, 92, 22, 20, '#2c2c36'); R(684, 94, 18, 6, '#1b1b22'); R(690, 100, 4, 6, '#9a9aa8'); R(686, 106, 12, 6, '#d8d0bc'); R(684, 95, 2, 2, '#e04a3a'); R(688, 95, 2, 2, '#5cff9a'); R(706, 104, 5, 8, '#e8e8f0');
    /* the rug under the desk */
    R(228, 150, 150, 16, '#7a2f35'); R(228, 150, 150, 1, '#a8484f'); R(228, 165, 150, 1, '#4a1a20'); R(232, 153, 142, 10, '#5d2228'); for (let x = 236; x < 372; x += 8) { R(x, 155, 4, 2, '#e0b84a'); R(x + 4, 159, 4, 2, '#e8dfc8'); } for (let x = 228; x < 378; x += 3) { R(x, 166, 1, 3, '#e8dfc8'); R(x, 147, 1, 3, '#e8dfc8'); }
    /* the living room: an open doorway, a Deadpool poster, a neon sign, the TV and PS5 on a cabinet, a sofa with two controllers, a floor lamp and a rug */
    S(712, 8, 12, 126, '#3a2a22'); R(712, 8, 12, 2, '#5a3d29'); R(722, 10, 2, 124, 'rgba(0,0,0,.35)'); R(712, 120, 12, 14, '#2a1a14'); D(724, 0, 356, 100, '#363c66', 140);
    S(746, 32, 44, 66, '#15151a'); R(749, 35, 38, 60, '#b9121e'); g.strokeStyle = '#1a1a1e'; g.lineWidth = 2; g.beginPath(); g.moveTo(752, 40); g.lineTo(784, 92); g.moveTo(784, 40); g.lineTo(752, 92); g.stroke();
    g.fillStyle = '#e0222c'; g.beginPath(); g.arc(768, 62, 15, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(763, 55, 6, 0, 7); g.fill(); g.strokeStyle = '#8a0c14'; g.lineWidth = 1; g.beginPath(); g.moveTo(768, 48); g.lineTo(768, 56); g.moveTo(757, 70); g.lineTo(779, 70); g.stroke();
    g.fillStyle = '#101014'; g.beginPath(); g.ellipse(761, 61, 6.5, 4, -.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(775, 61, 6.5, 4, .4, 0, 7); g.fill(); g.fillStyle = '#f4f4f4'; g.beginPath(); g.ellipse(761, 61, 4, 2, -.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(775, 61, 4, 2, .4, 0, 7); g.fill();
    g.font = '400 9px "Jersey 10", monospace'; g.textAlign = 'center'; g.fillStyle = '#f4f4f4'; g.fillText('DEADPOOL', 768, 86); R(752, 80, 32, 1, '#101014');
    S(826, 26, 100, 22, '#101226'); R(829, 29, 94, 16, '#181b36'); g.font = '400 17px "Jersey 10", monospace'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(80,230,255,.35)'; g.fillText('PLAYER 1', 876, 38); g.fillStyle = '#50e6ff'; g.fillText('PLAYER 1', 876, 37); R(832, 43, 88, 1, '#ff5fa8');
    S(802, 126, 166, 28, '#4a3426'); R(802, 126, 166, 2, '#6b4a33'); S(808, 130, 50, 20, '#3a281d'); R(830, 138, 6, 2, '#e0b84a'); S(862, 130, 50, 20, '#3a281d'); R(884, 138, 6, 2, '#e0b84a'); S(916, 130, 46, 20, '#3a281d'); R(936, 138, 6, 2, '#e0b84a'); R(806, 154, 4, 3, '#1a1008'); R(960, 154, 4, 3, '#1a1008');
    S(814, 60, 132, 64, '#0c0c12'); R(818, 65, 124, 56, '#10141f'); R(872, 124, 20, 3, '#1a1a22'); R(860, 126, 44, 1, '#1a1a22'); R(814, 60, 132, 1, 'rgba(255,255,255,.12)');
    R(950, 98, 3, 28, '#f2f2f6'); R(957, 98, 3, 28, '#f2f2f6'); R(953, 98, 4, 28, '#14141c'); R(950, 98, 10, 1, '#fff'); R(949, 126, 12, 2, '#14141c'); R(952, 96, 6, 2, '#d8d8e4');
    R(790, 156, 196, 20, '#2f3a5f'); R(790, 156, 196, 1, '#4a5a8a'); R(790, 175, 196, 1, '#1a2240'); R(794, 159, 188, 14, '#26304f'); for (let x = 798; x < 980; x += 10) { R(x, 162, 5, 2, '#e0b84a'); R(x + 5, 168, 5, 2, '#e8dfc8'); } for (let x = 790; x < 986; x += 3) { R(x, 176, 1, 3, '#cfd4e8'); R(x, 153, 1, 3, '#cfd4e8'); }
    S(970, 98, 94, 52, '#324060'); R(970, 98, 94, 2, '#4a5a86'); R(978, 92, 78, 38, '#3a4568'); R(978, 92, 78, 2, '#52628e'); for (let i = 0; i < 3; i++) { S(980 + i * 26, 112, 25, 20, '#4a5882'); R(982 + i * 26, 118, 21, 1, 'rgba(0,0,0,.18)'); } S(970, 104, 8, 44, '#2c384f'); S(1056, 104, 8, 44, '#2c384f'); R(972, 150, 4, 4, '#1a1008'); R(1054, 150, 4, 4, '#1a1008');
    S(1038, 100, 14, 14, '#e0b84a'); R(1042, 104, 6, 1, 'rgba(0,0,0,.18)'); S(982, 106, 18, 22, '#c0527a'); for (let y = 110; y < 126; y += 4) R(982, y, 18, 1, 'rgba(255,255,255,.15)');
    R(996, 119, 11, 4, '#f2f2f6'); R(996, 120, 2, 4, '#14141c'); R(1005, 120, 2, 4, '#14141c'); R(999, 119, 5, 1, '#14141c'); R(1010, 121, 11, 4, '#f2f2f6'); R(1010, 122, 2, 4, '#14141c'); R(1019, 122, 2, 4, '#14141c'); R(1013, 121, 5, 1, '#14141c');
    S(992, 46, 16, 20, '#2a2a30'); R(994, 48, 12, 16, '#d8c9a8'); R(996, 52, 8, 8, '#8fb0c8'); S(1014, 52, 20, 14, '#2a2a30'); R(1016, 54, 16, 10, '#c9b6f0'); R(1018, 58, 12, 1, '#8e5bd0');
    R(1070, 62, 2, 90, '#2a2a34'); S(1063, 46, 16, 18, '#e8d9a8'); R(1063, 46, 16, 1, '#fff2c0'); R(1062, 150, 18, 3, '#2a2a34'); R(1065, 148, 12, 2, '#1a1a22');
    /* fairy lights strung along the upper wall (the bulbs themselves twinkle live) */
    for (let x = 360; x <= 1064; x++) R(x, Math.round(this.wy(x)), 1, 1, '#2a2a34'); for (let k = 0; k < 9; k++) { R(360 + k * 88, 7, 2, 5, '#c8c8d8'); R(360 + k * 88, 7, 2, 1, '#fff'); } for (let i = 0; i < 32; i++) { const bx = 372 + i * 22; R(bx, Math.round(this.wy(bx)) + 1, 2, 2, '#3a3a46'); }
    this.post(b, g); this.bakeLights(td); this.bg = b; },
  todNow() { if (this.tod) return this.tod; const hr = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', hourCycle: 'h23' }).format(new Date()); return hr < 6 || hr >= 20 ? 'night' : (hr >= 18 && hr < 20) || (hr >= 6 && hr < 8) ? 'dusk' : 'day'; },
  wy(x) { return 10 + 5 * Math.sin(Math.PI * (((x - 360) % 88) / 88)); },
  spark(x, y, k, n, heart) { for (let i = 0; i < n; i++) this.parts.push({ x: x + (Math.random() - .5) * 6, y, vx: (Math.random() - .5) * (heart ? 14 : 30), vy: -(heart ? 16 : 10) - Math.random() * 22, l: 0, life: heart ? 1.3 : .7 + Math.random() * .5, k, h: !!heart }); },
  /* soft contact shadows and film grain, baked into the room's pixels (dithered, so they stay pixel-art) */
  post(b, g) { const W = WW * K, H = WH * K, id = g.getImageData(0, 0, W, H), d = id.data, dk = new Float32Array(W * H), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const wallO = [[60, 24, 132, 96], [142, 34, 170, 90], [176, 38, 228, 96], [230, 44, 246, 66], [252, 24, 352, 52], [392, 38, 444, 98], [452, 34, 506, 128], [520, 46, 542, 68], [576, 36, 654, 94], [746, 32, 790, 98], [814, 60, 946, 126], [826, 26, 926, 48], [970, 92, 1062, 150], [6, 46, 52, 128], [514, 80, 550, 154], [362, 74, 378, 122], [246, 66, 358, 124]], floorO = [[250, 152, 356, 158], [556, 150, 618, 157], [622, 150, 666, 158], [514, 152, 552, 158], [362, 150, 378, 155], [676, 128, 712, 136], [452, 126, 508, 131], [8, 150, 54, 156], [802, 150, 968, 156], [970, 150, 1064, 156]];
    const cast = (r, ox, oy, rad, st, y0m, y1m) => { const x0 = r[0] + ox, y0 = r[1] + oy, x1 = r[2] + ox, y1 = r[3] + oy; for (let py = Math.max(0, Math.floor((y0 - rad) * K)); py < Math.min(H, Math.ceil((y1 + rad) * K)); py++) { const wy2 = py / K; if (wy2 < y0m || wy2 >= y1m) continue; for (let px = Math.max(0, Math.floor((x0 - rad) * K)); px < Math.min(W, Math.ceil((x1 + rad) * K)); px++) { const wx = px / K; if (wx > r[0] && wx < r[2] && wy2 > r[1] && wy2 < r[3]) continue; const dist = Math.hypot(Math.max(x0 - wx, 0, wx - x1), Math.max(y0 - wy2, 0, wy2 - y1)); if (dist < rad) { const a = (1 - dist / rad) * st, i = py * W + px; if (a > dk[i]) dk[i] = a; } } } };
    wallO.forEach(r => cast(r, 3, 4, 5, .6, 0, 134)); floorO.forEach(r => cast(r, 0, 2, 4, .65, 134, 999));
    let sd = 1337; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, a = dk[i]; let m = 1; if (a > 0) { const v = a * 5, f = Math.floor(v), bb = f + (v - f > (B[(y & 3) * 4 + (x & 3)] + .5) / 16 ? 1 : 0); m = 1 - bb * .08; } sd = (sd * 1664525 + 1013904223) >>> 0; const nz = ((sd >>> 24) / 255 - .5) * 6, j = i * 4; d[j] = clamp(d[j] * m * .98 + nz, 0, 255); d[j + 1] = clamp(d[j + 1] * m + nz, 0, 255); d[j + 2] = clamp(d[j + 2] * m * 1.02 + nz, 0, 255); }
    g.putImageData(id, 0, 0); },
  /* the light of the room: a dithered ambient darkness plus pools of light with bands, each baked once as its own sprite */
  bakeLights(td) { const W = WW * K, H = WH * K, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], mk = (cw, ch) => { const e = document.createElement('canvas'); e.width = cw; e.height = ch; return e; },
      dz = (a, n, x, y) => { const v = clamp(a) * n, f = Math.floor(v); return (v - f > (B[(y & 3) * 4 + (x & 3)] + .5) / 16 ? f + 1 : f) / n; };
    const amb = mk(W, H), ag = amb.getContext('2d'), ai = ag.createImageData(W, H), A0 = td === 'night' ? .44 : td === 'dusk' ? .28 : .07;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const nx = (x / W - .5) * 2, ny = (y / H - .5) * 2, vg = Math.pow(Math.max(0, Math.hypot(nx * .9, ny * .8) - .45), 1.4) * .34, a = dz(A0 + vg + (y > 134 * K ? .05 : 0), 7, x, y), j = (y * W + x) * 4; ai.data[j] = 8; ai.data[j + 1] = 10; ai.data[j + 2] = 32; ai.data[j + 3] = Math.round(a * 255); }
    ag.putImageData(ai, 0, 0);
    const L = (cx, cy, rx, ry, col, str, n) => { const x0 = Math.floor(cx - rx), y0 = Math.floor(cy - ry), cw = Math.ceil(rx * 2) * K, ch = Math.ceil(ry * 2) * K, ho = mk(cw, ch), ti = mk(cw, ch), hg = ho.getContext('2d'), tg = ti.getContext('2d'), hd = hg.createImageData(cw, ch), tdt = tg.createImageData(cw, ch);
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const dx = (x / K - rx) / rx, dy = (y / K - ry) / ry, dd = Math.hypot(dx, dy); if (dd >= 1) continue; const I = Math.pow(1 - dd, 1.6) * str, j = (y * cw + x) * 4; hd.data[j + 3] = Math.round(dz(I, n, x + x0 * K, y + y0 * K) * 255); tdt.data[j] = col[0]; tdt.data[j + 1] = col[1]; tdt.data[j + 2] = col[2]; tdt.data[j + 3] = Math.round(dz(I * .6, 4, x + 1 + x0 * K, y + y0 * K) * 255); }
      hg.putImageData(hd, 0, 0); tg.putImageData(tdt, 0, 0); return { hole: ho, tint: ti, x: x0, y: y0 }; };
    const wc = td === 'night' ? [[130, 160, 255], .55] : td === 'dusk' ? [[255, 150, 120], .7] : [[255, 238, 180], .95], dm = td === 'day' ? .42 : td === 'dusk' ? .78 : 1, list = [];
    list.push(Object.assign(L(98, 66, 125, 130, wc[0], wc[1], 6), { on: () => 1, al: () => 1, tn: .55 }));
    list.push(Object.assign(L(348, 98, 92, 88, [255, 210, 120], 1.25, 6), { u: 1, on: r => r.lamp, al: (r, t) => .95 + .05 * Math.sin(t * 23) * Math.sin(t * 3.1), tn: .6 }));
    list.push(Object.assign(L(288, 90, 80, 66, [110, 255, 170], .95, 5), { u: 1, on: () => 1, al: (r, t) => .85 + .15 * Math.sin(t * 9), tn: .5 }));
    list.push(Object.assign(L(302, 42, 110, 66, [255, 95, 168], .95, 5), { u: 1, on: () => 1, al: (r, t) => .82 + .18 * Math.sin(t * 3), tn: .55 }));
    list.push(Object.assign(L(238, 60, 28, 28, [92, 255, 154], .55, 4), { u: 1, on: () => 1, al: () => 1, tn: .6 }));
    list.push(Object.assign(L(31, 126, 44, 36, [255, 217, 138], .8, 4), { u: 1, on: () => 1, al: () => 1, tn: .5 }));
    list.push(Object.assign(L(692, 104, 50, 44, [255, 170, 100], .8, 5), { u: 1, on: r => r.coffee > 0 || r.steam > 0 || td !== 'day', al: () => 1, tn: .45 }));
    list.push(Object.assign(L(880, 92, 120, 76, [90, 140, 255], 1.1, 5), { u: 1, on: () => 1, al: (r, t) => .8 + .12 * Math.sin(t * 5) + .08 * Math.sin(t * 13.7), tn: .6 }));
    list.push(Object.assign(L(876, 38, 70, 30, [80, 230, 255], .9, 4), { u: 1, on: () => 1, al: (r, t) => .85 + .15 * Math.sin(t * 2.4), tn: .55 }));
    list.push(Object.assign(L(1071, 66, 82, 82, [255, 210, 130], 1.2, 6), { u: 1, on: r => r.lamp2, al: () => 1, tn: .6 }));
    const bulb = [[255, 210, 120], [255, 120, 150], [120, 220, 255], [170, 255, 160]].map(k => L(0, 0, 13, 13, k, .85, 4));
    this.lm = mk(W, H); this.lg = this.lm.getContext('2d'); this.L = { amb, list, bulb, dm, td }; },
  /* the sky in the window moves: clouds by day, birds at dusk, twinkling stars and the odd shooting star at night */
  sky(t, td) { c.save(); c.beginPath(); c.rect(74, 28, 44, 64); c.clip();
    if (td === 'day') { [[0, 40, 1], [34, 49, .7], [60, 34, .55]].forEach(([o, y, k]) => { const x = 46 + ((o + t * 2.2 * k) % 92), ww = Math.round(14 * k + 6); c.fillStyle = 'rgba(255,255,255,.96)'; c.fillRect(Math.round(x), y, ww, 3); c.fillRect(Math.round(x + 4 * k), y - 3, Math.round(10 * k + 3), 3); c.fillStyle = 'rgba(176,204,236,.9)'; c.fillRect(Math.round(x), y + 3, ww, 1); }); }
    else if (td === 'night') { for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(255,246,208,${.35 + .65 * Math.abs(Math.sin(t * 1.3 + i * 2.1))})`; c.fillRect(76 + (i * 23) % 40, 30 + (i * 17) % 28, 1, 1); } const u = (t % 13) / 1.1; if (u < 1) { c.fillStyle = `rgba(255,255,255,${1 - u})`; for (let k = 0; k < 6; k++) c.fillRect(Math.round(114 - u * 32 + k * 2), Math.round(32 + u * 20 - k), 2, 1); } }
    else { c.fillStyle = '#2a1f3a'; const u = (t % 16) / 16; [0, 8].forEach(o => { const x = Math.round(122 - u * 64 - o), y = Math.round(44 + Math.sin(u * 9 + o) * 3 + o * .3), f = Math.floor(t * 6 + o) % 2; c.fillRect(x, y + f, 2, 1); c.fillRect(x + 2, y + 1 - f, 2, 1); c.fillRect(x + 4, y + f, 2, 1); }); }
    c.restore(); c.fillStyle = '#cdbb9c'; c.fillRect(95, 28, 2, 64); c.fillRect(64, 58, 64, 2); },
  /* Eslam: a front-facing sprite drawn at half-pixel detail, with a walk cycle, breathing, blinking, eyes that follow the pointer, and a stretch when idle */
  hero(g, x, y, t) { const d = this.dir, mv = this.mov, ph = this.ph, SP = this.sp || (this.sp = document.createElement('canvas')), OC = this.oc || (this.oc = document.createElement('canvas')); if (SP.width !== 48) { SP.width = OC.width = 48; SP.height = OC.height = 72; }
    const q = SP.getContext('2d'), o = OC.getContext('2d'); q.clearRect(0, 0, 48, 72); const Q = (a, b, ww, hh, k) => { q.fillStyle = k; q.fillRect(24 + (d > 0 ? a : -a - ww), 66 + Math.round(b), ww, hh); };
    const hot = rgb('hot'), skin = '#e0b08a', hair = '#1c1410', jean = '#2a3560', [px, py] = this.world(ptr.x, ptr.y), tg = this.dlg ? [this.dlg.s.sx, y - 28] : this.hov ? [(this.hov.x0 + this.hov.x1) / 2, (this.hov.y0 + this.hov.y1) / 2] : [px, py];
    let lx = clamp((tg[0] - x) / 50, -1, 1), ly = clamp((tg[1] - (y - 28)) / 40, -1, 1); if (ptr.x < 0 && !this.dlg) { lx = 0; ly = 0; } if (mv) { lx = d; ly = 0; } const sat = this.sat, sb = sat ? 8 : 0; if (sat) { lx = 0; ly = sat.k === 'chair' ? -.8 : -.3; }
    const br = (mv ? -Math.abs(Math.cos(ph)) * 1.4 : Math.sin(t * 2) * .7) + sb, st = !mv && !sat && this.idle % 16 > 11 && this.idle % 16 < 12.8, bl = t % 3.7 < .13, ay = i => st ? -15 : mv ? Math.sin(ph + i * Math.PI + Math.PI) * 3.5 : 0;
    /* far arm, legs */
    if (sat) { Q(-8, -9, 16, 5, jean); Q(-8, -9, 16, 1, 'rgba(255,255,255,.1)'); Q(-7, -4, 6, 2, jean); Q(1, -4, 6, 2, jean); Q(-8, -3, 8, 3, '#ececf6'); Q(0, -3, 8, 3, '#ececf6'); Q(-8, -1, 8, 1, '#8f90a8'); Q(0, -1, 8, 1, '#8f90a8'); }
    else [1, 0].forEach(i => { const ps = ph + i * Math.PI, sx = mv ? Math.sin(ps) * 3 : 0, lift = mv ? Math.max(0, Math.cos(ps)) * 3.5 : 0, lx2 = (i ? 0 : -6) + Math.round(sx), ht = Math.round(14 - lift);
      Q(lx2, -17, 6, ht, jean); Q(lx2 + 4, -17, 2, ht, 'rgba(0,0,0,.25)'); Q(lx2, -17, 1, ht, 'rgba(255,255,255,.1)'); Q(lx2 + 1, -10 - Math.round(lift / 2), 4, 1, 'rgba(255,255,255,.08)');
      Q(lx2 - 1, -3 - Math.round(lift), 8, 3, '#ececf6'); Q(lx2 - 1, -3 - Math.round(lift), 8, 1, '#fff'); Q(lx2 - 1, -1 - Math.round(lift), 8, 1, '#8f90a8'); Q(lx2 + 5, -3 - Math.round(lift), 2, 2, '#c9cade'); });
    { const u = st ? -13 : 0; Q(-13, -37 + br + u, 4, 15, hot); Q(-13, -37 + br + u, 4, 15, 'rgba(0,0,0,.28)'); Q(-13, -23 + br + (st ? -13 : ay(0)), 4, 3, skin); }
    /* torso: hoodie with hood collar, pocket, drawstrings */
    Q(-9, -39 + br, 18, 23, hot); Q(5, -39 + br, 4, 23, 'rgba(0,0,0,.24)'); Q(-9, -39 + br, 2, 23, 'rgba(255,255,255,.14)'); Q(-9, -39 + br, 18, 2, 'rgba(255,255,255,.2)'); Q(-9, -19 + sb, 18, 3, 'rgba(0,0,0,.3)'); Q(-9, -19 + sb, 18, 1, 'rgba(255,255,255,.12)');
    Q(-5, -28 + br, 10, 7, 'rgba(0,0,0,.16)'); Q(-5, -28 + br, 10, 1, 'rgba(0,0,0,.25)'); Q(-1, -28 + br, 1, 7, 'rgba(0,0,0,.14)'); Q(-3, -37 + br, 1, 8, '#e8e8f4'); Q(2, -37 + br, 1, 7, '#e8e8f4'); Q(-3, -29 + br, 1, 1, '#9a9ab4'); Q(2, -30 + br, 1, 1, '#9a9ab4');
    /* near arm */
    Q(9, -37 + br + (st ? -13 : 0), 4, 15, hot); Q(9, -37 + br + (st ? -13 : 0), 1, 15, 'rgba(255,255,255,.14)'); Q(9, -23 + br + (st ? -13 : ay(1)), 4, 3, skin); Q(9, -22 + br + (st ? -13 : ay(1)), 4, 1, 'rgba(0,0,0,.14)');
    /* neck, collar, head */
    const hx = Math.round(lx * 1.3) * d, hy = Math.round(br) + (st ? 1 : 0); Q(-8, -42 + br, 16, 5, hot); Q(-8, -42 + br, 16, 1, 'rgba(255,255,255,.2)'); Q(-8, -39 + br, 16, 2, 'rgba(0,0,0,.28)'); Q(-2, -44 + br, 4, 3, '#c8946e');
    Q(-7 + hx, -58 + hy, 14, 15, skin); Q(3 + hx, -58 + hy, 4, 15, 'rgba(0,0,0,.1)'); Q(-8 + hx, -52 + hy, 1, 4, '#c8946e'); Q(7 + hx, -52 + hy, 1, 4, '#c8946e');
    Q(-8 + hx, -61 + hy, 16, 6, hair); Q(-8 + hx, -57 + hy, 2, 6, hair); Q(6 + hx, -57 + hy, 2, 6, hair); Q(-6 + hx, -55 + hy, 9, 2, hair); Q(-6 + hx, -60 + hy, 5, 1, '#3a2a20'); Q(2 + hx, -59 + hy, 3, 1, '#3a2a20');
    [-4, 1].forEach(ex => { if (bl) Q(ex + hx, -50 + hy, 3, 1, hair); else { Q(ex + hx, -51 + hy, 3, 3, '#fff'); Q(ex + hx + ((lx > .3) === (d > 0) ? 1 : 0), -51 + hy + (ly > .4 ? 1 : 0), 2, 2, '#141018'); } Q(ex + hx, -54 + hy, 3, 1, hair); });
    Q(-1 + hx, -49 + hy, 2, 2, '#cc9a74'); Q(-2 + hx, -45 + hy, 4, 1, '#8a4a3a'); Q(-3 + hx, -46 + hy, 1, 1, '#8a4a3a'); Q(2 + hx, -46 + hy, 1, 1, '#8a4a3a');
    /* outline, then onto the room */
    o.clearRect(0, 0, 48, 72); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => o.drawImage(SP, a, b)); o.globalCompositeOperation = 'source-in'; o.fillStyle = '#0b0c1c'; o.fillRect(0, 0, 48, 72); o.globalCompositeOperation = 'source-over'; o.drawImage(SP, 0, 0);
    const X = Math.round(x * 2) / 2, Y = Math.round(y * 2) / 2; g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(X - 7, Y - 1, 14, 2); g.fillRect(X - 5, Y - 2, 10, 1); g.fillRect(X - 5, Y + 1, 10, 1); g.drawImage(OC, X - 12, Y - 33, 24, 36); },
  /* Oreo the cat: wanders, sits, grooms, sleeps (on the rug at night), comes to say hello, and purrs hearts when she is petted */
  pet(g, t, dt) { const ct = this.cat, hd = Math.abs(this.x - ct.x), night = this.todNow() === 'night'; ct.t += dt; if (ct.hop > 0) ct.hop -= dt;
    const pick = () => { const r = Math.random(); ct.t = 0; if (hd < 90 && r < .25) { ct.st = 'walk'; ct.tx = clamp(this.x + (Math.random() < .5 ? -26 : 26), 16, WW - 16); ct.ty = clamp(this.y + 8, 146, 184); } else if (r < .5) { ct.st = 'walk'; ct.tx = clamp(ct.x + (Math.random() - .5) * 280, 16, WW - 16); ct.ty = 148 + Math.random() * 36; } else if (r < (night ? .82 : .68)) { ct.st = 'sleep'; ct.dur = 14 + Math.random() * 10; if (night) { ct.st = 'walk'; ct.tx = 300; ct.ty = 160; ct.sl = 1; } } else if (r < .86) { ct.st = 'groom'; ct.dur = 3; } else { ct.st = 'sit'; ct.dur = 3 + Math.random() * 3; } };
    if (ct.st === 'walk') { const dx = ct.tx - ct.x, dy = ct.ty - ct.y, dd = Math.hypot(dx, dy); if (dd < 1.5) { ct.t = 0; if (ct.sl) { ct.sl = 0; ct.st = 'sleep'; ct.dur = 20; } else { ct.st = 'sit'; ct.dur = 2.5; } } else { const sp = Math.min(dd, 26 * dt); ct.x += dx / dd * sp; ct.y += dy / dd * sp; ct.dir = dx > 0 ? 1 : -1; } }
    else { if (ct.st === 'sleep' && hd < 24 && this.mov) { ct.st = 'sit'; ct.t = 0; ct.dur = 2; } if (ct.t > ct.dur) pick(); if (ct.st === 'sleep' && Math.floor(t * .7) !== Math.floor((t - dt) * .7)) this.parts.push({ x: ct.x + ct.dir * 6, y: ct.y - 12, vx: 4, vy: -7, l: 0, life: 1.6, k: '#cfd6ff', z: true }); }
    const SP = this.cp || (this.cp = document.createElement('canvas')), OC = this.co || (this.co = document.createElement('canvas')); if (SP.width !== 44) { SP.width = OC.width = 44; SP.height = OC.height = 36; } const q = SP.getContext('2d'), o = OC.getContext('2d'); q.clearRect(0, 0, 44, 36);
    const d = ct.dir, Q = (a, b, ww, hh, k) => { q.fillStyle = k; q.fillRect(22 + (d > 0 ? a : -a - ww), 31 + Math.round(b), ww, hh); }, fur = '#2e2e3a', lt = '#f2f2f6', dk = '#1a1a22', bl = t % 4.1 < .12, sw = Math.round(Math.sin(t * 3) * 2), hp = ct.hop > 0 ? -Math.sin((.5 - ct.hop) / .5 * Math.PI) * 7 : 0;
    if (ct.st === 'walk') { const p2 = t * 11; [[-9, 0], [-6, 1], [4, 1], [7, 0]].forEach(([lx, k], i) => { const lf = Math.max(0, Math.sin(p2 + (i % 2) * Math.PI)) * 3; Q(lx, -5 - lf, 2, 5, i % 2 ? dk : fur); });
      Q(-10, -14, 20, 9, fur); Q(-10, -7, 20, 2, lt); [-6, -1, 4].forEach(sx => Q(sx, -14, 2, 4, dk)); Q(-10, -14, 20, 1, 'rgba(255,255,255,.2)');
      [[-12, -13], [-14, -16 + sw], [-14, -19 + sw], [-13, -22 + sw]].forEach(([tx, ty]) => Q(tx, ty, 2, 3, fur)); Q(-13, -22 + sw, 2, 1, dk);
      Q(8, -20, 10, 9, fur); Q(16, -16, 3, 5, lt); Q(13, -20, 2, 3, lt); Q(8, -22, 2, 3, fur); Q(15, -22, 2, 3, fur); Q(9, -21, 1, 1, '#e87a8a'); Q(16, -21, 1, 1, '#e87a8a'); Q(14, -17, 2, 2, '#7fe0a0'); Q(15, -17, 1, 2, '#141018'); Q(18, -15, 1, 1, '#e87a8a'); Q(10, -20, 6, 1, dk); }
    else if (ct.st === 'sleep') { const br2 = Math.round(Math.sin(t * 1.6) * .6 + .5); Q(-10, -8 - br2, 20, 8 + br2, fur); Q(-8, -10 - br2, 16, 2, fur); Q(-10, -3, 20, 3, lt); [-5, 0, 5].forEach(sx => Q(sx, -10 - br2, 2, 4, dk)); Q(-10, -8 - br2, 20, 1, 'rgba(255,255,255,.18)'); Q(6, -8, 9, 7, fur); Q(6, -10, 2, 3, fur); Q(12, -10, 2, 3, fur); Q(10, -4, 3, 1, '#141018'); Q(-13, -4, 4, 3, dk); Q(-11, -2, 6, 2, fur); }
    else { const gr = ct.st === 'groom'; Q(-7, -17, 14, 17, fur); Q(-4, -13, 8, 12, lt); Q(3, -17, 4, 17, 'rgba(0,0,0,.14)'); Q(-5, -4, 4, 4, lt); Q(1, -4, 4, 4, lt);
      const hy2 = gr ? Math.round(Math.sin(t * 8)) : 0; Q(-6, -27 + hy2, 12, 11, fur); Q(-6, -30 + hy2, 3, 4, fur); Q(3, -30 + hy2, 3, 4, fur); Q(-5, -29 + hy2, 1, 2, '#e87a8a'); Q(4, -29 + hy2, 1, 2, '#e87a8a'); Q(-6, -27 + hy2, 12, 1, dk); Q(-1, -27 + hy2, 2, 6, lt); Q(-4, -20 + hy2, 8, 4, lt);
      if (bl || gr) { Q(-4, -22 + hy2, 3, 1, '#141018'); Q(1, -22 + hy2, 3, 1, '#141018'); } else { Q(-4, -23 + hy2, 3, 3, '#7fe0a0'); Q(1, -23 + hy2, 3, 3, '#7fe0a0'); Q(-3, -23 + hy2, 1, 3, '#141018'); Q(2, -23 + hy2, 1, 3, '#141018'); }
      Q(-1, -20 + hy2, 2, 1, '#e87a8a'); Q(-6, -21 + hy2, 2, 1, 'rgba(255,255,255,.5)'); Q(4, -21 + hy2, 2, 1, 'rgba(255,255,255,.5)'); if (gr) Q(2, -19, 3, 6, lt); [[7, -3], [10, -3 + (sw > 0 ? 0 : 1)], [13, -4]].forEach(([tx, ty]) => Q(tx, ty, 3, 2, fur)); Q(12, -4, 3, 1, dk); }
    o.clearRect(0, 0, 44, 36); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => o.drawImage(SP, a, b)); o.globalCompositeOperation = 'source-in'; o.fillStyle = '#4a4a66'; o.fillRect(0, 0, 44, 36); o.globalCompositeOperation = 'source-over'; o.drawImage(SP, 0, 0);
    const X = Math.round(ct.x * 2) / 2, Y = Math.round(ct.y * 2) / 2; g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(X - 7, Y - 1, 14, 2); g.fillRect(X - 5, Y + 1, 10, 1); g.drawImage(OC, X - 11, Y - 15.5 + hp, 22, 18); },
  /* Karen: froggy hoodie, carrying Chipotle, strolling about the flat */
  karen(g, t, dt) { const k = this.kr; if (this.dlg && this.dlg.s.sx === k.x) k.wait = Math.max(k.wait, 1);
    if (k.wait > 0) { k.wait -= dt; k.mov = false; if (Math.abs(this.x - k.x) < 70) k.dir = this.x > k.x ? 1 : -1; if (k.wait <= 0) { k.tx = clamp(k.x + (Math.random() - .5) * 460, 24, WW - 24); k.ty = 148 + Math.random() * 34; } }
    else { const dx = k.tx - k.x, dy = k.ty - k.y, dd = Math.hypot(dx, dy); if (dd < 1.5) { k.wait = 3 + Math.random() * 6; k.mov = false; } else { const sp = Math.min(dd, 20 * dt); k.x += dx / dd * sp; k.y += dy / dd * sp; k.ph += sp * .36; k.mov = true; if (Math.abs(dx) > .5) k.dir = dx > 0 ? 1 : -1; } }
    const SP = this.ks || (this.ks = document.createElement('canvas')), OC = this.ko || (this.ko = document.createElement('canvas')); if (SP.width !== 48) { SP.width = OC.width = 48; SP.height = OC.height = 80; } const q = SP.getContext('2d'), o = OC.getContext('2d'); q.clearRect(0, 0, 48, 80);
    const d = k.dir, mv = k.mov, ph = k.ph, Q = (a, b, ww, hh, kk) => { q.fillStyle = kk; q.fillRect(24 + (d > 0 ? a : -a - ww), 74 + Math.round(b), ww, hh); }, gr = '#4fae55', gd = '#2f7d3a', skin = '#e8b894', hair = '#3a2418', jean = '#5a6fa8', br = mv ? -Math.abs(Math.cos(ph)) * 1.2 : Math.sin(t * 1.8) * .6, bl = (t + 1.3) % 3.9 < .13, hy = Math.round(br);
    [1, 0].forEach(i => { const ps = ph + i * Math.PI, sx = mv ? Math.sin(ps) * 3 : 0, lift = mv ? Math.max(0, Math.cos(ps)) * 3.5 : 0, lx = (i ? 0 : -6) + Math.round(sx), ht = Math.round(14 - lift); Q(lx, -17, 6, ht, jean); Q(lx + 4, -17, 2, ht, 'rgba(0,0,0,.22)'); Q(lx, -17, 1, ht, 'rgba(255,255,255,.12)'); Q(lx - 1, -3 - Math.round(lift), 8, 3, '#f0e6d8'); Q(lx - 1, -1 - Math.round(lift), 8, 1, '#a89a88'); });
    Q(-9, -39 + br, 18, 23, gr); Q(5, -39 + br, 4, 23, 'rgba(0,0,0,.24)'); Q(-9, -39 + br, 2, 23, 'rgba(255,255,255,.16)'); Q(-9, -19, 18, 3, gd); Q(-5, -32 + br, 10, 9, '#6cc572'); Q(-5, -32 + br, 10, 1, 'rgba(255,255,255,.25)');
    /* hood up with two frog eyes on top */
    Q(-10, -64 + hy, 20, 22, gr); Q(6, -64 + hy, 4, 22, 'rgba(0,0,0,.22)'); Q(-10, -64 + hy, 20, 2, 'rgba(255,255,255,.2)'); Q(-10, -42 + hy, 20, 2, gd);
    [-9, 3].forEach(ex => { Q(ex, -69 + hy, 6, 6, gr); Q(ex, -69 + hy, 6, 1, 'rgba(255,255,255,.25)'); Q(ex + 1, -68 + hy, 4, 4, '#fff'); Q(ex + 2 + (d > 0 ? 1 : 0), -67 + hy, 2, 3, '#101014'); });
    Q(-6, -58 + hy, 12, 14, skin); Q(3, -58 + hy, 3, 14, 'rgba(0,0,0,.08)'); Q(-7, -59 + hy, 14, 1, gd);
    Q(-6, -58 + hy, 12, 3, hair); Q(-7, -56 + hy, 2, 14, hair); Q(5, -56 + hy, 2, 14, hair); Q(-4, -56 + hy, 4, 2, hair); Q(-6, -57 + hy, 4, 1, '#5a3a28');
    [-4, 2].forEach(ex => { if (bl) Q(ex, -51 + hy, 3, 1, hair); else { Q(ex, -52 + hy, 3, 2, '#2a1a12'); Q(ex + 1, -52 + hy, 1, 1, '#fff'); } Q(ex, -54 + hy, 3, 1, hair); });
    Q(-2, -47 + hy, 4, 1, '#b5503f'); Q(-3, -48 + hy, 1, 1, '#b5503f'); Q(2, -48 + hy, 1, 1, '#b5503f'); Q(-5, -49 + hy, 2, 1, 'rgba(255,110,110,.45)'); Q(3, -49 + hy, 2, 1, 'rgba(255,110,110,.45)');
    /* a Chipotle takeout bag, held in both hands: kraft paper, the maroon label, a foil-wrapped burrito peeking out */
    const tb = br; Q(-4, -41 + tb, 9, 6, '#d8d8e2'); Q(-4, -41 + tb, 9, 1, '#fff'); Q(3, -40 + tb, 2, 5, '#a8a8b8'); Q(-9, -35 + tb, 18, 15, '#c9a06a'); Q(-9, -35 + tb, 18, 3, '#b88a52'); Q(-9, -35 + tb, 18, 1, '#e0bd8a'); Q(5, -32 + tb, 4, 12, 'rgba(0,0,0,.18)'); Q(-9, -22 + tb, 18, 2, 'rgba(0,0,0,.2)');
    Q(-6, -30 + tb, 12, 8, '#a81c1c'); Q(-6, -30 + tb, 12, 1, '#c8362c'); Q(-4, -29 + tb, 8, 1, '#f4e8d8'); Q(-4, -26 + tb, 8, 1, '#f4e8d8'); Q(-1, -28 + tb, 2, 2, '#f4e8d8'); Q(1, -27 + tb, 2, 1, '#f4e8d8');
    Q(-13, -37 + br, 4, 15, gr); Q(-13, -37 + br, 1, 15, 'rgba(255,255,255,.16)'); Q(9, -37 + br, 4, 15, gr); Q(9, -37 + br, 4, 15, 'rgba(0,0,0,.2)'); Q(-12, -23 + br, 4, 3, skin); Q(8, -23 + br, 4, 3, skin);
    o.clearRect(0, 0, 48, 80); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => o.drawImage(SP, a, b)); o.globalCompositeOperation = 'source-in'; o.fillStyle = '#0b0c1c'; o.fillRect(0, 0, 48, 80); o.globalCompositeOperation = 'source-over'; o.drawImage(SP, 0, 0);
    const X = Math.round(k.x * 2) / 2, Y = Math.round(k.y * 2) / 2; g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(X - 7, Y - 1, 14, 2); g.fillRect(X - 5, Y - 2, 10, 1); g.fillRect(X - 5, Y + 1, 10, 1); g.drawImage(OC, X - 12, Y - 37, 24, 40); },
  wrap(s, n, mw) { c.font = this.fnt(n); const lines = []; String(s).split('\n').forEach(p => { let ln = ''; p.split(' ').forEach(wd => { const u = ln ? ln + ' ' + wd : wd; if (c.measureText(u).width > mw && ln) { lines.push(ln); ln = wd; } else ln = u; }); lines.push(ln); }); return lines; },
  /* a centred card with a title, some text and a row of buttons */
  screen(ti, body, btns, extra) { const bw = Math.min(w - 32, 540), x = (w - bw) / 2, mw = bw - 40, n = 19, lh = Math.round(n * 1.45), th = this.wrap(ti, 26, mw).length * 38, bl = this.wrap(body, n, mw).length * lh, H = 26 + th + 10 + bl + (extra || 0) + 20 + 44 + 18, y = Math.max(58, (h - 30 - H) / 2);
    this.box(x, y, bw, H, '#0f1024', rgb('hot')); this.txt(ti.toUpperCase(), w / 2, y + 22, 26, rgb('hot'), 'center', mw, 38); this.txt(body, ar() ? x + bw - 20 : x + 20, y + 22 + th + 10, n, '#e8e8f4', 'start', mw, lh);
    const bwid = 150, tot = btns.length * bwid + (btns.length - 1) * 12; btns.forEach((b, i) => this.bt(b[0], w / 2 - tot / 2 + i * (bwid + 12), y + H - 62, bwid, 44, b[1], { sel: i === 0, n: 18 })); return y + 22 + th + 10 + bl; },
  /* a speech box in CSS pixels, with the type typed out */
  dialog(t) { const s = this.dlg.s, ti = P2(s.ti), lines = s.tx(), bw = Math.min(w - 24, 560), pad = 18, fs = 20, lh = Math.round(fs * 1.45), rtl = ar(), mw = bw - pad * 2; const wrapped = []; lines.forEach(q => this.wrap(q, fs, mw).forEach(l => wrapped.push(l)));
    const bh = pad * 2 + lh * (wrapped.length + 1) + 8 + 38, bx = (w - bw) / 2, by = Math.max(12, h - bh - 26), x0 = rtl ? bx + bw - pad : bx + pad, n = Math.floor((performance.now() - this.dlg.t0) / 18);
    c.fillStyle = 'rgba(8,8,20,.55)'; c.fillRect(0, 0, w, h); this.box(bx, by, bw, bh, '#0f1024', rgb('hot')); this.txt(ti.toUpperCase(), x0, by + pad, fs + 3, rgb('hot'), 'start');
    c.font = this.fnt(fs); c.fillStyle = '#e8e8f4'; let used = 0; wrapped.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, n - used)); used += ln.length; this.txt(part, x0, by + pad + lh * (i + 1) + 8, fs, '#e8e8f4', 'start'); });
    const lab = L2('Close', 'إغلاق'); let bx2 = rtl ? bx + bw - pad - 96 : bx + pad; this.bt(lab, bx2, by + bh - pad - 32, 96, 32, () => { this.dlg = null; }, { sel: true, n: 17 });
    if (s.act) this.bt(P2(s.act), rtl ? bx2 - 146 : bx2 + 106, by + bh - pad - 32, 136, 32, () => { location.href = 'mailto:' + HIDE(); }, { n: 17 }); },
  /* the missions list, with the credit */
  missions() { const ids = ['trash', 'road', 'doc', 'comm', 'deutsch'], bw = Math.min(w - 24, 580), x = (w - bw) / 2, rh = clamp((h - 190) / 5 - 8, 44, 62), H = 58 + ids.length * (rh + 8) + 70, y = Math.max(6, (h - H) / 2), rtl = ar();
    c.fillStyle = 'rgba(8,8,20,.7)'; c.fillRect(0, 0, w, h); this.box(x, y, bw, H, '#0f1024', rgb('hot')); this.txt(L2('SIDE MISSIONS', 'مهام جانبية'), rtl ? x + bw - 18 : x + 18, y + 16, 24, rgb('hot'), 'start');
    this.bt('✕', x + (rtl ? 12 : bw - 50), y + 10, 38, 34, () => { this.panel = false; }, { n: 16 });
    ids.forEach((id, i) => { const ry = y + 54 + i * (rh + 8), M = this.M, ok = M[id + 'Ok'], st = { trash: L2('Best ', 'الأفضل ') + (M.trash || 0), road: L2('Best ', 'الأفضل ') + (M.road || 0) + '/7', doc: ok ? L2('Done', 'أُنجزت') : '—', comm: L2('Best ', 'الأفضل ') + (M.comm || 0) + '%', deutsch: L2('Best ', 'الأفضل ') + (M.deutsch || 0) + '/10' }[id];
      const hot = ptr.x >= x + 8 && ptr.x <= x + bw - 8 && ptr.y >= ry && ptr.y <= ry + rh; c.fillStyle = hot ? '#2a2f66' : '#1a1d3e'; c.fillRect(x + 8, ry, bw - 16, rh); c.fillStyle = ok ? '#e0b84a' : '#3a3f78'; c.fillRect(rtl ? x + bw - 12 : x + 8, ry, 4, rh);
      const ex = rtl ? x + bw - 26 : x + 26; this.txt(P2(MIS[id].ti), ex, ry + 5, 20, '#e8e8f4', 'start'); this.txt(P2(MIS[id].goal), ex, ry + rh - 22, 13, '#9aa0d0', 'start', bw - 150, 16); this.txt((ok ? '★ ' : '') + st, rtl ? x + 26 : x + bw - 26, ry + 8, 17, ok ? '#e0b84a' : '#9aa0d0', 'end'); this.btns.push({ x: x + 8, y: ry, w: bw - 16, h: rh, fn: () => this.startM(id) }); });
    const cy = y + H - 62; this.txt(L2('The first four missions are based on the project at', 'المهام الأربع الأولى مستوحاة من المشروع على'), w / 2, cy, 13, '#9aa0d0', 'center', bw - 20, 16); c.font = this.fnt(14); const tw = c.measureText(CRED).width + 16, ly = cy + 22, hit = ptr.y > ly - 2 && ptr.y < ly + 26 && Math.abs(ptr.x - w / 2) < tw / 2;
    this.txt(CRED, w / 2, ly, 15, hit ? '#fff' : rgb('hot'), 'center'); this.btns.push({ x: w / 2 - tw / 2, y: ly - 2, w: tw, h: 26, fn: () => window.open(CREDURL, '_blank', 'noopener') }); },
  frame(t) { c.fillStyle = '#0c0d1c'; c.fillRect(0, 0, w, h); if (!this.ready || !this.bg) return; const dt = Math.min(.05, t - (this.last || t)); this.last = t; this.btns = [];
    if (this.ms) { this.scan(); this.ms.draw(t, dt); setHud(''); return; }
    /* walking: the keys, or a spot clicked on the floor (the floor has some depth) */
    const kd = (this.keys.arrowright || this.keys.d ? 1 : 0) - (this.keys.arrowleft || this.keys.a ? 1 : 0), ky = (this.keys.arrowdown || this.keys.s ? 1 : 0) - (this.keys.arrowup || this.keys.w ? 1 : 0);
    if ((kd || ky) && !this.dlg && !this.panel) { if (kd) this.tx = clamp(this.x + kd * 30, 14, WW - 14); if (ky) this.ty = clamp(this.y + ky * 24, 146, 184); this.pend = null; }
    const dx = this.tx - this.x, dy = this.ty - this.y, dd = Math.hypot(dx, dy); this.mov = !this.dlg && !this.panel && !this.sat && dd > 1;
    if (this.mov) { if (Math.abs(dx) > .5) this.dir = dx > 0 ? 1 : -1; const sp = Math.min(dd, 78 * dt); this.x += dx / dd * sp; this.y += dy / dd * sp; this.ph += sp * .34; this.idle = 0; this.fs = (this.fs || 0) + sp; if (this.fs > 10) { this.fs = 0; this.parts.push({ x: this.x - this.dir * 3, y: this.y - 1, vx: -this.dir * 6, vy: -3, l: 0, life: .45, k: 'rgba(220,210,200,.5)', d: 1 }); } } else this.idle += dt;
    if (!this.mov && this.pend && !this.dlg && !this.panel) this.open(this.pend);
    const s = h / WH, vw = w / s, td = this.todNow(); this.s = s; this.off = vw > WW ? (vw - WW) / 2 : 0; this.cam = vw >= WW ? 0 : clamp(this.x - vw / 2, 0, WW - vw);
    c.imageSmoothingEnabled = false; c.setTransform(dpr * s, 0, 0, dpr * s, (this.off - this.cam) * s * dpr, 0); c.drawImage(this.bg, 0, 0, WW, WH);
    this.sky(t, td);
    /* life in the room: a terminal that types, a neon that hums, a clock that tells the Berlin time, steam, dust in the window light, fairy lights */
    c.fillStyle = '#5cff9a'; [[270, 72, 16], [270, 77, 26], [270, 82, 20], [270, 87, 10], [270, 92, 22]].forEach(([x, y, ww], i) => c.fillRect(x, y, Math.min(ww, 4 + Math.floor((t * 14 + i * 6) % 40)), 2)); if (Math.floor(t * 2) % 2) c.fillRect(270, 96, 5, 2);
    c.fillStyle = `rgba(255,95,168,${.05 + .05 * Math.sin(t * 3)})`; c.fillRect(255, 27, 94, 22);
    const tp = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()), [hh, mm] = tp.split(':').map(Number), ah = (hh % 12 + mm / 60) / 12 * 6.2832 - 1.5708, am = mm / 60 * 6.2832 - 1.5708;
    c.strokeStyle = '#2a2a34'; c.lineWidth = 1; c.beginPath(); c.moveTo(531, 57); c.lineTo(531 + Math.cos(ah) * 4, 57 + Math.sin(ah) * 4); c.moveTo(531, 57); c.lineTo(531 + Math.cos(am) * 6, 57 + Math.sin(am) * 6); c.stroke();
    if (this.steam > 0) { this.steam -= dt; c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 6; i++) { const ph = (t * 1.4 + i / 6) % 1; c.fillRect(Math.round(693 + Math.sin(ph * 9 + i) * 2), Math.round(90 - ph * 18), 2, 2); } }
    c.fillStyle = 'rgba(255,240,190,.45)'; this.dust.forEach(d => { const yy = (d.y + t * 3 * d.v) % 130 + 20, xx = d.x + Math.sin(t * .6 + d.p) * 6; if (xx > 60 && xx < 230) c.fillRect(Math.round(xx), Math.round(yy), 1, 1); });
    /* the TV plays a racing game, the PS5 breathes blue */
    { const X = 818, Y = 65; c.fillStyle = '#16245a'; c.fillRect(X, Y, 124, 30); c.fillStyle = '#ff9a5c'; c.fillRect(X + 86, Y + 12, 14, 14); c.fillStyle = '#ffd27a'; c.fillRect(X + 86, Y + 12, 14, 2); c.fillStyle = '#2a1a4a'; for (let i = 0; i < 6; i++) c.fillRect(X + i * 22 + ((i * 7) % 5), Y + 24 - (i * 5) % 7, 14, 8); c.fillStyle = '#2d6a3a'; c.fillRect(X, Y + 30, 124, 26); c.fillStyle = '#3a3a48'; c.beginPath(); c.moveTo(X + 56, Y + 30); c.lineTo(X + 68, Y + 30); c.lineTo(X + 112, Y + 56); c.lineTo(X + 12, Y + 56); c.fill();
      c.fillStyle = '#ffd27a'; for (let i = 0; i < 6; i++) { const u = (t * 1.1 + i / 6) % 1, yy = Y + 30 + u * u * 26, ww = 1 + u * 3; c.fillRect(X + 62 - ww / 2, yy, ww, 1 + u * 3); } c.fillStyle = '#c0392b'; const cx = X + 62 + Math.sin(t * 1.3) * 10; c.fillRect(cx - 7, Y + 46, 14, 6); c.fillStyle = '#f4f0e0'; c.fillRect(cx - 5, Y + 44, 10, 3); c.fillStyle = '#111'; c.fillRect(cx - 8, Y + 50, 3, 3); c.fillRect(cx + 5, Y + 50, 3, 3);
      c.font = '400 9px "Jersey 10", monospace'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = '#fff'; c.fillText('LAP 2/3', X + 4, Y + 3); c.fillText(String(120 + Math.floor(t * 3 % 60)) + ' km/h', X + 80, Y + 46 + 6); c.fillStyle = `rgba(74,163,255,${.45 + .45 * Math.sin(t * 3)})`; c.fillRect(954, 100, 2, 24); }
    const BC = ['#ffd27a', '#ff7896', '#78dcff', '#aaffa0']; this.tw.forEach((b, i) => { b.i = i; const by = this.wy(b.x) + 2, a = .45 + .55 * (.5 + .5 * Math.sin(t * 2.2 + b.p)); c.fillStyle = BC[i % 4]; c.globalAlpha = a; c.fillRect(Math.round(b.x), Math.round(by), 2, 3); c.globalAlpha = 1; });
    /* Eslam, Karen and Oreo, whoever is further down the floor is drawn in front */
    const ct = this.cat; this.cat.y = clamp(this.cat.y, 146, 186); const acts = [[this.y, () => this.hero(c, this.x, this.y, t)], [ct.y, () => this.pet(c, t, dt)], [this.kr.y, () => this.karen(c, t, dt)]].sort((a, b) => a[0] - b[0]); if (!this.hov) this.hov = null; acts.forEach(a => a[1]());
    /* particles: footstep dust, hearts, sparks, sleepy z's */
    this.parts = this.parts.filter(p => (p.l += dt) < p.life); this.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; if (!p.h && !p.z && !p.d) p.vy += 40 * dt; const a = 1 - p.l / p.life, X = Math.round(p.x), Y = Math.round(p.y);
      if (p.h) { c.fillStyle = `rgba(255,90,110,${a})`; c.fillRect(X, Y, 2, 1); c.fillRect(X + 3, Y, 2, 1); c.fillRect(X, Y + 1, 5, 2); c.fillRect(X + 1, Y + 3, 3, 1); c.fillRect(X + 2, Y + 4, 1, 1); }
      else if (p.z) { c.globalAlpha = a; c.fillStyle = p.k; c.fillRect(X, Y, 3, 1); c.fillRect(X + 2, Y + 1, 1, 1); c.fillRect(X + 1, Y + 2, 1, 1); c.fillRect(X, Y + 3, 3, 1); c.globalAlpha = 1; }
      else { c.globalAlpha = a; c.fillStyle = p.k; c.fillRect(X, Y, p.d ? 2 : 1, p.d ? 2 : 1); c.globalAlpha = 1; } });
    /* the light: dithered darkness with pools cut out of it, then a warm tint added on top */
    const L = this.L, lg = this.lg; lg.globalCompositeOperation = 'source-over'; lg.globalAlpha = 1; lg.clearRect(0, 0, this.lm.width, this.lm.height); lg.drawImage(L.amb, 0, 0); lg.globalCompositeOperation = 'destination-out';
    const lit = L.list.filter(l => l.on(this)), la = l => Math.min(1, l.al(this, t) * (l.u ? L.dm : 1)); lit.forEach(l => { lg.globalAlpha = la(l); lg.drawImage(l.hole, l.x * K, l.y * K); });
    this.tw.forEach((b, i) => { lg.globalAlpha = .5 * (.5 + .5 * Math.sin(t * 2.2 + b.p)) * (td === 'day' ? .3 : 1); lg.drawImage(L.bulb[i % 4].hole, Math.round((b.x - 12) * K), Math.round((this.wy(b.x) - 10) * K)); }); lg.globalAlpha = 1;
    c.drawImage(this.lm, 0, 0, WW, WH); c.globalCompositeOperation = 'lighter'; lit.forEach(l => { c.globalAlpha = la(l) * l.tn * .5; c.drawImage(l.tint, l.x, l.y, l.tint.width / K, l.tint.height / K); });
    this.tw.forEach((b, i) => { c.globalAlpha = .45 * (.5 + .5 * Math.sin(t * 2.2 + b.p)) * (td === 'day' ? .3 : 1); c.drawImage(L.bulb[i % 4].tint, b.x - 12, this.wy(b.x) - 10, 26, 26); }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    /* quest markers over the missions, the name tag of what the pointer is on */
    ['road', 'doc', 'trash', 'comm', 'deutsch'].forEach(id => { const q = this.HS.find(k => k.id === { road: 'road', doc: 'cab', trash: 'bins', comm: 'tab', deutsch: 'board' }[id]), cx = Math.round((q.x0 + q.x1) / 2), bob = Math.round(Math.sin(t * 4 + cx) * 1.5), y = q.y0 - 14 + bob;
      if (this.M[id + 'Ok']) { c.fillStyle = '#e0b84a'; c.fillRect(cx - 1, y, 3, 9); c.fillRect(cx - 4, y + 3, 9, 3); c.fillRect(cx - 3, y + 1, 7, 7); } else { c.fillStyle = rgb('hot'); c.fillRect(cx - 3, y, 7, 11); c.fillStyle = '#0f1024'; c.fillRect(cx - 1, y + 2, 3, 4); c.fillRect(cx - 1, y + 8, 3, 2); } });
    const hv = this.hov && !this.dlg && !this.panel ? this.hov : null; if (hv) { c.strokeStyle = rgb('hot'); c.lineWidth = 1; c.setLineDash([2, 2]); c.strokeRect(hv.x0 + .5, hv.y0 + .5, hv.x1 - hv.x0, hv.y1 - hv.y0); c.setLineDash([]); }
    const nr = this.near(); if (nr && !this.sat && !this.dlg && !this.panel && !this.mov) { const bob = Math.round(Math.sin(t * 5) * 1.5); c.fillStyle = rgb('hot'); c.fillRect(Math.round(this.x) - 4, this.y - 42 + bob, 9, 9); c.fillStyle = '#0f1024'; c.fillRect(Math.round(this.x) - 1, this.y - 40 + bob, 3, 5); c.fillRect(Math.round(this.x) - 1, this.y - 34 + bob, 3, 1); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* a little vignette and film grain over the whole picture */
    const vg = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .45, w / 2, h / 2, Math.max(w, h) * .8); vg.addColorStop(0, 'rgba(5,8,20,0)'); vg.addColorStop(1, 'rgba(5,8,20,.3)'); c.fillStyle = vg; c.fillRect(0, 0, w, h);
    if (!this.nz) { const e = document.createElement('canvas'); e.width = e.height = 96; const eg = e.getContext('2d'), ed = eg.createImageData(96, 96); for (let i = 0; i < 96 * 96; i++) { const v = Math.random() * 255; ed.data[i * 4] = ed.data[i * 4 + 1] = ed.data[i * 4 + 2] = v; ed.data[i * 4 + 3] = 255; } eg.putImageData(ed, 0, 0); this.nz = c.createPattern(e, 'repeat'); }
    c.save(); c.globalAlpha = .045; c.globalCompositeOperation = 'overlay'; c.translate(Math.random() * 96 | 0, Math.random() * 96 | 0); c.fillStyle = this.nz; c.fillRect(-96, -96, w + 192, h + 192); c.restore();
    if (hv && !this.dlg && !this.panel) { const nm = hv.ms ? P2(MIS[hv.ms].ti) : P2(hv.ti), cx = ((hv.x0 + hv.x1) / 2 - this.cam + this.off) * s, ly = Math.max(6, hv.y0 * s - 34); c.font = this.fnt(15); const tw = c.measureText(nm).width + 16; this.box(clamp(cx - tw / 2, 4, w - tw - 4), ly, tw, 24, '#0f1024', rgb('hot'), 2); this.txt(nm, clamp(cx, tw / 2 + 4, w - tw / 2 - 4), ly + 4, 15, '#e8e8f4', 'center'); }
    if (this.hk && !this.dlg && !this.panel && !hv) { const kk = this.kr, nm = 'Karen', cx = (kk.x - this.cam + this.off) * s, ly = Math.max(6, (kk.y - 52) * s); c.font = this.fnt(15); const tw = c.measureText(nm).width + 16; this.box(cx - tw / 2, ly, tw, 24, '#0f1024', rgb('hot'), 2); this.txt(nm, cx, ly + 4, 15, '#e8e8f4', 'center'); }
    if (this.hcat && !this.dlg && !this.panel && !hv) { const nm = 'Oreo', cx = (ct.x - this.cam + this.off) * s, ly = Math.max(6, (ct.y - 30) * s); c.font = this.fnt(15); const tw = c.measureText(nm).width + 16; this.box(cx - tw / 2, ly, tw, 24, '#0f1024', rgb('hot'), 2); this.txt(nm, cx, ly + 4, 15, '#e8e8f4', 'center'); }
    if (!this.dlg && !this.panel) { this.bt(`★ ${this.nDone()}/5  ${L2('Missions', 'المهام')}`, ar() ? 12 : w - 170, 10, 158, 34, () => { this.panel = true; this.keys = {}; }, { n: 16 });
      const nm = { auto: ['AUTO', 'تلقائي'], day: ['DAY', 'نهار'], dusk: ['DUSK', 'غروب'], night: ['NIGHT', 'ليل'] }[this.tod || 'auto']; this.bt(L2(nm[0], nm[1]), ar() ? 182 : w - 170 - 94, 10, 86, 34, () => { const o = [null, 'day', 'dusk', 'night']; this.tod = o[(o.indexOf(this.tod) + 1) % 4]; this.build(); }, { n: 16 }); }
    if (this.dlg) this.dialog(t); if (this.panel) this.missions();
    setHud(`${L2('Eslam’s flat', 'شقة إسلام')}  ·  ${tp}${this.coffee ? '   ·   ☕ ' + this.coffee : ''}`); },
};

/* ---------- the four side missions (ideas from the project credited above) ---------- */
const MG = {
  /* 1. Trash Sorter: send each falling item to the right bin before it lands */
  trash(r) { const m = { ph: 'intro', score: 0, lives: 3, cur: null, y: 0, speed: 80, msg: '', mt: 0, good: true, combo: 0, last: -1 };
    const next = () => { let i; do i = Math.random() * ITEMS.length | 0; while (i === m.last); m.last = i; m.cur = ITEMS[i]; m.y = 0; };
    const end = () => { m.ph = 'end'; m.cur = null; r.done('trash', m.score >= 100, m.score); };
    const fail = txt => { m.lives--; m.combo = 0; m.good = false; m.msg = txt; m.mt = performance.now() + 1900; if (m.lives <= 0) end(); else next(); };
    const pick = b => { if (m.ph !== 'play' || !m.cur) return; const it = m.cur; if (it[3] === b) { m.score += 10 + Math.min(m.combo, 5) * 2; m.combo++; m.speed = Math.min(200, m.speed + 4); m.good = true; m.msg = '✓ ' + it[1] + ' → ' + BINS[b].de; m.mt = performance.now() + 1100; next(); } else fail('✗ ' + it[1] + ' → ' + BINS[it[3]].de); };
    const start = () => { Object.assign(m, { ph: 'play', score: 0, lives: 3, speed: 80, combo: 0, msg: '' }); next(); };
    m.key = k => { if (m.ph !== 'play') { if (k === 'enter' || k === ' ') { start(); return true; } return false; } if (/^[1-5]$/.test(k)) { pick(+k - 1); return true; } return false; };
    m.draw = (t, dt) => { const I = MIS.trash; r.hdr(P2(I.ti), m.ph === 'play' ? `${L2('Score', 'النقاط')} ${m.score}   ${'♥'.repeat(m.lives)}` : '');
      if (m.ph === 'intro') { r.screen(P2(I.ti), P2(I.d) + '\n\n' + P2(I.goal) + '\n' + P2(I.hint), [[L2('Start', 'ابدأ'), start]]); return; }
      if (m.ph === 'end') { r.screen(L2('Game over', 'انتهت اللعبة'), `${L2('Score', 'النقاط')}: ${m.score}   ${L2('Best', 'الأفضل')}: ${r.M.trash || 0}\n` + (m.score >= 100 ? L2('Mission complete! You really know your bins.', 'أنجزت المهمة! أنت تعرف حاوياتك جيداً.') : L2('Reach 100 points to complete the mission.', 'اجمع 100 نقطة لإنجاز المهمة.')), [[L2('Again', 'مرة أخرى'), start], [L2('Close', 'إغلاق'), () => { r.ms = null; }]]); return; }
      const gap = 8, bw = (w - 24 - gap * 4) / 5, bh = clamp(h * .2, 66, 104), by = h - 34 - bh, sz = clamp(h * .1, 38, 62), limit = by - 66 - sz - 50; m.y += m.speed * dt; if (m.y > limit && m.cur) fail('✗ ' + L2('Too slow', 'بطيء جداً') + ': ' + m.cur[1] + ' → ' + BINS[m.cur[3]].de);
      if (m.msg && performance.now() < m.mt) r.txt(m.msg, w / 2, 58, 20, m.good ? '#5cff9a' : '#ff6a7a', 'center', w - 24);
      if (m.cur) { const sway = Math.sin(t * 3) * 8; c.font = `${sz}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'top'; c.direction = 'ltr'; c.fillStyle = '#fff'; c.fillText(m.cur[0], w / 2 + sway, 90 + m.y);
        r.txt(m.cur[1], w / 2 + sway, 90 + m.y + sz + 6, 22, '#fff', 'center'); r.txt(P2(m.cur[2]), w / 2 + sway, 90 + m.y + sz + 32, 14, '#9aa0d0', 'center'); }
      BINS.forEach((b, i) => { const x = 12 + i * (bw + gap), hot = ptr.x >= x && ptr.x <= x + bw && ptr.y >= by && ptr.y <= by + bh; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, by + bh - 4, bw, 6); c.fillStyle = b.col; c.fillRect(x, by + 14, bw, bh - 14); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x, by + 14, bw, 2); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x, by + bh - 6, bw, 2); c.fillStyle = hot ? '#fff' : 'rgba(0,0,0,.45)'; c.fillRect(x - 3, by, bw + 6, 14); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x - 3, by, bw + 6, 2);
        r.txt(b.de, x + bw / 2, by + 22, 15, b.col === '#e6c02a' || b.col === '#3fae6a' ? '#101020' : '#fff', 'center', bw - 6, 17); r.txt(P2(b.t), x + bw / 2, by + 22 + 18 * (bw < 110 ? 2 : 1), 11, b.col === '#e6c02a' || b.col === '#3fae6a' ? '#2a2a34' : '#d8d8e8', 'center', bw - 6, 13); r.txt(String(i + 1), x + bw / 2, by + bh - 24, 17, 'rgba(255,255,255,.85)', 'center'); r.btns.push({ x, y: by, w: bw, h: bh, fn: () => pick(i) }); }); };
    return m; },
  /* 2. Road Rules: seven street-smart questions, some answered on a little map */
  road(r) { const m = { ph: 'intro', qi: 0, score: 0, sel: -1, ok: false };
    const Q = () => ROAD[m.qi], answer = i => { if (m.sel >= 0) return; m.sel = i; m.ok = Q().map ? MAPB[i][0] === Q().map : i === Q().a; if (m.ok) m.score++; };
    const next = () => { if (m.qi + 1 >= ROAD.length) { m.ph = 'end'; r.done('road', m.score >= 5, m.score); } else { m.qi++; m.sel = -1; } };
    const start = () => { Object.assign(m, { ph: 'play', qi: 0, score: 0, sel: -1 }); };
    m.key = k => { if (m.ph !== 'play') { if (k === 'enter' || k === ' ') { start(); return true; } return false; } if (m.sel >= 0) { if (k === 'enter' || k === ' ') { next(); return true; } return false; } if (/^[1-5]$/.test(k)) { const n = Q().map ? 5 : Q().o.length; if (+k <= n) { answer(+k - 1); return true; } } return false; };
    m.draw = (t) => { const I = MIS.road; r.hdr(P2(I.ti), m.ph === 'play' ? `${m.qi + 1}/${ROAD.length}   ★ ${m.score}` : '');
      if (m.ph === 'intro') { r.screen(P2(I.ti), P2(I.d) + '\n\n' + P2(I.goal) + '\n' + P2(I.hint), [[L2('Start', 'ابدأ'), start]]); return; }
      if (m.ph === 'end') { r.screen(L2('Finished', 'انتهينا'), `${L2('Correct', 'الإجابات الصحيحة')}: ${m.score}/${ROAD.length}\n` + (m.score >= 5 ? L2('Mission complete! You can walk any German city.', 'أنجزت المهمة! يمكنك التجول في أي مدينة ألمانية.') : L2('Get 5 right to complete the mission.', 'أجب عن 5 أسئلة بشكل صحيح لإنجاز المهمة.')), [[L2('Again', 'مرة أخرى'), start], [L2('Close', 'إغلاق'), () => { r.ms = null; }]]); return; }
      const q = Q(), pad = 16, mw = w - pad * 2; let y = 62; const hq = r.txt(P2(q.q), ar() ? w - pad : pad, y, 22, '#fff', 'start', mw); y += hq + 12;
      if (q.map) { const gap = 8, bw = (w - pad * 2 - gap * 4) / 5, bh = clamp(h * .3, 90, 150); c.fillStyle = '#2a2d4a'; c.fillRect(0, y + bh + 6, w, 16); c.fillStyle = '#e8dfc8'; for (let x = 6; x < w; x += 28) c.fillRect(x, y + bh + 13, 14, 2);
        MAPB.forEach((b, i) => { const x = pad + i * (bw + gap), done = m.sel >= 0, right = b[0] === q.map, hot = ptr.x >= x && ptr.x <= x + bw && ptr.y >= y && ptr.y <= y + bh && !done; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x, y + bh - 4, bw, 6); c.fillStyle = hot ? '#3a3f78' : '#23264a'; c.fillRect(x, y + 16, bw, bh - 16); c.fillStyle = b[3]; c.fillRect(x - 2, y + 6, bw + 4, 12); for (let k = 0; k < 3; k++) { c.fillStyle = 'rgba(255,230,140,.7)'; c.fillRect(x + 8 + k * ((bw - 20) / 3), y + bh - 32, 6, 8); }
          if (done && (right || m.sel === i)) { c.strokeStyle = right ? '#5cff9a' : '#ff6a7a'; c.lineWidth = 3; c.strokeRect(x - 1.5, y + 4.5, bw + 3, bh - 7); } c.font = `${Math.min(26, bw * .4)}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = '#fff'; c.fillText(b[4], x + bw / 2, y + 22);
          r.txt(ar() ? b[2] : b[1], x + bw / 2, y + bh - 20, 12, '#e8e8f4', 'center', bw - 4, 13); r.txt(String(i + 1), x + 6, y + 20, 12, '#9aa0d0', 'start'); if (!done) r.btns.push({ x, y, w: bw, h: bh, fn: () => answer(i) }); }); y += bh + 36;
      } else { q.o.forEach((o, i) => { const bh = 46, done = m.sel >= 0, right = i === q.a; const col = done ? (right ? '#1f5a34' : m.sel === i ? '#6a2a34' : '#1a1d3e') : '#2a2e55'; const hot = !done && ptr.x >= pad && ptr.x <= w - pad && ptr.y >= y && ptr.y <= y + bh; c.fillStyle = hot ? '#3a3f78' : col; c.fillRect(pad, y, mw, bh); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(pad, y, mw, 2); if (done && (right || m.sel === i)) { c.strokeStyle = right ? '#5cff9a' : '#ff6a7a'; c.lineWidth = 2; c.strokeRect(pad + 1, y + 1, mw - 2, bh - 2); }
          r.txt(`${i + 1}.  ${P2(o)}`, ar() ? w - pad - 14 : pad + 14, y + 12, 18, '#e8e8f4', 'start', mw - 28); if (!done) r.btns.push({ x: pad, y, w: mw, h: bh, fn: () => answer(i) }); y += bh + 8; }); y += 6; }
      if (m.sel >= 0) { const he = r.wrap(P2(q.e), 17, mw - 24).length * Math.round(17 * 1.45); r.box(pad, y, mw, he + 20, 'rgba(255,255,255,.04)', m.ok ? '#2f8f58' : '#8f2f3c', 2); r.txt((m.ok ? '✓ ' : '✗ ') + P2(q.e), ar() ? w - pad - 12 : pad + 12, y + 10, 17, m.ok ? '#8dffb8' : '#ffb0ba', 'start', mw - 24); r.bt(m.qi + 1 >= ROAD.length ? L2('Finish', 'إنهاء') : L2('Next', 'التالي'), w - pad - 130, Math.min(h - 70, y + he + 30), 130, 38, next, { sel: true, n: 17 }); } };
    return m; },
  /* 3. Bureaucracy Battle: hand over exactly the papers the appointment needs */
  doc(r) { const m = { ph: 'intro', ri: 0, lives: 3, sel: {}, res: null };
    const need = () => APPT[m.ri].need, start = () => { Object.assign(m, { ph: 'play', ri: 0, lives: 3, sel: {}, res: null }); };
    const submit = () => { if (m.res) return; const nd = need(), miss = nd.filter(k => !m.sel[k]), extra = Object.keys(m.sel).filter(k => m.sel[k] && !nd.includes(k)); if (!miss.length && !extra.length) m.res = { ok: true }; else { m.lives--; m.res = { ok: false, miss, extra }; } };
    const cont = () => { if (!m.res) return; if (m.res.ok) { m.ri++; if (m.ri >= APPT.length) { m.ph = 'end'; m.won = true; r.done('doc', true, 3); return; } } else if (m.lives <= 0) { m.ph = 'end'; m.won = false; return; } m.sel = {}; m.res = null; };
    m.key = k => { if (m.ph !== 'play') { if (k === 'enter' || k === ' ') { start(); return true; } return false; } if (k === 'enter' || k === ' ') { m.res ? cont() : submit(); return true; } if (/^[1-9]$/.test(k) && !m.res) { const id = DHAND[+k - 1]; m.sel[id] = !m.sel[id]; return true; } return false; };
    m.draw = t => { const I = MIS.doc; r.hdr(P2(I.ti), m.ph === 'play' ? `${m.ri + 1}/${APPT.length}` : '');
      if (m.ph === 'intro') { r.screen(P2(I.ti), P2(I.d) + '\n\n' + P2(I.goal) + '\n' + P2(I.hint) + '\n' + L2('(Typical lists: always check what your own office asks for.)', '(قوائم نموذجية: تحقق دائماً مما يطلبه مكتبك.)'), [[L2('Start', 'ابدأ'), start]]); return; }
      if (m.ph === 'end') { r.screen(m.won ? L2('All approved!', 'تمت الموافقة على الكل!') : L2('Out of hearts', 'نفدت القلوب'), m.won ? L2('Mission complete! The official stamps everything. Genehmigt!', 'أنجزت المهمة! الموظف يختم كل شيء. Genehmigt!') : L2('The queue wins this time. Try again.', 'الطابور يفوز هذه المرة. حاول مجدداً.'), [[L2('Again', 'مرة أخرى'), start], [L2('Close', 'إغلاق'), () => { r.ms = null; }]]); return; }
      const A = APPT[m.ri], pad = 14, rtl = ar();
      /* the official behind a desk, with a bubble */
      const oy = 66; c.fillStyle = '#23264a'; c.fillRect(pad, oy + 52, w - pad * 2, 12); c.fillStyle = '#3a3f78'; c.fillRect(pad, oy + 52, w - pad * 2, 2); const ox = rtl ? w - pad - 52 : pad + 8; c.fillStyle = '#d9a47e'; c.fillRect(ox + 14, oy + 4, 22, 22); c.fillStyle = '#4a3a2a'; c.fillRect(ox + 12, oy, 26, 9); c.fillStyle = '#e8e8f0'; c.fillRect(ox + 16, oy + 12, 7, 6); c.fillRect(ox + 27, oy + 12, 7, 6); c.fillStyle = '#101020'; c.fillRect(ox + 18, oy + 14, 3, 3); c.fillRect(ox + 29, oy + 14, 3, 3); c.fillRect(ox + 23, oy + 14, 4, 1); c.fillStyle = '#4a5a7a'; c.fillRect(ox + 6, oy + 28, 38, 26); c.fillStyle = '#c0392b'; c.fillRect(ox + 23, oy + 28, 4, 18); c.fillStyle = '#e8e8f0'; c.fillRect(ox + 20, oy + 28, 10, 3);
      const bx = rtl ? pad : ox + 62, bw2 = w - pad * 2 - 70; r.box(bx, oy - 2, bw2, 50, '#0f1024', rgb('hot'), 2); r.txt('Nächster! ' + A.ti[0], rtl ? bx + bw2 - 10 : bx + 10, oy + 2, 17, rgb('hot'), 'start', bw2 - 20); r.txt(P2([A.ti[1], A.ti[2]]), rtl ? bx + bw2 - 10 : bx + 10, oy + 22, 14, '#e8e8f4', 'start', bw2 - 20); r.hearts(m.lives, rtl ? pad : w - pad - 66, oy + 70);
      const hp = (APPT.length - m.ri) / APPT.length; c.fillStyle = '#3a1a24'; c.fillRect(rtl ? w - pad - 120 : pad, oy + 72, 120, 8); c.fillStyle = '#ff5a6e'; c.fillRect(rtl ? w - pad - 120 * hp : pad, oy + 72, 120 * hp, 8);
      /* the hand of documents */
      const cy = oy + 92, cols = 3, gap = 6, cw = (w - pad * 2 - gap * 2) / 3, rh = clamp((h - cy - 112) / 3 - gap, 38, 58); DHAND.forEach((id, i) => { const x = pad + (rtl ? 2 - i % 3 : i % 3) * (cw + gap), y = cy + Math.floor(i / 3) * (rh + gap), on = !!m.sel[id], d = DOCS[id], hot = !m.res && ptr.x >= x && ptr.x <= x + cw && ptr.y >= y && ptr.y <= y + rh;
        c.fillStyle = on ? '#e8e0c8' : hot ? '#3a3f78' : '#23264a'; c.fillRect(x, y, cw, rh); c.fillStyle = on ? '#fff' : 'rgba(255,255,255,.14)'; c.fillRect(x, y, cw, 2); if (on) { c.fillStyle = rgb('hot'); c.fillRect(x, y, 4, rh); }
        r.txt(d[0], x + cw / 2, y + 5, 14, on ? '#1a1a2a' : '#e8e8f4', 'center', cw - 8, 15); r.txt(rtl ? d[2] : d[1], x + cw / 2, y + rh - 19, 11, on ? '#4a4a5a' : '#9aa0d0', 'center', cw - 8, 12); r.txt(String(i + 1), x + 4, y + 3, 10, on ? '#4a4a5a' : '#7d82b0', 'start'); if (!m.res) r.btns.push({ x, y, w: cw, h: rh, fn: () => { m.sel[id] = !m.sel[id]; } }); });
      const ey = cy + 3 * (rh + gap) + 2;
      if (m.res) { const res = m.res, nm = a => a.map(k => DOCS[k][0]).join(', '); let txt = res.ok ? '✓ Genehmigt! ' + (rtl ? A.tar.join(' · ') : A.terms.join(' · ')) : (res.miss.length ? L2('Missing: ', 'ينقص: ') + nm(res.miss) + '. ' : '') + (res.extra.length ? L2('Not needed: ', 'غير مطلوب: ') + nm(res.extra) + '.' : ''); r.txt(txt, rtl ? w - pad : pad, ey, 15, res.ok ? '#8dffb8' : '#ffb0ba', 'start', w - pad * 2, 18);
        r.bt(res.ok ? (m.ri + 1 >= APPT.length ? L2('Finish', 'إنهاء') : L2('Next', 'التالي')) : (m.lives <= 0 ? L2('Continue', 'متابعة') : L2('Try again', 'حاول مجدداً')), w - pad - 150, h - 78, 150, 40, cont, { sel: true, n: 17 }); }
      else r.bt(L2('Einreichen (submit)', 'قدّم الأوراق'), w - pad - 210, h - 78, 210, 40, submit, { sel: true, n: 17 }); };
    return m; },
  /* 5. Deutschtreff: ten quick questions on basic German, with a speaker to hear it */
  deutsch(r) { const m = { ph: 'intro', qi: 0, score: 0, sel: -1, ok: false, qs: [] };
    const build = () => { const q = [], tr = shuf(DTR).slice(0, 4), ar = shuf(DART).slice(0, 3), cx = shuf(DCTX).slice(0, 3);
      tr.forEach(t => { const w = shuf(DTR.filter(x => x[2] !== t[2])).slice(0, 2).map(x => x[2]), o = shuf([t[2], ...w]); q.push({ k: 'tr', q: L2('How do you say', 'كيف تقول') + ` “${P2([t[0], t[1]])}”?`, o, a: o.indexOf(t[2]), say: t[2], e: `${t[2]} = ${P2([t[0], t[1]])}` }); });
      ar.forEach(t => q.push({ k: 'art', q: L2('Which article goes with', 'أي أداة تعريف مع') + ` “${t[0]}” (${P2([t[2], t[3]])})?`, o: ['der', 'die', 'das'], a: ['der', 'die', 'das'].indexOf(t[1]), say: t[1] + ' ' + t[0], e: `${t[1]} ${t[0]} = ${P2([t[2], t[3]])}. ` + L2('Learn every noun together with its article.', 'تعلّم كل اسم مع أداة التعريف الخاصة به.') }));
      cx.forEach(t => { const o = shuf([t[3], ...t[4]]); q.push({ k: 'ctx', q: `“${t[0]}”  (${P2([t[1], t[2]])})\n` + L2('Pick the best reply.', 'اختر أنسب رد.'), o, a: o.indexOf(t[3]), say: t[0] + ' ' + t[3], e: `${t[0]} → ${t[3]}` }); });
      return shuf(q); };
    const say = txt => { try { const u = new SpeechSynthesisUtterance(txt); u.lang = 'de-DE'; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} };
    const Q = () => m.qs[m.qi], answer = i => { if (m.sel >= 0) return; m.sel = i; m.ok = i === Q().a; if (m.ok) m.score++; say(Q().say); };
    const next = () => { if (m.qi + 1 >= m.qs.length) { m.ph = 'end'; r.done('deutsch', m.score >= 7, m.score); } else { m.qi++; m.sel = -1; } };
    const start = () => { Object.assign(m, { ph: 'play', qi: 0, score: 0, sel: -1, qs: build() }); };
    m.key = k => { if (m.ph !== 'play') { if (k === 'enter' || k === ' ') { start(); return true; } return false; } if (m.sel >= 0) { if (k === 'enter' || k === ' ') { next(); return true; } if (k === 'h') { say(Q().say); return true; } return false; } if (/^[1-3]$/.test(k) && +k <= Q().o.length) { answer(+k - 1); return true; } return false; };
    m.draw = t => { const I = MIS.deutsch; r.hdr(P2(I.ti), m.ph === 'play' ? `${m.qi + 1}/${m.qs.length}   ★ ${m.score}` : '');
      if (m.ph === 'intro') { r.screen(P2(I.ti), P2(I.d) + '\n\n' + P2(I.goal) + '\n' + P2(I.hint), [[L2('Start', 'ابدأ'), start]]); return; }
      if (m.ph === 'end') { r.screen(m.score >= 7 ? L2('Sehr gut!', 'ممتاز! Sehr gut!') : L2('Weiter üben', 'واصل التدرّب'), `${L2('Correct', 'الإجابات الصحيحة')}: ${m.score}/${m.qs.length}\n` + (m.score >= 7 ? L2('Mission complete! Your German is off to a good start.', 'أنجزت المهمة! بداية جيدة في الألمانية.') : L2('Get 7 right to complete the mission.', 'أجب عن 7 صحيحة لإنجاز المهمة.')), [[L2('Again', 'مرة أخرى'), start], [L2('Close', 'إغلاق'), () => { r.ms = null; }]]); return; }
      const q = Q(), pad = 16, mw = w - pad * 2, ax = ar() ? w - pad : pad; let y = 62; const tag = { tr: L2('Words and phrases', 'كلمات وعبارات'), art: L2('Der, die or das?', 'der أم die أم das؟'), ctx: L2('Small talk', 'حديث قصير') }[q.k]; r.txt(tag, ax, y, 14, '#9aa0d0', 'start'); y += 20; y += r.txt(q.q, ax, y, 22, '#fff', 'start', mw) + 12;
      q.o.forEach((o, i) => { const bh = 46, done = m.sel >= 0, right = i === q.a, col = done ? (right ? '#1f5a34' : m.sel === i ? '#6a2a34' : '#1a1d3e') : '#2a2e55', hot = !done && ptr.x >= pad && ptr.x <= w - pad && ptr.y >= y && ptr.y <= y + bh; c.fillStyle = hot ? '#3a3f78' : col; c.fillRect(pad, y, mw, bh); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(pad, y, mw, 2); if (done && (right || m.sel === i)) { c.strokeStyle = right ? '#5cff9a' : '#ff6a7a'; c.lineWidth = 2; c.strokeRect(pad + 1, y + 1, mw - 2, bh - 2); }
        r.txt(`${i + 1}.  ${o}`, ar() ? w - pad - 14 : pad + 14, y + 12, 19, '#e8e8f4', 'start', mw - 28); if (!done) r.btns.push({ x: pad, y, w: mw, h: bh, fn: () => answer(i) }); y += bh + 8; }); y += 6;
      if (m.sel >= 0) { const he = r.wrap(q.e, 18, mw - 24).length * Math.round(18 * 1.45); r.box(pad, y, mw, he + 20, 'rgba(255,255,255,.04)', m.ok ? '#2f8f58' : '#8f2f3c', 2); r.txt((m.ok ? '✓ ' : '✗ ') + q.e, ax + (ar() ? -12 : 12), y + 10, 18, m.ok ? '#8dffb8' : '#ffb0ba', 'start', mw - 24);
        const by = Math.min(h - 70, y + he + 30); r.bt('🔊 ' + L2('Listen', 'استمع'), ar() ? w - pad - 150 : pad, by, 150, 38, () => say(q.say), { n: 17 }); r.bt(m.qi + 1 >= m.qs.length ? L2('Finish', 'إنهاء') : L2('Next', 'التالي'), ar() ? pad : w - pad - 130, by, 130, 38, next, { sel: true, n: 17 }); } };
    return m; },
  /* 4. Finding Community: six conversations in three places, and a Belonging Meter */
  comm(r) { const m = { ph: 'intro', si: 0, xi: 0, sel: -1, sum: 0, shown: 0 };
    const meter = () => clamp(10 + m.sum * .6, 0, 100), start = () => { Object.assign(m, { ph: 'play', si: 0, xi: 0, sel: -1, sum: 0, shown: 10 }); };
    const choose = i => { if (m.sel >= 0) return; m.sel = i; m.sum += COMM[m.si].x[m.xi].r[i][2]; };
    const next = () => { if (m.sel < 0) return; if (m.xi === 0) { m.xi = 1; m.sel = -1; } else if (m.xi === 1) m.xi = 2; else if (m.si + 1 >= COMM.length) { m.ph = 'end'; r.done('comm', meter() >= 70, Math.round(meter())); } else { m.si++; m.xi = 0; m.sel = -1; } };
    m.key = k => { if (m.ph !== 'play') { if (k === 'enter' || k === ' ') { start(); return true; } return false; } if (/^[1-3]$/.test(k) && m.xi < 2) { choose(+k - 1); return true; } if (k === 'enter' || k === ' ') { m.xi === 2 ? next() : next(); return true; } return false; };
    m.draw = (t, dt) => { const I = MIS.comm; m.shown += (meter() - m.shown) * Math.min(1, dt * 5); r.hdr(P2(I.ti), '');
      const barY = 58, bw = Math.min(260, w - 120); const drawMeter = () => { r.txt(L2('Belonging', 'الانتماء'), ar() ? w - 16 : 16, barY - 1, 14, '#e8e8f4', 'start'); const bx = ar() ? w - 24 - 80 - bw : 96; c.fillStyle = '#23264a'; c.fillRect(bx, barY + 2, bw, 12); c.fillStyle = m.shown > 66 ? '#5cff9a' : m.shown > 33 ? '#e0b84a' : '#ff6a7a'; c.fillRect(ar() ? bx + bw - bw * m.shown / 100 : bx, barY + 2, bw * m.shown / 100, 12); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(bx, barY + 2, bw, 2); r.txt(Math.round(m.shown) + '%', ar() ? bx - 8 : bx + bw + 8, barY - 1, 14, '#e8e8f4', ar() ? 'end' : 'start'); };
      if (m.ph === 'intro') { r.screen(P2(I.ti), P2(I.d) + '\n\n' + P2(I.goal) + '\n' + P2(I.hint), [[L2('Start', 'ابدأ'), start]]); return; }
      if (m.ph === 'end') { const v = meter(); r.screen(v >= 80 ? L2('You belong here', 'أنت منتمٍ إلى هنا') : v >= 50 ? L2('Getting there', 'في الطريق') : L2('Keep trying', 'واصل المحاولة'), `${L2('Belonging', 'الانتماء')}: ${Math.round(v)}%\n` + L2('Real ways to meet people: a Verein (club), a Sprachcafé or tandem partner, a VHS course, volunteering (Ehrenamt), and your own street.', 'طرق حقيقية للتعرف على الناس: نادٍ (Verein)، مقهى لغات أو شريك تبادل، دورة VHS، العمل التطوعي (Ehrenamt)، وشارعك أنت.'), [[L2('Again', 'مرة أخرى'), start], [L2('Close', 'إغلاق'), () => { r.ms = null; }]]); return; }
      drawMeter(); const S = COMM[m.si], pad = 16, ty = 90; c.fillStyle = S.bg; c.fillRect(0, ty, w, clamp(h * .22, 90, 150)); const sh = clamp(h * .22, 90, 150); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, ty + sh - 18, w, 18); r.txt(P2(S.place), ar() ? w - pad : pad, ty + 6, 15, 'rgba(255,255,255,.75)', 'start');
      const k = Math.max(2, Math.floor(sh / 40)), npx = ar() ? pad + 30 * k : w - pad - 30 * k, ppx = ar() ? w - pad - 30 * k : pad + 30 * k; c.save(); c.translate(npx, ty + sh - 14); c.scale(k, k); r.mov = false; r.man(c, 0, 0, 0, { skin: S.skin, hood: S.col, dir: ar() ? 1 : -1 }); c.restore(); c.save(); c.translate(ppx, ty + sh - 14); c.scale(k, k); r.man(c, 0, 0, 0, { dir: ar() ? -1 : 1 }); c.restore();
      let y = ty + sh + 10;
      if (m.xi < 2) { const X = S.x[m.xi], hb = r.txt(P2(X.s), 0, -999, 20, '#fff', 'start', w - pad * 2 - 24); r.box(pad, y, w - pad * 2, hb + 20, '#0f1024', rgb('hot'), 2); r.txt(P2(S.npc) + ':', ar() ? w - pad - 12 : pad + 12, y + 6, 14, rgb('hot'), 'start'); r.txt(P2(X.s), ar() ? w - pad - 12 : pad + 12, y + 24, 20, '#fff', 'start', w - pad * 2 - 24); y += hb + 36;
        X.r.forEach((o, i) => { const done = m.sel >= 0, bh = 40, hot = !done && ptr.x >= pad && ptr.x <= w - pad && ptr.y >= y && ptr.y <= y + bh, picked = m.sel === i; c.fillStyle = done ? (picked ? (o[2] >= 25 ? '#1f5a34' : o[2] > 0 ? '#5a4a1f' : '#6a2a34') : '#1a1d3e') : hot ? '#3a3f78' : '#2a2e55'; c.fillRect(pad, y, w - pad * 2, bh); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(pad, y, w - pad * 2, 2);
          r.txt(`${i + 1}.  ${P2(o)}`, ar() ? w - pad - 14 : pad + 14, y + 9, 16, done && !picked ? '#7d82b0' : '#e8e8f4', 'start', w - pad * 2 - 28); if (!done) r.btns.push({ x: pad, y, w: w - pad * 2, h: bh, fn: () => choose(i) }); y += bh + 6; });
        if (m.sel >= 0) { const o = X.r[m.sel], tip = ar() ? (o[2] >= 25 ? 'إجابة رائعة! جواب ودّي مع سؤال يُبقي الحديث مستمراً.' : o[2] > 0 ? 'مقبولة، لكن أضف سؤالاً أو تفصيلاً صغيراً.' : 'هذا يغلق باب الحديث. جرّب أن تكون أكثر انفتاحاً.') : o[3]; r.txt((o[2] > 0 ? '+' : '') + o[2] + '  ' + tip, ar() ? w - pad : pad, y + 2, 15, o[2] >= 25 ? '#8dffb8' : o[2] > 0 ? '#ffe08a' : '#ffb0ba', 'start', w - pad * 2 - 140); r.bt(L2('Next', 'التالي'), ar() ? pad : w - pad - 120, y, 120, 38, next, { sel: true, n: 17 }); } }
      else { const hb = r.txt(P2(S.tip), 0, -999, 18, '#fff', 'start', w - pad * 2 - 24); r.box(pad, y, w - pad * 2, hb + 44, '#0f1024', '#e0b84a', 2); r.txt('★ ' + L2('Real-life tip', 'نصيحة من الواقع'), ar() ? w - pad - 12 : pad + 12, y + 8, 15, '#e0b84a', 'start'); r.txt(P2(S.tip), ar() ? w - pad - 12 : pad + 12, y + 30, 18, '#fff', 'start', w - pad * 2 - 24); r.bt(m.si + 1 >= COMM.length ? L2('Finish', 'إنهاء') : L2('Next place', 'المكان التالي'), ar() ? pad : w - pad - 160, y + hb + 56, 160, 38, next, { sel: true, n: 17 }); } };
    return m; },
};

const toys = [writer, composer, memory, run, pocket, rpg];

/* ---------- shell ---------- */
function size() { const r = cv.parentElement.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); w = Math.round(r.width); h = Math.round(r.height); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); if (toys[cur].gl) toys[cur].resize(); else if (toys[cur].build) toys[cur].build(); }
function select(i) { i = V3 ? 5 : V2 ? 4 : i >= 4 ? 0 : i; if (toys[cur].leave) toys[cur].leave(); cur = i; ui.innerHTML = ''; hud.textContent = ''; msg.textContent = ''; cv.hidden = !!toys[i].gl; glc.hidden = !toys[i].gl || !!toys[i].pk; pkc.hidden = !toys[i].pk; hint.textContent = V3 ? T('pgHints')[5] : V2 ? T('pgHints')[4] : `${T('pgEx')} 0${i + 1} — ${T('pgHints')[i]}`; [...tabs.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); }); toys[i].setup(); }
function drawTabs() { tabs.innerHTML = T('pgToys').slice(0, 4).map((n, i) => `<button type="button" role="tab"><small>0${i + 1}</small><span>${n}</span></button>`).join(''); [...tabs.children].forEach((b, i) => b.addEventListener('click', () => select(i))); }
function loop(now) { if (!open) return; raf = requestAnimationFrame(loop); if (!w) size(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; toys[cur].frame(now / 1000); }
function setOpen(on) { open = on; document.body.classList.toggle('pg', on); pg.setAttribute('aria-hidden', !on); tab.setAttribute('aria-expanded', on);
  if (on) { readCols(); drawTabs(); requestAnimationFrame(() => { size(); select(cur); raf = requestAnimationFrame(loop); }); } else { cancelAnimationFrame(raf); if (toys[cur].leave) toys[cur].leave(); } }
const verEl = $('#pgVer'), subEl = $('.pg-h p');
const subKey = () => V3 ? 'pgK3' : V2 ? 'pgK2' : 'pgK';
function setVer(n) { V2 = n === 2; V3 = n === 3; try { localStorage.setItem('pgv', String(n)); } catch (e) {} pg.classList.toggle('v2', V2 || V3);
  if (verEl) [...verEl.children].forEach(b => { const on = +b.dataset.v === n; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  if (subEl) subEl.textContent = T(subKey());
  if (open) { pocket.st = 'idle'; select(V3 ? 5 : V2 ? 4 : cur); requestAnimationFrame(size); } }
if (verEl) verEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setVer(+b.dataset.v); });
setVer(V3 ? 3 : V2 ? 2 : 1);
tab.addEventListener('click', () => setOpen(true)); $('#pgClose').addEventListener('click', () => setOpen(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && open && !(toys[cur].esc && toys[cur].esc())) setOpen(false); });
addEventListener('resize', () => { if (open) size(); });
document.addEventListener('fullscreenchange', () => { if (open) setTimeout(size, 60); });
document.addEventListener('langchange', () => { if (subEl) subEl.textContent = T(subKey()); if (open) { readCols(); drawTabs(); select(cur); } });
new MutationObserver(() => { if (open) readCols(); }).observe(root, { attributes: true, attributeFilter: ['class'] });
new MutationObserver(() => { if (open) readCols(); }).observe(document.body, { attributes: true, attributeFilter: ['data-accent'] });
const at = e => { const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; };
cv.addEventListener('pointerdown', e => { at(e); ptr.down = true; cv.setPointerCapture(e.pointerId); toys[cur].down && toys[cur].down(); });
cv.addEventListener('pointermove', e => { at(e); toys[cur].move && toys[cur].move(); });
cv.addEventListener('pointerup', e => { at(e); ptr.down = false; toys[cur].up && toys[cur].up(); });
cv.addEventListener('pointerleave', () => { if (!ptr.down) { ptr.x = ptr.y = -999; } });
})();

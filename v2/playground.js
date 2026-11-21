/* The playground: a hidden panel behind the side arrow, with four small toys sharing one canvas. */
(() => {
const $ = (s, r = document) => r.querySelector(s), root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const ar = () => root.lang === 'ar', T = k => I18N[ar() ? 'ar' : 'en'][k];
const pg = $('#pg'), tab = $('#pgTab'), cv = $('#pgC'), c = cv.getContext('2d'), ui = $('#pgUi'), hint = $('#pgHint'), tabs = $('#pgTabs'), glc = $('#pgGL'), hud = $('#pgHud'), msg = $('#pgMsg');
let open = false, cur = 0, w = 0, h = 0, dpr = 1, raf = 0, col = {};
const ptr = { x: -999, y: -999, down: false, sx: 0, sy: 0 };
/* two editions: the Vorkurs (five exercises side by side) and Pocket (all of them on the 3310's screen) */
let V2 = false; try { V2 = localStorage.getItem('pgv') === '2'; } catch (e) {} if (/[?&]pg=pocket/.test(location.search)) V2 = true;
const setHud = s => { if (hud.textContent !== s) hud.textContent = s; };
const readCols = () => { const s = getComputedStyle(root), g = n => s.getPropertyValue(n).trim().split(/\s+/).join(',');
  col = { bg: g('--ink'), fg: g('--bg'), red: g('--red'), blue: g('--blue'), yel: g('--yel') }; col.hot = root.classList.contains('blue') ? col.blue : col.yel; };
const rgb = (k, a = 1) => `rgba(${col[k]},${a})`;
const btn = (key, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pg-btn'; b.textContent = T(key); b.addEventListener('click', fn); ui.appendChild(b); return b; };
const face = () => ar() ? '"Readex Pro"' : 'Archivo';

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
  put(q) { const u = Math.min(w, h), s = q.s * u; c.save(); c.translate(q.x * w, q.y * h); c.rotate(q.rot); c.fillStyle = q.ink === 'ink' ? rgb('fg') : rgb(q.ink); c.globalCompositeOperation = root.classList.contains('blue') ? 'multiply' : 'screen';   /* the stage is dark on paper, light on blueprint: inks overlap like light, or like print */ c.beginPath();
    if (q.kind === 'circle') c.arc(0, 0, s, 0, 6.283); else if (q.kind === 'square') c.rect(-s, -s, s * 2, s * 2); else if (q.kind === 'tri') { c.moveTo(0, -s * 1.15); c.lineTo(s, s * .6); c.lineTo(-s, s * .6); c.closePath(); }
    else if (q.kind === 'half') { c.arc(0, 0, s, 0, Math.PI); c.closePath(); } else c.rect(-s * 1.6, -s * .09, s * 3.2, s * .18); c.fill(); c.restore(); },
  frame() { setHud(`${this.shapes.length} ${T('pgForms')}`); c.globalCompositeOperation = 'source-over'; c.fillStyle = rgb('bg'); c.fillRect(0, 0, w, h); c.strokeStyle = rgb('fg', .1); c.lineWidth = 1;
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
    btn('pk_zout', () => this.zoom = clamp(this.zoom * 1.25, .3, 2.2)).classList.add('pk-z'); btn('pk_zin', () => this.zoom = clamp(this.zoom / 1.25, .3, 2.2)).classList.add('pk-z');
    hud.textContent = T('pkKeys'); this.hudSt = null;
    if (window.THREE) return this.build(); if (this.loading) return; this.loading = true;
    const s = document.createElement('script'); s.src = 'assets/vendor/three.min.js';
    s.onload = () => { if (toys[cur] === this && open) this.build(); }; s.onerror = () => { msg.textContent = T('pgNoGL'); }; document.head.appendChild(s); },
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
    part(new T3.BoxGeometry(1.8, 2.3, .26), new T3.MeshStandardMaterial({ map: tex(256, 320, (x, W, H) => { x.fillStyle = '#26292c'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8e4da'; x.font = '700 28px "JetBrains Mono", monospace'; x.textAlign = 'center';
      x.fillText('E/S', W / 2, 90); x.font = '400 20px "JetBrains Mono", monospace'; x.fillText('Li-ion · 900 mAh', W / 2, 140); x.fillText('3.6 V', W / 2, 172); x.fillRect(40, 220, W - 80, 2); x.fillText('ESLAM ELSHAMY', W / 2, 260); }), roughness: .6 }), [0, -1, -.12], [0, 0, -1.7]);   /* the battery */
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
    part(new T3.PlaneGeometry(.7, .16), new T3.MeshBasicMaterial({ map: tex(256, 64, (x, W, H) => { x.fillStyle = '#e9ecee'; x.font = '800 44px Archivo, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('E / S', W / 2, H / 2 + 2); }), transparent: true }), [0, 2.17, .49], [0, 0, 1.1]);
    [-.18, -.06, .06, .18].forEach(x => part(new T3.CylinderGeometry(.025, .025, .04, 10).rotateX(Math.PI / 2), mat('#222'), [x, 2.47, .47], [0, 0, 1.1]));   /* the earpiece */
    /* keys: the oval Navi key, C, the rocker, and the twelve-key pad, each with its label */
    const kmat = mat(silver, { roughness: .35 }), label = t => new T3.MeshBasicMaterial({ map: tex(96, 48, (x, W, H) => { x.fillStyle = '#2b2f33'; x.font = '700 30px Archivo, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, W / 2, H / 2 + 2); }), transparent: true });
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
    const M = { housing: new T3.MeshPhysicalMaterial({ color: '#29324a', roughness: .3, metalness: .08, clearcoat: 1, clearcoatRoughness: .08, reflectivity: .6 }), face: mat('#c4c9cd', { roughness: .28, metalness: .35 }), trim: mat('#121212', { roughness: .45 }), chrome: mat('#d6dadd', { metalness: .85, roughness: .22 }),
      gold: mat('#c9952b', { metalness: .9, roughness: .3 }), frame: mat('#1b1d20'), key: mat('#e4e7ea', { roughness: .22, metalness: .25 }), nav: mat('#eceef0', { roughness: .2, metalness: .25 }), side: mat('#c2c7cc', { roughness: .26, metalness: .3 }) };
    M.backbadge = M.trim;
    const lc = document.createElement('canvas'); lc.width = 520; lc.height = 300; this.lx = lc.getContext('2d'); this.ltex = new T3.CanvasTexture(lc); this.ltex.anisotropy = 4; M.lens = new T3.MeshBasicMaterial({ map: this.ltex });
    const OFF = { housing: -2.6, gold: -2.6, backbadge: -2.6, frame: -.25, face: 1.1, trim: 1.1, lens: 1.75, chrome: 2.2 }, KEY = { star: '*', hash: '#' };
    const SUB = { 1: 'oo', 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz', 0: '⎵', '*': '+', '#': '⇧' }, INK = '#1d2638';
    const decal = (w, h, draw) => new T3.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, map: tex(w, h, draw) });
    /* the key faces, set like the real ones: a bold figure with its letters beside it (letters lead on the right-hand column) */
    const face = (t, s, right) => decal(192, 96, (x, W, H) => { x.fillStyle = INK; x.textBaseline = 'alphabetic'; const fs = /[*#]/.test(t) ? 62 : 54;
      if (!s) { x.font = `800 ${fs}px Archivo, sans-serif`; x.textAlign = 'center'; x.fillText(t, W / 2, H * .72); return; }
      x.font = `800 ${fs}px Archivo, sans-serif`; const tw = x.measureText(t).width; x.font = '700 30px Archivo, sans-serif'; const sw = x.measureText(s).width, gap = 4, x0 = (W - tw - sw - gap) / 2;
      if (right) { x.fillText(s, x0, H * .8); x.font = `800 ${fs}px Archivo, sans-serif`; x.fillText(t, x0 + sw + gap, H * .62); }
      else { x.font = `800 ${fs}px Archivo, sans-serif`; x.fillText(t, x0, H * .62); x.font = '700 30px Archivo, sans-serif'; x.fillText(s, x0 + tw + gap, H * .8); } });
    /* the NOKIA badge, its letters filling the black plate */
    const badge = () => decal(512, 128, (x, W, H) => { x.fillStyle = '#0b0b0b'; x.beginPath(); x.moveTo(14, 0); x.lineTo(W - 14, 0); x.quadraticCurveTo(W, 0, W, 14); x.lineTo(W, H - 14); x.quadraticCurveTo(W, H, W - 14, H); x.lineTo(14, H); x.quadraticCurveTo(0, H, 0, H - 14); x.lineTo(0, 14); x.quadraticCurveTo(0, 0, 14, 0); x.fill();
      x.fillStyle = '#f4f4f2'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 100px Archivo, sans-serif'; const k = Math.min(W * .84 / x.measureText('NOKIA').width, 1.05); x.font = `900 ${Math.round(100 * k)}px Archivo, sans-serif`; x.fillText('NOKIA', W / 2, H / 2 + 4); });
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
  /* the lens: a dark border with the mark where NOKIA would be, and the green display in its middle */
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
      if (this.st === 'dots' && e.key.length === 1 && /[a-z ]/i.test(e.key) && !e.metaKey && !e.ctrlKey) { e.preventDefault(); e.stopPropagation(); this.press('key'); this.type(e.key); return; }   /* Dots: type straight from the keyboard */
      const m = { ArrowUp: '2', ArrowDown: '8', ArrowLeft: '4', ArrowRight: '6', Enter: 'nav', ' ': 'nav', Backspace: 'c', Escape: null, z: 'nav', x: 'c' }[e.key] || (/^[0-9*#]$/.test(e.key) ? e.key : null);
      if (!m) return; e.preventDefault(); e.stopPropagation(); this.press(m); }); },
  beep() { try { const A = this.ac || (this.ac = new (window.AudioContext || window.webkitAudioContext)()), o = A.createOscillator(), g = A.createGain(); o.type = 'square'; o.frequency.value = 1760; g.gain.value = .025; o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + .045); } catch (e) {} },
  press(n, mesh) { const k = mesh || this.keys.find(k => k.userData.name === n); if (k) { const ax = k.userData.m ? 'y' : 'z', d = k.userData.m ? .0011 : .05; k.position[ax] -= d; setTimeout(() => k.position[ax] += d, 120); } this.beep();
    const s = this.st, up = n === 'up' || n === '2', dn = n === 'down' || n === '8', ok = n === 'nav' || n === '5';
    if (this.press2(s, n, up, dn, ok)) return;
    if (s === 'idle') { if (/^[0-9*#]$/.test(n)) { this.dial = ((this.dial || '') + n).slice(-14);
        if (this.dial.endsWith('2411#')) { this.dial = ''; this.st = 'secret'; this.t0 = performance.now(); this.unlocked = true; try { localStorage.setItem('secret3310', '1'); } catch (e) {} this.jingle(); } return; } if (n === 'c') { this.dial = (this.dial || '').slice(0, -1); return; }
      if (n === 'nav') { if (this.dial) { this.dial = ''; return; } this.st = 'menu'; this.sel = 0; } return; }
    if (s === 'menu') { const L = this.items(), N = L.length; if (up) this.sel = (this.sel + N - 1) % N; if (dn) this.sel = (this.sel + 1) % N; if (n === 'c') this.st = 'idle'; if (ok) this.start(L[this.sel][1]); return; }
    if (s === 'msg') { if (n === 'c' || ok) this.st = 'menu'; return; }
    if (s === 'secret') { if (ok) this.start('impact'); if (n === 'c') this.st = 'idle'; return; }
    if (s === 'impact') { const g = this.im; if (n === 'c') { this.st = 'menu'; return; } if (g.over) { if (ok) this.start('impact'); return; } if (up) g.ty = Math.max(11, g.ty - 4); if (dn) g.ty = Math.min(PH - 8, g.ty + 4); if (ok) this.shoot(); return; }
    if (s === 'snake') { const g = this.sn; if (n === 'c') { this.st = 'menu'; return; } if (g.over) { if (ok) this.start('snake'); return; }
      const d = { '2': [0, -1], up: [0, -1], '8': [0, 1], down: [0, 1], '4': [-1, 0], '6': [1, 0] }[n]; if (d && !(d[0] === -g.dir[0] && d[1] === -g.dir[1])) g.next = d; return; }
    if (s === 'stack') { if (n === 'c') { this.st = 'menu'; return; } if (ok || n === '5') this.tw.over ? this.start('stack') : this.drop(); } },

  /* ---- games ---- */
  items() { if (this.unlocked == null) { try { this.unlocked = localStorage.getItem('secret3310') === '1'; } catch (e) { this.unlocked = false; } }
    return (V2 ? [['Dots', 'dots'], ['Forms', 'forms'], ['Memory', 'mem'], ['Runner', 'runner']] : []).concat([['Snake II', 'snake'], ['Stack', 'stack'], ['Messages', 'msg']]).concat(this.unlocked ? [['Impact *', 'impact']] : []); },
  /* a rising little tune when the secret opens */
  jingle() { try { const A = this.ac || (this.ac = new (window.AudioContext || window.webkitAudioContext)()); [1047, 1319, 1568, 2093, 1568, 2093].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + i * .11;
      o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.03, t); g.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + .11); }); } catch (e) {} },
  shoot() { const g = this.im; if (g.shots.length < 4) g.shots.push({ x: 11, y: g.y + 2 }); },
  start(g) { this.st = g; if (this.start2(g)) return;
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
    const txt = (s, X, Y, sz, al) => { x.font = `700 ${sz || 7}px "JetBrains Mono", monospace`; x.textAlign = al || 'left'; x.fillText(s, X, Y); };
    const s = this.st;
    if (s === 'idle') { [4, 3, 2, 2, 1].forEach((bw, i) => { x.fillRect(1, 2 + i * 7, bw, 5); x.fillRect(PW - 1 - bw, 2 + i * 7, bw, 5); });                /* signal and battery, top to bottom */
      x.fillRect(1, 38, 3, 1); x.fillRect(2, 38, 1, 4); x.fillRect(PW - 4, 37, 3, 5); x.fillStyle = BG; x.fillRect(PW - 3, 38, 1, 3); x.fillStyle = I;      /* antenna, battery */
      if (this.dial) { const d = this.dial; txt(d, PW - 6, 30, d.length > 9 ? 8 : 11, 'right'); txt('Clear', PW / 2, 44, 8, 'center'); } else { txt('E/S', PW / 2, 20, 10, 'center'); txt('Menu', PW / 2, 44, 8, 'center'); } }
    else if (s === 'menu') { txt('Menu', PW / 2, 8, 7, 'center'); x.fillRect(0, 10, PW, 1); const items = this.items().map(q => q[0]), N = items.length, V = 4, off = clamp(this.sel - V + 1, 0, Math.max(0, N - V)), sp = 8.6;
      items.slice(off, off + V).forEach((it, j) => { const i = off + j, y = 19.5 + j * sp; if (i === this.sel) { x.fillRect(2, y - 7, PW - (N > V ? 9 : 4), 9); x.fillStyle = BG; } txt(it, 6, y, 7); x.fillStyle = I; });
      if (N > V) { x.fillRect(PW - 3, 13, 1, PH - 15); const th = Math.max(5, (PH - 15) * V / N), ty = 13 + (PH - 15 - th) * off / (N - V); x.fillRect(PW - 4, Math.round(ty), 3, Math.round(th)); }
      txt(`${this.sel + 1}`, PW - 4, 8, 6, 'right'); }
    else if (s === 'msg') { txt('Eslam:', 3, 9, 7); x.fillRect(0, 11, PW, 1); ['Thanks for', 'dropping by!', 'Say hello: info@', 'eslamshamy.com'].forEach((l, i) => txt(l, 3, 20 + i * 7.5, 6)); }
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

/* ---------- 6b. Pocket edition: the four other exercises, redrawn for the 84 × 48 screen and played on the keypad ---------- */
const TAPS = { '1': '.,!?1', '2': 'abc2', '3': 'def3', '4': 'ghi4', '5': 'jkl5', '6': 'mno6', '7': 'pqrs7', '8': 'tuv8', '9': 'wxyz9', '0': ' 0' };
/* the course's five forms as pixel tests: circle, square, triangle, half circle, bar */
const inForm = (k, dx, dy, r) => k === 0 ? dx * dx + dy * dy <= r * r : k === 1 ? Math.abs(dx) <= r * .85 && Math.abs(dy) <= r * .85
  : k === 2 ? dy >= -r && dy <= r * .8 && Math.abs(dx) <= (dy + r) * .62 : k === 3 ? dy <= r * .35 && dx * dx + (dy - r * .35) * (dy - r * .35) <= r * r : Math.abs(dx) <= r && Math.abs(dy) <= r * .3;
/* one ink, three tones: solid, half (checker) and lines, standing in for the course's three colours */
const INKS = [() => true, (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0];
Object.assign(pocket, {
  GAMES2: ['dots', 'forms', 'mem', 'runner'],
  best2(k, v) { try { if (v != null) localStorage.setItem('pk_' + k, v); return +localStorage.getItem('pk_' + k) || 0; } catch (e) { return v || 0; } },
  start2(g) {
    if (g === 'dots') { this.dw = this.dw || { text: '', P: [], tap: null }; this.dw.tap = null; this.dotsBuild(); return true; }
    if (g === 'forms') { this.fm = this.fm || { list: [], x: 42, y: 28, k: 0, ink: 0, size: 1 }; return true; }
    if (g === 'mem') { this.mm = { seq: [], idx: 0, phase: 'idle', at: 0, flash: -1, fAt: 0, score: 0, best: this.best2('mem') }; return true; }
    if (g === 'runner') { this.rn = { y: 0, vy: 0, obs: [], t: 0, spawn: 1.2, speed: 34, score: 0, best: this.best2('runner'), over: false }; return true; }
    return false; },
  type(ch) { const d = this.dw; if (!d || d.text.length >= 14) return; d.tap = null; d.text += ch.toLowerCase(); this.dotsBuild(); },
  press2(s, n, up, dn, ok) { const back = n === 'c';
    if (n === 'key') return true;
    if (s === 'dots') { const d = this.dw, now = performance.now();
      if (back) { if (!d.text) { this.st = 'menu'; return true; } d.text = d.text.slice(0, -1); d.tap = null; this.dotsBuild(); return true; }
      const set = TAPS[n]; if (!set) { d.tap = null; return true; }
      if (d.tap && d.tap.k === n && now - d.tap.t < 1000) { d.tap.i = (d.tap.i + 1) % set.length; d.text = d.text.slice(0, -1) + set[d.tap.i]; }   /* press 2 twice for b, like on the phone */
      else { if (d.text.length >= 14) return true; d.tap = { k: n, i: 0 }; d.text += set[0]; }
      d.tap.t = now; this.dotsBuild(); return true; }
    if (s === 'forms') { const f = this.fm, mv = { '2': [0, -3], up: [0, -3], '8': [0, 3], down: [0, 3], '4': [-3, 0], '6': [3, 0] }[n];
      if (mv) { f.x = clamp(f.x + mv[0], 0, PW - 1); f.y = clamp(f.y + mv[1], 11, PH - 1); return true; }
      if (ok) { f.list.push({ x: f.x, y: f.y, k: f.k, ink: f.ink, r: [3, 5, 8][f.size] }); if (f.list.length > 40) f.list.shift(); return true; }
      if (n === '*') f.k = (f.k + 1) % 5; else if (n === '#') f.ink = (f.ink + 1) % 3; else if (n === '0') f.size = (f.size + 1) % 3;
      else if (back) { if (f.list.length) f.list.pop(); else this.st = 'menu'; } return true; }
    if (s === 'mem') { const g = this.mm; if (back) { this.st = 'menu'; return true; }
      if (g.phase === 'idle' || g.phase === 'fail') { if (ok) { g.seq = [Math.random() * 4 | 0]; g.score = 0; g.idx = 0; g.phase = 'show'; g.at = performance.now() + 500; } return true; }
      if (g.phase !== 'input') return true;
      const i = { '2': 0, up: 0, '4': 1, '6': 2, '8': 3, down: 3 }[n]; if (i == null) return true;
      g.flash = i; g.fAt = performance.now();
      if (i !== g.seq[g.idx]) { g.phase = 'fail'; if (g.score > g.best) g.best = this.best2('mem', g.score); return true; }
      if (++g.idx === g.seq.length) { g.score = g.seq.length; g.seq.push(Math.random() * 4 | 0); g.idx = 0; g.phase = 'show'; g.at = performance.now() + 700; } return true; }
    if (s === 'runner') { const g = this.rn; if (back) { this.st = 'menu'; return true; }
      if (g.over) { if (ok) this.start('runner'); return true; }
      if ((ok || up) && g.y === 0 && g.vy === 0) g.vy = 118; return true; }
    return false; },
  /* Dots: the letters (or, before you type, the five forms) as a cloud of pixels that flies into place */
  dotsBuild() { const d = this.dw, o = this.dc || (this.dc = document.createElement('canvas').getContext('2d', { willReadFrequently: true })); o.canvas.width = PW; o.canvas.height = PH;
    o.clearRect(0, 0, PW, PH); o.fillStyle = '#000'; const t = d.text.trim().toUpperCase();
    if (t) { o.font = '800 30px Archivo, sans-serif'; const fs = Math.max(9, Math.min(30, 30 * 78 / o.measureText(t).width)); o.font = `800 ${fs}px Archivo, sans-serif`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(t, PW / 2, 30); }
    else for (let k = 0; k < 5; k++) { const cx = 10 + k * 16; for (let yy = -8; yy <= 8; yy++) for (let xx = -8; xx <= 8; xx++) if (inForm(k, xx, yy, 6.5)) o.fillRect(cx + xx, 30 + yy, 1, 1); }
    const px = o.getImageData(0, 0, PW, PH).data, tg = [], step = t.length > 6 ? 1 : 2;
    for (let y = 11; y < PH; y += step) for (let x = 0; x < PW; x += step) if (px[(y * PW + x) * 4 + 3] > 110) tg.push([x, y]);
    const P = d.P; while (P.length < tg.length) P.push({ x: Math.random() * PW, y: 11 + Math.random() * (PH - 11), vx: 0, vy: 0 }); P.length = tg.length;
    tg.sort(() => Math.random() - .5); P.forEach((q, i) => { q.tx = tg[i][0]; q.ty = tg[i][1]; q.vx += (Math.random() - .5) * 3; q.vy += (Math.random() - .5) * 3; }); },
  draw2(s, x, t, dt, txt, BG, I) { x.lineWidth = 1; x.strokeStyle = I;
    const box = (X, Y, W2, H2) => { x.fillStyle = BG; x.fillRect(X, Y, W2, H2); x.fillStyle = I; x.strokeRect(X + .5, Y + .5, W2 - 1, H2 - 1); };
    const form = (k, cx, cy, r, ink) => { const R = Math.ceil(r) + 1, X0 = Math.round(cx), Y0 = Math.round(cy); for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) if (inForm(k, xx, yy, r) && INKS[ink || 0](X0 + xx, Y0 + yy)) x.fillRect(X0 + xx, Y0 + yy, 1, 1); };
    const bar = () => { x.fillStyle = BG; x.fillRect(0, 0, PW, 9); x.fillStyle = I; x.fillRect(0, 9, PW, 1); };
    if (s === 'dots') { const d = this.dw;
      d.P.forEach(q => { q.vx = (q.vx + (q.tx - q.x) * .12) * .78; q.vy = (q.vy + (q.ty - q.y) * .12) * .78; q.x += q.vx; q.y += q.vy; x.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); });
      bar(); txt('abc', 2, 7, 6); txt(d.text.toUpperCase().slice(-11) + (Math.floor(t * 2) % 2 ? '_' : ' '), PW - 2, 7, 6, 'right'); return; }
    if (s === 'forms') { const f = this.fm; f.list.forEach(q => form(q.k, q.x, q.y, q.r, q.ink));
      if (Math.floor(t * 3) % 2) { const r = [3, 5, 8][f.size], R = Math.ceil(r) + 1; for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) if (inForm(f.k, xx, yy, r) && !inForm(f.k, xx, yy, r - 1.2)) x.fillRect(f.x + xx, f.y + yy, 1, 1); }
      bar(); form(f.k, 5, 4.5, 3.2, f.ink); txt(['Circle', 'Square', 'Triangle', 'Half', 'Bar'][f.k], 11, 7, 6); txt(String(f.list.length), PW - 2, 7, 6, 'right'); return; }
    if (s === 'mem') { const g = this.mm, now = performance.now(); let lit = -1;
      if (g.phase === 'show') { const k = Math.floor((now - g.at) / 560); if (k >= g.seq.length) { g.phase = 'input'; g.idx = 0; } else if (k >= 0 && (now - g.at) % 560 < 380) lit = g.seq[k]; }
      if (now - g.fAt < 200) lit = g.flash;
      [[42, 17], [24, 29], [60, 29], [42, 41]].forEach((q, i) => { if (i === lit) { x.fillRect(q[0] - 6, q[1] - 5, 12, 11); x.fillStyle = BG; form(i, q[0], q[1], 4); x.fillStyle = I; }
        else { x.strokeRect(q[0] - 5.5, q[1] - 4.5, 11, 10); form(i, q[0], q[1], 3.5, 1); } });
      bar(); txt(String(g.score), 2, 7, 7); txt({ idle: 'Press 5', show: 'Watch', input: 'Your turn', fail: 'Wrong! 5' }[g.phase], PW / 2, 7, 6, 'center'); txt(`HI ${Math.max(g.best, g.score)}`, PW - 2, 7, 6, 'right'); return; }
    if (s === 'runner') { const g = this.rn, G = 44;
      if (!g.over) { g.t += dt; g.speed = 34 + Math.min(40, g.t * 1.4); g.score = Math.floor(g.t * 10);
        if (g.y > 0 || g.vy > 0) { g.y += g.vy * dt; g.vy -= 420 * dt; if (g.y <= 0) { g.y = 0; g.vy = 0; } }
        g.spawn -= dt; if (g.spawn <= 0) { const k = Math.random() * 4 | 0; g.obs.push({ x: PW + 5, k, w: k === 3 ? 3 : 7, h: k === 3 ? 10 : k === 1 ? 6 : 7 }); g.spawn = .85 + Math.random() * 1.1 - Math.min(.35, g.t * .01); }
        g.obs.forEach(o => o.x -= g.speed * dt); g.obs = g.obs.filter(o => o.x > -8);
        if (g.obs.some(o => o.x - o.w / 2 < 13.5 && o.x + o.w / 2 > 10.5 && g.y < o.h - 1)) { g.over = true; if (g.score > g.best) g.best = this.best2('runner', g.score); } }
      x.fillRect(0, G + 1, PW, 1); for (let i = 0; i < 6; i++) x.fillRect(Math.round(((i * 17 - g.t * g.speed) % 102 + 102) % 102) - 9, G + 3, 2, 1);
      g.obs.forEach(o => { if (o.k === 3) x.fillRect(Math.round(o.x - 1), G + 1 - o.h, 3, o.h); else form(o.k, o.x, G + 1 - o.h / 2, o.h / 2); });
      x.fillRect(10, Math.round(G - 4 - g.y), 5, 5);
      bar(); txt(`HI ${g.best}`, 2, 7, 6); txt(String(g.score).padStart(5, '0'), PW - 2, 7, 7, 'right');
      if (g.over) { box(12, 16, 60, 22); txt('Game over', PW / 2, 25, 7, 'center'); txt(`Score ${g.score}`, PW / 2, 33, 6, 'center'); } } },
});

const toys = [writer, composer, memory, run, pocket];

/* ---------- shell ---------- */
function size() { const r = cv.parentElement.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); w = Math.round(r.width); h = Math.round(r.height); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); if (toys[cur].gl) toys[cur].resize(); else if (toys[cur].build) toys[cur].build(); }
function select(i) { if (V2) i = 4; if (toys[cur].leave) toys[cur].leave(); cur = i; ui.innerHTML = ''; hud.textContent = ''; msg.textContent = ''; cv.hidden = !!toys[i].gl; glc.hidden = !toys[i].gl || !!toys[i].pk; pkc.hidden = !toys[i].pk; hint.textContent = V2 ? T('pgHint2') : `${T('pgEx')} 0${i + 1} — ${T('pgHints')[i]}`; [...tabs.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); }); toys[i].setup(); }
function drawTabs() { tabs.innerHTML = T('pgToys').map((n, i) => `<button type="button" role="tab"><small>0${i + 1}</small><span>${n}</span></button>`).join(''); [...tabs.children].forEach((b, i) => b.addEventListener('click', () => select(i))); }
function loop(now) { if (!open) return; raf = requestAnimationFrame(loop); if (!w) size(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; toys[cur].frame(now / 1000); }
function setOpen(on) { open = on; document.body.classList.toggle('pg', on); pg.setAttribute('aria-hidden', !on); tab.setAttribute('aria-expanded', on);
  if (on) { readCols(); drawTabs(); requestAnimationFrame(() => { size(); select(cur); raf = requestAnimationFrame(loop); }); } else { cancelAnimationFrame(raf); if (toys[cur].leave) toys[cur].leave(); } }
const verEl = $('#pgVer'), subEl = $('.pg-h p');
function setVer(v2) { V2 = v2; try { localStorage.setItem('pgv', V2 ? '2' : '1'); } catch (e) {} pg.classList.toggle('v2', V2);
  if (verEl) [...verEl.children].forEach(b => { const on = (b.dataset.v === '2') === V2; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  if (subEl) subEl.textContent = T(V2 ? 'pgK2' : 'pgK');
  if (open) { pocket.st = 'idle'; select(V2 ? 4 : cur); requestAnimationFrame(size); } }
if (verEl) verEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setVer(b.dataset.v === '2'); });
setVer(V2);
tab.addEventListener('click', () => setOpen(true)); $('#pgClose').addEventListener('click', () => setOpen(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && open) setOpen(false); });
addEventListener('resize', () => { if (open) size(); });
document.addEventListener('langchange', () => { if (subEl) subEl.textContent = T(V2 ? 'pgK2' : 'pgK'); if (open) { readCols(); drawTabs(); select(cur); } });
new MutationObserver(() => { if (open) readCols(); }).observe(root, { attributes: true, attributeFilter: ['class'] });
const at = e => { const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; };
cv.addEventListener('pointerdown', e => { at(e); ptr.down = true; cv.setPointerCapture(e.pointerId); toys[cur].down && toys[cur].down(); });
cv.addEventListener('pointermove', e => { at(e); toys[cur].move && toys[cur].move(); });
cv.addEventListener('pointerup', e => { at(e); ptr.down = false; toys[cur].up && toys[cur].up(); });
cv.addEventListener('pointerleave', () => { if (!ptr.down) { ptr.x = ptr.y = -999; } });
})();

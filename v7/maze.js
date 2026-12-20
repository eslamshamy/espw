/* Play with the site, the maze (one of two games; home5.js picks at random). The dots of my name leave their letters and
   fly into the walls of a maze, and the blue circle of the Work button rolls off it to eat the crumbs along the corridors
   while three little dot-blocks chase it. The four bright crumbs in the corners turn the chasers pale for a while,
   and then they can be eaten. Arrow keys, WASD or a swipe; P or Esc stops. Clear the board and the walls fly back into my name. */
(function () {
  'use strict';
  const D = document, root = D.documentElement, body = D.body, AR = root.lang === 'ar';
  const btn = D.getElementById('goWork'), dot = btn && btn.querySelector('i'), msg = D.getElementById('playMsg'), playB = D.getElementById('play');
  if (!btn || !dot || !msg) return;
  const T = AR ? { hint: 'الأسهم أو اسحب للحركة · كُل كل النقاط · Esc للإيقاف', score: 'النقاط', win: 'نظّفت اللوحة! P للعب مجدداً', over: 'انتهت المحاولات. نبدأ من المستوى 1: P أو انقر', ready: 'استعد…' }
    : { hint: 'Arrow keys or swipe · eat every crumb · Esc stops', score: 'Score', win: 'Board cleared! P to play again', over: 'Out of lives. Back to level 1: P or tap', ready: 'Ready…' };
  const snd = (...a) => window.__kSnd && __kSnd(...a), DOTS = () => window.__kDOTS;
  const LX = (k, n) => String(I18N[AR ? 'ar' : 'en'][k]).replace('{n}', n);   /* the level strings are shared with the other games (i18n.js) */
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];   /* right, down, left, up */
  const KEY = { ArrowRight: 0, d: 0, ArrowDown: 1, s: 1, ArrowLeft: 2, a: 2, ArrowUp: 3, w: 3 };

  let G = null, raf = 0;
  const css = (n) => getComputedStyle(root).getPropertyValue(n).trim();
  const lift = (hex, k) => { const m = /^#([0-9a-f]{6})$/i.exec(hex); if (!m) return hex; const n = parseInt(m[1], 16), u = (v) => Math.round(v + (255 - v) * k);
    return `rgb(${u(n >> 16)},${u((n >> 8) & 255)},${u(n & 255)})`; };

  /* ---------- the board: a maze with loops, set over the name and the Work button; every wall is made of the name's dots ---------- */
  function board() {
    const W = innerWidth, H = innerHeight, ph = W < 760, c = ph ? 15 : 18;
    const h1 = D.getElementById('h-work').getBoundingClientRect(), gr = btn.getBoundingClientRect(), sr = dot.getBoundingClientRect();
    const topBar = (D.querySelector('.top') || btn).getBoundingClientRect().bottom + 8;
    /* rooms sit on odd cells, walls on even ones: cols and rows are odd */
    const odd = (n) => (n % 2 ? n : n - 1);
    const cols = odd(Math.max(15, Math.floor(Math.min(W - 2 * c, Math.max(h1.width * 1.35, ph ? 0 : 640)) / c)));
    const y0 = Math.max(topBar, h1.top - c * 1.5), rows = odd(Math.max(11, Math.floor((gr.bottom + c * 1.2 - y0) / c)));
    const x0 = Math.round((W - cols * c) / 2), N = cols * rows, at = (i, j) => j * cols + i;
    const wall = new Uint8Array(N).fill(1);
    /* carve: a random walk that backs up when stuck (every room reachable, one way between any two) */
    const rnd = Math.random, stack = [[1, 1]]; wall[at(1, 1)] = 0;
    while (stack.length) { const [i, j] = stack[stack.length - 1], nb = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([a, b]) => { const u = i + a, v = j + b; return u > 0 && v > 0 && u < cols - 1 && v < rows - 1 && wall[at(u, v)]; });
      if (!nb.length) { stack.pop(); continue; } const [a, b] = nb[(rnd() * nb.length) | 0]; wall[at(i + a / 2, j + b / 2)] = 0; wall[at(i + a, j + b)] = 0; stack.push([i + a, j + b]); }
    /* then knock out dead ends and a few more walls, so there are loops to escape round */
    for (let j = 1; j < rows - 1; j += 2) for (let i = 1; i < cols - 1; i += 2) { const ways = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !wall[at(i + a, j + b)]).length;
      if (ways === 1 || rnd() < .12) { const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => wall[at(i + a, j + b)] && i + a * 2 > 0 && j + b * 2 > 0 && i + a * 2 < cols - 1 && j + b * 2 < rows - 1);
        if (opts.length) { const [a, b] = opts[(rnd() * opts.length) | 0]; wall[at(i + a, j + b)] = 0; } } }
    /* a clear box in the middle for the chasers, and the start under the Work circle */
    const mi = odd(Math.floor(cols / 2)), mj = odd(Math.floor(rows / 2) - 2 > 0 ? Math.floor(rows / 2) - 2 : 1);
    for (let j = mj - 1; j <= mj + 1; j++) for (let i = mi - 2; i <= mi + 2; i++) if (i > 0 && j > 0 && i < cols - 1 && j < rows - 1) wall[at(i, j)] = 0;
    const near = (x, y) => [odd(Math.max(1, Math.min(cols - 2, Math.round((x - x0) / c - .5)))), odd(Math.max(1, Math.min(rows - 2, Math.round((y - y0) / c - .5))))];
    const [si, sj] = near(sr.left + sr.width / 2, sr.top + sr.height / 2);
    const open = (i, j) => i >= 0 && j >= 0 && i < cols && j < rows && !wall[at(i, j)];
    const crumb = new Uint8Array(N); let left = 0;
    for (let k = 0; k < N; k++) { const i = k % cols, j = (k / cols) | 0; if (wall[k] || (i === si && j === sj) || (Math.abs(i - mi) <= 2 && Math.abs(j - mj) <= 1)) continue; crumb[k] = 1; left++; }
    [[1, 1], [cols - 2, 1], [1, rows - 2], [cols - 2, rows - 2]].forEach(([i, j]) => { if (crumb[at(i, j)]) crumb[at(i, j)] = 2; });
    /* the walls borrow the name's dots: they are strung along each wall's centre line at an even spacing, so the maze reads
       as dotted lines; the left-most dots go to the left-most lines, so they fly mostly up and down */
    const segs = []; let L = 0;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { if (!wall[at(i, j)]) continue; const x = x0 + (i + .5) * c, y = y0 + (j + .5) * c;
      const arms = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => { const u = i + a, v = j + b; return u >= 0 && v >= 0 && u < cols && v < rows && wall[at(u, v)]; });
      if (!arms.length) { segs.push([x, y, x, y]); continue; }
      arms.forEach(([a, b]) => { if (a < 0 || b < 0) return; segs.push([x, y, x + a * c, y + b * c]); L += c; });   /* each joint once: only rightward and downward */
      if (!arms.some(([a, b]) => a > 0 || b > 0)) segs.push([x, y, x, y]); }
    const pts = DOTS().points(), sp = L / pts.length, along = [];
    let carry = 0; segs.forEach(([ax, ay, bx, by]) => { const len = Math.hypot(bx - ax, by - ay); if (!len) { along.push([ax, ay]); return; }
      for (let d = carry; d < len; d += sp) along.push([ax + (bx - ax) * d / len, ay + (by - ay) * d / len]); carry = (carry - len) % sp; if (carry < 0) carry += sp; });
    along.sort((u, v) => u[0] - v[0]);
    const order = pts.map((q, n) => n).sort((u, v) => pts[u][0] - pts[v][0]), spots = new Array(pts.length), ratio = along.length / pts.length;
    order.forEach((n, r) => { spots[n] = along[Math.min(along.length - 1, Math.floor(r * ratio))]; });
    return { c, cols, rows, x0, y0, wall, crumb, left, at, open, si, sj, home: [mi, mj], spots, W, H };
  }

  /* ---------- movers: they go cell to cell; t is how far along the way to the next one ---------- */
  const mover = (i, j, sp) => ({ i, j, ti: i, tj: j, t: 1, d: -1, want: -1, sp });
  const cx = (m) => G.b.x0 + (m.i + (m.ti - m.i) * m.t + .5) * G.b.c, cy = (m) => G.b.y0 + (m.j + (m.tj - m.j) * m.t + .5) * G.b.c;
  const can = (i, j, d) => d >= 0 && G.b.open(i + DIRS[d][0], j + DIRS[d][1]);
  function advance(m, dt, pick) {
    let go = m.sp * dt;
    /* turning back is allowed mid-way */
    if (m.want >= 0 && m.d >= 0 && m.want === (m.d + 2) % 4 && m.t < 1) { [m.i, m.ti] = [m.ti, m.i]; [m.j, m.tj] = [m.tj, m.j]; m.t = 1 - m.t; m.d = m.want; }
    while (go > 0) {
      if (m.t >= 1) { m.i = m.ti; m.j = m.tj; m.t = 0; const nd = pick(m); if (nd < 0) { m.t = 1; m.ti = m.i; m.tj = m.j; return; }
        m.d = nd; m.ti = m.i + DIRS[nd][0]; m.tj = m.j + DIRS[nd][1]; }
      const s = Math.min(go, 1 - m.t); m.t += s; go -= s; if (m.t >= 1 && m.arrive) m.arrive(m); }
  }
  /* the player keeps going until a wall; a turn asked for early waits for the next opening */
  const pickP = (m) => (can(m.i, m.j, m.want) ? m.want : can(m.i, m.j, m.d) ? m.d : -1);
  /* a chaser never turns back on its own; at each crossing it takes the way that brings it nearest its target */
  const pickC = (m) => { const opts = [0, 1, 2, 3].filter((d) => can(m.i, m.j, d) && (m.d < 0 || d !== (m.d + 2) % 4)); if (!opts.length) return can(m.i, m.j, (m.d + 2) % 4) ? (m.d + 2) % 4 : -1;
    const pale = G.fear > 0 && !m.eaten;
    if (pale) return opts[(Math.random() * opts.length) | 0];
    const [tx, ty] = m.eaten ? G.b.home : m.aim(); let best = opts[0], bd = Infinity;
    opts.forEach((d) => { const u = m.i + DIRS[d][0] - tx, v = m.j + DIRS[d][1] - ty, dd = u * u + v * v; if (dd < bd) { bd = dd; best = d; } }); return best; };

  /* ---------- start, a round, the end ---------- */
  function start() {
    if (G || !DOTS() || body.dataset.v !== 'work') return;
    if (scrollY > 4) { scrollTo(0, 0); setTimeout(start, 350); return; }
    const b = board(), cv = D.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1);
    cv.className = 'gcv mzcv'; cv.width = b.W * dpr; cv.height = b.H * dpr; body.append(cv); const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const r0 = dot.getBoundingClientRect();
    G = { b, cv, ctx, dpr, level: 1, score: 0, lives: 3, fear: 0, t: 0, chain: 0, state: 'intro', wait: 0, p: null, cs: [], fx: [], from: { x: r0.left + r0.width / 2, y: r0.top + r0.height / 2, r: r0.width / 2 }, k: 0 };
    body.classList.add('mazing', 'playing'); playB.setAttribute('aria-pressed', 'true'); DOTS().form(b.spots);
    say(T.hint); round(); snd(440, .12, .04);   /* level 1 of 3: three lives for all of them */ setTimeout(() => snd(660, .14, .04), 140);
    let last = performance.now();
    const loop = (t) => { if (!G) return; const dt = Math.min(.05, (t - last) / 1000); last = t; step(dt); paint(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
  }
  function round() {
    const b = G.b; G.p = mover(b.si, b.sj, 7.2); G.p.want = -1; G.p.mouth = 0;
    G.p.arrive = (m) => { const k = b.at(m.i, m.j); if (!b.crumb[k]) return;
      const big = b.crumb[k] === 2; b.crumb[k] = 0; b.left--; G.score += big ? 50 : 10;
      if (big) { G.fear = 7; G.chain = 0; G.cs.forEach((c) => { if (!c.eaten && c.t < 1) { [c.i, c.ti] = [c.ti, c.i]; [c.j, c.tj] = [c.tj, c.j]; c.t = 1 - c.t; c.d = (c.d + 2) % 4; } }); snd(180, .3, .05, 'square'); }
      else snd(G.k++ % 2 ? 520 : 420, .035, .02, 'triangle');
      if (b.left <= 0) win(); };
    const [hx, hy] = b.home, acc = css('--acc') || '#1034a6';
    const P = () => [G.p.ti, G.p.tj], ahead = () => { const d = G.p.d < 0 ? 0 : G.p.d; return [G.p.ti + DIRS[d][0] * 4, G.p.tj + DIRS[d][1] * 4]; };
    let wander = [hx, hy]; const roam = () => { if (Math.random() < .02 || (Math.abs(wander[0] - G.cs[2].i) + Math.abs(wander[1] - G.cs[2].j) < 2)) wander = [(Math.random() * b.cols) | 0, (Math.random() * b.rows) | 0]; return wander; };
    G.cs = [[P, '#ef6b6b', 0], [ahead, '#e9b949', 2.5], [roam, '#2fb9a8', 5]].map(([aim, col, delay], n) => {
      const m = mover(hx, hy, 6.1 + n * .15); m.aim = aim; m.col = col; m.delay = delay + 1.2; m.eaten = false; m.n = n; return m; });
    G.acc = root.dataset.theme === 'light' ? acc : lift(acc, .12); G.fg = css('--fg') || '#fff';
    G.state = G.state === 'intro' ? 'intro' : 'ready'; G.wait = G.state === 'intro' ? 1.5 : 1.1; if (G.state === 'ready') say(T.ready);
  }
  function step(dt) {
    G.t += dt; G.fx = G.fx.filter((f) => (f.l -= dt) > 0);
    if (G.state === 'story') { G.wait -= dt; if (G.wait <= 0) nextLevel(); return; }
    if (G.state === 'intro' || G.state === 'ready') { G.wait -= dt; if (G.wait <= 0) { G.state = 'run'; say(score()); } return; }
    if (G.state !== 'run') return;
    const p = G.p; advance(p, dt, pickP); if (p.t < 1 || p.d >= 0) p.mouth += dt * 14;
    if (G.fear > 0) { G.fear -= dt; if (G.fear <= 0) G.chain = 0; }
    G.cs.forEach((m) => { if (m.delay > 0) { m.delay -= dt; return; }
      m.sp = m.eaten ? 13 : G.fear > 0 ? 3.6 : 6.1 + m.n * .15 + Math.min(1.2, G.t / 60);
      advance(m, dt, pickC);
      if (m.eaten && m.ti === G.b.home[0] && m.tj === G.b.home[1] && m.t >= 1) m.eaten = false; });
    /* touching a chaser: eat it while it is pale, else lose a life */
    const x = cx(p), y = cy(p), hit = G.b.c * .75;
    for (const m of G.cs) { if (m.delay > 0 || m.eaten) continue; const mx = cx(m), my = cy(m); if (Math.hypot(mx - x, my - y) > hit) continue;
      if (G.fear > 0) { m.eaten = true; G.chain++; const pts = 100 * Math.pow(2, G.chain); G.score += pts; G.fx.push({ x: mx, y: my, t: '+' + pts, l: 1 }); snd(880, .12, .05); setTimeout(() => snd(1320, .12, .04), 90); }
      else return lose(); }
    say(score());
  }
  const score = () => `${LX('kLv', G.level)} · ${T.score} ${G.score} · ${'●'.repeat(G.lives)}${'○'.repeat(3 - G.lives)}`;
  function lose() { G.lives--; G.state = 'hit'; snd(300, .5, .05, 'sawtooth'); setTimeout(() => snd(150, .6, .05, 'sawtooth'), 220);
    setTimeout(() => { if (!G) return; if (G.lives <= 0) { G.state = 'over'; say(`${score()} · ${T.over}`); } else { round(); } }, 1300); }
  /* a level cleared: the walls fly back as the next line of the story (home5.js, KStory), then a new board; after level 3, the end */
  function win() { snd(660, .1, .04); setTimeout(() => snd(880, .1, .04), 120); setTimeout(() => snd(1320, .2, .04), 240);
    if (window.KStory) KStory.set(G.level); else if (DOTS()) DOTS().form(null);
    if (G.level < 3) { G.state = 'story'; G.wait = 5; say(`${LX('kLvDone', G.level)}`); } else { G.state = 'won'; say(`${score()} · ${LX('kEnd')}`); } }
  function nextLevel() { const g = G; g.level++; body.classList.remove('storying'); g.b = board(); g.fear = 0; g.chain = 0; g.t = 0; g.state = 'intro';
    const r0 = dot.getBoundingClientRect(); g.from = { x: r0.left + r0.width / 2, y: r0.top + r0.height / 2, r: r0.width / 2 };
    DOTS().form(g.b.spots); round(); snd(440, .12, .04); setTimeout(() => snd(660, .14, .04), 140); }
  function stop() {
    if (!G) return; const g = G; cancelAnimationFrame(raf);
    /* the circle rolls back into its button, then the board fades */
    const x = cx(g.p), y = cy(g.p), t0 = performance.now(), back = (t) => { const k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3);
      g.ctx.clearRect(0, 0, g.b.W, g.b.H); g.cv.style.opacity = String(1 - k * .2);
      paintBoard(g, 1 - k); disc(g, x + (g.from.x - x) * e, y + (g.from.y - y) * e, g.b.c * .62 + (g.from.r - g.b.c * .62) * e, 0, 0);
      if (k < 1) requestAnimationFrame(back); else { g.cv.remove(); body.classList.remove('mazing', 'playing'); } };
    requestAnimationFrame(back);
    G = null; playB.setAttribute('aria-pressed', 'false'); msg.textContent = ''; if (window.KStory) KStory.reset(0); if (DOTS()) DOTS().form(null);
  }
  const say = (t) => { if (msg.textContent !== t) msg.textContent = t; };

  /* ---------- drawing ---------- */
  function paintBoard(g, a) {
    const { ctx, b } = g, c = b.c, fg = g.fg;
    /* crumbs */
    for (let k = 0; k < b.crumb.length; k++) { const q = b.crumb[k]; if (!q) continue; const x = b.x0 + (k % b.cols + .5) * c, y = b.y0 + (((k / b.cols) | 0) + .5) * c;
      if (q === 1) { ctx.globalAlpha = .6 * a; ctx.fillStyle = fg; ctx.fillRect(x - 1.5, y - 1.5, 3, 3); }
      else { const s = c * (.42 + .08 * Math.sin(performance.now() / 160)); ctx.globalAlpha = a; ctx.fillStyle = g.acc; ctx.fillRect(x - s / 2, y - s / 2, s, s); } }
    ctx.globalAlpha = 1;
  }
  function disc(g, x, y, r, mouth, dir) {
    const { ctx } = g, open = Math.abs(Math.sin(mouth)) * .7, a = [0, Math.PI / 2, Math.PI, -Math.PI / 2][dir < 0 ? 0 : dir];
    ctx.fillStyle = g.acc || css('--acc'); ctx.shadowColor = g.acc; ctx.shadowBlur = 14; ctx.beginPath();
    if (open > .02) { ctx.moveTo(x, y); ctx.arc(x, y, r, a + open / 2, a + Math.PI * 2 - open / 2); ctx.closePath(); } else ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill(); ctx.shadowBlur = 0;
  }
  function chaser(g, m) {
    const { ctx, b } = g, x = cx(m), y = cy(m), c = b.c, s = c * .26, pale = g.fear > 0 && !m.eaten, blink = pale && g.fear < 2 && Math.sin(g.t * 20) > 0;
    /* a little block of nine dots that breathes; pale and hollow when it can be eaten, just two dots (its eyes) on the way home */
    const col = pale ? (blink ? g.fg : '#7d8aa8') : m.col, wob = Math.sin(g.t * 9 + m.n) * .12;
    ctx.fillStyle = col;
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { if (m.eaten && !(v === -1 && u !== 0)) continue; if (pale && u === 0 && v === 0) continue;
      const k = 1 + wob * (u + v); ctx.fillRect(x + u * s * 1.25 * k - s / 2, y + v * s * 1.25 * k - s / 2, s, s); }
    if (!m.eaten && !pale && m.d >= 0) { ctx.fillStyle = '#fff'; const [dx, dy] = DIRS[m.d]; ctx.fillRect(x + dx * s * .9 - s * .3, y - s * 1.25 + dy * s * .5 - s * .3, s * .6, s * .6); }
  }
  function paint() {
    const g = G, { ctx, b } = g; ctx.clearRect(0, 0, b.W, b.H);
    if (g.state === 'story' || g.state === 'won') return;   /* the dots are spelling the next line: nothing else on the sheet */
    const intro = g.state === 'intro' ? Math.min(1, (1.5 - Math.max(0, g.wait)) / .7) : 1, e = 1 - Math.pow(1 - intro, 3);
    paintBoard(g, e);
    const x = cx(g.p), y = cy(g.p), r = b.c * .62;
    if (g.state === 'hit') { const k = Math.min(1, (performance.now() % 1300) / 900); disc(g, x, y, r * (1 - k * .6), 1.2 + k * 2, 3); }
    else if (g.state === 'intro') disc(g, g.from.x + (x - g.from.x) * e, g.from.y + (y - g.from.y) * e, g.from.r + (r - g.from.r) * e, 0, 0);
    else disc(g, x, y, r, g.p.mouth, g.p.d);
    if (g.state !== 'intro') g.cs.forEach((m) => { if (m.delay <= 0 || Math.sin(g.t * 6) > 0) chaser(g, m); });
    ctx.font = `600 ${Math.round(b.c * .8)}px ui-monospace, monospace`; ctx.textAlign = 'center';
    g.fx.forEach((f) => { ctx.globalAlpha = Math.min(1, f.l * 2); ctx.fillStyle = g.fg; ctx.fillText(f.t, f.x, f.y - (1 - f.l) * 18); }); ctx.globalAlpha = 1;
  }

  /* ---------- input ---------- */
  addEventListener('keydown', (e) => { if (!G) return; if (G.state === 'story' && G.wait < 3.6) { G.wait = 0; }   /* read it, then any key goes on */
    const d = KEY[e.key] ?? KEY[e.key.toLowerCase()];
    if (d !== undefined && !e.metaKey && !e.ctrlKey) { e.preventDefault(); e.stopImmediatePropagation(); if (G.state === 'over' || G.state === 'won') return; G.p.want = d; } }, true);
  let sw = null;
  addEventListener('pointerdown', (e) => { if (!G || e.target.closest('button, a, input')) return; if (G.state === 'story' && G.wait < 3.6) { G.wait = 0; return; } if (G.state === 'over' || G.state === 'won') { const s = G.state; stop(); if (s) setTimeout(start, 500); return; } sw = { x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', (e) => { if (!G || !sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; if (Math.hypot(dx, dy) < 22) return;
    G.p.want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3); sw = { x: e.clientX, y: e.clientY }; }, { passive: true });
  addEventListener('pointerup', () => { sw = null; });
  addEventListener('touchmove', (e) => { if (G) e.preventDefault(); }, { passive: false });   /* a swipe steers instead of scrolling */
  addEventListener('scroll', () => { if (G && scrollY > innerHeight * .1) stop(); }, { passive: true });
  addEventListener('resize', () => { if (G) stop(); });

  window.KMaze = { _t: { win: () => G && win(), g: () => G }, start, stop, on: () => !!G, ok: () => !!DOTS() && innerWidth >= 340,
    /* where the circle is, for the dots it brushes past (home5.js) */
    push: () => (G && G.p && G.state === 'run' ? { x: cx(G.p), y: cy(G.p), r: G.b.c * .95 } : { x: -1e4, y: -1e4, r: 1 }) };
})();

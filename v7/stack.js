/* Play with the site, the stack (one of three games; home5.js takes them in turn). The dots of my name leave their letters and
   fly into the walls of a well over the intro; pieces of four blocks, each block a little square of nine dots, fall into it.
   Fill a row from wall to wall and it bursts back into loose dots. Arrows or WASD move and turn (Up turns, Space drops),
   on a phone tap to turn, drag to move, swipe down to drop; P or Esc stops. */
(function () {
  'use strict';
  const D = document, root = D.documentElement, body = D.body, AR = root.lang === 'ar';
  const msg = D.getElementById('playMsg'), playB = D.getElementById('play'); if (!msg || !playB) return;
  const T = AR ? { hint: 'الأسهم للتحريك · الأعلى للتدوير · المسافة للإسقاط · Esc للإيقاف', score: 'النقاط', lines: 'صفوف', touch: 'انقر للتدوير · اسحب للتحريك · مرّر للأسفل للإسقاط', over: 'انتهت المحاولات. P أو انقر لتبدأ من المستوى 1', overT: 'انتهت المحاولات. انقر لتبدأ من المستوى 1', keys: ['← → تحريك', '↑ تدوير', '↓ أسرع', 'مسافة: إسقاط', 'Esc: إيقاف'] }
    : { hint: 'Arrows move · Up turns · Space drops · Esc stops', score: 'Score', lines: 'Lines', touch: 'Tap to turn · drag to move · swipe down to drop', over: 'Out of lives. P or a click starts again at level 1', overT: 'Out of lives. Tap to start again at level 1', keys: ['← → move', '↑ turn', '↓ faster', 'Space drops', 'Esc stops'] };
  const TOUCH = matchMedia('(pointer: coarse)').matches;
  const snd = (...a) => window.__kSnd && __kSnd(...a), DOTS = () => window.__kDOTS;
  const LX = (k, n) => String(I18N[AR ? 'ar' : 'en'][k]).replace('{n}', n);   /* the level strings are shared with the other games (i18n.js) */
  const GOAL = [4, 5, 6];   /* lines to clear in level 1, 2 and 3 */
  const css = (n) => getComputedStyle(root).getPropertyValue(n).trim();
  const lift = (hex, k) => { const m = /^#([0-9a-f]{6})$/i.exec(hex); if (!m) return hex; const n = parseInt(m[1], 16), u = (v) => Math.round(v + (255 - v) * k);
    return `rgb(${u(n >> 16)},${u((n >> 8) & 255)},${u(n & 255)})`; };
  const COLS = 10, ROWS = 20;
  /* the seven pieces, as cells in a 4x4 box; turning is a quarter turn of the box */
  const SHAPES = [[[0, 1], [1, 1], [2, 1], [3, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[2, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [2, 0], [1, 1], [2, 1]],
    [[1, 0], [2, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]]];
  const SIZE = [4, 3, 3, 4, 3, 3, 3];
  let G = null, raf = 0;

  /* ---------- the well, set over the intro; its walls are made of the name's dots ---------- */
  function board() {
    const W = innerWidth, H = innerHeight, topBar = (D.querySelector('.top') || playB).getBoundingClientRect().bottom + 14;
    const c = Math.max(12, Math.min(38, Math.floor((H - topBar - 40) / (ROWS + 1.5)))), x0 = Math.round((W - COLS * c) / 2), y0 = Math.round(topBar + 8);
    /* wall cells: one column each side and one row under the floor; every dot of the name gets a place inside one of them */
    const cells = []; for (let j = 0; j <= ROWS; j++) { cells.push([-1, j]); cells.push([COLS, j]); } for (let i = 0; i < COLS; i++) cells.push([i, ROWS]);
    const pts = DOTS() ? DOTS().points() : [], per = Math.max(1, Math.ceil(pts.length / cells.length)), g = Math.ceil(Math.sqrt(per)), along = [];
    for (const [i, j] of cells) for (let n = 0; n < per; n++) { const u = (n % g + .5) / g, v = (Math.floor(n / g) + .5) / g;
      along.push([x0 + (i + .12 + u * .76) * c, y0 + (j + .12 + v * .76) * c]); }
    along.sort((p, q) => p[0] - q[0]);
    const order = pts.map((q, n) => n).sort((u, v) => pts[u][0] - pts[v][0]), spots = new Array(pts.length), ratio = along.length / Math.max(1, pts.length);
    order.forEach((n, r) => { spots[n] = along[Math.min(along.length - 1, Math.floor(r * ratio))]; });
    return { c, x0, y0, W, H, spots };
  }

  const cellsOf = (p, rot = p.r, ox = p.x, oy = p.y) => SHAPES[p.k].map(([x, y]) => { const n = SIZE[p.k] - 1; let u = x, v = y;
    for (let r = 0; r < (rot & 3); r++) [u, v] = [n - v, u]; return [ox + u, oy + v]; });
  const free = (cs) => cs.every(([x, y]) => x >= 0 && x < COLS && y < ROWS && (y < 0 || !G.grid[y][x]));
  const bag = () => { const b = [0, 1, 2, 3, 4, 5, 6]; for (let i = b.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const next = () => { if (!G.bag.length) G.bag = bag(); return G.bag.pop(); };
  function spawn() { const k = G.nk; G.nk = next(); G.p = { k, r: 0, x: k === 0 ? 3 : 3, y: k === 0 ? -1 : 0 };
    if (!free(cellsOf(G.p))) topOut(); }
  /* the well is full: a life goes and the well empties; with none left, the game starts again from level 1 */
  function topOut() { const g = G, b = G.b; G.lives--; G.p = null; G.soft = false; snd(300, .5, .05, 'sawtooth'); setTimeout(() => snd(150, .6, .05, 'sawtooth'), 220);
    G.grid.forEach((row, y) => row.forEach((k, x) => { if (!k) return; for (let n = 0; n < 5; n++) { const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 3;
      G.fx.push({ x: b.x0 + (x + .5) * b.c, y: b.y0 + (y + .5) * b.c, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, l: 1 }); } }));
    G.grid = Array.from({ length: ROWS }, () => new Array(COLS).fill(0)); G.lines = 0;
    if (G.lives > 0) { G.state = 'hit'; tell(G.lives === 1 ? LX('kLife1') : LX('kLives'), { hold: 3600 }); setTimeout(() => { if (G === g && G.state === 'hit') { G.state = 'run'; G.fall = 0; spawn(); } }, 1200); }
    else { G.state = 'over'; tell(TOUCH ? T.overT : T.over, { hold: 7000, then: () => { if (G === g && ended()) stop(); } }); } }
  /* the level's lines are cleared: the dots spell the next line of the story (home5.js, KStory), then a fresh well; after level 3, the end */
  function levelDone() { const g = G; G.p = null; G.fx = []; G.soft = false; snd(660, .1, .04); setTimeout(() => snd(880, .1, .04), 120); setTimeout(() => snd(1320, .2, .04), 240);
    if (window.KStory) KStory.set(G.level); else if (DOTS()) DOTS().form(null);
    const y = G.b.H * .78; if (G.level < 3) { G.state = 'story'; G.wait = 7; tell(LX('kLvDone', G.level), { y, hold: 5200 }); } else { G.state = 'won'; tell(LX('kEnd'), { y, hold: 9000, then: () => { if (G === g && ended()) { dustP(); stop(); } } }); } }
  const dustP = () => KDust.off(D.querySelector('.hero-tx > p:not(.pmsg)'));   /* the paragraph of the story blows away as the walls come back */
  function nextLevel() { const g = G; g.level++; dustP(); tell(LX('kLv', g.level), { hold: 2200 }); body.classList.remove('storying'); g.b = board(); g.grid = Array.from({ length: ROWS }, () => new Array(COLS).fill(0)); g.lines = 0; g.fall = 0; g.t = 0; g.state = 'run'; g.bag = [];
    g.nk = next(); setTimeout(() => { if (G === g && !g.p && g.state === 'run') spawn(); }, 700); DOTS().form(g.b.spots); snd(440, .12, .04); setTimeout(() => snd(660, .14, .04), 140); }
  const move = (dx, dy) => { const cs = cellsOf(G.p, G.p.r, G.p.x + dx, G.p.y + dy); if (!free(cs)) return false; G.p.x += dx; G.p.y += dy; return true; };
  const turn = (d) => { const r = (G.p.r + d + 4) & 3; for (const k of [0, -1, 1, -2, 2]) if (free(cellsOf(G.p, r, G.p.x + k, G.p.y))) { G.p.r = r; G.p.x += k; snd(700, .03, .02, 'triangle'); return; } };
  function lock() {
    let high = false; for (const [x, y] of cellsOf(G.p)) if (y >= 0) G.grid[y][x] = G.p.k + 1; else high = true;
    snd(220, .05, .03, 'triangle');
    const full = []; G.grid.forEach((row, y) => { if (row.every(Boolean)) full.push(y); });
    if (full.length) { const b = G.b;
      for (const y of full) for (let x = 0; x < COLS; x++) for (let n = 0; n < 9; n++) { const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 3;
        G.fx.push({ x: b.x0 + (x + .2 + (n % 3) * .3) * b.c, y: b.y0 + (y + .2 + Math.floor(n / 3) * .3) * b.c, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, l: 1 }); }
      G.grid = G.grid.filter((row, y) => !full.includes(y)); while (G.grid.length < ROWS) G.grid.unshift(new Array(COLS).fill(0));
      G.lines += full.length; G.score += ([0, 100, 300, 500, 800][full.length] || 800) * G.level;
      full.forEach((y, i) => setTimeout(() => snd(520 + i * 160, .1, .04), i * 70)); }
    if (G.lines >= GOAL[G.level - 1]) return levelDone();
    if (high && !full.length) return topOut();   /* it came to rest with a part still above the well */
    spawn();
  }
  const drop = () => { let n = 0; while (move(0, 1)) n++; G.score += n * 2; lock(); G.fall = 0; };

  /* ---------- drawing: each block is nine dots, like the name's ---------- */
  function block(g, x, y, col, al) { const c = g.b.c, s = c * .2, gap = c * .3; g.ctx.globalAlpha = al; g.ctx.fillStyle = col;
    for (let v = 0; v < 3; v++) for (let u = 0; u < 3; u++) g.ctx.fillRect(x + c * .2 + u * gap - s / 2 + s / 2, y + c * .2 + v * gap - s / 2 + s / 2, s, s); g.ctx.globalAlpha = 1; }
  function paint() {
    const g = G, { ctx, b } = g; ctx.clearRect(0, 0, b.W, b.H);
    if (g.state === 'story' || g.state === 'won') return;   /* the dots are spelling the next line */
    const e = Math.min(1, g.t / .8), cols = g.cols;
    /* the inside of the well, faintly lined */
    ctx.globalAlpha = .06 * e; ctx.fillStyle = g.fg; for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) ctx.fillRect(b.x0 + (x + .5) * b.c - .75, b.y0 + (y + .5) * b.c - .75, 1.5, 1.5); ctx.globalAlpha = 1;
    g.grid.forEach((row, y) => row.forEach((k, x) => { if (k) block(g, b.x0 + x * b.c, b.y0 + y * b.c, cols[k - 1], e); }));
    if (g.p && g.state === 'run') {
      let gy = 0; while (free(cellsOf(g.p, g.p.r, g.p.x, g.p.y + gy + 1))) gy++;
      for (const [x, y] of cellsOf(g.p, g.p.r, g.p.x, g.p.y + gy)) if (y >= 0) block(g, b.x0 + x * b.c, b.y0 + y * b.c, cols[g.p.k], .18);   /* where it will land */
      for (const [x, y] of cellsOf(g.p)) if (y >= 0) block(g, b.x0 + x * b.c, b.y0 + y * b.c, cols[g.p.k], 1);
    }
    /* beside the well: the next piece, the score and the lines (inside its top corner when there is no room beside it) */
    const side = AR ? b.x0 - b.c * 5 : b.x0 + (COLS + 1.6) * b.c, room = AR ? side > 8 : side + b.c * 4.4 < b.W, sc = room ? .6 : .42;
    const nx = room ? side : b.x0 + (AR ? .4 : COLS - 2.2) * b.c, ny = b.y0 + b.c * (room ? 1 : .5), nb = { b: { c: b.c * sc }, ctx };
    const label = (t, x, y, a, sz) => { ctx.globalAlpha = a * e; ctx.fillStyle = g.fg; ctx.font = `500 ${Math.round(sz)}px ui-monospace, monospace`; ctx.textAlign = 'left'; ctx.fillText(t, x, y); ctx.globalAlpha = 1; };
    if (room) label(AR ? 'التالي' : 'Next', nx, ny - b.c * .35, .5, b.c * .42);
    for (const [x, y] of cellsOf({ k: g.nk, r: 0, x: 0, y: 0 })) block(nb, nx + x * b.c * sc, ny + y * b.c * sc, cols[g.nk], room ? e : .6 * e);
    if (room) { const sy = ny + b.c * 3.2, L = b.c * .42;
      label(T.score, nx, sy, .5, L); label(String(g.score), nx, sy + b.c * .8, 1, b.c * .7);
      label(T.lines, nx, sy + b.c * 1.9, .5, L); label(`${g.lines} / ${GOAL[g.level - 1]}`, nx, sy + b.c * 2.7, 1, b.c * .7);
      label(LX('kLv', g.level), nx, sy + b.c * 3.9, .8, L * 1.05); label('●'.repeat(g.lives) + '○'.repeat(3 - g.lives), nx, sy + b.c * 4.7, .9, L * 1.2);
      if (g.state !== 'over') T.keys.forEach((k, i) => label(k, nx, b.y0 + (ROWS - T.keys.length + i + .6) * b.c, .45, L)); }
    else { label(`${g.level}/3 ${'●'.repeat(g.lives)}${'○'.repeat(3 - g.lives)} ${g.score}`, b.x0 + (AR ? COLS - 5 : .3) * b.c, b.y0 + b.c * .8, .8, b.c * .5); }
    g.fx = g.fx.filter((f) => { f.x += f.vx; f.y += f.vy; f.vy += .18; f.l -= .02; if (f.l <= 0) return false; ctx.globalAlpha = f.l; ctx.fillStyle = g.acc; ctx.fillRect(f.x - 1.5, f.y - 1.5, 3, 3); return true; });
    ctx.globalAlpha = 1;
  }

  /* ---------- start, the loop, the end ---------- */
  function start() {
    if (KGAME.busy() || !DOTS() || body.dataset.v !== 'work') return;
    if (scrollY > 4) { scrollTo({ top: 0, behavior: 'instant' }); setTimeout(start, 80); return; }
    KDust.resized(true); body.classList.add('playing'); if (window.__kd) window.__kd();   /* the greeting steps to the middle first: the board is measured round it */
    const b = board(), cv = D.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1);
    cv.className = 'gcv mzcv'; cv.width = b.W * dpr; cv.height = b.H * dpr; body.append(cv); const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const fg = css('--fg') || '#fff', acc = css('--acc') || '#6a6a6e';
    G = { b, cv, ctx, fg, acc, cols: [acc, fg, lift(acc, .35), lift(acc, .6), fg, lift(acc, .2), lift(acc, .5)], grid: Array.from({ length: ROWS }, () => new Array(COLS).fill(0)),
      bag: [], nk: 0, p: null, score: 0, lines: 0, level: 1, lives: 3, wait: 0, fall: 0, t: 0, state: 'run', fx: [], soft: false };
    G.nk = next(); const g0 = G; setTimeout(() => { if (G === g0 && !G.p && G.state === 'run') spawn(); }, 700);
    body.classList.add('mazing', 'playing', 'stacking'); playB.setAttribute('aria-pressed', 'true'); DOTS().form(b.spots);
    tell(TOUCH ? T.touch : T.hint); snd(440, .12, .04); setTimeout(() => snd(660, .14, .04), 140);
    let last = performance.now();
    const loop = (t) => { if (!G) return; const dt = Math.min(.05, (t - last) / 1000); last = t; G.t += dt;
      if (G.state === 'run' && G.p) { G.fall += dt; const every = G.soft ? .04 : Math.max(.08, .8 * Math.pow(.72, G.level - 1));
        while (G.fall >= every) { G.fall -= every; if (!move(0, 1)) { lock(); G.fall = 0; break; } else if (G.soft) G.score++; } }
      if (G.state === 'story') { G.wait -= dt; if (G.wait <= 0) nextLevel(); }
      paint(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    if (!G) return; const g = G; cancelAnimationFrame(raf); G = null;
    const t0 = performance.now(), back = (t) => { const k = Math.min(1, (t - t0) / 420); g.cv.style.opacity = String(1 - k);
      if (k < 1) requestAnimationFrame(back); else { g.cv.parentNode && g.cv.parentNode.removeChild(g.cv); KGAME.free(); } };
    requestAnimationFrame(back);
    playB.setAttribute('aria-pressed', 'false'); msg.textContent = ''; tell(''); if (window.KStory) KStory.reset(0); if (DOTS()) DOTS().form(null);
  }
  const ended = () => !!G && (G.state === 'over' || G.state === 'won');
  /* the news of the game stands in the well, stays a while and crumbles (dust.js) */
  const tell = (t, o) => KDust.hint(t, Object.assign({ y: G ? G.b.y0 + G.b.c * ROWS * .36 : 0, w: G && !(o && o.y) ? G.b.c * (COLS - 1) : 0 }, o));
  const again = () => { stop(); setTimeout(start, 500); };

  /* ---------- input ---------- */
  addEventListener('keydown', (e) => { if (!G || e.metaKey || e.ctrlKey || e.altKey) return; const k = KDust.key(e);
    if (k === 'Escape' || k === 'p') return;   /* home5.js has these */
    if (/^(Arrow\w+| |Enter|PageUp|PageDown|Home|End)$/.test(k)) e.preventDefault();   /* none of these may scroll the page out of the game */
    if (G.state === 'story') { if (G.wait < 5.6 && !e.repeat && !/^(Tab|Shift)$/.test(k)) { e.preventDefault(); e.stopImmediatePropagation(); G.wait = 0; } return; }   /* read it, then any key goes on */
    if (ended()) { if (!e.repeat && (k === 'Enter' || k === ' ')) { e.preventDefault(); e.stopImmediatePropagation(); again(); } return; }
    if (!G.p) return;
    const L = -1, act = { ArrowLeft: () => move(L, 0), a: () => move(L, 0), ArrowRight: () => move(-L, 0), d: () => move(-L, 0), ArrowUp: () => turn(1), w: () => turn(1), x: () => turn(1), z: () => turn(-1),
      ArrowDown: () => { G.soft = true; }, s: () => { G.soft = true; }, ' ': () => { if (!e.repeat) drop(); } }[k];
    if (act) { e.preventDefault(); e.stopImmediatePropagation(); act(); } }, true);
  addEventListener('keyup', (e) => { if (G && /^(ArrowDown|s)$/.test(KDust.key(e))) G.soft = false; }); addEventListener('blur', () => { if (G) G.soft = false; });
  let sw = null;
  addEventListener('pointerdown', (e) => { if (!G || e.target.closest('button, a, input')) return; if (G.state === 'story') { if (G.wait < 5.6) G.wait = 0; return; } if (ended()) { again(); return; } sw = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: false }; });
  addEventListener('pointermove', (e) => { if (!G || !sw || !G.p) return; const step = G.b.c * .9;
    while (e.clientX - sw.x > step) { move(1, 0); sw.x += step; sw.moved = true; } while (sw.x - e.clientX > step) { move(-1, 0); sw.x -= step; sw.moved = true; } }, { passive: true });
  addEventListener('pointerup', (e) => { if (!G || !sw) return; const dy = e.clientY - sw.y0, dx = e.clientX - sw.x0, dt = performance.now() - sw.t;
    if (G.p && dy > 60 && dy > Math.abs(dx) * 1.5 && dt < 400) drop(); else if (G.p && !sw.moved && Math.hypot(dx, dy) < 10 && dt < 300) turn(1); sw = null; }); addEventListener('pointercancel', () => { sw = null; });
  addEventListener('touchmove', (e) => { if (G) e.preventDefault(); }, { passive: false });
  addEventListener('scroll', () => { if (G && scrollY > innerHeight * .1) stop(); }, { passive: true });
  addEventListener('resize', () => { if (G && KDust.resized()) stop(); });

  window.KStack = { _t: { done: () => G && levelDone(), g: () => G }, start, stop, again, ended, on: () => !!G, ok: () => !!DOTS() && innerHeight >= 420 && innerWidth >= 320, state: () => G && { score: G.score, lines: G.lines, state: G.state, k: G.p && G.p.k } };
})();

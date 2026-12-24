// CRIT NIGHT: a small side-scrolling beat 'em up. 320x180, drawn with rects.
// An architecture student fights through the night before review.
window.Arcade = (function () {
  const VW = 320, VH = 180, F0 = 122, F1 = 172;
  const A = { active: false };
  let cv, ctx, raf = 0, last = 0, acc = 0, frame = 0;
  let mode = "title", menuI = 0, sel = 0, paused = false, pauseI = 0;
  const K = {}, P = {};
  const ACC = "#c8ff3d", FG = "#ecebe6", DIM = "#8b8a85", RED = "#ff2a6d", CYAN = "#05d9e8";

  /* ---------------- sound (off until M) ---------------- */
  let ac = null, sound = false;
  function tone(f, d = 0.08, type = "square", v = 0.05, f2) {
    if (!sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(f, n);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + d);
      g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(0.0001, n + d);
      o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d + 0.02);
    } catch (e) { /* audio is optional */ }
  }
  function noise(d = 0.06, v = 0.08) {
    if (!sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const b = ac.createBuffer(1, Math.floor(ac.sampleRate * d), ac.sampleRate), ch = b.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
      const s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = b; g.gain.value = v; s.connect(g).connect(ac.destination); s.start();
    } catch (e) { /* audio is optional */ }
  }
  const SFX = {
    hit() { noise(0.05, 0.09); tone(170, 0.07, "square", 0.05, 70); },
    big() { noise(0.12, 0.12); tone(120, 0.2, "sawtooth", 0.06, 40); },
    jump() { tone(220, 0.12, "square", 0.04, 520); },
    sp() { tone(90, 0.35, "sawtooth", 0.07, 700); },
    hurt() { tone(300, 0.14, "square", 0.06, 110); },
    ko() { tone(420, 0.6, "square", 0.06, 50); },
    blip() { tone(880, 0.05, "square", 0.035); },
    coin() { tone(988, 0.08, "square", 0.05); setTimeout(() => tone(1318, 0.12, "square", 0.05), 70); },
    clear() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.14, "square", 0.05), i * 110)); },
  };

  /* ---------------- data ---------------- */
  const HEROES = [
    { name: "THE ARCHITECT", blurb: ["Balanced.", "Ruler combos.", "Special: spin"], spd: 1.15, pow: 1, reach: 24, shirt: "#26282e", acc: ACC, hair: "#15120f", skin: "#b98258", tool: "ruler", sp: "spin", stats: [3, 3, 4] },
    { name: "THE MAKER", blurb: ["Hits hard.", "Big mallet.", "Special: pound"], spd: 0.88, pow: 1.5, reach: 22, shirt: "#5a3a22", acc: "#ff8a3d", hair: "#2a1a10", skin: "#d6a77a", tool: "mallet", sp: "pound", stats: [2, 5, 3] },
    { name: "THE RENDERER", blurb: ["Fastest.", "Stylus jabs.", "Special: dash"], spd: 1.45, pow: 0.74, reach: 19, shirt: "#183238", acc: CYAN, hair: "#0e0e14", skin: "#8d5a3c", tool: "stylus", sp: "dash", stats: [5, 2, 2] },
  ];
  const FOES = {
    creep:  { name: "SCOPE CREEP",        hp: 30,  spd: 0.55, pow: 7,  w: 12, h: 30, reach: 16, score: 100 },
    pixel:  { name: "DEAD PIXEL",         hp: 14,  spd: 1.0,  pow: 4,  w: 9,  h: 10, reach: 12, score: 80, hop: true },
    change: { name: "LAST-MINUTE CHANGE", hp: 46,  spd: 0.5,  pow: 9,  w: 13, h: 32, reach: 17, score: 150, charge: true },
    dead:   { name: "THE DEADLINE",       hp: 170, spd: 0.62, pow: 12, w: 20, h: 44, reach: 24, score: 2000, boss: true, line: "Pens down in four hours." },
    queue:  { name: "THE RENDER QUEUE",   hp: 210, spd: 0.5,  pow: 13, w: 22, h: 50, reach: 26, score: 3000, boss: true, line: "Estimated time left: forever." },
    jury:   { name: "THE JURY",           hp: 260, spd: 0.58, pow: 14, w: 28, h: 46, reach: 28, score: 5000, boss: true, line: "Walk us through your concept." },
  };
  const STAGES = [
    { name: "STUDIO · 02:00", theme: "studio", len: 980, waves: [
      { at: 120, foes: ["creep", "creep"] }, { at: 360, foes: ["pixel", "creep", "pixel"] },
      { at: 600, foes: ["creep", "change", "pixel"] }, { at: 660, foes: ["dead"], boss: true }] },
    { name: "WORKSHOP · 04:30", theme: "shop", len: 1080, waves: [
      { at: 120, foes: ["pixel", "pixel", "creep"] }, { at: 380, foes: ["change", "creep", "creep"] },
      { at: 640, foes: ["change", "pixel", "pixel", "creep"] }, { at: 760, foes: ["queue"], boss: true }] },
    { name: "CRIT ROOM · 09:00", theme: "crit", len: 1080, waves: [
      { at: 120, foes: ["change", "creep", "pixel"] }, { at: 380, foes: ["change", "change", "pixel", "pixel"] },
      { at: 640, foes: ["creep", "creep", "change", "pixel"] }, { at: 760, foes: ["jury"], boss: true }] },
  ];

  /* ---------------- high scores ---------------- */
  const KEY = "crit-night-scores";
  const DEFAULT = [["BAU", 20000], ["HAU", 15000], ["DES", 10000], ["SAU", 7500], ["MOD", 5000], ["ERN", 2500]];
  function scores() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s) && s.length) return s; } catch (e) { /* storage may be blocked */ } return DEFAULT.slice(); }
  function saveScore(n, s) { const l = scores(); l.push([n, s]); l.sort((a, b) => b[1] - a[1]); try { localStorage.setItem(KEY, JSON.stringify(l.slice(0, 8))); } catch (e) { /* ignore */ } }
  const isHigh = (s) => s > 0 && (scores().length < 8 || s > scores()[Math.min(7, scores().length - 1)][1]);

  /* ---------------- game state ---------------- */
  let G = null, initials = { L: [0, 0, 0], i: 0 }, contT = 0, endT = 0;
  function newGame() { G = { hero: HEROES[sel], score: 0, lives: 2 }; startStage(0); }
  function startStage(i) {
    Object.assign(G, { stageI: i, st: STAGES[i], camX: 0, lock: null, wave: 0, foes: [], fx: [], items: [], pend: [], introT: 130, goT: 0, clearT: 0, stop: 0, shake: 0, lastFoe: null, lastFoeT: 0, line: null, lineT: 0 });
    G.p = newPlayer();
    mode = "play"; paused = false;
  }
  function newPlayer() { return { x: 60, y: 148, z: 0, vx: 0, vz: 0, jx: 0, dir: 1, hp: 100, st: "idle", t: 0, combo: 0, cq: false, inv: 60, hit: new Set(), walk: 0, jatk: false }; }

  /* ---------------- input ---------------- */
  const KEYMAP = { arrowleft: "L", a: "L", arrowright: "R", d: "R", arrowup: "U", w: "U", arrowdown: "D", s: "D", o: "HIT", j: "HIT", x: "HIT", p: "JUMP", k: "JUMP", z: "JUMP", " ": "JUMP", enter: "START", escape: "PAUSE", m: "MUTE", q: "QUIT" };
  function onKey(e, down) {
    if (!A.active || e.metaKey || e.ctrlKey || e.altKey) return;
    const a = KEYMAP[e.key.toLowerCase()];
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    if (down && !K[a]) P[a] = true;
    K[a] = down;
  }
  A.press = (a, down) => { if (down && !K[a]) P[a] = true; K[a] = down; };

  /* ---------------- helpers ---------------- */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function R(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
  function T(s, x, y, c = FG, al = "left", size = 8) {
    ctx.font = `${size}px Silkscreen, monospace`; ctx.textAlign = al; ctx.textBaseline = "top";
    ctx.fillStyle = c; ctx.fillText(s, Math.round(x), Math.round(y));
  }
  function TS(s, x, y, c, al, size) { T(s, x + 1, y + 1, "#000", al, size); T(s, x, y, c, al, size); }
  function shadow(x, y, w) { ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), w, 2.5, 0, 0, 7); ctx.fill(); }
  function spark(x, y, z, big) {
    for (let i = 0; i < (big ? 10 : 6); i++) G.fx.push({ k: "s", x, y, z: z + rnd(-4, 4), vx: rnd(-2, 2), vz: rnd(-1, 2.4), t: 0, life: rnd(10, 18), c: Math.random() < 0.5 ? FG : G.hero.acc });
    G.fx.push({ k: "star", x, y, z, t: 0, life: 8 });
  }

  /* ---------------- combat ---------------- */
  function hitFoe(f, dmg, knock, dir, special) {
    if (f.st === "dead" || f.st === "down") return;
    f.hp -= dmg; f.flash = 6; G.score += 10;
    G.lastFoe = f; G.lastFoeT = 150;
    spark(f.x, f.y, f.z + f.d.h * 0.6, knock);
    G.stop = knock ? 5 : 3; G.shake = knock ? 4 : 2;
    const boss = f.d.boss;
    if (f.hp <= 0 || (knock && (!boss || special))) {
      f.st = "down"; f.t = 0; f.vz = boss ? 2 : 2.7; f.vx = dir * (boss ? 1.4 : 2.4); f.dir = -dir;
      SFX.big();
    } else {
      f.st = "hurt"; f.ht = boss ? 8 : 15; f.vx = dir * (boss ? 0.4 : 0.9);
      SFX.hit();
    }
    if (boss && !f.summoned && f.hp < f.max * 0.5) { f.summoned = true; G.pend.push({ type: "pixel", t: 20 }, { type: "pixel", t: 60 }); }
  }
  function hurtPlayer(dmg, dir, knock) {
    const p = G.p;
    if (p.inv > 0 || p.st === "down" || p.st === "special") return;
    p.hp = Math.max(0, p.hp - dmg); p.inv = 45; G.shake = 4; SFX.hurt();
    spark(p.x, p.y, p.z + 18, false);
    if (p.hp <= 0 || knock) { p.st = "down"; p.t = 0; p.vz = 2.6; p.vx = dir * 1.8; p.z = Math.max(p.z, 0.1); }
    else { p.st = "hurt"; p.t = 0; p.vx = dir * 1.6; }
  }

  function startAtk(c) { const p = G.p; p.st = "attack"; p.t = 0; p.combo = c; p.cq = false; p.hit.clear(); }
  function special() {
    const p = G.p, h = G.hero;
    p.st = "special"; p.t = 0; p.hp = Math.max(1, p.hp - 8); p.inv = 36; p.hit.clear(); p.z = Math.max(0, p.z);
    if (h.sp === "pound") p.vz = 2.8;
    SFX.sp(); G.shake = 3;
  }

  /* ---------------- update ---------------- */
  function updPlay() {
    if (paused) {
      if (P.U || P.D) { pauseI = 1 - pauseI; SFX.blip(); }
      if (P.START || P.PAUSE || (P.HIT && pauseI === 0)) { paused = false; return; }
      if (P.QUIT || (P.HIT && pauseI === 1)) { mode = "title"; paused = false; return; }
      return;
    }
    if (P.START || P.PAUSE) { paused = true; pauseI = 0; return; }
    if (G.introT > 0) G.introT--;
    if (G.lineT > 0) G.lineT--;
    if (G.goT > 0) G.goT--;
    if (G.lastFoeT > 0) G.lastFoeT--;
    if (G.shake > 0) G.shake -= 0.5;
    if (G.stop > 0) { G.stop--; return; }
    if (G.clearT > 0) {
      G.clearT--;
      if (G.clearT === 0) {
        if (G.stageI < STAGES.length - 1) { const s = G.score, l = G.lives, hp = G.p.hp; startStage(G.stageI + 1); G.score = s; G.lives = l; G.p.hp = Math.min(100, hp + 40); }
        else { mode = "win"; endT = 0; }
      }
    }

    const p = G.p, h = G.hero;
    p.t++; if (p.inv > 0) p.inv--;
    const free = p.st === "idle" || p.st === "walk";
    const busy = p.st === "hurt" || p.st === "down" || p.st === "special";
    const spTrig = (P.HIT && P.JUMP) || (P.HIT && p.st === "jump" && p.t < 6) || (P.JUMP && p.st === "attack" && p.t < 6);
    if (spTrig && !busy && p.hp > 10 && G.clearT === 0) special();
    else if (P.JUMP && free) { p.st = "jump"; p.t = 0; p.vz = 3.7; p.jatk = false; p.jx = ((K.R ? 1 : 0) - (K.L ? 1 : 0)) * h.spd * 1.25; SFX.jump(); }
    else if (P.HIT) {
      if (p.st === "jump" && !p.jatk) { p.jatk = true; p.hit.clear(); }
      else if (free) startAtk(0);
      else if (p.st === "attack" && p.t > 5) p.cq = true;
    }

    if (p.st === "idle" || p.st === "walk") {
      const dx = (K.R ? 1 : 0) - (K.L ? 1 : 0), dy = (K.D ? 1 : 0) - (K.U ? 1 : 0);
      p.x += dx * 1.25 * h.spd; p.y += dy * 0.85 * h.spd;
      if (dx) p.dir = dx;
      p.st = dx || dy ? "walk" : "idle";
      if (p.st === "walk") p.walk++;
      if (p.st === "idle") p.combo = 0;
    } else if (p.st === "jump") {
      p.z += p.vz; p.vz -= 0.22; p.x += p.jx;
      if (K.U) p.y -= 0.4; if (K.D) p.y += 0.4;
      if (p.jatk && p.z > 2) attackBox(16, 14, 10 * h.pow, true, false);
      if (p.z <= 0) { p.z = 0; p.st = "idle"; p.jatk = false; }
    } else if (p.st === "attack") {
      const dur = 15;
      if (p.combo === 2) p.x += p.dir * 0.6;
      if (p.t >= 4 && p.t <= 7) attackBox(h.reach, 0, (p.combo === 2 ? 11 : 8) * h.pow, p.combo === 2, false);
      if (p.t >= dur) { if (p.cq && p.combo < 2) startAtk(p.combo + 1); else { p.st = "idle"; p.combo = 0; } }
    } else if (p.st === "special") {
      if (h.sp === "spin") { if (p.t % 6 === 0) p.hit.clear(); attackBox(30, 0, 5 * h.pow, true, true, true); }
      if (h.sp === "pound") {
        p.z += p.vz; p.vz -= 0.3;
        if (p.z <= 0 && p.t > 4) {
          p.z = 0;
          if (!p.pounded) { p.pounded = true; G.shake = 6; G.fx.push({ k: "ring", x: p.x, y: p.y, t: 0, life: 22 }); for (const f of G.foes) if (Math.abs(f.x - p.x) < 56 && Math.abs(f.y - p.y) < 18 && f.z < 10) hitFoe(f, 18 * h.pow, true, Math.sign(f.x - p.x) || 1, true); }
        }
      }
      if (h.sp === "dash") {
        if (p.t < 18) { p.x += p.dir * 4.4; G.fx.push({ k: "ghost", x: p.x, y: p.y, z: p.z, dir: p.dir, t: 0, life: 10 }); attackBox(16, 0, 10 * h.pow, true, true); }
      }
      if (p.t >= 30) { p.st = "idle"; p.pounded = false; p.z = 0; }
    } else if (p.st === "hurt") {
      p.x += p.vx; p.vx *= 0.85;
      if (p.t > 16) p.st = "idle";
    } else if (p.st === "down") {
      p.x += p.vx; p.vx *= 0.92; p.z += p.vz; p.vz -= 0.2; if (p.z < 0) p.z = 0;
      if (p.t > 70) {
        if (p.hp <= 0) {
          G.lives--; SFX.ko();
          if (G.lives < 0) { mode = "continue"; contT = 600; return; }
          p.hp = 100; p.inv = 130; p.st = "idle"; p.t = 0;
          for (const f of G.foes) if (f.st !== "dead") { f.st = "down"; f.t = 0; f.vz = 2; f.vx = Math.sign(f.x - p.x || 1) * 2.4; }
        } else { p.st = "idle"; p.inv = 50; }
      }
    }
    const lo = G.camX + 10, hi = G.camX + VW - 10;
    p.x = clamp(p.x, lo, hi); p.y = clamp(p.y, F0 + 2, F1);

    // camera + waves
    const st = G.st;
    if (G.lock === null) {
      G.camX = clamp(Math.max(G.camX, p.x - 130), 0, st.len - VW);
      const w = st.waves[G.wave];
      if (w && G.camX >= Math.min(w.at, st.len - VW)) {
        G.lock = Math.min(w.at, st.len - VW); G.camX = G.lock;
        w.foes.forEach((type, i) => G.pend.push({ type, t: i * 45 + 10 }));
      }
    }
    for (const q of G.pend) q.t--;
    for (const q of G.pend.filter((q) => q.t <= 0)) spawn(q.type);
    G.pend = G.pend.filter((q) => q.t > 0);
    if (G.lock !== null && G.pend.length === 0 && !G.foes.some((f) => f.st !== "dead") && G.clearT === 0) {
      const w = st.waves[G.wave];
      if (w && w.boss) { G.clearT = 200; G.score += p.hp * 10; SFX.clear(); }
      else { G.lock = null; G.wave++; G.goT = 150; }
    }

    // foes
    for (const f of G.foes) updFoe(f);
    G.foes = G.foes.filter((f) => !(f.st === "dead" && f.t > 44));

    // items
    for (const it of G.items) {
      it.t++;
      if (p.st !== "down" && Math.abs(it.x - p.x) < 11 && Math.abs(it.y - p.y) < 9 && p.z < 8) { it.gone = true; p.hp = Math.min(100, p.hp + 30); G.score += 50; SFX.coin(); G.fx.push({ k: "txt", x: it.x, y: it.y, z: 16, s: "+30", t: 0, life: 40 }); }
    }
    G.items = G.items.filter((i) => !i.gone && i.t < 900);

    // fx
    for (const e of G.fx) { e.t++; if (e.k === "s") { e.x += e.vx; e.z += e.vz; e.vz -= 0.2; } if (e.k === "txt") e.z += 0.4; }
    G.fx = G.fx.filter((e) => e.t < e.life);
  }

  function attackBox(reach, zTol, dmg, knock, special, around) {
    const p = G.p;
    for (const f of G.foes) {
      if (p.hit.has(f) || f.st === "dead" || f.st === "down") continue;
      const dx = (f.x - p.x) * p.dir, ady = Math.abs(f.y - p.y);
      const inX = around ? Math.abs(f.x - p.x) < reach : dx > -3 && dx < reach + f.d.w / 2;
      if (inX && ady < 9 + f.d.w / 4 && Math.abs(f.z - p.z) < 18 + zTol) {
        p.hit.add(f);
        hitFoe(f, dmg, knock, around ? Math.sign(f.x - p.x) || 1 : p.dir, special);
      }
    }
  }

  function spawn(type) {
    const d = FOES[type], side = d.boss ? 1 : Math.random() < 0.6 ? 1 : -1;
    const f = { type, d, x: side > 0 ? G.camX + VW + 24 : G.camX - 24, y: rnd(F0 + 6, F1 - 2), z: 0, vz: 0, vx: 0, hp: d.hp, max: d.hp, st: "walk", t: 0, ht: 0, dir: -side, cd: rnd(40, 100), flash: 0, ph: rnd(0, 6), atks: 0 };
    G.foes.push(f);
    if (d.boss) { G.line = { who: d.name, s: d.line }; G.lineT = 170; G.lastFoe = f; G.lastFoeT = 1e9; }
  }

  function updFoe(f) {
    const p = G.p, d = f.d;
    f.t++; if (f.flash > 0) f.flash--; if (f.cd > 0) f.cd--;
    if (f.st === "dead") return;
    const lo = G.camX + 8, hi = G.camX + VW - 8;
    if (!f.inView && f.x > lo && f.x < hi) f.inView = true;
    if (f.inView) f.x = clamp(f.x, lo, hi);
    if (f.st === "down") {
      f.x += f.vx; f.vx *= 0.9; f.z += f.vz; f.vz -= 0.2;
      if (f.z <= 0) { f.z = 0; if (f.vz < -1.5) { f.vz = -f.vz * 0.35; G.shake = Math.max(G.shake, 1.5); } else f.vz = 0; }
      if (f.t > (d.boss ? 40 : 54)) {
        if (f.hp <= 0) { f.st = "dead"; f.t = 0; G.score += d.score; if (!d.boss && Math.random() < 0.2) G.items.push({ x: f.x, y: f.y, t: 0 }); if (d.boss) { G.lastFoeT = 0; G.shake = 6; } }
        else { f.st = "walk"; f.cd = rnd(30, 70); }
      }
      return;
    }
    if (f.st === "hurt") { f.x += f.vx; f.vx *= 0.8; if (--f.ht <= 0) f.st = "walk"; return; }
    const dx = p.x - f.x, dy = p.y - f.y, adx = Math.abs(dx);
    if (f.st === "walk") {
      f.dir = dx >= 0 ? 1 : -1;
      const want = f.x < p.x ? p.x - (d.reach - 2) : p.x + (d.reach - 2);
      let mx = Math.sign(want - f.x) * Math.min(Math.abs(want - f.x), d.spd);
      let my = Math.sign(dy) * Math.min(Math.abs(dy), d.spd * 0.7);
      for (const o of G.foes) if (o !== f && o.st !== "dead" && Math.abs(o.x - f.x) < 12 && Math.abs(o.y - f.y) < 7) my += (f.y < o.y ? -0.4 : 0.4);
      if (p.st === "down") { mx = -f.dir * 0.3; my = 0; }
      f.x += mx; f.y = clamp(f.y + my, F0 + 2, F1);
      if (d.hop) f.z = Math.abs(Math.sin(f.t * 0.18)) * 7;
      if (d.charge && f.cd <= 0 && adx > 50 && Math.abs(dy) < 6 && Math.random() < 0.02) { f.st = "charge"; f.t = 0; f.vx = f.dir * 3.1; }
      else if (adx < d.reach + 4 && Math.abs(dy) < 6 && f.cd <= 0 && p.st !== "down") {
        f.st = "wind"; f.t = 0; f.z = 0;
        f.slam = d.boss && ++f.atks % 3 === 0;
      }
      return;
    }
    if (f.st === "charge") {
      f.x += f.vx;
      if (Math.abs(p.x - f.x) < 10 && Math.abs(p.y - f.y) < 7 && p.z < 10) { hurtPlayer(d.pow, f.dir, true); f.st = "rec"; f.t = 0; f.cd = 90; }
      if (f.t > 34) { f.st = "rec"; f.t = 0; f.cd = 70; }
      return;
    }
    if (f.st === "wind") {
      const wind = f.slam ? 34 : d.boss ? 22 : 18;
      if (f.t === wind) {
        if (f.slam) {
          G.shake = 6; G.fx.push({ k: "ring", x: f.x, y: f.y, t: 0, life: 22, c: RED });
          if (Math.abs(dx) < 46 && Math.abs(dy) < 16 && p.z < 12) hurtPlayer(d.pow + 4, Math.sign(dx) || 1, true);
        } else if (adx < d.reach + 3 && Math.abs(dy) < 8 && p.z < 14) hurtPlayer(d.pow, f.dir, false);
        f.st = "rec"; f.t = 0; f.cd = d.boss ? rnd(40, 70) : rnd(60, 120);
      }
      return;
    }
    if (f.st === "rec" && f.t > 22) f.st = "walk";
  }

  /* ---------------- other modes ---------------- */
  function update() {
    if (P.MUTE) { sound = !sound; if (A.onSound) A.onSound(sound); SFX.blip(); }
    if (mode === "title") {
      if (P.U) { menuI = (menuI + 2) % 3; SFX.blip(); }
      if (P.D) { menuI = (menuI + 1) % 3; SFX.blip(); }
      if (P.START || P.HIT) { SFX.coin(); mode = ["select", "howto", "scores"][menuI]; }
    } else if (mode === "howto" || mode === "scores") {
      if (P.START || P.HIT || P.PAUSE || P.JUMP) { mode = "title"; SFX.blip(); }
    } else if (mode === "select") {
      if (P.L) { sel = (sel + 2) % 3; SFX.blip(); }
      if (P.R) { sel = (sel + 1) % 3; SFX.blip(); }
      if (P.PAUSE) mode = "title";
      if (P.START || P.HIT) { SFX.coin(); newGame(); }
    } else if (mode === "play") updPlay();
    else if (mode === "continue") {
      contT--;
      if (P.START || P.HIT) { G.score = 0; G.lives = 2; G.p = newPlayer(); G.p.x = G.camX + 60; mode = "play"; SFX.coin(); for (const f of G.foes) if (f.st !== "dead") { f.st = "down"; f.t = 0; f.vz = 2; f.vx = 2; } }
      else if (contT <= 0 || P.PAUSE) toEnd();
    } else if (mode === "win") {
      endT++;
      if (endT > 90 && (P.START || P.HIT)) toEnd();
    } else if (mode === "over") {
      endT++;
      if (endT > 60 && (P.START || P.HIT)) { mode = isHigh(G.score) ? "initials" : "scores"; initials = { L: [0, 0, 0], i: 0 }; }
    } else if (mode === "initials") {
      const L = initials.L;
      if (P.U) { L[initials.i] = (L[initials.i] + 25) % 26; SFX.blip(); }
      if (P.D) { L[initials.i] = (L[initials.i] + 1) % 26; SFX.blip(); }
      if (P.L && initials.i > 0) initials.i--;
      if (P.R || P.HIT || P.START) {
        if (initials.i < 2) { initials.i++; SFX.blip(); }
        else { saveScore(L.map((c) => String.fromCharCode(65 + c)).join(""), G.score); SFX.clear(); mode = "scores"; }
      }
    }
    for (const k in P) P[k] = false;
  }
  function toEnd() { endT = 0; mode = "over"; }

  /* ---------------- drawing: backgrounds ---------------- */
  function bg(cam, theme, t) {
    const wallC = theme === "crit" ? "#2a2b2c" : theme === "shop" ? "#1d1a17" : "#15171a";
    R(0, 0, VW, F0 - 6, wallC);
    if (theme === "studio") {
      // Bauhaus grid windows with a night skyline behind
      for (let i = Math.floor(cam / 130) - 1; i < cam / 130 + 4; i++) {
        const x = i * 130 - cam + 20;
        R(x - 2, 14, 84, 70, "#2c3036");
        R(x, 16, 80, 66, "#0b1422");
        for (let b = 0; b < 7; b++) { const bx = x + ((b * 23 + i * 31) % 80) - (cam * 0.25) % 20, bh = 14 + ((b * 13 + i * 7) % 30); R(bx, 82 - bh, 10, bh, "#101a2b"); if ((b + i + Math.floor(t / 40)) % 3 === 0) R(bx + 3, 82 - bh + 4, 2, 2, "#e8e4ce"); }
        for (let gx = 1; gx < 4; gx++) R(x + gx * 20, 16, 1, 66, "#2c3036");
        for (let gy = 1; gy < 3; gy++) R(x, 16 + gy * 22, 80, 1, "#2c3036");
      }
      // desks with glowing monitors
      for (let i = Math.floor(cam / 160) - 1; i < cam / 160 + 3; i++) {
        const x = i * 160 - cam + 100;
        R(x, F0 - 26, 56, 4, "#3a3d44"); R(x + 4, F0 - 22, 3, 16, "#2a2c31"); R(x + 49, F0 - 22, 3, 16, "#2a2c31");
        R(x + 8, F0 - 44, 22, 15, "#0f1210"); R(x + 10, F0 - 42, 18, 11, (t + i * 20) % 90 < 80 ? "#1d3a12" : "#2a5a18");
        R(x + 12, F0 - 40, 10, 1, ACC); R(x + 12, F0 - 37, 13, 1, "#6f8f3a"); R(x + 18, F0 - 29, 2, 3, "#2a2c31");
        R(x + 36, F0 - 34, 6, 8, "#d8d4c6"); R(x + 42, F0 - 38, 7, 12, "#bdb8a8"); R(x + 34, F0 - 30, 16, 4, "#e8e4d6");
      }
    } else if (theme === "shop") {
      for (let y = 8; y < F0 - 10; y += 6) for (let x = -(cam % 6); x < VW; x += 6) R(x, y, 1, 1, "#2e2924");
      for (let i = Math.floor(cam / 150) - 1; i < cam / 150 + 3; i++) {
        const x = i * 150 - cam + 40;
        ctx.fillStyle = "rgba(255,170,90,.08)"; ctx.beginPath(); ctx.moveTo(x + 10, 10); ctx.lineTo(x - 20, F0); ctx.lineTo(x + 40, F0); ctx.closePath(); ctx.fill();
        R(x + 4, 6, 12, 4, "#3a332c"); R(x + 7, 10, 6, 2, "#ffb05a");
        R(x + 60, F0 - 52, 40, 46, "#2c2a27"); R(x + 62, F0 - 50, 36, 34, "#141312");
        const ly = F0 - 20 - ((t / 3 + i * 9) % 26);
        R(x + 70, ly, 20, 1, "#ff8a3d"); R(x + 76, F0 - 20, 8, F0 - 20 - ly > 0 ? 0 : 0, "#000");
        for (let k = 0; k < 6; k++) R(x + 74 + (k % 3) * 4, F0 - 22 - Math.floor(k / 3) * 4, 3, 3, "#c9bfae");
        R(x + 62, F0 - 14, 36, 6, "#3c3833"); R(x + 92, F0 - 12, 3, 2, (t + i * 10) % 30 < 15 ? ACC : "#2e4a14");
        R(x + 112, 26, 26, 2, "#5b524a"); R(x + 116, 28, 2, 10, "#8a8178"); R(x + 124, 28, 3, 14, "#7a6a5a"); R(x + 132, 28, 2, 8, "#8a8178");
      }
    } else {
      for (let i = Math.floor(cam / 110) - 1; i < cam / 110 + 4; i++) {
        const x = i * 110 - cam + 14;
        ctx.fillStyle = "rgba(255,250,230,.06)"; ctx.beginPath(); ctx.moveTo(x + 30, 0); ctx.lineTo(x - 6, F0 - 6); ctx.lineTo(x + 76, F0 - 6); ctx.closePath(); ctx.fill();
        R(x, 22, 60, 42, "#e8e4d8"); R(x + 2, 24, 56, 38, "#f3f0e6");
        for (let k = 0; k < 5; k++) R(x + 6 + ((k * 11 + i * 5) % 40), 30 + k * 6, 12 + ((k * 7 + i) % 20), 1, "#55524a");
        R(x + 34, 30, 18, 14, "#cfcabb"); R(x + 36, 40, 6, 4, "#55524a");
        R(x + 28, 20, 4, 3, RED);
        R(x + 66, 30, 30, 22, "#e8e4d8"); R(x + 68, 32, 26, 18, "#d9d4c4"); R(x + 70, 44, 22, 1, "#55524a"); R(x + 74, 36, 8, 8, "#55524a");
      }
    }
    // floor
    const floorC = theme === "crit" ? "#1d1e1f" : theme === "shop" ? "#24211e" : "#1a1b1d";
    R(0, F0 - 6, VW, VH - F0 + 6, floorC);
    R(0, F0 - 6, VW, 1, theme === "crit" ? "#3c3d3e" : "#2f3135");
    for (let y = F0; y < VH; y += 9) R(0, y, VW, 1, "rgba(255,255,255,.035)");
    ctx.strokeStyle = "rgba(255,255,255,.04)"; ctx.lineWidth = 1;
    for (let x = -(cam % 40) - 40; x < VW + 60; x += 40) { ctx.beginPath(); ctx.moveTo(x + 0.5, F0 - 6); ctx.lineTo(x - 30.5, VH); ctx.stroke(); }
  }

  /* ---------------- drawing: characters ---------------- */
  function hero(p, h, sx, sy, scale) {
    const x = sx, y = sy, d = p.dir;
    const X = (ox, w) => (d > 0 ? x + ox : x - ox - w);
    const st = p.st, t = p.t;
    if (p.inv > 0 && st !== "hurt" && st !== "down" && st !== "special" && Math.floor(p.inv / 3) % 2) return;
    if (st === "down") {
      R(X(-12, 10), y - 6, 10, 5, "#2b2d36"); R(X(-2, 12), y - 8, 12, 7, h.shirt); R(X(10, 7), y - 9, 7, 7, h.skin); R(X(10, 7), y - 10, 7, 3, h.hair);
      return;
    }
    const hurt = st === "hurt", jump = st === "jump" || (st === "special" && h.sp === "pound" && p.z > 0);
    const s = st === "walk" ? Math.sin(p.walk * 0.32) : 0;
    let lean = 0, armUp = false, armOut = false;
    if (st === "attack") { armOut = t >= 3 && t <= 10; lean = armOut ? 2 : 0; armUp = p.combo === 1; if (p.combo === 2) lean = 3; }
    if (hurt) lean = -2;
    if (p.jatk) armOut = true;
    let flip = d;
    if (st === "special" && h.sp === "spin") flip = Math.floor(t / 3) % 2 ? 1 : -1;
    const XX = (ox, w) => (flip > 0 ? x + ox : x - ox - w);
    // legs
    if (jump) { R(XX(-4, 3), y - 9, 3, 6, "#2b2d36"); R(XX(1, 3), y - 10, 3, 6, "#2b2d36"); R(XX(-5, 4), y - 4, 4, 2, "#111"); R(XX(1, 4), y - 5, 4, 2, "#111"); }
    else { R(XX(-4 + s * 2, 3), y - 9, 3, 9, "#2b2d36"); R(XX(1 - s * 2, 3), y - 9, 3, 9, "#2b2d36"); R(XX(-5 + s * 2, 4), y - 2, 4, 2, "#111"); R(XX(1 - s * 2, 4), y - 2, 4, 2, "#111"); }
    // back arm
    R(XX(-6 + lean, 3), y - 19, 3, 8, h.shirt);
    // torso
    R(XX(-5 + lean, 10), y - 21, 10, 12, h.shirt);
    R(XX(-5 + lean, 10), y - 21, 10, 2, h.acc);
    // head
    R(XX(-4 + lean, 8), y - 30, 8, 9, h.skin);
    R(XX(-4 + lean, 8), y - 31, 8, 3, h.hair); R(XX(-4 + lean, 2), y - 30, 2, 5, h.hair);
    R(XX(2 + lean, 1), y - 26, 1, 1, "#111");
    if (h.tool === "ruler") { R(XX(0 + lean, 5), y - 27, 5, 1, "#111"); }
    // front arm + tool
    if (armOut) {
      const ay = armUp ? y - 23 : y - 18;
      R(XX(4 + lean, 8), ay, 8, 3, h.shirt); R(XX(11 + lean, 2), ay, 2, 3, h.skin);
      if (h.tool === "ruler") { R(XX(12 + lean, 13), ay + 1, 13, 2, "#e8e4d6"); for (let k = 0; k < 6; k++) R(XX(13 + lean + k * 2, 1), ay + 1, 1, 1, "#55524a"); }
      if (h.tool === "mallet") { R(XX(12 + lean, 7), ay + 1, 7, 2, "#8a6a4a"); R(XX(18 + lean, 5), ay - 3, 5, 9, "#b08a62"); }
      if (h.tool === "stylus") { R(XX(12 + lean, 8), ay + 1, 8, 1, CYAN); R(XX(20 + lean, 2), ay, 2, 3, "#fff"); }
    } else R(XX(2 + lean, 3), y - 19, 3, 9, h.skin);
    if (st === "special" && h.sp === "spin") {
      ctx.strokeStyle = h.acc; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(x, y - 14, 26, 8, 0, (t * 0.5) % 6.28, (t * 0.5) % 6.28 + 4); ctx.stroke(); ctx.globalAlpha = 1;
    }
  }

  function foe(f, x, y) {
    const d = f.d, dir = f.dir, X = (ox, w) => (dir > 0 ? x + ox : x - ox - w);
    const wind = f.st === "wind", flash = f.flash > 0 && f.flash % 2;
    if (f.st === "dead" && Math.floor(f.t / 3) % 2) return;
    const down = f.st === "down" || f.st === "dead";
    const W = (c) => (flash ? "#fff" : c);
    const reachOut = f.st === "rec" && f.t < 8;
    if (f.type === "pixel") {
      const s = down ? 6 : 9;
      R(x - s / 2, y - s, s, s, W(RED)); R(X(1, 2), y - s + 2, 2, 2, "#000"); R(X(-2, 2), y - s + 2, 2, 2, "#000");
      if (wind) R(x - 6, y - s - 3, 12, 1, "#fff");
      if (reachOut) R(X(4, 6), y - 6, 6, 3, W(RED));
      return;
    }
    if (f.type === "creep" || f.type === "change") {
      const ch = f.type === "change";
      const body = ch ? "#cfcabb" : "#5d6650", dark = ch ? "#3a3d46" : "#3e4535", head = ch ? "#c9a07a" : "#7f8b6c";
      if (down) { R(X(-12, 24), y - 6, 24, 6, W(body)); R(X(10, 7), y - 8, 7, 7, W(head)); return; }
      const s = f.st === "walk" ? Math.sin(f.t * 0.25) : 0;
      R(X(-4 + s * 2, 3), y - 9, 3, 9, W(dark)); R(X(1 - s * 2, 3), y - 9, 3, 9, W(dark));
      R(X(-6, 12), y - 22, 12, 13, W(body));
      if (ch) { R(X(0, 2), y - 21, 2, 8, RED); }
      R(X(-4, 9), y - 31, 9, 9, W(head));
      if (ch) R(X(-4, 9), y - 32, 9, 3, W("#e8e4d6"));
      R(X(2, 2), y - 28, 2, 1, wind ? "#fff" : ch ? "#111" : RED);
      if (reachOut || wind) {
        const ex = wind ? 2 : 10;
        R(X(5, ex + 6), y - 19, ex + 6, 3, W(ch ? body : "#6f7a5e"));
        if (ch) R(X(ex + 10, 4), y - 22, 4, 7, W("#111"));
      } else R(X(-8, 3), y - 20, 3, ch ? 10 : 15, W(ch ? body : "#6f7a5e"));
      if (f.st === "charge") { ctx.fillStyle = "rgba(255,42,109,.5)"; for (let k = 1; k < 4; k++) ctx.fillRect(Math.round(x - dir * k * 6) - 6, y - 22, 12, 13); }
      return;
    }
    // bosses
    if (down) { R(x - 18, y - 8, 36, 8, W("#2a2b2e")); R(x + (dir > 0 ? -26 : 14), y - 12, 12, 12, W("#ecebe6")); return; }
    const s = f.st === "walk" ? Math.sin(f.t * 0.2) : 0;
    if (f.type === "dead") {
      R(X(-6 + s * 2, 5), y - 14, 5, 14, W("#1c1d22")); R(X(2 - s * 2, 5), y - 14, 5, 14, W("#1c1d22"));
      R(X(-10, 20), y - 32, 20, 18, W("#2a2b33")); R(X(-2, 3), y - 31, 3, 10, RED);
      ctx.fillStyle = W("#ecebe6"); ctx.beginPath(); ctx.arc(x, y - 42, 11, 0, 7); ctx.fill();
      ctx.strokeStyle = "#111"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y - 42, 11, 0, 7); ctx.stroke();
      const a = frame * 0.08, b = frame * 0.01;
      ctx.beginPath(); ctx.moveTo(x, y - 42); ctx.lineTo(x + Math.cos(a) * 8, y - 42 + Math.sin(a) * 8); ctx.moveTo(x, y - 42); ctx.lineTo(x + Math.cos(b) * 5, y - 42 + Math.sin(b) * 5); ctx.stroke();
      R(X(8, wind || reachOut ? 14 : 4), y - 30, wind || reachOut ? 14 : 4, 4, W("#2a2b33"));
    } else if (f.type === "queue") {
      R(X(-6 + s * 2, 4), y - 12, 4, 12, W("#1c1d22")); R(X(3 - s * 2, 4), y - 12, 4, 12, W("#1c1d22"));
      for (let k = 0; k < 3; k++) {
        const yy = y - 24 - k * 13;
        R(x - 12, yy, 24, 12, W("#26282c")); R(x - 10, yy + 2, 20, 8, "#08120a");
        const pr = ((frame * (k + 1) * 0.3) % 100) / 100;
        R(x - 9, yy + 7, Math.floor(18 * (k === 0 ? Math.min(0.99, f.hp / f.max) : pr)), 2, ACC);
        T(k === 2 ? "99%" : "", x - 8, yy + 2, ACC);
      }
      if (wind || reachOut) R(X(12, 14), y - 22, 14, 4, W("#3a3d42"));
    } else {
      R(x - 16, y - 18, 32, 18, W("#3a2c22")); R(x - 18, y - 22, 36, 5, W("#5a4432"));
      for (let k = 0; k < 3; k++) {
        const hx = x - 12 + k * 10, bob = Math.sin(frame * 0.1 + k) * 1;
        R(hx - 4, y - 36 + bob, 9, 12, W(["#2c2e36", "#3a2c3a", "#2c3a36"][k]));
        R(hx - 3, y - 45 + bob, 7, 8, W(["#c9a07a", "#8d5a3c", "#e0b48a"][k]));
        R(hx - 3, y - 46 + bob, 7, 2, W(["#ecebe6", "#111", "#5a4432"][k]));
        R(hx - 2, y - 42 + bob, 5, 1, "#111");
      }
      if (wind || reachOut) { R(X(16, 12), y - 30, 12, 2, W(RED)); R(X(27, 3), y - 31, 3, 4, W("#ecebe6")); }
    }
    if (wind && f.slam) { ctx.strokeStyle = RED; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(f.t); ctx.beginPath(); ctx.ellipse(x, y, 46, 10, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  }

  function coffee(it, x, y) {
    const b = Math.sin(it.t * 0.1) * 1.5;
    if (it.t > 760 && Math.floor(it.t / 4) % 2) return;
    shadow(x, y, 5);
    R(x - 3, y - 9 + b, 6, 7, "#e8e4d6"); R(x - 3, y - 9 + b, 6, 2, "#5a3a22"); R(x + 3, y - 7 + b, 2, 3, "#e8e4d6");
    if (it.t % 30 < 15) R(x - 1, y - 13 + b, 1, 3, "rgba(255,255,255,.5)");
  }

  /* ---------------- drawing: screens ---------------- */
  function hud() {
    const p = G.p, h = G.hero;
    TS(h.name, 6, 5, h.acc);
    R(6, 15, 92, 6, "#000"); R(7, 16, 90, 4, "#2a2b2e");
    R(7, 16, Math.round(90 * p.hp / 100), 4, p.hp < 30 ? (frame % 20 < 10 ? RED : "#ff8a8a") : h.acc);
    for (let k = 1; k < 10; k++) R(7 + k * 9, 16, 1, 4, "rgba(0,0,0,.35)");
    TS("x" + Math.max(0, G.lives), 102, 14, FG);
    TS(String(G.score).padStart(7, "0"), VW - 6, 5, FG, "right");
    TS(G.st.name, VW - 6, 15, DIM, "right");
    const f = G.lastFoe;
    if (f && G.lastFoeT > 0 && !f.d.boss && f.st !== "dead") {
      TS(f.d.name, 6, 25, DIM);
      R(6, 34, 62, 4, "#000"); R(7, 35, Math.max(0, Math.round(60 * f.hp / f.max)), 2, RED);
    }
    const boss = G.foes.find((q) => q.d.boss && q.st !== "dead");
    if (boss) {
      TS(boss.d.name, VW / 2, VH - 20, RED, "center");
      R(VW / 2 - 81, VH - 10, 162, 6, "#000"); R(VW / 2 - 80, VH - 9, 160, 4, "#3a1a22");
      R(VW / 2 - 80, VH - 9, Math.max(0, Math.round(160 * boss.hp / boss.max)), 4, RED);
    }
  }

  function drawPlay() {
    const sh = G.shake > 0 ? G.shake : 0;
    ctx.save();
    ctx.translate(Math.round(rnd(-sh, sh)), Math.round(rnd(-sh, sh)));
    bg(G.camX, G.st.theme, frame);
    // world sprites sorted by depth
    const list = [];
    for (const it of G.items) list.push({ y: it.y, f: () => coffee(it, it.x - G.camX, it.y) });
    for (const f of G.foes) list.push({ y: f.y, f: () => { shadow(f.x - G.camX, f.y, f.d.boss ? 16 : f.type === "pixel" ? 5 : 8); foe(f, f.x - G.camX, f.y - f.z); } });
    list.push({ y: G.p.y, f: () => { shadow(G.p.x - G.camX, G.p.y, 8); hero(G.p, G.hero, G.p.x - G.camX, G.p.y - G.p.z); } });
    for (const e of G.fx) if (e.k === "ghost") list.push({ y: e.y - 0.1, f: () => { ctx.globalAlpha = 0.35 * (1 - e.t / e.life); hero({ ...G.p, st: "idle", dir: e.dir, inv: 0 }, G.hero, e.x - G.camX, e.y - e.z); ctx.globalAlpha = 1; } });
    list.sort((a, b) => a.y - b.y).forEach((o) => o.f());
    for (const e of G.fx) {
      const x = e.x - G.camX, y = e.y - (e.z || 0);
      if (e.k === "s") R(x, y, 2, 2, e.c);
      if (e.k === "star") { ctx.fillStyle = "#fff"; const r = 6 - e.t * 0.5; R(x - r, y, r * 2, 1, "#fff"); R(x, y - r, 1, r * 2, "#fff"); R(x - 2, y - 2, 5, 5, e.t < 3 ? "#fff" : "rgba(255,255,255,.4)"); }
      if (e.k === "ring") { ctx.strokeStyle = e.c || G.hero.acc; ctx.globalAlpha = 1 - e.t / e.life; ctx.beginPath(); ctx.ellipse(x, e.y, 8 + e.t * 2.6, 3 + e.t * 0.6, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      if (e.k === "txt") TS(e.s, x, y - 20, ACC, "center");
    }
    ctx.restore();
    hud();
    if (G.goT > 0 && Math.floor(G.goT / 12) % 2) { TS("GO", VW - 30, 60, ACC, "right", 16); TS("→", VW - 10, 60, ACC, "right", 16); }
    if (G.introT > 0) {
      const a = Math.min(1, G.introT / 30);
      ctx.globalAlpha = a; R(0, 62, VW, 44, "rgba(0,0,0,.7)");
      TS("STAGE " + (G.stageI + 1), VW / 2, 68, ACC, "center", 16);
      TS(G.st.name, VW / 2, 90, FG, "center"); ctx.globalAlpha = 1;
    }
    if (G.lineT > 0 && G.line) {
      R(30, 40, VW - 60, 30, "rgba(0,0,0,.85)"); R(30, 40, VW - 60, 1, RED); R(30, 69, VW - 60, 1, RED);
      TS(G.line.who, 38, 45, RED); T("“" + G.line.s + "”", 38, 57, FG);
    }
    if (G.clearT > 0) {
      R(0, 58, VW, 52, "rgba(0,0,0,.75)");
      TS("STAGE CLEAR", VW / 2, 64, ACC, "center", 16);
      TS("HEALTH BONUS  " + G.p.hp * 10, VW / 2, 88, FG, "center");
    }
    if (paused) {
      R(0, 0, VW, VH, "rgba(0,0,0,.6)");
      TS("PAUSED", VW / 2, 62, FG, "center", 16);
      ["RESUME", "QUIT TO TITLE"].forEach((s, i) => TS((pauseI === i ? "▶ " : "  ") + s, VW / 2 - 40, 90 + i * 12, pauseI === i ? ACC : DIM));
    }
  }

  function backdrop(t) {
    R(0, 0, VW, VH, "#060607");
    // a night skyline and a perspective grid running toward you
    for (let i = 0; i < 18; i++) { const x = ((i * 37) % VW) - ((t * 0.2) % 37), h = 20 + ((i * 53) % 50); R(x, 96 - h, 22, h, "#0e1012"); if ((i + Math.floor(t / 30)) % 4 === 0) R(x + 6, 96 - h + 6, 2, 2, ACC); }
    R(0, 96, VW, VH - 96, "#08090a");
    ctx.strokeStyle = "rgba(200,255,61,.25)"; ctx.lineWidth = 1;
    for (let k = 0; k < 9; k++) { const z = ((k + (t * 0.02) % 1) / 9); const y = 96 + z * z * 84; ctx.beginPath(); ctx.moveTo(0, Math.round(y) + 0.5); ctx.lineTo(VW, Math.round(y) + 0.5); ctx.stroke(); }
    for (let k = -10; k <= 10; k++) { ctx.beginPath(); ctx.moveTo(VW / 2 + k * 8, 96); ctx.lineTo(VW / 2 + k * 60, VH); ctx.stroke(); }
  }

  function drawTitle() {
    backdrop(frame);
    const fl = frame % 160 < 3 ? 2 : 0;
    TS("CRIT", VW / 2 - 2 + fl, 18, RED, "center", 32); TS("CRIT", VW / 2, 16, FG, "center", 32);
    TS("NIGHT", VW / 2 - 2, 50, RED, "center", 32); TS("NIGHT", VW / 2, 48, ACC, "center", 32);
    TS("AN ARCHITECTURE BEAT 'EM UP", VW / 2, 84, DIM, "center");
    ["START GAME", "HOW TO PLAY", "HIGH SCORES"].forEach((s, i) => TS((menuI === i ? "▶ " : "  ") + s, VW / 2 - 44, 104 + i * 12, menuI === i ? ACC : FG));
    if (frame % 60 < 36) TS("PRESS ENTER", VW / 2, 148, FG, "center");
    T("© 2026 ESLAM EL-SHAMY", VW / 2, 166, "#4a4a48", "center");
    T(sound ? "SOUND ON · M" : "SOUND OFF · M", VW - 6, 6, DIM, "right");
  }
  function drawHowto() {
    backdrop(frame);
    R(24, 14, VW - 48, VH - 28, "rgba(0,0,0,.82)"); R(24, 14, VW - 48, 1, ACC);
    TS("HOW TO PLAY", VW / 2, 22, ACC, "center", 16);
    const rows = [["MOVE", "WASD / ARROWS"], ["HIT", "O  (OR J)"], ["JUMP", "P  (OR K)"], ["SPECIAL", "O + P  · COSTS HEALTH"], ["COMBO", "TAP HIT 3 TIMES"], ["START / PAUSE", "ENTER  ·  ESC"], ["SOUND", "M"]];
    rows.forEach(([a, b], i) => { T(a, 40, 46 + i * 13, DIM); T(b, VW - 40, 46 + i * 13, FG, "right"); });
    T("SURVIVE THE NIGHT. FACE THE JURY.", VW / 2, 142, ACC, "center");
    if (frame % 60 < 36) T("PRESS ENTER", VW / 2, 156, FG, "center");
  }
  function drawScores() {
    backdrop(frame);
    R(40, 12, VW - 80, VH - 24, "rgba(0,0,0,.82)"); R(40, 12, VW - 80, 1, ACC);
    TS("HIGH SCORES", VW / 2, 20, ACC, "center", 16);
    scores().slice(0, 8).forEach(([n, s], i) => {
      const y = 44 + i * 13;
      T(String(i + 1).padStart(2, "0"), 56, y, DIM); T(n, 80, y, i === 0 ? ACC : FG);
      T(String(s).padStart(7, "0"), VW - 56, y, FG, "right");
      for (let k = 108; k < VW - 104; k += 4) R(k, y + 5, 1, 1, "#3a3a38");
    });
    if (frame % 60 < 36) T("PRESS ENTER", VW / 2, 156, FG, "center");
  }
  function drawSelect() {
    backdrop(frame);
    TS("SELECT PLAYER", VW / 2, 8, ACC, "center", 16);
    HEROES.forEach((h, i) => {
      const x = 12 + i * 102, y = 28, on = i === sel;
      R(x, y, 94, 130, on ? "rgba(20,24,12,.95)" : "rgba(0,0,0,.8)");
      ctx.strokeStyle = on ? h.acc : "#3a3a38"; ctx.strokeRect(x + 0.5, y + 0.5, 93, 129);
      ctx.save(); ctx.translate(x + 47, y + 66); ctx.scale(2, 2);
      const fake = { st: on && frame % 60 > 40 ? "attack" : "idle", t: on ? (frame % 60) - 40 : 0, dir: 1, combo: 0, walk: 0, inv: 0, z: 0 };
      shadow(0, 0, 8); hero(fake, h, 0, 0);
      ctx.restore();
      TS(h.name, x + 47, y + 72, on ? h.acc : FG, "center");
      h.blurb.forEach((b, k) => T(b.toUpperCase(), x + 47, y + 84 + k * 9, DIM, "center"));
      const st = h.stats;
      ["SPD", "POW", "RNG"].forEach((lab, k) => { T(lab, x + 8 + k * 29, y + 112, DIM); for (let q = 0; q < 5; q++) R(x + 8 + k * 29 + q * 4, y + 122, 3, 3, q < st[k] ? h.acc : "#2a2b2e"); });
    });
    if (frame % 60 < 36) T("← → CHOOSE  ·  ENTER TO START", VW / 2, 166, FG, "center");
  }
  function drawContinue() {
    drawPlay();
    R(0, 0, VW, VH, "rgba(0,0,0,.7)");
    TS("CONTINUE?", VW / 2, 50, FG, "center", 16);
    TS(String(Math.ceil(contT / 60)), VW / 2, 74, RED, "center", 32);
    T("ENTER TO CONTINUE · SCORE RESETS", VW / 2, 118, DIM, "center");
  }
  function drawOver() {
    backdrop(frame);
    TS("GAME OVER", VW / 2, 56, RED, "center", 32);
    TS("SCORE " + String(G.score).padStart(7, "0"), VW / 2, 98, FG, "center");
    if (endT > 60 && frame % 60 < 36) T("PRESS ENTER", VW / 2, 130, FG, "center");
  }
  function drawWin() {
    backdrop(frame);
    TS("PROJECT", VW / 2, 34, FG, "center", 32); TS("APPROVED", VW / 2, 66, ACC, "center", 32);
    T("THE JURY HAS NO FURTHER QUESTIONS.", VW / 2, 104, DIM, "center");
    TS("SCORE " + String(G.score).padStart(7, "0"), VW / 2, 120, FG, "center");
    if (endT > 90 && frame % 60 < 36) T("PRESS ENTER", VW / 2, 146, FG, "center");
  }
  function drawInitials() {
    backdrop(frame);
    R(50, 30, VW - 100, 110, "rgba(0,0,0,.85)"); R(50, 30, VW - 100, 1, ACC);
    TS("NEW HIGH SCORE", VW / 2, 40, ACC, "center", 16);
    T(String(G.score).padStart(7, "0"), VW / 2, 62, FG, "center");
    T("ENTER YOUR INITIALS", VW / 2, 76, DIM, "center");
    initials.L.forEach((c, i) => {
      const x = VW / 2 - 30 + i * 22, on = i === initials.i;
      R(x - 1, 92, 18, 22, on ? "#1d2410" : "#111"); ctx.strokeStyle = on ? ACC : "#3a3a38"; ctx.strokeRect(x - 0.5, 92.5, 17, 21);
      TS(String.fromCharCode(65 + c), x + 8, 96, on ? ACC : FG, "center", 16);
      if (on && frame % 30 < 20) { T("▲", x + 8, 84, ACC, "center"); T("▼", x + 8, 116, ACC, "center"); }
    });
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    if (mode === "title") drawTitle();
    else if (mode === "howto") drawHowto();
    else if (mode === "scores") drawScores();
    else if (mode === "select") drawSelect();
    else if (mode === "play") drawPlay();
    else if (mode === "continue") drawContinue();
    else if (mode === "over") drawOver();
    else if (mode === "win") drawWin();
    else if (mode === "initials") drawInitials();
  }

  function loop(now) {
    raf = 0;
    if (!A.active) return;
    raf = requestAnimationFrame(loop);
    acc += Math.min(100, now - last); last = now;
    let n = 0;
    while (acc >= 1000 / 60 && n < 4) { frame++; update(); acc -= 1000 / 60; n++; }
    draw();
  }

  /* ---------------- api ---------------- */
  A.init = function (canvas) {
    cv = canvas; ctx = cv.getContext("2d");
    cv.width = VW; cv.height = VH;
    addEventListener("keydown", (e) => onKey(e, true), true);
    addEventListener("keyup", (e) => onKey(e, false), true);
    if (document.fonts && document.fonts.load) document.fonts.load("8px Silkscreen");
    draw();
  };
  A.enter = function () {
    if (A.active) return;
    A.active = true; last = performance.now(); acc = 0;
    for (const k in K) K[k] = false;
    if (!raf) raf = requestAnimationFrame(loop);
  };
  A.leave = function () { A.active = false; if (mode === "play") paused = true; for (const k in K) K[k] = false; };
  A.toggleSound = function () { sound = !sound; if (A.onSound) A.onSound(sound); SFX.blip(); return sound; };
  A.state = () => ({ mode, paused, sel, G });
  A.tick = (n = 1) => { for (let i = 0; i < n; i++) { frame++; update(); } draw(); };
  return A;
})();

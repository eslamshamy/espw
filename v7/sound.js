/* Sound, in one place, for the home, archive and case pages. Everything is made in the browser from sine tones and filtered noise: no audio
   files. It is off until the visitor switches it on, with the toggle in the settings, and the choice is kept (k-sound).
   The voice is a small wooden mallet in A flat, played softly in a small room: a note when the pointer moves onto
   a project card (buttons and particles stay silent until pressed), a knock on a press, two notes up or down when moving between pages, and a breath of air that follows the scroll.
   Under all of it, very quietly, there is music: four soft chords that take turns, and now and then a single note of the mallet.
   KS.play(name, x) - tap, note, click, open, close, nav, focus, swap, on, off   KS.tone(...) - the games' plain beeps */
(() => {
'use strict';
const D = document, AR = D.documentElement.lang === 'ar';
const want = () => { try { return localStorage.getItem('k-sound') === 'on'; } catch (e) { return false; } };
const SCALE = [415.3, 523.25, 466.16, 622.25, 349.23, 698.46, 311.13, 554.37];
let on = want(), ac = null, out, room, hiss, air = null;

const build = () => { if (ac) return ac; const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C({ latencyHint: 'interactive' });
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -16; lim.ratio.value = 4;
  const soft = ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 3400; soft.Q.value = .2;
  out = ac.createGain(); out.gain.value = on ? 1 : 0; soft.connect(lim).connect(out).connect(ac.destination);
  /* the room: a short tail of darkening noise */
  const n = ac.sampleRate * 1.5 | 0, b = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const k = i / n; l += ((Math.random() * 2 - 1) * Math.pow(1 - k, 3) - l) * (.4 - .3 * k); d[i] = l; } }
  const rv = ac.createConvolver(), wet = ac.createGain(); rv.buffer = b; wet.gain.value = .5; room = ac.createGain(); room.connect(soft); room.connect(rv).connect(wet).connect(soft);
  hiss = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); { const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  return ac; };

/* a mallet: the note, and a much shorter overtone two octaves up for the wood */
const mallet = (f, t, g, d = .7) => { for (const [m, v, l] of [[1, 1, 1], [3.98, .16, .16]]) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f * m;
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g * v, t + .004); a.gain.exponentialRampToValueAtTime(.0001, t + d * l); o.connect(a).connect(room); o.start(t); o.stop(t + d * l + .03); } };
/* a breath: noise through a moving band */
const breath = (f0, f1, t, g, d) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = hiss; b.type = 'bandpass'; b.Q.value = .9;
  b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + d * .35); a.gain.linearRampToValueAtTime(0, t + d);
  s.connect(b).connect(a).connect(room); s.start(t, Math.random() * 1.5); s.stop(t + d + .03); };
const tick = (t, g, f = 4600) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = hiss; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.6;
  a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + .008); s.connect(b).connect(a).connect(out); s.start(t, Math.random()); s.stop(t + .02); };

const VOICES = {
  tap: (t) => tick(t, .16),
  note: (t, i) => { mallet(SCALE[Math.abs(i | 0) % SCALE.length], t, .03, .8); },
  click: (t) => { tick(t, .16, 3000); mallet(207.65, t, .045, .16); },
  open: (t) => { breath(700, 1900, t, .012, .5); mallet(311.13, t + .02, .024); mallet(466.16, t + .09, .02); mallet(622.25, t + .16, .016, 1); },
  close: (t) => { breath(1900, 700, t, .01, .4); mallet(466.16, t + .02, .02, .5); mallet(311.13, t + .09, .022, .6); },
  nav: (t, d) => { breath(d < 0 ? 1700 : 800, d < 0 ? 800 : 1700, t, .014, .6); const a = [415.3, 622.25]; if (d < 0) a.reverse(); mallet(a[0], t + .03, .024, .6); mallet(a[1], t + .13, .02, .9); },
  focus: (t, d) => { breath(d < 0 ? 1500 : 500, d < 0 ? 500 : 1500, t, .012, .8); mallet(d < 0 ? 261.63 : 349.23, t + .12, .016, 1.1); if (d > 0) mallet(523.25, t + .22, .012, 1.3); },
  swap: (t) => { breath(1100, 1700, t, .008, .3); mallet(523.25, t, .016, .5); },
  on: (t) => { mallet(415.3, t, .03, .8); mallet(622.25, t + .1, .028, 1.1); },
  off: (t) => { mallet(622.25, t, .024, .5); mallet(415.3, t + .1, .026, .6); }
};
/* ---------- the music: chords that swell and fade into each other over a quarter of a minute, almost below hearing. Which chord it is follows the clock, so it goes
   on where it was on the next page ---------- */
const CHORDS = [[103.83, 207.65, 311.13, 523.25], [87.31, 174.61, 311.13, 415.3], [69.3, 207.65, 277.18, 349.23], [77.78, 155.56, 349.23, 466.16]], BAR = 15;
const LOUD = [.0062, .0052, .0036, .0022]; let mus = null, musT = 0, musN = 0;
const chord = (c, t, first) => c.forEach((f, i) => { const g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null, up = first ? 3.5 : 6; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(LOUD[i], t + up); g.gain.setValueAtTime(LOUD[i], t + BAR - 2); g.gain.linearRampToValueAtTime(0, t + BAR + 6);
  if (p) { p.pan.value = [0, -.35, .4, -.15][i]; g.connect(p).connect(mus.in); } else g.connect(mus.in); for (const [d, w] of [[-2.2, 1], [2.6, .45]]) { const o = ac.createOscillator(), a = ac.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = d * (1 + i * .5); a.gain.value = w; o.connect(a).connect(g); o.start(t); o.stop(t + BAR + 6.1); } });
const music = () => { if (!on || !build() || ac.state !== 'running' || mus) return; const vol = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = .1; vol.gain.value = hushed ? 0 : 1; lp.connect(vol); vol.connect(room); mus = { in: lp, vol };
  const bar = (first) => { chord(CHORDS[Math.floor(Date.now() / 1000 / BAR) % CHORDS.length], ac.currentTime + .05, first); musT = setTimeout(() => ac.state === 'running' ? bar(false) : (musT = setTimeout(() => bar(false), 1000)), BAR * 1000); }; bar(true);
  const note = () => { musN = setTimeout(() => { if (ac.state === 'running' && !hushed) mallet(SCALE[Math.random() * SCALE.length | 0] * (Math.random() < .3 ? 2 : 1), ac.currentTime + .02, .0035, 2.4); note(); }, 5000 + Math.random() * 8000); }; note(); };
const still = () => { clearTimeout(musT); clearTimeout(musN); const m = mus; mus = null; if (!m) return; m.vol.gain.setTargetAtTime(0, ac.currentTime, .3); setTimeout(() => m.vol.disconnect(), 2500); };
/* a browser lets a page be heard only after a press in it (or in the page before) */
const begin = () => { if (!on || !build()) return; if (ac.state === 'running') music(); else ac.resume().then(music).catch(() => {}); };
for (const n of ['pointerup', 'keydown']) D.addEventListener(n, () => { if (on && !mus) begin(); }, { passive: true });
const last = {}, GAP = { tap: 45, note: 45, click: 40, open: 250, close: 250, nav: 400, focus: 500, swap: 120 };
let hushed = false;   /* the destroy game (smash.js) hushes the page: only the game itself is heard */
const play = (n, x, force) => { if (hushed || (!on && !force) || !VOICES[n] || !build()) return; const now = performance.now(); if (now - (last[n] || -1e4) < (GAP[n] || 0)) return;
  const go = () => { last[n] = performance.now(); VOICES[n](ac.currentTime + .005, x); };
  if (ac.state === 'running') go(); else if (n !== 'tap' && n !== 'note') { last[n] = now; ac.resume().then(go).catch(() => {}); } };   /* a browser keeps a new page silent until its first press */
const tone = (f = 1800, d = .03, g = .03, type = 'sine') => { if (!on || !build()) return; if (ac.state !== 'running') ac.resume().catch(() => {});
  const t = ac.currentTime, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .7, t + d);
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v).connect(out); o.start(t); o.stop(t + d + .02); };

const set = (v) => { if (v === on) return; on = v; paint(); if (v) { if (!build()) return; ac.resume().catch(() => {}); out.gain.setTargetAtTime(1, ac.currentTime, .02); play('on'); begin(); }
  else if (ac) { still(); play('off', 0, true); setTimeout(() => { if (!on) { out.gain.setTargetAtTime(0, ac.currentTime, .08); } }, 700); } };

/* ---------- the toggle in the settings, the same one in the phone's drawer, and the wave in the hero; the settings' one carries the value its next press sets ---------- */
function paint() { D.querySelectorAll('#pref [data-k=sound] [role=switch], #sbSnd, #hSnd').forEach((b) => { b.setAttribute('aria-checked', String(on)); if (b.dataset.v) b.dataset.v = on ? 'off' : 'on'; }); }
paint();
D.addEventListener('click', (e) => { if (e.target.closest('#pref [data-k=sound] [data-v]')) set(want()); });
addEventListener('storage', (e) => { if (e.key === 'k-sound') set(want()); });

/* ---------- what makes a sound ---------- */
const CTL = 'a[href], button, [role=button], label, summary', CARD = '#ringCam a, #track li a, .wl-r, a.it, .cv-c, .next';
let over = null, px = -1, py = -1;
D.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; }, { passive: true });
D.addEventListener('pointerover', (e) => { if (!on || e.pointerType !== 'mouse') return; const el = e.target.closest(CARD); if (el === over) return; over = el;
  if (!el || (e.clientX === px && e.clientY === py)) return;   /* a card that slides under a pointer at rest says nothing */
  play('note', el.dataset.i !== undefined ? +el.dataset.i : [...(el.closest('li') || el).parentElement.children].indexOf(el.closest('li') || el)); }, { passive: true });
D.addEventListener('pointerdown', (e) => { if (!on || e.button > 0) return; const el = e.target.closest(CTL); if (el && !el.closest('#sbSnd, #hSnd, [data-k=sound]')) play('click'); }, { passive: true });
/* panels and drawers, however they are opened: by their button, a key or a click outside */
new MutationObserver((ms) => { if (!on) return; for (const m of ms) { const v = m.target.getAttribute('aria-expanded'); if (v !== m.oldValue && (v === 'true' || m.oldValue === 'true')) { play(v === 'true' ? 'open' : 'close'); return; } } })
  .observe(D.body, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['aria-expanded'] });

/* the scroll: air that opens with its speed and is gone when it stops */
let sy = scrollY, st = 0, v = 0, idle = 0;
addEventListener('scroll', () => { const y = scrollY, t = performance.now(), dt = Math.max(8, t - st), s = st ? Math.abs(y - sy) / dt : 0; sy = y; st = t; if (!on || hushed || !ac || ac.state !== 'running') return;
  if (!air) { const s0 = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s0.buffer = hiss; s0.loop = true; b.type = 'bandpass'; b.Q.value = .6; b.frequency.value = 500; g.gain.value = 0; s0.connect(b).connect(g).connect(room); s0.start(); air = { b, g }; }
  v += (Math.min(1, s / 5) - v) * .25; const n = ac.currentTime; air.g.gain.setTargetAtTime(v * .06, n, .09); air.b.frequency.setTargetAtTime(480 + v * 900, n, .12);
  clearTimeout(idle); idle = setTimeout(() => { v = 0; air.g.gain.setTargetAtTime(0, ac.currentTime, .16); }, 90); }, { passive: true });
D.addEventListener('visibilitychange', () => { if (ac && on) (D.hidden ? ac.suspend() : ac.resume()).catch(() => {}); });

/* a gust for the games: fire, a blast */
const gust = (f0, f1, g, d) => { if (!on || !build()) return; if (ac.state !== 'running') ac.resume().catch(() => {}); breath(f0, f1, ac.currentTime + .005, g, d); };
if (on) begin();
window.KS = { play, tone, gust, quiet: (o) => { hushed = o; if (mus) mus.vol.gain.setTargetAtTime(o ? 0 : 1, ac.currentTime, .4); }, set, get on() { return on; }, get ctx() { return ac; } };
})();

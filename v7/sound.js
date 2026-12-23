/* Sound, in one place, for the home, archive and case pages. Everything is made in the browser from sine tones and filtered noise: no audio
   files. It is off until the visitor switches it on, with the toggle in the settings, and the choice is kept (k-sound).
   The voice is a small wooden mallet in A flat, played softly in a small room: a note when the pointer moves onto
   a project card (buttons and particles stay silent until pressed), a knock on a press, two notes up or down when moving between pages, and a breath of air that follows the scroll.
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
const last = {}, GAP = { tap: 45, note: 45, click: 40, open: 250, close: 250, nav: 400, focus: 500, swap: 120 };
let hushed = false;   /* the destroy game (smash.js) hushes the page: only the game itself is heard */
const play = (n, x, force) => { if (hushed || (!on && !force) || !VOICES[n] || !build()) return; const now = performance.now(); if (now - (last[n] || -1e4) < (GAP[n] || 0)) return;
  const go = () => { last[n] = performance.now(); VOICES[n](ac.currentTime + .005, x); };
  if (ac.state === 'running') go(); else if (n !== 'tap' && n !== 'note') { last[n] = now; ac.resume().then(go).catch(() => {}); } };   /* a browser keeps a new page silent until its first press */
const tone = (f = 1800, d = .03, g = .03, type = 'sine') => { if (!on || !build()) return; if (ac.state !== 'running') ac.resume().catch(() => {});
  const t = ac.currentTime, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .7, t + d);
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v).connect(out); o.start(t); o.stop(t + d + .02); };

const set = (v) => { if (v === on) return; on = v; paint(); if (v) { if (!build()) return; ac.resume().catch(() => {}); out.gain.setTargetAtTime(1, ac.currentTime, .02); play('on'); }
  else if (ac) { play('off', 0, true); setTimeout(() => { if (!on) { out.gain.setTargetAtTime(0, ac.currentTime, .08); } }, 700); } };

/* ---------- the toggle in the settings, and the same one in the phone's drawer; the settings' one carries the value its next press sets ---------- */
function paint() { D.querySelectorAll('#pref [data-k=sound] [role=switch], #sbSnd').forEach((b) => { b.setAttribute('aria-checked', String(on)); if (b.dataset.v) b.dataset.v = on ? 'off' : 'on'; }); }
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
D.addEventListener('pointerdown', (e) => { if (!on || e.button > 0) return; const el = e.target.closest(CTL); if (el && !el.closest('#sbSnd, [data-k=sound]')) play('click'); }, { passive: true });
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
window.KS = { play, tone, gust, quiet: (o) => { hushed = o; }, set, get on() { return on; }, get ctx() { return ac; } };
})();

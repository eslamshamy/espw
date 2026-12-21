/* The basement drawer at the foot of About: it slides out from behind the chat card; click it and you go down:
   the dark opens out from its doorway and you walk down the stairs, step by step, toward the red light
   at the bottom; downstairs (basement.js) the bulb flickers on. */
(function () {
  'use strict';
  const D = document, h = D.getElementById('hatch');
  /* v7: the sidebar's Basement item and the stickers click a hidden link; it goes to the same place as the hatch */
  const pt = D.getElementById('pgTab');
  if (pt) { const ar = D.documentElement.lang === 'ar'; pt.href = 'basement/' + (ar ? '?l=ar' : '');
    pt.addEventListener('click', () => { try { sessionStorage.setItem('k-down', '1'); } catch (er) { /* the light just comes up */ } }); }
  if (!h) return;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* the drawer comes out from behind the chat card with the scroll, a little behind the hand, and goes back in on the way up */
  const fl = D.getElementById('floor');
  if (!REDUCE && fl) { let p = 0, raf = 0;
    const want = () => { const r = fl.getBoundingClientRect(); return r.height ? Math.max(0, Math.min(1, (innerHeight - 24 - r.top - 44) / (r.height - 44))) : 0; };
    const tick = () => { const t = want(), d = t - p; p = Math.abs(d) < .002 ? t : p + d * .16; h.style.setProperty('--p', p.toFixed(4)); raf = p === t ? 0 : requestAnimationFrame(tick); };
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    h.style.setProperty('--p', '0'); addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake);
    h.addEventListener('focus', () => h.scrollIntoView({ block: 'nearest' })); wake(); }

  /* footsteps on wooden stairs, only with the site's sound on */
  let ac = null;
  const step = (n) => { try { if (localStorage.getItem('k-sound') !== 'on') return; ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(120 - n * 4, t); o.frequency.exponentialRampToValueAtTime(48, t + .12);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .18); } catch (e) { /* no sound here */ } };

  h.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault();
    const href = h.href + (D.documentElement.lang === 'ar' && !/[?]l=ar/.test(h.href) ? '?l=ar' : ''); if (REDUCE) { location.href = href; return; }
    if (h.classList.contains('open')) return;
    const r = (D.getElementById('bDoor') || h).getBoundingClientRect(), x = r.left + r.width / 2 + 'px', y = r.top + r.height / 2 + 'px';
    /* the light at the bottom takes the settings: the tint picked upstairs (Egyptian blue when none) and the sheet, dark or light */
    const LIGHT = D.documentElement.dataset.theme === 'light', hx = getComputedStyle(D.documentElement).getPropertyValue('--acc').trim();
    const AC = /^#[0-9a-f]{6}$/i.test(hx) ? [1, 3, 5].map((i) => parseInt(hx.substr(i, 2), 16)) : [16, 52, 166];
    const mix = (c, t, k) => c.map((x, i) => Math.round(x + (t[i] - x) * k));
    const lm = (c) => { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }, LU = .2126 * lm(AC[0]) + .7152 * lm(AC[1]) + .0722 * lm(AC[2]);
    const GL = !LIGHT && LU < .12 ? mix(AC, [255, 255, 255], .32) : LIGHT && LU > .6 ? mix(AC, [0, 0, 0], .3) : AC, BG = LIGHT ? [246, 246, 244] : [5, 4, 5];
    const v = D.createElement('div'); v.className = 'descend'; v.setAttribute('aria-hidden', 'true'); v.style.background = `rgb(${BG})`; v.style.setProperty('--hx', x); v.style.setProperty('--hy', y);
    const cv = D.createElement('canvas'), dim = D.createElement('i'); dim.className = 'd-dim'; dim.style.background = `rgb(${BG})`; v.append(cv, dim); D.body.appendChild(v);
    const W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1), g = cv.getContext('2d'); cv.width = W * dpr; cv.height = H * dpr; g.scale(dpr, dpr);
    D.body.style.setProperty('--hx', x); D.body.style.setProperty('--hy', y);
    h.classList.add('open'); requestAnimationFrame(() => { D.body.classList.add('going'); v.classList.add('go'); });
    try { sessionStorage.setItem('k-down', '1'); } catch (er) { /* the light simply comes up */ }
    /* the stairwell, drawn in one-point perspective: step n is a tread from depth n to n+1, n rises down, with its riser at its far edge;
       two walls close it in and the red light waits at the bottom. The camera walks down one step every 230 ms, with a little give. */
    const N = 14, RISE = .34, HW = 1.1, EYE = 1.55, F = Math.min(W, H) * .62, vx = W / 2, vy = H * .4;
    const P = (px, py, d, k) => { const z = d - k + .7; return [vx + px * F / z, vy + (py - (k * RISE - EYE)) * F / z]; };
    const quad = (a, b2, c, d2, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.lineTo(c[0], c[1]); g.lineTo(d2[0], d2[1]); g.closePath(); g.fill(); };
    const shade = (base, n, red, m = 1) => { const d = n / N, ch = (i) => { let v;
      if (LIGHT) { const b = 250 - base[i] * 2.2; v = b - (b - GL[i] * .5) * d * (.3 + .45 * red) * m; } else v = base[i] + GL[i] / 255 * (90 + 120 * red) * d * .55 * m;
      return Math.max(0, Math.min(255, Math.round(v))); }; return `rgb(${ch(0)},${ch(1)},${ch(2)})`; };
    const draw = (k, red) => { g.fillStyle = `rgb(${BG})`; g.fillRect(0, 0, W, H);
      const end = P(0, N * RISE, N, k), gl = g.createRadialGradient(end[0], end[1], 0, end[0], end[1], Math.max(W, H) * .5);
      gl.addColorStop(0, `rgba(${GL},${.55 + red * .45})`); gl.addColorStop(.25, `rgba(${mix(GL, BG, .6)},${.35 + red * .3})`); gl.addColorStop(1, `rgba(${BG},0)`); g.fillStyle = gl; g.fillRect(0, 0, W, H);
      for (let n = N - 1; n >= Math.max(0, Math.floor(k) - 1); n--) { if (n + 1 - k + .7 <= .05) continue;
        const d0 = Math.max(n, k - .6), y0 = n * RISE, y1 = (n + 1) * RISE;
        /* walls (from a little above the eye to the next tread) */
        quad(P(-HW, y0 - 2.4, d0, k), P(-HW, y0 - 2.4, n + 1, k), P(-HW, y1, n + 1, k), P(-HW, y0, d0, k), shade([14, 7, 7], n, red, .4));
        quad(P(HW, y0 - 2.4, d0, k), P(HW, y0 - 2.4, n + 1, k), P(HW, y1, n + 1, k), P(HW, y0, d0, k), shade([14, 7, 7], n, red, .4));
        /* the riser at the far edge, then the tread, with a lit nosing */
        quad(P(-HW, y0, n + 1, k), P(HW, y0, n + 1, k), P(HW, y1, n + 1, k), P(-HW, y1, n + 1, k), shade([10, 5, 5], n, red));
        quad(P(-HW, y0, d0, k), P(HW, y0, d0, k), P(HW, y0, n + 1, k), P(-HW, y0, n + 1, k), shade([34, 16, 13], n, red));
        const a = P(-HW, y0, n + 1, k), b2 = P(HW, y0, n + 1, k); g.strokeStyle = `rgba(${mix(GL, LIGHT ? [0, 0, 0] : [255, 255, 255], .35)},${.25 + .45 * (n / N) * (.6 + red)})`; g.lineWidth = Math.max(.5, 2 * F / ((n + 1 - k + .7) * 260)); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.stroke(); } };
    const t0 = performance.now() + 480, SPAN = 230, STEPS = 6;
    let last = -1;
    const walk = (t) => { const u = Math.max(0, (t - t0) / SPAN), n = Math.min(STEPS, Math.floor(u)), f = n >= STEPS ? 1 : u - n;
      const ez = 1 - Math.pow(1 - Math.min(1, f * 1.25), 3), k = n + ez - Math.sin(Math.min(1, f) * Math.PI) * .06;
      draw(k, Math.min(1, k / STEPS));
      if (n !== last && n < STEPS && u > 0) { last = n; step(n); }
      const end = (t - t0) / (SPAN * STEPS); dim.style.opacity = String(Math.max(0, Math.min(1, (end - .8) / .2)));
      if (end < 1.02) requestAnimationFrame(walk); else location.href = href; };
    draw(0, 0); requestAnimationFrame(walk);
  });
  /* back from the basement with the back button: the floor is shut again */
  addEventListener('pageshow', (e) => { if (!e.persisted) return; h.classList.remove('open'); D.body.classList.remove('going'); D.querySelectorAll('.descend').forEach((n) => n.parentNode.removeChild(n)); });
})();

/* The cursor (after luissoma.com's): one small white dot, slightly frosted, that follows the pointer with a little ease. It swells over links and
   becomes a labelled disc over things you open or drag (white on the dark sheet, near-black on the light one). Left alone for 15 seconds over the home
   intro, it drifts off on a slow loop of its own and stirs the greeting's dots as it passes. Only for a mouse or trackpad; touch keeps the system's. */
(function () {
  'use strict';
  const D = document, root = D.documentElement;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || D.getElementById('kc')) return;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches, AR = root.lang === 'ar';
  const T = AR ? { open: 'افتح', drag: 'اسحب', down: 'انزل', write: 'اكتب', play: 'العب' } : { open: 'Open', drag: 'Drag', down: 'Down', write: 'Write', play: 'Play' };

  const css = D.createElement('style'); css.textContent = `
html.kc-on, html.kc-on * { cursor: none !important; }
#kc, #kc-xy, #kc-xh i { position: fixed; top: 0; left: 0; pointer-events: none; }
#kc { z-index: 2147483000; opacity: 0; transition: opacity .3s; --kc: #fff; --kt: #141414; }   /* plain white on the dark sheet, near-black on the light one; only a picked tint colours it */
:root[data-theme=light] #kc { --kc: #141414; --kt: #fff; }
:root[data-tint]:not([data-tint=base]) #kc { --kc: var(--tint); --kt: #fff; }
#kc.on { opacity: 1; }
html.kc-on .curb { display: none !important; }   /* one cursor: the card's own Open disc (home5.js) steps aside */
#kc span { position: absolute; top: 0; left: 0; display: grid; place-items: center; width: 16px; height: 16px; border-radius: 50%; transform: translate(-50%, -50%); background: var(--kc); color: var(--kt);
  -webkit-backdrop-filter: blur(2px); backdrop-filter: blur(2px);
  font: 500 .625rem/1 var(--mono, ui-monospace, monospace); letter-spacing: .06em; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-indent: -99px;
  transition: width .45s cubic-bezier(.16,1,.3,1), height .45s cubic-bezier(.16,1,.3,1), background .3s; }
#kc.link span { width: 30px; height: 30px; background: color-mix(in srgb, var(--kc) 32%, transparent); -webkit-backdrop-filter: blur(5px); backdrop-filter: blur(5px); }
#kc.link.thin span { width: 52px; height: 52px; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--kc) 55%, transparent); }   /* around the sound wave: an open ring, so the wave stays in sight */
#kc.tag span { width: 64px; height: 64px; text-indent: 0; }
/* over plain content of a project or an article the dot shows how far down you are: a ring that fills clockwise as you scroll (after quynh.moe's), with no number */
#kc.pg span { width: 22px; height: 22px; background: conic-gradient(var(--kc) calc(var(--pg, 0) * 360deg), color-mix(in srgb, var(--kc) 24%, transparent) 0); box-shadow: inset 0 0 0 1.5px var(--kc); }
#kc.pg.down span { width: 16px; height: 16px; }
#kc.down span { width: 10px; height: 10px; }
#kc.fly span { width: 16px; height: 16px; }
[lang=ar] #kc span { font-family: 'Readex Pro', sans-serif; font-size: .75rem; letter-spacing: 0; }
/* it follows the interface settings: the sheet (dark: white, light: near-black), the tint (when one is picked, the dot takes it), the corners (square keeps it square, glass frosts it) */
:root[data-style=square] #kc span { border-radius: 0; } :root[data-style=square] #kc.tag span { border-radius: 2px; }
:root[data-style=square] #kc.fly span { transform: translate(-50%, -50%) rotate(45deg); }
:root[data-style=glass] #kc span { -webkit-backdrop-filter: blur(10px) saturate(1.6); backdrop-filter: blur(10px) saturate(1.6); box-shadow: 0 8px 24px -10px rgba(0,0,0,.5); }
:root[data-style=glass] #kc:not(.tag) span { background: color-mix(in srgb, var(--kc) 55%, rgba(255,255,255,.25)); }
:root[data-style=glass] #kc.pg span { background: conic-gradient(var(--kc) calc(var(--pg, 0) * 360deg), color-mix(in srgb, var(--kc) 20%, transparent) 0); box-shadow: inset 0 0 0 1.5px var(--kc), 0 8px 24px -10px rgba(0,0,0,.5); }
:root[data-style=glass][data-theme=light] #kc span { box-shadow: 0 8px 24px -10px rgba(0,0,0,.25); }
#kc-xh, #kc-xy { display: none !important; }
#kc-xh i { z-index: 2147482990; background: color-mix(in srgb, var(--fg, #fff) 9%, transparent); opacity: 0; transition: opacity .3s; }
#kc-xh.on i { opacity: 1; }
#kc-xh .h { right: 0; height: 1px; } #kc-xh .v { bottom: 0; width: 1px; }
#kc-xy { z-index: 2147482995; font: 500 .5625rem/1 var(--mono, ui-monospace, monospace); color: #fff; mix-blend-mode: difference; opacity: 0; transition: opacity .3s; font-variant-numeric: tabular-nums; white-space: nowrap; direction: ltr; }
#kc-xy.on { opacity: .6; }`;
  D.head.appendChild(css);
  const make = (h) => { const t = D.createElement('div'); t.innerHTML = h; return D.body.appendChild(t.firstChild); };
  const xh = make('<div id="kc-xh" aria-hidden="true"><i class="h"></i><i class="v"></i></div>'), hx = xh.firstChild, vx = xh.lastChild;
  const cur = make('<div id="kc" aria-hidden="true"><span></span></div>'), lab = cur.firstChild;
  const xy = make('<div id="kc-xy" aria-hidden="true">0000, 0000</div>');
  root.classList.add('kc-on');

  /* what a thing under the pointer asks for: a label (open, drag, down...), a ring (any other control), or nothing */
  const tagOf = (t) => {
    if (document.body.classList.contains('smashing')) return '';   /* the destroy game: only something to aim with */
    const own = t.closest('[data-cursor]'); if (own) return own.dataset.cursor;
    if (t.closest('#hatch')) return T.down;
    const a = t.closest('a[href]'); if (a && /(^|\/)work\/[^/]+\/?$/.test(a.getAttribute('href') || '') && a.querySelector('img, canvas, .im')) return T.open;
    if (t.closest('canvas#pk, canvas#pg, #ringCam, .deck, .wall')) return T.drag;
    if (t.closest('canvas#arc')) return T.play;
    if (a && /^mailto:/.test(a.getAttribute('href'))) return T.write;
    return '';
  };
  const pad = (n) => String(n).padStart(4, '0');
  /* scroll progress: only inside a project or an article, where there is something to read to the end, and only if it is long enough to be worth it */
  let pgOn = false, pgq = 0;
  const maxY = () => Math.max(0, root.scrollHeight - innerHeight);
  const canPg = () => !REDUCE && /\/(work|blog)\/(?!index\.html)[^/]+/.test(location.pathname) && maxY() > 400;
  const pgSet = () => { const m = maxY(), p = m ? Math.min(1, Math.max(0, (window.scrollY || root.scrollTop) / m)) : 0; cur.style.setProperty('--pg', p.toFixed(4)); };
  /* what is under the pointer decides the cursor's look; scrolling moves the page under a still pointer, so it is asked again then too */
  const look = (t) => {
    const tag = tagOf(t); cur.classList.toggle('tag', !!tag); if (tag) lab.textContent = tag;
    const lnk = !tag && !!t.closest('a, button, [role=button], [role=tab], input, textarea, select, label, summary, canvas');
    cur.classList.toggle('link', lnk); cur.classList.toggle('thin', lnk && !!t.closest('.hsnd')); pgOn = !tag && !lnk && canPg(); cur.classList.toggle('pg', pgOn); if (pgOn) pgSet(); };
  addEventListener('scroll', () => { if (pgq || !moved || !cur.classList.contains('on') || KC.fly) return; pgq = requestAnimationFrame(() => { pgq = 0; const t = D.elementFromPoint(px, py); if (t) look(t); }); }, { passive: true });
  const IDLE = 15000, KC = window.KCUR = { fly: false, x: 0, y: 0 };
  let W = innerWidth, H = innerHeight, px = W / 2, py = H * .4, cx = px, cy = py, rx = px, ry = py, last = performance.now(), fly = 0, moved = false, raf = 0, prev = 0;
  addEventListener('resize', () => { W = innerWidth; H = innerHeight; });
  addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    px = rx = e.clientX; py = ry = e.clientY; last = performance.now(); fly = 0; moved = true; KC.fly = false;
    cur.classList.add('on'); xh.classList.add('on'); cur.classList.remove('fly');
    look(e.target && e.target.closest ? e.target : D.body);
    xy.classList.toggle('on', !cur.classList.contains('tag')); xy.textContent = pad(Math.round(px)) + ', ' + pad(Math.round(py));
    go(); }, { passive: true });
  addEventListener('pointerdown', () => cur.classList.add('down')); addEventListener('pointerup', () => cur.classList.remove('down'));
  D.addEventListener('pointerleave', () => { cur.classList.remove('on'); xy.classList.remove('on'); xh.classList.remove('on'); });
  addEventListener('blur', () => { cur.classList.remove('on'); xy.classList.remove('on'); xh.classList.remove('on'); });

  const go = () => { if (!raf) { prev = performance.now(); raf = requestAnimationFrame(frame); } };
  function frame(now) {
    raf = 0; const dt = Math.min(.05, (now - prev) / 1000); prev = now;
    /* idle over the home intro: it eases out of the pointer's spot into a slow loop */
    const idle = now - last - IDLE, free = !REDUCE && moved && D.body.classList.contains('inhero') && !D.querySelector('.kg-panel.on, dialog[open]');
    if (free && idle > 0) { fly = Math.min(1, fly + dt / 1.6); const s = idle / 1000, e = fly * fly * (3 - 2 * fly);
      /* the loop weaves through the greeting, so its dots part as the cursor passes */
      const h = D.querySelector('#stage h1'), b = h ? h.getBoundingClientRect() : null, ok = b && b.width > 40 && b.bottom > 0,
        mx = ok ? b.left + b.width / 2 : W / 2, my = ok ? b.top + b.height / 2 : H * .42, sx = ok ? b.width * .62 : W * .3, sy = ok ? b.height * .7 : H * .17;
      const ax = mx + sx * (Math.sin(s * .42) * .85 + .15 * Math.sin(s * 1.27 + 2)), ay = my + sy * (Math.sin(s * .97 + 1) * .85 + .15 * Math.cos(s * 1.9));
      px = rx + (ax - rx) * e; py = ry + (ay - ry) * e; if (!cur.classList.contains('fly')) { cur.classList.remove('link', 'tag'); cur.classList.add('fly'); xy.classList.remove('on'); } }
    const k = REDUCE ? 1 : .3; cx += (px - cx) * k; cy += (py - cy) * k;
    KC.fly = free && idle > 0; KC.x = cx; KC.y = cy;
    cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; hx.style.transform = `translate3d(0,${py}px,0)`; vx.style.transform = `translate3d(${px}px,0,0)`;
    xy.style.transform = `translate3d(${px + (px > W - 120 ? -96 : 14)}px,${py + (py > H - 40 ? -24 : 14)}px,0)`;
    /* keep going while it is still catching up, or while it may drift */
    if (Math.abs(px - cx) + Math.abs(py - cy) > .3 || free) raf = requestAnimationFrame(frame);
  }
})();

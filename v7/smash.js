/* Destroy the screen: a game only the site guide can start (guide.js, his panel or his search). You take over the little me and he breaks whatever
   is on the screen to pieces, on any page: arrows or WASD walk him (Shift runs), Space strikes, and a click or a tap sends him to that spot to strike there; held
   down, he keeps going after the pointer. Everything on the screen is a piece with one to three hits in it. A piece is never taken out of
   the page: it is only hidden (data-smashed) while copies of it, cut into shards, fall. He has seven things to do it with (WP below; the objects themselves are
   in guide.js, TOYS): the buttons at the bottom or the keys 1 to 7 change them. When nothing is left the screen itself
   gives way, and then it all puts itself back together. Through every part that has fallen out the sand under the screen runs out over it; once four parts
   are gone the rest gives way as well, and he is swallowed by the vortex that leads into the void. Esc or the Stop button ends it at any time. */
(function () {
  'use strict';
  const D = document, root = D.documentElement, body = D.body, AR = root.lang === 'ar', CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = AR ? { keys: 'الأسهم أو WASD للمشي · المسافة للضرب · أو انقر أي مكان · 1 إلى 7 لتغيير السلاح · Esc للإيقاف', touch: 'انقر أي شيء لأكسره، أو اضغط مطولاً واسحب', done: (s) => `دُمّرت الشاشة في ${s} ثانية. ها هي تعيد بناء نفسها.`, left: 'المدمَّر', go: ['هيا!', 'أخيراً!'], hit: ['بوم!', 'طاخ!', 'أوبس', 'هذا لي أصلاً'], half: 'نصف الطريق!', last: 'قطعة أخيرة!', glass: 'الزجاج', near: 'جزء آخر وينهار كل شيء!', gone: 'يا للهول!', pick: 'اختر السلاح', w: { gloves: ['قفازات الملاكمة', 'لكمات سريعة عن قرب'], hammer: ['المطرقة', 'بطيئة وثقيلة، وبضع ضربات في نقطة واحدة تكسر الزجاج'], flame: ['قاذف اللهب', 'اضغط مطولاً لتحرق، وأبقها على نقطة واحدة فتحترق الشاشة حتى تنثقب'], bomb: ['القنابل', 'ارمها حيث تشير، وبضع قنابل في نقطة واحدة تكسر الزجاج'], laser: ['الليزر', 'اضغط مطولاً واسحب لتقطع، وأغلق الشكل فيسقط'], mg: ['الرشاش', 'اضغط مطولاً لوابل من الطلقات'], saber: ['سيف الليزر', 'ضربات سريعة، وحيث تتقاطع تسقط القطع'] } }
    : { keys: 'Arrows or WASD walk · Space strikes · or click anywhere · 1 to 7 change the weapon · Esc stops', touch: 'Tap anything to break it, or hold and drag', done: (s) => `Screen destroyed in ${s} seconds. It is putting itself back together.`, left: 'Destroyed', go: ['Let’s go!', 'Finally!'], hit: ['Boom!', 'Smash!', 'Oops', 'I made that, you know'], half: 'Halfway there!', last: 'One piece left!', glass: 'Glass', near: 'One more part and it all goes!', gone: 'Whoa!', pick: 'Choose a weapon', w: { gloves: ['Boxing gloves', 'quick punches, close up'], hammer: ['Hammer', 'slow and heavy; a few blows on one spot break the glass'], flame: ['Flamethrower', 'hold to burn; keep it on one spot and it burns right through'], bomb: ['Bombs', 'thrown wherever you point; a few on one spot break the glass'], laser: ['Laser', 'hold and drag to cut; close the shape and it falls out'], mg: ['Machine gun', 'hold to spray, it is not very precise'], saber: ['Laser sword', 'quick slashes; where they cross, pieces fall out'] } };
  const snd = (...a) => window.KS && KS.tone(...a), rnd = (a, b) => a + Math.random() * (b - a), pick = (l) => l[(Math.random() * l.length) | 0];
  const css = (n) => getComputedStyle(root).getPropertyValue(n).trim();
  const gust = (...a) => window.KS && KS.gust(...a);
  let G = null, raf = 0;
  /* under the screen lies the sand of the void (smsand.js): fetched with the first game, drawn only while some of it shows */
  const SAND = new URL('smsand.js' + new URL(D.currentScript.src).search, D.currentScript.src).href; let sandy = null;
  const getSand = () => sandy || (sandy = new Promise((ok) => { const e = D.createElement('script'); e.src = SAND; e.onload = () => ok(true); e.onerror = () => { sandy = null; ok(false); }; D.head.append(e); }));
  /* drawn once a frame, shifted a little against the screen as he walks, so that it lies deeper than the glass */
  function sand(c, dt) { const s = G.sand; if (!s) return false; if (s.at !== G.last) { s.at = G.last; s.t += dt; s.ms = (s.ms || 16) * .95 + dt * 50; if (++s.n > 50 && s.ms > 26) { s.n = 0; s.g.slow(); } for (const q of G.rip) q.t += dt; const a = G.rig.at(), k = 1 - Math.exp(-dt * 3); s.x += ((a.x / innerWidth - .5) * -40 - s.x) * k; s.y += ((a.y / innerHeight - .6) * -30 - s.y) * k; if (!s.g.draw(s.t, G.rip)) { G.sand = null; return false; } }
    c.drawImage(s.g.cv, -s.g.M + Math.max(-26, Math.min(26, s.x)), -s.g.M + Math.max(-26, Math.min(26, s.y)), s.g.W, s.g.H); return true; }

  /* ---------- the seven: reach is how wide a blow lands, dmg how many hits it counts for, lag how long he winds up; range (in his own units, he
     is about 2.8 tall) is how far the others carry, and he only walks when the target lies beyond it; flow ones run for as long as you hold ---------- */
  const WP = {
    gloves: { reach: 1, dmg: 1, cool: .36, lag: .15, act: 'punch', off: [1.25, 1.9], i: '<path d="M7 11V8a4.5 4.5 0 0 1 9 0v3.5a4.5 4.5 0 0 1-2 3.7V18H8v-2.5a4 4 0 0 1-1-2.5z"/><path d="M7 13a2.3 2.3 0 1 1 1.5-4H11M8 21h6"/>' },
    hammer: { reach: 1.4, dmg: 2, cool: .64, lag: .34, act: 'hammer', off: [1.9, 1.5], i: '<path d="M4 5.5h11.5L19 8v3h-3.5H4z"/><path d="M9.5 11v9.5M12.5 11v9.5M9.5 20.5h3"/>' },
    flame: { range: 5, flow: true, i: '<path d="M12 3c.8 3.8 5.5 5.7 5.5 11a5.5 5.5 0 0 1-11 0c0-3 1.7-4.6 3-6.2.3 2 1.2 3 2.3 3.4C11.3 8.2 11.2 5.5 12 3z"/>' },
    bomb: { range: 11, cool: .75, lag: .2, act: 'throw', i: '<circle cx="10.5" cy="14" r="6.5"/><path d="M14.5 8.5l2-2c1.3-1.3 2.5-.5 3 .5M19.5 3v1M22 5.5h-1"/>' },
    laser: { range: 40, flow: true, i: '<path d="M3 9.5h10a3 3 0 0 1 0 6H9l-1 4H4.5l1-4H3z"/><path d="M16 12.5h2M20 12.5h1.5M19 8.5l1.5-1.5M19 16.5l1.5 1.5"/>' },
    mg: { range: 40, flow: true, i: '<path d="M2 9.5h3l1-1.5h8v4H9l-1 4.5H5.5l1-4.5L2 13z"/><path d="M14 9.5h7.5M20 8v3"/><circle cx="12.5" cy="15" r="2.5"/>' },
    saber: { cool: .46, lag: .18, act: 'slash', off: [1.5, 1.55], i: '<path d="M9.5 14.5L20 4"/><path d="M4 20l4-4M6.8 13.8l3.4 3.4"/>' } };
  const NAMES = Object.keys(WP);

  /* ---------- the pieces: whatever is drawn in the window, taken as whole things (a button, a line, a card), never as big boxes ---------- */
  const SKIP = '.kg, .kg-panel, .kg-launch, .pref, .sb, .ghint, .gstop, .smw, .smcv, .smbox, .gcv, .dustcv, .dotcv, .arc-dots, .dotfly, .sandcv, .curb, .totop, .play, .pmsg, .vh, .vh-sr, .skip, [hidden], script, style, #kc, #kc-xh, #kc-xy, .top-bd', WHOLE = /^(A|BUTTON|IMG|SVG|INPUT|LABEL|LI|FIGURE|VIDEO)$/i;
  const paints = (el) => { if (/^(img|svg|canvas|video)$/i.test(el.tagName)) return true; const s = getComputedStyle(el); return s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || parseFloat(s.borderTopWidth) > 0; };
  const words = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
  /* v: the part of the window its parents let it show in */
  const cut2 = (v, r) => [Math.max(v[0], r.left), Math.max(v[1], r.top), Math.min(v[2], r.right), Math.min(v[3], r.bottom)];
  function collect(el, out, v = [0, 0, innerWidth, innerHeight]) {
    if (el.matches(SKIP)) return; const st = getComputedStyle(el); if (st.display === 'none' || st.visibility === 'hidden' || +st.opacity < .06) return;
    if (el.id === 'h-work') { [...el.querySelectorAll('.ch')].forEach((c, i) => { const q = c.getBoundingClientRect(); if (/\S/.test(c.textContent) && q.bottom > 4 && q.top < innerHeight - 8) out.push({ el: c, ci: window.__kDOTS && body.classList.contains('dotted') ? i : -1, hp: 1 }); }); return; }
    const r = el.getBoundingClientRect(), s = cut2(v, r), seen = s[2] - s[0] > 4 && s[3] - s[1] > 4 && s[1] < innerHeight - 8;
    if (seen && el.matches('h1.dotted, h2.dotted, h3.dotted')) { out.push({ el, ci: -1, hp: 2 }); return; }   /* a title of dots breaks as one */
    const big = r.width > innerWidth * .6 || r.height > innerHeight * .5;
    if (seen && ((WHOLE.test(el.tagName) && !big) || words(el) || (!el.children.length && paints(el) && (!big || /^(img|video)$/i.test(el.tagName))))) { const a = (s[2] - s[0]) * (s[3] - s[1]); out.push({ el, ci: -1, hp: a < 6e3 ? 1 : a < 4e4 ? 2 : 3 }); return; }
    /* a card or a panel is a piece too, behind what stands on it: once that is gone, its empty back can be broken as well */
    if (seen && el !== body && el.id !== 'win' && paints(el) && r.width < innerWidth * .97 && (s[2] - s[0]) * (s[3] - s[1]) < innerWidth * innerHeight * .6 && !el.matches('.top, .view, main, section')) out.push({ el, ci: -1, hp: 3, back: true });
    if (st.overflowX !== 'visible' || st.overflowY !== 'visible') { v = s; if (s[2] - s[0] < 4 || s[3] - s[1] < 4) return; }
    for (const c of el.children) collect(c, out, v);
  }

  /* ---------- a copy of a piece that looks the same anywhere: the styles that matter are written onto it ---------- */
  const PROPS = ['display', 'position', 'left', 'top', 'right', 'bottom', 'width', 'height', 'min-width', 'max-width', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'box-sizing', 'flex-direction', 'flex-wrap', 'flex', 'align-items', 'align-self', 'justify-content', 'gap', 'grid-template-columns', 'place-items', 'font', 'letter-spacing', 'text-align', 'text-transform', 'white-space', 'text-overflow', 'color', 'background-color', 'background-image', 'background-size', 'background-position', 'border-radius', 'border-top', 'border-right', 'border-bottom', 'border-left', 'box-shadow', 'object-fit', 'object-position', 'overflow', 'opacity', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'transform', 'direction', 'aspect-ratio', 'vertical-align', 'z-index', 'filter'];
  /* a film, a drawing or a frame cannot be copied as it is: its picture is */
  function still(a, b) { still.bg = ''; const d = D.createElement('div'); d.style.cssText = b.style.cssText; if (a.tagName !== 'IFRAME') try { const c = D.createElement('canvas'), w = a.videoWidth || a.width, k = Math.min(1, 900 / w); c.width = w * k; c.height = (a.videoHeight || a.height) * k; c.getContext('2d').drawImage(a, 0, 0, c.width, c.height); d.style.backgroundImage = `url(${c.toDataURL()})`; d.style.backgroundSize = '100% 100%'; still.bg = d.style.backgroundImage; } catch (e) {} if (a.tagName !== 'CANVAS' && !d.style.backgroundImage) d.style.backgroundColor = '#222'; if (b.parentNode) b.replaceWith(d); }
  function freeze(el) { if (/^(CANVAS|VIDEO|IFRAME)$/.test(el.tagName)) { const c = D.createElement('div'), r = el.getBoundingClientRect(); still(el, c); const d = D.createElement('div'); c.dataset.x = ''; d.style.cssText = `position:absolute;left:0;top:0;width:${r.width}px;height:${r.height}px;background:${still.bg || '#222'} 0 0 / 100% 100%`; return d; }
    const c = el.cloneNode(true), A = [el, ...el.querySelectorAll('*')], B = [c, ...c.querySelectorAll('*')];
    A.slice(0, 60).forEach((a, i) => { const s = getComputedStyle(a), b = B[i]; for (const p of PROPS) b.style.setProperty(p, s.getPropertyValue(p)); b.style.animation = 'none'; b.style.transition = 'none'; b.removeAttribute('id'); if (b.tagName === 'IMG') b.loading = 'eager'; else if (/^(CANVAS|VIDEO|IFRAME)$/.test(b.tagName)) still(a, b); });
    if (el.classList.contains('dotted')) { c.style.color = css('--fg'); c.style.webkitTextFillColor = css('--fg'); }   /* a title drawn as particles: its letters are see-through */
    const w = el.offsetWidth || el.getBoundingClientRect().width, h = el.offsetHeight || el.getBoundingClientRect().height, r = el.getBoundingClientRect();
    for (const [k, v] of [['position', 'absolute'], ['left', '0'], ['top', '0'], ['right', 'auto'], ['bottom', 'auto'], ['margin', '0'], ['width', w + 'px'], ['height', h + 'px'], ['max-width', 'none'], ['box-sizing', 'border-box'], ['transform-origin', '0 0'], ['transform', `scale(${r.width / w}, ${r.height / h})`]]) c.style.setProperty(k, v);
    if (getComputedStyle(el).display.startsWith('inline')) c.style.whiteSpace = 'nowrap';
    c.setAttribute('aria-hidden', 'true'); c.setAttribute('inert', ''); return c; }

  const shard = (c0, r, s, mx, my, vx, vy, va) => { const b = D.createElement('div'); b.className = 'sms'; b.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;transform-origin:${mx}px ${my}px`;
    b.style.clipPath = `polygon(${s.map((v) => `${v[0].toFixed(1)}px ${v[1].toFixed(1)}px`).join(',')})`; b.append(c0.cloneNode(true)); G.box.append(b); G.sh.push({ b, x: 0, y: 0, my: r.top + my, vx, vy, a: 0, va, l: 1, n: 0 }); };

  /* cut it: a grid whose crossings have slipped, so no two shards are alike; each flies away from the blow */
  function shatter(p, hx, hy) { const el = p.el, r = el.getBoundingClientRect(), L0 = Math.max(0, -r.left), T0 = Math.max(0, -r.top), W = Math.min(r.width, innerWidth - r.left) - L0, H = Math.min(r.height, innerHeight - r.top) - T0; if (W < 1 || H < 1) return;   /* only what shows is cut: a tall picture goes on below */
    const cell = Math.max(26, Math.sqrt(W * H / 16)), nx = Math.max(1, Math.min(9, Math.round(W / cell))), ny = Math.max(1, Math.min(6, Math.round(H / cell))), c0 = freeze(el);
    const V = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V.push([L0 + (i + (i && i < nx ? rnd(-.34, .34) : 0)) * W / nx, T0 + (j + (j && j < ny ? rnd(-.34, .34) : 0)) * H / ny]);
    const at = (i, j) => V[j * (nx + 1) + i];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], tri = Math.random() < .55 ? (Math.random() < .5 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]) : [q];
      for (const s of tri) { const mx = s.reduce((a, v) => a + v[0], 0) / s.length, my = s.reduce((a, v) => a + v[1], 0) / s.length, dx = r.left + mx - hx, dy = r.top + my - hy, d = Math.hypot(dx, dy) || 1, f = Math.max(1.2, 7 - d / 45);
        shard(c0, r, s, mx, my, dx / d * f * rnd(.6, 1.2) + rnd(-1, 1), dy / d * f * .7 - rnd(2, 6), rnd(-7, 7)); } }
    while (G.sh.length > 260) G.sh.shift().b.remove();   /* a phone keeps up */ }

  /* ---------- a blow: everything within reach of it takes one hit ---------- */
  const reach = () => (innerWidth < 760 ? 46 : 62);
  function star(x, y, R) { const n = 7 + (Math.random() * 4 | 0), arms = [], a0 = rnd(0, 6.3); for (let i = 0; i < n; i++) { let a = a0 + i / n * 6.283 + rnd(-.2, .2), px = 0, py = 0; const L = R * rnd(.6, 1.5), m = [[0, 0]]; for (let k = 1; k <= 4; k++) { a += rnd(-.28, .28); px += Math.cos(a) * L / 4; py += Math.sin(a) * L / 4; m.push([px, py]); } arms.push(m); }
    for (const q of [.32, .62]) arms.forEach((m, i) => { if (Math.random() < .3) return; const o = arms[(i + 1) % n], k = Math.round(q * 4); arms.length < 40 && arms.push([m[k] || m[1], o[k] || o[1]]); });
    return { x, y, arms, t: 0 }; }
  /* ---------- what each thing leaves in the glass, for good (until the page comes back): stamped once onto a layer of its own, G.dm ----------
     gloves: a round dent with rings. hammer: a crushed middle and long cracks. flame: soot, blisters, embers that cool. bomb: a burnt crater.
     laser: a clean cut that glows, then cools. machine gun: small holes with a frosted rim */
  const bare = (x, y) => G.holes.some((h) => inside(h.p, x, y));   /* no glass there any more */
  const crack = (d, arms, w = 1, a = .85) => { d.globalAlpha = a * .55; d.strokeStyle = '#000'; d.lineWidth = w + 1.5; arms.forEach((m) => line(d, m)); d.globalAlpha = a; d.strokeStyle = '#fff'; d.lineWidth = w; arms.forEach((m) => line(d, m)); };
  const soot = (d, x, y, R, a, c = '0,0,0') => { const g = d.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.5, `rgba(${c},${a * .55})`); g.addColorStop(1, `rgba(${c},0)`); d.globalAlpha = 1; d.fillStyle = g; d.fillRect(x - R, y - R, R * 2, R * 2); };
  const ember = (x, y, R, l) => { G.glow.push({ x, y, R, l, t: 0, f: rnd(0, 6) }); if (G.glow.length > 90) G.glow.shift(); };
  const MARK = {
    gloves(d, R) { const q = R * .62, g = d.createLinearGradient(-q, -q, q, q); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(.5, 'rgba(0,0,0,.08)'); g.addColorStop(1, 'rgba(255,255,255,.3)'); d.fillStyle = g; d.beginPath(); d.arc(0, 0, q, 0, 6.284); d.fill();
      const arms = []; for (const k of [.42, .72, 1]) for (let a = rnd(0, 1), e = a + 6; a < e;) { const w = rnd(.5, 1.3), m = []; for (let i = 0; i <= 5; i++) { const b = a + w * i / 5, z = q * k * rnd(.96, 1.04); m.push([Math.cos(b) * z, Math.sin(b) * z]); } arms.push(m); a += w + rnd(.12, .4); }
      for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + rnd(-.2, .2), z = q * rnd(1.05, 1.45); arms.push([[Math.cos(a) * q * .42, Math.sin(a) * q * .42], [Math.cos(a + .05) * z, Math.sin(a + .05) * z]]); } crack(d, arms, .9, .7); },
    hammer(d, R) { crack(d, star(0, 0, R * 1.5).arms, 1.3, .9); crack(d, star(0, 0, R * .7).arms, .8, .7); for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), z = Math.sqrt(Math.random()) * R * .34, x = Math.cos(a) * z, y = Math.sin(a) * z, k = rnd(3, 8); d.globalAlpha = rnd(.25, .8); d.fillStyle = i % 4 ? '#fff' : '#000'; d.beginPath(); d.moveTo(x + rnd(-k, k), y - k); d.lineTo(x + k, y + rnd(-k, k)); d.lineTo(x - k, y + rnd(0, k)); d.fill(); } },
    bomb(d, R) { soot(d, 0, 0, R * 1.7, .8, '122,74,44'); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + rnd(-.12, .12), L = R * rnd(.9, 1.75), w = rnd(.04, .1), g = d.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L); g.addColorStop(.2, 'rgba(0,0,0,.95)'); g.addColorStop(1, 'rgba(20,12,8,0)'); d.globalAlpha = 1; d.fillStyle = g; d.beginPath(); d.moveTo(0, 0); d.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L); d.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L); d.fill(); }
      crack(d, star(0, 0, R * 1.15).arms, 1, .45); soot(d, 0, 0, R * .9, 1); soot(d, 0, 0, R * .6, 1); for (let i = 0; i < 16; i++) { const a = rnd(0, 6.28), z = R * rnd(.8, 1.7); d.save(); d.translate(Math.cos(a) * z, Math.sin(a) * z); d.scale(.6, .6); MARK.mg(d); d.restore(); } },
    mg(d) { const h = rnd(3, 4.4); d.globalAlpha = .5; d.fillStyle = '#fff'; d.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, z = h * rnd(1.7, 2.7); d.lineTo(Math.cos(a) * z, Math.sin(a) * z); } d.fill(); const arms = []; for (let i = 0, n = rnd(4, 8) | 0; i < n; i++) { const a = rnd(0, 6.28), z = rnd(9, 20); arms.push([[Math.cos(a) * h, Math.sin(a) * h], [Math.cos(a + rnd(-.2, .2)) * z, Math.sin(a + rnd(-.2, .2)) * z]]); } crack(d, arms, .7, .75); d.globalAlpha = 1; d.fillStyle = '#000'; d.beginPath(); d.arc(0, 0, h, 0, 6.284); d.fill(); } };
  function mark(n, x, y, R) { if (bare(x, y)) return; const d = G.dm; d.save(); d.lineCap = 'round'; d.translate(x, y); d.rotate(n === 'gloves' ? 0 : rnd(0, 6.28)); MARK[n](d, R); d.restore(); }
  /* fire on the glass: a brown stain first, black where it stays, now and then a blister; it glows for a while after */
  function scorch(x, y, R, a) { if (bare(x, y)) return; const d = G.dm; d.save(); soot(d, x + rnd(-R, R) * .5, y + rnd(-R, R) * .5 - R * .15, R * rnd(.7, 1.2), a, '128,76,44'); soot(d, x + rnd(-R, R) * .22, y + rnd(-R, R) * .22, R * rnd(.35, .6), a * 1.6); if (Math.random() < a * 1.1) { d.globalAlpha = .4; d.strokeStyle = '#d8b79a'; d.lineWidth = .8; d.beginPath(); d.arc(x + rnd(-R, R) * .6, y + rnd(-R, R) * .6, rnd(1.5, 5), 0, 6.284); d.stroke(); } d.restore(); }
  /* the ground jumps: every piece hops as the wave gets to it */
  function quake(x, y, f) { for (const p of G.ps) { if (p.dead || p.ci >= 0 || !p.el.animate) continue; const q = p.el.getBoundingClientRect(), d = Math.hypot(q.left + q.width / 2 - x, q.top + q.height / 2 - y), h = f * Math.max(.2, 1 - d / 1100); p.el.animate([{ translate: '0 0' }, { translate: `${rnd(-h, h).toFixed(1)}px ${(-h).toFixed(1)}px`, offset: .3 }, { translate: `0 ${(h * .35).toFixed(1)}px`, offset: .65 }, { translate: '0 0' }], { duration: 380, delay: d / 2.6, easing: 'ease-out', composite: 'add' }); }
    G.cv.animate([{ translate: '0 0' }, { translate: `${-f * .4}px ${f * .5}px` }, { translate: `${f * .3}px ${-f * .3}px` }, { translate: '0 0' }], { duration: 260 }); }
  function paintDamage(c, dt) { c.globalAlpha = 1; c.drawImage(G.dm.canvas, 0, 0, innerWidth, innerHeight); if (!G.glow.length) return; c.globalCompositeOperation = 'lighter'; G.glow = G.glow.filter((g) => { g.t += dt; const k = 1 - g.t / g.l; if (k <= 0) return false; c.globalAlpha = k * k * (.75 + .25 * Math.sin(g.t * 9 + g.f)); c.drawImage(dot(k > .75 ? 'gold' : 'red'), g.x - g.R, g.y - g.R, g.R * 2, g.R * 2); return true; }); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
  const ground = () => { for (const e of [D.getElementById('win'), body]) if (e) { const c = getComputedStyle(e).backgroundColor; if (c !== 'rgba(0, 0, 0, 0)') return c; } return '#111'; };   /* the colour the page stands on */
  const vis = (r) => { const left = Math.max(0, r.left), top = Math.max(0, r.top), right = Math.min(innerWidth, r.right), bottom = Math.min(innerHeight, r.bottom); return { left, top, right, bottom, width: right - left, height: bottom - top }; };
  /* gone: hidden, with whatever else draws it (the titles made of dots are a canvas of their own) */
  const gone = (p) => { p.el.setAttribute('data-smashed', ''); if (p.back) for (const q of G.ps) if (!q.dead && p.el.contains(q.el)) { q.dead = true; }   /* what still stood on it goes with it */
    if (p.el.matches('h1.dotted, h2.dotted, h3.dotted, .c-head.dotted, .vo-h')) { const c = D.querySelector('.arc-dots, .dotfly'); if (c) { c.setAttribute('data-smashed', ''); G.also.push(c); } }
    if (p.el.matches('.vo-plate')) { const c = D.querySelector('.sandcv'); if (c) { c.setAttribute('data-smashed', ''); G.also.push(c); } } };
  const near = (r, x, y) => Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
  function blow(x, y, k = 1, dmg = 1, far = 0) { if (!G || G.end) return; const R = reach() * k, W = G.w; G.rings.push({ x, y, t: 0, R: R * 1.5, k: W, a: rnd(0, 6) }); mark(W, x, y, R); if (W !== 'gloves') quake(x, y, W === 'bomb' ? 15 : 9); snd(80, .2, .1, 'sine'); snd(190, .07, .05, 'square');
    if (navigator.vibrate) try { navigator.vibrate(18 * dmg); } catch (e) {}
    let n = 0; for (const p of G.ps) { if (p.dead) continue; const r = p.el.getBoundingClientRect(), d = near(r, x, y), h = d <= R ? dmg : d <= R * far ? 1 : 0; if (!h) { nudge(p, r, x, y, R); continue; }
      n++; if ((p.hp -= h) > 0) { shake(p.el); snd(1500 + rnd(0, 500), .05, .03, 'triangle'); }
      else kill(p, x, y); }
    if (n) for (let i = 0; i < 3; i++) setTimeout(() => snd(rnd(1700, 3600), .07, .02, 'triangle'), i * 45 + 20);
    tally(n, x, y); }
  /* after anything broke: what he says about it, and the end once nothing is left */
  function tally(n, x, y) { if (!G || G.end) return; const left = G.ps.filter((p) => !p.dead).length; if (n && Math.random() < .28 && left > 1) G.rig.say(pick(T.hit), 800);
    if (!G.half && left <= G.ps.length / 2) { G.half = 1; G.rig.say(T.half, 1300); } if (left === 1 && !G.one) { G.one = 1; G.rig.say(T.last, 1300); }
    if (!left) { strain(); if (!G.doom) finale(x, y); } }
  function kill(p, x, y) { p.dead = true; const r = vis(p.el.getBoundingClientRect());
    if (p.ci >= 0) { const d = r.left + r.width / 2 - x; __kDOTS.burst(p.ci, Math.sign(d || 1) * rnd(4, 14), rnd(-22, -4)); gone(p); return; }
    shatter(p, x, y); gone(p);
    const c = css('--fg') || '#fff', n = Math.min(60, r.width * r.height / 260); KDust.spray(Array.from({ length: n }, () => ({ x: rnd(r.left, r.right), y: rnd(r.top, r.bottom), a: .55, c, s: 1.5, l: 1, k: rnd(0, 6), v: rnd(.012, .03), dl: rnd(0, 8), vx: rnd(-1.6, 1.6), vy: rnd(-2, .4), wx: rnd(-.3, .3), wy: rnd(-.5, .2) }))); }
  const shake = (el) => el.animate && el.animate([{ translate: '0 0' }, { translate: '-5px 3px' }, { translate: '4px -3px' }, { translate: '-2px 1px' }, { translate: '0 0' }], { duration: 260 });
  const nudge = (p, r, x, y, R) => { const dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y, d = Math.hypot(dx, dy) || 1; if (d > R * 5 || p.ci >= 0 || !p.el.animate) return; const f = 9 * (1 - d / (R * 5)); p.el.animate([{ translate: '0 0' }, { translate: `${(dx / d * f).toFixed(1)}px ${(dy / d * f).toFixed(1)}px` }, { translate: '0 0' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' }); };

  /* he winds up, and the blow lands when his fists (or the hammer, or the throw) do */
  function strike(x, y) { const w = WP[G ? G.w : 0]; if (!G || G.end || w.flow || G.t < G.cool) return false; G.cool = G.t + w.cool; const g = G, name = G.w, aimed = x != null; if (!aimed && w.range) { const q = seek(w.range); x = q.x; y = q.y; }
    if (name === 'gloves' && x == null) { const a = G.rig.at(); x = a.x + G.dir * a.u * w.off[0]; y = a.y - a.u * w.off[1]; }
    if (x == null) G.rig.face(G.dir); else { G.rig.aim(x, y); }
    G.rig.act(w.act); if (name === 'hammer') setTimeout(() => G === g && gust(900, 260, .03, .22), 130); if (name === 'gloves') gust(1500, 500, .03, .13); if (name === 'saber') { snd(190, .3, .05, 'sawtooth'); gust(700, 2400, .04, .2); }
    setTimeout(() => { if (G !== g || G.end) return; const a = G.rig.at(), o = w.off || [.75, 1.35]; if (name === 'bomb') { lob(x, y); return; }
      if (x == null) { x = a.x + G.dir * a.u * o[0]; y = a.y - a.u * o[1]; } if (name === 'hammer') { snd(520, .16, .04, 'triangle'); snd(48, .35, .12, 'sine'); } if (name === 'saber') slash(x, y); else { blow(x, y, w.reach, w.dmg); if (name === 'hammer') hurt(x, y, .26); } }, w.lag * 1000); return true; }

  /* with the keys there is no pointer to aim with: the nearest piece on the side he faces, else the nearest one, else straight ahead */
  function seek(range) { const a = G.rig.at(), ox = a.x, oy = a.y - 1.7 * a.u, R = range * a.u; let best = null, bd = 1e9;
    for (const p of G.ps) { if (p.dead || p.burn != null) continue; const r = p.el.getBoundingClientRect(), x = Math.min(innerWidth - 8, Math.max(8, r.left + r.width / 2)), y = Math.min(innerHeight - 8, Math.max(8, r.top + r.height / 2)), dx = x - ox, d = Math.hypot(dx, y - oy);
      if (d > R) continue; const s = d * (dx * G.dir < 0 ? 2.6 : 1) * (p === G.mark ? .5 : 1); if (s < bd) { bd = s; best = p; best.at = { x, y }; } }
    G.mark = best; return best ? best.at : { x: ox + G.dir * Math.min(R * .7, innerWidth * .4), y: oy }; }

  /* ---------- sparks, flames and smoke: soft round sprites, light added to light ---------- */
  const DOT = {}; const dot = (k) => { if (DOT[k]) return DOT[k]; const c = D.createElement('canvas'), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); c.width = c.height = 64;
    const [a, b] = { white: ['255,244,205', '255,190,70'], gold: ['255,196,64', '255,120,20'], red: ['255,106,24', '200,30,10'], smoke: ['92,90,92', '70,70,74'] }[k]; r.addColorStop(0, `rgba(${a},.95)`); r.addColorStop(.45, `rgba(${b},.5)`); r.addColorStop(1, `rgba(${b},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (DOT[k] = c); };
  const puff = (x, y, vx, vy, s, life, k = 'fire', grow = 1.6) => { if (G.fx.length < (innerWidth < 760 ? 260 : 460)) G.fx.push({ x, y, vx, vy, s, l: 1, v: 1 / life, k, grow }); };
  function paintFx(c, dt) { G.fx = G.fx.filter((p) => (p.l -= p.v * dt) > 0); if (!G.fx.length) return;
    for (const pass of [0, 1]) { c.globalCompositeOperation = pass ? 'lighter' : 'source-over'; for (const p of G.fx) { const smoke = p.k === 'smoke' || (p.k === 'fire' && p.l < .22); if (smoke === !!pass) continue;
      if (!pass || p.k === 'smoke') { p.vy -= 60 * dt; } const s = p.s * (1 + (1 - p.l) * p.grow); c.globalAlpha = smoke ? Math.min(.34, p.l * 1.4) : Math.min(1, p.l * 1.8) * (p.k === 'spark' ? 1 : .8);
      c.drawImage(dot(smoke ? 'smoke' : p.k === 'spark' ? 'white' : p.l > .72 ? 'white' : p.l > .45 ? 'gold' : 'red'), p.x - s, p.y - s, s * 2, s * 2); } }
    for (const p of G.fx) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'spark') p.vy += 900 * dt; else { p.vx *= 1 - 1.2 * dt; p.vy *= 1 - 1.2 * dt; } }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }

  /* ---------- the flamethrower: a stream from the nozzle. What it reaches heats up, catches fire, chars and falls to ash; a fire can jump ---------- */
  function flame(f, dt) { const m = G.rig.tip(), a = G.rig.at(), dx = f.x - m.x, dy = f.y - m.y, d = Math.hypot(dx, dy) || 1, L = Math.min(WP.flame.range * a.u, d + reach() * .7), ux = dx / d, uy = dy / d;
    G.puffs = (G.puffs || 0) + dt * (innerWidth < 760 ? 95 : 150); while (G.puffs > 1) { G.puffs--; const life = rnd(.38, .6), sp = L / life * rnd(.75, 1.25) * 1.25, w = rnd(-.13, .13); puff(m.x + ux * rnd(0, 12), m.y + uy * rnd(0, 12), (ux - uy * w) * sp, (uy + ux * w) * sp, rnd(6, 11), life, 'fire', 3.2); }
    if (G.t > (G.hiss || 0)) { G.hiss = G.t + .16; gust(420, 1100, .05, .34); }
    if (d <= L + 4) { if (G.t > (G.sot || 0)) { G.sot = G.t + .07; scorch(f.x, f.y, reach() * .85, .26); } if (Math.random() < dt * 16) ember(f.x + rnd(-1, 1) * reach() * .55, f.y + rnd(-1, 1) * reach() * .55, rnd(8, 24), rnd(.9, 2.2)); char(f.x, f.y, dt); } if (G.end) return;   /* the spot he holds it on */
    if (G.end) return; for (const p of G.ps) { if (p.dead || p.burn != null) continue; const r = p.el.getBoundingClientRect(); let hit = false; for (let i = 1; i <= 7 && !hit; i++) { const q = i / 7; hit = near(r, m.x + ux * L * q, m.y + uy * L * q) < 6 + reach() * .5 * q; }
      if (hit && (p.heat = (p.heat || 0) + dt) > .12 + .14 * p.hp) light(p); } }
  function light(p) { p.burn = 0; p.len = .55 + .3 * p.hp; gust(300, 700, .03, .3); if (p.ci < 0 && p.el.animate) p.an = p.el.animate([{ filter: 'none' }, { filter: 'sepia(1) brightness(.55)', offset: .4 }, { filter: 'sepia(1) brightness(.12)' }], { duration: p.len * 1000, fill: 'forwards' }); }
  function burning(dt) { let n = 0, lx = 0, ly = 0; for (const p of G.ps) { if (p.dead || p.burn == null) continue; p.burn += dt; const r = p.el.getBoundingClientRect(), x0 = Math.max(0, r.left), x1 = Math.min(innerWidth, r.right), y1 = Math.min(innerHeight, r.bottom), k = p.burn / p.len;
      p.pf = (p.pf || 0) + dt * Math.min(110, 26 + (x1 - x0) * .3); while (p.pf > 1) { p.pf--; puff(rnd(x0, x1), rnd(Math.max(0, r.top), y1), rnd(-14, 14), rnd(-120, -40), rnd(5, 12) * (p.ci >= 0 ? .8 : 1), rnd(.35, .7), 'fire', .9); }
      if (!p.jump && k > .55) { p.jump = 1; for (const q of G.ps) { if (q === p || q.dead || q.burn != null) continue; const s = q.el.getBoundingClientRect(), g = Math.hypot(Math.max(s.left - r.right, r.left - s.right, 0), Math.max(s.top - r.bottom, r.top - s.bottom, 0)); if (g < 26 && Math.random() < .3) light(q); } }
      if (k >= 1) { ash(p, r); n++; lx = r.left + r.width / 2; ly = r.top + r.height / 2; } }
    if (n) tally(n, lx, ly); }
  function ash(p, r) { p.dead = true; snd(rnd(120, 200), .16, .03, 'triangle'); if (p.ci >= 0) __kDOTS.burst(p.ci, rnd(-4, 4), rnd(-10, -2)); else if (p.el.textContent.trim() && r.width * r.height < 5e4) KDust.off(p.el, true);
    if (p.ci < 0) { r = vis(r); for (let i = 0, m = Math.min(16, 3 + r.width * r.height / 5e3); i < m; i++) { const x = rnd(r.left, r.right), y = rnd(r.top, r.bottom); scorch(x, y, 30, .16); if (i % 2) ember(x, y, rnd(5, 14), rnd(.8, 2)); } const n = Math.min(420, r.width * r.height / 60), c = ['#ff9a3c', '#d6532a', '#8a8580', '#5d5a58', '#3c3a3a']; KDust.spray(Array.from({ length: n }, () => ({ x: rnd(r.left, r.right), y: rnd(r.top, r.bottom), a: .9, c: pick(c), s: rnd(1.4, 2.8), l: 1, k: rnd(0, 6), v: rnd(.009, .022), dl: rnd(0, 10), vx: rnd(-.6, .6), vy: rnd(-.8, .8), wx: rnd(-.8, .8), wy: rnd(-1.8, -.3) }))); }
    if (p.an) { p.an.cancel(); p.an = null; } gone(p); }

  /* ---------- bombs: they fly in an arc and go off where they land; close by everything goes, a little further out it cracks ---------- */
  function lob(x, y) { const m = G.rig.tip(), g = G; G.rig.load(false); setTimeout(() => G === g && G.rig.load(true), 420); G.bombs.push({ x0: m.x, y0: m.y, x, y, t: 0, T: Math.min(.8, .34 + Math.hypot(x - m.x, y - m.y) / 1500), h: 70 + Math.hypot(x - m.x, y - m.y) * .22 }); snd(1500, .42, .025, 'sine'); }
  function fly(c, dt) { const go = []; G.bombs = G.bombs.filter((b) => { b.t += dt; const k = Math.min(1, b.t / b.T), x = b.x0 + (b.x - b.x0) * k, y = b.y0 + (b.y - b.y0) * k - b.h * 4 * k * (1 - k), r = G.rig.at().u * .27; if (k >= 1) { go.push(b); return false; }
      const a = k * 9, fx = x + Math.sin(a) * r * 1.5, fy = y - Math.cos(a) * r * 1.5; c.lineCap = 'round'; c.strokeStyle = '#d9c9a3'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + Math.sin(a) * r, y - Math.cos(a) * r); c.lineTo(fx, fy); c.stroke();
      c.fillStyle = '#2a2d35'; c.beginPath(); c.arc(x, y, r, 0, 6.284); c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#8d95a3'; c.beginPath(); c.arc(x - r * .35, y - r * .4, r * .2, 0, 6.284); c.fill(); puff(fx, fy, rnd(-60, 60), rnd(-60, 20), rnd(3, 6), .25, 'spark', 0); return true; });
    for (const b of go) boom(b.x, b.y); }
  function boom(x, y) { const n = innerWidth < 760 ? 34 : 60, R = reach() * 1.7; for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(40, 520); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(10, 26), rnd(.35, .8), 'fire', 1.4); } for (let i = 0; i < 16; i++) { const a = rnd(0, 6.28), v = rnd(260, 760); puff(x, y, Math.cos(a) * v, Math.sin(a) * v - 160, rnd(2, 5), rnd(.5, 1), 'spark', 0); }
    G.flash = { x, y, t: 0, R: R * 2.4 }; for (let i = 0; i < 9; i++) { const a = rnd(0, 6.28), z = R * rnd(.1, .7); ember(x + Math.cos(a) * z, y + Math.sin(a) * z, rnd(12, 34), rnd(1.4, 3)); } for (let i = 0; i < 12; i++) puff(x + rnd(-R, R) * .5, y + rnd(-R, R) * .4, rnd(-50, 50), rnd(-70, 0), rnd(18, 34), rnd(1.1, 2), 'smoke', 1.8); gust(900, 60, .32, .9); snd(46, .7, .2, 'sine'); snd(90, .3, .12, 'square'); blow(x, y, 1.7, 3, 1.9); hurt(x, y, .36, true); }

  /* ---------- the glass itself: a few blows of the hammer or bombs on one spot, and it cracks further and further, and then that part of
     the screen shatters: its pieces fall, whatever stood there goes with it, and the sand of the void shows through the hole ---------- */
  function hurt(x, y, a, hot) { const R = reach() * 1.5; if (!G || G.end || G.holes.some((h) => inside(h.p, x, y))) return; x = Math.min(innerWidth, Math.max(0, x)); y = Math.min(innerHeight, Math.max(0, y));
    let q = null, bd = R; for (const o of G.spots) { const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; q = o; } } if (!q) { q = { x, y, d: 0, n: 0, cr: [], seen: -9 }; G.spots.push(q); if (G.spots.length > 14) G.spots.shift(); }
    q.d += a; if (hot) q.seen = G.t; const n = Math.min(4, Math.floor(q.d * 5)); while (q.n < n) { q.n++; q.cr.push(star(q.x + rnd(-8, 8), q.y + rnd(-8, 8), R * (.35 + .25 * q.n))); snd(rnd(1900, 3400), .07, .035, 'triangle'); snd(rnd(300, 480), .05, .03, 'square'); }
    if (q.d >= 1) { G.spots.splice(G.spots.indexOf(q), 1); breakGlass(q.x, q.y); } }
  const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  function breakGlass(x, y) { const R = reach() * 2.3, N = 13, a0 = rnd(0, 6), rim = [], mid = []; for (let i = 0; i < N; i++) { const a = a0 + (i + rnd(-.3, .3)) / N * 6.283, r = R * rnd(.72, 1.12); rim.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); mid.push([x + Math.cos(a + .2) * r * rnd(.4, .6), y + Math.sin(a + .2) * r * rnd(.4, .6)]); }
    const h = { x, y, R, p: rim, t: 0, sh: [], out: rim.map((v, i) => { const dx = v[0] - x, dy = v[1] - y, k = rnd(.12, .5) * (i % 2 ? 1 : .3), b = rnd(-.25, .25); return [v, [v[0] + (dx - dy * b) * k, v[1] + (dy + dx * b) * k]]; }), stars: Array.from({ length: 26 }, () => [x + rnd(-R, R), y + rnd(-R, R), rnd(.6, 1.8), rnd(.3, .9)]) };
    const add = (...v) => { const cx = (v[0][0] + v[1][0] + v[2][0]) / 3, cy = (v[0][1] + v[1][1] + v[2][1]) / 3; h.sh.push({ s: v.map((q) => [q[0] - cx, q[1] - cy]), x: cx, y: cy, vx: (cx - x) * rnd(.6, 2), vy: (cy - y) * rnd(.4, 1.2) - rnd(20, 130), a: 0, va: rnd(-5, 5), dl: rnd(0, .12), o: rnd(.03, .16) }); };
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; add([x, y], mid[i], mid[j]); add(mid[i], rim[i], rim[j]); add(mid[i], rim[j], mid[j]); }
    G.holes.push(h); wallIn(rim); G.flash = G.flash || { x, y, t: .3, R: R * 1.5 }; G.rings.push({ x, y, t: 0, R: R * 1.6 }); for (let i = 0; i < 18; i++) puff(x + rnd(-R, R) * .6, y + rnd(-R, R) * .6, rnd(-220, 220), rnd(-320, 40), rnd(1.5, 3.5), rnd(.3, .8), 'spark', 0);
    snd(55, .7, .16, 'sine'); gust(5200, 900, .12, .5); const g = G; for (let i = 0; i < 8; i++) setTimeout(() => G === g && snd(rnd(1500, 4200), .09, .03, 'triangle'), i * 55); if (navigator.vibrate) try { navigator.vibrate([30, 30, 60]); } catch (e) {}
    /* most of it over the hole: it falls too */
    const l = under(rim, 7); l.forEach((p) => { if (p.an) { p.an.cancel(); p.an = null; } if (!p.dead) kill(p, x, y); }); G.rig.say(pick(T.hit), 800); tally(l.length, x, y); }
  /* the pieces that stand on a part of the glass: at least so many of fifteen points of each lie in it */
  const under = (poly, k) => G.ps.filter((p) => { if (p.dead) return false; const r = vis(p.el.getBoundingClientRect()); let n = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) if (inside(poly, r.left + r.width * (i + .5) / 5, r.top + r.height * (j + .5) / 3)) n++; return n >= k; });

  /* ---------- fire does not crack the glass, it burns through it: held on one spot it chars, then a hole opens there and eats its way outwards
     for as long as the fire stays on it, its edge glowing ---------- */
  function char(x, y, dt) { const R = reach(); for (const h of G.holes) if (h.burn && Math.hypot(h.x - x, h.y - y) < h.R * h.k + R * .5) { h.to = Math.min(2.6, h.to + dt * .55); h.hot = G.t; return; } if (bare(x, y)) return;
    let q = G.chars.find((o) => Math.hypot(o.x - x, o.y - y) < R * .8); if (!q) { q = { x, y, d: 0 }; G.chars.push(q); if (G.chars.length > 14) G.chars.shift(); } q.d += dt / 1.8; if (q.d < 1) return;
    G.chars.splice(G.chars.indexOf(q), 1); const N = 44, a = rnd(0, 6), b = rnd(0, 6); G.holes.push({ burn: true, x: q.x, y: q.y, R: R * .95, k: .05, to: 1, hot: G.t, t: 0, sh: [], out: [], p: [], rr: Array.from({ length: N }, (_, i) => { const w = i / N * 6.283; return 1 + .1 * Math.sin(w * 3 + a) + .07 * Math.sin(w * 7 + b) + rnd(-.05, .05); }), stars: Array.from({ length: 60 }, () => [q.x + rnd(-2.8, 2.8) * R, q.y + rnd(-2.8, 2.8) * R, rnd(.6, 1.8), rnd(.3, .9)]) }); gust(260, 900, .09, .7); }
  function eat(h, dt) { const grow = h.to - h.k > .02; h.k += (h.to - h.k) * (1 - Math.exp(-dt * 2.2)); h.p = h.rr.map((q, i) => { const w = i / h.rr.length * 6.283, z = h.R * h.k * q; return [h.x + Math.cos(w) * z, h.y + Math.sin(w) * z]; });
    if (grow || G.t - h.hot < 1.2) { const v = pick(h.p); if (Math.random() < dt * 40) puff(v[0], v[1], rnd(-12, 12), rnd(-70, -20), rnd(5, 11), rnd(.3, .6), 'fire', .8); if (Math.random() < dt * 14) puff(v[0], v[1], rnd(-20, 20), rnd(-60, -20), rnd(10, 18), rnd(.8, 1.4), 'smoke', 1.6); }
    if (grow && G.t > (h.due || 0)) { h.due = G.t + .2; wallIn(h.p); const l = under(h.p, 7); for (const p of l) if (!p.dead) ash(p, p.el.getBoundingClientRect()); if (l.length) tally(l.length, h.x, h.y); } }

  /* ---------- the sand runs out: over the lower edge of every hole it trickles down the front of the screen and piles up at its foot. What has come to
     rest is drawn once into a sheet of its own (G.bed), so only the grains that still move cost anything. G.pile: how high it lies, per 2 px ---------- */
  const COL = 2, FEW = innerWidth < 760, MOVE = FEW ? 1500 : 3600, SHADE = () => (root.dataset.theme === 'light' ? ['#0d1a38', '#24365f', '#4f6189', '#a87b16'] : ['#f0f4ff', '#c9d2ea', '#8d98b8', '#f3cf7a']);
  const grain = (x, y, vx, vy) => { if (G.run.length < MOVE) G.run.push({ x, y, vx, vy, t: 0, c: Math.random() < .07 ? 3 : Math.random() * 3 | 0, s: rnd(.9, 1.7), m: rnd(.55, 1) }); };
  const open = (x, y) => { const i = x / CELL | 0, j = y / CELL | 0; return i >= 0 && j >= 0 && i < G.gw && j < G.gh && G.grid[j * G.gw + i] === 2; };
  /* the lower edge of a hole at x, looked for downwards from its middle; null where the hole goes on past the screen */
  const lip = (h, x) => { let y = h.y; if (!open(x, y)) return null; while (open(x, y)) y += CELL; return y < innerHeight - 4 ? y : null; };
  function leak(h, dt) { const w = (h.burn ? h.R * h.k : h.R) * .8; if (h.burn && h.k < .5) return; if (!h.jets) { h.jets = Array.from({ length: w > 90 ? 4 : 3 }, () => ({ o: rnd(-.85, .85), w: rnd(.02, .12), f: rnd(.5, 1) })); h.since = 0;
      for (let i = 0, n = Math.min(700, w * 5) * (FEW ? .5 : 1); i < n; i++) { const a = rnd(0, 6.283), q = Math.sqrt(Math.random()) * w, v = rnd(40, 420); grain(h.x + Math.cos(a) * q, h.y + Math.sin(a) * q, Math.cos(a) * v, Math.sin(a) * v - rnd(0, 160)); } }   /* the first of it bursts out */
    h.since += dt; h.owe = (h.owe || 0) + dt * (FEW ? .5 : 1) * w * (1 + 5 * Math.exp(-h.since / 5)); while (h.owe >= 1) { h.owe--; const j = pick(h.jets); if (Math.random() > j.f) continue; const x = h.x + w * (j.o + j.w * Math.sin(h.since * 1.3 + j.o * 9) + (Math.random() + Math.random() - 1) * (Math.random() < .2 ? .5 : .07)), y = lip(h, x); if (y != null) grain(x, y - rnd(0, 14), rnd(-14, 14), rnd(10, 60)); } }
  function rest(p) { const P = G.pile, n = P.length; let i = Math.max(0, Math.min(n - 1, p.x / COL | 0)); for (let k = 0; k < 60; k++) { const a = i ? P[i - 1] : 1e9, b = i < n - 1 ? P[i + 1] : 1e9, m = Math.min(a, b); if (P[i] - m < 1.5) break; i += a < b || (a === b && Math.random() < .5) ? -1 : 1; }
    if (P[i] > innerHeight * .2) return; P[i] += .85; const d = G.bed; d.globalAlpha = p.m; d.fillStyle = G.shade[p.c]; d.fillRect(i * COL + rnd(-.6, 1.2), innerHeight - P[i] - rnd(0, 1), p.s, p.s); }
  function paintSand(c, dt) { c.globalAlpha = 1; c.drawImage(G.bed.canvas, 0, 0, innerWidth, innerHeight); for (const h of G.holes) leak(h, dt); const H = innerHeight, P = G.pile, drag = Math.exp(-dt * 2.6), S = [[], [], [], []];
    G.run = G.run.filter((p) => { p.t += dt; p.vy += 1100 * p.m * dt; p.vx = p.vx * drag + rnd(-26, 26) * dt * 8; p.vy *= drag; p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < 0 || p.x > innerWidth) return false; if (p.t > .35 && open(p.x, p.y)) return false;   /* it runs into the next hole, and is gone */
      if (p.y >= H - P[Math.min(P.length - 1, p.x / COL | 0)] - 1) { rest(p); return false; } S[p.c].push(p); return true; });
    S.forEach((l, i) => { c.fillStyle = G.shade[i]; for (const p of l) { c.globalAlpha = p.m; c.fillRect(p.x, p.y, p.s, p.s + Math.min(3, p.vy * .005)); } }); c.globalAlpha = 1; }

  /* ---------- four parts gone, and the rest cannot hold. Small cut-outs do not count ---------- */
  const PARTS = 4, toVoid = () => window.KFly && !/(^|\/)void(\.html)?$/.test(location.pathname);
  const area = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] - p[i][0]) * (p[j][1] + p[i][1]); return Math.abs(a) / 2; };
  const parts = () => G.holes.filter((h) => (h.burn ? h.k > .85 : h.big != null ? h.big : (h.big = area(h.p) > reach() * reach() * 2.4))).length;
  function strain() { if (!toVoid()) return; const n = parts(); if (n === G.parts) return; G.parts = n; if (n === PARTS - 1) G.rig.say(T.near, 2200); if (n >= PARTS && !G.doom) { const h = G.holes[G.holes.length - 1]; G.doom = { t: G.t + .75, x: h.x, y: h.y }; G.rig.say(T.gone, 1500); snd(48, .9, .14, 'sine'); } }

  /* ---------- cuts right through the glass. Every cut is also drawn into a coarse grid, G.grid (cells of 5 px: 1 cut, 2 no glass left). What cannot be
     reached from the edge of the screen any more has been cut out, however many strokes that took, and falls as one piece with all that is on it ---------- */
  const CELL = 5;
  function wallIn(p) { const g = G.grid, W = G.gw, H = G.gh, xs = p.map((v) => v[0]), ys = p.map((v) => v[1]); for (let j = Math.max(0, Math.min(...ys) / CELL | 0); j <= Math.min(H - 1, Math.max(...ys) / CELL); j++) for (let i = Math.max(0, Math.min(...xs) / CELL | 0); i <= Math.min(W - 1, Math.max(...xs) / CELL); i++) if (inside(p, (i + .5) * CELL, (j + .5) * CELL)) g[j * W + i] = 2; }
  function groove(x0, y0, x1, y1) { const d = G.dm, g = G.grid, W = G.gw, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2) || 1; for (let k = 0; k <= n; k++) { const i = (x0 + (x1 - x0) * k / n) / CELL - .5 | 0, j = (y0 + (y1 - y0) * k / n) / CELL - .5 | 0; for (const [a, b] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) if (a >= 0 && b >= 0 && a < W && b < G.gh && !g[b * W + a]) g[b * W + a] = 1; }
    if (bare(x1, y1)) return; const l = Math.hypot(x1 - x0, y1 - y0) || 1, q = x1 >= x0 ? 1 : -1, nx = -(y1 - y0) / l * q, ny = (x1 - x0) / l * q; d.save(); d.lineCap = 'round'; for (const [w, col, al, o] of [[13, '#7a4526', .12, 0], [5, '#000', 1, 0], [1.2, '#fff', .75, 3.2]]) { d.globalAlpha = al; d.strokeStyle = col; d.lineWidth = w; line(d, [[x0 + nx * o, y0 + ny * o], [x1 + nx * o, y1 + ny * o]]); } d.restore(); }
  function enclosed() { const g = G.grid, W = G.gw, H = G.gh, seen = new Uint8Array(W * H), fill = (i0) => { const st = [i0], out = []; seen[i0] = 1; while (st.length) { const i = st.pop(), x = i % W; out.push(i); for (const n of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (n >= 0 && n < W * H && !seen[n] && !g[n]) { seen[n] = 1; st.push(n); } } return out; };
    for (let x = 0; x < W; x++) for (const i of [x, (H - 1) * W + x]) if (!seen[i] && !g[i]) fill(i); for (let y = 0; y < H; y++) for (const i of [y * W, y * W + W - 1]) if (!seen[i] && !g[i]) fill(i);
    for (let i = 0; i < W * H && !G.end; i++) if (!seen[i] && !g[i]) { const c = fill(i); if (c.length < 30) { for (const q of c) g[q] = 1; continue; } drop(outline(c, W)); for (const q of c) g[q] = 2; } }
  /* round a patch of cells, clockwise from its first one, then smoothed and pushed out to the middle of the cut */
  function outline(c, W) { const S = new Set(c), has = (x, y) => x >= 0 && x < W && S.has(y * W + x), x0 = c.reduce((a, b) => Math.min(a, b), 1e9), P = []; let x = x0 % W, y = x0 / W | 0, d = 0; const sx = x, sy = y;   /* d: 0 right 1 down 2 left 3 up, the patch on the right hand */
    do { P.push([x * CELL, y * CELL]); x += [1, 0, -1, 0][d]; y += [0, 1, 0, -1][d]; const ahead = [[x, y], [x - 1, y], [x - 1, y - 1], [x, y - 1]], right = ahead[d], left = ahead[(d + 3) % 4]; if (!has(...right)) d = (d + 1) % 4; else if (has(...left)) d = (d + 3) % 4; } while ((x !== sx || y !== sy || d) && P.length < 9000);
    const n = P.length, k = 3, Q = []; for (let i = 0; i < n; i += 2) { let a = 0, b = 0; for (let j = -k; j <= k; j++) { const v = P[(i + j + n) % n]; a += v[0]; b += v[1]; } Q.push([a / (2 * k + 1), b / (2 * k + 1)]); }
    return Q.map((v, i) => { const a = Q[(i + Q.length - 1) % Q.length], b = Q[(i + 1) % Q.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [v[0] + dy / l * 5, v[1] - dx / l * 5]; }); }
  function drop(p) { const xs = p.map((v) => v[0]), ys = p.map((v) => v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.max(w, h) / 2;
    /* the piece: the page as it looks there, cut to shape, with the marks that are on it */
    const b = D.createElement('div'), had = []; b.className = 'sms'; b.style.cssText = `left:${x0}px;top:${y0}px;width:${w}px;height:${h}px;overflow:hidden;background:${ground()};transform-origin:50% 50%`; b.style.clipPath = `polygon(${p.map((v) => `${(v[0] - x0).toFixed(1)}px ${(v[1] - y0).toFixed(1)}px`).join(',')})`;
    for (const q of [...G.ps].sort((a, z) => (z.back ? 1 : 0) - (a.back ? 1 : 0))) { if (q.dead || had.some((e) => e.contains(q.el))) continue; const r = q.el.getBoundingClientRect(); if (r.right < x0 || r.left > x1 || r.bottom < y0 || r.top > y1) continue; if (had.length > 60) break; had.push(q.el);
      const e = D.createElement('div'); e.style.cssText = `position:absolute;left:${r.left - x0}px;top:${r.top - y0}px;width:${r.width}px;height:${r.height}px`; const f = freeze(q.el); if (q.ci >= 0) { f.style.color = css('--fg'); f.style.webkitTextFillColor = css('--fg'); } e.append(f); b.append(e); }
    const m = D.createElement('canvas'), k = G.dm.canvas.width / innerWidth, d = m.getContext('2d'); m.width = Math.ceil(w * k); m.height = Math.ceil(h * k); m.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px`; d.drawImage(G.dm.canvas, -x0 * k, -y0 * k); d.scale(k, k); d.translate(-x0, -y0); d.lineJoin = 'round'; for (const [lw, col] of [[9, 'rgba(255,120,30,.35)'], [4, '#ffb45c'], [1.4, '#fff3d0']]) { d.strokeStyle = col; d.lineWidth = lw; line(d, [...p, p[0]]); } b.append(m);
    G.box.append(b); G.sh.push({ b, x: 0, y: 0, my: cy + h * .3, vx: rnd(-.5, .5), vy: -.4, a: 0, va: rnd(.25, .7) * (Math.random() < .5 ? -1 : 1), l: 1, n: 0 });
    G.fell = true; G.holes.push({ cut: true, x: cx, y: cy, R, p, t: 0, sh: [], out: [], stars: Array.from({ length: Math.min(160, 14 + w * h / 1500) }, () => [rnd(x0, x1), rnd(y0, y1), rnd(.6, 1.8), rnd(.3, .9)]) }); G.scar = G.scar.filter((q) => !inside(p, q.x, q.y)); G.glow = G.glow.filter((q) => !inside(p, q.x, q.y));
    const l = under(p, 7); for (const q of l) { if (q.an) { q.an.cancel(); q.an = null; } if (!q.dead) { q.dead = true; if (q.ci >= 0) __kDOTS.burst(q.ci, 0, 2); gone(q); } } snd(140, .35, .08, 'triangle'); gust(900, 200, .08, .5); const g = G; setTimeout(() => G === g && (snd(70, .35, .12, 'sine'), snd(rnd(1500, 2600), .1, .03, 'triangle')), 520); G.rig.say(pick(T.hit), 800); tally(l.length || 0, cx, cy); }
  /* the end of a stroke that nearly met its own beginning is taken as closed */
  function endCut() { const s = G.path; G.path = []; const n0 = G.holes.length; if (s.length > 3) { const e = s[s.length - 1]; let best = null, bd = 32; for (const q of s) { const d = Math.hypot(q[0] - e[0], q[1] - e[1]); if (e[2] - q[2] > 150 && d < bd) { bd = d; best = q; } } if (best) groove(e[0], e[1], best[0], best[1]); enclosed(); } if (G.end) return;
    const shut = G.fell || G.holes.length > n0; G.fell = false; let n = 0, x = 0, y = 0; for (const p of G.ps) { if (p.dead || !p.at) continue; if (!shut) { [x, y] = p.at; slice(p, p.el.getBoundingClientRect(), ...p.at); n++; } p.at = null; p.cut = p.rest = 0; } if (n) tally(n, x, y); }

  /* ---------- the laser sword: a long clean slash through whatever is there, down one way, back up the other ---------- */
  function slash(x, y) { if (!G || G.end) return; G.sl = !G.sl; const s = (G.dir || 1) * (G.sl ? 1 : -1), a = s * rnd(.55, .95), L = reach() * 2.1; x += rnd(-12, 12); y += rnd(-12, 12); const ca = Math.cos(a), sa = Math.sin(a), A = [x - ca * L, y - sa * L], B = [x + ca * L, y + sa * L]; G.swish.push({ A, B, t: 0, s });
    for (let i = 0; i < 14; i++) { const p = i / 14, q = (i + 1) / 14; groove(A[0] + (B[0] - A[0]) * p, A[1] + (B[1] - A[1]) * p, A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q); if (i % 2) ember(A[0] + (B[0] - A[0]) * p, A[1] + (B[1] - A[1]) * p, 9, rnd(.5, 1.1)); }
    for (let i = 0; i < 16; i++) { const p = rnd(0, 1); puff(A[0] + (B[0] - A[0]) * p, A[1] + (B[1] - A[1]) * p, ca * rnd(60, 300), rnd(-220, 60), rnd(1.5, 3.5), rnd(.2, .5), 'spark', 0); }
    snd(1900, .12, .03, 'sawtooth'); let n = 0; for (const p of G.ps) { if (p.dead) continue; const r = p.el.getBoundingClientRect(); let hit = null; for (let i = 0; i <= 24 && !hit; i++) { const u = A[0] + (B[0] - A[0]) * i / 24, v = A[1] + (B[1] - A[1]) * i / 24; if (near(r, u, v) < 10) hit = [u, v]; } if (!hit) continue; if ((p.hp -= 2) > 0) { shake(p.el); continue; } slice(p, r, hit[0], hit[1], a); n++; }
    enclosed(); G.fell = false; if (!G.end) tally(n, x, y); }
  function paintSwish(c, dt) { G.swish = G.swish.filter((w) => { w.t += dt / .28; if (w.t >= 1) return false; const { A, B, s } = w, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = B[0] - A[0], dy = B[1] - A[1], b = .2 * s * (1 - w.t); c.save(); c.globalCompositeOperation = 'lighter'; for (const [k, col] of [[1.15, 'rgba(38,84,235,.75)'], [.4, 'rgba(224,232,255,.9)']]) { c.globalAlpha = 1 - w.t; c.fillStyle = col; c.beginPath(); c.moveTo(...A); c.quadraticCurveTo(mx + dy * b * k, my - dx * b * k, ...B); c.quadraticCurveTo(mx - dy * .03 * k, my + dx * .03 * k, ...A); c.fill(); } c.restore(); return true; }); }

  function paintGlass(c, dt) { const bg = ground(), path = (p) => { c.beginPath(); p.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0], v[1])); c.closePath(); };
    for (const q of G.spots) { const hot = Math.max(0, 1 - (G.t - q.seen) / 1.6) * Math.min(1, q.d * 1.3); if (hot > .02) { const R = reach() * 1.7, r = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, R); r.addColorStop(0, `rgba(255,120,30,${(.5 * hot).toFixed(3)})`); r.addColorStop(1, 'rgba(255,60,0,0)'); c.globalAlpha = 1; c.fillStyle = r; c.fillRect(q.x - R, q.y - R, R * 2, R * 2); }
      c.lineCap = 'round'; for (const m of q.cr) { m.t += dt; const g = Math.min(1, m.t / .16); c.save(); c.translate(m.x, m.y); c.scale(g, g); c.globalAlpha = .4; c.strokeStyle = '#000'; c.lineWidth = 2.4; m.arms.forEach((a) => line(c, a)); c.globalAlpha = .6; c.strokeStyle = hot > .3 ? '#ffd9b0' : '#fff'; c.lineWidth = 1.1; m.arms.forEach((a) => line(c, a)); c.restore(); } }
    for (const h of G.holes) { if (!h.t) { G.rip.push({ x: h.x, y: h.y, t: 0 }); if (G.rip.length > 4) G.rip.shift(); } h.t += dt; if (h.burn) eat(h, dt); c.save(); path(h.p); c.globalAlpha = 1; c.fillStyle = '#02040b'; c.fill(); c.clip(); if (!sand(c, dt)) for (const s of ((c.fillStyle = '#e6edff'), h.stars)) { c.globalAlpha = s[3] * (.7 + .3 * Math.sin(h.t * 2 + s[0])); c.fillRect(s[0], s[1], s[2], s[2]); }
      path(h.p); c.globalAlpha = .55; c.strokeStyle = '#000'; c.lineWidth = 12; c.stroke(); c.restore();
      if (h.burn || h.cut) { const e = h.burn ? Math.max(0, 1 - Math.max(0, G.t - h.hot - .3) / 2.4) : Math.max(0, 1 - h.t / 2.2); path(h.p); c.lineJoin = 'round'; for (const [w, col, al] of h.burn ? [[13, '#1a0f09', .75], [6, '#000', .9], [7, '#ff5a14', .55 * e], [2.2, '#ffc46b', e]] : [[4, '#000', .8], [1.2, '#dfe6f5', .7], [7, '#ff7a1e', .5 * e], [2, '#fff0c4', e]]) { c.globalAlpha = al * (e < 1 || !h.burn ? 1 : .8 + .2 * Math.sin(h.t * 11)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } continue; }
      path(h.p); c.globalAlpha = .75; c.strokeStyle = '#dfe6f5'; c.lineWidth = 1.3; c.stroke(); c.globalAlpha = .5; for (const o of h.out) { c.strokeStyle = '#000'; c.lineWidth = 2.4; line(c, o); c.strokeStyle = '#fff'; c.lineWidth = 1; line(c, o); } }
    for (const h of G.holes) h.sh = h.sh.filter((s) => { if (h.t > s.dl) { s.vy += 1500 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.va * dt; } if (s.y > innerHeight + 90) return false; c.save(); c.translate(s.x, s.y); c.rotate(s.a); path(s.s); c.globalAlpha = 1; c.fillStyle = bg; c.fill(); c.globalAlpha = s.o; c.fillStyle = G.fg; c.fill(); c.globalAlpha = .5; c.strokeStyle = G.fg; c.lineWidth = 1; c.stroke(); c.restore(); return true; }); c.globalAlpha = 1; }

  /* ---------- the laser: a beam to where you point. What it rests on heats up and comes apart along the cut ---------- */
  function laser(f, dt) { const z = G.lz || (G.lz = { x: f.x, y: f.y }), px = z.x, py = z.y, k = 1 - Math.exp(-dt * 16); z.x += (f.x - z.x) * k; z.y += (f.y - z.y) * k; z.on = G.t; z.a = Math.hypot(z.x - px, z.y - py) > 1.5 ? Math.atan2(z.y - py, z.x - px) : z.a;
    if (z.go) { groove(px, py, z.x, z.y); if (Math.random() < dt * 9) ember(z.x, z.y + 4, rnd(5, 10), rnd(.6, 1.3)); }
    const l = G.path[G.path.length - 1], m = l ? Math.hypot(z.x - l[0], z.y - l[1]) : 9; if (m > 3) { G.path.push([z.x, z.y, (l ? l[2] : 0) + (l ? m : 0)]); if (G.t > (G.chk || 0)) { G.chk = G.t + .1; enclosed(); if (G.end) return; } }
    G.scar.push({ x: z.x, y: z.y, t: 0, b: !z.go }); z.go = true; if (Math.random() < dt * 60) puff(z.x, z.y, rnd(-220, 220), rnd(-320, 40), rnd(1.5, 3.5), rnd(.2, .5), 'spark', 0);
    if (G.t > (G.hum || 0)) { G.hum = G.t + .07; snd(rnd(780, 860), .1, .012, 'sawtooth'); snd(1640, .08, .008, 'sine'); }
    const slow = Math.hypot(z.x - px, z.y - py) < 45 * dt; let n = 0; for (const p of G.ps) { if (p.dead) continue; const r = p.el.getBoundingClientRect(); let hit = false; for (let i = 0; i <= 4 && !hit; i++) hit = near(r, px + (z.x - px) * i / 4, py + (z.y - py) * i / 4) < 9;
      if (!hit) continue; const need = .05 + .13 * p.hp; p.cut = (p.cut || 0) + dt; p.at = [z.x, z.y, z.a];
      /* resting on it breaks it at once; in passing it is only cut, and comes apart when the stroke ends (unless that closed a shape: then the shape falls and the rest stays) */
      if (slow && (p.rest = (p.rest || 0) + dt) > need) { slice(p, r, z.x, z.y, z.a); n++; } } if (n) tally(n, z.x, z.y); }
  const split = (q, x, y, a) => { const nx = -Math.sin(a), ny = Math.cos(a), out = [[], []], d = q.map((v) => (v[0] - x) * nx + (v[1] - y) * ny); q.forEach((v, i) => { const j = (i + 1) % q.length, w = q[j]; out[d[i] >= 0 ? 0 : 1].push(v); if (d[i] >= 0 !== d[j] >= 0) { const t = d[i] / (d[i] - d[j]), m = [v[0] + (w[0] - v[0]) * t, v[1] + (w[1] - v[1]) * t]; out[0].push(m); out[1].push(m); } }); return out.filter((o) => o.length > 2); };
  function slice(p, r, x, y, a) { p.dead = true; snd(2600, .12, .03, 'triangle'); snd(1300, .16, .02, 'sawtooth'); if (p.ci >= 0) { __kDOTS.burst(p.ci, rnd(-7, 7), rnd(-8, -2)); gone(p); return; }
    const W = r.width, H = r.height, c0 = freeze(p.el), q1 = vis(r), hx = q1.left - r.left + Math.min(q1.width * .8, Math.max(q1.width * .2, x - q1.left)), hy = q1.top - r.top + Math.min(q1.height * .8, Math.max(q1.height * .2, y - q1.top)), a0 = a == null ? rnd(-.5, .5) : a; const q0 = vis(r), l = q0.left - r.left, t = q0.top - r.top; let qs = split([[l, t], [l + q0.width, t], [l + q0.width, t + q0.height], [l, t + q0.height]], hx, hy, a0);
    if (p.hp > 1 || W > H * 4) qs = qs.flatMap((q) => split(q, hx + rnd(-.1, .1) * W, hy, a0 + 1.57 + rnd(-.4, .4)));
    for (const q of qs) { const mx = q.reduce((t, v) => t + v[0], 0) / q.length, my = q.reduce((t, v) => t + v[1], 0) / q.length; shard(c0, r, q, mx, my, Math.sign(mx - hx) * rnd(.6, 2.2), my < hy ? rnd(-3, -1.2) : rnd(-.6, .6), Math.sign(mx - hx) * rnd(.6, 2.6)); }
    for (let i = 0; i < 14; i++) { const t = rnd(-.5, .5) * Math.max(W, H); puff(Math.min(r.right, Math.max(r.left, r.left + hx + Math.cos(a0) * t)), Math.min(r.bottom, Math.max(r.top, r.top + hy + Math.sin(a0) * t)), rnd(-90, 90), rnd(-180, 20), rnd(2, 4.5), rnd(.3, .7), 'spark', 0); }
    gone(p); }
  function paintBeam(c, dt) { const S = G.scar; for (const q of S) q.t += dt; while (S.length && (S[0].t > 1.8 || S.length > 420)) S.shift();
    c.lineCap = 'round'; for (let i = 1; i < S.length; i++) { const p = S[i - 1], q = S[i]; if (q.b) continue; const l = 1 - q.t / 1.8; c.globalAlpha = l; c.strokeStyle = l > .7 ? '#fff0c4' : l > .4 ? '#ff9a3c' : '#a33a1c'; c.lineWidth = 1 + 2.2 * l; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); }
    const z = G.lz; if (z && G.fire && G.w === 'laser') { const m = G.rig.tip(), j = rnd(.8, 1.2); for (const [w, col, al] of [[14, '#46e0ff', .16], [6, '#46e0ff', .5], [2, '#ffffff', 1]]) { c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w * j; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(z.x, z.y); c.stroke(); } c.globalAlpha = .9; c.drawImage(dot('white'), z.x - 16 * j, z.y - 16 * j, 32 * j, 32 * j); }
    else if (z) { G.lz = null; } c.globalAlpha = 1; }

  /* ---------- the machine gun: a dozen shots a second, each lands a little off. Two in the same piece count as one hit ---------- */
  function shoot(f, dt) { G.due = Math.min(2, (G.due || 0) + dt * 13); let n = 0; while (G.due >= 1) { G.due--; const m = G.rig.tip(), d = Math.hypot(f.x - m.x, f.y - m.y), sp = 7 + d * .022, x = f.x + rnd(-sp, sp), y = f.y + rnd(-sp, sp), s = Math.sign(x - m.x) || 1;
      G.shots.push({ x0: m.x, y0: m.y, x, y, t: 0 }); G.brass.push({ x: m.x - s * 34, y: m.y, vx: -s * rnd(60, 190), vy: rnd(-330, -200), a: 0, va: rnd(-18, 18), l: 1 }); for (let i = 0; i < 3; i++) puff(x, y, rnd(-150, 150), rnd(-220, 20), rnd(1.5, 3), rnd(.15, .35), 'spark', 0);
      snd(rnd(120, 160), .06, .07, 'square'); gust(2400, 500, .07, .08);
      for (const p of G.ps) { if (p.dead || p.burn != null) continue; const r = p.el.getBoundingClientRect(); if (near(r, x, y) > 4) continue; p.dent = (p.dent || 0) + 1; if (p.dent % 2) { shake(p.el); } else if (--p.hp <= 0) { kill(p, x, y); n++; snd(rnd(1700, 3200), .06, .02, 'triangle'); } }
      mark('mg', x, y); } if (n) tally(n, f.x, f.y); }
  function paintShots(c, dt) { c.lineCap = 'round'; G.shots = G.shots.filter((s) => { const k = s.t / .07; s.t += dt; if (k >= 1) return false; const a = Math.max(0, k - .1), b = Math.min(1, k + .45), dx = s.x - s.x0, dy = s.y - s.y0; c.strokeStyle = '#ffd36b'; c.globalAlpha = .95; c.lineWidth = 2.5; c.beginPath(); c.moveTo(s.x0 + dx * a, s.y0 + dy * a); c.lineTo(s.x0 + dx * b, s.y0 + dy * b); c.stroke();
      const q = rnd(13, 24) * (1 - k * .5); c.drawImage(dot('white'), s.x0 - q, s.y0 - q, q * 2, q * 2); c.drawImage(dot('gold'), s.x0 - q * 1.6, s.y0 - q * 1.6, q * 3.2, q * 3.2); return true; });
    c.fillStyle = '#e0a63a'; G.brass = G.brass.filter((b) => { b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; b.l -= dt * 1.1; if (b.l <= 0 || b.y > innerHeight + 10) return false; c.globalAlpha = Math.min(1, b.l * 3); c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillRect(-4, -1.5, 8, 3); c.restore(); return true; }); c.globalAlpha = 1; }

  /* ---------- choosing: a row of seven at the bottom; the choice is kept for next time ---------- */
  function choose(n, quiet) { if (!G || G.end || !WP[n]) return; const same = G.w === n; G.w = n; G.fire = null; G.goal = null; G.mark = null; G.cool = Math.max(G.cool, G.t + .15); if (!same || quiet) G.rig.hold(n); try { localStorage.setItem('k-weapon', n); } catch (e) {}
    [...G.bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.w === n))); if (!quiet) { KDust.hint(`${T.w[n][0]}: ${T.w[n][1]}`, { y: innerHeight * .57, hold: 2600 }); snd(520, .05, .04, 'triangle'); setTimeout(() => snd(780, .07, .035, 'triangle'), 60); } }
  function makeBar() { const b = D.createElement('div'); b.className = 'smw'; b.setAttribute('role', 'group'); b.setAttribute('aria-label', T.pick);
    b.innerHTML = NAMES.map((n, i) => `<button type="button" data-w="${n}" aria-pressed="false" aria-keyshortcuts="${i + 1}" aria-label="${T.w[n][0]}" title="${T.w[n][0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${WP[n].i}</svg><kbd aria-hidden="true">${i + 1}</kbd></button>`).join('');
    b.addEventListener('click', (e) => { const q = e.target.closest('[data-w]'); if (q) { choose(q.dataset.w); q.blur(); } }); body.append(b); return b; }

  /* ---------- the end: nothing is left to break but the screen. It cracks from the last blow, falls, and comes back ---------- */
  function finale(x, y, into) { const W = innerWidth, H = innerHeight, cell = W < 760 ? 74 : 104, nx = Math.ceil(W / cell), ny = Math.ceil(H / cell), V = [], far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V.push([i && i < nx ? (i + rnd(-.36, .36)) * W / nx : i / nx * W, j && j < ny ? (j + rnd(-.36, .36)) * H / ny : j / ny * H]);
    const at = (i, j) => V[j * (nx + 1) + i], P = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; for (const s of (i + j) % 2 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]) {
      const cx = (s[0][0] + s[1][0] + s[2][0]) / 3, cy = (s[0][1] + s[1][1] + s[2][1]) / 3, d = Math.hypot(cx - x, cy - y) / far; P.push({ miss: G.holes.some((h) => inside(h.p, cx, cy)), s: s.map((v) => [v[0] - cx, v[1] - cy]), cx, cy, d, dl: .55 + d * .75 + rnd(0, .18), vx: (cx - x) / far * rnd(60, 190), va: rnd(-2.6, 2.6), sh: rnd(0, .1) }); } }
    G.end = { t: 0, P, stars: Array.from({ length: 170 }, () => [rnd(0, W), rnd(0, H), rnd(.6, 1.8), rnd(.2, .9)]) }; G.rip.push({ x, y, t: -.5 }); G.goal = null; G.fire = null; G.rig.halt(); G.rig.aim(null); G.rig.hold(null); G.bar.classList.add('out');
    if (into) { swallow(); return; }
    const secs = Math.max(1, Math.round(G.t)), g = G; snd(60, .9, .12, 'sine'); for (let i = 0; i < 9; i++) setTimeout(() => G === g && snd(rnd(900, 3800), .1, .03, 'triangle'), 60 + i * 80);
    setTimeout(() => { if (G !== g) return; G.rig.act('celebrate'); body.classList.add('smnight'); }, 1500);
    setTimeout(() => G === g && KDust.hint(T.done(secs), { y: innerHeight * (G.rig.at().y > innerHeight * .6 ? .2 : .72), hold: 4400 }), 2500);   /* once the pieces have fallen past it */
    setTimeout(() => { if (G === g) { G.end.back = G.end.t; snd(200, .5, .05); body.classList.remove('smnight'); } }, 6900); setTimeout(() => { if (G === g) stop(); }, 8300); }
  /* or: four parts were gone. The rest cracks and is drawn into a whirl in the middle of the screen with all the sand there is, and he with it. That whirl is the
     vortex the void opens from: sandveil.js takes the grains over where they are, and goes there */
  const GO = 1.7;
  function swallow() { const e = G.end, W = innerWidth, H = innerHeight, n = FEW ? 3400 : 6400, P = G.pile, a = G.rig.at(), had = []; e.into = true; e.him = { x: a.x, y: a.y - 1.5 * a.u, u: a.u }; for (const p of e.P) { p.dl = .3 + p.d * .55 + rnd(0, .15); p.R = Math.hypot(p.cx - W / 2, p.cy - H / 2); p.A = Math.atan2(p.cy - H / 2, p.cx - W / 2); }
    for (const p of G.run) had.push([p.x, p.y]); for (let i = 0; i < P.length; i++) for (let y = 2; y < P[i]; y += 6) had.push([i * COL, H - y]);
    e.G = Array.from({ length: n }, (_, i) => { const q = i % 2 && had.length ? pick(had) : [rnd(0, W), rnd(0, H)]; return { x: q[0], y: q[1], dl: i % 2 ? rnd(.05, .5) : rnd(.3, 1.1), v: rnd(.7, 1.3), s: rnd(.9, 1.6), a: rnd(.45, .95), c: Math.random() < .07 ? 3 : Math.random() * 3 | 0, on: i % 2 }; });
    /* what is still on the screen comes off it in one piece each, and goes the same way */
    for (const q of G.ps.filter((v) => !v.dead && v.ci < 0).slice(0, 26)) { const r = q.el.getBoundingClientRect(), v = vis(r), w = v.right - v.left, h = v.bottom - v.top; q.dead = true; if (w < 3 || h < 3) { gone(q); continue; } const x0 = v.left - r.left, y0 = v.top - r.top; shard(freeze(q.el), r, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], x0 + w / 2, y0 + h / 2, 0, 0, rnd(-50, 50)); const s = G.sh[G.sh.length - 1]; s.cx = v.left + w / 2; s.cy = v.top + h / 2; s.dl = .3 + Math.hypot(s.cx - W / 2, s.cy - H / 2) / Math.hypot(W, H) * .7 + rnd(0, .12); gone(q); }
    for (const q of G.ps) if (!q.dead) { q.dead = true; if (q.ci >= 0) __kDOTS.burst(q.ci, rnd(-6, 6), rnd(-10, 2)); gone(q); }
    const g = G; gust(200, 1500, .16, 2.6); snd(52, 1.6, .14, 'sine'); for (let i = 0; i < 9; i++) setTimeout(() => G === g && snd(rnd(900, 3800), .1, .03, 'triangle'), 60 + i * 70); G.rig.act('whirl'); }
  const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
  function paintInto(c, e, dt) { e.t += dt; const W = innerWidth, H = innerHeight, mx = W / 2, my = H / 2, rad = KFly.rad(), bg = G.bg0 || (G.bg0 = getComputedStyle(body).backgroundColor || '#000'), ln = G.fg;
    c.fillStyle = '#02040b'; c.fillRect(0, 0, W, H); if (e.t < GO + .9) { sand(c, dt); c.globalAlpha = ease((e.t - .5) / 1.6); c.fillStyle = '#02040b'; c.fillRect(0, 0, W, H); }
    for (const p of e.P) { const u = Math.min(1, Math.max(0, e.t - p.dl) / 1.35); if (u >= 1 || p.miss) continue; const k = u * u * (1.6 - .6 * u), r = p.R * (1 - k), w = p.A - 2.6 * k * k - .5 * k, x = mx + Math.cos(w) * r, y = my + Math.sin(w) * r * (1 - .5 * k), z = 1 - .9 * k;
      c.globalAlpha = 1; c.save(); c.translate(x, y); c.rotate(p.va * u * 1.6); c.scale(z, z); c.beginPath(); p.s.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0], v[1])); c.closePath(); c.fillStyle = bg; c.fill(); if (!u) { c.strokeStyle = bg; c.lineWidth = 1; c.stroke(); } else { c.globalAlpha = p.sh + .1 * k; c.fillStyle = ln; c.fill(); }
      const ck = Math.min(1, Math.max(0, e.t / .4 - p.d)); if (ck > 0) { c.globalAlpha = ck * .45; c.strokeStyle = ln; c.lineWidth = 1; c.stroke(); } c.restore(); }
    if (e.t < .4) { c.globalAlpha = 1 - e.t / .4; c.drawImage(G.bed.canvas, 0, 0, W, H); }
    /* the grains: round the middle and inwards, slower the closer they are, so that a disc is left */
    if (!e.gone) { const S = SAND4; for (let i = 0; i < 4; i++) { c.fillStyle = S[i]; for (const p of e.G) { if (p.c !== i) continue; const q = e.t - p.dl; if (q > 0) { const dx = p.x - mx, dy = (p.y - my) / .62, r = Math.hypot(dx, dy) || 1, pull = Math.min(1, q) * dt * p.v, vr = -(r - rad * p.v * .8) * 1.9, vt = -(260 + 60000 / (r + 90)), f = 1 / r; p.x += (dx * f * vr - dy * f * vt) * pull; p.y += (dy * f * vr + dx * f * vt) * pull * .62; }
        const al = p.on ? Math.min(1, e.t * 6) : ease(q * 2); if (al < .03) continue; c.globalAlpha = p.a * al; c.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); } } c.globalAlpha = 1; }
    /* he is torn off his feet, goes round and round, and is gone */
    const b = e.him, u = Math.min(1, Math.max(0, e.t - .95) / 2.05), k = ease(u) * .35 + u * u * .65, R = Math.hypot(b.x - mx, b.y - my) + 1, w = Math.atan2(b.y - my, b.x - mx) - 9.5 * k, lift = Math.sin(Math.min(1, u * 3) * Math.PI) * 30, r = (Math.max(R, Math.min(W, H) * .3) * Math.min(1, u * 5) + R * (1 - Math.min(1, u * 5))) * Math.pow(1 - k, .9), s = Math.pow(1 - u, .75), spin = -11 * k, h = 1.5 * b.u * s;
    if (u > 0) { const x = mx + Math.cos(w) * r, y = my + Math.sin(w) * r * (1 - .4 * k) - lift; G.rig.pull(x - Math.sin(spin) * h, y + Math.cos(spin) * h, s, spin); }
    if (e.t > GO && !e.gone) { e.gone = true; if (navigator.vibrate) try { navigator.vibrate([20, 40, 90]); } catch (x) {} KFly.go(AR ? 'ar/void.html' : 'void.html', e.G.map((p) => [p.x, p.y]), true); } }
  const SAND4 = ['#f0f4ff', '#c9d2ea', '#8d98b8', '#f3cf7a'];
  const BACK = 1.25;
  function paintEnd(c, e, dt) { e.t += dt; const W = innerWidth, H = innerHeight, bk = e.back != null ? Math.min(1, (e.t - e.back) / BACK) : 0, bg = getComputedStyle(body).backgroundColor || '#000', ln = css('--fg') || '#fff';
    c.fillStyle = '#02040b'; c.fillRect(0, 0, W, H); if (!sand(c, dt)) for (const s of ((c.fillStyle = '#e6edff'), e.stars)) { c.globalAlpha = s[3] * (.7 + .3 * Math.sin(e.t * 2 + s[0])); c.fillRect(s[0], s[1], s[2], s[2]); } c.globalAlpha = 1;
    for (const p of e.P) { const tb = 1 - Math.pow(1 - Math.min(1, Math.max(0, bk * 1.5 - p.d * .5)), 3), t0 = Math.max(0, (bk ? e.back : e.t) - p.dl), t = t0 * (1 - tb), y = p.cy + 760 * t * t, x = p.cx + p.vx * t; if (y > H + 170 || (p.miss && !bk)) continue;   /* a hole stays a hole until it all comes back */
      c.save(); c.translate(x, y); c.rotate(p.va * t); c.beginPath(); p.s.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0], v[1])); c.closePath(); c.fillStyle = bg; c.fill(); if (!t) { c.strokeStyle = bg; c.lineWidth = 1; c.stroke(); }
      if (t) { c.globalAlpha = p.sh; c.fillStyle = ln; c.fill(); } const ck = Math.min(1, Math.max(0, e.t / .5 - p.d)) * (1 - tb); if (ck > 0) { c.globalAlpha = ck * .4; c.strokeStyle = ln; c.lineWidth = 1; c.stroke(); } c.restore(); }
    c.globalAlpha = Math.max(0, .5 - e.t * 2.4); if (c.globalAlpha) { c.fillStyle = ln; c.fillRect(0, 0, W, H); } c.globalAlpha = 1; }

  /* ---------- every frame ---------- */
  const line = (c, m) => { c.beginPath(); m.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0], v[1])); c.stroke(); };
  function frame(t) { if (!G) return; const dt = Math.min(.05, (t - G.last) / 1000), k = dt * 60, c = G.cx, fg = G.fg; G.last = t; G.t += G.end ? 0 : dt; G.cool -= G.end ? dt : 0;
    if (!G.end) { const x = G.k.r - G.k.l, y = G.k.d - G.k.u; if (x || y) { G.goal = null; if (x) G.dir = Math.sign(x); G.rig.move(x, y, G.k.run); } else if (!G.goal) G.rig.move(0, 0);
      const w = WP[G.w]; let fire = null;
      if (G.goal) { const a = G.rig.at(), q = G.goal;
        if (w.range) { const dx = q.x - a.x, dy = q.y - (a.y - 1.7 * a.u), d = Math.hypot(dx, dy), R = w.range * a.u; if (Math.abs(dx) > 4) G.dir = Math.sign(dx);
          if (d > R * (q.near ? 1 : .94)) { q.near = false; const f = G.rig.foot(q.x - dx / d * R * .8, q.y - dy / d * R * .8, 1.7); G.rig.go(f.x, f.y); if (Math.hypot(f.x - a.x, f.y - a.y) < 6) q.near = true; } else { q.near = true; G.rig.halt(); }
          if (q.near) { if (w.flow) { fire = q; q.t = (q.t || 0) + dt; if (!G.held && q.t > (G.w === 'flame' ? .75 : .5)) G.goal = null; } else if (strike(q.x, q.y) && !G.held) G.goal = null; } }
        else { let tx = q.x, dy = 1.5; if (w.off) { let s = q.x >= a.x ? 1 : -1; if (q.x - s * w.off[0] * a.u < a.u * .7 || q.x - s * w.off[0] * a.u > innerWidth - a.u * .7) s = -s; tx = q.x - s * w.off[0] * a.u; dy = w.off[1]; G.side = s; }   /* fists and hammer land beside him, not on him */
          const f = G.rig.foot(tx, q.y, dy), d = Math.hypot(f.x - a.x, f.y - a.y); if (d > 7) { if (Math.abs(f.x - a.x) > 4) G.dir = Math.sign(f.x - a.x); G.rig.go(f.x, f.y); if (w.off) G.rig.aim(null); } else { if (w.off) G.dir = G.side; if (strike(q.x, q.y) && !G.held) G.goal = null; } } }
      if (G.k.hit) { if (w.flow) fire = seek(w.range); else strike(); }
      G.fire = fire; if (fire) { G.rig.aim(fire.x, fire.y, true); (G.w === 'flame' ? flame : G.w === 'mg' ? shoot : laser)(fire, dt); } else { if (w.flow) G.rig.aim(null); if (G.lz) G.lz.go = false; if (G.path.length) endCut(); }
      if (!G.end) burning(dt); if (!G.end) strain(); if (!G.end && G.doom && G.t > G.doom.t) finale(G.doom.x, G.doom.y, true); if (G.end) G.fire = null; }
    G.sh = G.sh.filter((s) => { if (G.end && G.end.into && s.dl != null) { const mx = innerWidth / 2, my = innerHeight / 2, u = Math.min(1, Math.max(0, G.end.t - s.dl) / 1.35), q = u * u * (1.6 - .6 * u), r = Math.hypot(s.cx - mx, s.cy - my) * (1 - q), a = Math.atan2(s.cy - my, s.cx - mx) - 2.6 * q * q - .5 * q; if (u >= 1) { s.b.remove(); return false; }
        s.b.style.transform = `translate(${(mx + Math.cos(a) * r - s.cx).toFixed(1)}px, ${(my + Math.sin(a) * r * (1 - .5 * q) - s.cy).toFixed(1)}px) rotate(${(s.va * u * 1.6).toFixed(1)}deg) scale(${(1 - .9 * q).toFixed(3)})`; return true; }
      s.vy += .52 * k; s.x += s.vx * k; s.y += s.vy * k; s.a += s.va * k; if (s.my + s.y > innerHeight - 8 && s.vy > 0 && !s.n) { s.n = 1; s.vy *= -.32; s.vx *= .6; s.va *= .5; } if (s.n) s.l -= .035 * k;
      if (s.l <= 0 || s.my + s.y > innerHeight + 200) { s.b.remove(); return false; } s.b.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) rotate(${s.a.toFixed(1)}deg)`; if (s.n) s.b.style.opacity = s.l.toFixed(2); return true; });
    c.clearRect(0, 0, innerWidth, innerHeight);
    if (G.end) { if (G.end.into) paintInto(c, G.end, dt); else { paintEnd(c, G.end, dt); if (G.end.t < .6) { c.globalAlpha = 1 - G.end.t / .6; c.drawImage(G.bed.canvas, 0, 0, innerWidth, innerHeight); c.globalAlpha = 1; } } }
    else { paintDamage(c, dt); paintGlass(c, dt); paintSand(c, dt); paintBeam(c, dt); paintSwish(c, dt); paintShots(c, dt); fly(c, dt); } paintFx(c, dt);
    if (G.flash) { const q = G.flash; q.t += dt / .3; if (q.t >= 1) G.flash = null; else { const r = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.R); r.addColorStop(0, `rgba(255,240,200,${(.85 * (1 - q.t)).toFixed(3)})`); r.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = r; c.fillRect(q.x - q.R, q.y - q.R, q.R * 2, q.R * 2); } }
    G.rings = G.rings.filter((r) => { r.t += dt / .38; if (r.t >= 1) return false; const e = 1 - Math.pow(1 - r.t, 3), l = 1 - r.t; c.lineCap = 'round'; c.globalAlpha = l * .85; c.strokeStyle = r.k === 'gloves' ? fg : r.k === 'bomb' ? '#ffe2b0' : G.acc;
      if (r.k === 'gloves') { c.lineWidth = 3.5 * l + .5; for (let i = 0; i < 10; i++) { const a = r.a + i / 10 * 6.283, z = r.R * (.55 + .55 * e), q = z + r.R * (i % 2 ? .3 : .16) * l; line(c, [[r.x + Math.cos(a) * z, r.y + Math.sin(a) * z], [r.x + Math.cos(a) * q, r.y + Math.sin(a) * q]]); } return true; }   /* a punch: the lines a comic draws round it */
      for (const k of r.k === 'bomb' ? [1.9] : r.k === 'hammer' ? [1, 1.7] : [1]) { c.lineWidth = (r.k === 'bomb' ? 16 : 3) * l + .5; c.beginPath(); c.arc(r.x, r.y, r.R * k * e, 0, 6.284); c.stroke(); } return true; }); c.globalAlpha = 1;
    if (!G.end) { const n = G.ps.filter((p) => p.dead).length; c.globalAlpha = .75; c.fillStyle = fg; c.font = '500 12px ui-monospace, monospace'; c.direction = AR ? 'rtl' : 'ltr'; c.textAlign = AR ? 'right' : 'left'; const tx = `${T.left} ${n} / ${G.ps.length}${G.parts ? `  ·  ${T.glass} ${Math.min(PARTS, G.parts)} / ${PARTS}` : ''}`, X = AR ? innerWidth - 20 : 20, Y = innerHeight - (innerWidth < 761 ? 76 : 18); c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = ground(); c.strokeText(tx, X, Y); c.fillText(tx, X, Y); c.globalAlpha = 1; }
    raf = requestAnimationFrame(frame); }

  /* ---------- start and stop ---------- */
  function start(rig) { if (G || CALM || !rig || !rig.on() || (window.KGAME && KGAME.busy()) || !window.KDust) return false;
    /* the header first, then the rest, each thing once; what lies right under the row of weapons steps aside instead */
    const ps = [], top = D.querySelector('.top'); if (top) collect(top, ps); (function walk(p) { for (const e of p.children) if (e !== top) { if (top && e.contains(top)) walk(e); else collect(e, ps); } })(body);
    const bar = makeBar(), b = bar.getBoundingClientRect(), aside = []; for (let i = ps.length - 1; i >= 0; i--) { const r = ps[i].el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (r.height < 90 && x > b.left - 8 && x < b.right + 8 && y > innerHeight - 74) { aside.push(ps[i].el); ps.splice(i, 1); } }
    if (!ps.length) { bar.remove(); return false; } aside.forEach((e) => e.setAttribute('data-smaside', ''));
    const cv = D.createElement('canvas'), k = Math.min(2, devicePixelRatio || 1), box = D.createElement('div'); cv.className = 'smcv'; box.className = 'smbox'; cv.setAttribute('aria-hidden', 'true'); box.setAttribute('aria-hidden', 'true'); cv.width = innerWidth * k; cv.height = innerHeight * k; const cx = cv.getContext('2d'), dm = D.createElement('canvas').getContext('2d'); dm.canvas.width = cv.width; dm.canvas.height = cv.height; dm.scale(k, k); cx.scale(k, k); body.append(cv, box);
    KDust.resized(true); body.classList.add('smashing'); rig.take();
    const a = css('--acc') || '#6a6a6e'; G = { rig, ps, cv, cx, box, bar, aside, w: 'hammer', fx: [], bombs: [], scar: [], shots: [], brass: [], spots: [], holes: [], also: [], fire: null, sh: [], rings: [], glow: [], chars: [], rip: [], run: [], pile: new Float32Array(Math.ceil(innerWidth / COL)), bed: null, shade: SHADE(), parts: 0, doom: null, sand: null, path: [], swish: [], dm, gw: Math.ceil(innerWidth / CELL), gh: Math.ceil(innerHeight / CELL), grid: new Uint8Array(Math.ceil(innerWidth / CELL) * Math.ceil(innerHeight / CELL)), k: { l: 0, r: 0, u: 0, d: 0, run: false, hit: 0 }, goal: null, held: false, dir: AR ? 1 : -1, t: 0, cool: 0, last: performance.now(), end: null, fg: css('--fg') || '#fff', acc: window.KLT ? KLT.inks()[1] : a };
    G.bed = D.createElement('canvas').getContext('2d'); G.bed.canvas.width = cv.width; G.bed.canvas.height = cv.height; G.bed.scale(k, k);
    if (window.KS) KS.quiet(true);   /* the page's own sounds rest: only the game is heard */
    let w0 = null; try { w0 = localStorage.getItem('k-weapon'); } catch (e) {} choose(WP[w0] ? w0 : 'hammer', true);
    rig.say(pick(T.go), 1200); KDust.hint(matchMedia('(pointer: coarse)').matches ? T.touch : T.keys, { y: innerHeight * .57, hold: 5200 }); snd(330, .1, .05); setTimeout(() => snd(494, .16, .05), 110);
    const g0 = G; getSand().then((ok) => { if (ok && G === g0 && !G.sand) { const g = KSand.make(); if (g) { G.sand = { g, t: rnd(0, 60), x: 0, y: 0, n: 0 }; g.draw(0, []); } } });
    raf = requestAnimationFrame(frame); return true; }
  function stop() { if (!G) return; if (G.end && G.end.gone && !D.hidden && KFly.on) return; const g = G;   /* already on the way into the void */ G = null; cancelAnimationFrame(raf); body.classList.remove('smashing', 'smnight'); KDust.hint(''); g.rig.free(); g.bar.classList.add('out'); setTimeout(() => g.bar.remove(), 400); if (window.KS) setTimeout(() => !G && KS.quiet(false), 300);
    g.ps.forEach((p) => { if (p.an) p.an.cancel(); }); g.also.forEach((c) => c.removeAttribute('data-smashed')); g.aside.forEach((e) => e.removeAttribute('data-smaside')); if (window.__kDOTS) __kDOTS.home();
    /* what is still falling fades, and the pieces come back one after another */
    g.sh.forEach((s) => { s.b.style.transition = 'opacity .35s'; s.b.style.opacity = '0'; });
    if (g.end) { g.cv.remove(); } else { g.cv.style.transition = 'opacity .35s'; g.cv.style.opacity = '0'; }
    setTimeout(() => { g.box.remove(); g.cv.remove(); if (g.sand) g.sand.g.end(); }, 400);
    g.ps.forEach((p) => { if (!p.dead) return; const el = p.el; el.removeAttribute('data-smashed'); if (p.ci < 0 && el.animate) el.animate([{ opacity: 0, translate: `0 ${rnd(-14, 14).toFixed(0)}px`, scale: '.94' }, { opacity: getComputedStyle(el).opacity, translate: '0 0', scale: '1' }], { duration: 620, delay: rnd(0, 420), easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); }); }

  /* ---------- input: while it is on, the page itself hears nothing (this file loads before the page's own scripts, so it is asked first) ---------- */
  const KEY = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'u', w: 'u', ArrowDown: 'd', s: 'd', ' ': 'hit', Enter: 'hit' };
  const mine = (e) => G && !(e.target && e.target.closest && e.target.closest('.gstop, .smw'));
  addEventListener('keydown', (e) => { if (!G) return; if ((e.metaKey || e.ctrlKey || e.altKey) && !/^[ke]$/i.test(e.key)) return;   /* the browser keeps its own shortcuts */
    if (/^F\d+$/.test(e.key)) return; if (e.target && e.target.closest && e.target.closest('.gstop, .smw') && /^( |Enter)$/.test(e.key)) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.key === 'Escape') { stop(); return; } const no = /^(?:Digit|Numpad)([1-7])$/.exec(e.code || ''); if (no || /^[1-7]$/.test(e.key)) { if (!e.repeat) choose(NAMES[(no ? no[1] : e.key) - 1]); return; }
    G.k.run = e.shiftKey; const d = KEY[KDust.key(e)]; if (d) G.k[d] = 1; }, true);
  addEventListener('keyup', (e) => { if (!G) return; G.k.run = e.shiftKey; const d = KEY[KDust.key(e)]; if (d) G.k[d] = 0; }, true);
  addEventListener('blur', () => { if (G) { G.k = { l: 0, r: 0, u: 0, d: 0, run: false, hit: 0 }; G.held = false; } });
  addEventListener('pointerdown', (e) => { if (!mine(e)) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.button) return; G.held = true; G.goal = { x: e.clientX, y: e.clientY }; }, true);
  addEventListener('pointermove', (e) => { if (G && G.held && !G.end) G.goal = Object.assign(G.goal || {}, { x: e.clientX, y: e.clientY }); }, true);
  const up = () => { if (G) G.held = false; }; addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  for (const n of ['click', 'dblclick', 'auxclick', 'contextmenu', 'mousedown', 'mouseup', 'dragstart', 'submit']) addEventListener(n, (e) => { if (mine(e)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  for (const n of ['wheel', 'touchmove']) addEventListener(n, (e) => { if (G) { e.preventDefault(); e.stopImmediatePropagation(); } }, { passive: false, capture: true });
  addEventListener('pageshow', (e) => { if (e.persisted && G) { if (G.end) G.end.gone = false; stop(); } });
  addEventListener('resize', () => { if (G && KDust.resized()) stop(); });

  window.KSmash = { start, stop, on: () => !!G, ok: !CALM, _g: () => G };
})();

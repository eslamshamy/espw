/* v4 footer: the sticker pit. The stickers drop in with real physics (Matter.js, hosted with the site) once the pit scrolls into view.
   Drag to throw them; a short tap opens the link (the Playground sticker opens the playground). Round stickers get a scalloped
   outline and a spinning "Drag me" ring. With reduced motion, or without Matter, the stickers simply sit in a row and work as links. */
(() => {
const pit = document.querySelector('.pit'); if (!pit) return;
const T = (k) => { const L = document.documentElement.lang === 'ar' ? 'ar' : 'en'; return (I18N[L] || I18N.en)[k]; };

/* scalloped badge outlines */
const ring = () => pit.querySelectorAll('.stk.round textPath').forEach((tp) => (tp.textContent = T('dragMe').repeat(2)));
pit.querySelectorAll('.stk.round').forEach((el, k) => {
  const n = +el.dataset.lobes, steps = n * 8, pts = [];
  for (let i = 0; i < steps; i++) {
    const a = i / steps * Math.PI * 2 - Math.PI / 2, r = 96 - (n > 10 ? 10 : 16) * Math.pow((1 - Math.cos(a * n)) / 2, 1.6);
    pts.push(`${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`);
  }
  el.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 200 200" aria-hidden="true"><path class="bg" d="M${pts.join(' L')}Z"/><circle class="ring" cx="100" cy="100" r="62"/>
    <g class="spin"><path id="cp${k}" fill="none" d="M100,100 m-50,0 a50,50 0 1,1 100,0 a50,50 0 1,1 -100,0"/><text><textPath href="#cp${k}"></textPath></text></g></svg>`);
});
ring(); document.addEventListener('langchange', ring);

const openSticker = (el) => {
  if (el.hasAttribute('data-pg')) { const t = document.getElementById('pgTab'); if (t) t.click(); return; }
  const href = el.getAttribute('href'); if (!href) return;
  if (href[0] === '#') { const s = document.querySelector(href); if (s) s.scrollIntoView({ behavior: 'smooth' }); return; }
  if (el.hasAttribute('download')) { el.click(); return; }
  el.target === '_blank' ? open(el.href, '_blank', 'noopener') : (location.href = el.href);
};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce || !window.Matter) { pit.querySelectorAll('[data-pg]').forEach((b) => b.addEventListener('click', () => openSticker(b))); return; }

const { Engine, Bodies, Body, Composite, Constraint } = window.Matter;
const els = [...pit.querySelectorAll('.stk')];
const engine = Engine.create({ gravity: { y: 1.1 } });
let walls = [], items = [], started = false, W = 0, H = 0, raf = 0, visible = false;

const buildWalls = () => {
  W = pit.clientWidth; H = pit.clientHeight;
  Composite.remove(engine.world, walls);
  const t = 200;
  walls = [
    Bodies.rectangle(W / 2, H + t / 2, W * 3, t, { isStatic: true }),
    Bodies.rectangle(-t / 2, H / 2 - 600, t, H * 3 + 1200, { isStatic: true }),
    Bodies.rectangle(W + t / 2, H / 2 - 600, t, H * 3 + 1200, { isStatic: true }),
  ];
  Composite.add(engine.world, walls);
};
let last = 0;
const tick = (now) => {
  raf = 0;
  Engine.update(engine, Math.min(now - last, 32)); last = now;
  for (const { el, body, w, h } of items) el.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
  if (visible) raf = requestAnimationFrame(tick);
};
const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
const start = () => {
  if (started) return; started = true;
  pit.classList.add('live'); buildWalls();
  els.forEach((el, i) => {
    const w = el.offsetWidth, h = el.offsetHeight;
    const x = w / 2 + 10 + Math.random() * Math.max(1, W - w - 20), y = -h - i * 90 - Math.random() * 60;
    const opts = { restitution: .35, friction: .6, frictionAir: .012, density: .002, angle: (Math.random() - .5) * .9 };
    const body = el.classList.contains('round') ? Bodies.circle(x, y, w / 2, opts) : Bodies.rectangle(x, y, w, h, { ...opts, chamfer: { radius: h / 2 - 1 } });
    items.push({ el, body, w, h }); Composite.add(engine.world, body);
  });
  run();
};
new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) { start(); run(); } }, { threshold: .15 }).observe(pit);

/* the labels change with the language: re-measure each sticker and give it a body of the new size */
document.addEventListener('langchange', () => { if (!started) return; requestAnimationFrame(() => items.forEach((it) => {
  const w = it.el.offsetWidth, h = it.el.offsetHeight; if (Math.abs(w - it.w) < 1 && Math.abs(h - it.h) < 1) return;
  const p = it.body.position, a = it.body.angle; Composite.remove(engine.world, it.body);
  it.body = it.el.classList.contains('round') ? Bodies.circle(p.x, p.y, w / 2, { restitution: .35, friction: .6, frictionAir: .012, density: .002, angle: a })
    : Bodies.rectangle(p.x, p.y - 10, w, h, { restitution: .35, friction: .6, frictionAir: .012, density: .002, angle: a, chamfer: { radius: h / 2 - 1 } });
  it.w = w; it.h = h; Composite.add(engine.world, it.body); })); run(); });

let rt;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => {
  if (!started) return; buildWalls();
  items.forEach(({ body, w }) => { if (body.position.x > W - w / 2) Body.setPosition(body, { x: W - w / 2 - 4, y: body.position.y - 40 }); }); run();
}, 150); });

const local = (e) => { const r = pit.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
els.forEach((el) => {
  let spring = null, down = null;
  el.addEventListener('click', (e) => { if (e.detail !== 0) e.preventDefault(); else if (el.hasAttribute('data-pg')) openSticker(el); });   // keyboard Enter still works
  el.addEventListener('pointerdown', (e) => {
    const it = items.find((q) => q.el === el); if (!it) return;
    e.preventDefault(); el.setPointerCapture(e.pointerId);
    const p = local(e);
    down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
    spring = Constraint.create({ pointA: p, bodyB: it.body, pointB: { x: p.x - it.body.position.x, y: p.y - it.body.position.y }, stiffness: .12, damping: .08, length: 0 });
    Composite.add(engine.world, spring); el.classList.add('held'); run();
  });
  el.addEventListener('pointermove', (e) => { if (!spring) return; spring.pointA = local(e); down.moved = Math.max(down.moved, Math.hypot(e.clientX - down.x, e.clientY - down.y)); });
  const release = () => {
    if (!spring) return;
    Composite.remove(engine.world, spring); spring = null; el.classList.remove('held');
    if (down.moved < 6 && performance.now() - down.t < 400) openSticker(el);
  };
  el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release);
});
})();

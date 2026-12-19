/* About: "Life right now", a board of stickers on two axes (curious → obsessed across, for years ↑ / lately ↓).
   The stickers pop in one after another when the board scrolls into view. Drag them about; hover, focus or tap one for a line
   about it. Every item comes from facts already on the site (the letter and the basement flat); the words live in i18n.js (kLife). */
(() => {
const box = document.getElementById('life'); if (!box) return;
/* the sign-off under the board: its email link is the same address as the one above */
{ const m = document.getElementById('mail'), e = document.getElementById('snMail'); if (m && e) e.href = m.href;
  const sn = document.getElementById('sign'); if (sn) { if (!('IntersectionObserver' in window)) sn.classList.add('in');
    else { const o = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { sn.classList.add('in'); o.disconnect(); } }, { threshold: .2 }); o.observe(sn); } } }
const D = document, AR = D.documentElement.lang === 'ar', L = AR ? 'ar' : 'en';
const T = (k) => (I18N[L] && I18N[L][k] !== undefined ? I18N[L][k] : I18N.en[k]);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* the pictures: a project photograph, a small line drawing, or a word set as a sticker */
const ic = {
  cup: '<path d="M7 13h18v7a8 8 0 0 1-8 8h-2a8 8 0 0 1-8-8z"/><path d="M25 15h2.5a3.5 3.5 0 0 1 0 7H25"/><path d="M12 9c0-2 2-2 2-4M18 9c0-2 2-2 2-4"/>',
  cat: '<path d="M8 26V13l4-6 3 5h4l3-5 4 6v13z"/><circle cx="13" cy="17" r="1.2" fill="currentColor"/><circle cx="21" cy="17" r="1.2" fill="currentColor"/><path d="M15.5 20.5 17 22l1.5-1.5M4 18l5 1M4 23l5-1M30 18l-5 1M30 23l-5-1"/>',
  pad: '<path d="M10 11h14c4 0 6 4 6 9 0 4-2 6-4 6s-3-3-5-3h-8c-2 0-3 3-5 3s-4-2-4-6c0-5 2-9 6-9z"/><path d="M11 15v6M8 18h6"/><circle cx="22" cy="16" r="1.2" fill="currentColor"/><circle cx="25" cy="19" r="1.2" fill="currentColor"/>',
  film: '<rect x="5" y="8" width="24" height="18" rx="2"/><path d="M5 13h24M5 21h24M11 8v5M17 8v5M23 8v5M11 21v5M17 21v5M23 21v5"/>',
  dots: '<g fill="currentColor" stroke="none">' + [...Array(25)].map((_, i) => `<circle cx="${7 + (i % 5) * 5}" cy="${7 + Math.floor(i / 5) * 5}" r="${[0, 4, 6, 8, 12, 16, 18, 20, 24].includes(i) ? 1.7 : .7}"/>`).join('') + '</g>'
};
const bau = '<svg viewBox="0 0 120 70" aria-hidden="true"><circle cx="20" cy="24" r="15" fill="#e2412b"/><path d="M45 39 60 9l15 30z" fill="#f2c230"/><rect x="85" y="10" width="28" height="28" fill="#1034a6"/><text x="60" y="62" text-anchor="middle">Bauhaus</text></svg>';
const art = (it) => it.img ? `<img src="img/${it.img}-800.webp" alt="" loading="lazy" decoding="async" draggable="false">`
  : it.ic ? `<svg viewBox="0 0 34 34" aria-hidden="true">${ic[it.ic]}</svg>` : it.bau ? bau : `<span>${it.word}</span>`;

const items = T('kLife'), ax = T('kLifeAx');
box.innerHTML = `<i class="lf-x" aria-hidden="true"></i><i class="lf-y" aria-hidden="true"></i>
  <span class="lf-a lf-l">${ax[0]}</span><span class="lf-a lf-r">${ax[1]}</span><span class="lf-a lf-t">${ax[2]}</span><span class="lf-a lf-b">${ax[3]}</span>
  ${items.map((it, i) => `<button type="button" class="lf-s ${it.img ? 'ph' : it.ic ? 'ic' : it.bau ? 'bh' : 'wd'}${it.tone ? ' ' + it.tone : ''}" data-i="${i}" aria-label="${it.t}"
    style="--x:${AR ? 100 - it.x : it.x}%;--y:${it.y}%;--s:${it.s};--r:${it.r}deg;--d:${(i * .07).toFixed(2)}s">${art(it)}</button>`).join('')}
  <div class="lf-tip" role="status" aria-live="polite"><b></b><span></span></div>`;
const tip = box.querySelector('.lf-tip'), stk = [...box.querySelectorAll('.lf-s')];

/* the note beside a sticker */
let shown = null;
const show = (el) => { if (!el) { tip.classList.remove('on'); shown = null; return; } const it = items[+el.dataset.i];
  tip.querySelector('b').textContent = it.t; tip.querySelector('span').textContent = it.c; shown = el;
  const b = box.getBoundingClientRect(), r = el.getBoundingClientRect(), w = Math.min(260, b.width - 16);
  const cx = r.left + r.width / 2 - b.left, below = r.top - b.top < b.height * .42;
  tip.style.width = w + 'px'; tip.style.left = Math.max(8, Math.min(b.width - w - 8, cx - w / 2)) + 'px';
  tip.style.top = (below ? r.bottom - b.top + 10 : r.top - b.top - 10) + 'px'; tip.classList.toggle('up', !below); tip.classList.add('on'); };

/* drag a sticker about the board; a short press is a tap and toggles its note */
let top = 10;
stk.forEach((el) => {
  el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !drag) show(el); });
  el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !drag && shown === el) show(null); });
  el.addEventListener('focus', () => show(el)); el.addEventListener('blur', () => { if (shown === el) show(null); });
  el.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); el.setPointerCapture(e.pointerId);
    drag = { el, x0: e.clientX, y0: e.clientY, moved: false, b: box.getBoundingClientRect(),
      sx: parseFloat(el.style.getPropertyValue('--x')), sy: parseFloat(el.style.getPropertyValue('--y')) };
    el.style.zIndex = ++top; });
  el.addEventListener('pointermove', (e) => { if (!drag || drag.el !== el) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0; if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (!drag.moved) { drag.moved = true; el.classList.add('held'); show(null); }
    el.style.setProperty('--x', Math.max(4, Math.min(96, drag.sx + dx / drag.b.width * 100)) + '%');
    el.style.setProperty('--y', Math.max(4, Math.min(96, drag.sy + dy / drag.b.height * 100)) + '%'); });
  const end = () => { if (!drag || drag.el !== el) return; const m = drag.moved; drag = null; el.classList.remove('held');
    if (m) { if (matchMedia('(hover: hover)').matches) show(el); } else show(shown === el ? null : el); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
});
let drag = null;
D.addEventListener('pointerdown', (e) => { if (shown && !e.target.closest('.lf-s')) show(null); });
D.addEventListener('keydown', (e) => { if (e.key === 'Escape' && shown) show(null); });
addEventListener('resize', () => shown && show(shown));

/* the stickers pop in, one after another, the first time the board comes into view */
const go = () => { box.classList.add('in'); setTimeout(() => box.classList.add('done'), 600 + stk.length * 70 + 700); };
if (CALM || !('IntersectionObserver' in window)) { box.classList.add('in', 'done'); return; }
const io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { io.disconnect(); go(); } }, { threshold: .25 });
io.observe(box);
})();

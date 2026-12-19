/* Work page: every project in a staggered grid or an index list, filterable by category.
   Filtering re-flows the cards (FLIP), the active filter and layout sit under a sliding pill,
   and the index list shows a floating preview that trails the pointer. Cursor, language and sheet colour come from shell.js. */
(() => {
const { T, lang, rtl, onLang, apply, arrive, $, $$, clamp } = Shell;
const S = {
  en: { title: 'Work', lead: 'Buildings, installations, media, interfaces and research, each one started from a question about a place and the people in it.', cta: 'Talk about a project', cat: 'Category', grid: 'Grid', list: 'Index', hProj: 'Project', hType: 'Type', hSum: 'Summary', hCat: 'Category', hYear: 'Year', showing: 'Showing', projects: 'projects' },
  ar: { title: 'الأعمال', lead: 'مبانٍ وأعمال تركيبية ووسائط وواجهات وأبحاث، يبدأ كلٌّ منها بسؤال عن مكان والناس فيه.', cta: 'لنتحدث عن مشروع', cat: 'التصنيف', grid: 'شبكة', list: 'فهرس', hProj: 'المشروع', hType: 'النوع', hSum: 'الملخص', hCat: 'التصنيف', hYear: 'السنة', showing: 'عرض', projects: 'مشاريع' },
};
const EASE = 'cubic-bezier(.16,1,.3,1)', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let filter = new URLSearchParams(location.search).get('cat');
if (!filter) { try { filter = { architecture: 'architecture', design: 'graphic', research: 'research' }[localStorage.getItem('for')]; } catch (e) {} }
if (!CATS[filter]) filter = 'all';
let view = 'grid'; try { if (localStorage.getItem('workView') === 'list') view = 'list'; } catch (e) {}
const grid = $('#grid'), list = $('#list'), filters = $('#filters'), vsw = $('#vsw'), prev = $('#wkPrev');
let cards = [], rows = [], busy = null;
const matches = p => filter === 'all' || p.cats.includes(filter);
const linkOf = p => p.caseId ? { tag: 'a', at: `href="${rtl() ? 'ar/' : ''}work/${p.caseId}/" class="leave" data-cursor="curOpen"` } : p.href ? { tag: 'a', at: `href="${p.href}" target="_blank" rel="noopener" data-cursor="curOpen"` } : { tag: 'div', at: '' };
const media = (p, alt, sizes) => p.img ? `<img src="${p.img}"${/\.webp$/.test(p.img) && !/cover-(logos|3d)/.test(p.img) ? ` srcset="${p.img.replace('.webp', '-800.webp')} 800w, ${p.img} 1600w" sizes="${sizes}"` : ''} alt="${alt}" loading="lazy" decoding="async">` : `<canvas aria-hidden="true"></canvas>`;

function render() {
  const L = lang(), s = S[L] || S.en, ar = rtl() ? '↖' : '↗';
  document.title = rtl() ? 'الأعمال - إسلام الشامي - مصمم منتجات' : 'Work - Eslam ElShamy - Product Designer';
  $('#wfLab').textContent = s.cat;
  $$('button', vsw).forEach(b => { b.lastChild.textContent = s[b.dataset.v]; b.setAttribute('aria-pressed', b.dataset.v === view); });

  filters.innerHTML = ['all', ...Object.keys(CATS)].map(k => { const n = k === 'all' ? ALL_PROJECTS.length : ALL_PROJECTS.filter(p => p.cats.includes(k)).length;
    return `<button type="button" data-k="${k}" aria-pressed="${k === filter}">${k === 'all' ? T('pAll') : CATS[k][L]}<sup dir="ltr">${n}</sup></button>`; }).join('') + '<span class="wf-ind" aria-hidden="true"></span>';
  $$('button', filters).forEach(b => b.addEventListener('click', () => b.dataset.k !== filter && setFilter(b.dataset.k)));

  grid.innerHTML = ALL_PROJECTS.map((p, i) => { const x = p[L], l = linkOf(p);
    return `<article class="pc" data-i="${i}" style="--d:${(i % 6) * 60}ms">
      <${l.tag} ${l.at.replace('class="leave" ', '')} class="pc-frame${p.caseId ? ' leave' : ''}"><span class="pc-img">${media(p, x.title, '(max-width: 767px) 100vw, 50vw')}</span><span class="pc-glare" aria-hidden="true"></span>${p.caseId ? `<span class="pc-go pc-case mono">${T('caseStudy')}</span>` : p.href ? `<span class="pc-go">${ar}</span>` : ''}</${l.tag}>
      <div class="pc-meta mono">${(m => [m.ctx, m.year, m.country].filter(Boolean).map(v => `<span>${v}</span>`).join(''))(projMeta(p, L))}</div>
      <h3>${x.title}</h3><p>${x.desc}</p>
      <div class="pc-tags mono">${p.cats.map(c => `<button type="button" data-k="${c}">${CATS[c][L]}</button>`).join('')}</div></article>`; }).join('');
  list.innerHTML = `<div class="wl-hd mono" aria-hidden="true"><span>${s.hProj}</span><span>${s.hType}</span><span>${s.hSum}</span><span>${s.hCat}</span><span>${s.hYear}</span><span></span></div>` +
    ALL_PROJECTS.map((p, i) => { const x = p[L], m = projMeta(p, L), l = linkOf(p);
      return `<${l.tag} class="wl-r" data-i="${i}" ${l.at}><span class="wl-th">${media(p, '', '72px')}</span><h2>${x.title}</h2><span class="wl-sec">${m.ctx}</span><span class="wl-svc">${x.desc}</span><span class="wl-pl">${p.cats.map(c => CATS[c][L]).join(', ')}</span><span class="mono wl-yr" dir="ltr">${m.year || '—'}</span><span class="wl-go" aria-hidden="true">${l.tag === 'a' ? ar : ''}</span></${l.tag}>`; }).join('');

  prev.innerHTML = ALL_PROJECTS.map(p => p.img ? `<img src="${p.img.replace(/\.webp$/, '-800.webp')}" alt="" decoding="async">` : '<canvas></canvas>').join('');

  cards = $$('.pc', grid).map(el => ({ el, cv: $('canvas', el), p: ALL_PROJECTS[+el.dataset.i], drawn: false }));
  rows = $$('.wl-r', list).map(el => ({ el, cv: $('canvas', el), p: ALL_PROJECTS[+el.dataset.i], drawn: false }));
  cards.forEach(c => { c.el.hidden = !matches(c.p); c.fr = $('.pc-frame', c.el); c.im = $('.pc-img', c.el); c.gl = $('.pc-glare', c.el); c.go = $('.pc-go', c.el); c.k = { x: 0, y: 0, h: 0, tx: 0, ty: 0, th: 0 };
    c.fr.addEventListener('pointerenter', () => { hover = c; c.k.th = 1; });
    c.fr.addEventListener('pointermove', e => { const r = c.fr.getBoundingClientRect(); c.k.tx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); c.k.ty = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); });
    c.fr.addEventListener('pointerleave', () => { if (hover === c) hover = null; c.k.tx = c.k.ty = c.k.th = 0; }); io.observe(c.el); });
  $$('.pc-tags button', grid).forEach(b => b.addEventListener('click', () => { if (b.dataset.k !== filter) setFilter(b.dataset.k); $('.wk').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }));
  rows.forEach((r, i) => { r.el.hidden = !matches(r.p); r.el.addEventListener('pointerenter', e => showPrev(i, e)); io.observe(r.el); });
  grid.hidden = view !== 'grid'; list.hidden = view !== 'list';
  requestAnimationFrame(() => { pill(true); vpill(); });
  if (document.fonts) document.fonts.ready.then(() => { pill(true); vpill(); });
}

/* sliding pills under the active filter and the active layout */
function pill(now) { const b = $(`button[data-k="${filter}"]`, filters), ind = $('.wf-ind', filters); if (!b || !ind) return;
  const to = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`, w = b.offsetWidth + 'px', h = b.offsetHeight + 'px';
  if (now || calm) { ind.getAnimations().forEach(a => a.cancel()); Object.assign(ind.style, { transform: to, width: w, height: h }); return; }
  const from = { transform: ind.style.transform || to, width: ind.style.width || w, height: ind.style.height || h };
  Object.assign(ind.style, { transform: to, width: w, height: h }); ind.animate([from, { transform: to, width: w, height: h }], { duration: 600, easing: 'cubic-bezier(.19,1,.22,1)' });
  const sc = $('.wf-scroll'); if (sc.scrollWidth > sc.clientWidth) { const r = b.getBoundingClientRect(), q = sc.getBoundingClientRect(); sc.scrollBy({ left: r.left + r.width / 2 - (q.left + q.width / 2), behavior: 'smooth' }); } }
function vpill() { const b = $(`button[data-v="${view}"]`, vsw), ind = $('.wv-ind', vsw); if (!b) return; ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft}px)`; }

/* filtering: cards that leave shrink away, then everything still shown glides to its new place (FLIP) and newcomers rise in */
function setFilter(k) {
  filter = k; $$('button', filters).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); pill();
  try { history.replaceState(null, '', k === 'all' ? location.pathname : '?cat=' + k); } catch (e) {}
  const items = view === 'grid' ? cards : rows, box = view === 'grid' ? grid : list;
  const commit = () => { cards.forEach(c => c.el.hidden = !matches(c.p)); rows.forEach(r => r.el.hidden = !matches(r.p)); };
  items.forEach(c => c.el.getAnimations().forEach(a => a.cancel())); box.getAnimations().forEach(a => a.cancel()); clearTimeout(busy);
  if (calm) { commit(); draws(); return; }
  const leaving = items.filter(c => !c.el.hidden && !matches(c.p));
  const go = () => {
    const before = new Map(); items.forEach(c => { if (!c.el.hidden) before.set(c, c.el.getBoundingClientRect()); }); const h0 = box.offsetHeight;
    commit(); const h1 = box.offsetHeight; let n = 0;
    items.forEach(c => { if (c.el.hidden) return; const b = before.get(c), a = c.el.getBoundingClientRect();
      if (b && !leaving.includes(c)) { if (Math.abs(b.left - a.left) + Math.abs(b.top - a.top) + Math.abs(b.width - a.width) < 1) return;
        c.el.animate([{ transformOrigin: '0 0', transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width}, ${b.height / a.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 850, easing: EASE }); }
      else if (a.top < innerHeight + 200) { c.el.style.setProperty('--d', '0ms'); c.el.classList.add('in'); c.el.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 800, easing: EASE, delay: 100 + 50 * n++, fill: 'backwards' }); } });
    box.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 850, easing: EASE }); draws(); };
  if (!leaving.length) return go();
  leaving.forEach(c => c.el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], { duration: 280, easing: 'cubic-bezier(.55,0,1,.45)', fill: 'forwards' }));
  busy = setTimeout(() => { leaving.forEach(c => c.el.getAnimations().forEach(a => a.cancel())); go(); }, 280);
}

/* layout switch: the current view dips out, the other fades up with its first rows staggered */
function setView(v) { if (v === view) return; const show = v === 'grid' ? grid : list, hide = v === 'grid' ? list : grid; view = v; hidePrev();
  $$('button', vsw).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); vpill(); try { localStorage.setItem('workView', v); } catch (e) {}
  hide.classList.add('out');
  setTimeout(() => { hide.hidden = true; hide.classList.remove('out'); show.hidden = false; show.classList.add('out'); requestAnimationFrame(() => requestAnimationFrame(() => show.classList.remove('out'))); draws();
    if (!calm) [...show.children].filter(e => !e.hidden).slice(0, 8).forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 800, easing: EASE, delay: 45 * i, fill: 'backwards' })); }, calm ? 0 : 380); }
$$('button', vsw).forEach(b => b.addEventListener('click', () => setView(b.dataset.v)));

/* index preview: a card that trails the pointer, tilting with its speed; images cross-fade with a soft blur */
let px = 0, py = 0, cx = 0, cy = 0, pon = false, cur = -1;
function showPrev(i, e) { if (!matchMedia('(hover: hover) and (min-width: 761px)').matches) return; if (!pon) { cx = px = e.clientX; cy = py = e.clientY; } pon = true; prev.classList.add('on');
  if (i === cur) return; cur = i; const els = [...prev.children]; els.forEach(x => x.classList.remove('was')); els.forEach(x => { if (x.classList.contains('on')) { x.classList.remove('on'); x.classList.add('was'); } });
  const el = els[i]; if (el.tagName === 'CANVAS') drawCv(el, ALL_PROJECTS[i], 5); el.classList.add('on'); }
function hidePrev() { pon = false; prev.classList.remove('on'); }
list.addEventListener('pointerleave', hidePrev);
addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; }, { passive: true });
addEventListener('scroll', () => { if (pon && !list.matches(':hover')) hidePrev(); }, { passive: true });

/* generated covers: one still frame each, animated only under the pointer */
let hover = null;
function drawCv(cv, p, t) { const b = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.round(b.width * d), h = Math.round(b.height * d); if (!w || !h) return false;
  if (Math.abs(cv.width - w) > 20 || Math.abs(cv.height - h) > 20) { cv.width = w; cv.height = h; } SCENES[p.scene](cv.getContext('2d'), cv.width, cv.height, t, p.seed); return true; }
const draw = (c, t) => { if (c.cv && !c.el.hidden && c.el.offsetParent) c.drawn = drawCv(c.cv, c.p, t) || c.drawn; };
const draws = () => [...cards, ...rows].forEach(c => c.seen && draw(c, 5));
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); const c = cards.find(c => c.el === e.target) || rows.find(r => r.el === e.target); if (c) { c.seen = true; draw(c, 5); } }), { threshold: .12 });

(function frame(now) { requestAnimationFrame(frame);
  if (hover && hover.cv) draw(hover, now / 1000);
  /* grid cards: the frame tilts toward the pointer, the picture drifts the other way, a soft light follows, the badge leans in */
  if (!calm) cards.forEach(c => { const k = c.k; if (!k || (!k.th && k.h < .002 && Math.abs(k.x) + Math.abs(k.y) < .002)) return;
    k.x += (k.tx - k.x) * .12; k.y += (k.ty - k.y) * .12; k.h += (k.th - k.h) * .1;
    c.fr.style.transform = `perspective(900px) rotateX(${(-k.y * 5 * k.h).toFixed(2)}deg) rotateY(${(k.x * 7 * k.h).toFixed(2)}deg) translateY(${(-6 * k.h).toFixed(2)}px)`;
    c.im.style.transform = `translate(${(-k.x * 16 * k.h).toFixed(2)}px, ${(-k.y * 12 * k.h).toFixed(2)}px) scale(${(1.02 + .08 * k.h).toFixed(3)})`;
    c.gl.style.cssText = `opacity:${(k.h * .9).toFixed(3)};--gx:${((k.x + 1) * 50).toFixed(1)}%;--gy:${((k.y + 1) * 50).toFixed(1)}%`;
    if (c.go) c.go.style.translate = `${(k.x * 10 * k.h).toFixed(1)}px ${(k.y * 10 * k.h).toFixed(1)}px`; });
  if (!pon && getComputedStyle(prev).opacity === '0') return;
  if (pon && cur >= 0 && prev.children[cur].tagName === 'CANVAS') drawCv(prev.children[cur], ALL_PROJECTS[cur], now / 1000);
  const dx = px - cx; cx += dx * .13; cy += (py - cy) * .13; const w = prev.offsetWidth, h = prev.offsetHeight;
  const G = 84, x = cx + G + w > innerWidth - 16 ? cx - G - w : cx + G, y = Math.min(innerHeight - h - 16, Math.max(16, cy - h / 2));
  prev.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${clamp(dx * .04, -7, 7)}deg) scale(${pon ? 1 : .9})`; })(performance.now());

let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { pill(true); vpill(); draws(); }, 120); });
onLang(render); apply(); arrive();
})();

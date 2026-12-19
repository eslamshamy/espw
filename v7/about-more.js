/* About, more: my philosophy, stages of work, research and talks, outside the studio. They were four parts of the old About page. Philosophy and stages keep
   their boards exactly; research and photos sit in the letter's column. All take the site's own surfaces and tint. The text comes from i18n.js and the papers from scenes.js (RESEARCH).
   Photos: put the images in assets/photos/ and list their file names under the place they belong to in PHOTOS below; an empty place keeps its dotted frames. */
(() => {
  'use strict';
  const D = document, root = D.documentElement, I = typeof I18N !== 'undefined' ? I18N : null;
  const AR = !!D.querySelector('meta[name=page-lang]') || root.lang === 'ar', ln = AR ? 'ar' : 'en', X = AR ? 1 : 0;
  if (!I || !D.getElementById('phCards')) return;
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = (k) => (I[ln] && I[ln][k] !== undefined ? I[ln][k] : I.en[k]);
  const $ = (s, c = D) => c.querySelector(s), $$ = (s, c = D) => [...c.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  const reveal = (el) => { if (CALM) el.classList.add('in'); else io.observe(el); };

  /* headings */
  $('#resH').innerHTML = T('resH');
  $('#outH').textContent = T('phH'); $('#outS').textContent = T('phCam');

  /* ---- my philosophy and stages of work: the same ideas as on the old About page (rings that turn one step at a time as you scroll, a card for
     each principle with a story behind it; a rising line of stages with a pin for each), drawn to fit the letter's column in the site's own surfaces and tint ---- */
  const phone = matchMedia('(max-width: 767px)'), clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const EMB = [
    () => { let g = ''; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g += `<circle cx="${93.5 + Math.cos(a) * 26}" cy="${61.5 + Math.sin(a) * 26}" r="17"/>`; } return g + '<circle cx="93.5" cy="61.5" r="11" class="hole"/>'; },
    () => { let g = ''; for (let k = 0; k < 6; k++) g += `<rect x="88" y="16" width="11" height="45" rx="5.5" transform="rotate(${k * 60} 93.5 61.5)"/>`; return g; },
    () => { let g = ''; for (let k = 0; k < 24; k++) g += `<rect x="92" y="12" width="3" height="30" rx="1.5" transform="rotate(${k * 15} 93.5 61.5)"/>`; return g; },
    () => { let d = ''; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12 - Math.PI / 2, r = k % 2 ? 22 : 50; d += (k ? 'L' : 'M') + (93.5 + Math.cos(a) * r).toFixed(1) + ' ' + (61.5 + Math.sin(a) * r).toFixed(1); } return `<path d="${d}Z"/>`; },
    () => { let g = ''; [[0, 1, 7], [1, 10, 3.2], [2, 19, 2.6], [3, 28, 2.1], [4, 37, 1.7], [5, 46, 1.3]].forEach(([k, r, d]) => { const n = k ? k * 8 : 1; for (let m = 0; m < n; m++) { const a = m / n * Math.PI * 2; g += `<circle cx="${(93.5 + Math.cos(a) * r).toFixed(1)}" cy="${(61.5 + Math.sin(a) * r).toFixed(1)}" r="${d}"/>`; } }); return g; }];
  /* each principle opens a story from a real project: slug, picture, name, kind and year, one line */
  const STORY = [['imet', 'img/imet-1-800.webp', ['Explore Imet', 'استكشف إيمت'], ['Immersive media · 2026', 'وسائط غامرة · 2026'], ['A lost Delta city, reimagined with its community and shown in a 360° dome.', 'مدينة مفقودة في الدلتا، أُعيد تخيّلها مع مجتمعها وعُرضت في قبة 360°.']],
    ['bahrain-pavilion', 'img/bahrain-pavilion-1-800.webp', ['Bahrain Pavilion', 'جناح البحرين'], ['Competition · Venice Biennale 2025', 'مسابقة · بينالي البندقية 2025'], ['Cool Migrations: adapting traditional cooling to a warming world.', 'هجرات باردة: تكييف أساليب التبريد التقليدية مع عالم يزداد حرارة.']],
    ['biomorphic-shell', 'img/biomorphic-shell-5-800.webp', ['Biomorphic Shell', 'Biomorphic Shell'], ['Studio project · 2025', 'مشروع استوديو · 2025'], ['A fungi-inspired lattice that grows around a tree, 3D-printed in bio-material.', 'شبكة مستوحاة من الفطريات تنمو حول شجرة، مطبوعة بمادة حيوية.']],
    ['bauhausifier', 'img/bauhausifier-6-800.webp', ['The Bauhausifier', 'The Bauhausifier'], ['Installation · 2025', 'عمل تركيبي · 2025'], ['Strike a pose and get Bauhaus architecture, generated live.', 'اتخذ وضعية واحصل على عمارة باوهاوس تُولَّد لحظياً.']],
    ['hidd-eskan', 'img/cover-hidd-eskan-800.webp', ['Hidd Eskan', 'بيت الحد'], ['Residential house · 2021', 'منزل سكني · 2021'], ['A two-floor villa for a family of five, from sketch to site.', 'فيلا من طابقين لعائلة من خمسة أفراد، من الرسم إلى الموقع.']]];
  const RING = [[116, 225], [150, 90], [184, 135], [218, 315], [252, 180]];   /* radius, how far it turns */
  const STX = [279, 405, 535, 662, 791, 919, 1050], STY = [312, 286, 260, 234, 208, 182, 158];   /* where the stage pins stood on the old board */
  const K = T('philK'), PH = T('phil'), ST = T('stages'), N = PH.length;
  $('#phS').textContent = T('philSub'); $('#phH').textContent = T('philH');
  $('#rings').innerHTML = RING.map(([r], k) => `<g class="rg" data-k="${k}"><circle cx="252" cy="252" r="${r}"/><text x="252" y="${252 - r + 17}" text-anchor="middle" dominant-baseline="central" dir="ltr">${esc(K[k])}</text></g>`).join('') + '<circle cx="252" cy="252" r="82" class="core"/>';
  $('#phCards').innerHTML = PH.map((x, i) => `<article class="pcd" data-i="${i}" style="z-index:${i + 2}">
      <h4>${esc(x[0])}</h4>
      <div class="pcd-img" aria-hidden="true"><i class="glow g${i}"></i><svg viewBox="0 0 187 123">${EMB[i]()}</svg></div>
      <p>${esc(x[1])}</p><button type="button" class="pcd-more" data-i="${i}">${esc(T('philMore'))}</button></article>`).join('');
  /* while the philosophy is pinned, each step of scroll turns one ring and brings in the next card; the ones before it settle behind */
  const phTrack = $('#phTrack'), STEP = 260, ezo = (t) => 1 - Math.pow(1 - t, 3), ezio = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const phTick = () => { const rings = $$('#rings .rg'), cards = $$('#phCards .pcd');
    if (phone.matches || CALM) { rings.forEach((g) => { g.style.transform = ''; }); cards.forEach((c) => { c.style.cssText = c.style.cssText.replace(/transform[^;]*;?|opacity[^;]*;?/g, ''); }); return; }
    const p = Math.max(0, -phTrack.getBoundingClientRect().top) / STEP, dir = AR ? -1 : 1;
    rings.forEach((g, k) => { const t = ezio(clamp(p - k)), a = RING[k][1]; g.style.transform = `rotate(${(-a + a * t).toFixed(2)}deg)`; });
    const gcR = $('#idc .gc'), stR = $('#phStage').getBoundingClientRect(), cw = cards[0].offsetWidth;
    /* each card starts hidden behind the photo card and slides out from under it to its place */
    const from = gcR ? (gcR.getBoundingClientRect().left + gcR.offsetWidth / 2) - (AR ? stR.left + cw / 2 : stR.right - cw / 2) : -(AR ? -1 : 1) * 460;
    cards.forEach((c, i) => { const t = ezo(clamp(p - i)), d = Math.max(0, p - i - 1);
      c.style.transform = `translate3d(${(from * (1 - t)).toFixed(1)}px, ${(-26 * Math.min(d, 3)).toFixed(1)}px, 0) scale(${(1 - .045 * Math.min(d, 3)).toFixed(3)})`;
      c.style.opacity = String(p < i - .02 ? 0 : Math.max(0, 1 - .22 * Math.max(0, d - 1))); }); };
  addEventListener('scroll', phTick, { passive: true }); addEventListener('resize', phTick);
  if (window.ResizeObserver) new ResizeObserver(phTick).observe($('#phStage')); phTick();

  /* stages: a rising line, a pin for each stage, and the stage you point at written out under it */
  const W = 612, H = 268, sx = (W - 48) / 901, sy = (H - 44) / 340, CX = (x) => { const v = 24 + (x - 279) * sx; return AR ? W - v : v; }, CY = (y) => 20 + (y - 130) * sy;
  const pk = STX.map((x, i) => [CX(x), CY(STY[i] + 90)]), x0 = CX(279), x1 = CX(1180), base = CY(470);
  let d = `M${x0.toFixed(1)} ${base.toFixed(1)} L${pk[0][0].toFixed(1)} ${pk[0][1].toFixed(1)}`;
  for (let i = 0; i < pk.length - 1; i++) { const m = (pk[i][0] + pk[i + 1][0]) / 2, v = Math.max(pk[i][1], pk[i + 1][1]) + 38 * sy; d += ` L${m.toFixed(1)} ${v.toFixed(1)} L${pk[i + 1][0].toFixed(1)} ${pk[i + 1][1].toFixed(1)}`; }
  d += ` L${x1.toFixed(1)} ${(pk[pk.length - 1][1] + 40 * sy).toFixed(1)}`;
  const grid = [279, 342, 405, 471, 535, 600, 662, 728, 791, 856, 919, 985, 1050, 1114, 1180].map((g) => `<line x1="${CX(g).toFixed(1)}" x2="${CX(g).toFixed(1)}" y1="${CY(100).toFixed(1)}" y2="${base.toFixed(1)}"/>`).join('');
  $('#wsI').textContent = T('wsIntro'); $('#wsH').textContent = T('wsH'); $('#wsCta').textContent = T('wsCta');
  $('#stChart').innerHTML = `<svg class="st-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="stg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--gl)" stop-opacity=".3"/><stop offset="1" stop-color="var(--gl)" stop-opacity="0"/></linearGradient><filter id="stbl" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="12"/></filter></defs>
    <g class="st-grid">${grid}</g><ellipse class="st-blob" cx="${CX(550).toFixed(1)}" cy="${(base - 8).toFixed(1)}" rx="64" ry="12" filter="url(#stbl)"/><ellipse class="st-blob" cx="${CX(910).toFixed(1)}" cy="${(base - 22).toFixed(1)}" rx="50" ry="18" filter="url(#stbl)"/>
    <path d="${d} L${x1.toFixed(1)} ${base.toFixed(1)}Z" fill="url(#stg1)"/><path d="${d}" class="edge" pathLength="1"/></svg>
    ${ST.map((x, i) => `<button type="button" class="sg${i ? '' : ' on'}" data-i="${i}" style="inset-inline-start:${(CX(STX[i]) / W * 100).toFixed(2)}%;top:${(CY(STY[i]) / H * 100).toFixed(2)}%;--i:${i};--len:${(((pk[i][1] - CY(STY[i])) / H) * 100).toFixed(2)}%" aria-label="${esc(x[0])}. ${esc(x[1])}"><i class="ln"></i><b class="dt"></b><span class="pl" dir="ltr">${esc(x[0])}</span></button>`).join('')}`;
  const card = $('#stCard'), pins = $$('#stChart .sg'), say = (i) => { pins.forEach((p, k) => p.classList.toggle('on', k === i)); card.innerHTML = `<b dir="auto">${esc(ST[i][0])}. ${esc(ST[i][1])}</b><p>${esc(ST[i][2])}</p>`; };
  say(0); pins.forEach((p, i) => { p.addEventListener('pointerenter', () => say(i)); p.addEventListener('focus', () => say(i)); p.addEventListener('click', () => say(i)); });
  reveal($('#stChart'));

  /* a story from practice, and the photo viewer, share one overlay */
  let sm = null, back = null;
  const close = () => { sm.classList.remove('on'); root.classList.remove('abm-open'); back && back.focus && back.focus({ preventScroll: true }); };
  const modal = (inner, cls) => {
    if (!sm) { sm = D.createElement('div'); sm.className = 'abm-sm'; sm.setAttribute('role', 'dialog'); sm.setAttribute('aria-modal', 'true'); D.body.appendChild(sm);
      sm.addEventListener('click', (e) => { if (e.target === sm || e.target.closest('.abm-x')) close(); });
      addEventListener('keydown', (e) => { if (!sm.classList.contains('on')) return; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true); }
    const was = sm.classList.contains('on'); if (!was) back = D.activeElement; sm.className = 'abm-sm ' + (cls || '') + (was ? ' on' : ''); sm.innerHTML = `<button type="button" class="abm-x" aria-label="${AR ? 'إغلاق' : 'Close'}"></button>` + inner;
    root.classList.add('abm-open'); if (!was) requestAnimationFrame(() => sm.classList.add('on')); $('.abm-x', sm).focus({ preventScroll: true }); };
  const story = (i) => { const s = STORY[i], P = PH[i], pr = AR ? 'ar/' : '';
    modal(`<div class="abm-p"><span class="abm-kick">${esc(T('philStory'))}</span><h4>${esc(P[0])}</h4><p class="br">${esc(s[2][X])} · ${esc(s[3][X])}</p><p>${esc(s[4][X])}</p>
      <img src="${s[1]}" alt="${esc(s[2][X])}" loading="lazy" decoding="async"><a class="abm-a" href="${pr}work/${s[0]}/">${esc(T('philOpen'))} <span aria-hidden="true">→</span></a></div>`); };
  $$('.pcd-more').forEach((b) => b.addEventListener('click', () => story(+b.dataset.i)));

  /* ---- research and talks ---- */
  if (typeof RESEARCH !== 'undefined') {
    const KI = T('kinds'), OP = T('open');
    $('#rs').innerHTML = `<ul class="abm-acc">${RESEARCH.map((r) => `<li class="abm-rv"><button type="button" aria-expanded="false"><span class="mono a">${esc(r[0])}</span><b class="t" dir="ltr">${esc(r[1])}</b><span class="mono kind">${esc(KI[r[3]] || r[3])}</span><i class="pm" aria-hidden="true"></i></button>
      <div class="more"><div><p dir="ltr">${esc(r[2])}${r[4] ? `<br><a class="mono" href="${esc(r[4])}" target="_blank" rel="noopener">${esc(OP)}</a>` : ''}</p></div></div></li>`).join('')}</ul>`;
    $$('#rs li').forEach(reveal);
  }
  /* one row open at a time in each list */
  $$('.abm-acc').forEach((ul) => ul.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !ul.contains(b)) return; const li = b.parentElement, open = !li.classList.contains('open');
    $$('li.open', ul).forEach((o) => { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); });
    li.classList.toggle('open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false'); }));

  /* ---- outside the studio ---- */
  const PHOTOS = [
    { place: ['Place one', 'المكان الأول'], files: [], n: 7 },
    { place: ['Place two', 'المكان الثاني'], files: [], n: 5 },
    { place: ['Place three', 'المكان الثالث'], files: [], n: 8 }];
  $('#phs').innerHTML = PHOTOS.map((g, gi) => `<div class="phg abm-rv"><div class="phr">${(g.files.length ? g.files : Array.from({ length: g.n })).map((f, i) => f
      ? `<button type="button" class="th" data-g="${gi}" data-i="${i}" aria-label="${esc(g.place[X])} ${i + 1}"><img src="assets/photos/${esc(f)}" alt="${esc(g.place[X])}" loading="lazy" decoding="async"></button>`
      : `<span class="th empty" aria-hidden="true" style="--d:${(i * 7 + gi * 3) % 11}"></span>`).join('')}</div>${g.files.length ? `<span class="mono pl">${esc(g.place[X])}</span>` : ''}</div>`).join('');
  $$('#phs .phg').forEach(reveal);
  const shot = (g, i) => { const f = PHOTOS[g].files, k = (i + f.length) % f.length;
    modal(`<figure class="abm-ph"><img src="assets/photos/${esc(f[k])}" alt="${esc(PHOTOS[g].place[X])}"><figcaption class="mono">${esc(PHOTOS[g].place[X])} · ${k + 1} / ${f.length}</figcaption></figure>
      <button type="button" class="abm-n abm-pv" aria-label="${AR ? 'التالي' : 'Previous'}">‹</button><button type="button" class="abm-n abm-nx" aria-label="${AR ? 'السابق' : 'Next'}">›</button>`, 'photo');
    $('.abm-pv', sm).addEventListener('click', (e) => { e.stopPropagation(); shot(g, k - 1); }); $('.abm-nx', sm).addEventListener('click', (e) => { e.stopPropagation(); shot(g, k + 1); }); };
  $$('#phs .th[data-g]').forEach((b) => b.addEventListener('click', () => shot(+b.dataset.g, +b.dataset.i)));
})();

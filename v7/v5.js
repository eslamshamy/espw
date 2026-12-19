/* v5 shared layer: words in the page's language, the bar (scroll state, link indicator, phone menu), the quick read sheet,
   the cursor, magnetic buttons, the clock, the language switch. Every page loads it after i18n.js and projects-data.js. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const SHELL = !!window.Shell;   /* the inner pages keep their own shell (language, page logic); v5 adds the bar, quick read and cursor on top */
const AR0 = !!document.querySelector('meta[name=page-lang]') || root.lang === 'ar';
const curLang = () => (SHELL ? Shell.lang() : (AR0 ? 'ar' : 'en'));
let lang = curLang(), AR = lang === 'ar';
if (!SHELL && AR) { root.lang = 'ar'; root.dir = 'rtl'; }
const T = (k) => { const l = curLang(); return I18N[l] && I18N[l][k] !== undefined ? I18N[l][k] : I18N.en[k]; };
if (SHELL) { window.NAVDELAY = 0; root.classList.add('blue'); }   /* the inner pages are always the night sheet now */   /* the browser's own page transition replaces the old column curtain */
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMAIL = ['info', 'eslamshamy.com'].join('@');   /* built here so the address isn't sitting in the page source for scrapers */
const projHref = (p) => p.caseId ? 'work/' + p.caseId + '/' : (p.href || 'work.html');
window.V5 = { $, $$, T, lang, AR, FINE, CALM, EMAIL, projHref };
if (SHELL) Shell.onLang(() => { lang = curLang(); AR = lang === 'ar'; V5.lang = lang; V5.AR = AR; });

/* ---------- words ---------- */
$$('[data-i18n]').forEach((el) => { const v = T(el.dataset.i18n); if (typeof v === 'string') el.textContent = v; });
$$('[data-i18n-label]').forEach((el) => { const v = T(el.dataset.i18nLabel); if (typeof v === 'string') el.setAttribute('aria-label', v); });

/* ---------- the language button: go to this page's twin in the other language ---------- */
const lb = $('#lang');
if (lb && !SHELL) lb.addEventListener('click', () => {
  const p = location.pathname, h = location.hash;
  const to = AR ? p.replace(/\/ar\//, '/') : p.replace(/\/([^/]*)$/, '/ar/$1');
  try { localStorage.setItem('lang', AR ? 'en' : 'ar'); } catch (e) {}
  if (window.LSW) LSW.nav(!AR, to + h); else location.href = to + h;
});

/* ---------- the bar ---------- */
const bar = $('#bar');
if (bar) {
  let last = -1; const onScroll = () => { const s = scrollY > 24; if (s !== last) { bar.classList.toggle('scrolled', s); last = s; } };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  /* the current page's link */
  const here = location.pathname.replace(/^.*\/(ar\/)?/, '') || 'index.html';
  $$('.vlinks a').forEach((a) => { const f = a.getAttribute('href'); if (f === here || (here.startsWith('work') && f === 'work.html' && /work\//.test(location.pathname))) a.setAttribute('aria-current', 'page'); });
  /* one line under the links slides to whichever is hovered, and rests under the current one */
  const ind = $('.vlinks-ind'), links = $('.vlinks');
  const put = (a) => { if (!a) { ind.style.opacity = 0; return; } ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px'; ind.style.opacity = 1; };
  if (ind) { const cur = () => $('.vlinks a[aria-current=page]'); requestAnimationFrame(() => put(cur()));
    $$('.vlinks a').forEach((a) => a.addEventListener('pointerenter', () => put(a)));
    links.addEventListener('pointerleave', () => put(cur())); document.fonts && document.fonts.ready.then(() => put(cur())); }
  /* the phone menu */
  const mb = $('#menuBtn'), menu = $('#menu');
  if (mb && menu) {
    const set = (o) => { mb.setAttribute('aria-expanded', o); mb.setAttribute('aria-label', o ? T('v5Close') : T('v5Menu')); menu.hidden = !o; requestAnimationFrame(() => menu.classList.toggle('open', o)); document.body.style.overflow = o ? 'hidden' : ''; if (o) menu.querySelector('a').focus(); };
    mb.addEventListener('click', () => set(mb.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); if (e.target.closest('#mQ')) { set(false); V5.quick && V5.quick(true); } });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); mb.focus(); } });
  }
}

/* ---------- the quick read: one sheet with everything a recruiter needs ---------- */
const qb = $('#qBtn'), qs = $('#quick'), qi = $('#qIn');
if (qb && qs && qi) {
  const TOP = ['sensors', 'imet', 'a2o'];
  const fill = () => {
    const spec = T('v5Spec').map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    const lang = curLang(), AR = lang === 'ar';
    const tops = (window.ALL_PROJECTS ? TOP : []).map((s) => ALL_PROJECTS.find((p) => p.slug === s)).filter(Boolean).map((p) => { const x = p[lang] || p.en;
      return `<li><a href="${projHref(p)}">${p.img ? `<img src="${p.img.replace(/\.webp$/, '-800.webp')}" alt="" loading="lazy">` : '<span></span>'}<span><b>${x.title}</b><small>${x.kind}</small></span><span aria-hidden="true">${AR ? '←' : '→'}</span></a></li>`; }).join('');
    qi.innerHTML = `<div class="q-top"><span class="mono">${T('v5QHead')}</span><button type="button" class="q-x" id="qX" aria-label="${T('v5Close')}"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1 1 13"/></svg></button></div>
      <h2 id="q-h">${T('name')}</h2><p class="q-role">${T('v5QSub')}</p>
      <dl>${spec}</dl>
      <h3 class="mono">${T('v5QTop')}</h3><ol>${tops}</ol>
      <div class="acts"><a class="vbtn" href="assets/Eslam-ElShamy-CV.pdf" download="Eslam-ElShamy-CV.pdf">${T('v5DlCV')}</a><a class="vbtn vbtn-g" href="mailto:${EMAIL}">${EMAIL}</a><a class="vbtn vbtn-g" href="https://linkedin.com/in/eslamshamy" target="_blank" rel="noopener">LinkedIn ↗</a></div>`;
    $('#qX').addEventListener('click', () => set(false)); };
  let back = null;
  const set = (o) => { qb.setAttribute('aria-expanded', o);
    if (o) { back = document.activeElement; fill(); qs.hidden = false; requestAnimationFrame(() => qs.classList.add('open')); document.body.style.overflow = 'hidden'; setTimeout(() => $('#qX').focus(), 60); }
    else { qs.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => { qs.hidden = true; }, CALM ? 0 : 450); if (back) back.focus(); } };
  V5.quick = set;
  qb.addEventListener('click', () => set(qs.hidden));
  qs.addEventListener('click', (e) => { if (e.target === qs) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !qs.hidden) set(false);
    if (e.key === 'Tab' && !qs.hidden) { const f = $$('a, button', qi); if (!f.length) return; const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
  if (/[?&]quick\b/.test(location.search)) set(true);
}

/* ---------- the clock: Dessau time ---------- */
const clocks = $$('.clk');
if (clocks.length) { const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' });
  const tick = () => { const s = f.format(new Date()) + ' CET'; clocks.forEach((c) => { c.textContent = s; }); }; tick(); setInterval(tick, 20000); }

/* ---------- toast ---------- */
const toast = $('#toast'); let tt = 0;
V5.say = (m) => { if (!toast) return; toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2200); };

/* ---------- the cursor and magnetic buttons (fine pointers, motion allowed) ---------- */
if (FINE && !CALM) {
  const cur = $('.vcur');
  if (cur) {
    root.classList.add('has-cur'); const lab = cur.querySelector('span');
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, seen = false;
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; if (!seen) { cx = x; cy = y; seen = true; cur.classList.remove('off'); } }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.add('off'));
    addEventListener('pointerdown', () => cur.classList.add('down')); addEventListener('pointerup', () => cur.classList.remove('down'));
    document.addEventListener('pointerover', (e) => { const t = e.target.closest('[data-cur], a, button');
      const l = t && t.dataset.cur; cur.classList.toggle('lab', !!l); cur.classList.toggle('link', !!t && !l); if (l) lab.textContent = l; });
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); }; loop();
  }
  $$('.mag').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)'; b.style.transform = ''; setTimeout(() => { b.style.transition = ''; }, 600); });
  });
}
})();

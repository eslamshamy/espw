/* The phone's bottom bar, after quynh.moe's mobile view (the idea only; the markup, look and words are this site's own).
   A glass bar floats at the bottom of the screen: the menu on the left (the current page's name), search, light/dark and the interface
   preferences on the right. Tap the menu and the bar grows upward into a sheet with the pages and the other actions, and the page
   behind it blurs. Every action is the real button of the header, which stays on the page but is tucked away on a phone, so nothing
   here can drift from what the header does. Above 760px none of this shows. */
(() => {
  'use strict';
  const D = document, body = D.body, root = D.documentElement;
  const AR = !!D.querySelector('meta[name=page-lang]') || root.lang === 'ar';
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  if (!$('#tabs') || !$('#prefBtn')) return;
  const L = AR
    ? { menu: 'القائمة', close: 'إغلاق', search: 'بحث', theme: 'تبديل المظهر', pref: 'تفضيلات الواجهة', archive: 'الأرشيف', shortlist: 'قائمتي المختصرة', news: 'المستجدات', lang: 'English', talk: 'لنتحدث', views: 'الصفحات', cv: 'تحميل السيرة الذاتية', rv: 'عرض التوظيف', labels: { work: 'الأعمال', about: 'نبذة', blog: 'المدونة' } }
    : { menu: 'Menu', close: 'Close', search: 'Search the site', theme: 'Switch light and dark', pref: 'Interface preferences', archive: 'Archive', shortlist: 'Shortlist', news: 'What’s new', lang: 'العربية', talk: 'Let’s talk', views: 'Pages', cv: 'Download CV', rv: 'Recruiter view', labels: { work: 'Work', about: 'About', blog: 'Blog' } };
  /* the page names are read from the header so they always match it */
  const tabName = (k) => { const a = $(`#tabs a[data-tab=${k}] span`); return (a && a.textContent.trim()) || L.labels[k]; };
  const NAMES = () => ({ work: tabName('work'), about: L.labels.about, blog: tabName('blog') });

  /* a word whose letters roll up one after another when it is touched (Arabic stays whole: its letters join) */
  const roll = (t) => AR ? `<span class="rl-w"><i data-c="${t}">${t}</i></span>`
    : `<span class="rl" aria-hidden="true">${[...t].map((c, i) => c === ' ' ? '<span class="rl-s"> </span>' : `<span class="rl-c" style="--i:${i}"><i data-c="${c}">${c}</i></span>`).join('')}</span><span class="vh-sr">${t}</span>`;

  const ico = {
    search: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.6" cy="8.6" r="5.4"/><path d="m12.6 12.6 4.4 4.4"/></svg>',
    sun: '<svg class="i-sun" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.4"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4"/></svg>',
    moon: '<svg class="i-moon" viewBox="0 0 20 20" aria-hidden="true"><path d="M16.2 11.6A6.6 6.6 0 0 1 8.4 3.8a6.6 6.6 0 1 0 7.8 7.8z"/></svg>',
    pref: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h9M15 6h2M3 14h2M8 14h9"/><circle cx="13.5" cy="6" r="1.8"/><circle cx="6.5" cy="14" r="1.8"/></svg>',
    arrow: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 14 14 6M7.5 6H14v6.5"/></svg>'
  };
  const el = D.createElement('div'); el.className = 'mn'; el.id = 'mn'; el.dataset.open = 'false'; el.dir = AR ? 'rtl' : 'ltr';
  el.innerHTML = `<div class="mn-veil"></div>
  <div class="mn-card" role="dialog" aria-label="${L.menu}">
    <div class="mn-sheet" id="mnSheet" inert>
      <p class="mn-k">${L.views}</p>
      <nav class="mn-list" id="mnList" aria-label="${L.views}"></nav>
      <ul class="mn-more">
        <li><a class="mn-r" href="${AR ? 'ar/work.html' : 'work.html'}" id="mnArc"><span>${L.archive}</span>${ico.arrow}</a></li>
        <li><button type="button" class="mn-r" data-do="shortlist"><span>${L.shortlist}</span>${ico.arrow}</button></li>
        <li><button type="button" class="mn-r" data-do="rv"><span>${L.rv}</span>${ico.arrow}</button></li>
        <li><a class="mn-r" href="assets/Eslam-ElShamy-CV.pdf" download="Eslam-ElShamy-CV.pdf"><span>${L.cv}</span>${ico.arrow}</a></li>
        <li><button type="button" class="mn-r" data-do="news"><span>${L.news}</span>${ico.arrow}</button></li>
        <li><button type="button" class="mn-r" data-do="lang" lang="${AR ? 'en' : 'ar'}"><span>${L.lang}</span>${ico.arrow}</button></li>
      </ul>
      <p class="mn-k mn-talk">${L.talk}</p>
      <a class="mn-mail" id="mnMail" href="#" dir="ltr"></a>
      <p class="mn-copy" id="mnCopy"></p>
    </div>
    <div class="mn-bar">
      <button type="button" class="mn-tg" id="mnTg" aria-expanded="false" aria-controls="mnSheet">
        <span class="mn-dots" aria-hidden="true">${'<i></i>'.repeat(9)}</span><span class="mn-lab" id="mnLab"></span>
      </button>
      <div class="mn-sq">
        <button type="button" class="mn-s" data-do="search" aria-label="${L.search}">${ico.search}</button>
        <button type="button" class="mn-s" data-do="theme" aria-label="${L.theme}">${ico.sun}${ico.moon}</button>
        <button type="button" class="mn-s" data-do="pref" aria-label="${L.pref}">${ico.pref}</button>
      </div>
    </div>
  </div>`;
  body.append(el);

  const tg = $('#mnTg', el), lab = $('#mnLab', el), list = $('#mnList', el), sheet = $('#mnSheet', el);
  const drawList = () => { const n = NAMES(); list.innerHTML = ['work', 'about', 'blog'].map((k) => `<a class="mn-it" href="#${k}" data-tab="${k}" data-k="${k}">${roll(n[k])}</a>`).join('');
    cur(); };
  const view = () => body.dataset.v || 'work';
  const cur = () => { $$('.mn-it', list).forEach((a) => { const on = a.dataset.k === view(); a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); };
  const sbOpen = () => body.classList.contains('sb-open');
  const label = () => { const n = NAMES(); lab.innerHTML = roll(el.dataset.open === 'true' || sbOpen() ? L.close : (n[view()] || n.work)); };
  const copy = () => { const f = $('.c-foot > span, .c-foot span'); $('#mnCopy', el).textContent = f ? f.textContent.trim() : ''; };
  const mail = () => { copy(); const m = D.getElementById('mail'); const a = $('#mnMail', el); if (m && m.getAttribute('href') && m.getAttribute('href') !== '#') { a.href = m.href; a.textContent = m.textContent.trim() || m.getAttribute('href').replace(/^mailto:/, ''); a.hidden = false; $('.mn-talk', el).hidden = false; } else { a.hidden = true; $('.mn-talk', el).hidden = true; } };

  let cl = 0;
  const set = (o) => { clearTimeout(cl); el.dataset.open = String(o); tg.setAttribute('aria-expanded', String(o));
    if (o) { mail(); sheet.removeAttribute('inert'); root.classList.add('mn-lock'); } else { sheet.setAttribute('inert', ''); root.classList.remove('mn-lock'); }
    label(); };
  const open = () => el.dataset.open === 'true';

  tg.addEventListener('click', () => { if (sbOpen()) { const b = $('#sbBtn'); b && b.click(); return; } set(!open()); });
  $('.mn-veil', el).addEventListener('click', () => set(false));
  D.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open()) { set(false); tg.focus(); } });
  /* a finger swipe down on the sheet puts it away */
  { let y0 = null; sheet.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; }, { passive: true });
    sheet.addEventListener('touchend', (e) => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 70) set(false); y0 = null; }, { passive: true }); }

  const act = {
    search: () => { set(false); const b = $('.qs-b'); b && b.click(); },
    theme: () => { const lightNow = root.dataset.theme === 'light'; const b = $(`#pref [data-k=theme] [data-v=${lightNow ? 'dark' : 'light'}]`); b && b.click(); },
    pref: () => { set(false); const b = $('#prefBtn'); b && b.click(); },
    shortlist: () => { set(false); const b = $('#sbBtn'); b && !sbOpen() && b.click(); },
    rv: () => { set(false); const b = $('#rvBtn'); b && b.click(); },
    news: () => { set(false); const b = $('#nfBtn'); b && b.click(); },
    lang: () => { const b = $(`#pref [data-lang=${AR ? 'en' : 'ar'}]`); if (b) b.click(); }
  };
  el.addEventListener('click', (e) => { const d = e.target.closest('[data-do]'); if (d && act[d.dataset.do]) { act[d.dataset.do](); return; }
    if (e.target.closest('.mn-it, #mnArc, .mn-more a, .mn-mail')) set(false); });

  /* the label and the highlighted page follow the page being shown, and the sidebar turns the label into Close */
  new MutationObserver(() => { cur(); label(); }).observe(body, { attributes: true, attributeFilter: ['data-v', 'class'] });
  addEventListener('resize', () => { if (!matchMedia('(max-width: 760px)').matches && open()) set(false); });
  /* a quick roll on tap, for fingers that cannot hover */
  el.addEventListener('pointerdown', (e) => { const t = e.target.closest('.mn-it, .mn-tg'); if (!t || e.pointerType === 'mouse') return; t.classList.add('rolled'); setTimeout(() => t.classList.remove('rolled'), 700); });

  drawList(); label();
  /* the header's labels are drawn by home5.js and the language may switch in place: redraw when they change */
  D.addEventListener('kpref', () => { drawList(); label(); });
  setTimeout(() => { drawList(); label(); }, 600);
})();

/* The case page on a phone, after quynh.moe: the header tucks away and two small buttons sit in the bottom corners, "i" for the
   project's facts and × to go back to the work. The "i" opens a glass sheet with the name, the outcomes and the page's own actions
   (shortlist, recruiter view, preferences, search, next project). Each action presses the real header button, so the two can't drift.
   The sheet is read from the page when it is opened, so it always matches the project and the language. Above 760px nothing shows. */
(() => {
  'use strict';
  const D = document, root = D.documentElement;
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const close = $('#close'); if (!close) return;
  const AR = root.lang === 'ar' || root.dir === 'rtl';
  const L = AR ? { info: 'عن المشروع', shut: 'إغلاق', back: 'العودة إلى الأعمال', next: 'المشروع التالي' } : { info: 'About this project', shut: 'Close', back: 'Back to all work', next: 'Next project' };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ic = { x: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>', i: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="5.6" r="1.1" fill="currentColor" stroke="none"/><path d="M10 9v6"/></svg>',
    go: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 14 14 6M7.5 6H14v6.5"/></svg>' };
  const el = D.createElement('div'); el.className = 'cn'; el.dataset.open = 'false'; el.dir = AR ? 'rtl' : 'ltr';
  el.innerHTML = `<div class="cn-veil"></div><div class="cn-sheet" id="cnSheet" role="dialog" aria-label="${L.info}" inert></div>
    <button type="button" class="cn-b cn-i" id="cnI" aria-expanded="false" aria-controls="cnSheet" aria-label="${L.info}">${ic.i}</button>
    <a class="cn-b cn-x" id="cnX" href="${esc(close.getAttribute('href'))}" aria-label="${esc(close.getAttribute('aria-label') || L.shut)}">${ic.x}</a>`;
  D.body.append(el);
  const sheet = $('#cnSheet', el), bi = $('#cnI', el), bx = $('#cnX', el);
  bx.setAttribute('aria-label', (close.getAttribute('aria-label') || $('.back') && $('.back').textContent.trim() || L.back));

  const rowFor = (btn, key) => { if (!btn || btn.hidden) return ''; const t = btn.getAttribute('aria-label') || btn.textContent.trim(); return t ? `<li><button type="button" class="cn-r" data-do="${key}"><span>${esc(t)}</span>${ic.go}</button></li>` : ''; };
  const build = () => {
    const ov = $('#ov'), t = ov && $('h1', ov), yr = ov && $('.yr', ov), one = ov && $('.one', ov), lead = ov && $('.lead', ov), imp = ov ? $$('.impact li', ov) : [], tags = ov ? $$('.tags li', ov) : [];
    const nx = $('.next'), bk = $('.back'), rv = $('#rvLink');
    sheet.innerHTML = `<div class="cn-in"><p class="cn-h"><b>${t ? esc(t.textContent) : ''}</b>${yr ? `<span dir="ltr">${esc(yr.textContent)}</span>` : ''}</p>
      ${one ? `<p class="cn-one">${one.innerHTML}</p>` : ''}${lead ? `<p class="cn-lead">${esc(lead.textContent)}</p>` : ''}
      ${imp.length ? `<ul class="cn-imp">${imp.map((li) => `<li><b>${esc($('b', li).textContent)}</b><span>${esc($('span', li).textContent)}</span></li>`).join('')}</ul>` : ''}
      ${tags.length ? `<ul class="cn-tags">${tags.map((li) => `<li>${esc(li.textContent)}</li>`).join('')}</ul>` : ''}
      <ul class="cn-more">${rowFor($('#svBtn'), 'save')}${rv ? `<li><a class="cn-r" href="${esc(rv.getAttribute('href'))}"><span>${esc(rv.getAttribute('aria-label') || '')}</span>${ic.go}</a></li>` : ''}${rowFor($('.qs-b'), 'search')}${rowFor($('#prefBtn'), 'pref')}
      ${nx ? `<li><a class="cn-r" href="${esc(nx.getAttribute('href'))}"><span>${esc(L.next)}: ${esc($('b', nx) ? $('b', nx).textContent : '')}</span>${ic.go}</a></li>` : ''}</ul></div>`; };
  let sy = 0;
  const set = (o) => { el.dataset.open = String(o); bi.setAttribute('aria-expanded', String(o)); bi.innerHTML = o ? ic.x : ic.i; bi.setAttribute('aria-label', o ? L.shut : L.info);
    if (o) { build(); sheet.removeAttribute('inert'); root.classList.add('cn-lock'); } else { sheet.setAttribute('inert', ''); root.classList.remove('cn-lock'); } };
  bi.addEventListener('click', () => set(el.dataset.open !== 'true'));
  $('.cn-veil', el).addEventListener('click', () => set(false));
  D.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.dataset.open === 'true') { set(false); bi.focus(); } });
  { let y0 = null; sheet.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; }, { passive: true });
    sheet.addEventListener('touchend', (e) => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 80 && sheet.scrollTop <= 0) set(false); y0 = null; }, { passive: true }); }
  const act = { save: () => { const b = $('#svBtn'); b && b.click(); set(false); }, search: () => { set(false); const b = $('.qs-b'); b && b.click(); }, pref: () => { set(false); const b = $('#prefBtn'); b && b.click(); } };
  sheet.addEventListener('click', (e) => { const d = e.target.closest('[data-do]'); if (d && act[d.dataset.do]) act[d.dataset.do](); });
  addEventListener('resize', () => { if (!matchMedia('(max-width: 760px)').matches && el.dataset.open === 'true') set(false); });
})();

/* Search, in the top bar beside the view tabs. The magnifier is a small pill; pressed, it stretches sideways into a field (the
   tabs make room), and a tray unfolds under it: a few places to start when the field is empty, the best matches as you type.
   Closing runs it backwards: the tray folds up, then the pill shrinks back into the magnifier. The index and the way each hit
   is reached (the little guide walks there, or the page just goes) come from guide.js. "/" or Cmd/Ctrl+E opens it (the browser's own "use selection for find" waits until the box is closed). */
(function () {
  'use strict';
  const D = document, root = D.documentElement, tabs = D.getElementById('tabs') || D.querySelector('.top .tabs');
  if (!tabs || D.getElementById('qs')) return;
  const AR = root.lang === 'ar' || !!D.querySelector('meta[name=page-lang][content=ar]'), REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = AR ? { open: 'ابحث في الموقع', close: 'إغلاق البحث', ph: innerWidth < 760 ? 'ابحث' : 'مشروع، السيرة، القبو…', start: 'ابدأ من هنا', hits: 'نتائج', none: 'لا شيء بهذا الاسم. جرّب «السيرة» أو اسم مشروع.' }
    : { open: 'Search the site', close: 'Close search', ph: innerWidth < 760 ? 'Search' : 'A project, the CV, the basement…', start: 'Start here', hits: 'Results', none: 'Nothing by that name. Try “CV” or a project.' };
  const START = AR ? ['الأعمال', 'نبذة', 'السيرة', 'القبو', 'بريد'] : ['work', 'about', 'cv', 'basement', 'email'];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  /* the home page asks the guide (guide.js), which walks to what you picked; a case page has no guide, so it keeps a small index
     of its own (the same words) and just goes there. Case pages resolve links from the site root (<base>). */
  const norm = (t) => String(t || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  let INDEX = null;
  const index = () => { if (INDEX) return INDEX; const out = [], L = AR ? 'ar' : 'en', sec = AR ? 'قسم' : 'Section', pre = AR ? 'ar/' : '';
    const go = (u) => () => { location.href = u; };
    const add = (label, sub, keys, act) => out.push({ label, sub, keys: keys.map(norm).filter(Boolean), act });
    const tab = (n) => { const a = tabs.querySelectorAll('a')[n]; return a ? a.href : pre + 'index.html'; }, me = D.querySelector('.top .av');
    add(AR ? 'الأعمال' : 'Work', sec, ['work', 'projects', 'portfolio', 'home', 'الاعمال', 'المشاريع', 'اعمال', 'مشاريع', 'الرئيسيه'], go(tab(0)));
    add(AR ? 'نبذة عني' : 'About me', sec, ['about', 'about me', 'me', 'who', 'bio', 'eslam', 'نبذه', 'عني'], me ? () => me.click() : go(tab(1)));
    add(AR ? 'السيرة الذاتية (PDF)' : 'CV (PDF)', sec, ['cv', 'resume', 'résumé', 'download', 'السيره الذاتيه', 'السيره', 'سيره'], go('assets/Eslam-ElShamy-CV.pdf'));
    add(AR ? 'تواصل بالبريد' : 'Email me', sec, ['contact', 'email', 'mail', 'write', 'hire', 'تواصل', 'بريد', 'راسلني', 'ايميل'], go('mailto:' + ['info', 'eslamshamy.com'].join('@')));
    add('LinkedIn', sec, ['linkedin', 'linked in', 'social', 'لينكدان'], () => window.open('https://linkedin.com/in/eslamshamy', '_blank', 'noopener'));
    add(AR ? 'القبو: ألعاب في الرمل' : 'The basement: games in the sand', sec, ['basement', 'playground', 'studio', 'toys', 'games', '3310', 'flat', 'pocket', 'arcade', 'crit night', 'dessau gp', 'racing', 'particle writer', 'typewriter', 'kandinsky', 'canvas', 'form memory', 'rings runner', 'كاندينسكي', 'downstairs', 'قبو', 'القبو', 'ملعب', 'استوديو'], go('basement/' + (AR ? '?l=ar' : '')));
    add(AR ? 'الإعدادات' : 'Settings', sec, ['settings', 'preferences', 'theme', 'dark', 'light', 'style', 'glass', 'square', 'rounded', 'tint', 'colour', 'color', 'sound', 'language', 'arabic', 'english', 'الاعدادات', 'المظهر', 'اللغه', 'اللون'], () => { const b = D.getElementById('prefBtn'); if (b) b.click(); });
    if (typeof ALL_PROJECTS !== 'undefined') ALL_PROJECTS.forEach((pj) => { if (!pj.caseId) return; const x = pj[L] || pj.en || {}, en = pj.en || {}, ar = pj.ar || {};
      const keys = [x.title, en.title, ar.title, pj.slug, pj.caseId.replace(/-/g, ' '), en.kind, ar.kind, ...(pj.country || []), ...(pj.cats || []).flatMap((c) => typeof CATS !== 'undefined' && CATS[c] ? [CATS[c].en, CATS[c].ar, ...(CATS[c].find || [])] : [])];
      add(x.title || pj.caseId, (x.kind || (AR ? 'مشروع' : 'Project')).split('·')[0].trim(), keys, go(pre + 'work/' + pj.caseId + '/')); });
    return (INDEX = out); };
  const own = (raw, strict = true) => { const words = norm(raw).split(' ').filter(Boolean); if (!words.length) return [];
    const sc = index().map((e, i) => { let t = 0; for (const w of words) { let b = 0;
      for (const k of e.keys) { if (k === w) b = Math.max(b, 100); else if (k.startsWith(w)) b = Math.max(b, 80); else if (k.split(' ').some((u) => u.startsWith(w))) b = Math.max(b, 70); else if (w.length > 2 && k.includes(w)) b = Math.max(b, 45); }
      if (!b && strict) return null; t += b; } return t ? { e, s: t / words.length - i * .001 } : null; }).filter(Boolean);
    if (!sc.length && strict && words.length > 1) return own(raw, false);
    return sc.sort((a, b) => b.s - a.s).slice(0, 5).map((v) => v.e); };
  /* v7: things the box can do as well as places it can go. Each one presses the same control the page already has. */
  const press = (sel) => () => { const b = D.querySelector(sel); if (b) b.click(); };
  const isLight = () => root.dataset.theme === 'light';
  const toast = (t) => { let el = D.getElementById('qsToast'); if (!el) { el = D.createElement('p'); el.id = 'qsToast'; el.className = 'qs-toast'; el.setAttribute('role', 'status'); D.body.append(el); }
    el.textContent = t; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2200); };
  const MAIL = ['info', 'eslamshamy.com'].join('@'), ACT = AR ? 'إجراء' : 'Action';
  const ACTIONS = [
    { label: AR ? 'افتح العرض السريع' : 'Open recruiter view', sub: ACT, keys: ['recruiter', 'recruiters', 'hiring', 'hire', 'quick read', 'summary', 'عرض سريع', 'موظف', 'توظيف', 'ملخص'],
      act: () => { if (window.KRecruiter) KRecruiter.open(); else location.href = (AR ? '/ar/' : '/') + '?view=recruiter'; } },
    { label: AR ? 'انسخ بريدي الإلكتروني' : 'Copy my email', sub: ACT, keys: ['copy', 'copy email', 'email', 'mail', 'contact', 'انسخ', 'نسخ', 'بريد', 'ايميل'],
      act: () => { const ok = () => toast(AR ? 'نُسخ: ' + MAIL : 'Copied: ' + MAIL); (navigator.clipboard ? navigator.clipboard.writeText(MAIL).then(ok, () => toast(MAIL)) : toast(MAIL)); } },
    { get label() { return isLight() ? (AR ? 'الوضع الداكن' : 'Switch to dark') : (AR ? 'الوضع الفاتح' : 'Switch to light'); }, sub: ACT,
      keys: ['theme', 'dark', 'light', 'mode', 'night', 'day', 'داكن', 'فاتح', 'الوضع', 'سمه'], act: () => press(`#pref [data-k=theme] [data-v=${isLight() ? 'dark' : 'light'}]`)() },
    { label: AR ? 'Read in English' : 'اقرأ بالعربية', sub: ACT, keys: ['language', 'arabic', 'english', 'lang', 'عربي', 'العربيه', 'انجليزي', 'اللغه'], act: press(`#pref [data-lang=${AR ? 'en' : 'ar'}]`) }
  ].map((a) => Object.assign(a, { keys: a.keys.map(norm) }));
  const acts = (q) => { const w = norm(q).split(' ').filter(Boolean); if (!w.length) return [];
    return ACTIONS.filter((a) => w.every((x) => a.keys.some((k) => k.startsWith(x) || k.split(' ').some((u) => u.startsWith(x))))); };
  const places = (q) => (window.KGuide && KGuide.find ? KGuide.find(q) : own(q));
  const find = (q) => { const a = acts(q); return [...a, ...places(q).filter((h) => !a.some((x) => x.label === h.label))].slice(0, 6); };

  /* the tabs and the search share one centre cell */
  const mid = D.createElement('div'); mid.className = 'mid'; tabs.before(mid); mid.append(tabs);
  const qs = D.createElement('div'); qs.className = 'qs'; qs.id = 'qs';
  qs.innerHTML = `<div class="qs-f"><button type="button" class="qs-b" aria-expanded="false" aria-controls="qsDrop" aria-label="${T.open}"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.6" cy="8.6" r="5.4"/><path d="m12.6 12.6 4.4 4.4"/></svg></button>`
    + `<input id="qsIn" type="search" role="combobox" aria-autocomplete="list" aria-controls="qsList" aria-expanded="false" aria-label="${T.open}" placeholder="${T.ph}" autocomplete="off" spellcheck="false" enterkeyhint="go" tabindex="-1">`
    + `<button type="button" class="qs-x" aria-label="${T.close}" tabindex="-1"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5.5 5.5 9 9m0-9-9 9"/></svg></button></div>`
    + `<div class="qs-drop" id="qsDrop" inert><p class="qs-h"></p><ul class="qs-l" id="qsList" role="listbox" aria-label="${T.hits}"></ul><p class="qs-n" hidden>${T.none}</p></div>`;
  mid.append(qs);
  const btn = qs.querySelector('.qs-b'), inp = qs.querySelector('input'), x = qs.querySelector('.qs-x'), drop = qs.querySelector('.qs-drop'),
    head = qs.querySelector('.qs-h'), list = qs.querySelector('.qs-l'), none = qs.querySelector('.qs-n');
  let open = false, hits = [], cur = 0, shut = 0;

  /* empty field: a handful of starting points, laid out as chips; typing: rows, the first one lit */
  const starters = () => { const seen = new Set(), out = []; START.forEach((w) => { const h = find(w)[0]; if (h && !seen.has(h.label)) { seen.add(h.label); out.push(h); } }); return out; };
  function render() {
    const q = inp.value.trim(); hits = q ? find(q) : starters(); cur = 0;
    qs.classList.toggle('typing', !!q); head.textContent = q ? T.hits : T.start; head.hidden = q && !hits.length;
    list.innerHTML = hits.map((h, i) => `<li role="option" id="qs-o${i}" style="--i:${i}" aria-selected="${q && i === 0}"><span>${esc(h.label)}</span>${q ? `<small>${esc(h.sub)}</small>` : ''}</li>`).join('');
    none.hidden = !q || hits.length > 0; inp.setAttribute('aria-activedescendant', q && hits.length ? 'qs-o0' : '');
    /* the tray's rows come in one after another each time the list changes */
    list.classList.remove('in'); void list.offsetWidth; list.classList.add('in'); }
  const light = (i) => { if (!hits.length) return; cur = (i + hits.length) % hits.length;
    list.querySelectorAll('li').forEach((li, k) => li.setAttribute('aria-selected', String(k === cur))); inp.setAttribute('aria-activedescendant', 'qs-o' + cur);
    const li = list.children[cur]; if (li) li.scrollIntoView({ block: 'nearest' }); };

  function setOpen(o, back) {
    if (o === open) return; open = o; clearTimeout(shut);
    btn.setAttribute('aria-expanded', String(o)); inp.setAttribute('aria-expanded', String(o)); inp.tabIndex = x.tabIndex = o ? 0 : -1;
    if (o) { render(); if (window.KLater && !window.KGuide && D.getElementById('h-work')) KLater('guide').then(() => { if (open) render(); }, () => {});   /* the guide's index knows more, and he walks there */ qs.classList.add('on'); D.body.classList.add('qs-open'); drop.removeAttribute('inert');
      setTimeout(() => inp.focus({ preventScroll: true }), REDUCE ? 0 : 120); }
    else { drop.setAttribute('inert', ''); qs.classList.add('folding'); qs.classList.remove('on');
      shut = setTimeout(() => { qs.classList.remove('folding'); inp.value = ''; qs.classList.remove('typing'); }, REDUCE ? 0 : 520);
      D.body.classList.remove('qs-open'); if (back) btn.focus({ preventScroll: true }); } }
  function pick(h) { if (!h) { none.hidden = false; return; } setOpen(false); setTimeout(() => h.act(), REDUCE ? 0 : 260); }

  btn.addEventListener('pointerenter', () => { if (window.KLater && D.getElementById('h-work')) KLater('guide').catch(() => {}); }, { once: true });
  btn.addEventListener('click', () => (open ? inp.focus() : setOpen(true)));
  x.addEventListener('click', () => setOpen(false, true));
  inp.addEventListener('input', render);
  inp.addEventListener('keydown', (e) => { e.stopPropagation();   /* the page's single-key shortcuts stay quiet while typing */
    if (e.key === 'Escape') { e.preventDefault(); if (inp.value) { inp.value = ''; render(); } else setOpen(false, true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); light(cur + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); light(cur - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); if (inp.value.trim() || hits.length) pick(hits[cur]); } });
  list.addEventListener('pointermove', (e) => { const li = e.target.closest('li'); if (li) light([...list.children].indexOf(li)); });
  list.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) pick(hits[[...list.children].indexOf(li)]); });
  D.addEventListener('pointerdown', (e) => { if (open && !qs.contains(e.target)) setOpen(false); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) { setOpen(false, true); return; }
    if (open || /input|textarea|select/i.test((D.activeElement || {}).tagName || '')) return;
    if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'e')) { e.preventDefault(); setOpen(true); } });
})();

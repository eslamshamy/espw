/* v4 home, laid out like a card (after eslamtst.carrd.co): a slideshow behind, a glass bar at the bottom,
   and one glass panel at a time above it (About, Work, Contact), picked by the address (#about, #work, #contact).
   Text comes from i18n.js, projects from projects-data.js. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const EMAIL = ['info', 'eslamshamy.com'].join('@');   /* built here so the address isn't sitting in the page source for scrapers */
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- language ---------- */
let lang = 'en'; try { if (localStorage.getItem('lang') === 'ar') lang = 'ar'; } catch (e) {} try { const pl = $('meta[name=page-lang]'); if (pl) lang = pl.content; } catch (e) {}
const T = (k) => I18N[lang][k], rtl = () => lang === 'ar';
const pre = () => (rtl() ? 'ar/' : '');

/* old addresses: experience and research live on the about page; articles have their own pages */
if (/^#(experience|research)$/.test(location.hash)) location.replace(pre() + 'about.html' + location.hash);
{ const m = location.hash.match(/^#blog\/(.+)$/); if (m) location.replace(pre() + 'blog/' + m[1] + '/'); }

/* ---------- universes: the Work filter. Each one leads with its own six projects and tints the accent ---------- */
const WHO = ['all', 'architecture', 'design', 'research']; let who = 'all';
try { const q = new URLSearchParams(location.search).get('for'); if (WHO.includes(q)) localStorage.setItem('for', q); const s = localStorage.getItem('for'); if (WHO.includes(s)) who = s; } catch (e) {}
document.body.dataset.accent = who;
const LEAD = { all: ['sensors', 'imet', 'dessau', 'a2o', 'bahrain', 'bauhausifier'], architecture: ['bahrain', 'murrine', 'biomorphic', 'eons', 'mosque', 'newhope'],
  design: ['sensors', 'dessau', 'a2o', 'bauhausifier', 'desscover', 'can'], research: ['imet', 'bahrain', 'holodeck', 'murrine', 'newhope', 'bauhausifier'] };
const picks = () => LEAD[who].map((s) => ALL_PROJECTS.find((p) => p.slug === s)).filter(Boolean);
const projHref = (p) => p.caseId ? pre() + 'work/' + p.caseId + '/' : pre() + 'work.html';

/* ---------- render everything that carries text ---------- */
const gal = $('#gal'), cap = $('#cap');
function render() {
  root.lang = lang; root.dir = rtl() ? 'rtl' : 'ltr';
  $$('[data-i18n]').forEach((el) => { const v = T(el.dataset.i18n); if (typeof v === 'string') el.textContent = v; });
  $$('[data-i18n-label]').forEach((el) => { const v = T(el.dataset.i18nLabel); if (typeof v === 'string') el.setAttribute('aria-label', v); });
  $$('[data-l]').forEach((a) => (a.href = pre() + a.dataset.l));
  $$('.arr').forEach((s) => (s.textContent = rtl() ? '←' : '→'));
  $('#allN').textContent = ALL_PROJECTS.length;
  $('#bio').textContent = T('about');
  renderWork(); chipReset();
  document.dispatchEvent(new Event('langchange'));
}
function renderWork() {
  $$('.cr-filter [data-w]').forEach((b) => { const on = b.dataset.w === who; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  gal.innerHTML = picks().map((p) => { const x = p[lang] || p.en;
    return `<a class="cr-th" href="${projHref(p)}" data-t="${x.title.replace(/"/g, '&quot;')}">${p.img ? `<img src="${p.img}" alt="" loading="lazy" decoding="async" data-onerr="remove">` : ''}<span class="vh">${x.title}</span></a>`; }).join('');
  cap.textContent = T('crPick');
}
/* the caption under the gallery names the project under the pointer (or focus), as on the card */
const capSay = (e) => { const a = e.target.closest('.cr-th'); cap.textContent = a ? a.dataset.t : T('crPick'); };
gal.addEventListener('pointerover', capSay); gal.addEventListener('focusin', capSay);
gal.addEventListener('pointerleave', () => (cap.textContent = T('crPick')));
$$('.cr-filter [data-w]').forEach((b) => b.addEventListener('click', () => {
  who = b.dataset.w; document.body.dataset.accent = who; try { localStorage.setItem('for', who); } catch (e) {}
  gal.classList.add('swap'); setTimeout(() => { renderWork(); gal.classList.remove('swap'); chipReset(); }, CALM ? 0 : 220);
}));

/* ---------- the project notification: cycles through the current universe's projects every 4.5 s; pauses on hover; the bar shows the time left ---------- */
const chip = $('.work-chip'), wcText = $('.wc-text'), wcTitle = $('.wc-title'), wcCat = $('.wc-cat'), wcImgs = $$('.wc-thumb img'), wcBar = $('.wc-bar s');
const DUR = 4500; let ci = -1, front = 0, t0 = performance.now(), paused = false, held = 0, wasBusy = false;
const chipItems = () => picks().filter((p) => p.img).map((p) => { const x = p[lang] || p.en; return { href: projHref(p), title: x.title, cat: (p.cats || []).slice(0, 2).map((c) => CATS[c][lang] || CATS[c].en).join(' · '), img: p.img }; });
function chipShow(n, first) {
  const items = chipItems(); if (!items.length) return; ci = n % items.length; const it = items[ci];
  const apply = () => { wcTitle.textContent = it.title; wcCat.textContent = it.cat; chip.href = it.href; chip.setAttribute('aria-label', T('latest') + ': ' + it.title); wcText.classList.remove('swap'); };
  const next = wcImgs[1 - front], cur = wcImgs[front];
  next.src = it.img; next.classList.add('on'); cur.classList.remove('on'); front = 1 - front;
  if (first) apply(); else { wcText.classList.add('swap'); setTimeout(apply, 280); }
  t0 = performance.now(); held = 0;
}
function chipReset() { chipShow(0, true); }
chip.addEventListener('pointerenter', () => { paused = true; held = performance.now() - t0; });
chip.addEventListener('pointerleave', () => { paused = false; t0 = performance.now() - held; });
(function loop(now) {
  /* a panel open (the visitor is reading) holds the card where it is; it carries on from there when the panel closes */
  const busy = /^(about|work|contact)$/.test(document.body.dataset.panel || '');
  if (busy !== wasBusy) { if (busy) held = now - t0; else t0 = now - held; wasBusy = busy; }
  if (!paused && !busy && !document.hidden) { const k = CALM ? 0 : Math.min(1, (now - t0) / DUR); wcBar.style.transform = `scaleX(${k})`; if (!CALM && k >= 1) chipShow(ci + 1); }
  requestAnimationFrame(loop);
})(performance.now());

/* ---------- language button: an /ar/ address switches to its English twin, otherwise the page swaps in place ---------- */
$('#lang').addEventListener('click', () => {
  if ($('meta[name=page-lang]')) { try { localStorage.setItem('lang', 'en'); } catch (e) {} LSW.nav(false, location.pathname.replace(/\/ar\//, '/') + location.search + location.hash); return; }
  LSW.inPage(!rtl(), () => { lang = rtl() ? 'en' : 'ar'; try { localStorage.setItem('lang', lang); } catch (e) {} render(); });
});

/* ---------- panels: the address picks one; the bar's pills follow it ---------- */
const PANELS = ['about', 'work', 'contact'];
let cur = null;
function show(id, focus) {
  if (!PANELS.includes(id)) id = 'home';
  if (id === cur) return; const prev = cur; cur = id;
  document.body.dataset.panel = id;
  $$('.cr-nav [data-p]').forEach((a) => (a.dataset.p === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  const swap = () => { PANELS.forEach((p) => { const el = document.getElementById(p); el.hidden = p !== id; el.classList.remove('in'); });
    const el = document.getElementById(id); if (el) requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
    if (focus && el) el.focus({ preventScroll: true }); window.scrollTo(0, 0); };
  const old = prev && document.getElementById(prev);
  if (old && !CALM) { old.classList.remove('in'); setTimeout(swap, 180); } else swap();
}
PANELS.forEach((p) => document.getElementById(p).setAttribute('tabindex', '-1'));
const fromHash = () => location.hash.slice(1) || 'home';
addEventListener('hashchange', () => show(fromHash(), true));

/* ---------- toast ---------- */
const toast = $('#toast');
function toastSay(t) { toast.textContent = t; toast.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => toast.classList.remove('on'), 2200); }

/* ---------- contact form: posts to the form service if one is set up, otherwise opens the visitor's mail app ---------- */
const form = $('#form'), send = $('#send');
form.addEventListener('input', () => (send.disabled = !form.message.value.trim()));
const FORM_URL = (window.SITE && SITE.formEndpoint) || '', formT0 = performance.now();
form.addEventListener('submit', async (e) => { e.preventDefault(); if (send.disabled) return; const lab = $('span', send), say = (t) => { lab.textContent = t; }, rest = () => setTimeout(() => say(T('send')), 3400);
  if (form.email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value.trim())) { say(T('invalid')); return rest(); }
  if (form._gotcha.value) { say(T('sent')); form.reset(); send.disabled = true; return rest(); }   /* a bot filled the hidden field: it is told it worked, and nothing is sent */
  let last = 0; try { last = +localStorage.getItem('lastSend') || 0; } catch (err) {} if (Date.now() - last < 30000) { say(T('wait')); return rest(); }
  const mail = () => { const body = form.message.value + (form.name.value ? '\n\n' + form.name.value : '') + (form.email.value ? '\n' + form.email.value : '');
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(form.subject.value || 'Hello') + '&body=' + encodeURIComponent(body); say(T('sending')); rest(); };
  if (!FORM_URL) return mail();
  if (performance.now() - formT0 < 4000) { say(T('wait')); return rest(); }
  say(T('sendingNow'));
  try { const fd = new FormData(form); Object.entries(SITE.formExtra || {}).forEach(([k, v]) => fd.append(k, v));
    const r = await fetch(FORM_URL, { method: 'POST', body: fd, headers: { Accept: 'application/json' } }); if (!r.ok) throw new Error('bad status');
    try { localStorage.setItem('lastSend', String(Date.now())); } catch (err) {} say(T('sent')); form.reset(); send.disabled = true; rest(); }
  catch (err) { say(T('sendFail')); setTimeout(mail, 1500); } });
$('#mail').textContent = EMAIL;
$('#mail').addEventListener('click', async () => { try { await navigator.clipboard.writeText(EMAIL); toastSay(T('copied')); } catch (e) { toastSay(EMAIL); } });
const fmtT = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const tickClock = () => { const v = fmtT.format(new Date()); $$('.clk').forEach((el) => (el.textContent = v)); }; tickClock(); setInterval(tickClock, 1000);

/* ---------- recruiter view: one click turns the site into a single dense page; ?view=recruiter opens it straight away ---------- */
const BRIEF = {
  close: ['Back to the full site', 'العودة إلى الموقع كاملاً'],
  k: ['Recruiter view', 'عرض سريع'],
  role: ['Product Designer at COMPREDICT', 'مصمم منتجات في COMPREDICT'],
  sum: ['I design B2B SaaS tools such as DataPilot end to end, from the problem and the flows to high-fidelity UI, prototypes, testing with users and hand-off. Trained as an architect, with a Master’s in Integrated Design from Bauhaus Dessau (grade 1.4) and the Google UX Design Professional Certificate. I prototype in code.',
        'أصمم أدوات B2B SaaS مثل DataPilot من البداية إلى النهاية: من المشكلة ومسارات الاستخدام إلى الواجهات عالية الدقة والنماذج الأولية والاختبار مع المستخدمين والتسليم. خلفيتي معمارية، وأحمل ماجستير التصميم المتكامل من باوهاوس ديساو (تقدير 1.4) وشهادة Google UX Design الاحترافية. أبني نماذجي الأولية بالكود.'],
  casesK: ['Three case studies', 'ثلاث دراسات حالة'],
  cases: [
    ['compredict-sensors', ['COMPREDICT Virtual Sensors', 'حساسات COMPREDICT الافتراضية'], ['Made an invisible software product visible: a scroll-driven 3D site that visits 11 sensors on one car.', 'جعلت منتجاً برمجياً غير مرئي مرئياً: موقع ثلاثي الأبعاد يزور 11 حساساً على سيارة واحدة.'], ['Design and front-end · 2026', 'التصميم والواجهة · 2026']],
    ['imet', ['Explore Imet', 'استكشف إيمت'], ['Participatory research with the public and AI, shown in Europe’s largest 360° dome of its kind; thesis nominated for the Dessau Design Award.', 'بحث تشاركي مع الجمهور والذكاء الاصطناعي، عُرض في أكبر قبة 360° من نوعها في أوروبا؛ ورُشّحت الأطروحة لجائزة ديساو للتصميم.'], ['UX research · Master’s thesis · 2026', 'أبحاث تجربة المستخدم · أطروحة ماجستير · 2026']],
    ['digital-dessau', ['Digital Dessau', 'ديساو الرقمية'], ['A live 3D map of 26 landmarks, each with five ways in, from walking it to redesigning it.', 'خريطة ثلاثية الأبعاد منشورة لـ 26 معلماً، لكل منها خمس طرق، من التجوّل فيه إلى إعادة تصميمه.'], ['Concept, UI and build · beta', 'الفكرة والواجهة والبناء · نسخة تجريبية']],
  ],
  xpK: ['Experience', 'الخبرة'],
  xp: [
    [['Product Designer', 'مصمم منتجات'], ['COMPREDICT GmbH, Dessau', 'COMPREDICT، ديساو'], ['May 2025 – now', 'مايو 2025 – الآن'], ['B2B SaaS product design end to end; rebuilt the company’s visual brand system.', 'تصميم منتجات B2B SaaS من البداية إلى النهاية؛ وأعدت بناء نظام الهوية البصرية للشركة.']],
    [['Trainee Architect', 'معماري متدرب'], ['Zaha Hadid Architects, Venice', 'زها حديد للعمارة، البندقية'], ['Jun – Jul 2024', 'يونيو – يوليو 2024'], ['Worked with a local stakeholder and an interdisciplinary team on site-specific proposals.', 'عملت مع جهة محلية وفريق متعدد التخصصات على مقترحات خاصة بالموقع.']],
    [['Art Director', 'مدير فني'], ['Space Studio, Manama', 'Space Studio، المنامة'], ['Aug 2023 – May 2024', 'أغسطس 2023 – مايو 2024'], ['Identity and content strategy for the Misaha podcast: 30,000+ subscribers and 2 million views in its first year.', 'الهوية واستراتيجية المحتوى لبودكاست مساحة: أكثر من 30,000 مشترك ومليونا مشاهدة في عامه الأول.']],
    [['Design and Sales Consultant', 'مستشار تصميم ومبيعات'], ['Chughtaiz Entreprise, Lahore', 'Chughtaiz، لاهور'], ['Feb – Jul 2023', 'فبراير – يوليو 2023'], ['Led 5 designers through more than 50 interior projects.', 'قدت 5 مصممين في أكثر من 50 مشروعاً داخلياً.']],
  ],
  edK: ['Education', 'التعليم'],
  ed: [
    [['Master of Integrated Design · grade 1.4', 'ماجستير التصميم المتكامل · تقدير 1.4'], ['Anhalt University, Bauhaus Dessau · 2024 – 2026', 'جامعة أنهالت، باوهاوس ديساو · 2024 – 2026']],
    [['Master of Design, exchange · Distinction', 'ماجستير التصميم، تبادل · امتياز'], ['Arts University Plymouth · 2026', 'جامعة الفنون في بليموث · 2026']],
    [['Bachelor of Architecture', 'بكالوريوس العمارة'], ['University of Bahrain · 2016 – 2021', 'جامعة البحرين · 2016 – 2021']],
  ],
  skK: ['Tools and skills', 'الأدوات والمهارات'],
  sk: [['Figma · prototyping · UX flows · user research and testing · design systems', 'Figma · النماذج الأولية · مسارات الاستخدام · أبحاث المستخدم واختباره · أنظمة التصميم'], ['HTML, CSS, JavaScript and React · Claude Design · Lovable · Cursor', 'HTML وCSS وJavaScript وReact · Claude Design · Lovable · Cursor'], ['Arabic (native) · English (C2) · German (A2)', 'العربية (الأم) · الإنجليزية (C2) · الألمانية (A2)']],
};
const bf = $('#brief'), bfIn = $('#bfIn'), recBtn = $('#recBtn');
function briefHTML() { const L = (x) => x[rtl() ? 1 : 0], arr = rtl() ? '←' : '→';
  return `<header class="bf-top"><p class="mono">${L(BRIEF.k)}</p><button type="button" class="bf-x mono" id="bfX">${L(BRIEF.close)} <span aria-hidden="true">×</span></button></header>
  <div class="bf-id"><h2>${T('name')}</h2><p class="bf-role">${L(BRIEF.role)}</p><p class="bf-sum">${L(BRIEF.sum)}</p>
    <div class="bf-act"><a class="bf-btn on" href="assets/Eslam-ElShamy-CV.pdf" download="Eslam-ElShamy-CV.pdf">${T('cv')} ↓</a><a class="bf-btn" href="mailto:${EMAIL}" dir="ltr">${EMAIL}</a><a class="bf-btn" href="https://linkedin.com/in/eslamshamy" target="_blank" rel="noopener">${T('nLinkedIn')} ${rtl() ? '↖' : '↗'}</a></div></div>
  <section class="bf-sec"><p class="mono">${L(BRIEF.casesK)}</p><ol class="bf-cases">${BRIEF.cases.map((c, i) => `<li><a href="${pre()}work/${c[0]}/"><span class="mono" dir="ltr">0${i + 1}</span><div><b>${L(c[1])}</b><p>${L(c[2])}</p><small class="mono">${L(c[3])}</small></div><i aria-hidden="true">${arr}</i></a></li>`).join('')}</ol></section>
  <div class="bf-cols"><section class="bf-sec"><p class="mono">${L(BRIEF.xpK)}</p><ul class="bf-list">${BRIEF.xp.map((x) => `<li><b>${L(x[0])}</b><span>${L(x[1])} · ${L(x[2])}</span><p>${L(x[3])}</p></li>`).join('')}</ul></section>
    <div><section class="bf-sec"><p class="mono">${L(BRIEF.edK)}</p><ul class="bf-list">${BRIEF.ed.map((x) => `<li><b>${L(x[0])}</b><span>${L(x[1])}</span></li>`).join('')}</ul></section>
    <section class="bf-sec"><p class="mono">${L(BRIEF.skK)}</p><ul class="bf-list">${BRIEF.sk.map((x) => `<li><span>${L(x)}</span></li>`).join('')}</ul></section></div></div>`; }
let bfOpen = false, bfBack = null;
const wipe = (e, fn) => { root.style.setProperty('--tx', e.clientX + 'px'); root.style.setProperty('--ty', e.clientY + 'px');
  if (document.startViewTransition && !document.hidden && !CALM) { const vt = document.startViewTransition(fn); ['ready', 'finished', 'updateCallbackDone'].forEach((k) => vt[k].catch(() => {})); } else fn(); };
function setBrief(on, e) { if (on === bfOpen) return;
  const go = () => { bfOpen = on; window.bfOn = on; document.body.classList.toggle('brief', on); bf.hidden = !on; bf.setAttribute('aria-hidden', !on); recBtn.setAttribute('aria-expanded', on);
    if (on) { bfIn.innerHTML = briefHTML(); bf.scrollTop = 0; $('#bfX').addEventListener('click', (ev) => setBrief(false, ev)); } };
  if (on) bfBack = document.activeElement;
  wipe(e && e.clientX != null ? e : { clientX: innerWidth - 120, clientY: 40 }, go);
  try { const u = new URL(location.href); on ? u.searchParams.set('view', 'recruiter') : u.searchParams.delete('view'); history.replaceState(history.state, '', u); } catch (er) {}
  setTimeout(() => { if (on) { const x = $('#bfX'); if (x) x.focus({ preventScroll: true }); } else if (bfBack) bfBack.focus({ preventScroll: true }); }, 60); }
recBtn.addEventListener('click', (e) => setBrief(!bfOpen, e));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && bfOpen) setBrief(false); });
document.addEventListener('langchange', () => { if (bfOpen) { bfIn.innerHTML = briefHTML(); $('#bfX').addEventListener('click', (ev) => setBrief(false, ev)); } });

render();
show(fromHash());
if (new URLSearchParams(location.search).get('view') === 'recruiter') setBrief(true);
document.body.classList.add('ready');   /* tests and other scripts wait for this */
try { sessionStorage.setItem('seen', '1'); localStorage.setItem('seen', '1'); } catch (e) {}
})();

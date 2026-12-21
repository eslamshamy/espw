/* Recruiter view: one dense sheet with the role, the case studies with a one-line outcome, experience, education, skills, the CV and the contact, in the site's own theme.
   Opens from the header button, the sidebar, the guide (Cmd+K) or a link with ?view=recruiter, so it can be sent to someone. Esc or the X closes it.
   If the visitor has a shortlist (shortlist.js), it appears at the top. */
(() => {
'use strict';
const D = document, root = D.documentElement, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const AR = !!$('meta[name=page-lang]') || root.lang === 'ar', I = AR ? 1 : 0, pre = AR ? 'ar/' : '';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const EMAIL = ['info', 'eslamshamy.com'].join('@');
const UI = { close: ['Back to the full site', 'العودة إلى الموقع كاملاً'], name: ['Eslam ElShamy', 'إسلام الشامي'], cv: ['Download CV', 'حمّل السيرة الذاتية'], li: ['LinkedIn', 'لينكدإن'], link: ['Copy link to this view', 'انسخ رابط هذا العرض'],
  copied: ['Link copied', 'نُسخ الرابط'], short: ['Your shortlist', 'قائمتك المختارة'], time: ['About a minute to read', 'نحو دقيقة للقراءة'] };
const BRIEF = {
  close: ['Back to the full site', 'العودة إلى الموقع كاملاً'],
  k: ['Recruiter view', 'عرض سريع'],
  role: ['Product Designer at COMPREDICT', 'مصمم منتجات في COMPREDICT'],
  sum: ['I design B2B SaaS tools such as DataPilot end to end, from the problem and the flows to high-fidelity UI, prototypes, testing with users and hand-off. Trained as an architect, with a Master’s in Integrated Design from Anhalt University (grade 1.4) and the Google UX Design Professional Certificate. I prototype in code.',
        'أصمم أدوات B2B SaaS مثل DataPilot من البداية إلى النهاية: من المشكلة ومسارات الاستخدام إلى الواجهات عالية الدقة والنماذج الأولية والاختبار مع المستخدمين والتسليم. خلفيتي معمارية، وأحمل ماجستير التصميم المتكامل من جامعة أنهالت (تقدير 1.4) وشهادة Google UX Design الاحترافية. أبني نماذجي الأولية بالكود.'],
  casesK: ['Case studies', 'دراسات الحالة'],
  cases: [
    ['compredict-sensors', ['COMPREDICT Virtual Sensors', 'حساسات COMPREDICT الافتراضية'], ['Made an invisible software product visible: a scroll-driven 3D site that visits 11 sensors on one car.', 'جعلت منتجاً برمجياً غير مرئي مرئياً: موقع ثلاثي الأبعاد يزور 11 حساساً على سيارة واحدة.'], ['Design and front-end · 2026', 'التصميم والواجهة · 2026']],
    ['imet', ['Explore Imet', 'استكشف إيمت'], ['Participatory research with the public and AI, shown in Europe’s largest 360° dome of its kind; thesis nominated for the Dessau Design Award.', 'بحث تشاركي مع الجمهور والذكاء الاصطناعي، عُرض في أكبر قبة 360° من نوعها في أوروبا؛ ورُشّحت الأطروحة لجائزة ديساو للتصميم.'], ['UX research · Master’s thesis · 2026', 'أبحاث تجربة المستخدم · أطروحة ماجستير · 2026']],
    ['digital-dessau', ['Digital Dessau', 'ديساو الرقمية'], ['A live 3D map of 26 landmarks, each with five ways in, from walking it to redesigning it.', 'خريطة ثلاثية الأبعاد منشورة لـ 26 معلماً، لكل منها خمس طرق، من التجوّل فيه إلى إعادة تصميمه.'], ['Concept, UI and build · beta', 'الفكرة والواجهة والبناء · نسخة تجريبية']],
  ],
  xpK: ['Experience', 'الخبرة'],
  xp: [
    [['Product Designer', 'مصمم منتجات'], ['COMPREDICT GmbH, Germany', 'COMPREDICT، ألمانيا'], ['May 2025 – now', 'مايو 2025 – الآن'], ['B2B SaaS product design end to end; rebuilt the company’s visual brand system.', 'تصميم منتجات B2B SaaS من البداية إلى النهاية؛ وأعدت بناء نظام الهوية البصرية للشركة.']],
    [['Trainee Architect', 'معماري متدرب'], ['Zaha Hadid Architects, Italy', 'زها حديد للعمارة، إيطاليا'], ['Jun – Jul 2024', 'يونيو – يوليو 2024'], ['Worked with a local stakeholder and an interdisciplinary team on site-specific proposals.', 'عملت مع جهة محلية وفريق متعدد التخصصات على مقترحات خاصة بالموقع.']],
    [['Art Director', 'مدير فني'], ['Space Studio, Bahrain', 'Space Studio، البحرين'], ['Aug 2023 – May 2024', 'أغسطس 2023 – مايو 2024'], ['Identity and content strategy for the Misaha podcast: 30,000+ subscribers and 2 million views in its first year.', 'الهوية واستراتيجية المحتوى لبودكاست مساحة: أكثر من 30,000 مشترك ومليونا مشاهدة في عامه الأول.']],
    [['Design and Sales Consultant', 'مستشار تصميم ومبيعات'], ['Chughtaiz Entreprise, Pakistan', 'Chughtaiz، باكستان'], ['Feb – Jul 2023', 'فبراير – يوليو 2023'], ['Led 5 designers through more than 50 interior projects.', 'قدت 5 مصممين في أكثر من 50 مشروعاً داخلياً.']],
  ],
  edK: ['Education', 'التعليم'],
  ed: [
    [['Master of Integrated Design · grade 1.4', 'ماجستير التصميم المتكامل · تقدير 1.4'], ['Anhalt University · 2024 – 2026', 'جامعة أنهالت · 2024 – 2026']],
    [['Master of Design, exchange · Distinction', 'ماجستير التصميم، تبادل · امتياز'], ['Arts University Plymouth · 2026', 'جامعة الفنون في بليموث · 2026']],
    [['Bachelor of Architecture', 'بكالوريوس العمارة'], ['University of Bahrain · 2016 – 2021', 'جامعة البحرين · 2016 – 2021']],
  ],
  skK: ['Tools and skills', 'الأدوات والمهارات'],
  sk: [['Figma · prototyping · UX flows · user research and testing · design systems', 'Figma · النماذج الأولية · مسارات الاستخدام · أبحاث المستخدم واختباره · أنظمة التصميم'], ['HTML, CSS, JavaScript and React · Claude Design · Lovable · Cursor', 'HTML وCSS وJavaScript وReact · Claude Design · Lovable · Cursor'], ['Arabic (native) · English (C2) · German (A2)', 'العربية (الأم) · الإنجليزية (C2) · الألمانية (A2)']],
  open: ['Open case study', 'افتح دراسة الحالة'],
  more: ['View more projects', 'شاهد المزيد من المشاريع'],
  img: { 'compredict-sensors': 'img/compredict-hero.svg', imet: 'img/imet-1-800.webp', 'digital-dessau': 'img/dessau-hero.svg' },
};
const L = (x) => x[I];
function html() { const arr = AR ? '←' : '→', cases = BRIEF.cases, sl = window.KList ? KList.items() : [];
  const slug = (p) => (AR && p.ar ? p.ar : p.en);
  return `<header class="rv-top"><p>${esc(L(BRIEF.k))}</p><p>${esc(L(UI.time))}</p></header>
  <div class="rv-id"><h2 id="rvT">${esc(L(UI.name))}</h2><p class="rv-role">${esc(L(BRIEF.role))}</p><p class="rv-sum">${esc(L(BRIEF.sum))}</p>
    <div class="rv-act"><a class="rv-b on" href="assets/Eslam-ElShamy-CV.pdf" download="Eslam-ElShamy-CV.pdf">${esc(L(UI.cv))} <span aria-hidden="true">↓</span></a><a class="rv-b" href="mailto:${EMAIL}" dir="ltr">${EMAIL}</a><a class="rv-b" href="https://linkedin.com/in/eslamshamy" target="_blank" rel="noopener">${esc(L(UI.li))} <span aria-hidden="true">${AR ? '↖' : '↗'}</span></a><button type="button" class="rv-b" id="rvCopy">${esc(L(UI.link))}</button></div></div>
  ${sl.length ? `<section class="rv-sec"><h3>${esc(L(UI.short))}</h3><ul class="rv-sl">${sl.map((p) => `<li><a href="${pre + (p.caseId ? 'work/' + p.caseId + '/' : 'work.html')}">${esc(slug(p).title)}<small>${esc(slug(p).kind || '')}</small></a></li>`).join('')}</ul></section>` : ''}
  <section class="rv-sec"><h3>${esc(L(BRIEF.casesK))}</h3><ul class="rv-cases">${cases.map((c) => `<li><a href="${pre}work/${c[0]}/"><span class="rv-im"><img src="${BRIEF.img[c[0]]}" alt="" loading="lazy" decoding="async"></span><div><b>${esc(L(c[1]))}</b><p>${esc(L(c[2]))}</p><small>${esc(L(c[3]))}</small></div></a></li>`).join('')}</ul>
    <p class="rv-more"><a class="rv-b" href="${pre}work.html">${esc(L(BRIEF.more))} <span aria-hidden="true">${arr}</span></a></p></section>
  <div class="rv-cols"><section class="rv-sec"><h3>${esc(L(BRIEF.xpK))}</h3><ul class="rv-list">${BRIEF.xp.map((x) => `<li><b>${esc(L(x[0]))}</b><span>${esc(L(x[1]))} · ${esc(L(x[2]))}</span><p>${esc(L(x[3]))}</p></li>`).join('')}</ul></section>
    <div><section class="rv-sec"><h3>${esc(L(BRIEF.edK))}</h3><ul class="rv-list">${BRIEF.ed.map((x) => `<li><b>${esc(L(x[0]))}</b><span>${esc(L(x[1]))}</span></li>`).join('')}</ul></section>
    <section class="rv-sec"><h3>${esc(L(BRIEF.skK))}</h3><ul class="rv-list">${BRIEF.sk.map((x) => `<li><span>${esc(L(x))}</span></li>`).join('')}</ul></section></div></div>`; }

const rv = D.createElement('div'); rv.className = 'rv'; rv.id = 'rv'; rv.hidden = true; rv.setAttribute('role', 'dialog'); rv.setAttribute('aria-modal', 'true'); rv.setAttribute('aria-labelledby', 'rvT');
rv.innerHTML = '<div class="rv-bg"></div><div class="rv-scroll" id="rvScroll"><article class="rv-sheet" id="rvIn"></article></div><button type="button" class="rv-x" id="rvX"></button>';
D.body.append(rv);
const sheet = $('#rvIn', rv), scr = $('#rvScroll', rv), x = $('#rvX', rv); x.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>'; x.setAttribute('aria-label', L(UI.close));
let open = false, back = null, tm = 0;
function setOpen(on) { if (on === open) return; open = on; clearTimeout(tm);
  if (on) { back = D.activeElement; sheet.innerHTML = html(); scr.scrollTop = 0; rv.hidden = false; void rv.offsetWidth; rv.classList.add('on'); D.body.style.overflow = 'hidden'; root.classList.add('rv-open');
    const c = $('#rvCopy', rv); if (c) c.addEventListener('click', () => { const u = location.origin + (AR ? '/ar/' : '/') + '?view=recruiter'; const ok = () => { c.textContent = L(UI.copied); setTimeout(() => { c.textContent = L(UI.link); }, 1800); }; (navigator.clipboard ? navigator.clipboard.writeText(u).then(ok, () => {}) : 0); });
    setTimeout(() => x.focus({ preventScroll: true }), 60); }
  else { rv.classList.remove('on'); D.body.style.overflow = ''; root.classList.remove('rv-open'); tm = setTimeout(() => { rv.hidden = true; }, 380); if (back && back.focus) back.focus({ preventScroll: true }); }
  try { const u = new URL(location.href); on ? u.searchParams.set('view', 'recruiter') : u.searchParams.delete('view'); history.replaceState(history.state, '', u); } catch (e) {} }
x.addEventListener('click', () => setOpen(false));
$('.rv-bg', rv).addEventListener('click', () => setOpen(false));
scr.addEventListener('click', (e) => { if (e.target === scr) setOpen(false); });
D.addEventListener('keydown', (e) => { if (!open) return; if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
  if (e.key === 'Tab') { const f = $$('a[href], button', rv).filter((n) => n.offsetParent !== null), a = f[0], z = f[f.length - 1]; if (!f.length) return;
    if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); } } });
D.addEventListener('click', (e) => { const b = e.target.closest('[data-open=recruiter]'); if (b) { e.preventDefault(); setOpen(true); } });
window.KRecruiter = { open: () => setOpen(true), close: () => setOpen(false) };
if (new URLSearchParams(location.search).get('view') === 'recruiter') { try { localStorage.setItem('seen', '1'); sessionStorage.setItem('k-intro', '1'); } catch (e) {} setOpen(true); }
})();

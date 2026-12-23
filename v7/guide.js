/* The site guide: a small 3D mini-Eslam in the bottom corner. Built from shapes in code (no model file), drawn with the
   site's own three.js, which is only downloaded when he first walks in.
   He waits inside a round "i" button in the corner and springs out of it when it's clicked, offering a few next steps; tap him (wave, jump, spin, celebrate), tap his head (he
   giggles), tap fast four times (he celebrates); drag him anywhere (shake him and he gets dizzy); he naps when left alone,
   perks up on hover, looks at the pointer, and hops back into the button when closed.
   Keyboard: Tab to him, Enter or Space taps, arrows move him (Shift for bigger steps), Home sends him back, + and - resize,
   0 resets the size, Esc closes. With reduced motion he simply appears and stays still. */
(function () {
  'use strict';
  if (window.self !== window.top || window.__kGuide) return;
  window.__kGuide = true;
  const D = document, root = D.documentElement, AR = root.lang === 'ar' || !!D.querySelector('meta[name=page-lang][content=ar]');
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const THREE_SRC = 'assets/vendor/three.min.js';   /* the Arabic page sets <base href="../">, so paths resolve from the root on both */
  const HOME = !!D.getElementById('h-work'), at = (h) => (AR ? 'ar/' : '') + 'index.html#' + h;   /* he also lives on the archive and the project pages: there, a section of the home page is a page away */
  const K_CLOSED = 'k-guide-closed', K_TIPS = 'k-guide-tips';
  const store = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} } };
  const EMAIL = ['info', 'eslamshamy.com'].join('@');

  /* ---------- words ---------- */
  const W = AR ? {
    name: 'دليلك', hi: 'أهلاً، أنا إسلام', lineWork: 'نسخة صغيرة مني، في خدمتك.', lineAbout: 'سعيد بلقائك. هل نرى الأعمال؟', lineBlog: 'اختر كتيباً واقرأ.',
    about: 'تعرّف عليّ', blog: 'اقرأ المدونة', work: 'شاهد المشاريع', cv: 'حمّل سيرتي الذاتية', mail: 'راسلني', follow: 'تابعني',
    min: 'إخفاء النصائح', close: 'إغلاق الدليل', launch: 'دليل الموقع', launchL: 'افتح دليل الموقع',
    body: 'إسلام، دليل الموقع. Enter للنصائح، الأسهم لتحريكه، Home لإعادته، + و − للحجم',
    reset: 'أعده إلى الزاوية', idle: 'حسناً، ستجدني هنا إن احتجتني!',
    hover: ['انقر للنصائح!', 'تحتاج مساعدة؟'], wave: 'مرحباً!', jump: 'هوب!', spin: 'ويييي', celebrate: 'هيه!', giggle: 'هذا يدغدغ!',
    excited: 'حسناً حسناً، أنا متحمس أيضاً!', grab: 'أوه!', land: 'هبطت بأمان', dizzy: 'كل شيء يدور…', home: 'عدت إلى زاويتي',
    sleep: 'ززز… أيقظني حين تحتاجني', wake: 'استيقظت! تحتاج شيئاً؟', bye: 'أراك قريباً!', go: 'من هنا!', getCv: 'تفضّل سيرتي!', here: 'تفضّل!', q: 'اسأل أو اذهب: «ألعاب»، «ذكاء»، «السيرة»', qL: 'ابحث في الموقع', qGo: 'اذهب', none: 'لم أجد ذلك. جرّب «نبذة» أو «السيرة» أو «ذكاء» أو اسم مشروع.', onIt: 'حاضر!', mailIt: 'سأفتح بريدك', liIt: 'لينكدإن في نافذة جديدة', sec: 'قسم', cat: 'فئة', proj: 'مشروع', smash: 'دمّر الشاشة', smashSub: 'لعبة', smashGo: 'سلّمني المقود!'
  } : {
    name: 'Your guide', hi: 'Hey, I’m Eslam.', lineWork: 'A mini me, at your service.', lineAbout: 'Nice to meet you. Shall we look at the work?', lineBlog: 'Pick a booklet and read.',
    about: 'Read about me', blog: 'Read the blog', work: 'See the projects', cv: 'Download my CV', mail: 'Write to me', follow: 'Follow me',
    min: 'Hide tips', close: 'Close the guide', launch: 'Site guide', launchL: 'Open the site guide',
    body: 'Eslam, your site guide. Enter for tips, arrow keys move him, Home sends him back, plus and minus resize',
    reset: 'Send him back to his corner', idle: 'OK, you’ll find me here if you need me!',
    hover: ['Click me for tips!', 'Need a hand?'], wave: 'Hi there!', jump: 'Hup!', spin: 'Wheee', celebrate: 'Woo!', giggle: 'Hey, that tickles!',
    excited: 'Okay okay, I’m excited too!', grab: 'Whoa!', land: 'Safe landing.', dizzy: 'Everything’s spinning…', home: 'Back in my corner.',
    sleep: 'Zz… wake me when you need me', wake: 'I’m up! Need anything?', bye: 'See you soon!', go: 'This way!', getCv: 'Here you go!', here: 'Here you go!', q: 'Ask or go: “AI”, “tools”, “CV”', qL: 'Search the site', qGo: 'Go', none: 'I couldn’t find that. Try “about”, “CV”, “AI”, “tools” or a project name.', onIt: 'On it!', mailIt: 'Opening your mail', liIt: 'LinkedIn, in a new tab', sec: 'Section', cat: 'Category', proj: 'Project', smash: 'Destroy the screen', smashSub: 'Game', smashGo: 'You drive!'
  };

  /* ---------- styles (scoped .kg-) ---------- */
  const css = `
.kg { position: fixed; left: 0; top: 0; z-index: 80; pointer-events: none; visibility: hidden; }
.kg canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.kg-hit { position: absolute; pointer-events: auto; cursor: grab; touch-action: none; border-radius: 40%; outline: none; }
.kg.is-drag .kg-hit, html.kg-grabbing, html.kg-grabbing * { cursor: grabbing !important; }
.kg-body:focus-visible { box-shadow: 0 0 0 2px var(--bg, #000), 0 0 0 4px var(--fg, #fff); }
.kg-say { position: absolute; left: 50%; bottom: 82%; } .kg.mo .kg-say { bottom: 91%; } .kg-say { max-width: 200px; width: max-content; padding: 8px 12px; border-radius: 14px; background: var(--fg, #f5f5f4); color: var(--bg, #000);
  font: 500 .8125rem/1.35 var(--sans, system-ui); transform: translate(-50%, 6px) scale(.9); opacity: 0; transition: opacity .25s, transform .35s cubic-bezier(.34,1.4,.64,1); pointer-events: none; text-align: center; }
.kg-say::after { content: ''; position: absolute; left: 50%; top: 100%; border: 6px solid transparent; border-top-color: var(--fg, #f5f5f4); transform: translateX(-50%); }
.kg-say.on { opacity: 1; transform: translate(-50%, 0) scale(1); }
.kg.low .kg-say { bottom: auto; top: 100%; margin-top: 8px; } .kg.low .kg-say::after { top: auto; bottom: 100%; border-top-color: transparent; border-bottom-color: var(--fg, #f5f5f4); }
.kg-btns { position: absolute; top: 4px; right: -4px; display: flex; flex-direction: column; gap: 6px; opacity: 0; transform: translateX(6px); transition: opacity .25s, transform .3s; pointer-events: none; }
[dir=rtl] .kg-btns { right: auto; left: -4px; }
.kg.show-btns .kg-btns { opacity: 1; transform: none; pointer-events: auto; }
.kg-btn { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: var(--s1, #151517); color: var(--fg, #fff); box-shadow: inset 0 0 0 1px var(--line, rgba(255,255,255,.1)), 0 6px 16px -6px rgba(0,0,0,.5); cursor: pointer; }
.kg-btn[hidden] { display: none; }
.kg-btn svg { width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.kg-btn:hover { transform: scale(1.08); } .kg-btn:focus-visible { box-shadow: 0 0 0 2px var(--fg, #fff); }
.kg-fx { position: fixed; left: 0; top: 0; z-index: 81; pointer-events: none; }
.kg-rip { position: fixed; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; border: 2px solid var(--acc); animation: kgrip .6s ease-out forwards; z-index: 81; pointer-events: none; }
@keyframes kgrip { to { transform: scale(4); opacity: 0; } }
.kg-bit { position: fixed; width: 7px; height: 7px; border-radius: 2px; z-index: 81; pointer-events: none; }
.kg-z { position: fixed; z-index: 81; pointer-events: none; font: 700 14px/1 var(--sans, system-ui); color: var(--mute, #999); animation: kgz 2.4s ease-out forwards; }
@keyframes kgz { from { opacity: 0; transform: translate(0, 0) scale(.6); } 20% { opacity: 1; } to { opacity: 0; transform: translate(18px, -46px) scale(1.2); } }
.kg-star { position: fixed; z-index: 81; pointer-events: none; color: #e9b949; font-size: 13px; line-height: 1; }
.kg-panel { position: fixed; left: 0; top: 0; z-index: 82; width: 262px; padding: 12px; border-radius: calc(16px * var(--rs, 1)); background: color-mix(in srgb, var(--s1, #151517) 94%, transparent);
  -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px); color: var(--fg, #fff); box-shadow: inset 0 0 0 1px var(--line, rgba(255,255,255,.09)), 0 24px 60px -20px rgba(0,0,0,.55);
  font: 400 .875rem/1.4 var(--sans, system-ui); opacity: 0; visibility: hidden; transform: translateY(8px) scale(.97); transform-origin: 100% 100%; transition: opacity .25s, transform .35s cubic-bezier(.34,1.4,.64,1), visibility 0s .35s; }
.kg-panel.on { opacity: 1; visibility: visible; transform: none; transition: opacity .25s, transform .35s cubic-bezier(.34,1.4,.64,1); }
.kg-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.kg-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--acc); box-shadow: 0 0 0 3px color-mix(in srgb, var(--acc) 30%, transparent); }
.kg-name { flex: 1; font: 500 .6875rem/1 var(--mono, ui-monospace); color: var(--mute, #999); letter-spacing: .02em; }
.kg-ic { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; color: var(--mute, #999); cursor: pointer; }
.kg-ic:hover { color: var(--fg, #fff); background: var(--s2, #1f1f22); } .kg-ic:focus-visible { box-shadow: 0 0 0 2px var(--fg, #fff); }
.kg-ic svg { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; }
.kg-hi { font-weight: 600; font-size: 1rem; } .kg-line { margin-top: 2px; color: var(--mute, #999); }
.kg-q { display: flex; gap: 6px; margin-top: 10px; }
.kg-q input { flex: 1; min-width: 0; height: 36px; padding: 0 12px; border: 0; border-radius: calc(10px * var(--rs, 1)); background: var(--bg, #000); color: var(--fg, #fff); box-shadow: inset 0 0 0 1px var(--line, rgba(255,255,255,.1)); font: 400 .8125rem/1 var(--sans, system-ui); outline: none; }
.kg-q input::placeholder { color: var(--dim, #666); } .kg-q input:focus { box-shadow: inset 0 0 0 1.5px var(--acc); }
.kg-q input::-webkit-search-cancel-button { display: none; }
.kg-q button { flex: none; width: 36px; height: 36px; border: 0; border-radius: calc(10px * var(--rs, 1)); background: var(--acc); color: #fff; font-size: 1rem; cursor: pointer; }
[dir=rtl] .kg-q button { transform: scaleX(-1); }
.kg-sug { list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 4px; }
.kg-sug button { width: 100%; text-align: start; border: 0; font: inherit; cursor: pointer; }
.kg-sug small { color: var(--mute, #999); font-size: .6875rem; white-space: nowrap; }
.kg-sug span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kg-ans { margin: 10px 0 0; padding: 12px; border-radius: calc(12px * var(--rs, 1)); background: var(--bg, #000); box-shadow: inset 0 0 0 1px var(--line, rgba(255,255,255,.09)); }
.kg-ans[hidden] { display: none; } .kg-ans b { display: block; font-size: .8125rem; font-weight: 600; line-height: 1.35; } .kg-ans p { margin: 8px 0 0; font-size: .8125rem; line-height: 1.55; color: var(--mute, #999); }
.kg-ans-go { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.kg-ans-go button { height: 30px; padding: 0 12px; border: 0; border-radius: var(--pill, 999px); background: var(--acc); color: #fff; font: 500 .75rem/1 inherit; cursor: pointer; transition: transform .25s; }
.kg-ans-go button:hover { transform: translateY(-1px); } .kg-ans-go button.sec { background: var(--s1, #18191c); color: var(--fg, #fff); box-shadow: inset 0 0 0 1px var(--line, rgba(255,255,255,.09)); }
.kg-panel.answering .kg-links, .kg-panel.answering .kg-sug, .kg-panel.answering .kg-none { display: none; }
.kg-none { margin: 8px 2px 0; color: var(--mute, #999); font-size: .8125rem; line-height: 1.45; }
.kg-panel.searching .kg-links { display: none; }
.kg-links { list-style: none; margin: 10px 0 0; padding: 0; display: grid; gap: 4px; }
.kg-go { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 12px; border-radius: calc(10px * var(--rs, 1)); background: var(--s2, #1f1f22); color: var(--fg, #fff); text-decoration: none; transition: background .2s, transform .2s; }
.kg-go:hover { background: color-mix(in srgb, var(--acc) 22%, var(--s2, #1f1f22)); transform: translateX(2px); }
[dir=rtl] .kg-go:hover { transform: translateX(-2px); } [dir=rtl] .kg-go i { transform: scaleX(-1); }
.kg-go i { font-style: normal; color: var(--mute, #999); } .kg-go:focus-visible { box-shadow: 0 0 0 2px var(--fg, #fff); }
.kg-follow { display: flex; align-items: center; gap: 6px; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--line, rgba(255,255,255,.09)); }
.kg-follow b { flex: 1; font: 500 .6875rem/1 var(--mono, ui-monospace); color: var(--mute, #999); font-weight: 500; }
.kg-soc { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: var(--s2, #1f1f22); color: var(--fg, #fff); }
.kg-soc:hover { background: var(--acc); color: #fff; } .kg-soc svg { width: 14px; height: 14px; }
.kg-launch { position: fixed; right: clamp(22px, 2.6vw, 38px); bottom: clamp(22px, 2.6vw, 38px); z-index: 80; width: 46px; height: 46px; border-radius: 50%; display: grid; place-items: center; background: var(--s1, #151517); color: var(--fg, #fff);
  box-shadow: inset 0 0 0 1px var(--line, rgba(255,255,255,.09)), 0 10px 30px -12px rgba(0,0,0,.6); cursor: pointer; opacity: 0; visibility: hidden; transform: scale(.4);
  transition: opacity .25s, transform .45s cubic-bezier(.34,1.4,.64,1), visibility 0s .45s; }
[dir=rtl] .kg-launch { right: auto; left: clamp(22px, 2.6vw, 38px); }
.kg-launch.on { opacity: 1; visibility: visible; transform: none; transition: opacity .25s, transform .45s cubic-bezier(.34,1.4,.64,1); }
.kg-hand { font-style: normal; font-size: 21px; line-height: 1; transform-origin: 70% 80%; transition: opacity .2s; }
.kg-launch:hover .kg-hand { animation: kgwave 1s ease-in-out; } @keyframes kgwave { 20%, 60% { transform: rotate(16deg); } 40%, 80% { transform: rotate(-8deg); } }
@media (prefers-reduced-motion: reduce) { .kg-launch:hover .kg-hand { animation: none; } }
.kg-launch::before { content: ''; position: absolute; inset: -4px; border-radius: 50%; border: 1.5px solid var(--acc); opacity: 0; }
.kg-launch.on.hint::before { animation: kgping 2.4s ease-out 1.2s 2; }
@keyframes kgping { 0% { opacity: .9; transform: scale(.9); } 100% { opacity: 0; transform: scale(1.5); } }
.kg-launch:hover { transform: scale(1.08); background: var(--s2, #1f1f22); } .kg-launch:active { transform: scale(.94); }
.kg-launch.busy .kg-hand { opacity: .35; } .kg-launch.busy::after { content: ''; position: absolute; inset: 3px; border-radius: 50%; border: 2px solid transparent; border-top-color: var(--fg, #fff); animation: kgspin .8s linear infinite; }
@keyframes kgspin { to { transform: rotate(360deg); } }
.kg-launch:focus-visible { box-shadow: 0 0 0 2px var(--bg, #000), 0 0 0 4px var(--fg, #fff); }
.kg-launch .kg-tip { position: absolute; right: calc(100% + 10px); top: 50%; transform: translateY(-50%); white-space: nowrap; padding: 6px 10px; border-radius: 999px; background: var(--fg, #fff); color: var(--bg, #000); font: 500 .75rem/1 var(--sans, system-ui); opacity: 0; pointer-events: none; transition: opacity .2s; }
[dir=rtl] .kg-launch .kg-tip { right: auto; left: calc(100% + 10px); }
.kg-launch:hover .kg-tip, .kg-launch:focus-visible .kg-tip { opacity: 1; }
.kg-tip kbd { margin-inline-start: 6px; padding: 2px 5px; border-radius: 5px; background: color-mix(in srgb, var(--bg, #000) 18%, transparent); font: 500 .6875rem/1 inherit; }
@keyframes kgwave { 20%, 60% { transform: rotate(18deg); } 40%, 80% { transform: rotate(-10deg); } }
.kg-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .kg-say, .kg-panel, .kg-launch { transition: none; } }
@media print { .kg, .kg-panel, .kg-launch { display: none !important; } }`;

  const svg = {
    min: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    home: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 9.5 10 4l7 5.5M5 8.5V16h10V8.5"/></svg>',
    hand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V5.5a1.5 1.5 0 0 1 3 0V13M17 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.4-2.6L3.4 15.6a1.5 1.5 0 0 1 2.3-1.9L8 16"/></svg>',
    li: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5c0-1.2-.02-2.73-1.66-2.73-1.67 0-1.92 1.3-1.92 2.65V21h-4z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>'
  };

  /* ---------- DOM ---------- */
  let el, cvBox, hitHead, hitBody, sayEl, srEl, btnHome, panel, launcher;
  const view = () => (D.body.dataset.v === 'about' ? 'about' : D.body.dataset.v === 'blog' ? 'blog' : 'work');
  /* About has no tab any more: it opens from the profile picture */
  const tabSel = (t) => (t === 'about' ? '.top .av' : `.top .tabs a[data-tab="${t}"]`);
  function links() {
    const v = view(), cv = 'assets/Eslam-ElShamy-CV.pdf';
    const L = { work: { t: W.work, h: '#work', tab: 'work' }, about: { t: W.about, h: '#about', tab: 'about' }, blog: { t: W.blog, h: '#blog', tab: 'blog' } };
    const a = ['work', 'about', 'blog'].filter((k) => !HOME || k !== v).map((k) => (HOME ? L[k] : { t: L[k].t, h: at(k) }));
    return [...a, { t: W.cv, h: cv, dl: true }, { t: W.mail, h: 'mailto:' + EMAIL, to: 'contact' }];
  }
  /* the destroy game (smash.js) needs him: it only starts from here, never from the page */
  const canSmash = () => !REDUCE && !failed && !!window.KSmash;
  async function smash() { if (!canSmash() || !ready || away) return; if (window.KS) KS.quiet(true); setPanel(false); activity(); hush(); say(W.smashGo, 1400);   /* wherever you are: what is on the screen now is what he breaks */
    let y = -1; for (let i = 0; i < 40 && y !== scrollY; i++) { y = scrollY; await wait(60); }
    travel = null; seekGo = null; dragging = false; await wait(250); if (!KSmash.start(RIG) && window.KS) KS.quiet(false); }
  function fillPanel() {
    const v = view();
    panel.querySelector('.kg-line').textContent = v === 'about' ? W.lineAbout : v === 'blog' ? W.lineBlog : W.lineWork;
    panel.querySelector('.kg-links').innerHTML = links().map((l) => `<li><a class="kg-go" href="${l.h}"${l.tab ? ` data-tab="${l.tab}"` : ''}${l.dl ? ' download' : ''}${l.to ? ` data-to="${l.to}"` : ''}><span>${l.t}</span></a></li>`).join('') + (canSmash() ? `<li><button type="button" class="kg-go" data-smash><span>${W.smash}</span><small>${W.smashSub}</small></button></li>` : '');
  }
  function build() {
    const st = D.createElement('style'); st.textContent = css; D.head.appendChild(st);
    el = D.createElement('div'); el.className = 'kg';
    el.innerHTML = `<div class="kg-cv"></div><div class="kg-say" aria-hidden="true"></div>
      <div class="kg-hit kg-headhit" aria-hidden="true"></div>
      <div class="kg-hit kg-body" role="button" tabindex="0" aria-label="${W.body}" aria-haspopup="dialog"></div>
      <div class="kg-btns"><button type="button" class="kg-btn kg-home" aria-label="${W.reset}" title="${W.reset}" hidden>${svg.home}</button></div>
      <div class="kg-sr" aria-live="polite"></div>`;
    D.body.appendChild(el);
    cvBox = el.querySelector('.kg-cv'); sayEl = el.querySelector('.kg-say'); srEl = el.querySelector('.kg-sr');
    hitHead = el.querySelector('.kg-headhit'); hitBody = el.querySelector('.kg-body'); btnHome = el.querySelector('.kg-home');
    panel = D.createElement('section'); panel.className = 'kg-panel'; panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', W.name);
    panel.innerHTML = `<div class="kg-head"><span class="kg-dot" aria-hidden="true"></span><span class="kg-name">${W.name}</span>
      <button type="button" class="kg-ic" data-act="min" aria-label="${W.min}" title="${W.min}">${svg.min}</button><button type="button" class="kg-ic" data-act="close" aria-label="${W.close}" title="${W.close}">${svg.x}</button></div>
      <p class="kg-hi">${W.hi}</p><p class="kg-line"></p><form class="kg-q" role="search"><input type="search" enterkeyhint="go" autocomplete="off" spellcheck="false" placeholder="${W.q}" aria-label="${W.qL}"><button type="submit" aria-label="${W.qGo}">→</button></form><ul class="kg-sug" aria-live="polite"></ul><p class="kg-none" hidden>${W.none}</p><div class="kg-ans" hidden></div><ul class="kg-links"></ul>
      <div class="kg-follow"><b>${W.follow}</b><a class="kg-soc" href="https://linkedin.com/in/eslamshamy" target="_blank" rel="noopener" aria-label="LinkedIn" title="LinkedIn">${svg.li}</a><a class="kg-soc" href="mailto:${EMAIL}" aria-label="${W.mail}" title="${W.mail}">${svg.mail}</a></div>`;
    panel.setAttribute('inert', '');
    D.body.appendChild(panel); fillPanel();
    launcher = D.createElement('button'); launcher.type = 'button'; launcher.className = 'kg-launch'; launcher.setAttribute('aria-label', W.launchL);
    launcher.innerHTML = `<i class="kg-hand" aria-hidden="true">👋🏼</i><span class="kg-tip" aria-hidden="true">${W.launch} <kbd>${/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl '}K</kbd></span>`; launcher.tabIndex = -1; D.body.appendChild(launcher);

    panel.addEventListener('click', (e) => { const b = e.target.closest('[data-act]');
      if (b) { if (b.dataset.act === 'min') { setPanel(false); store.set(K_TIPS, '0'); hitBody.focus({ preventScroll: true }); } else closeGuide(); return; }
      if (e.target.closest('[data-smash]')) { smash(); return; }
      const a = e.target.closest('a'); if (!a) return;
      if (a.dataset.to === 'contact' && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); setPanel(false); writeMe(); return; }
      const tgt = a.dataset.tab ? D.querySelector(tabSel(a.dataset.tab)) : a.hasAttribute('download') ? D.querySelector('.top .dl-cv') : null;
      if (tgt && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); setPanel(false); seek(tgt, a.hasAttribute('download') ? W.getCv : W.go); return; }
      activity(); setTimeout(() => setPanel(false), 60); });
    const qIn = panel.querySelector('.kg-q input'), sugEl = panel.querySelector('.kg-sug'), noneEl = panel.querySelector('.kg-none');
    let hits = [];
    const showHits = () => { const q = qIn.value; hits = q.trim() ? find(q) : []; panel.classList.toggle('searching', !!q.trim());
      sugEl.innerHTML = hits.map((h, i) => `<li><button type="button" class="kg-go" data-s="${i}"><span>${esc(h.label)}</span><small>${esc(h.sub)}</small></button></li>`).join('');
      noneEl.hidden = !q.trim() || hits.length > 0; placePanel(true); };
    qIn.addEventListener('input', () => { activity(); panel.classList.remove('answering'); panel.querySelector('.kg-ans').hidden = true; showHits(); });
    qIn.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'ArrowDown') { const f = sugEl.querySelector('button'); if (f) { e.preventDefault(); f.focus(); } } });
    sugEl.addEventListener('keydown', (e) => { const bs = [...sugEl.querySelectorAll('button')], i = bs.indexOf(D.activeElement); if (i < 0) return;
      if (e.key === 'ArrowDown' && bs[i + 1]) { e.preventDefault(); bs[i + 1].focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); (bs[i - 1] || qIn).focus(); } });
    const pick = (h) => { if (!h) { noneEl.hidden = false; return; } qIn.value = ''; showHits(); if (h.qa) { h.act(); return; } setPanel(false); h.act(); };
    panel.addEventListener('click', (e) => { const g = e.target.closest('[data-g]'); if (!g) return; const box = panel.querySelector('.kg-ans'), qa = box._qa;
      if (g.dataset.g === 'back') { box.hidden = true; panel.classList.remove('answering'); qIn.focus(); return; } if (qa) runGo(qa.go[+g.dataset.g]); });
    panel.querySelector('.kg-q').addEventListener('submit', (e) => { e.preventDefault(); if (!qIn.value.trim()) return; showHits(); pick(hits[0]); });
    sugEl.addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) pick(hits[+b.dataset.s]); });
    panel.addEventListener('pointerenter', () => { panelHover = true; activity(); }); panel.addEventListener('pointerleave', () => { panelHover = false; activity(); });
    panel.addEventListener('focusin', () => activity()); panel.addEventListener('pointerdown', () => activity());
    launcher.addEventListener('click', () => { launcher.classList.remove('hint'); bringBack(); });
    new MutationObserver(fillPanel).observe(D.body, { attributes: true, attributeFilter: ['data-v'] });
    addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (panelOpen) { setPanel(false); hitBody.focus({ preventScroll: true }); } });
  }

  /* ---------- search: type where to go; he walks there and opens it ---------- */
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const norm = (t) => String(t || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const q$ = (sel) => D.querySelector(sel);
  const onScreen = (n) => { if (!n || n.closest('[hidden]')) return false; const r = n.getBoundingClientRect(); return r.width > 20 && r.bottom > 60 && r.top < innerHeight - 40 && getComputedStyle(n).visibility !== 'hidden'; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  /* get the page ready: the right view, scrolled to the shelf or the top, then he walks to the thing */
  async function prep(where) {
    const tab = q$('.top .tabs a[data-tab="work"]');
    if (D.body.dataset.v !== 'work' && tab) { tab.click(); await wait(350); }
    if (where === 'shelf') { const g = q$('#goWork'), h = q$('#shelf'); if (g && (D.body.classList.contains('inhero') || (h && h.getBoundingClientRect().top > innerHeight * .5))) { g.click(); await wait(REDUCE ? 50 : 1100); } }
    if (where === 'top' && scrollY > 4) { scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' }); await wait(REDUCE ? 50 : 800); }
  }
  /* Write to me: he takes you down to the contact section himself, walks up to the form, points at it and hands it over */
  async function writeMe() { activity(); say(W.go, 1200);
    if (D.body.dataset.v !== 'work') { const t = q$('.top .tabs a[data-tab="work"]'); if (t) { t.click(); await wait(400); } }
    const sec = q$('.contact'), f = q$('#cf'), field = f && (f.querySelector('input[name="name"]') || f.querySelector('input, textarea'));
    if (!sec || !field) { location.href = HOME ? 'mailto:' + EMAIL : at('contact'); return; }
    const goal = Math.min(sec.getBoundingClientRect().top + scrollY - 40, D.documentElement.scrollHeight - innerHeight);
    scrollTo({ top: goal, behavior: REDUCE ? 'auto' : 'smooth' });
    /* wait for the page to arrive (and settle), so he walks to where the form really is */
    let y = -1, still = 0; for (let i = 0; i < 70 && !(Math.abs(scrollY - goal) < 2 && still >= 2); i++) { await wait(60); still = Math.abs(scrollY - y) < 1 ? still + 1 : 0; y = scrollY; }
    seek(field, W.here, () => field.focus({ preventScroll: true })); }
  const sendTo = (sel, line, where) => async () => { say(W.onIt, 900); if (where) await prep(where); const t = q$(sel); if (t) seek(t, line || W.go);
    else if (!HOME) { if (sel === '.top .dl-cv') runGo({ t: 'cv' }); else location.href = at(/\.av\b|about/.test(sel) ? 'about' : /blog/.test(sel) ? 'blog' : 'work'); } };
  /* questions with answers (guideqa.js): picking one shows the answer in the panel, with buttons to read more */
  const QW = AR ? { ans: 'إجابة', back: 'اسأل شيئاً آخر' } : { ans: 'Answer', back: 'Ask something else' };
  function showAnswer(qa) { if (!panel) return; const el = panel.querySelector('.kg-ans'), i = AR ? 1 : 0;
    el.innerHTML = `<b>${esc(qa.q[i])}</b><p>${esc(qa.a[i])}</p><div class="kg-ans-go">${qa.go.map((g, n) => `<button type="button" data-g="${n}"${n ? ' class="sec"' : ''}>${esc(g.l[i])}</button>`).join('')}<button type="button" class="sec" data-g="back">${esc(QW.back)}</button></div>`;
    el._qa = qa; el.hidden = false; panel.classList.add('answering'); panel.classList.remove('searching');
    if (ready && !away) { setPanel(true); placePanel(true); } else bringBack(); }
  function runGo(g) { if (!g) return; setPanel(false);
    if (g.t === 'recruiter') { if (window.KRecruiter) KRecruiter.open(); else location.href = (AR ? 'ar/' : '') + 'index.html?view=recruiter'; }
    else if (g.t === 'about') sendTo(tabSel('about'))();
    else if (g.t === 'contact') writeMe();
    else if (g.t === 'cv') { const a = D.createElement('a'); a.href = 'assets/Eslam-ElShamy-CV.pdf'; a.download = 'Eslam-ElShamy-CV.pdf'; D.body.appendChild(a); a.click(); a.remove(); say(W.getCv, 1400); }
    else if (g.t === 'case') { say(W.go, 900); setTimeout(() => { location.href = (AR ? 'ar/' : '') + 'work/' + g.id + '/'; }, REDUCE ? 0 : 500); } }
  let INDEX = null;
  function index() {
    if (INDEX) return INDEX;
    const L = AR ? 'ar' : 'en', out = [];
    const add = (label, sub, keys, act) => out.push({ label, sub, keys: keys.map(norm).filter(Boolean), act });
    add(AR ? 'نبذة عني' : 'About me', W.sec, ['about', 'about me', 'me', 'who', 'bio', 'background', 'story', 'person', 'eslam', 'نبذه', 'عني', 'من انت', 'تعرف'], sendTo(tabSel('about')));
    add(AR ? 'المدونة' : 'Blog', W.sec, ['blog', 'writing', 'articles', 'article', 'posts', 'post', 'read', 'booklet', 'notes', 'المدونه', 'مدونه', 'مقالات', 'مقال', 'كتابات'], sendTo(tabSel('blog')));
    add(AR ? 'الأعمال' : 'Work', W.sec, ['work', 'projects', 'portfolio', 'selected work', 'case studies', 'الاعمال', 'المشاريع', 'اعمال', 'مشاريع'], sendTo('.top .tabs a[data-tab="work"]'));
    add(AR ? 'السيرة الذاتية (PDF)' : 'CV (PDF)', W.sec, ['cv', 'resume', 'résumé', 'download', 'السيره الذاتيه', 'السيره', 'سيره', 'تحميل'], sendTo('.top .dl-cv', W.getCv));
    add(AR ? 'قل مرحباً: نموذج التواصل' : 'Say hello: contact form', W.sec, ['contact', 'say hello', 'hello', 'form', 'قل مرحبا', 'مرحبا', 'email', 'mail', 'write', 'hire', 'reach', 'message', 'تواصل', 'بريد', 'راسل', 'راسلني', 'ايميل'], () => { if (!HOME) { writeMe(); return; } const b = q$('#hiBtn'); if (b && onScreen(b)) seek(b, W.go); else if (b) b.click(); else { say(W.mailIt, 1400); location.href = 'mailto:' + EMAIL; } });
    if (window.KRecruiter) add(AR ? 'عرض سريع للمُوظِّفين' : 'Recruiter view', W.sec, ['recruiter', 'recruiters', 'hiring', 'hire', 'quick', 'quick read', 'summary', 'one page', 'overview', 'عرض سريع', 'موظف', 'توظيف', 'ملخص'], () => { if (window.KRecruiter) KRecruiter.open(); });
    add('LinkedIn', W.sec, ['linkedin', 'linked in', 'social', 'لينكدان', 'لينكد ان'], () => { say(W.liIt, 1400); window.open('https://linkedin.com/in/eslamshamy', '_blank', 'noopener'); });
    if (HOME) add(AR ? 'لمحات' : 'Highlights', W.sec, ['highlights', 'reel', 'showreel', 'لمحات'], sendTo('#reel', null, 'shelf'));
    if (HOME) add(AR ? 'العب بالموقع' : 'Play with the site', W.sec, ['play', 'game', 'fun', 'breakout', 'العب', 'لعبه'], sendTo('#play', null, 'top'));
    add(AR ? 'كيف تعمل ألعاب الموقع' : 'How the games work', W.sec, ['how', 'games', 'game', 'play', 'levels', 'lives', 'breakout', 'maze', 'stack', 'article', 'making of', 'العاب', 'لعبه', 'كيف', 'مقال'], HOME ? sendTo('#playHow', null, 'top') : () => runGo({ t: 'case', id: 'play-with-the-site' }));
    add(AR ? 'القبو: الملعب والاستوديو' : 'The basement: rooms, toys and arcade', W.sec, ['basement', 'playground', 'studio', 'toys', 'games', '3310', 'flat', 'pocket', 'arcade', 'crit night', 'downstairs', 'hatch', 'trapdoor', 'قبو', 'القبو', 'ملعب', 'استوديو', 'العاب', 'تحت'], () => { const h = q$('#hatch'); if (h && onScreen(h)) seek(h, W.go); else { say(W.go, 900); setTimeout(() => { location.href = 'basement/' + (AR ? '?l=ar' : ''); }, REDUCE ? 0 : 500); } });
    add(AR ? 'الإعدادات' : 'Settings', W.sec, ['settings', 'preferences', 'theme', 'dark', 'light', 'dark mode', 'light mode', 'night', 'mode', 'style', 'glass', 'square', 'rounded', 'tint', 'colour', 'color', 'sound', 'language', 'arabic', 'english', 'الاعدادات', 'التفضيلات', 'المظهر', 'فاتح', 'داكن', 'اللغه', 'الصوت', 'اللون'], sendTo('#prefBtn'));
    if (typeof CATS !== 'undefined') Object.keys(CATS).forEach((k) => { const keys = [k, CATS[k].en, CATS[k].ar, ...(CATS[k].find || [])];
      /* the four fields of the home page filter it; the others open the archive on that field */
      add(CATS[k][L], W.cat, keys, q$(`#cats button[data-k="${k}"]`) ? sendTo(`#cats button[data-k="${k}"]`, null, 'shelf') : () => { say(W.go, 900); setTimeout(() => { location.href = (AR ? 'ar/' : '') + 'work.html?k=' + k; }, REDUCE ? 0 : 500); }); });
    if (typeof ALL_PROJECTS !== 'undefined') ALL_PROJECTS.forEach((pj) => { if (!pj.caseId) return; const x = pj[L] || pj.en || {}, en = pj.en || {}, ar = pj.ar || {}, url = (AR ? 'ar/' : '') + 'work/' + pj.caseId + '/';
      const keys = [x.title, en.title, ar.title, pj.slug, pj.caseId.replace(/-/g, ' '), en.kind, ar.kind, ...(pj.country || []), ...(pj.cats || []).flatMap((c) => typeof CATS !== 'undefined' && CATS[c] ? [CATS[c].en, CATS[c].ar, ...(CATS[c].find || [])] : [])];
      add(x.title || pj.caseId, (x.kind || W.proj).split('·')[0].trim(), keys, async () => { if (!q$(`#track a[href="${url}"]`)) { say(W.go, 900); setTimeout(() => { location.href = url; }, REDUCE ? 0 : 500); return; }   /* only in the archive: straight to its page */
        say(W.onIt, 900); await prep('shelf');
        const card = [...D.querySelectorAll(`#track a[href="${url}"], #ringCam a[href="${url}"], #wlist a[href="${url}"]`)].find(onScreen);
        if (card) seek(card, W.go); else { say(W.go, 900); setTimeout(() => { location.href = url; }, REDUCE ? 0 : 500); } }); });
    if (canSmash()) { add(W.smash, W.smashSub, ['destroy', 'destroy the screen', 'smash', 'break', 'wreck', 'crush', 'rage', 'destruction', 'game', 'games', 'play', 'دمر', 'دمر الشاشه', 'تدمير', 'كسر', 'حطم', 'لعبه', 'العاب'], smash); out[out.length - 1].only = true; }   /* only: the header's search does not offer it */
    if (window.KGuideQA) KGuideQA.forEach((qa) => out.push({ label: qa.q[AR ? 1 : 0], sub: QW.ans, keys: qa.keys.concat(qa.q).map(norm).filter(Boolean), qa, act: () => showAnswer(qa) }));
    return (INDEX = out);
  }
  /* every word typed has to hit the entry; whole words and starts of words count most, sections win ties */
  function find(raw, strict = true) {
    const words = norm(raw).split(' ').filter(Boolean); if (!words.length) return [];
    const scored = index().map((e, i) => { let sc = 0;
      for (const w of words) { let best = 0;
        for (const k of e.keys) { if (k === w) best = Math.max(best, 100); else if (k.startsWith(w)) best = Math.max(best, 80);
          else if (k.split(' ').some((t) => t.startsWith(w))) best = Math.max(best, 70); else if (w.length > 2 && k.includes(w)) best = Math.max(best, 45); }
        if (!best && strict) return null; sc += best; }
      return sc ? { e, sc: sc / words.length + (e.sub === W.sec || e.qa ? 3 : 0) - i * .001 } : null; }).filter(Boolean);
    if (!scored.length && strict && words.length > 1) return find(raw, false);   /* nothing has every word: take what has some */
    return scored.sort((a, b) => b.sc - a.sc).slice(0, 5).map((x) => x.e);
  }

  /* ---------- panel and launcher ---------- */
  let panelOpen = false, panelHover = false;
  function setPanel(o) { if (!panel) return; panelOpen = o; panel.classList.toggle('on', o); hitBody.setAttribute('aria-expanded', String(o));
    if (o) { panel.removeAttribute('inert'); placePanel(true); } else panel.setAttribute('inert', ''); }
  function setLauncher(o) { launcher.classList.toggle('on', o); launcher.tabIndex = o ? 0 : -1; }

  /* ---------- the character ---------- */
  let THREE, renderer, scene, camera, rig = null, ready = false, failed = false, loading = null;
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (loading) return loading;
    loading = new Promise((res, rej) => { const s = D.createElement('script'); s.src = THREE_SRC; s.async = true; s.onload = () => (window.THREE ? res(window.THREE) : rej()); s.onerror = rej; D.head.appendChild(s); });
    return loading;
  }
  function toon(color, extra) {
    const g = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
    g.minFilter = g.magFilter = THREE.NearestFilter; g.needsUpdate = true;
    return new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: g }, extra || {}));
  }
  function makeRig() {
    const acc = (getComputedStyle(root).getPropertyValue('--acc') || '#6a6a6e').trim() || '#6a6a6e';
    const M = { skin: toon(0xc8946f), hair: toon(0x1b1512), coat: toon(0x22252c), knit: toon(0x9c9c98), pants: toon(0x2b2e36), shoe: toon(0x121214),
      scarf: toon(new THREE.Color(acc)), eye: new THREE.MeshBasicMaterial({ color: 0x101012 }), shine: new THREE.MeshBasicMaterial({ color: 0xffffff }),
      blush: new THREE.MeshBasicMaterial({ color: 0xff7d7d, transparent: true, opacity: 0, depthWrite: false }), mouth: new THREE.MeshBasicMaterial({ color: 0x4a1f1a }) };
    const mesh = (g, m, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); if (sx) o.scale.set(sx, sy || sx, sz || sx); return o; };
    const sph = (r, ws, hs, ps, pl, ts, tl) => new THREE.SphereGeometry(r, ws || 24, hs || 18, ps, pl, ts, tl);
    const cyl = (rt, rb, h, s) => new THREE.CylinderGeometry(rt, rb, h, s || 20);
    const R = new THREE.Group(), hips = new THREE.Group(); hips.position.y = .72; R.add(hips);
    // legs
    const leg = (s) => { const g = new THREE.Group(); g.position.set(.15 * s, 0, 0); g.add(mesh(cyl(.105, .095, .6), M.pants, 0, -.3, 0)); g.add(mesh(sph(.13), M.shoe, 0, -.64, .05, 1, .62, 1.35)); hips.add(g); return g; };
    const legL = leg(-1), legR = leg(1);
    // torso: coat over a grey knit, an Egyptian-blue scarf
    const torso = new THREE.Group(); hips.add(torso);
    torso.add(mesh(cyl(.3, .37, .74), M.coat, 0, .36, 0));
    torso.add(mesh(sph(.37, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.coat, 0, -.01, 0, 1, .3, 1));
    torso.add(mesh(new THREE.BoxGeometry(.2, .6, .05), M.knit, 0, .4, .305));
    const scarf = mesh(new THREE.TorusGeometry(.2, .075, 10, 24), M.scarf, 0, .74, 0); scarf.rotation.x = Math.PI / 2; torso.add(scarf);
    const tail = mesh(new THREE.BoxGeometry(.1, .3, .05), M.scarf, .09, .5, .3); tail.rotation.z = .12; torso.add(tail);
    // arms: pivot at the shoulder, hanging down
    const arm = (s) => { const g = new THREE.Group(); g.position.set(.37 * s, .64, 0); g.add(mesh(cyl(.085, .075, .5), M.coat, 0, -.25, 0)); g.add(mesh(sph(.085), M.skin, 0, -.53, 0)); torso.add(g); return g; };
    const armL = arm(-1), armR = arm(1);
    // head: big and round, short dark hair, a short beard
    const head = new THREE.Group(); head.position.y = .9; torso.add(head);
    head.add(mesh(sph(.42, 32, 24), M.skin, 0, .3, 0));
    head.add(mesh(sph(.445, 32, 16, 0, Math.PI * 2, 0, Math.PI * .42), M.hair, 0, .32, -.02, 1, .98, 1.02));
    head.add(mesh(sph(.2, 16, 10), M.hair, -.12, .62, .26, 1.3, .55, .8));
    head.add(mesh(sph(.18, 16, 10), M.hair, .14, .63, .24, 1.2, .5, .8));
    const beard = mesh(sph(.428, 32, 12, Math.PI * .16, Math.PI * .68, Math.PI * .71, Math.PI * .29), M.hair, 0, .3, .005, 1, 1, 1.02); head.add(beard);   /* the lower front of the head */
    head.add(mesh(sph(.075), M.skin, -.41, .28, 0, .6, 1, .8)); head.add(mesh(sph(.075), M.skin, .41, .28, 0, .6, 1, .8));
    const face = new THREE.Group(); face.position.set(0, .3, 0); head.add(face);
    const eye = (s) => { const g = new THREE.Group(); g.position.set(.14 * s, .04, .385); g.add(mesh(sph(.052), M.eye, 0, 0, 0, 1, 1.15, .5)); g.add(mesh(sph(.016), M.shine, .015, .02, .025)); face.add(g); return g; };
    const eyeL = eye(-1), eyeR = eye(1);
    const brow = (s) => { const b = mesh(new THREE.BoxGeometry(.13, .03, .03), M.hair, .14 * s, .15, .39); b.rotation.z = -.08 * s; face.add(b); return b; };
    const browL = brow(-1), browR = brow(1);
    face.add(mesh(sph(.04), M.skin, 0, -.03, .42, 1, .9, .9));
    const mouth = mesh(new THREE.TorusGeometry(.055, .014, 6, 16, Math.PI), M.mouth, 0, -.1, .405); mouth.rotation.z = Math.PI; face.add(mouth);
    const blL = mesh(new THREE.CircleGeometry(.055, 16), M.blush, -.24, -.06, .37), blR = mesh(new THREE.CircleGeometry(.055, 16), M.blush, .24, -.06, .37);
    blL.rotation.y = -.5; blR.rotation.y = .5; face.add(blL, blR);
    return { R, hips, torso, head, armL, armR, legL, legR, eyeL, eyeR, browL, browR, mouth, M };
  }


  /* ---------- the character: Eslam's own 3D model (assets/guide/eslam.glb, one textured mesh standing with its arms out,
     no skeleton; packed by tools/pack_guide.py). A tiny glb reader (the site's three.js has no glTF loader), then a small
     skeleton made in code: the head, each leg and each arm (shoulder and elbow) get a bone, blended softly at the joints.
     The painted texture already carries its own light and shade, so it is drawn unlit. ---------- */
  const MODEL_SRC = 'assets/guide/eslam.glb';
  function readGlb(buf) {
    const dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not glb');
    const jl = dv.getUint32(12, true), js = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), b0 = 20 + jl + 8;
    const view = (i) => { const v = js.bufferViews[i]; return { o: b0 + (v.byteOffset || 0), n: v.byteLength }; };
    const acc = (i) => { const a = js.accessors[i], v = view(a.bufferView), o = v.o + (a.byteOffset || 0), n = a.count * ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 })[a.type];
      const T = ({ 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array })[a.componentType], d = new T(buf.slice(o, o + n * T.BYTES_PER_ELEMENT));
      if (!a.normalized) return d;   /* 16-bit packed: back to floats, positions into their stored box */
      const f = new Float32Array(n), c = n / a.count, mx = T === Uint16Array ? 65535 : 255, r = a.extras && a.extras.range;
      for (let k = 0; k < n; k++) { const t = d[k] / mx, q = k % c; f[k] = r ? r[0][q] + t * (r[1][q] - r[0][q]) : t; } return f; };
    const pr = js.meshes[0].primitives[0], im = js.images[js.textures[js.materials[pr.material].pbrMetallicRoughness.baseColorTexture.index].source], iv = view(im.bufferView);
    return { pos: acc(pr.attributes.POSITION), uv: acc(pr.attributes.TEXCOORD_0), idx: acc(pr.indices), img: new Blob([buf.slice(iv.o, iv.o + iv.n)], { type: im.mimeType }) };
  }
  /* the face layer: a copy of the skin around his eyes, mouth and cheeks, bound to the same skeleton and drawn just over
     it, unlit like the model. It is clear except where it paints the eyelids (upper and lower, with a lash line), the
     inside of an open mouth, and the blush. Shapes are worked out per pixel from each point's rest position. */
  function faceLayer(g, idx, F, base) {
    const P = g.attributes.position.array, SI = g.attributes.skinIndex.array, SW = g.attributes.skinWeight.array;
    const near = (x, y, z) => z > .05 && (F.eye.some(([ex, ey, , rx, ry]) => Math.hypot((x - ex) / rx, (y - ey) / ry) < 1.6)
      || (Math.abs(x - F.mouth[0]) < .036 && Math.abs(y - F.mouth[1]) < .013) || F.cheek.some(([cx, cy]) => Math.hypot(x - cx, y - cy) < .017));
    const pos = [], rp = [], si = [], sw = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let t = 0; t < idx.length; t += 3) {
      const v = [idx[t], idx[t + 1], idx[t + 2]]; a.fromArray(P, v[0] * 3); b.fromArray(P, v[1] * 3); c.fromArray(P, v[2] * 3);
      const mx = (a.x + b.x + c.x) / 3, my = (a.y + b.y + c.y) / 3, mz = (a.z + b.z + c.z) / 3; if (!near(mx, my, mz)) continue;
      for (const i of v) { const q = new THREE.Vector3().fromArray(P, i * 3); rp.push(q.x, q.y, q.z); pos.push(q.x, q.y, q.z + .0003);
        for (let k = 0; k < 4; k++) { si.push(SI[i * 4 + k]); sw.push(SW[i * 4 + k]); } } }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('rp', new THREE.Float32BufferAttribute(rp, 3));
    fg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); fg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    const u = { uLid: { value: new THREE.Vector4() }, uMo: { value: new THREE.Vector4() } };
    const mat = new THREE.MeshBasicMaterial({ skinning: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.DoubleSide });
    const v2 = (a) => `vec2(${a[0]}, ${a[1]})`, E = F.eye;
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'attribute vec3 rp;\nvarying vec3 vRp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vRp = rp;');
      sh.fragmentShader = `varying vec3 vRp;
uniform vec4 uLid; uniform vec4 uMo;
/* one eye: up 0 open .. 1 shut, lo 0 .. 1 the lower lid pushed up (a happy squint) */
vec4 lid(vec2 p, vec2 c, vec2 r, float up, float lo) {
  vec2 e = (p - c) / r; float ex = clamp(e.x, -1., 1.);
  float inside = 1. - smoothstep(1.04, 1.32, length(e * vec2(.9, 1.)));
  float edge = mix(1.25, -.22, up) - .26 * up * (1. - lo) * (1. - ex * ex);   /* a shut lid sags into a soft curve */
  float top = smoothstep(edge - .07, edge + .07, e.y);
  float l2 = max(lo, smoothstep(.55, 1., up) * .62);                          /* the lower lid rises to meet a closing one */
  float ledge = mix(-1.25, .05, l2) + .62 * lo * (1. - ex * ex);              /* and arches up in a happy squint */
  float bot = 1. - smoothstep(ledge - .07, ledge + .07, e.y);
  float al = max(top, bot) * inside;
  vec3 col = mix(vec3(.62, .40, .30), vec3(.36, .2, .14), smoothstep(-.5, 1.3, e.y));
  col *= .86 + .2 * (1. - smoothstep(.2, 1.1, length(e)));                  /* the lid is round: lighter where it bulges */
  float d = e.y - edge, lash = smoothstep(-.1, 0., d) * (1. - smoothstep(.08, .22, d)) * smoothstep(.0, .1, up) * (1. - lo);
  float d2 = ledge - e.y, lash2 = smoothstep(-.1, 0., d2) * (1. - smoothstep(.07, .2, d2)) * smoothstep(.0, .2, lo) * (.45 + .5 * lo);
  col = mix(col, vec3(.13, .07, .055), max(lash, lash2));
  return vec4(col, al);
}
` + sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', `
  vec2 p = vRp.xy; vec4 L = lid(p, ${v2(E[0])}, vec2(${E[0][3]}, ${E[0][4]}), uLid.x, uLid.y), R = lid(p, ${v2(E[1])}, vec2(${E[1][3]}, ${E[1][4]}), uLid.z, uLid.w);
  vec4 o = L.a > R.a ? L : R;
  /* the mouth: open uMo.x, smile uMo.y (-1 .. 1); the top edge stays near the lip line, the bottom drops with the jaw */
  float op = uMo.x, smi = uMo.y, w = .0175 + .004 * max(smi, 0.) - .005 * op * (1. - max(smi, 0.));
  vec2 q = p - ${v2(F.mouth)}; float qx = clamp(q.x / w, -1., 1.), qq = qx * qx;
  float yT = .0012 + smi * .0035 * qq, yB = yT - .0105 * op * sqrt(max(0., 1. - qq)) - .0006;
  float mIn = (1. - smoothstep(.93, 1.0, abs(q.x) / w)) * smoothstep(yB - .0006, yB + .0004, q.y) * (1. - smoothstep(yT - .0004, yT + .0006, q.y)) * smoothstep(.02, .08, op);
  vec3 mc = mix(vec3(.24, .07, .07), vec3(.66, .29, .28), 1. - smoothstep(yB, yB + .45 * (yT - yB), q.y));
  mc = mix(mc, vec3(.9, .87, .83), smoothstep(.35, .6, op) * smoothstep(yT - .16 * (yT - yB), yT - .09 * (yT - yB), q.y));
  if (mIn > o.a) o = vec4(mc, mIn);
  /* blush */
  float bl = uMo.z * .5 * max(1. - smoothstep(.004, .013, distance(p, ${v2(F.cheek[0])})), 1. - smoothstep(.004, .013, distance(p, ${v2(F.cheek[1])})));
  if (bl > o.a) o = vec4(.93, .43, .39, bl);
  if (o.a < .004) discard;
  vec4 diffuseColor = o;`);
    };
    const mesh = new THREE.SkinnedMesh(fg, mat); mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.bind(base.skeleton, base.bindMatrix);
    return { mesh, u };
  }
  function loadModel() {
    return fetch(MODEL_SRC).then((r) => { if (!r.ok) throw new Error('model'); return r.arrayBuffer(); }).then((buf) => {
      const m = readGlb(buf);
      return createImageBitmap(m.img).then((bmp) => {
        const tex = new THREE.Texture(bmp); tex.flipY = false; tex.needsUpdate = true; tex.anisotropy = 4;
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(m.uv, 2)); g.setIndex(new THREE.BufferAttribute(m.idx, 1));
        g.computeBoundingBox(); const bb = g.boundingBox, H = bb.max.y - bb.min.y, y0 = bb.min.y, P = m.pos, n = P.length / 3;
        const ny = (y) => (y - y0) / H;   /* 0 at the soles, 1 at the top of the hair */
        // the head's axis: the middle of everything clearly above the shoulders
        let hx = 0, hz = 0, hc = 0, hr = 0; for (let i = 0; i < n; i++) if (ny(P[i * 3 + 1]) > .86) { hx += P[i * 3]; hz += P[i * 3 + 2]; hc++; }
        hx /= hc || 1; hz /= hc || 1; for (let i = 0; i < n; i++) if (ny(P[i * 3 + 1]) > .86) hr = Math.max(hr, Math.hypot(P[i * 3] - hx, P[i * 3 + 2] - hz));
        let cx = 0; for (let i = 0; i < n; i++) cx += P[i * 3]; cx /= n;
        const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
        const NECK = .80, HIP = .40, KNEE_TOP = .31;
        /* the face, measured on eslam.glb in its own units (re-measure if the model changes): each eye's centre and half
           size, each brow, the mouth and its corners. Small face bones move his painted brows and mouth corners and
           drop his jaw; the eyelids, the open mouth and the blush are drawn by a thin layer on top (faceLayer). */
        const FACE = { eye: [[-.0291, .3908, .0669, .0120, .0102], [.0280, .3903, .0679, .0118, .0106]], brow: [[-.0298, .4130, .0791], [.0298, .4133, .0790]],
          mouth: [0, .3347, .0849], corner: [[-.0270, .3350, .0742], [.0270, .3350, .0736]], cheek: [[-.0315, .3655, .0760], [.0315, .3655, .0770]] };
        const faceW = (x, y, z) => {   /* [bone, weight] pairs for a point on the face: bones 10 11 the brows, 12 13 the mouth corners, 14 the jaw */
          if (z < .045) return [];
          const out = [];
          FACE.brow.forEach(([bx, by], s) => { const d = Math.hypot((x - bx) / .023, (y - by) / (y > by ? .017 : .0098)); if (d < 1) out.push([10 + s, 1 - sm(.3, 1, d)]); });
          FACE.corner.forEach(([cx2, cy2], s) => { const d = Math.hypot((x - cx2) / .013, (y - cy2) / .012); if (d < 1) out.push([12 + s, 1 - sm(.25, 1, d)]); });
          const j = sm(.3345, .3300, y) * (1 - sm(.026, .042, Math.abs(x))) * sm(.289, .299, y); if (j > 0) out.push([14, j]);
          return out.sort((a, b) => b[1] - a[1]).slice(0, 2); };
        /* the arms: the model stands with its arms straight out to the sides, so each arm is simply everything past the
           side of the coat at shoulder height. A shoulder bone lowers it to his side in code, an elbow bone bends it. */
        let ay = 0, az = 0, ac = 0; for (let i = 0; i < n; i++) { const x = Math.abs(P[i * 3] - cx), y = ny(P[i * 3 + 1]); if (x > .2 * H && x < .34 * H && y > .6) { ay += P[i * 3 + 1]; az += P[i * 3 + 2]; ac++; } }
        ay /= ac || 1; az /= ac || 1; const ARM_Y = ny(ay);
        const ARM = [0, 1].map((s) => { const o = s ? 1 : -1; return { sh: new THREE.Vector3(cx + o * .12 * H, ay, az), el: new THREE.Vector3(cx + o * .27 * H, ay, az), wr: new THREE.Vector3(cx + o * .395 * H, ay, az) }; });
        /* the hand, measured on eslam.glb like the face: where the fingers leave the palm and where they bend, along the arm */
        const HAND = (s) => ({ k1: (s ? .431 : .438) * H, k2: (s ? .459 : .467) * H, th: (s ? .404 : .410) * H });
        const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
        for (let i = 0; i < n; i++) { const x = P[i * 3], y = ny(P[i * 3 + 1]), z = P[i * 3 + 2], o = i * 4, dx = Math.abs(x - cx);
          const near = 1 - sm(hr * .95, hr * 1.45, Math.hypot(x - hx, z - hz));    /* the hood and shoulders stay with the body */
          const wa = sm(.10 * H, .165 * H, dx) * sm(ARM_Y - .075, ARM_Y - .04, y) * (1 - sm(ARM_Y + .055, ARM_Y + .09, y));
          if (wa > 0) { const f = sm(.24 * H, .30 * H, dx), s = x < cx ? 4 : 6;    /* upper arm and forearm, blended round the elbow */
            const hw = sm(.37 * H, .405 * H, dx), hb = x < cx ? 8 : 9;    /* the hand turns on its own at the wrist */
            const jt = HAND(x < cx ? 0 : 1), th = sm(.040, .053, z) * sm(.402 * H, .418 * H, dx), f1 = (1 - th) * sm(jt.k1 - .012, jt.k1 + .006, dx), f2 = sm(jt.k2 - .008, jt.k2 + .008, dx);   /* past the knuckles: the fingers in two parts, and the thumb */
            if (th > 0 || f1 > 0) { const b0 = x < cx ? 15 : 18; si[o] = hb; si[o + 1] = b0; si[o + 2] = b0 + 1; si[o + 3] = b0 + 2; sw[o] = Math.max(0, 1 - th - f1); sw[o + 1] = f1 * (1 - f2); sw[o + 2] = f1 * f2; sw[o + 3] = th; continue; }
            si[o] = 0; si[o + 1] = s; si[o + 2] = s + 1; si[o + 3] = hb; sw[o] = 1 - wa; sw[o + 1] = wa * (1 - f); sw[o + 2] = wa * f * (1 - hw); sw[o + 3] = wa * f * hw; continue; }
          const wh = sm(NECK - .02, NECK + .045, y) * near, wl = 1 - sm(KNEE_TOP - .07, KNEE_TOP + .02, y);
          const leg = x < cx ? 2 : 3, wb = Math.max(0, 1 - wh - wl);
          si[o] = 0; si[o + 1] = 1; si[o + 2] = leg; sw[o] = wb; sw[o + 1] = wh; sw[o + 2] = wl;
          const fw = wh > .5 && wl === 0 ? faceW(x, P[i * 3 + 1], z) : [];
          if (fw.length) { const t = fw.reduce((a, f) => a + f[1], 0), k = t > 1 ? 1 / t : 1;
            sw[o + 1] = wh * (1 - t * k); fw.forEach(([b, w], q) => { si[o + 2 + q] = b; sw[o + 2 + q] = wh * w * k; }); } }
        g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
        const body = new THREE.Bone(), head = new THREE.Bone(), legA = new THREE.Bone(), legB = new THREE.Bone();
        const pv = new THREE.Vector3(cx, y0 + H * HIP, 0); body.position.copy(pv);
        head.position.set(hx - cx, H * (NECK - HIP), hz); legA.position.set(-.045 * H, 0, 0); legB.position.set(.045 * H, 0, 0);
        body.add(head, legA, legB);
        const arm = (s) => { const { sh, el, wr } = ARM[s], up = new THREE.Bone(), fo = new THREE.Bone(), ha = new THREE.Bone();
          up.position.copy(sh).sub(pv); fo.position.copy(el).sub(sh); ha.position.copy(wr).sub(el); fo.add(ha); up.add(fo); body.add(up);
          const o = s ? 1 : -1, j = HAND(s), f1 = new THREE.Bone(), f2 = new THREE.Bone(), th = new THREE.Bone(); f1.position.set(cx + o * j.k1, .224, .003).sub(wr); f2.position.set(o * (j.k2 - j.k1), -.001, 0); th.position.set(cx + o * j.th, .220, .043).sub(wr); f1.add(f2); ha.add(f1, th);
          return [up, fo, ha, { f1, f2, th, grip: new THREE.Vector3(cx + o * (j.k1 + .001), .2, .006).sub(wr) }]; };   /* grip: the middle of what a closed hand holds */
        const [upL, foL, haL, fiL] = arm(0), [upR, foR, haR, fiR] = arm(1);
        const ho = new THREE.Vector3(hx, y0 + H * NECK, hz), fb = (q) => { const b = new THREE.Bone(); b.position.set(q[0] - ho.x, q[1] - ho.y, q[2] - ho.z); b.userData.p = b.position.clone(); head.add(b); return b; };
        const brL = fb(FACE.brow[0]), brR = fb(FACE.brow[1]), coL = fb(FACE.corner[0]), coR = fb(FACE.corner[1]), jaw = fb([0, .325, .08]);
        const mat = new THREE.MeshBasicMaterial({ map: tex, skinning: true, side: THREE.DoubleSide });
        const mesh = new THREE.SkinnedMesh(g, mat); mesh.add(body); mesh.bind(new THREE.Skeleton([body, head, legA, legB, upL, foL, upR, foR, haL, haR, brL, brR, coL, coR, jaw, fiL.f1, fiL.f2, fiL.th, fiR.f1, fiR.f2, fiR.th])); mesh.frustumCulled = false;
        const fl = faceLayer(g, m.idx, FACE, mesh);
        // stand him on the floor at the old character's height (the camera frames feet at y 0 and 3.4 units of height)
        const S = 2.78 / H, R = new THREE.Group(), holder = new THREE.Group(); holder.scale.setScalar(S); holder.position.set(-cx * S, -y0 * S, 0); holder.add(mesh, fl.mesh); R.add(holder);
        const dummy = () => new THREE.Object3D();
        return { R, hips: R, torso: R, body, head, legL: legA, legR: legB, armL: dummy(), armR: dummy(), upL, foL, upR, foR, haL, haR, fi: [fiL, fiR], unit: S, eyeL: dummy(), eyeR: dummy(), browL: dummy(), browR: dummy(), mouth: dummy(),
          M: { blush: { opacity: 0 } }, model: true, hand: .035 * H, face: { brL, brR, coL, coR, jaw, u: fl.u } };
      });
    });
  }

  /* ---------- state ---------- */
  const S = { scale: 1, sTarget: 1 };
  let charPx = 146, CW = 160, CH = 200;
  const pos = { x: 0, y: 0, tx: 0, ty: 0 }, home = { x: 0, y: 0 };
  let atHome = true, away = true, travel = null, dragging = false, hovering = false, sleeping = false, action = null, clickIdx = 0, clickTimes = [];
  let talkUntil = 0, time = 0, lastT = 0, lastActive = 0, nextIdle = 9, lastSay = -9, sayTimer = 0, blinkAt = 2, blinkT = -1, facing = 0, faceT = 0, svx = 0, svy = 0;
  let ptr = null, flips = [], lastSign = 0, dizzyPending = false, dizzyUntil = 0, hoverStart = 0, hoverSaid = false, showBtnsUntil = 0, focusInside = false;
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 }, dart = { t: 0, on: false, x: 0, y: 0 };
  const P = { y: 0, ry: 0, rz: 0, sq: 1, aLx: 0, aLz: .12, aRx: 0, aRz: -.12, lL: 0, lR: 0, hx: 0, hy: 0, hz: 0, tY: 0, tX: 0, aLt: 0, aRt: 0, eye: 0, mouth: 0, blush: 0, brow: 0, spin: 0, smile: 0, tilt: 0, squint: 0, wink: 0, cock: 0 };
  const C = Object.assign({}, P), V = {};

  function sizeFor() { const h = innerHeight; charPx = (h < 640 ? 118 : h < 900 ? 146 : 170) * S.scale; CW = Math.round(charPx * 1.6);   /* wide enough for a raised arm */ CH = Math.round(charPx * 1.45); }
  function computeHome() { const m = Math.min(38, Math.max(22, innerWidth * .026)); home.x = AR ? m + 23 : innerWidth - m - 23; home.y = innerHeight - 70; }   /* on the round button's spot */
  function bounds() { return { x0: charPx * .33, x1: innerWidth - charPx * .33, y0: CH * .8, y1: innerHeight - 4 }; }
  let pop = null;   /* springing out of the circle (dir 1) or hopping back in (dir -1) */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function layout() {
    sizeFor(); frameView();
    el.style.width = CW + 'px'; el.style.height = CH + 'px';
    // hit areas: the head is the upper ~40%, the body the rest (as drawn)
    // the camera shows world y -0.25 (bottom) to 3.15 (top), so a world height y sits (3.15 - y) units from the canvas top
    const u = CH / 3.4;
    const mo = rig && rig.model;   /* the 3D model is taller with a smaller head than the shape character */
    hitHead.style.cssText = mo ? `left:${CW / 2 - .34 * u}px;top:${.34 * u}px;width:${.68 * u}px;height:${.72 * u}px` : `left:${CW / 2 - .47 * u}px;top:${.72 * u}px;width:${.94 * u}px;height:${.95 * u}px`;
    hitBody.style.cssText = mo ? `left:${CW / 2 - .5 * u}px;top:${1.06 * u}px;width:${u}px;height:${2.1 * u}px` : `left:${CW / 2 - .42 * u}px;top:${1.67 * u}px;width:${.84 * u}px;height:${1.5 * u}px`;
    computeHome(); if (atHome && !travel && !away) { pos.x = pos.tx = home.x; pos.y = pos.ty = home.y; }
    const b = bounds(); pos.tx = clamp(pos.tx, b.x0, b.x1); pos.ty = clamp(pos.ty, b.y0, b.y1);
  }
  function headScreen() { return { x: pos.x, y: pos.y - (rig && rig.model ? 2.45 : 1.92) * CH / 3.4 }; }   /* the head's centre sits 1.92 units above his feet */

  /* ---------- speech, effects ---------- */
  function say(t, ms) { if (!t) return; lastSay = time; talkUntil = time + Math.min((ms || 1700) / 1000, .3 + t.length * .055); sayEl.textContent = t; sayEl.classList.add('on'); srEl.textContent = t; clearTimeout(sayTimer); sayTimer = setTimeout(() => sayEl.classList.remove('on'), ms || 1700); }
  function hush() { talkUntil = 0; clearTimeout(sayTimer); sayEl.classList.remove('on'); }
  function ripple(x, y) { const r = D.createElement('i'); r.className = 'kg-rip'; r.style.left = x + 'px'; r.style.top = y + 'px'; D.body.appendChild(r); setTimeout(() => r.remove(), 700); }
  function burst(big) { if (REDUCE) return; const h = headScreen(), n = big ? 22 : 9, cols = [root.dataset.tint !== undefined ? getComputedStyle(root).getPropertyValue('--acc').trim() : '#6a6a6e', '#e9b949', '#2fb9a8', '#ef6b6b', '#f5f5f4'];
    for (let i = 0; i < n; i++) { const b = D.createElement('i'); b.className = 'kg-bit'; b.style.background = cols[i % cols.length]; b.style.left = h.x + 'px'; b.style.top = h.y + 'px'; D.body.appendChild(b);
      const a = Math.random() * Math.PI * 2, d = (big ? 70 : 40) + Math.random() * 40;
      b.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d - 20}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => b.remove(); } }
  function zee() { const h = headScreen(), z = D.createElement('i'); z.className = 'kg-z'; z.textContent = 'z'; z.style.left = (h.x + 14) + 'px'; z.style.top = (h.y - 10) + 'px'; D.body.appendChild(z); setTimeout(() => z.remove(), 2500); }
  function stars() { if (REDUCE) return; const h = headScreen();
    for (let i = 0; i < 3; i++) { const s = D.createElement('i'); s.className = 'kg-star'; s.textContent = '✦'; D.body.appendChild(s); const off = i * 2.1;
      s.animate(Array.from({ length: 9 }, (_, k) => { const a = off + k * .8; return { transform: `translate(${h.x + Math.cos(a) * 26 - 6}px, ${h.y - 28 + Math.sin(a) * 8}px)`, opacity: k > 6 ? 0 : 1 }; }), { duration: 2100, easing: 'linear' }).onfinish = () => s.remove(); } }

  /* ---------- actions: short procedural clips over the base pose ---------- */
  const sm = (k) => k * k * (3 - 2 * k), bell = (k) => Math.sin(Math.PI * clamp(k, 0, 1));
  const ACT = {
    wave: { d: 1.6, f: (k, p) => { const u = bell(k); p.aRz = -.12 - 2.5 * sm(clamp(k * 4, 0, 1)) * (k > .85 ? (1 - k) / .15 : 1); p.aRx = Math.sin(k * 18) * .35 * u; p.hz = .12 * u; p.mouth = .5 * u; p.brow = .5 * u; p.smile = .9 * u; p.squint = .2 * u; p.wink = bell((k - .4) / .3); } },
    jump: { d: .9, f: (k, p) => { if (k < .2) p.sq = 1 - .18 * bell(k / .2); else if (k < .85) { p.y = .55 * bell((k - .2) / .65); p.aLz = .9 * bell((k - .2) / .65); p.aRz = -.9 * bell((k - .2) / .65); p.lL = .3 * bell((k - .2) / .65); p.lR = -.3 * bell((k - .2) / .65); } else p.sq = 1 - .14 * bell((k - .85) / .15); p.mouth = .6 * bell(k); p.smile = .8 * bell(k); p.brow = .6 * bell(k); } },
    spin: { d: 1.05, f: (k, p) => { p.spin = Math.PI * 2 * sm(k); p.y = .25 * bell(k); p.aLz = 1.1 * bell(k); p.aRz = -1.1 * bell(k); p.mouth = .5 * bell(k); p.smile = .7 * bell(k); p.squint = .3 * bell(k); } },
    celebrate: { d: 1.7, f: (k, p) => { const u = bell(k); p.aLz = 2.6 * sm(clamp(k * 5, 0, 1)) * (k > .85 ? (1 - k) / .15 : 1); p.aRz = -p.aLz; p.y = .35 * Math.abs(Math.sin(k * Math.PI * 3)) * u; p.mouth = 1 * u; p.blush = .7 * u; p.hz = Math.sin(k * 20) * .08 * u; p.smile = 1 * u; p.squint = .9 * u; p.brow = .6 * u; } },
    giggle: { d: 1.3, f: (k, p) => { const u = bell(k); p.hz = Math.sin(k * 26) * .14 * u; p.squint = 1 * u; p.smile = 1 * u; p.blush = 1 * u; p.mouth = .8 * u; p.sq = 1 + Math.sin(k * 30) * .03 * u; p.aLz = .25 * u; p.aRz = -.25 * u; p.aLx = -.5 * u; p.aRx = -.5 * u; } },
    perk: { d: .7, f: (k, p) => { const u = bell(k); p.hx = -.16 * u; p.brow = 1.2 * u; p.y = .08 * u; p.mouth = .55 * u; p.smile = .3 * u; } },
    land: { d: .5, f: (k, p) => { p.sq = 1 - .2 * bell(k); p.aLz = .5 * bell(k); p.aRz = -.5 * bell(k); p.eye = .6 * bell(k); p.mouth = .25 * bell(k); } },
    dizzy: { d: 2.2, f: (k, p) => { const u = bell(k); p.hz = Math.sin(k * 14) * .2 * u; p.hy = Math.cos(k * 14) * .2 * u; p.rz = Math.sin(k * 10) * .07 * u; p.eye = .45 * u; p.mouth = .3 * u; p.smile = -.5 * u; p.tilt = .8 * u; p.cock = Math.sin(k * 12) * .6 * u; } },
    wake: { d: 1.3, f: (k, p) => { const u = bell(k); p.aLz = 2.4 * u; p.aRz = -2.4 * u; p.hx = -.2 * u; p.eye = Math.max(1 - k * 2.2, .7 * u); p.mouth = 1.1 * u; p.tilt = .4 * u; p.brow = .3 * u; p.sq = 1 + .05 * u; } },
    stretch: { d: 1.8, f: (k, p) => { const u = bell(k); p.aLz = 2.5 * u; p.aRz = -2.5 * u; p.sq = 1 + .06 * u; p.hx = -.15 * u; p.eye = .85 * u; p.mouth = 1.05 * u; p.tilt = .35 * u; } },
    look: { d: 2.2, f: (k, p) => { p.hy = Math.sin(k * Math.PI * 2) * .6 * bell(k); p.brow = .2 * bell(k); p.cock = .9 * bell(k); p.smile = .15 * bell(k); } },
    groove: { d: 2, f: (k, p) => { const u = bell(k), b = Math.sin(k * Math.PI * 8); p.y = .06 * Math.abs(b) * u; p.rz = .06 * b * u; p.hz = -.1 * b * u; p.aLz = (.6 + .3 * b) * u; p.aRz = -(.6 - .3 * b) * u; p.aLx = -.8 * u; p.aRx = -.8 * u; p.mouth = .5 * u; p.smile = .8 * u; p.squint = .45 * u; } }
  };
  /* watch: he brings his left wrist up, looks down at it, taps it, then looks back at you */
  ACT.watch = { d: 2.4, f: (k, p) => { const up = sm(clamp(k / .2, 0, 1)) * (k > .84 ? 1 - sm((k - .84) / .16) : 1);
    p.aLx = -1.5 * up; p.aLz = .12 - .12 * up; p.aLt = 1.4 * up;                 /* forearm flat across his chest, wrist up */
    const look = sm(clamp((k - .1) / .16, 0, 1)) * (k > .72 ? 1 - sm((k - .72) / .14) : 1);
    p.hx = .62 * look; p.hy = -.18 * look; p.brow = .2 * look; p.tilt = -.5 * look; p.smile = -.3 * look; p.cock = .5 * look;
    if (k > .36 && k < .66) { const t = (k - .36) / .3, tap = bell(t); p.aRx = -1.2 * tap; p.aRt = .9 * tap; p.aRz = -.12 + Math.max(0, Math.sin(t * Math.PI * 4)) * .1 * tap; }   /* two taps on the face */
    p.mouth = k > .74 ? .35 * bell((k - .74) / .26) : 0; } };
  /* hit: a crouch, a jump with one arm thrown up into the button above him (hitArm: 1 his right arm, -1 his left), a landing */
  let hitArm = 1;
  ACT.hit = { d: 1.05, f: (k, p) => {
    if (k < .22) { const u = bell(k / .22); p.sq = 1 - .2 * u; p.aLz = .35 * u; p.aRz = -.35 * u; p.hx = .12 * u; return; }
    if (k < .82) { const u = (k - .22) / .6, up = sm(clamp(u * 2.6, 0, 1)) * (u > .78 ? (1 - u) / .22 : 1);
      p.y = .42 * bell(u); p.hx = -.45 * bell(u); p.mouth = .7 * bell(u); p.brow = .4 * bell(u); p.tilt = -.6 * bell(u); p.squint = .3 * bell(u);
      if (hitArm > 0) { p.aRz = -.12 - 2.85 * up; p.aLz = .4 * bell(u); } else { p.aLz = .12 + 2.85 * up; p.aRz = -.4 * bell(u); }
      p.lL = .25 * bell(u); p.lR = -.15 * bell(u); return; }
    p.sq = 1 - .16 * bell((k - .82) / .18); } };
  function play(n) { if (!ACT[n]) return; action = { n, t0: time, d: REDUCE ? Math.min(ACT[n].d, .4) : ACT[n].d }; }
  function activity() { lastActive = time; nextIdle = Math.max(nextIdle, time + 8); if (sleeping) wake(); }
  function goSleep() { if (sleeping) return; sleeping = true; action = null; say(W.sleep, 2200); }
  function wake() { if (!sleeping) return; sleeping = false; lastActive = time; play('wake'); say(W.wake); }

  /* ---------- input ---------- */
  function onTap(part, x, y) {
    ripple(x, y);
    if (sleeping) { activity(); return; }
    activity();
    clickTimes = clickTimes.filter((t) => time - t < 1.3); clickTimes.push(time);
    if (clickTimes.length >= 4) { clickTimes = []; play('celebrate'); say(W.excited); burst(true); }
    else if (part === 'head') { play('giggle'); say(W.giggle); burst(false); }
    else { const seq = ['wave', 'jump', 'spin', 'celebrate'], n = seq[clickIdx++ % seq.length]; play(n); say(W[n]); burst(n === 'celebrate'); }
    setPanel(!panelOpen); if (panelOpen) store.set(K_TIPS, null);
  }
  function startDrag() { if (seekGo) seekGo(); dragging = true; atHome = false; travel = null; flips = []; lastSign = 0; dizzyPending = false;
    el.classList.add('is-drag'); root.classList.add('kg-grabbing'); action = null; if (Math.random() < .55 && time - lastSay > 2) say(W.grab, 900); }
  function endDrag() { dragging = false; el.classList.remove('is-drag'); root.classList.remove('kg-grabbing');
    const b = bounds(); pos.tx = clamp(pos.tx + svx * .07, b.x0, b.x1); pos.ty = clamp(pos.ty + svy * .07, b.y0, b.y1);
    if (dizzyPending) { play('dizzy'); dizzyUntil = time + 2.2; say(W.dizzy); stars(); } else { play('land'); if (Math.random() < .3 && time - lastSay > 2) say(W.land, 1400); }
    showBtnsUntil = time + 3.5; }
  function reset() { activity(); const far = Math.hypot(pos.x - home.x, pos.y - home.y) > 40; travel = { x: home.x, y: home.y, far }; atHome = false; }
  /* walk up under a button on the page, jump and hit it: it is pressed (a ripple, a dip) and does what it does; then he
     strolls back to his corner. Dragging him away mid-trip still presses it, at once. */
  let seekGo = null, backUntil = 0;
  function seek(target, line, act) {
    const r = target && target.getBoundingClientRect(); const press = () => (act ? act() : target.click()), fire = () => { seekGo = null; press(); };
    if (!r || !r.width || away || REDUCE) { if (target) press(); return; }
    activity(); hush(); action = null; sleeping = false; atHome = false;
    const u = CH / 3.4, cx = r.left + r.width / 2, side = cx > innerWidth / 2 ? 1 : -1;   /* he stands on the far side of it, so the raised hand is under it */
    hitArm = side > 0 ? 1 : -1;   /* back turned to us, his right arm is on screen left: the arm on the button's side */
    const b = bounds(), x = clamp(cx + side * .62 * u, b.x0, b.x1), y = clamp(r.top + r.height / 2 + 2.75 * u, b.y0, b.y1);
    seekGo = fire;
    travel = { x, y, sp: 520, cb: () => { if (seekGo !== fire) return; backUntil = time + 1.75; faceT = Math.PI; if (line) say(line, 1300);
      setTimeout(() => { if (seekGo === fire) play('hit'); }, 280);
      setTimeout(() => { if (seekGo !== fire) return; const q = target.getBoundingClientRect(); ripple(q.left + q.width / 2, q.top + q.height / 2);
        target.animate([{ transform: 'scale(1)' }, { transform: 'scale(.88)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(.34,1.4,.64,1)' });
        burst(false); fire(); }, 840);
      setTimeout(() => { if (!travel && !dragging && !away) reset(); }, 2300); }, hit: true };
  }
  function nudge(dx, dy) { activity(); atHome = false; travel = null; const b = bounds(); pos.tx = clamp(pos.tx + dx, b.x0, b.x1); pos.ty = clamp(pos.ty + dy, b.y0, b.y1); showBtnsUntil = time + 2; }
  function setScale(s) { S.sTarget = clamp(s, .65, 1.65); }
  const pts = new Map(); let pinch0 = 0, pinchS = 1;
  function bindInput() {
    const down = (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; e.preventDefault();
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); pinchS = S.sTarget; ptr = null; return; }
      if (ptr) return; const z = e.currentTarget; try { z.setPointerCapture(e.pointerId); } catch (er) {}
      ptr = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: e.clientX - pos.x, oy: e.clientY - pos.y, moved: false, part: z === hitHead ? 'head' : 'body', type: e.pointerType, lx: e.clientX, lt: performance.now() }; activity(); };
    const move = (e) => {
      if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && pinch0) { const [a, b] = [...pts.values()]; setScale(pinchS * Math.hypot(a.x - b.x, a.y - b.y) / pinch0); return; }
      if (!ptr || e.pointerId !== ptr.id) return;
      if (!ptr.moved && Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > (ptr.type === 'mouse' ? 5 : 9)) { ptr.moved = true; if (sleeping) wake(); startDrag(); }
      if (ptr.moved) { const b = bounds(); pos.tx = clamp(e.clientX - ptr.ox, b.x0, b.x1); pos.ty = clamp(e.clientY - ptr.oy, b.y0, b.y1); lastActive = time;
        const now = performance.now(), dt = Math.max(1, now - ptr.lt), vx = (e.clientX - ptr.lx) / dt * 1000; ptr.lx = e.clientX; ptr.lt = now;
        const sgn = Math.abs(vx) > 900 ? Math.sign(vx) : 0;
        if (sgn && sgn !== lastSign) { if (lastSign) flips.push(time); lastSign = sgn; flips = flips.filter((t) => time - t < 1.2); if (flips.length >= 4) dizzyPending = true; } } };
    const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0;
      if (!ptr || e.pointerId !== ptr.id) return; const p = ptr; ptr = null;
      if (p.moved) endDrag(); else if (e.type === 'pointerup') onTap(p.part, e.clientX, e.clientY); };
    [hitHead, hitBody].forEach((z) => {
      z.addEventListener('pointerdown', down); z.addEventListener('pointermove', move); z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up);
      z.addEventListener('contextmenu', (e) => e.preventDefault());
      z.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; if (!hovering) { hovering = true; hoverStart = time; hoverSaid = false; activity(); if (!dragging && !action && !sleeping) play('perk'); } });
      z.addEventListener('pointerleave', () => { hovering = false; showBtnsUntil = time + 1.1; });
      z.addEventListener('wheel', (e) => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); setScale(S.sTarget * Math.exp(-e.deltaY * .01)); }, { passive: false });
    });
    let gs = 1; el.addEventListener('gesturestart', (e) => { e.preventDefault(); gs = S.sTarget; }); el.addEventListener('gesturechange', (e) => { e.preventDefault(); setScale(gs * e.scale); });
    hitBody.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return; const step = e.shiftKey ? 96 : 32, k = e.key;
      if (k === 'Enter' || k === ' ') { e.preventDefault(); const h = headScreen(); onTap('body', h.x, h.y + 40); }
      else if (k === 'Home') { e.preventDefault(); reset(); }
      else if (k === '+' || k === '=') { e.preventDefault(); setScale(S.sTarget * 1.12); } else if (k === '-' || k === '_') { e.preventDefault(); setScale(S.sTarget / 1.12); }
      else if (k === '0') { e.preventDefault(); setScale(1); } });
    el.addEventListener('focusin', () => { focusInside = true; }); el.addEventListener('focusout', () => { focusInside = false; showBtnsUntil = time + .6; });
    btnHome.addEventListener('click', (e) => { e.stopPropagation(); reset(); });
    btnHome.addEventListener('pointerenter', () => { showBtnsUntil = time + 1.5; });
    addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    addEventListener('resize', () => { layout(); placePanel(true); });
  }

  /* ---------- the page reacts: while he is dragged or walks, nearby buttons, cards and headings lean away from him and
     spring back once he has passed. Uses the separate CSS translate / rotate properties, so the site's own transforms
     (the spinning wheel, hover lifts) are left alone. ---------- */
  const NEAR = '.top .sq, .top .av, .tabs > *, .top .dl, .top a, .ctl .sq, .ctl .seg, .totop, .go, .play, .reel, .hi, .hi2, #cats button, .ring-cam a, #track > li, .wlist a, #h-work, .idc .gc, #h-about, .vs, #v-about .lab, .bgl li, .mail a';
  const shy = new Map(); let shyList = [], shyAt = -9;
  function react(dt) {
    const live = !REDUCE && !away && (dragging || walkingNow);
    if (!live && !shy.size) return;
    if (live && time - shyAt > .5) { shyAt = time; shyList = [...D.querySelectorAll(NEAR)].filter((n) => n.offsetParent !== null || n.getClientRects().length); }
    const u = CH / 3.4, cx = pos.x, cy = pos.y - 1.25 * u, R = Math.max(150, charPx * 1.25);
    const sp = Math.min(1, Math.hypot(svx, svy) / 1400), kick = 1 + sp * .8;
    if (live) for (const n of shyList) {
      const r = n.getBoundingClientRect(), o = shy.get(n);
      const mx = r.left + r.width / 2 - (o ? o.x : 0), my = r.top + r.height / 2 - (o ? o.y : 0);
      if (my < -60 || my > innerHeight + 60) continue;
      // distance from his body to the element's nearest edge, so wide things react when he touches their side
      const ex = Math.max(Math.abs(cx - mx) - r.width / 2, 0), ey = Math.max(Math.abs(cy - my) - r.height / 2, 0), d = Math.hypot(ex, ey);
      if (d >= R) continue;
      const f = Math.pow(1 - d / R, 2), dx = mx - cx, dy = my - cy, L = Math.hypot(dx, dy) || 1;
      const big = Math.min(1, 140 / Math.max(r.width, r.height));   /* small things move more than big panels */
      const tx = dx / L * 30 * f * kick * (.35 + .65 * big), ty = dy / L * 22 * f * kick * (.35 + .65 * big), rz = Math.sign(dx || 1) * 7 * f * big * kick;
      const s = o || { x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0, t: 0 }; s.tx = tx; s.ty = ty; s.tr = rz; s.t = time; shy.set(n, s);
    }
    for (const [n, s] of shy) {
      if (time - s.t > .06) { s.tx = 0; s.ty = 0; s.tr = 0; }   /* out of reach: spring back */
      const k = Math.min(1, dt * (s.tx || s.ty ? 14 : 7));
      s.x += (s.tx - s.x) * k; s.y += (s.ty - s.y) * k; s.r += (s.tr - s.r) * k;
      if (!s.tx && !s.ty && Math.abs(s.x) < .2 && Math.abs(s.y) < .2 && Math.abs(s.r) < .05) { n.style.translate = ''; n.style.rotate = ''; shy.delete(n); continue; }
      n.style.translate = `${s.x.toFixed(1)}px ${s.y.toFixed(1)}px`; n.style.rotate = `${s.r.toFixed(2)}deg`;
    }
  }
  let walkingNow = false;

  /* ---------- panel placement: beside his head, inside the window ---------- */
  let lastPanel = '';
  function placePanel(force) {
    if (!panelOpen) return; const h = headScreen(), pw = panel.offsetWidth || 262, ph = panel.offsetHeight || 260;
    let left = h.x - CW * .42 - pw, top = h.y - ph * .55;
    if (left < 12 || (AR && h.x + CW * .42 + pw < innerWidth - 12)) left = h.x + CW * .42;
    if (left + pw > innerWidth - 12 || left < 12) { left = clamp(h.x - pw / 2, 12, innerWidth - 12 - pw); top = h.y - CH * .36 - ph; }   /* no room beside him: above his head */
    top = clamp(top, 12, innerHeight - ph - 12);
    const k = Math.round(left) + ',' + Math.round(top); if (!force && k === lastPanel) return; lastPanel = k;
    panel.style.transform = ''; panel.style.left = left + 'px'; panel.style.top = top + 'px';
    panel.style.transformOrigin = (left < h.x ? '100%' : '0%') + ' 70%';
  }

  /* ---------- arrow keys: while he's on screen, hold an arrow and he walks that way (Shift runs) ---------- */
  const KB = { ArrowLeft: 0, ArrowRight: 0, ArrowUp: 0, ArrowDown: 0, run: false };
  const kbFree = (e) => { const t = e.target, a = D.activeElement;
    if (!ready || ctl || away || leaving || pop || e.altKey || e.ctrlKey || e.metaKey) return false;
    if ((t && t.closest && t.closest('input, textarea, select, [contenteditable], .kg-panel')) || (a && a.closest && a.closest('.kg-panel'))) return false;
    if (D.body.classList.contains('playing') || D.querySelector('#lb:not([hidden]), .lb:not([hidden]), .pref:not([hidden])')) return false;
    return true; };
  addEventListener('keydown', (e) => { if (!(e.key in KB) || e.key === 'run' || !kbFree(e)) return;
    e.preventDefault(); e.stopImmediatePropagation(); KB[e.key] = 1; KB.run = e.shiftKey; }, true);
  addEventListener('keyup', (e) => { if (e.key in KB && e.key !== 'run') KB[e.key] = 0; if (e.key === 'Shift') KB.run = false; }, true);
  addEventListener('blur', () => { KB.ArrowLeft = KB.ArrowRight = KB.ArrowUp = KB.ArrowDown = 0; });
  function kbMove(dt) {
    const vx = KB.ArrowRight - KB.ArrowLeft, vy = KB.ArrowDown - KB.ArrowUp; if ((!vx && !vy) || dragging || pop || away) return false;
    if (travel || seekGo) { travel = null; seekGo = null; backUntil = 0; }
    activity(); action = null; atHome = false; if (panelOpen) setPanel(false);
    const d = Math.hypot(vx, vy), sp = (KB.run ? 560 : 300) * dt, b = bounds();
    pos.x = pos.tx = clamp(pos.x + vx / d * sp, b.x0, b.x1); pos.y = pos.ty = clamp(pos.y + vy / d * sp, b.y0, b.y1);
    faceT = vx ? Math.sign(vx) * (vy < 0 ? 1.9 : .9) : (vy < 0 ? Math.PI : 0);   /* walking up the screen he walks away from you */
    return true; }


  /* ---------- what he holds in the destroy game: six toys built from plain shapes. Each stands in the scene at his hand, turned in the
     plane of the screen, so it points where the game aims whatever his body does. tip: where it hits or fires from, in its own units ---------- */
  const TOYS = {
    gloves: () => { const m = toon(0xd8392f), w = toon(0xf4f1ea), one = () => { const g = new THREE.Group(); g.add(bit(new THREE.SphereGeometry(.24, 24, 18), m, 0, 0, 0, 1.04, 1.04, 1.04), bit(new THREE.SphereGeometry(.1, 16, 12), m, .17, .1, .1), bit(new THREE.CylinderGeometry(.15, .17, .12, 20), w, 0, .22, 0)); return g; };
      return { both: [one(), one()], tip: [0, 0] }; },
    hammer: () => { const wood = toon(0xa8713f), steel = toon(0x9aa3af), dark = toon(0x59616d), g = new THREE.Group(), head = bit(new THREE.CylinderGeometry(.2, .2, .62, 24), steel, 0, 1.02, 0); head.rotation.z = Math.PI / 2;
      g.add(bit(new THREE.CylinderGeometry(.038, .043, 1.25, 14), wood, 0, .42, 0), head); for (const s of [-1, 1]) { const c = bit(new THREE.CylinderGeometry(.235, .235, .13, 24), dark, .33 * s, 1.02, 0); c.rotation.z = Math.PI / 2; g.add(c); }
      return { g, tip: [0, 1.02] }; },
    flame: () => { const red = toon(0xd8392f), steel = toon(0x9aa3af), dark = toon(0x33363d), g = new THREE.Group(), lay = (o) => { o.rotation.z = Math.PI / 2; return o; };
      g.add(lay(bit(new THREE.CylinderGeometry(.11, .11, .62, 20), dark, .1, .1, 0)), lay(bit(new THREE.CylinderGeometry(.17, .17, .5, 24), red, -.02, -.12, .06)), bit(new THREE.SphereGeometry(.17, 20, 14), red, .23, -.12, .06), bit(new THREE.SphereGeometry(.17, 20, 14), red, -.27, -.12, .06),
        lay(bit(new THREE.CylinderGeometry(.05, .05, .42, 14), steel, .58, .1, 0)), lay(bit(new THREE.CylinderGeometry(.075, .12, .16, 18), dark, .8, .1, 0)), bit(new THREE.CylinderGeometry(.042, .046, .3, 14), dark, -.02, -.36, 0), lay(bit(new THREE.CylinderGeometry(.062, .062, .24, 16), dark, .55, .1, 0)));
      return { g, tip: [.9, .1], gun: true, kick: .012, two: [[-.02, -.38], [.55, .1]] }; },
    mg: () => { const dark = toon(0x33363d), steel = toon(0x9aa3af), wood = toon(0xa8713f), brass = toon(0xe0a63a), g = new THREE.Group(), lay = (o) => { o.rotation.z = Math.PI / 2; return o; };
      g.add(bit(new THREE.BoxGeometry(.62, .2, .16), dark, .02, .08, 0), bit(new THREE.BoxGeometry(.3, .16, .12), wood, -.4, .03, 0), bit(new THREE.CylinderGeometry(.042, .046, .28, 14), wood, -.06, -.14, 0), lay(bit(new THREE.CylinderGeometry(.062, .062, .4, 18), steel, .5, .1, 0)), lay(bit(new THREE.CylinderGeometry(.04, .04, .4, 14), dark, .82, .1, 0)), lay(bit(new THREE.CylinderGeometry(.065, .065, .1, 16), dark, 1, .1, 0)), bit(new THREE.BoxGeometry(.2, .05, .06), steel, .05, .23, 0));
      const drum = bit(new THREE.CylinderGeometry(.17, .17, .16, 28), brass, .2, -.13, .02), hub = bit(new THREE.CylinderGeometry(.06, .06, .19, 16), dark, .2, -.13, .02); drum.rotation.x = hub.rotation.x = Math.PI / 2; g.add(drum, hub); return { g, tip: [1.06, .1], gun: true, kick: .07, two: [[-.06, -.15], [.52, .1]] }; },   /* two: where the hand on the trigger and the one under the barrel hold it */
    bomb: () => { const g = new THREE.Group(), f = bit(new THREE.CylinderGeometry(.018, .018, .2, 8), toon(0xd9c9a3), .07, .56, 0); f.rotation.z = -.5;
      g.add(bit(new THREE.SphereGeometry(.27, 28, 20), toon(0x2a2d35), 0, .22, 0), bit(new THREE.SphereGeometry(.06, 12, 10), new THREE.MeshBasicMaterial({ color: 0x8d95a3 }), -.1, .33, .2), bit(new THREE.CylinderGeometry(.08, .08, .08, 16), toon(0x59616d), 0, .49, 0), f, bit(new THREE.SphereGeometry(.05, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffb02e }), .12, .66, 0));
      return { g, tip: [0, .22] }; },
    laser: () => { const white = toon(0xeef0f4), dark = toon(0x33363d), glow = new THREE.MeshBasicMaterial({ color: 0x46e0ff }), g = new THREE.Group(), lay = (o) => { o.rotation.z = Math.PI / 2; return o; };
      g.add(bit(new THREE.SphereGeometry(.2, 24, 18), white, .02, .1, 0, 1.45, .85, .9), lay(bit(new THREE.CylinderGeometry(.05, .08, .4, 16), white, .42, .1, 0)), bit(new THREE.CylinderGeometry(.042, .048, .32, 14), dark, -.05, -.16, 0), bit(new THREE.SphereGeometry(.075, 16, 12), glow, .66, .1, 0));
      for (const [x, r] of [[.32, .13], [.42, .11], [.52, .09]]) { const o = bit(new THREE.TorusGeometry(r, .02, 8, 24), glow, x, .1, 0); o.rotation.y = Math.PI / 2; g.add(o); }
      return { g, tip: [.72, .1], gun: true, one: [-.05, -.19] }; },
    saber: () => { const steel = toon(0x9aa3af), dark = toon(0x33363d), g = new THREE.Group(), blade = new THREE.Group(), lit = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o === 1, side: o < 1 ? THREE.BackSide : THREE.FrontSide });   /* the glow is drawn behind the core */
      g.add(bit(new THREE.CylinderGeometry(.04, .042, .54, 18), steel, 0, .01, 0), bit(new THREE.CylinderGeometry(.07, .056, .07, 18), dark, 0, .27, 0), bit(new THREE.CylinderGeometry(.062, .062, .05, 18), dark, 0, -.27, 0), bit(new THREE.BoxGeometry(.03, .05, .03), toon(0xd8392f), 0, .215, .045));
      for (const [q, c, o] of [[.027, 0xdfe7ff, 1], [.064, 0x1034a6, .92], [.092, 0x2a56e0, .42], [.13, 0x2a56e0, .16]]   /* Egyptian blue round a pale core */) blade.add(bit(new THREE.CylinderGeometry(q, q, 1.1, 18), lit(c, o), 0, .55, 0), bit(new THREE.SphereGeometry(q, 18, 12), lit(c, o), 0, 1.1, 0)); blade.position.y = .3; g.add(blade);
      return { g, blade, tip: [0, 1.1] }; } };
  const bit = (g, m, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); if (sx) o.scale.set(sx, sy, sz); return o; };
  let toy = null, side = 1, aimAt = null, aimF = -.35, firing = false;
  function hold(n) { if (toy) { (toy.both || [toy.g]).forEach((o) => { scene.remove(o); o.traverse((q) => { if (q.geometry) { q.geometry.dispose(); q.material.dispose(); } }); }); toy = null; }
    if (n && TOYS[n]) { toy = TOYS[n](); toy.n = n; toy.t0 = time; toy.full = 1; toy.fullK = 1; (toy.both || [toy.g]).forEach((o) => scene.add(o)); } firing = false; aimAt = null; frameView(); }
  /* the canvas is cut close round him; with something in his hands it gets a margin, the drawing itself stays where it was */
  function frameView() { if (!renderer) return; const c = renderer.domElement, on = !!toy, mx = on ? Math.round(CW * .6) : 0, mt = on ? Math.round(CH * .4) : 0;
    renderer.setSize(CW + mx * 2, CH + mt, false); if (on) camera.setViewOffset(CW, CH, -mx, -mt, CW + mx * 2, CH + mt); else camera.clearViewOffset();
    c.style.cssText = on ? `position:absolute;max-width:none;right:auto;bottom:auto;left:${-mx}px;top:${-mt}px;width:${CW + mx * 2}px;height:${CH + mt}px` : ''; }
  /* an arm that reaches for a point: the elbow goes where it has to, down and a little out. Returns where the hand got to, which is the point
     unless that is further than his arm is long. k: 0 the arm on the left of the screen, 1 the other */
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), PALM = .06;
  function reachFor(k, T, palm) {   /* palm: the way the inside of the hand should face; the turn is shared by forearm and wrist */ const r = rig, o = V3(k ? 1 : -1, 0, 0), q = new THREE.Quaternion();
    const point = (b, rest, d) => { b.parent.getWorldQuaternion(q); b.quaternion.setFromUnitVectors(rest, d.clone().normalize().applyQuaternion(q.invert())); b.updateMatrixWorld(true); };
    if (!r.model) { const a = k ? r.armR : r.armL, s = a.getWorldPosition(V3()), d = T.clone().sub(s); point(a, V3(0, -1, 0), d); return s.add(d.setLength(.53)); }
    const [up, fo, ha] = k ? [r.upR, r.foR, r.haR] : [r.upL, r.foL, r.haL], s = up.getWorldPosition(V3()), a = fo.getWorldPosition(V3()).distanceTo(s), b = ha.getWorldPosition(V3()).distanceTo(fo.getWorldPosition(V3())) + PALM;
    const n = T.clone().sub(s), L = clamp(n.length(), Math.abs(a - b) + .02, (a + b) * .995); n.normalize(); const c = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1), pole = V3(k ? .35 : -.35, -1, .1); pole.addScaledVector(n, -pole.dot(n)).normalize();
    const E = s.clone().addScaledVector(n, a * c).addScaledVector(pole, a * Math.sqrt(1 - c * c)), H = s.clone().addScaledVector(n, L); point(up, o, E.clone().sub(s)); point(fo, o, H.clone().sub(E)); ha.rotation.set(0, 0, 0); ha.scale.z = 1; ha.updateMatrixWorld(true);
    if (palm) { const f = H.clone().sub(E).normalize(), flat = (v) => v.addScaledVector(f, -v.dot(f)).normalize(), now = flat(V3(0, -1, 0).applyQuaternion(ha.getWorldQuaternion(q))), to = flat(palm.clone()); let t = Math.atan2(now.clone().cross(to).dot(f), now.dot(to)); const w = k ? 1 : -1; if (t * w < -2) t += w * 6.2832;
      const h = new THREE.Quaternion().setFromAxisAngle(o, t / 2); fo.quaternion.multiply(h); ha.quaternion.copy(h); fo.updateMatrixWorld(true); }
    H.el = E; return H; }
  /* how far his body turns toward what he does, and how far he steps into a punch */
  let turn = 0, step = 0, rear = false;
  /* the gloves: he stands on guard, both fists up, and punches with one after the other. The fist goes to the very spot */
  function box(dt, size) { const r = rig, u = CH / 3.4, k = doing('punch'), hit = rear ? (side > 0 ? 0 : 1) : (side > 0 ? 1 : 0);
    const ext = k > 1 ? 0 : k < .2 ? -.6 * sm(k / .2) : k < .4 ? -.6 + 1.6 * sm((k - .2) / .2) : k < .58 ? 1 : 1 - sm((k - .58) / .42), T = target(.38) || V3(side * 1.25, 1.9, .38);
    const want = side * ((rear ? 1.15 : .3) * Math.max(0, ext) + .55 * (1 - Math.max(0, ext))); turn += (want - facing - turn) * Math.min(1, dt * 26);
    const far = Math.max(0, Math.abs(T.x) - (rear ? .8 : 1.1)); step += (side * Math.min(.55, far + .1) * Math.max(0, ext) - step) * Math.min(1, dt * 30);
    r.R.position.x = step; r.R.rotation.y = facing + turn; r.R.updateMatrixWorld(true);
    const bob = Math.sin(time * 6) * .03;
    toy.both.forEach((g, n) => { const front = n === (side > 0 ? 1 : 0), at = V3(step + side * (front ? .52 : .14), (front ? 1.86 : 1.74) + C.y + (front ? bob : -bob), front ? .4 : .56);
      if (n === hit && ext < 0) at.add(V3(side * .3 * ext, -.1 * -ext, 0)); if (n === hit && ext > 0) at.lerp(T, ext); if (n !== hit && ext > 0) at.x -= side * .34 * ext;
      const h = reachFor(n, at), el0 = h.el || (n ? r.armR : r.armL).getWorldPosition(V3()); g.position.copy(h).addScaledVector(h.clone().sub(el0).normalize(), .05); g.quaternion.setFromUnitVectors(V3(0, 1, 0), el0.clone().sub(h).normalize()); const z = size * (n === hit && ext > .5 ? 1.12 : 1); g.scale.set((n ? 1 : -1) * z, z, z); g.updateMatrixWorld(true); }); }
  ACT.punch = { d: .38, f: (k, p) => { const u = bell(k); p.rz = -side * .1 * u; p.sq = 1 - .05 * u; p.mouth = .6 * u; p.tilt = .9; p.brow = -.4; p.squint = .3 * u; p.lL = -side * .3 * u; p.lR = side * .3 * u; } };
  const doing = (n) => (action && action.n === n ? (time - action.t0) / action.d : 2);   /* how far along he is in a blow; 2: not in one */
  /* a hand that closes round a handle. T: the middle of the grip, d: along the handle, towards the thumb. The fingers go round it square to the
     handle, as nearly in line with the forearm as that allows; the turn is shared by forearm and wrist */
  function hold1(k, T, d) { const r = rig, [up, fo, ha] = k ? [r.upR, r.foR, r.haR] : [r.upL, r.foL, r.haL], s = up.getWorldPosition(V3()), e0 = fo.getWorldPosition(V3()), a = e0.distanceTo(s), b = ha.getWorldPosition(V3()).distanceTo(e0), gr = r.fi[k].grip, F = T.clone().sub(s), X = V3(), Y = V3(); let E, H, W, far = 0;
    for (let i = 0; i < 4; i++) { F.addScaledVector(d, -F.dot(d)).normalize(); X.copy(F).multiplyScalar(k ? 1 : -1); Y.crossVectors(d, X); W = T.clone().addScaledVector(X, -gr.x * r.unit).addScaledVector(Y, -gr.y * r.unit).addScaledVector(d, -gr.z * r.unit);
      const n = W.clone().sub(s), l = n.length(), L = clamp(l, Math.abs(a - b) + .02, (a + b) * .995); far = l - L; n.normalize(); const c = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1), pole = V3(k ? .45 : -.45, -1, .05); pole.addScaledVector(n, -pole.dot(n)).normalize();
      E = s.clone().addScaledVector(n, a * c).addScaledVector(pole, a * Math.sqrt(1 - c * c)); H = s.clone().addScaledVector(n, L); F.copy(H).sub(E); }
    return { s, E, H, W, X, Y, far, up, fo, ha }; }
  function grab(k, T, d) { if (!rig.model) { reachFor(k, T); return; } const o = V3(k ? 1 : -1, 0, 0), q = new THREE.Quaternion(), { s, E, H, X, Y, up, fo, ha } = hold1(k, T, d);
    const point = (b, v) => { b.parent.getWorldQuaternion(q); b.quaternion.setFromUnitVectors(o, v.normalize().applyQuaternion(q.invert())); b.updateMatrixWorld(true); }; point(up, E.clone().sub(s)); point(fo, H.clone().sub(E));
    const want = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, d)); fo.getWorldQuaternion(q); want.premultiply(q.invert()); let t = 2 * Math.atan2(want.x, want.w); if (t > Math.PI) t -= 6.2832; if (t < -Math.PI) t += 6.2832;
    const h = new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), t * .6); fo.quaternion.multiply(h); ha.quaternion.copy(h.invert().multiply(want)); ha.scale.z = 1; fo.updateMatrixWorld(true); }
  /* the handle comes closer until both hands can close on it */
  function within(on, d, list) { if (rig.model) for (let n = 0; n < 4; n++) for (const [k, h] of list) { const q = hold1(k, on(h), d); if (q.far > 0) toy.g.position.addScaledVector(q.W.sub(q.s).normalize(), -q.far - .004); } }
  /* what both hands hold, each with its own part of it ([hand, where, towards the thumb]): it comes closer until both can close on it */
  function held(at, list) { const g = toy.g; if (rig.model) for (let n = 0; n < 5; n++) for (const [k, h, d] of list) { const q = hold1(k, at(h), d); if (q.far > 0) g.position.addScaledVector(q.W.sub(q.s).normalize(), -q.far - .004); } g.position.z = Math.max(.36, g.position.z); for (const [k, h, d] of list) grab(k, at(h), d); }
  /* fingers and thumb of each hand: 0 open, 1 round a handle */
  const fist = [0, 0]; let THUMB = null, OPEN = null;
  const thumbs = () => { OPEN = new THREE.Quaternion(); THUMB = [0, 1].map((k) => new THREE.Quaternion().setFromUnitVectors(V3((k ? 1 : -1) * .75, -.25, .6).normalize(), V3((k ? 1 : -1) * .45, -.88, -.12).normalize())); };
  function fingers() { const r = rig; if (!r.fi) return; if (!THUMB) thumbs(); r.fi.forEach((f, k) => { const c = fist[k], o = k ? -1 : 1; f.f1.rotation.z = o * .82 * c; f.f2.rotation.z = o * 1.3 * c; f.th.quaternion.copy(OPEN).slerp(THUMB[k], c); }); }
  /* the hammer: one hand at the foot of the handle, the other halfway up. It goes back over his shoulder and comes down so that its head lands on the spot */
  const mix2 = (a, b, k) => a + (b - a) * k;
  function swing(dt, size) { const r = rig, g = toy.g, k = doing('hammer'), up = k > 1 ? 0 : k < .4 ? sm(k / .4) : Math.max(0, 1 - (k - .4) / .14), dn = k > 1 || k < .4 ? 0 : k < .54 ? Math.pow((k - .4) / .14, 1.6) : k < .74 ? 1 : 1 - sm((k - .74) / .26);
    const T = target(.5) || V3(side * 1.7, 1.45, .5), hx = side * .5, hy = 1.5, A = clamp(Math.atan2(side * (T.x - hx), T.y - hy), .5, 2.5), Lh = .87;   /* A: from upright, forward */
    const want = side * mix2(mix2(.45, -.1, up), .8, dn); turn += (want - facing - turn) * Math.min(1, dt * 20); step += (clamp(T.x - hx - side * Math.sin(A) * Lh, -.6, .6) * dn - step) * Math.min(1, dt * 40);
    r.R.position.x = step; r.R.rotation.y = facing + turn; r.R.updateMatrixWorld(true);
    const a = mix2(mix2(.5, -1.15, up), A, dn), cx = step + side * mix2(mix2(.2, .02, up), .5, dn), cy = C.y + mix2(mix2(1.3, 2, up), hy, dn), sn = side * Math.sin(a), cs = Math.cos(a);
    g.position.set(cx - sn * .15, cy - cs * .15, .5); g.rotation.z = -side * a; g.scale.setScalar(size); const back = side > 0 ? 0 : 1, on = (y) => V3(g.position.x + sn * y, g.position.y + cs * y, g.position.z);
    const d = V3(sn, cs, 0); within(on, d, [[back, -.07], [1 - back, .26]]); grab(back, on(-.07), d); grab(1 - back, on(.26), d); g.updateMatrixWorld(true); }
  /* the laser sword: both hands on the hilt, blade up. One slash comes down over his shoulder, the next one back up from below */
  function slash(dt, size) { const r = rig, g = toy.g, k = doing('slash'), up = k > 1 ? 0 : k < .28 ? sm(k / .28) : Math.max(0, 1 - (k - .28) / .12), on1 = k > 1 || k < .28 ? 0 : k < .7 ? 1 : 1 - sm((k - .7) / .3), thr = k > 1 ? 0 : clamp((k - .28) / .3, 0, 1);
    const T = target(.5) || V3(side * 1.6, 1.5, .5), hx = side * .46, hy = 1.5, A = clamp(Math.atan2(side * (T.x - hx), T.y - hy), .3, 2.7), w = rear ? -1 : 1, from = A - 1.7 * w, to = A + 1.15 * w;
    turn += (side * mix2(mix2(.5, rear ? .9 : 0, up), .75, on1) - facing - turn) * Math.min(1, dt * 22); step += (clamp(T.x - hx - side * Math.sin(A) * .95, -.6, .6) * on1 - step) * Math.min(1, dt * 40); r.R.position.x = step; r.R.rotation.y = facing + turn; r.R.updateMatrixWorld(true);
    const rest = .42 + Math.sin(time * 2.2) * .03, a = k > 1 ? rest : k < .28 ? mix2(rest, from, up) : mix2(rest, mix2(from, to, thr), on1), cx = step + side * mix2(mix2(.2, .16, up), .46, on1), cy = C.y + mix2(mix2(1.36, rear ? 1.2 : 1.8, up), hy, on1), sn = side * Math.sin(a), cs = Math.cos(a);
    g.position.set(cx, cy, .52); g.rotation.z = -side * a; g.scale.setScalar(size); toy.blade.scale.y = Math.max(.01, sm(clamp((time - toy.t0 - .1) / .3, 0, 1))); const back = side > 0 ? 0 : 1, on = (y) => V3(g.position.x + sn * y, g.position.y + cs * y, g.position.z);
    const d = V3(sn, cs, 0); within(on, d, [[back, -.13], [1 - back, .09]]); grab(back, on(-.13), d); grab(1 - back, on(.09), d); g.updateMatrixWorld(true); }
  ACT.slash = { d: .44, f: (k, p) => { const u = bell(k); p.rz = -side * .1 * u; p.lL = -side * .3 * u; p.lR = side * .3 * u; p.mouth = .5 * u; p.tilt = .8; p.brow = -.4; p.squint = .3 * u; } };
  /* the ray gun: one hand, the arm stretched out along the shot, the other arm hangs */
  function pistol(dt, size) { const r = rig, g = toy.g, k = side > 0 ? 1 : 0; turn += (side * .45 - facing - turn) * Math.min(1, dt * 12); step -= step * Math.min(1, dt * 12); r.R.position.x = step; r.R.rotation.y = facing + turn; r.R.updateMatrixWorld(true);
    const s = (r.model ? k ? r.upR : r.upL : k ? r.armR : r.armL).getWorldPosition(V3()), T = target(.4), f = T ? clamp(Math.atan2(T.y - s.y - .1, Math.max(.05, side * (T.x - s.x))), -1.4, 1.5) : -.25; aimF += (f - aimF) * Math.min(1, dt * 16);
    const rot = side > 0 ? aimF : Math.PI - aimF, cs = Math.cos(rot), sn = Math.sin(rot), h = V3(s.x + cs * .72, s.y + sn * .72, .34), up = V3(-side * sn, side * cs, 0), [x, y] = toy.one; if (r.model) for (let n = 0; n < 4; n++) { const q = hold1(k, h, up); if (q.far > 0) h.addScaledVector(q.W.sub(q.s).normalize(), -q.far - .004); } grab(k, h, up);
    g.position.set(h.x - x * cs + y * side * sn, h.y - x * sn - y * side * cs, h.z); g.rotation.z = rot; g.scale.set(size, side * size, size); g.updateMatrixWorld(true); }
  /* the aimed spot in his own world, as deep as his hands are (the camera sees near things a little larger) */
  function target(z) { if (!aimAt) return null; const u = CH / 3.4, f = 1 - z / camera.position.z; return V3((aimAt[0] - pos.x) / u * f, 1.45 + ((pos.y - aimAt[1]) / u - 1.45) * f, z); }
  /* a bomb: carried in front of him in both hands; one hand takes it back behind his head and throws, the other arm points where it goes */
  function carry(dt, size) { const r = rig, g = toy.g, k = doing('throw'), b = k > 1 ? 0 : k < .24 ? sm(k / .24) : Math.max(0, 1 - (k - .24) / .18), f = k > 1 || k < .24 ? 0 : k < .42 ? sm((k - .24) / .18) : k < .6 ? 1 : 1 - sm((k - .6) / .4), any = Math.max(b, f), back = side > 0 ? 0 : 1;
    turn += (side * mix2(mix2(.35, .1, b), 1, f) - facing - turn) * Math.min(1, dt * 24); step += (side * .22 * f - step) * Math.min(1, dt * 24); r.R.position.x = step; r.R.rotation.y = facing + turn; r.R.updateMatrixWorld(true);
    const c = V3(step + side * .24, 1.42 + C.y + Math.sin(time * 2.2) * .015, .56), h = c.clone().add(V3(-side * .2, -.04, .06)), wind = V3(-side * .5, 2.35, .2), rel = V3(step + side * .62, 2.3, .55); h.lerp(wind, b).lerp(rel, f); const got = reachFor(back, h);
    const T = target(.4), point = T ? T.sub(V3(side * .3, 1.95, 0)).normalize().multiplyScalar(.78).add(V3(side * .3, 1.95, .1)) : V3(side * 1, 2, .4), o = c.clone().add(V3(side * .22, -.04, .04)); reachFor(1 - back, o.lerp(point, b * .9).lerp(V3(side * .1, 1.3, .5), f));
    toy.fullK += (toy.full - toy.fullK) * Math.min(1, dt * (toy.full ? 14 : 60)); g.scale.setScalar(Math.max(.001, size * toy.fullK)); g.position.copy(c).add(V3(0, -.18, 0)).lerp(got.clone().add(V3(side * .04, .02, .06)), Math.min(1, any * 1.6)); g.rotation.z = side * (.5 * b - .6 * f); g.updateMatrixWorld(true); }
  function toyPose(P) { if (toy && firing) { P.smile = .7; P.mouth = .45; P.brow = -.3; P.tilt = .7; P.rz += Math.sin(time * 60) * (toy.kick ? .012 : .004); } }
  /* after the pose: his hands go to what he holds */
  function toyPlace(dt) { const r = rig, far = side > 0 ? 1 : 0; let bent = false; for (const k of [0, 1]) { const to = !toy ? 0 : toy.n === 'hammer' || toy.blade ? 1 : toy.one ? (k === far ? 1 : 0) : toy.two ? (k === far ? .86 : 1) : 0; if (fist[k] === to) continue; fist[k] += (to - fist[k]) * Math.min(1, dt * 14); if (Math.abs(to - fist[k]) < .01) fist[k] = to; bent = true; } if (bent) fingers();   /* the barrel is thicker than a handle */
    if (!toy) { const l = Math.min(1, dt * 12); turn -= turn * l; step -= step * l; r.R.position.x = step; r.R.rotation.y = facing + C.spin + C.ry + turn; return; }
    const u = CH / 3.4, g = toy.g, pp = Math.min(1, (time - toy.t0) / .32), size = Math.max(.001, pp < 1 ? 1 + 2.2 * Math.pow(pp - 1, 3) + 1.2 * Math.pow(pp - 1, 2) : 1);
    if (aimAt) { const dx = aimAt[0] - pos.x; if (Math.abs(dx) > .25 * u) side = Math.sign(dx); } else if (ctl && faceT) side = Math.sign(faceT);
    if (toy.both) { box(dt, size); return; } if (toy.n === 'hammer') { swing(dt, size); return; } if (toy.n === 'bomb') { carry(dt, size); return; } if (toy.blade) { slash(dt, size); return; } if (toy.one) { pistol(dt, size); return; }
    /* the guns: one hand on the grip, the other under the barrel, held before his chest and pointed at the spot */
    turn += (side * .5 - facing - turn) * Math.min(1, dt * 12); step -= step * Math.min(1, dt * 12); r.R.position.x = step; r.R.rotation.y = facing + turn;
    const T = target(.5); let f = -.35; if (T) f = clamp(Math.atan2(T.y - g.position.y, Math.max(.05, side * (T.x - g.position.x))), -1.35, 1.5); aimF += (f - aimF) * Math.min(1, dt * 16); r.R.updateMatrixWorld(true);
    const rot = side > 0 ? aimF : Math.PI - aimF, cs = Math.cos(rot), sn = Math.sin(rot), back = side > 0 ? 0 : 1, at = ([x, y]) => V3(g.position.x + x * cs - y * side * sn, g.position.y + x * sn + y * side * cs, g.position.z), dir = (x, y) => V3(x * cs - y * side * sn, x * sn + y * side * cs, 0);
    g.position.set(side * (.2 + .22 * Math.abs(Math.sin(aimF))), 1.68 + C.y - .1 * Math.max(0, Math.sin(aimF)), .5); if (firing && toy.kick) { const b = toy.kick * Math.random(); g.position.x -= cs * b; g.position.y -= sn * b; }
    held(at, [[back, toy.two[0], dir(0, 1)], [1 - back, toy.two[1], dir(1, 0)]]);   /* one hand closes on the grip, the barrel lies in the palm of the other, from below */
    g.rotation.z = rot; g.scale.set(size, side * size, size); g.updateMatrixWorld(true); }
  /* the hammer goes back over his shoulder and comes down on the side he aims at; the bomb is lobbed the same way */
  ACT.hammer = { d: .62, f: (k, p) => { const up = k < .4 ? sm(k / .4) : Math.max(0, 1 - (k - .4) / .1), dn = k > .4 ? (k < .74 ? 1 : 1 - sm((k - .74) / .26)) : 0; p.y = .2 * up; p.sq = 1 - .16 * (k > .5 ? bell((k - .5) / .4) : 0); p.rz = side * (.1 * up - .14 * dn); p.lL = -side * .3 * dn; p.lR = side * .3 * dn; p.mouth = .9 * bell(k); p.tilt = .9; p.brow = -.4; p.squint = .4 * dn; } };
  ACT.throw = { d: .5, f: (k, p) => { p.rz = side * (.14 * bell(k / .4) - .16 * bell((k - .3) / .6)); p.y = .1 * bell(k); p.lL = -side * .3 * bell(k); p.lR = side * .3 * bell(k); p.mouth = .7 * bell(k); p.smile = .6 * bell(k); p.brow = .5 * bell(k); } };

  /* ---------- the destroy game holds the reins (smash.js) ---------- */
  let ctl = null, pulled = null;
  ACT.whirl = { d: 3.4, f: (k, p) => { const u = sm(clamp(k * 6, 0, 1)), t = k * 34; p.lL = u * .55 * Math.sin(t); p.lR = u * .55 * Math.sin(t + 2.2); p.rz = u * .16 * Math.sin(t * .7); p.aLz += u * (.55 + .3 * Math.sin(t * .8)); p.aRz -= u * (.55 + .3 * Math.sin(t * .8 + 1.4)); p.aLx += u * .4 * Math.sin(t * .9); p.aRx -= u * .4 * Math.sin(t * .9); p.y = .12 * u * Math.sin(t * .5); p.mouth = u; p.brow = .9 * u; } };
  const RIG = { on: () => ready && !away && !leaving && !pop && !failed,
    take: () => { ctl = { x: 0, y: 0, run: false, to: null }; setPanel(false); atHome = false; travel = null; seekGo = null; sleeping = false; hovering = false; if (el.contains(D.activeElement)) D.activeElement.blur(); },
    free: () => { ctl = null; if (pulled) { pulled = null; el.style.zIndex = ''; } hold(null); action = null; lastActive = time; setTimeout(() => { if (!away && !travel && !dragging && !ctl) reset(); }, 700); },
    move: (x, y, run) => { if (ctl) { ctl.x = x; ctl.y = y; ctl.run = run; if (x || y) { ctl.to = null; aimAt = null; } } }, go: (x, y) => { if (ctl) ctl.to = [x, y]; }, halt: () => { if (ctl) { ctl.x = ctl.y = 0; ctl.to = null; } },
    hold, aim: (x, y, f) => { aimAt = x == null ? null : [x, y]; firing = !!f; }, face: (s) => { side = s; }, load: (o) => { if (toy) toy.full = o ? 1 : 0; },
    /* where the thing in his hand hits or fires from, on the screen */
    tip: () => { const u = CH / 3.4; if (!toy || !toy.g) return { x: pos.x, y: pos.y - 1.5 * u }; const v = toy.g.localToWorld(new THREE.Vector3(toy.tip[0], toy.tip[1], 0)); const f = camera.position.z / (camera.position.z - v.z); return { x: pos.x + v.x * f * u, y: pos.y - (1.45 + (v.y - 1.45) * f) * u }; },
    /* the vortex has him: where his feet are, how small he has become, how far he has turned */
    pull: (x, y, s, r) => { pos.x = pos.tx = x; pos.y = pos.ty = y; pulled = [s, r]; hush(); el.style.zIndex = '2147483601'; },
    act: (n) => { if (n === 'punch' || n === 'slash') rear = !rear; play(n); }, say, at: () => ({ x: pos.x, y: pos.y, u: CH / 3.4 }),
    foot: (x, y, dy = 1.5) => { const b = bounds(); return { x: clamp(x, b.x0, b.x1), y: clamp(y + dy * CH / 3.4, b.y0, b.y1) }; } };   /* where he stands to strike a spot */
  function ctlMove(dt) { lastActive = time; const b = bounds(); let vx = ctl.x, vy = ctl.y, sp = (ctl.run ? 760 : 460) * dt, d = Math.hypot(vx, vy);
    if (!d && ctl.to) { vx = ctl.to[0] - pos.x; vy = ctl.to[1] - pos.y; d = Math.hypot(vx, vy); sp = Math.min(d, Math.max(700, d * 5) * dt); if (d < 1) { ctl.to = null; d = 0; } }
    if (!d) { faceT = 0; svx *= .8; svy *= .8; return false; }
    const ox = pos.x, oy = pos.y; pos.x = pos.tx = clamp(pos.x + vx / d * sp, b.x0, b.x1); pos.y = pos.ty = clamp(pos.y + vy / d * sp, b.y0, b.y1); svx = (pos.x - ox) / Math.max(dt, .001); svy = (pos.y - oy) / Math.max(dt, .001);
    faceT = Math.abs(vx) > Math.abs(vy) * .3 ? Math.sign(vx) * .9 : 0; return true; }

  /* ---------- per frame ---------- */
  function frame(t) {
    requestAnimationFrame(frame);
    if (D.hidden) { lastT = t; return; }
    const dt = Math.min(.05, (t - (lastT || t)) / 1000); lastT = t; time += dt;
    if (!rig) return;
    // scale eases toward its target
    if (Math.abs(S.sTarget - S.scale) > .002) { S.scale += (S.sTarget - S.scale) * Math.min(1, dt * 12); layout(); }
    // movement
    let walking = false;
    if (ctl) walking = ctlMove(dt);
    else if (kbMove(dt)) walking = !REDUCE;
    else if (travel) { const dx = travel.x - pos.x, dy = travel.y - pos.y, d = Math.hypot(dx, dy), sp = (REDUCE ? 99999 : (travel.sp || 260)) * dt;
      if (d <= sp) { pos.x = pos.tx = travel.x; pos.y = pos.ty = travel.y; arrive(); } else { pos.x += dx / d * sp; pos.y += dy / d * sp; pos.tx = pos.x; pos.ty = pos.y; walking = d > 2; faceT = Math.sign(dx) * .9; } }
    else { const ox = pos.x, oy = pos.y; pos.x += (pos.tx - pos.x) * Math.min(1, dt * (dragging ? 22 : 9)); pos.y += (pos.ty - pos.y) * Math.min(1, dt * (dragging ? 22 : 9));
      svx = svx * .8 + (pos.x - ox) / Math.max(dt, .001) * .2; svy = svy * .8 + (pos.y - oy) / Math.max(dt, .001) * .2; if (!walking) faceT = time < backUntil ? Math.PI : 0; }
    facing += (faceT - facing) * Math.min(1, dt * 8);
    walkingNow = walking; react(dt);
    // behaviour
    if (!away && !dragging && !pop && !ctl) {
      if (time - lastActive > 15 && !travel && !hovering && !panelHover && !focusInside && !leaving) retreat(false);
      if (!sleeping && !action && !walking && !hovering && !panelOpen && !REDUCE && time > nextIdle) { play(['stretch', 'look', 'groove'][Math.floor(Math.random() * 3)]); nextIdle = time + 9 + Math.random() * 8; }
      if (hovering && !hoverSaid && !panelOpen && time - hoverStart > .6 && time - lastSay > 1.5) { hoverSaid = true; say(W.hover[Math.floor(Math.random() * W.hover.length)], 1500); }
    }
    // pose: base, then walking / dragging / sleep, then the action
    Object.assign(P, { y: 0, ry: 0, rz: 0, sq: 1, aLx: 0, aLz: .12, aRx: 0, aRz: -.12, lL: 0, lR: 0, hx: 0, hy: 0, hz: 0, tY: 0, tX: 0, aLt: 0, aRt: 0, eye: 0, mouth: 0, blush: 0, brow: 0, spin: 0, smile: 0, tilt: 0, squint: 0, wink: 0, cock: 0 });
    if (!REDUCE) { const br = Math.sin(time * 2.2), sh = Math.sin(time * .63);   /* breathing, and a slow shift of weight from foot to foot */
      P.sq = 1 + br * .012; P.aLz += br * .02; P.aRz -= br * .02; P.rz += sh * .018; P.hz -= sh * .025; P.aLx += Math.sin(time * .63 + .8) * .05; P.aRx -= Math.sin(time * .63 + .8) * .05; }
    // look at the pointer
    if (!sleeping && !REDUCE) { const h = headScreen(), nx = clamp((mouse.x - h.x) / (innerWidth * .5), -1, 1), ny = clamp((mouse.y - h.y) / (innerHeight * .5), -1, 1);
      P.hy = clamp((mouse.x - h.x) / 600, -.5, .5) * .75; P.hx = clamp((mouse.y - h.y) / 900, -.25, .3) * .8;
      if (Math.abs(facing) < .4 && !travel) { P.tY = nx * .2; P.tX = ny * .07; }
      /* idle glances: every second or three the gaze darts a little off and back, so he never looks frozen */
      if (!action && !walking && !dragging) { if (time > dart.t) { const back = dart.on; dart.on = !back && Math.random() < .75;
          dart.x = dart.on ? (Math.random() - .5) * .14 : 0; dart.y = dart.on ? (Math.random() - .5) * .3 : 0; dart.t = time + (dart.on ? .35 + Math.random() * .6 : 1.2 + Math.random() * 2.4); }
        P.hx += dart.x; P.hy += dart.y; } }
    if (walking && !REDUCE) { const w = Math.sin(time * 9.5); P.lL = w * .6; P.lR = -w * .6; P.aLx = -w * .55; P.aRx = w * .55; P.y = Math.abs(Math.cos(time * 9.5)) * .05; P.rz += w * .035; P.hz -= w * .03; P.ry = w * .08; }
    if (dragging) { const sw = clamp(svx / 1500, -1, 1), up = clamp(-svy / 1500, -1, 1); P.rz = -sw * .35; P.aLx = up * .12 + Math.sin(time * 7) * .06; P.aRx = up * .12 + Math.cos(time * 7) * .06; P.lL = .3 + Math.sin(time * 9) * .25; P.lR = -.2 + Math.cos(time * 9) * .25; P.aLz = (rig && rig.model ? .5 : 1.2) + sw * .18; P.aRz = -(rig && rig.model ? .5 : 1.2) + sw * .18; P.brow = .7; P.tilt = .9; P.smile = -.55; P.mouth = .55; P.y = .05; }
    if (sleeping) { P.hx = .35; P.hy = 0; P.eye = 1; P.mouth = .12 + .08 * Math.sin(time * 1.4); P.tilt = .2; P.aLz = .05; P.aRz = -.05; P.sq = 1 + Math.sin(time * 1.4) * .02; }
    toyPose(P);
    if (action) { const k = (time - action.t0) / action.d; if (k >= 1) action = null; else ACT[action.n].f(k, P); }
    let popS = 1, popY = 0;
    if (pop) { const k = Math.min(1, (time - pop.t0) / pop.d), q = pop.dir > 0 ? k : 1 - k;
      const back = (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);   /* overshoots a little, then settles */
      popS = pop.dir > 0 ? .12 + .88 * back(k) : .12 + .88 * sm(q);
      popY = -Math.sin(Math.PI * k) * charPx * (pop.dir > 0 ? .75 : .45) - 23 * (1 - q);
      P.aLz = 2.3 * bell(k); P.aRz = -2.3 * bell(k); P.lL = .5 * bell(k); P.lR = -.4 * bell(k); P.mouth = .9 * bell(k); P.brow = 1 * bell(k); P.smile = .9 * bell(k); P.sq = 1 + .1 * bell(k);
      if (pop.dir > 0) P.spin = Math.PI * 2 * sm(k);
      if (k >= 1) { const cb = pop.cb; pop = null; if (cb) cb(); } }
    if (time < dizzyUntil && !action) P.hz += Math.sin(time * 9) * .05;
    // blink
    if (time > blinkAt) { blinkT = time; blinkAt = time + 2.5 + Math.random() * 3.5; }
    const bl = blinkT > 0 && time - blinkT < .17 ? Math.sin(Math.PI * (time - blinkT) / .17) : 0;
    /* faces: a quiet smile while you're over him or reading his menu, his mouth moving while he talks */
    if (!sleeping && !dragging && !action && !pop) { if (hovering) { P.smile += .45; P.squint += .15; } else if (panelOpen) P.smile += .25; }
    if (time < talkUntil && !sleeping && !REDUCE) P.mouth = Math.max(P.mouth, .12 + .3 * Math.abs(Math.sin(time * 15) * Math.sin(time * 4.3 + 1)));
    // damped toward the target pose
    if (REDUCE) { const a = Math.min(1, dt * 11); for (const k in P) C[k] += (P[k] - C[k]) * (k === 'spin' ? 1 : a); }
    else { const K = dragging ? 260 : 170, Dm = 2 * Math.sqrt(K) * .62;
      for (const k in P) { if (k === 'spin') { C[k] = P[k]; continue; }
        const st = /^[al]/.test(k) ? .8 : 1;   /* arms and legs a little looser than the body, so they trail it */
        V[k] = (V[k] || 0) + ((P[k] - C[k]) * K * st - (V[k] || 0) * Dm * Math.sqrt(st)) * dt; C[k] += V[k] * dt; } }
    const r = rig;
    r.R.rotation.y = facing + C.spin + C.ry; r.R.rotation.z = C.rz; r.R.position.y = C.y; r.R.scale.set(1 + (1 - C.sq) * .6, C.sq, 1 + (1 - C.sq) * .6);
    if (r.model) {
      /* each arm: the shoulder lifts it out to the side, the elbow folds a high arm up, the way people actually wave;
         a raised arm's swing becomes the hand waving, a low arm's swing is the walk */
      const armPose = (up, fo, ha, raise, swing, o, tw = 0) => {
        raise = Math.max(-.12, raise); const sh = Math.min(raise, 1.75), lift = sm(clamp((raise - 1.1) / 1.3, 0, 1));
        const fz = lift * 1.05;                                      /* a high hand is a bent arm: the forearm folds up */
        up.rotation.set(swing * .6 * (1 - lift), tw, -o * (1.3 - sh));                              /* 1.3: hanging, a little clear of the coat */
        fo.rotation.set(0, -o * (.24 + Math.max(0, -swing) * .4) * (1 - lift), o * (fz + swing * .7 * lift));
        ha.rotation.x = 1.5 * lift; ha.scale.z = 1 - 2 * sm(clamp((lift - .25) / .45, 0, 1));   /* mirrored as it rises, so the thumb points toward his head */ };                   /* a raised hand turns its palm to the screen */
      armPose(r.upL, r.foL, r.haL, C.aLz - .12, C.aLx, -1, C.aLt); armPose(r.upR, r.foR, r.haR, -(C.aRz + .12), C.aRx, 1, -C.aRt);
      r.body.rotation.set(C.tX, C.tY, 0); r.legL.rotation.set(C.lL * .45 - C.tX, -C.tY, 0); r.legR.rotation.set(C.lR * .45 - C.tX, -C.tY, 0); r.head.rotation.set(C.hx * .55, C.hy * .6, C.hz * .7);
    } else { r.torso.rotation.set(C.tX, C.tY, 0); r.armL.rotation.set(C.aLx, 0, C.aLz); r.armR.rotation.set(C.aRx, 0, C.aRz); r.legL.rotation.x = C.lL; r.legR.rotation.x = C.lR; r.head.rotation.set(C.hx, C.hy, C.hz); }
    toyPlace(dt);
    const eo = Math.max(C.eye, bl); r.eyeL.scale.y = r.eyeR.scale.y = Math.max(.08, 1 - eo);
    if (r.face) { const f = r.face, sq = clamp(C.squint + Math.max(0, C.smile) * .3, 0, 1), up = clamp(eo, 0, 1), wk = clamp(Math.max(eo, C.wink), 0, 1);
      f.u.uLid.value.set(Math.max(up, sq * .5), sq, Math.max(wk, sq * .5), sq);   /* his left eye is on screen left */
      const brow = (b, s, raise) => { b.position.y = b.userData.p.y + .0048 * raise; b.position.z = b.userData.p.z - .0014 * Math.max(0, raise); b.rotation.z = C.tilt * .36 * s; };   /* up and back, along the forehead */
      brow(f.brL, 1, C.brow + C.cock - Math.abs(C.tilt) * .15); brow(f.brR, -1, C.brow - Math.abs(C.tilt) * .15);
      const sm2 = clamp(C.smile, -1, 1), op = clamp(C.mouth, 0, 1.2);
      const corner = (b, s) => { b.position.set(b.userData.p.x + s * (.0016 * Math.max(0, sm2) - .0022 * op * (1 - Math.max(0, sm2))), b.userData.p.y + .005 * sm2 - .0012 * op, b.userData.p.z - .001 * Math.abs(sm2)); };
      corner(f.coL, -1); corner(f.coR, 1);
      f.jaw.position.y = f.jaw.userData.p.y - .0048 * op; f.u.uMo.value.set(op, sm2, clamp(C.blush, 0, 1), 0); }
    r.browL.position.y = r.browR.position.y = .15 + C.brow * .04;
    r.mouth.scale.set(1 + C.mouth * .2, 1 + C.mouth * 1.4, 1); r.M.blush.opacity = C.blush * .7;
    // DOM
    el.style.transform = `translate3d(${(pos.x - CW / 2).toFixed(1)}px, ${(pos.y - CH * 3.15 / 3.4 + popY).toFixed(1)}px, 0)${popS !== 1 ? ` scale(${popS.toFixed(3)})` : ''}${pulled ? ` rotate(${pulled[1].toFixed(3)}rad) scale(${pulled[0].toFixed(3)})` : ''}`;   /* feet on pos */
    el.classList.toggle('low', headScreen().y < 80);
    el.classList.toggle('show-btns', !away && !dragging && (hovering || focusInside || time < showBtnsUntil));
    btnHome.hidden = Math.hypot(pos.x - home.x, pos.y - home.y) < 30;
    placePanel(false);
    renderer.render(scene, camera);
  }
  function arrive() {
    const t = travel; travel = null;
    if (t.exit) { away = true; el.style.visibility = 'hidden'; hush(); if (t.cb) t.cb(); return; }
    if (t.hit) { if (t.cb) t.cb(); return; }
    atHome = true; if (t.enter) { if (t.cb) t.cb(); return; }
    if (t.far) { play('land'); say(W.home); }
  }

  /* ---------- enter / exit ---------- */
  function mount() {
    if (ready) return Promise.resolve();
    if (failed) return Promise.reject();
    return loadThree().then((T) => {
      THREE = T;
      const c = D.createElement('canvas'); const gl = c.getContext('webgl2') || c.getContext('webgl'); if (!gl) throw new Error('no webgl');
      renderer = new THREE.WebGLRenderer({ canvas: c, context: gl, alpha: true, antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(30, 1.6 / 1.45, .1, 50);
      const d = 1.7 / Math.tan(15 * Math.PI / 180); camera.position.set(0, 1.45, d); camera.lookAt(0, 1.45, 0);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x445066, .75)); const sun = new THREE.DirectionalLight(0xffffff, .8); sun.position.set(2, 4, 5); scene.add(sun);
      const rim = new THREE.DirectionalLight(0x8fa6ff, .45); rim.position.set(-3, 2, -3); scene.add(rim);
      return loadModel().catch(() => makeRig()).then((r) => { rig = r; scene.add(rig.R); el.classList.toggle('mo', !!rig.model);
        cvBox.appendChild(c); layout(); bindInput(); ready = true; requestAnimationFrame(frame); });
    }).catch((e) => { failed = true; throw e; });
  }
  function popOut(openTips) {
    launcher.classList.add('busy');
    return mount().then(() => {
      launcher.classList.remove('busy'); setLauncher(false);
      away = false; el.style.visibility = 'visible'; layout(); el.style.transformOrigin = `50% ${(3.15 / 3.4 * 100).toFixed(2)}%`;
      pos.x = pos.tx = home.x; pos.y = pos.ty = home.y; travel = null; atHome = true; action = null; sleeping = false;
      const done = () => { leaving = false; play('land'); say(W.hi, 1800); lastActive = time; nextIdle = time + 10; burst(false); if (openTips) setTimeout(() => { if (!away && !seekGo && !travel) setPanel(true); }, REDUCE ? 200 : 700); };
      if (REDUCE) done(); else { pop = { t0: time, d: .85, dir: 1, cb: done }; }
    }).catch(() => { launcher.classList.remove('busy'); setLauncher(false); fallbackPanel(); });
  }
  function fallbackPanel() { fillPanel(); panel.style.left = 'auto'; panel.style.top = 'auto'; panel.style[AR ? 'left' : 'right'] = '18px'; panel.style.bottom = '18px'; panel.classList.add('on'); panel.removeAttribute('inert'); panelOpen = true; }
  let leaving = false;
  function closeGuide() { retreat(true); }
  /* back into the circle: when closed (wave, "see you", focus moves to the button) or after 15 s alone (a line, no focus move) */
  function retreat(closed) {
    if (leaving) return; leaving = true;
    store.set(K_TIPS, null); setPanel(false);
    const back = () => { leaving = false; away = true; el.style.visibility = 'hidden'; hush(); setLauncher(true); if (closed) launcher.focus({ preventScroll: true }); };
    if (!ready || failed) { leaving = false; panel.classList.remove('on'); panelOpen = false; setLauncher(true); launcher.focus({ preventScroll: true }); return; }
    if (closed) { play('wave'); say(W.bye, 1300); } else { play('watch'); setTimeout(() => { if (leaving) say(W.idle, 2300); }, REDUCE ? 0 : 1650); }
    setTimeout(() => { hush(); if (REDUCE) { back(); return; }
      /* walk home first if he was dragged away, then hop into the circle */
      const hop = () => { action = null; pop = { t0: time, d: .6, dir: -1, cb: back }; };
      if (Math.hypot(pos.x - home.x, pos.y - home.y) > 8) { travel = { x: home.x, y: home.y, cb: hop, enter: true }; } else hop(); }, REDUCE ? 100 : (closed ? 900 : 4100));
  }
  function bringBack() { popOut(true).then(() => setTimeout(() => hitBody && !away && hitBody.focus({ preventScroll: true }), 900)); }

  /* ---------- start: the round "i" button settles into the corner; he only appears when it's clicked ---------- */
  function init() { build(); setTimeout(() => { setLauncher(true); launcher.classList.add('hint'); }, 900); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
  /* Cmd+K (Ctrl+K elsewhere) wakes the guide: he comes back if he is away, and his panel opens if he is here */
  addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); e.stopPropagation(); window.KGuide.open(); } }, true);
  window.KGuide = { open: () => { if (ready && !away) setPanel(true); else bringBack(); }, close: closeGuide, active: () => ready && !away && !leaving, find: HOME ? (q) => find(q).filter((h) => !h.only) : null };   /* find: the top bar's search (topsearch.js) uses the same index */
  void K_CLOSED;
})();

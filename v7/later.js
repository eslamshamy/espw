/* What most visitors never open is fetched only when they do: the site guide with his answers and the destroy game, the maze and the stack.
   The page names those files in <script type="text/plain" data-later="name" src="…">: a browser leaves that type alone, and the build still gives
   each one its version. KLater('guide') brings a name's files in, in their order, once. The round button in the corner stands here on its own;
   guide.js takes it over when it arrives. */
(function () {
  'use strict';
  const D = document, AR = D.documentElement.lang === 'ar', got = {};
  const one = (src) => new Promise((ok, no) => { const s = D.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = no; D.head.append(s); });
  const KLater = window.KLater = (name) => got[name] || (got[name] = Promise.all([...D.querySelectorAll(`script[data-later="${name}"]`)].map((s) => one(s.src))).catch((e) => { delete got[name]; throw e; }));

  if (!D.querySelector('script[data-later="guide"]')) return;
  const b = D.createElement('button'), pre = () => { KLater('guide').catch(() => {}); };
  b.type = 'button'; b.className = 'kg-launch'; b.tabIndex = -1; b.setAttribute('aria-label', AR ? 'افتح دليل الموقع' : 'Open the site guide');
  b.innerHTML = `<i class="kg-hand" aria-hidden="true">👋🏼</i><span class="kg-tip" aria-hidden="true">${AR ? 'دليل الموقع' : 'Site guide'} <kbd>${/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl '}K</kbd></span>`;
  D.body.append(b);
  const open = () => { if (b.classList.contains('busy')) return; b.classList.add('busy'); b.classList.remove('hint');
    KLater('guide').then(() => { removeEventListener('keydown', key, true); window.KGuide.open(); }, () => b.classList.remove('busy')); };
  const key = (e) => { if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k' && !window.KGuide) { e.preventDefault(); e.stopPropagation(); open(); } };
  /* guide.js puts its own listener on the button; until then this one answers */
  b.addEventListener('click', (e) => { if (window.KGuide) return; e.stopImmediatePropagation(); open(); });
  b.addEventListener('pointerenter', pre, { once: true }); b.addEventListener('focus', pre, { once: true }); addEventListener('keydown', key, true);
  setTimeout(() => { b.classList.add('on', 'hint'); b.tabIndex = 0; }, 900);
})();

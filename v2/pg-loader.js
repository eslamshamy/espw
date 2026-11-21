/* The playground (60 KB of code, plus 3D when you open the phone) is loaded the first time someone opens it, not with the page. */
(() => { const tab = document.getElementById('pgTab'); if (!tab) return;
  const q = (document.currentScript && document.currentScript.src.split('?')[1]) || ''; let state = 0;
  tab.addEventListener('click', e => { if (state === 2) return; e.stopImmediatePropagation(); if (state === 1) return; state = 1;
    const s = document.createElement('script'); s.src = 'playground.js' + (q ? '?' + q : '');
    s.onload = () => { state = 2; tab.click(); }; s.onerror = () => { state = 0; }; document.head.appendChild(s); }, true); })();

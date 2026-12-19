/* The toys (about 170 KB of code, plus 3D when the phone opens) load the first time someone opens them, not with the room.
   Opened by the "Toys" button, or by #toys in the address. */
(() => { const tab = document.getElementById('toyTab'); if (!tab) return; let state = 0;
  tab.addEventListener('click', (e) => { if (state === 2) return; e.stopImmediatePropagation(); if (state === 1) return; state = 1;
    const s = document.createElement('script'); s.src = 'toys.js?v=1';
    s.onload = () => { state = 2; tab.click(); }; s.onerror = () => { state = 0; }; document.head.appendChild(s); }, true);
  if (location.hash === '#toys') addEventListener('load', () => tab.click()); })();

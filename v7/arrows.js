/* One arrow for the whole site. Arrows written as text in links and buttons (→ ← ↑ ↓ ↗ ↖ ↘ ↙ in the markup, the scripts and
   i18n.js) are swapped for a drawn arrow: a thin rounded shaft and head, turned to point the same way. On hover it slides out
   in its own direction and comes back in from behind. A download link's ↓ lands on a small tray. Arrows in keyboard hints
   ("← → to move") are text in paragraphs, not links, and stay as they are. New content (search results, the guide, a language
   switch) is swapped as it arrives. Styles in topsearch.css (.ka), which the home and case pages both load. */
(() => {
const DIR = { '→': [0, 1, 0], '↘': [45, .71, .71], '↓': [90, 0, 1], '↙': [135, -.71, .71], '←': [180, -1, 0], '↖': [-135, -.71, -.71], '↑': [-90, 0, -1], '↗': [-45, .71, -.71] };
const RX = /[→↘↓↙←↖↑↗]/, HOST = 'a, button, [role=option], .wl-go, .c-top', SKIP = '#pg, kbd, script, style, textarea, input, .ka';

const draw = (ch, dl) => {
  const [a, dx, dy] = DIR[ch], s = document.createElement('span');
  s.className = 'ka' + (dl ? ' ka-dl' : ''); s.setAttribute('aria-hidden', 'true');
  s.style.cssText = `--dx:${dx};--dy:${dy}`;
  s.innerHTML = dl
    ? '<svg viewBox="0 0 16 16"><g class="m"><path d="M8 2.2v7.6M4.6 6.6 8 10l3.4-3.4"/></g><path d="M3.2 13.6h9.6"/></svg>'
    : `<svg viewBox="0 0 16 16"><g class="m"><path style="transform:rotate(${a}deg);transform-origin:8px 8px" d="M2.6 8h10.6M8.9 3.7 13.2 8l-4.3 4.3"/></g></svg>`;
  return s;
};

const fix = (t) => {
  const v = t.nodeValue; if (!v || !RX.test(v)) return;
  const p = t.parentElement; if (!p || p.closest(SKIP)) return;
  const host = p.closest(HOST); if (!host) return;
  /* only an arrow standing on its own or at either end of the words, never one inside a sentence */
  const m = v.match(/^(\s*)([→↘↓↙←↖↑↗])(\s*)$/) || v.match(/^([\s\S]*?\s)([→↘↓↙←↖↑↗])(\s*)$/) || v.match(/^(\s*)([→↘↓↙←↖↑↗])(\s[\s\S]*)$/);
  if (!m) return;
  const dl = m[2] === '↓' && host.matches('a[download]');
  const f = document.createDocumentFragment();
  if (m[1]) f.append(m[1]); f.append(draw(m[2], dl)); if (m[3]) f.append(m[3]);
  t.replaceWith(f);
};
const walk = (root) => {
  if (root.nodeType === 3) return fix(root);
  if (root.nodeType !== 1 || root.closest?.(SKIP)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) if (RX.test(n.nodeValue)) list.push(n);
  list.forEach(fix);
};

walk(document.body);
new MutationObserver((ms) => { for (const m of ms) {
  if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(walk);
} }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();

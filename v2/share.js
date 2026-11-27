/* Share menu for articles and projects: LinkedIn, X, WhatsApp, Facebook, e-mail, copy link. Plain links, nothing is loaded from those sites until one is clicked.
   On phones the system share sheet opens instead. window.openShare(button, { url, title, copied, label, copy }) */
(() => {
  let pop = null, from = null;
  const close = () => { if (pop) { pop.remove(); pop = null; from = null; } };
  window.openShare = (btn, o) => {
    if (pop && from === btn) return close(); close();
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { navigator.share({ title: o.title, url: o.url }).catch(() => {}); return; }
    const u = encodeURIComponent(o.url), t = encodeURIComponent(o.title), rtl = document.documentElement.dir === 'rtl';
    const L = [['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`], ['X', `https://twitter.com/intent/tweet?url=${u}&text=${t}`],
      ['WhatsApp', `https://wa.me/?text=${t}%20${u}`], ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`], [o.email, `mailto:?subject=${t}&body=${u}`]];
    pop = document.createElement('div'); pop.className = 'sh-pop mono'; pop.setAttribute('role', 'menu'); from = btn;
    pop.innerHTML = L.map(([n, h]) => `<a role="menuitem" href="${h}" target="_blank" rel="noopener noreferrer">${n}</a>`).join('') + `<button type="button" role="menuitem" data-copy>${o.copy}</button>`;
    document.body.appendChild(pop);
    const r = btn.getBoundingClientRect(), w = pop.offsetWidth;
    pop.style.top = Math.min(innerHeight - pop.offsetHeight - 10, r.bottom + 8) + 'px';
    pop.style.left = Math.max(10, Math.min(innerWidth - w - 10, rtl ? r.left : r.right - w)) + 'px';
    pop.querySelector('[data-copy]').addEventListener('click', async e => { const b = e.currentTarget;
      try { await navigator.clipboard.writeText(o.url); b.textContent = o.copied; setTimeout(close, 900); } catch (er) { prompt('', o.url); close(); } });
    pop.addEventListener('click', e => { if (e.target.closest('a')) setTimeout(close, 50); });
  };
  document.addEventListener('click', e => { if (pop && !pop.contains(e.target) && !e.target.closest('#rdShare, #csShare')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); }, true);
  addEventListener('scroll', close, { passive: true, capture: true }); addEventListener('resize', close);
})();

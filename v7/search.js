/* Search: projects, articles, experience and the page sections, in English and Arabic. The list (search.json, made by the build) is fetched the first
   time the box is opened. Open it with the magnifier, Ctrl/Cmd + E, or "/". Arrow keys move, Enter opens, Esc closes. */
(() => {
  const root = document.documentElement, rtl = () => root.dir === 'rtl', ar = () => root.lang === 'ar';
  const T = k => ((typeof I18N !== 'undefined' && I18N[ar() ? 'ar' : 'en']) || {})[k] || '';
  const norm = s => (s || '').toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  let data = null, loading = null, ov = null, input, res, hint, sel = 0, shown = [], last = null;
  const ICON = '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5 14 14"/></svg>';
  const load = () => loading || (loading = fetch(new URL('search.json', document.querySelector('base') ? document.baseURI : location.origin + '/').href)
    .then(r => r.json()).then(d => { d.forEach(e => { e.h = norm(e.n.join(' ') + ' ' + e.s.join(' ')); e.hx = norm(e.x); }); data = d; }).catch(() => { data = []; }));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const href = e => { const pre = ar() ? '/ar/' : '/';
    if (e.u[0] === '#') return document.getElementById(e.u.slice(1)) ? e.u : pre + e.u;
    return (e.t === 'a' && !e.ar ? '/' : pre) + e.u; };
  const mark = (text, toks) => { let s = esc(text); toks.forEach(t => { if (!t) return; try { s = s.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); } catch (e) {} }); return s; };
  function find(q) {
    const toks = norm(q).split(/\s+/).filter(Boolean); if (!toks.length) return { toks, out: data.filter(e => e.t === 's') };
    const out = [];
    data.forEach(e => { let sc = 0; for (const t of toks) { const i = e.h.indexOf(t); if (i >= 0) sc += 10 + (i === 0 || e.h[i - 1] === ' ' ? 6 : 0); else if (e.hx.includes(t)) sc += 1; else return; }
      out.push([sc, e]); });
    out.sort((a, b) => b[0] - a[0]); return { toks, out: out.map(o => o[1]) };
  }
  const GROUPS = [['p', 'sP'], ['a', 'sA'], ['e', 'sE'], ['s', 'sS']];
  function paint() {
    if (!data) return; const { toks, out } = find(input.value); shown = []; let html = '';
    GROUPS.forEach(([t, k]) => { const g = out.filter(e => e.t === t).slice(0, 6); if (!g.length) return;
      html += `<p class="sr-g mono">${esc(T(k))}</p>` + g.map(e => { const i = shown.push(e) - 1, n = e.n[ar() ? 1 : 0] || e.n[0], s = e.s[ar() ? 1 : 0] || e.s[0];
        return `<a class="sr-it" role="option" data-i="${i}" href="${esc(href(e))}"><b>${mark(n, toks)}</b>${s ? `<span>${mark(s, toks)}</span>` : ''}</a>`; }).join(''); });
    res.innerHTML = html || `<p class="sr-none">${esc(T('sNone'))}</p>`; sel = 0; mark2();
  }
  const mark2 = () => { [...res.querySelectorAll('.sr-it')].forEach((a, i) => { a.classList.toggle('on', i === sel); a.setAttribute('aria-selected', i === sel); if (i === sel) a.scrollIntoView({ block: 'nearest' }); }); };
  function build() {
    ov = document.createElement('div'); ov.id = 'srch'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `<div class="sr-bg"></div><div class="sr-box"><div class="sr-in">${ICON}<input type="search" autocomplete="off" spellcheck="false"><kbd class="mono">Esc</kbd></div><div class="sr-res" role="listbox"></div><p class="sr-hint mono"></p></div>`;
    document.body.appendChild(ov); input = ov.querySelector('input'); res = ov.querySelector('.sr-res'); hint = ov.querySelector('.sr-hint');
    ov.querySelector('.sr-bg').addEventListener('click', close); input.addEventListener('input', paint);
    res.addEventListener('click', e => { if (e.target.closest('.sr-it')) setTimeout(close, 30); });
    res.addEventListener('mousemove', e => { const a = e.target.closest('.sr-it'); if (a && +a.dataset.i !== sel) { sel = +a.dataset.i; mark2(); } });
    ov.addEventListener('keydown', e => { if (ov.hidden) return; e.stopPropagation(); const n = shown.length;
      if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'ArrowDown') { e.preventDefault(); sel = n ? (sel + 1) % n : 0; mark2(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = n ? (sel + n - 1) % n : 0; mark2(); }
      else if (e.key === 'Enter') { const a = res.querySelectorAll('.sr-it')[sel]; if (a) { e.preventDefault(); a.click(); } } });
  }
  function open() {
    if (!ov) build(); if (!ov.hidden) return; last = document.activeElement; input.placeholder = T('sPh'); hint.textContent = T('sHint'); ov.setAttribute('aria-label', T('sBtn'));
    ov.hidden = false; document.body.classList.add('searching'); input.value = ''; input.focus(); res.innerHTML = ''; load().then(paint);
  }
  function close() { if (!ov || ov.hidden) return; ov.hidden = true; input.blur(); document.body.classList.remove('searching'); if (last && last.focus) last.focus(); }
  const lang = document.getElementById('lang');
  if (lang && lang.parentNode) { const b = document.createElement('button'); b.id = 'search'; b.type = 'button'; b.innerHTML = ICON; b.setAttribute('aria-label', T('sBtn')); lang.parentNode.insertBefore(b, lang);
    b.addEventListener('click', open); document.addEventListener('langchange', () => b.setAttribute('aria-label', T('sBtn')));
    const vn = document.getElementById('vnav');   /* on the home page the magnifier also sits inside the pill, after Contact, behind a thin divider */
    if (vn) { const n = document.createElement('button'); n.type = 'button'; n.className = 'vnav-search'; n.innerHTML = ICON; n.setAttribute('aria-label', T('sBtn')); vn.appendChild(n);
      n.addEventListener('click', open); document.addEventListener('langchange', () => n.setAttribute('aria-label', T('sBtn'))); } }
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'e') { e.preventDefault(); ov && !ov.hidden ? close() : open(); return; }
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !(e.target.closest && e.target.closest('input, textarea, select, [contenteditable=true]'))) { e.preventDefault(); open(); } });
  window.openSearch = open;
})();

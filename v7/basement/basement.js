/* The basement: the Pocket room, the isometric Studio, the Crit Night arcade and the television, under the About page.
   You come down through the hatch at the foot of About and go back up the stairs, top left. */
(function () {
  'use strict';
  const D = document, $ = (s, r = D) => r.querySelector(s);
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const AR = new URLSearchParams(location.search).get('l') === 'ar';
  const UP = AR ? '../ar/#about' : '../#about';
  /* every project the rooms open has its own case study upstairs */
  const CASE = { 'Explore Imet': 'imet', 'Bahrain Pavilion': 'bahrain-pavilion', 'The Bauhausifier': 'bauhausifier', 'AI Memory Box': 'memory-box',
    'Holodeck Dessau': 'holodeck-dessau', DESSCOVER: 'desscover', 'Biomorphic Shell': 'biomorphic-shell', 'Parametric Pottery': 'parametric-pottery', EONS: 'eons',
    'The Fine Line': 'fine-line', Murrine: 'murrine', 'New Hope': 'new-hope', 'Sakhir Oasis': 'sakhir-oasis', 'Mosque of Unity': 'mosque-of-unity' };

  /* the toys panel keeps its own language, set by ?l=ar like the links on this page */
  if (AR) { const t = $('#toy'); if (t) { t.lang = 'ar'; t.dir = 'rtl'; t.querySelector('h2').textContent = 'ألعاب'; } }
  const up = $('#bmUp'); up.href = UP; if (AR) up.querySelector('span').textContent = 'إلى الأعلى';
  /* leaving: the light goes out first, then the page changes */
  const leave = (href) => { if (REDUCE) { location.href = href; return; } D.body.classList.add('bm-out'); setTimeout(() => { location.href = href; }, 420); };
  up.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); leave(UP); });
  addEventListener('pageshow', (e) => { if (e.persisted) D.body.classList.remove('bm-out'); });
  const open = (i) => { const p = window.DATA.projects[i], id = p && CASE[p.t]; if (id) leave((AR ? '../ar/work/' : '../work/') + id + '/'); };

  /* the title types itself in, the way it does on the floor above */
  const GLYPHS = 'ABCDEFGHJKLMNPRSTUVXYZ0123456789#+=*';
  function scramble(el, fresh) {
    if (!el) return; if (fresh) el.dataset.text = el.textContent; const final = el.dataset.text || (el.dataset.text = el.textContent);
    if (REDUCE) { el.textContent = final; return; } let f = 0; const total = 22; cancelAnimationFrame(el._raf);
    const step = () => { f++; el.textContent = [...final].map((ch, i) => (ch === ' ' ? ' ' : f / total > i / final.length + 0.15 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
      if (f < total + 6) el._raf = requestAnimationFrame(step); else el.textContent = final; };
    step(); }
  const glitch = (el) => { if (!el) return; el.classList.remove('bm-hit'); void el.offsetWidth; el.classList.add('bm-hit'); scramble(el); };

  /* the two rooms */
  const PG = window.Playground, PK = window.Pocket, PKU = window.PocketUI, pgEl = $('#playground');
  PG.scramble = scramble; PG.glitch = glitch; PG.onOpen = open; PG.init($('#pg'), $('#pgLabels'));
  PK.init($('#pk')); PKU.open = open; PKU.init(pgEl);
  function mode(m, quiet) {
    pgEl.dataset.mode = m; try { localStorage.setItem('pg-mode', m); } catch (e) {}
    pgEl.querySelectorAll('.pg-mode button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === m));
    $('#pgCount').textContent = m === 'pocket' ? '07 stations' : '05 stations';
    if (m === 'pocket') { PG.leave(); PK.enter(); PKU.enter(); } else { PK.leave(); PKU.closeAll(); PG.enter(); }
    if (!quiet) glitch($('#playground .board-title'));
  }
  try { const m = localStorage.getItem('pg-mode'); if (m === 'studio' || m === 'pocket') pgEl.dataset.mode = m; } catch (e) {}
  pgEl.querySelector('.pg-mode').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m === 'toys') { $('#toyTab').click(); return; }   /* the toys open over the room; they are not a third room */
    if (b.dataset.m !== pgEl.dataset.mode) mode(b.dataset.m); });

  /* the arcade in the corner: #arcade */
  const ARC = window.Arcade; ARC.init($('#arc'));
  const snd = $('#arSound'); ARC.onSound = (on) => { snd.textContent = on ? 'Sound on · M' : 'Sound off · M'; };
  snd.addEventListener('click', () => { ARC.toggleSound(); snd.blur(); });
  D.querySelectorAll('.ar-pad button').forEach((b) => { const k = b.dataset.k;
    const dn = (e) => { e.preventDefault(); ARC.press(k, true); b.classList.add('on'); }, upk = (e) => { e.preventDefault(); ARC.press(k, false); b.classList.remove('on'); };
    b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', upk); b.addEventListener('pointerleave', upk); b.addEventListener('pointercancel', upk); });

  /* the television: #race */
  const RC = window.Race, home = () => { location.hash = ''; }; RC.init($('#rc'), $('#rcGlow')); RC.onExit = home;
  const rs = $('#rcSound'), say = (en, ar) => (AR ? ar : en); RC.onSound = (on) => { rs.textContent = on ? say('Sound on', 'الصوت يعمل') : say('Sound off', 'الصوت مغلق'); rs.setAttribute('aria-pressed', on); }; RC.onSound(false);
  rs.addEventListener('click', () => { RC.toggleSound(); rs.blur(); });
  RC.onMode = (m) => { $('#race').dataset.mode = m; }; $('#rcPause').addEventListener('click', RC.back);
  $('#rcPower').addEventListener('click', () => { RC.leave(); setTimeout(home, REDUCE ? 0 : 460); });
  D.querySelectorAll('#rcPad [data-k]').forEach((b) => { const k = b.dataset.k, dn = (e) => { e.preventDefault(); RC.press(k, true); b.classList.add('on'); }, upk = () => { if (!b.classList.contains('on')) return; RC.press(k, false); b.classList.remove('on'); };
    b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', upk); b.addEventListener('pointerleave', upk); b.addEventListener('pointercancel', upk); b.addEventListener('contextmenu', (e) => e.preventDefault()); });
  if (AR) { const R = $('#race'); R.setAttribute('aria-label', 'التلفاز: سباق ديساو'); R.querySelector('.board-title').textContent = 'التلفاز'; R.querySelector('.bm-back').textContent = 'العودة إلى الغرفة →'; $('#rcPause').textContent = 'إيقاف';
    R.querySelector('[data-k=B]').textContent = 'انزلاق'; R.querySelector('[data-k=D]').textContent = 'فرامل'; const k = $('#rcKeys'); k.dir = 'rtl'; k.innerHTML = [['↑', 'قيادة'], ['← →', 'توجيه'], ['↓', 'فرامل'], ['Space', 'انزلاق'], ['Enter', 'بدء'], ['Esc', 'إيقاف مؤقت'], ['M', 'الصوت']].map(([a, b]) => `<span><b>${a}</b> ${b}</span>`).join(''); }

  let view = '';
  function route() {
    const v = location.hash === '#arcade' ? 'arcade' : location.hash === '#race' ? 'race' : 'playground'; if (v === view) return; view = v; D.body.dataset.view = v;
    if (v !== 'race') RC.leave(true);
    if (v === 'race') { PG.leave(); PK.leave(); PKU.closeAll(); ARC.leave(); RC.enter(); if (!AR) glitch($('#race .board-title')); }
    else if (v === 'arcade') { PG.leave(); PK.leave(); PKU.closeAll(); ARC.enter(); glitch($('#arcade .board-title')); }
    else { ARC.leave(); mode(pgEl.dataset.mode, true); glitch($('#playground .board-title')); }
  }
  addEventListener('hashchange', route); route();

  addEventListener('keydown', (e) => {
    if (D.body.classList.contains('toy')) return;                    /* the toys take their own keys, Esc closes them */
    if (e.altKey || e.ctrlKey || e.metaKey || (e.target.matches && e.target.matches('input,textarea'))) return;
    if (view === 'arcade' || view === 'race') return;                /* the cabinet and the television take their own keys */
    if (pgEl.dataset.mode === 'pocket' && PKU.key(e.key)) { e.preventDefault(); return; }
    if (pgEl.dataset.mode === 'studio' && PG.key(e.key)) { e.preventDefault(); return; }
    if (e.key === 'Escape') leave(UP);
  });
  /* you arrive at the foot of the stairs: the light comes up */
  /* down the stairs from the hatch (hatch.js), the bulb flickers on; any other way in, the light just comes up */
  let down = false; try { down = sessionStorage.getItem('k-down') === '1'; sessionStorage.removeItem('k-down'); } catch (e) { /* the light just comes up */ }
  requestAnimationFrame(() => requestAnimationFrame(() => { if (down) D.body.classList.add('bm-flick'); D.body.classList.remove('bm-in'); }));
})();

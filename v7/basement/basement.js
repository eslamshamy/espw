/* The basement: the sand room (room.js) and what is dug out of it: Crit Night in the cabinet (#arcade), Dessau GP on the television (#race), the 3310 (#phone),
   the flat behind the door (#flat), Particle Writer (#writer), Kandinsky's Canvas (#canvas), Form Memory (#memory) and Rings Runner (#rings). You come down through the hatch at the foot of About and go back up the stairs, top left. */
(function () {
  'use strict';
  const D = document, $ = (s, r = D) => r.querySelector(s);
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const AR = new URLSearchParams(location.search).get('l') === 'ar';
  const UP = AR ? '../ar/#about' : '../#about';
  /* the toys panel keeps its own language, set by ?l=ar like the links on this page */
  if (AR) { const t = $('#toy'); if (t) { t.lang = 'ar'; t.dir = 'rtl'; t.querySelector('h2').textContent = 'ألعاب'; } }
  const up = $('#bmUp'); up.href = UP; if (AR) up.setAttribute('aria-label', 'العودة إلى الأعلى');
  /* leaving: the light goes out first, then the page changes */
  const leave = (href) => { if (REDUCE) { location.href = href; return; } D.body.classList.add('bm-out'); setTimeout(() => { location.href = href; }, 420); };
  up.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); leave(UP); });
  addEventListener('pageshow', (e) => { if (e.persisted) D.body.classList.remove('bm-out'); });
  let view = '';
  const home = () => { location.hash = ''; };
  /* the room */
  const RM = window.Room, things = [...D.querySelectorAll('.thing')], TOUCH = matchMedia('(hover: none)').matches;
  if (AR) { const top = $('#bmTop'), rm = $('#room'); [top, rm].forEach((x) => { x.lang = 'ar'; x.dir = 'rtl'; }); $('#bmT').textContent = 'القبو'; $('#bmS').textContent = 'حيث ينتهي الرمل'; $('#things').setAttribute('aria-label', 'أشياء في الرمل');
    [['Crit Night', 'قاتل حتى الصباح قبل موعد التقييم'], ['الكاتب الآلي', 'اكتب، وستشكّل النقاط كلماتك'], ['لوحة كاندينسكي', 'ضع الأشكال واحتفظ باللوحة'], ['سباق ديساو', 'لفة حول المدينة على التلفاز القديم'], ['عدّاء الحلقات', 'تفادَ الأشكال واجمع الحلقات'], ['هاتف 3310', 'الثعبان وعدّاء، ويمكن تفكيكه'], ['شقتي', 'الباب مفتوح. انتبه للقطة'], ['ذاكرة الأشكال', 'راقب الترتيب ثم كرّره']].forEach(([t, d], i) => { things[i].querySelector('b').textContent = t; things[i].querySelector('small').textContent = d; }); }
  $('#rmHint').textContent = AR ? (TOUCH ? 'المس شيئًا لتخرجه من الرمل.' : 'مؤشرك هو المصباح. أخرج شيئًا من الرمل.') : TOUCH ? 'Tap something to dig it out.' : 'Your pointer is the lamp. Dig something out.';
  things.forEach((a, i) => a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); D.body.classList.add('bm-go'); RM.go(i, () => { location.hash = RM.ids[i]; }); }));

  /* six of the things open the toys panel (toys.js, loaded the first time): which edition, and which of the four in the first one */
  const TOY = { writer: [1, 0], canvas: [1, 1], memory: [1, 2], rings: [1, 3], phone: [2], flat: [3] }, tab = $('#toyTab'), isToy = () => D.body.classList.contains('toy');
  const toyOpen = (v) => { const [n, x] = TOY[v], P = $('#toy'); try { localStorage.setItem('pgv', String(n)); } catch (e) { /* it opens on its first page */ } P.dataset.v = n; if (x == null) delete P.dataset.x; else P.dataset.x = x; P.querySelector('h2').textContent = things[RM.ids.indexOf(v)].querySelector('b').textContent; $(`#toyVer [data-v="${n}"]`).click(); if (!isToy()) tab.click(); };
  let wasToy = false; new MutationObserver(() => { const n = isToy(); if (wasToy && !n && TOY[view]) home(); wasToy = n; }).observe(D.body, { attributes: true, attributeFilter: ['class'] });

  /* the arcade in the corner: #arcade */
  const ARC = window.Arcade; ARC.init($('#arc'));
  const snd = $('#arSound'); ARC.onSound = (on) => { snd.textContent = on ? 'Sound on · M' : 'Sound off · M'; };
  snd.addEventListener('click', () => { ARC.toggleSound(); snd.blur(); });
  D.querySelectorAll('.ar-pad button').forEach((b) => { const k = b.dataset.k;
    const dn = (e) => { e.preventDefault(); ARC.press(k, true); b.classList.add('on'); }, upk = (e) => { e.preventDefault(); ARC.press(k, false); b.classList.remove('on'); };
    b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', upk); b.addEventListener('pointerleave', upk); b.addEventListener('pointercancel', upk); });

  /* the television: #race */
  const RC = window.Race; RC.init($('#rc'), $('#rcGlow')); RC.onExit = home;
  const rs = $('#rcSound'), say = (en, ar) => (AR ? ar : en); RC.onSound = (on) => { rs.textContent = on ? say('Sound on', 'الصوت يعمل') : say('Sound off', 'الصوت مغلق'); rs.setAttribute('aria-pressed', on); }; RC.onSound(false);
  rs.addEventListener('click', () => { RC.toggleSound(); rs.blur(); });
  RC.onMode = (m) => { $('#race').dataset.mode = m; }; $('#rcPause').addEventListener('click', RC.back);
  $('#rcPower').addEventListener('click', () => { RC.leave(); setTimeout(home, REDUCE ? 0 : 460); });
  D.querySelectorAll('#rcPad [data-k]').forEach((b) => { const k = b.dataset.k, dn = (e) => { e.preventDefault(); RC.press(k, true); b.classList.add('on'); }, upk = () => { if (!b.classList.contains('on')) return; RC.press(k, false); b.classList.remove('on'); };
    b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', upk); b.addEventListener('pointerleave', upk); b.addEventListener('pointercancel', upk); b.addEventListener('contextmenu', (e) => e.preventDefault()); });
  if (AR) { const R = $('#race'); R.setAttribute('aria-label', 'التلفاز: سباق ديساو'); R.querySelector('.board-title').textContent = 'سباق ديساو'; R.lang = 'ar'; D.querySelectorAll('.bm-back').forEach((x) => { x.textContent = 'العودة إلى الغرفة'; }); $('#rcPause').textContent = 'إيقاف';
    R.querySelector('[data-k=B]').textContent = 'انزلاق'; R.querySelector('[data-k=D]').textContent = 'فرامل'; const k = $('#rcKeys'); k.dir = 'rtl'; k.innerHTML = [['↑', 'قيادة'], ['← →', 'توجيه'], ['↓', 'فرامل'], ['Space', 'انزلاق'], ['Enter', 'بدء'], ['Esc', 'إيقاف مؤقت'], ['M', 'الصوت']].map(([a, b]) => `<span><b>${a}</b> ${b}</span>`).join(''); }

  function route() {
    const h = location.hash.slice(1).replace(/^toys$/, 'writer'), v = h === 'arcade' || h === 'race' || TOY[h] ? h : 'room', was = view; if (v === view) return; view = v; D.body.dataset.view = TOY[v] ? 'toy' : v; D.body.classList.remove('bm-go');
    if (v !== 'race') RC.leave(true); if (v !== 'arcade') ARC.leave(); if (!TOY[v] && isToy()) $('#toyClose').click();
    if (v === 'room') { RM.enter(was); const i = RM.ids.indexOf(was); if (i >= 0) things[i].focus({ preventScroll: true }); } else { RM.leave(); if (v === 'race') RC.enter(); else if (v === 'arcade') ARC.enter(); else toyOpen(v); }
  }
  RM.init($('#rm'), things);
  addEventListener('hashchange', route); route();

  addEventListener('keydown', (e) => {
    if (D.body.classList.contains('toy')) return;                    /* the toys take their own keys, Esc closes them */
    if (e.altKey || e.ctrlKey || e.metaKey || (e.target.matches && e.target.matches('input,textarea'))) return;
    if (view !== 'room') return;                                     /* each game takes its own keys */
    if (/^Arrow(Left|Right)$/.test(e.key)) { const i = things.indexOf(D.activeElement), d = (e.key === 'ArrowRight') ? 1 : -1; things[i < 0 ? (d > 0 ? 0 : things.length - 1) : (i + d + things.length) % things.length].focus(); e.preventDefault(); return; }
    if (e.key === 'Escape') leave(UP);
  });
  /* you arrive at the foot of the stairs: the light comes up */
  /* down the stairs from the hatch (hatch.js), the bulb flickers on; any other way in, the light just comes up */
  let down = false; try { const d = sessionStorage.getItem('k-down'); down = d === '1'; if (d === 'fall' && view === 'room') Room.fall(); /* through the hole in the void's sand (void.js) */ sessionStorage.removeItem('k-down'); } catch (e) { /* the light just comes up */ }
  requestAnimationFrame(() => requestAnimationFrame(() => { if (down) D.body.classList.add('bm-flick'); D.body.classList.remove('bm-in'); }));
})();

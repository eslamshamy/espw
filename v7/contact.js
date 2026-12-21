/* The contact section at the end of the page (after the v3 site). With no form service set up (config.js: SITE.formEndpoint) it
   opens the visitor's mail app with everything filled in; with one, it posts there and falls back to the mail app if that fails.
   A hidden field catches bots, nobody writes a message in four seconds, and one message goes out every 30 seconds. */
(function () {
  'use strict';
  const D = document, form = D.getElementById('cf'); if (!form) return;
  const AR = D.documentElement.lang === 'ar', L = (typeof I18N !== 'undefined' && I18N[AR ? 'ar' : 'en']) || {}, T = (k) => L[k] || '';
  const EMAIL = ['info', 'eslamshamy.com'].join('@'), URL = (window.SITE && SITE.formEndpoint) || '', t0 = performance.now();
  const send = form.querySelector('.cf-send'), lab = send.querySelector('span'), st = form.querySelector('.cf-st'), msg = form.message;
  let rest = 0;
  const say = (t, ms) => { st.textContent = t; clearTimeout(rest); rest = setTimeout(() => { st.textContent = ''; }, ms || 4200); };
  const fit = () => { msg.style.height = 'auto'; msg.style.height = (msg.scrollHeight + 1) + 'px'; msg.style.overflowY = msg.scrollHeight > msg.clientHeight + 2 ? 'auto' : 'hidden'; };   /* the message box grows with what you write */
  form.querySelectorAll('.fld').forEach((f) => { const el = f.querySelector('input, textarea');
    el.addEventListener('input', () => { f.classList.toggle('has', !!el.value.trim()); f.classList.remove('bad'); }); });
  form.addEventListener('input', () => { send.disabled = !msg.value.trim(); });
  msg.addEventListener('input', fit);
  /* Cmd/Ctrl+Enter sends from the message box */
  msg.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('keydown', (e) => e.stopPropagation());   /* the page's single-key shortcuts stay quiet while typing */
  const done = () => { form.reset(); form.querySelectorAll('.fld').forEach((f) => f.classList.remove('has', 'bad')); send.disabled = true; fit(); };
  const fly = () => { send.classList.remove('out'); void send.offsetWidth; send.classList.add('out'); };
  form.addEventListener('submit', async (e) => { e.preventDefault(); if (send.disabled) return;
    const em = form.email.value.trim();
    if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { form.email.closest('.fld').classList.add('bad'); form.email.focus(); return say(T('fInvalid')); }
    if (form._gotcha.value) { done(); return say(T('fSent')); }                      /* a bot filled the hidden field: it is told it worked, and nothing is sent */
    let last = 0; try { last = +localStorage.getItem('lastSend') || 0; } catch (err) {} if (Date.now() - last < 30000) return say(T('fWait'));
    const mail = () => { const body = msg.value + (form.name.value ? '\n\n' + form.name.value : '') + (em ? '\n' + em : '');
      fly(); say(T('fSending'));
      setTimeout(() => { location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(form.subject.value || (AR ? 'مرحباً' : 'Hello')) + '&body=' + encodeURIComponent(body); }, 350); };
    if (!URL) return mail();
    if (performance.now() - t0 < 4000) return say(T('fWait'));
    lab.textContent = '…'; send.disabled = true;
    try { const r = await fetch(URL, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } }); if (!r.ok) throw new Error('status');
      try { localStorage.setItem('lastSend', String(Date.now())); } catch (err) {} fly(); done(); say(T('fSent'), 6000); }
    catch (err) { send.disabled = false; mail(); }
    finally { lab.textContent = T('fSend'); } });

  /* write directly: the big address copies itself on a click; Germany's time ticks beside it; the last line links Dessau */
  const sec = D.getElementById('contact'), cm = D.getElementById('cmail');
  if (cm) { const addr = cm.querySelector('.c-addr'), tip = cm.querySelector('.c-tip'); addr.textContent = EMAIL; tip.textContent = T('fCopyTip'); cm.setAttribute('aria-label', EMAIL + ', ' + T('fCopyTip'));
    let back = 0;
    cm.addEventListener('click', async () => { try { await navigator.clipboard.writeText(EMAIL); tip.textContent = T('fCopied') + ' ✓'; } catch (e) { location.href = 'mailto:' + EMAIL; return; }
      cm.classList.add('done'); clearTimeout(back); back = setTimeout(() => { cm.classList.remove('done'); tip.textContent = T('fCopyTip'); }, 1800); }); }
  const clk = sec && sec.querySelector('.clk');
  if (clk) { const f = new Intl.DateTimeFormat(AR ? 'ar-EG-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZone: 'Europe/Berlin' });
    const tick = () => { clk.textContent = f.format(new Date()); }; tick(); setInterval(tick, 1000);
    const tz = sec.querySelector('.ct-tz'), z = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', timeZoneName: 'short' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName');
    if (tz && z) tz.textContent = z.value; }   /* CET in winter, CEST in summer */
  const made = D.querySelector('.c-foot [data-i18n-html]'); if (made && T(made.dataset.i18nHtml)) made.innerHTML = T(made.dataset.i18nHtml);   /* our own string, with its one link */
  const top = D.querySelector('.c-foot .c-top'); if (top) top.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  /* the top bar's Say hello: from About it switches to the work page first, then glides down and puts you in the first field */
  const hi = D.getElementById('hiBtn');
  if (hi && sec) hi.addEventListener('click', (e) => { e.preventDefault(); const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const go = () => { const y = sec.getBoundingClientRect().top + scrollY - 40; scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
      setTimeout(() => form.name.focus({ preventScroll: true }), calm ? 0 : 900); };
    if (D.body.dataset.v !== 'work') { const t = D.querySelector('.top .tabs a[data-tab="work"]'); if (t) t.click(); setTimeout(go, 400); } else go(); });
  /* the greeting rises line by line when the section comes into view */
  const h = sec && sec.querySelector('.c-head');
  if (h) { h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `${i === 2 ? '<br>' : i ? ' ' : ''}<span class="w" style="--i:${i < 2 ? 0 : 1}">${w}</span>`).join('');   /* two lines: the first two words, then the rest */
    KM.see(sec, () => sec.classList.add('in'), .25); }
  /* at the contact section or the footer (which every view has) the floating back-to-top and the shelf controls step aside */
  if (sec) { let inC = false, inF = false; const set = () => D.body.classList.toggle('atc', inC || inF);
    new IntersectionObserver((en) => { inC = en[0].isIntersecting; set(); }, { rootMargin: '0px 0px -30% 0px' }).observe(sec);
    const ft = D.querySelector('.c-foot'); if (ft) new IntersectionObserver((en) => { inF = en[0].isIntersecting; set(); }).observe(ft); }
})();

/* About: "Contact me" as a little text conversation (the idea from marco.fyi/contact: you answer one question at a time, in a chat).
   It starts when it scrolls into view: an opening message, a typed reply from you, then a question with typing dots.
   Four answers in turn: name, what about, email, anything else. My opener is there first; your reply ("sounds good") is already typed into the box, and the conversation carries on once you send it. Each answer lands as a blue bubble with "Delivered", the answer
   comes back as typing dots and then bubbles. At the end everything goes out the way the contact form does (contact.js): posted to
   SITE.formEndpoint if one is set, otherwise the mail app opens with it all filled in. No sound, no outside requests. */
(() => {
const box = document.getElementById('imsg'); if (!box) return;
const D = document, $ = (s, c = box) => c.querySelector(s);
const lang = () => (D.documentElement.lang === 'ar' ? 1 : 0);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const EMAIL = ['info', 'eslamshamy.com'].join('@'), LINKEDIN = 'https://linkedin.com/in/eslamshamy';
const W = {
  h: ['Contact me', 'تواصل معي'], me: ['Eslam', 'إسلام'], ph: ['Chat', 'دردشة'], dl: ['Delivered', 'تم التسليم'],
  hello: ['want to work together? just want to chat? send me a text here :)', 'تريد أن نعمل معًا؟ أو فقط أن نتحدث؟ أرسل لي رسالة هنا :)'],
  you: ['sounds good 🙏', 'تمام 🙏'],
  q: [
    [['what’s your name?'], ['ما اسمك؟']],
    [['nice to meet you 👋', 'so what did you want to talk about?'], ['تشرفت بمعرفتك 👋', 'إذن، عمّ تريد أن نتحدث؟']],
    [['ahhh, i see 👀', 'what about your email? 📧'], ['آه، فهمت 👀', 'وماذا عن بريدك الإلكتروني؟ 📧']],
    [['thanks 🙏', 'anything else you wanna tell me?'], ['شكرًا 🙏', 'هل هناك شيء آخر تريد أن تخبرني به؟']],
    [['word ok, got it 🙌', 'i’ll hit you back as soon as i can 💬', 'talk soon ✨'], ['حسنًا، وصلتني 🙌', 'سأردّ عليك في أقرب وقت ممكن 💬', 'نتحدث قريبًا ✨']]],
  mailTip: ['Email', 'البريد الإلكتروني'], inTip: ['LinkedIn', 'لينكدإن'], send: ['Send', 'إرسال'],
  ok: ['Your message was sent.', 'تم إرسال رسالتك.'], mailOk: ['One step left: send it from your mail app.', 'بقيت خطوة: أرسلها من تطبيق البريد.'],
  wait: ['Give it a moment before sending another.', 'امهل قليلًا قبل إرسال رسالة أخرى.'], log: ['Conversation', 'المحادثة']
};
const FIELDS = ['name', 'subject', 'email', 'extra'];
const AV = 'assets/portrait-520.webp';
/* the conversation so far, kept as data so it can be redrawn in the other language: m = my line (a key into W.q), v = the visitor's */
let log = [], step = -1, busy = false, started = false, done = false, answers = [], timers = [], greet = 0;   /* greet: 0 waiting, 1 the reply is typed and ready, 2 sent */
const later = (f, ms) => { const t = setTimeout(f, CALM ? 0 : ms); timers.push(t); return t; };

function shell() {
  const l = lang();
  box.innerHTML = `<h3 class="lab" id="imH">${esc(W.h[l])}</h3>
    <div class="im">
      <div class="im-top" id="imTop" role="log" aria-live="polite" aria-label="${esc(W.log[l])}" tabindex="-1"><div class="im-col" id="imCol"></div></div>
      <div class="im-bot">
        <a class="im-ic" href="mailto:${EMAIL}" aria-label="${esc(W.mailTip[l])}: ${EMAIL}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.8A2.8 2.8 0 0 1 5.8 4h12.4A2.8 2.8 0 0 1 21 6.8v.3l-9 5.6-9-5.6zM3 9.5v7.7A2.8 2.8 0 0 0 5.8 20h12.4a2.8 2.8 0 0 0 2.8-2.8V9.5l-8.5 5.3a1 1 0 0 1-1 0z"/></svg><span class="im-tt" aria-hidden="true">${EMAIL}</span></a>
        <a class="im-ic" href="${LINKEDIN}" target="_blank" rel="noopener" aria-label="${esc(W.inTip[l])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 3A2.2 2.2 0 1 0 5.2 7.4 2.2 2.2 0 0 0 5.2 3zM3.3 9h3.8v12H3.3zM9.5 9h3.6v1.7h.1c.5-1 1.8-2 3.7-2 3.9 0 4.6 2.5 4.6 5.8V21h-3.8v-5.7c0-1.4 0-3.1-1.9-3.1s-2.2 1.5-2.2 3V21H9.5z"/></svg><span class="im-tt" aria-hidden="true">LinkedIn</span></a>
        <form class="im-form" id="imForm" autocomplete="off" novalidate>
          <input class="im-in" id="imIn" name="msg" type="text" maxlength="256" placeholder="${esc(W.ph[l])}" aria-label="${esc(W.ph[l])}" disabled>
          <button class="im-go" type="submit" aria-label="${esc(W.send[l])}" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6.5 11.5 12 6l5.5 5.5"/></svg></button>
        </form>
        <p class="im-fin" id="imFin" hidden></p>
      </div>
    </div>`;
}

const grp = (who) => { const col = $('#imCol'), last = col.lastElementChild; if (last && last.dataset.who === who && !last.classList.contains('im-dlv')) return last;
  const g = D.createElement('div'); g.className = 'im-g ' + who; g.dataset.who = who;
  g.innerHTML = who === 'm' ? `<div class="im-lab">${esc(W.me[lang()])}</div><div class="im-row"><img class="im-av" src="${AV}" alt="" width="44" height="44" decoding="async"><div class="im-bs"></div></div>` : `<div class="im-bs"></div>`;
  col.appendChild(g); return g; };
const toEnd = () => { const t = $('#imTop'); if (t) t.scrollTo({ top: t.scrollHeight, behavior: CALM ? 'auto' : 'smooth' }); };
function bubble(who, text, anim, dots) {
  const g = grp(who), bs = $('.im-bs', g); $$tail(bs);
  const b = D.createElement('div'); b.className = 'im-b tail' + (dots ? ' im-ty' : '') + (anim && !CALM ? ' pop' : '');
  if (dots) { b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i><i></i><i></i>'; } else b.textContent = text;
  bs.appendChild(b); toEnd(); return b; }
function $$tail(bs) { [...bs.children].forEach((x) => x.classList.remove('tail')); }
function delivered(anim) { const col = $('#imCol'); const d = D.createElement('div'); d.className = 'im-dl' + (anim && !CALM ? ' pop' : ''); d.textContent = W.dl[lang()]; col.appendChild(d); toEnd(); return d; }
const drop = (el) => { if (!el) return; const g = el.parentElement; el.remove(); if (g && !g.children.length) { const row = g.closest('.im-g'); if (row && !$('.im-b', row)) row.remove(); } };

/* ---- the live conversation ---- */
function say(key, then) {   /* my lines for question `key`: dots first, then the words, one by one */
  const lines = W.q[key][lang()], i0 = log.length; let i = 0;
  const next = () => { if (i >= lines.length) return then && then();
    const dots = bubble('m', '', true, true); later(() => { drop(dots); log.push(['m', key, i]); bubble('m', lines[i], true); i++; later(next, 420); }, 950 + Math.min(lines[i].length, 40) * 12); };
  next(); }
function ask(key) { step = key; busy = false; arm(); }
function arm() {   /* open the field for the next answer */
  const inp = $('#imIn'), go = $('.im-go'); if (!inp) return; inp.disabled = false; inp.value = ''; go.disabled = true; $('.im-form').classList.add('on');
  const vis = (() => { const r = box.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; })(); if (vis) inp.focus({ preventScroll: true }); }
function lock() { const inp = $('#imIn'); if (!inp) return; inp.disabled = true; $('.im-go').disabled = true; $('.im-form').classList.remove('on'); }

function intro() {   /* once, when the card comes into view: my opener is already there; your reply gets typed into the box, ready to send */
  if (started) return; started = true; const l = lang(), inp = $('#imIn'), go = $('.im-go'), form = $('.im-form');
  later(() => { if (!inp) return; const txt = W.you[lang()]; inp.disabled = false; form.classList.add('on'); go.disabled = true; inp.value = '';
    const ready = () => { greet = 1; inp.readOnly = false; inp.value = W.you[lang()]; go.disabled = false; };
    if (CALM) return ready();
    inp.readOnly = true;   /* typed for you; it opens up once the words are in */
    let k = 0; const chars = [...txt]; const tick = () => { if (greet || done) return; if (k >= chars.length) { ready(); return; } k++; inp.value = chars.slice(0, k).join(''); go.disabled = false; timers.push(setTimeout(tick, 55)); }; tick(); }, 1000); }

function submit(text) {
  const first = greet === 1 && step < 0; if (busy || done || (step < 0 && !first)) return; text = text.trim(); if (!text) return; busy = true; lock();
  if (first) { greet = 2; log.push(text === W.you[lang()] ? ['v', 'you'] : ['v', 'txt', text]); bubble('v', text, true); later(() => { delivered(true); log.push(['dl']); later(() => say(0, () => { ask(0); }), 650); }, 420); return; }
  answers[step] = text; log.push(['v', 'txt', text]); bubble('v', text, true); later(() => { delivered(true); log.push(['dl']);
    const k = step + 1;
    later(() => say(k, () => { if (k < FIELDS.length) ask(k); else finish(); }), 600); }, 420); }

function finish() {
  done = true; const fin = $('#imFin'), l = lang(), form = $('.im-form');
  const data = { name: answers[0] || '', subject: answers[1] || '', email: answers[2] || '', message: answers[3] || '' };
  const body = [data.message, '', data.name, data.email].filter((x, i) => x || i === 1).join('\n').trim();
  const subj = data.subject || (l ? 'مرحبًا' : 'Hello');
  const show = (t, tick) => { form.hidden = true; fin.hidden = false; fin.innerHTML = (tick ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7"/></svg>' : '') + esc(t); };
  const mail = () => { show(W.mailOk[l], true); later(() => { location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body); }, 500); };
  let last = 0; try { last = +localStorage.getItem('lastSend') || 0; } catch (e) {}
  if (Date.now() - last < 30000) { show(W.wait[l], false); return; }
  try { localStorage.setItem('lastSend', String(Date.now())); } catch (e) {}
  const url = (window.SITE && SITE.formEndpoint) || '';
  if (!url) return mail();
  const fd = new FormData(); fd.append('name', data.name); fd.append('subject', subj); fd.append('email', data.email); fd.append('message', data.message);
  fetch(url, { method: 'POST', body: fd, headers: { Accept: 'application/json' } }).then((r) => { if (!r.ok) throw 0; show(W.ok[l], true); }).catch(mail); }

/* ---- drawing it again (first time, and after a language switch): everything so far, no animation ---- */
function paint() {
  const l = lang(); shell(); const col = $('#imCol');
  bubble('m', W.hello[l], false);
  log.forEach((e) => { if (e[0] === 'v') bubble('v', e[1] === 'you' ? W.you[l] : e[2], false); else if (e[0] === 'dl') delivered(false); else if (e[0] === 'm') bubble('m', W.q[e[1]][l][e[2]], false); });
  const t = $('#imTop'); t.scrollTop = t.scrollHeight;
  const form = $('.im-form'), inp = $('#imIn'), go = $('.im-go');
  inp.addEventListener('input', () => { go.disabled = !inp.value.trim(); });
  inp.addEventListener('keydown', (e) => e.stopPropagation());   /* the page's single-key shortcuts stay quiet while typing */
  form.addEventListener('submit', (e) => { e.preventDefault(); submit(inp.value); });
  if (done) { const fin = $('#imFin'); form.hidden = true; fin.hidden = false; fin.textContent = W.ok[l]; }
  else if (step >= 0 && !busy) { inp.disabled = false; form.classList.add('on'); }
  else if (greet === 1 && step < 0 && !busy) { inp.disabled = false; form.classList.add('on'); inp.value = W.you[l]; go.disabled = false; }
}
paint();
new IntersectionObserver((en, ob) => { if (en[0].isIntersecting) { ob.disconnect(); intro(); } }, { threshold: .4 }).observe(box);
D.addEventListener('langchange', () => { const old = ($('#imIn') || {}).value || '', keep = !busy && !done && (step >= 0 || greet === 1) && old !== W.you[1 - lang()] ? old : ''; paint(); if (keep) { const i = $('#imIn'); i.value = keep; $('.im-go').disabled = false; } });
})();

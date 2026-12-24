/* About: two booklets on the right edge (after the "Books" on pranaykotadia.in/about): the AI playbook and the Travel scrapbook.
   They peek out of the right edge as little 3D books; hover and one leans out; click and it flies to the middle as a closed book, opens,
   and its leaves turn in 3D (click a page edge, drag a page, the arrow keys, or the round arrows). The wording follows the original's
   headings and sections; anything that is the other person's own fact is a [you] slot, and the photographs are frames for yours. */
(() => {
const D = document, $ = (s, c = D) => c.querySelector(s), $$ = (s, c = D) => [...c.querySelectorAll(s)];
const lang = () => (D.documentElement.lang === 'ar' ? 1 : 0);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/* [you] slots show as a soft highlighted chip, so it is clear what is left to fill in */
const t = (a) => String(a[lang()] != null ? a[lang()] : a[0]);
const R = (a) => esc(t(a)).replace(/\[you\]/g, '<mark class="byu">you</mark>');
const AUTHOR = ['Eslam El-Shamy', 'إسلام الشامي'], AUTH_UP = ['ESLAM EL-SHAMY', 'إسلام الشامي'];

/* ---------------------------------------------------------------- the words */
const W = {
  pl: ['AI playbook', 'دليل الذكاء الاصطناعي'], plHd: ['AI PLAYBOOK', 'دليل الذكاء الاصطناعي'],
  quote: ['I use AI to make drafts faster. I still decide what’s good.', 'أستخدم الذكاء الاصطناعي لأصل إلى المسودات أسرع. وأظل أنا من يقرّر ما هو جيد.'],
  plSub: ['How I use AI, in five rules and one real prompt', 'كيف أستخدم الذكاء الاصطناعي: خمس قواعد وموجّه حقيقي واحد'],
  plKick: ['FIVE RULES AND ONE REAL PROMPT', 'خمس قواعد وموجّه حقيقي واحد'],
  contents: ['Contents', 'المحتويات'], contentsHd: ['CONTENTS', 'المحتويات'],
  c1: ['My approach', 'منهجي'], c2: ['The loop', 'الحلقة'], c3: ['Five rules', 'خمس قواعد'], c4: ['How I write a prompt', 'كيف أكتب موجّهًا'], c5: ['The full prompt', 'الموجّه كاملًا'],
  turnHint: ['CLICK A PAGE EDGE, DRAG A CORNER OR USE THE ARROW KEYS TO TURN.', 'انقر على حافة الصفحة أو اسحب زاويتها أو استخدم الأسهم للتقليب.'],
  s1: ['01 / MY APPROACH', '01 / منهجي'], h1: ['My AI process', 'طريقتي مع الذكاء الاصطناعي'],
  p1: ['I use AI to get to working drafts faster and to try more options than I could by hand. The parts that decide whether it’s any good are still on me:', 'أستخدم الذكاء الاصطناعي لأصل إلى مسودات صالحة أسرع ولأجرّب خيارات أكثر مما أستطيع يدويًا. أما ما يحدد إن كان العمل جيدًا فيبقى عليّ:'],
  l1: [['Framing the problem', 'Giving it the right context', 'Checking what comes back', 'Deciding what changes'], ['صياغة المشكلة', 'إعطاؤه السياق الصحيح', 'فحص ما يعود به', 'تقرير ما يتغيّر']],
  s2: ['02 / THE LOOP', '02 / الحلقة'], h2: ['Plan, generate, review, repeat', 'خطّط، ولّد، راجع، كرّر'],
  loop: [[['Think', 'I run the interviews myself. Notes go on the board, then rough sketches, on paper first.'], ['Generate', 'The research, the board and the sketch go into one brief. Claude builds a first version.'], ['Judge', 'It goes in front of a [you]. What failed becomes the next prompt, and the loop starts again.']],
    [['فكّر', 'أجري المقابلات بنفسي. تذهب الملاحظات إلى اللوحة، ثم الرسوم الأولية، على الورق أولًا.'], ['ولّد', 'يذهب البحث واللوحة والرسم إلى موجز واحد. ويبني Claude نسخة أولى.'], ['احكم', 'تُعرض على [you]. وما فشل يصبح الموجّه التالي، وتبدأ الحلقة من جديد.']]],
  back: ['↺ AND BACK TO THE START', '↺ ثم العودة إلى البداية'],
  s3: ['Five rules I work by', 'خمس قواعد أعمل بها'],
  rules: [[['Research and sketch first', 'ابحث وارسم أولًا'], ['Treat prototypes as drafts', 'عامل النماذج كمسودات'], ['Review more than I generate', 'أراجع أكثر مما أولّد'], ['Test before the next prompt', 'اختبر قبل الموجّه التالي'], ['A person decides', 'إنسان يقرّر']]],
  rNote: ['RULES 01 TO 04 ARE ABOUT MY PROCESS. RULE 05 IS ABOUT WHAT I DESIGN.', 'القواعد 01 إلى 04 عن عملي. والقاعدة 05 عمّا أصمّمه.'],
  rLine: [['I only write a prompt after the research and a rough sketch.', 'Even a polished one is a draft until someone has tested it.', 'Making versions takes seconds. Choosing the right one takes the time.', 'I put each version in front of a real user before moving on.', 'The AI can suggest things, but I make the decisions.'],
    ['لا أكتب موجّهًا إلا بعد البحث ورسم أولي.', 'حتى النموذج المصقول يبقى مسودة إلى أن يختبره أحد.', 'صنع النسخ يأخذ ثواني. واختيار الصحيحة هو ما يأخذ الوقت.', 'أعرض كل نسخة على مستخدم حقيقي قبل أن أمضي.', 'يستطيع الذكاء الاصطناعي أن يقترح، لكنني أنا من يقرّر.']],
  inProc: ['IN MY PROCESS', 'في عملي'], inDes: ['IN WHAT I DESIGN', 'في ما أصمّمه'], rule: ['RULE', 'القاعدة'],
  s4: ['How I write a prompt', 'كيف أكتب موجّهًا'],
  p4: ['A real prompt from [you], sent the evening after a round of [you]. It has eight parts, and each one is there for a reason.', 'موجّه حقيقي من [you]، أُرسل مساء اليوم الذي تلا جولة من [you]. له ثمانية أجزاء، ولكل جزء سببه.'],
  g: [['Set the scene', 'Say what to change', 'Shape the result'], ['مهّد المشهد', 'قل ما الذي يتغيّر', 'شكّل النتيجة']],
  printed: ['THE WHOLE PROMPT IS PRINTED AT THE BACK →', 'الموجّه كاملًا مطبوع في آخر الدليل ←'],
  to: ['Eslam, to Claude', 'إسلام، إلى Claude'], files: ['2 files attached', 'ملفان مرفقان'],
  anat: [[['Why I’m writing', 'What the test found, so it only fixes that'], ['Context', 'Who uses it, when, and how rushed they are'], ['What’s wrong', 'One problem per line, each backed by the test'], ['What I want', 'The exact component, its copy and its states'], ['What stays', 'So it doesn’t redesign what already works'], ['Visual direction', 'One line on mood, plus limits on colour'], ['Output', 'Size, real copy and every state'], ['Self-check', 'It checks its own result before I see it']],
    [['لماذا أكتب', 'ما وجده الاختبار، كي يصلح ذلك فقط'], ['السياق', 'من يستخدمه، ومتى، وكم هو مستعجل'], ['ما الخطأ', 'مشكلة في كل سطر، وكل واحدة مدعومة بالاختبار'], ['ما أريده', 'المكوّن بالضبط ونصّه وحالاته'], ['ما يبقى', 'حتى لا يعيد تصميم ما يعمل أصلًا'], ['الاتجاه البصري', 'سطر عن المزاج، مع حدود للألوان'], ['المخرجات', 'المقاس والنص الحقيقي وكل حالة'], ['فحص ذاتي', 'يفحص نتيجته بنفسه قبل أن أراها']]],
  app: ['APPENDIX', 'ملحق'], appHd: ['APPENDIX / THE FULL PROMPT', 'ملحق / الموجّه كاملًا'],
  full: [[['', '[you] What the test found, in a few lines, and what to fix.'], ['Context', '[you] Who uses it, when, and how much time they have.'], ['What’s wrong right now', '[you] One problem per line, each with what the test showed.'], ['What I want', '[you] The exact component, its copy and its states.'], ['Don’t change', '[you] What already works and must stay.'], ['Visual direction', '[you] One line on mood, and the limits on colour.'], ['Output', '[you] Size, real copy, and every state to show.'], ['', 'Before you show me, check it against our principles and tell me which one you think it still breaks.']],
    [['', '[you] ما وجده الاختبار في بضعة أسطر، وما يجب إصلاحه.'], ['السياق', '[you] من يستخدمه، ومتى، وكم من الوقت لديه.'], ['ما الخطأ الآن', '[you] مشكلة في كل سطر، ومعها ما أظهره الاختبار.'], ['ما أريده', '[you] المكوّن بالضبط ونصّه وحالاته.'], ['لا تغيّر', '[you] ما يعمل أصلًا ويجب أن يبقى.'], ['الاتجاه البصري', '[you] سطر عن المزاج، وحدود الألوان.'], ['المخرجات', '[you] المقاس والنص الحقيقي وكل حالة للعرض.'], ['', 'قبل أن تعرض لي النتيجة، افحصها بمبادئنا وقل لي أيّها ترى أنها ما زالت تخالفه.']]],
  fileA: ['[you] test-notes.md', '[you] test-notes.md'], fileB: ['[you] screen.png', '[you] screen.png'],
  thanks: [['The AI suggests.', 'A person decides.'], ['الذكاء الاصطناعي يقترح.', 'والإنسان يقرّر.']], thx: ['THANKS FOR READING', 'شكرًا على القراءة'],
  colo: ['COLOPHON', 'صفحة الإنتاج'],
  colR: [[['TYPE', 'Set in Milan Display and Readex Pro'], ['SHAPES', 'The dots and shapes come from the grid on my site'], ['PLACE', 'Dessau, 2026'], ['ONLINE', 'eslamshamy.com']],
    [['الخط', 'مصفوف بخطّي Milan Display وReadex Pro'], ['الأشكال', 'النقاط والأشكال من شبكة موقعي'], ['المكان', 'ديساو، 2026'], ['على الإنترنت', 'eslamshamy.com']]],
  sc: ['Travel scrapbook', 'دفتر السفر'], scYears: ['2023 – 2026', '2023 – 2026'], scTag: ['[you] 00 CITIES, 0 COUNTRIES', '[you] 00 مدينة، 0 دول'],
  belongs: ['THIS SCRAPBOOK BELONGS TO', 'هذا الدفتر ملك'], dessau: ['DESSAU, GERMANY', 'ديساو، ألمانيا'],
  been: ['WHERE I’VE BEEN', 'أين كنت'], beenSub: ['[you] 00 places, 0 countries', '[you] 00 مكانًا، 0 دول'],
  place: ['[you] Place', '[you] مكان'], line: ['[you] A line about it', '[you] سطر عنه'], meta: ['[you] COUNTRY  00.00° N, 00.00° E', '[you] البلد  00.00° N, 00.00° E'],
  photo: ['[you] photo', '[you] صورة'], more: ['More places soon.', 'المزيد من الأماكن قريبًا.'], moreS: ['[you] Add the next stop here.', '[you] أضف المحطة التالية هنا.'],
  pagesOf: [(a, b, n) => `PAGES ${a}–${b} OF ${n}`, (a, b, n) => `الصفحات ${a}–${b} من ${n}`], coverL: ['COVER', 'الغلاف'], backL: ['BACK COVER', 'الغلاف الخلفي'],
  prev: ['Previous page', 'الصفحة السابقة'], next: ['Next page', 'الصفحة التالية'], close: ['Close the booklet', 'إغلاق الكتيّب'], books: ['Books', 'الكتيّبات'],
  openPl: ['Open the AI playbook', 'افتح دليل الذكاء الاصطناعي'], openSc: ['Open the travel scrapbook', 'افتح دفتر السفر']
};

/* ---------------------------------------------------------------- the pages */
const dots = (seed) => { let s = seed; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); let h = '';
  for (let y = 0; y < 15; y++) for (let x = 0; x < 11; x++) { const k = r(); h += `<i style="left:${(x + .5) / 11 * 100}%;top:${(y + .5) / 15 * 100}%" class="${k > .93 ? 'bsq' : k > .86 ? 'bbig' : ''}"></i>`; }
  return `<div class="bdg">${h}</div>`; };
const hd = (a, b) => `<header class="bpg-h"><span>${esc(t(a))}</span><span>${esc(t(b))}</span></header>`;
const nb = (n) => `<footer class="bpg-n" dir="ltr">${n}</footer>`;
const yuP = (s) => `<p>${R(s)}</p>`;
const num = (n) => String(n).padStart(2, '0');

const PL = () => {
  const l = lang(), ru = (i) => W.rules[0][i][l], rl = (i) => W.rLine[l][i];
  const ruleArt = [
    `<div class="bra bra1"><span>${l ? 'بحث' : 'RESEARCH'}</span><span>${l ? 'رسم' : 'SKETCH'}</span><b>→</b><em>${l ? 'موجّه' : 'PROMPT'}</em></div>`,
    `<div class="bra bra2"><span>${l ? 'يبدو منتهيًا' : 'LOOKS DONE'}</span><span class="bdr">${l ? 'ما زال مسودة' : 'STILL A DRAFT'}</span></div>`,
    `<div class="bra bra3"><span>✕</span><span>✕</span><span class="bok">✓</span><small>${l ? 'ولّد' : 'GENERATE'}</small><small>${l ? 'احكم' : 'JUDGE'}</small></div>`,
    `<div class="bra bra4"><span class="bu">${l ? 'مستخدم' : 'User'}<b>?</b></span><span class="bbt">${l ? 'عدّل قبل أن تقبل' : 'Edit before Accept'}</span><em>${l ? 'الموجّه التالي' : 'NEXT PROMPT'}</em></div>`,
    `<div class="bra bra5"><small>${l ? 'اقتراح' : 'SUGGESTION'}</small><span class="bbt">${l ? 'اقبل' : 'Accept'}</span><span class="bbt bo">${l ? 'عدّل' : 'Edit'}</span><em>${l ? '✓ لك' : '✓ YOURS'}</em></div>`];
  const rulePg = (i, n) => `<div class="bpg">${hd(W.plHd, [`${W.rule[0]} ${num(i + 1)}`, `${W.rule[1]} ${num(i + 1)}`])}
    <div class="brk"><b>03</b><b>${num(i + 1)}</b></div><p class="btag">${esc(t(i < 4 ? W.inProc : W.inDes))}</p>${ruleArt[i]}
    <h3>${esc(ru(i))}</h3><p class="blead">${esc(rl(i))}</p>${nb(n)}</div>`;
  return [
    /* L0 */ [`<div class="bpg bcv bcv-pl"><div class="bcvt"><span>${esc(t(AUTH_UP))}</span><span dir="ltr">2026</span></div><i class="b-dots"></i><i class="b-sun"></i>
        <h2>${l ? esc(W.pl[1]) : 'AI<br>playbook'}</h2><p class="bcq">${esc(t(W.quote))}</p><p class="bcf">${esc(t(W.plKick))}</p><i class="b-band"></i></div>`,
      `<div class="bpg bins">${dots(5)}</div>`],
    /* L1 */ [`<div class="bpg bti"><i class="bdot"></i><h2>${esc(t(W.pl))}</h2><p>${esc(t(W.plSub))}</p><small>${esc(t(AUTH_UP))}</small></div>`,
      `<div class="bpg">${hd(W.plHd, W.contentsHd)}<h3 class="bbig">${esc(t(W.contents))}</h3>
        <ol class="btoc">${[['01', W.c1, 4], ['02', W.c2, 5], ['03', W.c3, 6], ['04', W.c4, 12], ['A', W.c5, 14]].map(([k, a, p]) => `<li><button type="button" data-pg="${p}"><b dir="ltr">${k}</b><span>${esc(t(a))}</span><i></i><em dir="ltr">${p}</em></button></li>`).join('')}</ol>
        <p class="bhint">${esc(t(W.turnHint))}</p>${nb(3)}</div>`],
    /* L2 */ [`<div class="bpg">${hd(W.plHd, ['01 MY APPROACH', '01 منهجي'])}<div class="brk"><b>01</b></div><p class="bkick">${esc(t(W.s1))}</p><h3>${esc(t(W.h1))}</h3>
        <blockquote><span>“</span>${esc(t(W.quote))}</blockquote><p>${esc(t(W.p1))}</p><ul class="bdl">${W.l1[l].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${nb(4)}</div>`,
      `<div class="bpg">${hd(W.plHd, ['02 THE LOOP', '02 الحلقة'])}<div class="brk"><b>02</b></div><p class="bkick">${esc(t(W.s2))}</p><h3>${esc(t(W.h2))}</h3>
        <ol class="blp">${W.loop[l].map((x, i) => `<li><b dir="ltr">${i + 1}</b><div><h4>${esc(x[0])}</h4><p>${R([x[1], x[1]])}</p></div></li>`).join('')}</ol><p class="bhint">${esc(t(W.back))}</p>${nb(5)}</div>`],
    /* L3 */ [`<div class="bpg"><div class="brk"><b>03</b></div><h3 class="bbig">${esc(t(W.s3))}</h3>
        <ol class="btoc">${[0, 1, 2, 3, 4].map((i) => `<li><button type="button" data-pg="${7 + i}"><b dir="ltr">${num(i + 1)}</b><span>${esc(ru(i))}</span><i></i><em dir="ltr">${7 + i}</em></button></li>`).join('')}</ol><p class="bhint">${esc(t(W.rNote))}</p>${nb(6)}</div>`,
      rulePg(0, 7)],
    /* L4 */ [rulePg(1, 8), rulePg(2, 9)],
    /* L5 */ [rulePg(3, 10), rulePg(4, 11)],
    /* L6 */ [`<div class="bpg"><div class="brk"><b>04</b></div><h3 class="bbig">${esc(t(W.s4))}</h3><p class="blead">${R(W.p4)}</p>
        <ul class="bgrp">${[['01–02', 0], ['03–05', 1], ['06–08', 2]].map(([k, i]) => `<li><span>${esc(W.g[l][i])}</span><b dir="ltr">${k}</b></li>`).join('')}</ul><p class="bhint">${esc(t(W.printed))} <span dir="ltr">14</span></p>${nb(12)}</div>`,
      `<div class="bpg">${hd(W.plHd, ['04 HOW I WRITE A PROMPT', '04 كيف أكتب موجّهًا'])}<div class="bchat"><i class="bav">E</i><div><b>${esc(t(W.to))}</b><small>${esc(t(W.files))}</small></div></div>
        <ol class="ban">${W.anat[l].map((x, i) => `<li><b dir="ltr">${num(i + 1)}</b><div><h5>${esc(x[0])}</h5><p>${esc(x[1])}</p></div></li>`).join('')}</ol>${nb(13)}</div>`],
    /* L7 */ [`<div class="bpg bap">${hd(W.app, W.appHd)}<div class="bfiles"><span><b>MD</b>${R(W.fileA)}</span><span><b>PNG</b>${R(W.fileB)}</span></div>${[0, 1].map((i) => `<div class="bfp"><b dir="ltr">${num(i + 1)}</b>${W.full[l][i][0] ? `<h5>${esc(W.full[l][i][0])}</h5>` : ''}<p>${R([W.full[l][i][1], W.full[l][i][1]])}</p></div>`).join('')}${nb(14)}</div>`,
      `<div class="bpg bap">${hd(W.app, W.appHd)}${[2, 3].map((i) => `<div class="bfp"><b dir="ltr">${num(i + 1)}</b><h5>${esc(W.full[l][i][0])}</h5><p>${R([W.full[l][i][1], W.full[l][i][1]])}</p></div>`).join('')}${nb(15)}</div>`],
    /* L8 */ [`<div class="bpg bap">${hd(W.app, W.appHd)}${[4, 5].map((i) => `<div class="bfp"><b dir="ltr">${num(i + 1)}</b><h5>${esc(W.full[l][i][0])}</h5><p>${R([W.full[l][i][1], W.full[l][i][1]])}</p></div>`).join('')}${nb(16)}</div>`,
      `<div class="bpg bap">${hd(W.app, W.appHd)}${[6, 7].map((i) => `<div class="bfp"><b dir="ltr">${num(i + 1)}</b>${W.full[l][i][0] ? `<h5>${esc(W.full[l][i][0])}</h5>` : ''}<p>${R([W.full[l][i][1], W.full[l][i][1]])}</p></div>`).join('')}${nb(17)}</div>`],
    /* L9 */ [`<div class="bpg bth"><h2>${esc(W.thanks[l][0])}<br>${esc(W.thanks[l][1])}</h2><p class="bhint">${esc(t(W.thx))}</p>${nb(18)}</div>`,
      `<div class="bpg">${hd(W.plHd, W.colo)}<dl class="bcolo">${W.colR[l].map((x) => `<dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>${nb(19)}</div>`],
    /* L10 */ [`<div class="bpg bcv bcv-pl bpk"><i class="b-band"></i></div>`, `<div class="bpg bins"></div>`]];
};

const ICONS = [
  '<circle cx="9" cy="24" r="6"/><circle cx="27" cy="24" r="6"/><path d="M9 24l6-12h8l4 12M15 12l5 12M12 12h5"/>',
  '<path d="M5 17a13 10 0 0 1 26 0zM18 17v13M4 32c3 0 3-2 6-2s3 2 6 2 3-2 6-2 3 2 6 2 3-2 6-2"/>',
  '<path d="M3 29 14 10l6 9 4-5 9 15z"/><path d="M10 14l4 4 3-4"/>',
  '<path d="M4 29V16l5-4 5 4v13M16 29V14l5-4 5 4v15M4 29h27"/>',
  '<path d="M5 29h26M9 29V16M27 29V16M18 29V10M5 16h26M18 10l-4 6M18 10l4 6"/>',
  '<path d="M4 22h28l-4 8H8zM18 22V7l8 10H18M12 12v10"/>'];
const SC_PLACES = 6;
const place = (n, i) => { const l = lang(), left = n % 2 === 1, ph = (k) => `<i class="bpol p${k}" style="--r:${[-5, 4, -3, 6][k % 4]}deg"><span>${esc(t(W.photo))}</span></i>`;
  const head = `<div class="bpt"><h3>${R(W.place)} ${num(i + 1)}</h3><p>${R(W.line)}</p><small dir="ltr">${R(W.meta)}</small></div>`;
  return `<div class="bpg bpc ${left ? 'blf' : 'brt'}">${left ? head : ''}<div class="bpols">${[0, 1, 2, 3].map(ph).join('')}</div>${left ? '' : head}
    <svg class="bdd" viewBox="0 0 36 36" aria-hidden="true">${ICONS[i % ICONS.length]}</svg>${nb(n)}</div>`; };
const SC = () => { const l = lang(); return [
  /* L0 */ [`<div class="bpg bcv bcv-sc"><i class="bpcv"></i><div class="bcvt"><span>${esc(t(AUTH_UP))}</span><span dir="ltr">${esc(t(W.scYears))}</span></div>
      <h2>${l ? esc(W.sc[1]) : 'Travel<br>scrapbook'}</h2><p class="bcf">${R(W.scTag)}</p><i class="bel2"></i></div>`,
    `<div class="bpg bbel"><p class="bhint">${esc(t(W.belongs))}</p><h3>${esc(t(AUTHOR))}</h3><small>${esc(t(W.dessau))}</small></div>`],
  /* L1 */ [`<div class="bpg">${hd(['WHERE I’VE BEEN', 'أين كنت'], ['2', '2'])}<h3 class="bbig">${R(W.beenSub)}</h3>
      <ol class="btoc bidx">${Array.from({ length: SC_PLACES }, (_, i) => `<li><button type="button" data-pg="${3 + i}"><b dir="ltr">${num(i + 1)}</b><span>${R(W.place)} ${num(i + 1)}</span><i></i><em dir="ltr">${3 + i}</em></button></li>`).join('')}</ol>
      <p class="bhint">${esc(t(W.turnHint))}</p>${nb(2)}</div>`, place(3, 0)],
  /* L2 */ [place(4, 1), place(5, 2)],
  /* L3 */ [place(6, 3), place(7, 4)],
  /* L4 */ [place(8, 5), `<div class="bpg bth"><h2>${esc(t(W.more))}</h2><p class="bhint">${R(W.moreS)}</p>${nb(9)}</div>`],
  /* L5 */ [`<div class="bpg bcv bcv-sc bpk"><i class="bel2"></i></div>`, `<div class="bpg bins"></div>`]]; };

/* ---------------------------------------------------------------- the booklet fabs on the right edge */
const fabs = D.createElement('div'); fabs.className = 'bkf'; fabs.id = 'bkf'; fabs.setAttribute('role', 'group');
const box3 = (k) => k === 'pl'
  ? `<span class="bx3 bx-pl" aria-hidden="true"><span class="fr"><i class="b-dots"></i><i class="b-sun"></i><b>AI<br>playbook</b><i class="b-band"></i></span><span class="sp"><b>AI playbook</b><i class="b-band"></i></span><span class="pe"></span><span class="tp"></span><span class="bc"></span></span>`
  : `<span class="bx3 bx-sc" aria-hidden="true"><span class="fr"><i class="b-p"></i><b>Travel<br>scrapbook</b><i class="b-el"></i></span><span class="sp"><b>Travel scrapbook</b></span><span class="pe"></span><span class="tp"></span><span class="bc"></span></span>`;
const paint = () => { fabs.setAttribute('aria-label', t(W.books));
  fabs.innerHTML = `<button type="button" class="bkf-b" data-book="pl" style="--tilt:-7deg">${box3('pl')}</button><button type="button" class="bkf-b" data-book="sc" style="--tilt:5deg">${box3('sc')}</button>`;
  $$('.bkf-b', fabs).forEach((b) => b.setAttribute('aria-label', t(b.dataset.book === 'pl' ? W.openPl : W.openSc))); };
paint(); D.body.appendChild(fabs);

/* ---------------------------------------------------------------- the viewer */
let ov, book, bg, xb, pb, nbt, pn, leaves = [], N = 0, idx = 0, cur = null, busy = false, from = null, jump = 0, size = { pw: 330, ph: 460 };
const pageNo = () => (cur === 'pl' ? 20 : 2 * (N - 1));
function build() { if (ov) return;
  ov = D.createElement('div'); ov.className = 'bkl-ov'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
  ov.innerHTML = `<div class="bkl-bg"></div><div class="bkl-stage"><div class="bkl-fly"><div class="bkl-book"></div></div></div>
    <button type="button" class="bkl-x" aria-label=""><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg></button>
    <button type="button" class="bkl-nav bkl-prev" aria-label=""><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8H3M7 4 3 8l4 4"/></svg></button>
    <button type="button" class="bkl-nav bkl-next" aria-label=""><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></button>
    <p class="bkl-pn" aria-live="polite"></p>`;
  D.body.appendChild(ov); book = $('.bkl-book', ov); bg = $('.bkl-bg', ov); xb = $('.bkl-x', ov); pb = $('.bkl-prev', ov); nbt = $('.bkl-next', ov); pn = $('.bkl-pn', ov);
  xb.addEventListener('click', close); bg.addEventListener('click', close); pb.addEventListener('click', () => step(-1)); nbt.addEventListener('click', () => step(1));
  $('.bkl-stage', ov).addEventListener('click', (e) => { if (!e.target.closest('.bkl-book')) close(); });
  book.addEventListener('click', (e) => { const g = e.target.closest('[data-pg]'); if (g) { e.preventDefault(); toPage(+g.dataset.pg); } });
  drag(); addEventListener('resize', () => { if (!ov.hidden) fit(); }); }

function fit() { const vw = innerWidth, vh = innerHeight; let ph = Math.min(vh * .74, 660), pw = ph * .7; if (pw * 2 > vw * .86) { pw = vw * .43; ph = pw / .7; }
  size = { pw: Math.round(pw), ph: Math.round(ph) }; book.style.setProperty('--pw', size.pw + 'px'); book.style.setProperty('--ph', size.ph + 'px'); shiftBook(); }
const shiftBook = () => { book.style.setProperty('--sx', (idx === 0 ? -size.pw / 2 : 0) + 'px'); book.classList.toggle('open', idx > 0); };

function layout() { leaves.forEach((lf, i) => { const fl = i < idx, z = fl ? i * .7 + 1 : (N - i) * .7 + 1;
  lf.style.transform = `translateZ(${z}px) rotateY(${fl ? -180 : 0}deg)`; lf.classList.toggle('far', Math.abs(i - idx) > 2 && Math.abs(i - idx + 1) > 2); });
  shiftBook(); label(); }
function label() { pb.disabled = idx === 0; nbt.disabled = idx === N - 1;
  pn.textContent = idx === 0 ? t(W.coverL) : idx === N - 1 ? t(W.backL) : idx === 1 ? t(W.coverL) : W.pagesOf[lang()](2 * idx - 1, 2 * idx, pageNo()); }
function step(d) { const n = idx + d; if (n < 0 || n > N - 1 || busy) return false; busy = true; const lf = leaves[d > 0 ? idx : idx - 1];
  lf.classList.add('turn'); leaves.forEach((x) => x.classList.remove('far')); idx = n; layout(); const ms = CALM ? 0 : 900;
  setTimeout(() => { lf.classList.remove('turn'); busy = false; layout(); }, ms); return true; }
function toPage(p) { const want = Math.max(1, Math.min(N - 1, Math.ceil(p / 2))); clearInterval(jump); /* page p is on show when idx = ceil(p / 2) */
  const go = () => { if (busy) return; if (idx === want) return clearInterval(jump); step(idx < want ? 1 : -1); }; jump = setInterval(go, 160); go(); }

/* dragging a page: pull it over by hand, let go past a third of the way and it turns */
function drag() { let st = null;
  book.addEventListener('pointerdown', (e) => { if (busy || e.button || e.target.closest('button, a')) return; const r = book.getBoundingClientRect(), right = e.clientX > r.left + r.width / 2;
    const i = right ? idx : idx - 1; if (i < 0 || i >= N) return; st = { x: e.clientX, right, i, moved: false, p: 0 }; });
  addEventListener('pointermove', (e) => { if (!st) return; const dx = e.clientX - st.x; if (!st.moved && Math.abs(dx) < 8) return; if (!st.moved) { st.moved = true; leaves[st.i].classList.add('hand'); leaves[st.i].setPointerCapture && 0; }
    st.p = Math.max(0, Math.min(1, st.right ? -dx / size.pw : dx / size.pw)); const a = st.right ? -180 * st.p : -180 * (1 - st.p), z = 20;
    leaves[st.i].style.transform = `translateZ(${z}px) rotateY(${a}deg)`; });
  const up = () => { if (!st) return; const s = st; st = null; const lf = leaves[s.i]; lf.classList.remove('hand');
    if (!s.moved) { /* a plain click: the right half goes forward, the left half back */ if (s.right) step(1); else step(-1); return; }
    if (s.p > .3) { s.right ? step(1) : step(-1); } else layout(); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); }

function open(k, btn) { build(); cur = k; from = btn; const data = k === 'pl' ? PL() : SC(); N = data.length; idx = 0;
  book.innerHTML = data.map((p, i) => `<div class="bkl-leaf"><div class="bkl-face front ${k}">${p[0]}</div><div class="bkl-face bkb ${k}">${p[1]}</div></div>`).join('');
  leaves = $$('.bkl-leaf', book); book.dataset.k = k; ov.dir = lang() ? 'rtl' : 'ltr'; book.setAttribute('dir', lang() ? 'rtl' : 'ltr');
  xb.setAttribute('aria-label', t(W.close)); pb.setAttribute('aria-label', t(W.prev)); nbt.setAttribute('aria-label', t(W.next)); ov.setAttribute('aria-label', t(k === 'pl' ? W.pl : W.sc));
  ov.hidden = false; fit(); layout(); book.classList.remove('bkin'); void book.offsetWidth; book.classList.add('bkin'); requestAnimationFrame(() => ov.classList.add('bkon'));
  if (btn) { btn.classList.add('bkaway'); }
  D.documentElement.style.overflow = 'hidden'; xb.focus({ preventScroll: true });
  setTimeout(() => { if (!ov.hidden && idx === 0) step(1); }, CALM ? 200 : 900); }
function close() { if (!ov || ov.hidden) return; clearInterval(jump); ov.classList.remove('bkon'); D.documentElement.style.overflow = '';
  setTimeout(() => { ov.hidden = true; $$('.bkf-b.bkaway', fabs).forEach((b) => b.classList.remove('bkaway')); if (from) from.focus({ preventScroll: true }); }, CALM ? 0 : 450); }

fabs.addEventListener('click', (e) => { const b = e.target.closest('.bkf-b'); if (b) open(b.dataset.book, b); });
addEventListener('keydown', (e) => { if (!ov || ov.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); step(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); step(-1); }
  else if (e.key === 'Tab') { const f = $$('button:not(:disabled)', ov); if (!f.length) return; const a = D.activeElement, i = f.indexOf(a); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } }, true);
D.addEventListener('langchange', () => { paint(); if (ov && !ov.hidden) close(); });
})();

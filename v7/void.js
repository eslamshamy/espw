/* The void: a separate version of the site. Scrolling walks a camera through dark dunes, from scene to scene: where it began,
   the work, my principles, the places I worked in, what has shipped, what comes next, and a way back out. Every scene is built from one body of sand: as you
   walk on, it crumbles, its grains run along the ground past you and rise into the next. The pointer carries a laser line that lights the sand it crosses, and
   stirs it; a click sends a ripple through it, holding blows it apart. Architect, Designer and Researcher are three planets of sand: click one to enter its universe,
   again to leave it. In the work scene the projects of that universe rise out of a dune, sheets of sand with loose edges that open their pages.
   Plain WebGL2, no libraries; void-geo.js makes the shapes in a worker. Without WebGL2 the scenes are shown as a simple list. */
(() => {
const AR = document.documentElement.lang === 'ar', L = AR ? 1 : 0, MIR = AR ? -1 : 1;
const S = {
  title: ['The void', 'الفراغ'], classicL: ['Back to the site', 'العودة إلى الموقع'], uniL: ['Viewing', 'تتصفّح'], pref: ['Interface preferences', 'تفضيلات الواجهة'], theme: ['Theme', 'السمة'], light: ['Light', 'فاتح'], dark: ['Dark', 'داكن'], style: ['Style', 'النمط'], square: ['Square', 'مربّع'], rounded: ['Rounded', 'دائري'], glass: ['Glass', 'زجاجي'], tint: ['Tint', 'اللون'], noTint: ['No tint', 'بلا لون'], ownTint: ['Your own colour', 'لونك الخاص'], langL: ['العربية', 'English'],
  soundOff: ['Sound off', 'الصوت مغلق'], soundOn: ['Sound on', 'الصوت مفتوح'], chap: ['Chapter', 'الفصل'], read: ['Read my story', 'اقرأ قصتي'], introH: ['Eslam El-Shamy', 'إسلام الشامي'],
  hint: ['Scroll to walk in. Click a planet to enter its universe. Move the cursor to stir the sand, hold to blow it away.', 'مرّر للدخول. انقر كوكبًا لتدخل عالمه. حرّك المؤشر لتحريك الرمال، واضغط مطولًا لتذروها الرياح.'], hintT: ['Scroll to walk in. Tap a planet to enter its universe, hold to blow the sand away.', 'مرّر للدخول. انقر كوكبًا لتدخل عالمه، واضغط مطولًا لتذرو الرياح الرمال.'],
  tips: ['Click: ripple · Hold: wind', 'انقر: موجة · اضغط مطولًا: رياح'], tipsT: ['Tap: ripple · Hold: wind', 'انقر: موجة · اضغط مطولًا: رياح'], rooms: ['Scenes', 'المشاهد'],
  exK: ['Keep scrolling', 'واصل التمرير'], exT: ['Back to the site', 'العودة إلى الموقع'], exGo: ['Go now', 'اذهب الآن'],
  philK: ['The principles I work by', 'المبادئ التي أعمل بها'], philH: ['My philosophy', 'فلسفتي'],
  contact: ['Get in touch', 'تواصل معي'], cv: ['CV', 'السيرة الذاتية'], all: ['All projects', 'كل المشاريع'],
  tEnd: ["Let's talk", 'لنتحدث'], pj: ['Selected projects', 'مشاريع مختارة'], pjGo: ['See its projects', 'شاهد مشاريعه'], skip: ['Skip to the story', 'انتقل إلى القصة'], fall: ['Fall through the sand', 'انزل مع الرمل'], again: ['Begin again', 'ابدأ من جديد'], globeB: ['The globe', 'الكرة الأرضية'], pick: ['Pick a place', 'اختر مكانًا'] };
const s = k => S[k][L], pre = AR ? 'ar/' : '';
/* the universes, named and coloured as on the classic site; each one also has its own opening line */
const WHO = ['all', 'architecture', 'design', 'research'];
const UNI = { all: ['Multiverse', 'الكون المتعدد'], architecture: ['Architecture', 'العمارة'], design: ['Design', 'التصميم'], research: ['Research', 'البحث'] };
const TI = { all: ['Welcome to the void', 'أهلاً بك في الفراغ'], architecture: ['Let\'s build something', 'لنبنِ شيئاً'], design: ['Let\'s design something', 'لنصمم شيئاً'], research: ['Let\'s explore something', 'لنستكشف شيئاً'] };
/* what each planet holds, in the words of my earlier site: a city, a globe of shapes, a cloud of points */
const UQ = { architecture: ['Plans that think', 'مخططات تفكّر'], design: ['Shapes', 'أشكال'], research: ['Points', 'نقاط'] };
/* the projects in the work scene: [page, picture, title, kind], four for each universe in the site's own order (UNIVERSE in projects-data.js) */
const PR = { imet: ['imet', 'imet-1.webp', ['Explore Imet', 'استكشف إيمت'], ['Immersive media · 2026', 'وسائط غامرة · 2026']],
  sensors: ['compredict-sensors', 'compredict-hero.svg', ['COMPREDICT virtual sensors', 'حساسات COMPREDICT الافتراضية'], ['Website · 2026', 'موقع ويب · 2026']],
  dessau: ['digital-dessau', 'dessau-hero.svg', ['Digital Dessau', 'Digital Dessau'], ['Web app', 'تطبيق ويب']],
  bauhausifier: ['bauhausifier', 'bauhausifier-6.webp', ['The Bauhausifier', 'The Bauhausifier'], ['Installation · 2025', 'عمل تركيبي · 2025']],
  a2o: ['a2o', 'a2o-hero.svg', ['A2O Document Translator', 'A2O لترجمة المستندات'], ['Chrome extension', 'إضافة كروم']],
  bahrain: ['bahrain-pavilion', 'bahrain-pavilion-1.webp', ['Bahrain Pavilion', 'جناح البحرين'], ['Competition · Venice Biennale 2025', 'مسابقة · بينالي البندقية 2025']],
  murrine: ['murrine', 'cover-murrine.webp', ['Murrine', 'Murrine'], ['Educational center · 2024', 'مركز تعليمي · 2024']],
  hope: ['new-hope', 'cover-new-hope.webp', ['New Hope', 'الأمل الجديد'], ['Architecture thesis · 2021', 'مشروع تخرج معماري · 2021']],
  shell: ['biomorphic-shell', 'biomorphic-shell-5.webp', ['Biomorphic Shell', 'Biomorphic Shell'], ['Studio project · 2025', 'مشروع استوديو · 2025']] };
const PJ = { all: [PR.imet, PR.sensors, PR.dessau, PR.bauhausifier], architecture: [PR.bahrain, PR.murrine, PR.hope, PR.shell], design: [PR.sensors, PR.bauhausifier, PR.dessau, PR.a2o], research: [PR.imet, PR.bauhausifier, PR.murrine, PR.dessau] };
const PHIL = [['Collaboration before ownership', 'التعاون قبل التملّك'], ['Research leads, form follows', 'البحث يقود والشكل يتبع'], ['Make it to understand it', 'أصنعه لأفهمه'],
  ['Tools in service of people', 'الأدوات في خدمة الناس'], ['A clear process, no surprises', 'عملية واضحة بلا مفاجآت']];
document.querySelectorAll('[data-s]').forEach(e => { e.textContent = s(e.dataset.s); });
document.querySelectorAll('[data-s-label]').forEach(e => e.setAttribute('aria-label', s(e.dataset.sLabel)));
document.querySelectorAll('.classic').forEach(a => { a.setAttribute('href', AR ? 'ar/' : 'index.html'); a.setAttribute('aria-label', s('classicL')); a.title = s('classicL'); });
const lang = document.getElementById('lang'); lang.href = AR ? 'void.html' : 'ar/void.html'; lang.textContent = AR ? 'EN' : 'ع'; lang.lang = AR ? 'en' : 'ar'; lang.title = s('langL'); lang.setAttribute('aria-label', s('langL'));
lang.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || !window.LSW) return; e.preventDefault(); LSW.nav(!AR, lang.href); });   /* the reading-direction sweep plays on the other side */
document.querySelector('.skip').textContent = s('skip');
try { history.scrollRestoration = 'manual'; } catch (e) {}

const touch = matchMedia('(hover: none)').matches, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = Math.min(innerWidth, innerHeight) < 700;
const tall = innerHeight > innerWidth, TW = tall ? .56 : 1;

/* ---------------- the places I worked in; each one has its landmark, built when you pick it on the globe. lon, lat, geo: where it is and its shape in void-geo.js */
const CH = [
  { place: ['Bahrain', 'البحرين'], yr: '2021', lm: ['Bahrain World Trade Center, Manama', 'مركز البحرين التجاري العالمي، المنامة'],
    d: ['A Bachelor of Architecture at the University of Bahrain, and my first internship, at Planera Interiors in Manama.', 'بكالوريوس العمارة من جامعة البحرين، وأول تدريب لي في Planera Interiors بالمنامة.'] },
  { place: ['Egypt', 'مصر'], yr: '2022', lm: ['The pyramids of Giza', 'أهرامات الجيزة'],
    d: ['A year in Cairo as an architect and interior designer at Wayout Interiors.', 'عام في القاهرة معماريًا ومصممًا داخليًا في Wayout Interiors.'] },
  { place: ['Mexico', 'المكسيك'], yr: '2023', lm: ['El Castillo, Chichén Itzá', 'الكاستيو، تشيتشن إيتزا'],
    d: ['Architecture design projects in Mexico.', 'مشاريع تصميم معماري في المكسيك.'] },
  { place: ['Pakistan', 'باكستان'], yr: '2023', lm: ['Badshahi Mosque, Lahore', 'مسجد بادشاهي، لاهور'],
    d: ['Design and sales consultant at Chughtaiz Entreprise in Lahore.', 'مستشار تصميم ومبيعات في Chughtaiz Entreprise بلاهور.'] },
  { place: ['Italy', 'إيطاليا'], yr: '2024', lm: ['Rialto Bridge, Venice', 'جسر ريالتو، البندقية'],
    d: ['After a year as art director at Space Studio in Manama, a traineeship at the Venice studio of Zaha Hadid Architects.', 'بعد عام مديرًا فنيًا في Space Studio بالمنامة، تدريب في استوديو البندقية لدى زها حديد للعمارة.'] },
  { place: ['Germany', 'ألمانيا'], yr: '2026', lm: ['Anhalt University', 'جامعة أنهالت'],
    d: ['A Master of Integrated Design at Anhalt University, research with the Materiability Research Group, and multimedia design at Compredict in Darmstadt.', 'ماجستير التصميم المتكامل في جامعة أنهالت، وبحث مع مجموعة Materiability البحثية، وتصميم وسائط متعددة في Compredict بدارمشتات.'] }];
const GEOS = ['towers', 'pyramids', 'castillo', 'mosque', 'rialto', 'bauhaus'], WHERE = [[50.6, 26.2], [31.2, 30], [-99.1, 19.4], [74.3, 31.5], [12.3, 45.4], [10.4, 50.8]], NC = CH.length;
/* ---------------- the scenes, in the order you walk through them.
   g: its shape; ox: how far to the side it stands; e: the camera there, across and up; l: where it looks, across and up; w: the part of the walk to the next scene in which this one falls apart;
   ink: the colour of its light; s: which side the words are on */
const ROOMS = [
  { id: 'intro', ox: 0, e: [0, 2.05], l: [0, 4.1], ink: [236, 240, 252], k: ['The void', 'الفراغ'], h: null, d: null },
  { id: 'one', g: 'one', ox: 3.2, e: [-.8, 2.05], l: [.6, 4.3], ink: [214, 224, 255], k: ['Hello', 'مرحبًا'], h: ['It starts with one person', 'يبدأ الأمر بشخص واحد'], d: ['I am Eslam, an interdisciplinary designer and creative technologist. This is how my work came together.', 'أنا إسلام، مصمم متعدد التخصصات وتقني إبداعي. وهكذا اجتمع عملي.'] },
  { id: 'old', g: 'old', ox: 2.4, e: [-.6, 2.05], l: [.5, 3.9], ink: [176, 226, 190], k: ['Architecture first', 'العمارة أولًا'], h: ['Built on old stones', 'على حجارة قديمة'], d: ['I trained as an architect in Bahrain and worked as one in Cairo. Between the columns, a small screen was already glowing.', 'درست العمارة في البحرين وعملت معماريًا في القاهرة. وبين الأعمدة كانت شاشة صغيرة تضيء بالفعل.'] },
  { id: 'frame', g: 'frame', ox: 0, e: [0, 2.2], l: [0, 5], w: [.4, .97], ink: [255, 168, 128], pins: [[[-3.4, 9.6, .3], ['Architecture', 'العمارة']], [[2.4, 11.4, .3], ['Branding', 'الهوية البصرية']], [[4.1, 7, .3], ['Multimedia', 'الوسائط المتعددة']], [[-4.1, 4.6, .3], ['Product', 'المنتج']], [[3.6, 2.6, .3], ['Code', 'البرمجة']]],
    k: ['Five crafts', 'خمس حِرف'], h: ['Looked at through one frame', 'من إطار واحد'], d: ['Architecture, branding, multimedia, product and code. I stopped choosing between them and started to combine them.', 'العمارة والهوية والوسائط المتعددة والمنتج والبرمجة. توقفت عن الاختيار بينها وبدأت أجمعها.'] },
  { id: 'work', g: 'dunes', ox: 0, e: [0, 2.4], l: [0, 3.5], ink: [255, 196, 150], k: ['Selected work', 'أعمال مختارة'], h: ['The work', 'الأعمال'], d: ['Each planet holds its own projects. Click one and others rise from the sand; click a picture to open it.', 'لكل كوكب مشاريعه. انقر كوكبًا ليرتفع غيرها من الرمل، وانقر صورة لتفتحها.'] },
  { id: 'born', g: 'born', ox: 2.8, e: [-.7, 2.3], l: [.6, 5], ink: [255, 226, 190], k: ['From sketch to something real', 'من الرسم إلى شيء حقيقي'], h: ['Ideas have to come out', 'لا بد للأفكار أن تخرج'], d: ['I design it and then I make it work: a website, an installation, a dome, the map of a city.', 'أصمم الشيء ثم أجعله يعمل: موقع أو عمل تركيبي أو قبة أو خريطة مدينة.'] },
  { id: 'phil', g: 'gyro', ox: -5.5, e: [1.2, 2.05], l: [-2.4, 4.1], s: 'e', ink: [236, 240, 252], h: ['My philosophy', 'فلسفتي'] },
  { id: 'globe', g: 'globe', ox: 3, e: [-.6, 2.6], l: [.9, 5.1], ink: [190, 216, 255], k: ['6 countries · 4 continents', '6 دول · 4 قارات'], h: ['Worked across the world', 'عملت حول العالم'], d: ['Every place taught me another way to design. Pick one to stand in front of it.', 'علّمني كل مكان طريقة أخرى للتصميم. اختر واحدًا لتقف أمامه.'] },
  { id: 'shipped', g: 'shipped', ox: 1.4, e: [-.4, 2.5], l: [.6, 3.5], w: [.46, .98], ink: [255, 214, 150], k: ['Out in the world', 'خرجت إلى العالم'], h: ['Shipped', 'أُنجز وأُطلق'], ls: [['imet', ['Explore Imet', 'استكشف إيمت'], ['shown in the 360° dome at Market Hall, Plymouth', 'عُرض في قبة 360° في Market Hall، بليموث']], ['compredict-sensors', ['Virtual sensors', 'الحساسات الافتراضية'], ['a flight through eleven sensors, for COMPREDICT', 'رحلة عبر أحد عشر حساسًا، لدى COMPREDICT']],
      ['digital-dessau', ['Digital Dessau', 'Digital Dessau'], ['live beta, 26 landmarks', 'نسخة تجريبية متاحة، 26 معلمًا']], ['bauhausifier', ['The Bauhausifier', 'The Bauhausifier'], ['strike a pose, get Bauhaus architecture', 'اتخذ وضعية واحصل على عمارة باوهاوس']]] },
  { id: 'next', g: 'next', ox: 0, e: [-.2, 2.3], l: [0, 5.2], w: [.42, .98], ink: [255, 140, 120], k: ['Still loose sand', 'لا يزال رملًا'], h: ['What\'s next', 'ما القادم'], d: ['This scene has no shape yet. It could be something we make together.', 'لا شكل لهذا المشهد بعد. قد يكون شيئًا نصنعه معًا.'] },
  { id: 'end', g: 'end', ox: 0, e: [0, 4.6], l: [0, 5.6], ink: [220, 228, 255], k: ['The other side', 'الجانب الآخر'], h: ['Let\'s talk', 'لنتحدث'], d: ['Write to me from here, or keep scrolling to step back out to the site.', 'راسلني من هنا، أو واصل التمرير لتخرج إلى الموقع.'] }];
const N = ROOMS.length, SP = 58, at = id => ROOMS.findIndex(r => r.id === id), WORK = at('work'), GLOBE = at('globe'), PH = at('phil');
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const main = document.getElementById('rooms'), arrow = `<svg viewBox="0 0 16 16"><path d="${AR ? 'M13 8H3M7.500 3.500 3 8l4.500 4.500' : 'M3 8h10M8.500 3.500 13 8l-4.500 4.500'}"/></svg>`;
const HW = t => t.split(' ').map(w => `<span class="w" aria-hidden="true">${(AR ? [w] : [...w]).map(c => `<span class="lt" style="--d:${(Math.random() * .7).toFixed(2)}s">${esc(c)}</span>`).join('')}</span>`).join(' ');   /* a letter at a time and out of order, like film credits (Arabic a word at a time, so its letters stay joined) */
const about = `${pre}#about`, goL = (h, t, x = '') => `<a class="go" href="${h}"${x}>${esc(t)} <i aria-hidden="true">${arrow}</i></a>`;
main.innerHTML = ROOMS.map((r, k) => { const H = r.h ? r.h[L] : '', head = `${r.k ? `<p class="k">${esc(r.k[L])}</p>` : ''}<h2 class="t" aria-label="${esc(H)}">${HW(H)}</h2>${r.d ? `<p class="d">${esc(r.d[L])}</p>` : ''}`;
  const more = { one: goL(about, s('read')), old: '', frame: '', work: goL(`${pre}work.html`, s('all')), born: '',
    globe: `<div class="pl" role="group" aria-label="${esc(s('pick'))}">${CH.map((c, i) => `<button type="button" data-p="${i}" aria-pressed="false">${esc(c.place[L])} <small>${c.yr}</small></button>`).join('')}<button type="button" class="back" data-p="-1" hidden>${esc(s('globeB'))}</button></div>`,
    shipped: r.ls ? `<ul class="sh">${r.ls.map(q => `<li><a href="${pre}work/${q[0]}/"><b>${esc(q[1][L])}</b> <span>${esc(q[2][L])}</span></a></li>`).join('')}</ul>` : '', next: goL(`${pre}#contact`, s('contact')) + `<a class="go skl plain" href="basement/${AR ? '?l=ar' : ''}">${esc(s('fall'))}</a>`,
    end: `<p class="acts"><a class="btn" href="${pre}#contact">${esc(s('contact'))}</a><a class="btn o" href="assets/Eslam-ElShamy-CV.pdf">${esc(s('cv'))}</a><button type="button" class="btn o" id="again">${esc(s('again'))}</button></p>` };
  if (r.id === 'intro') return `<section class="room intro" data-k="0"><div class="lab c"><h1 class="sr">${esc(s('introH'))}</h1><p class="hint">${esc(s(touch ? 'hintT' : 'hint'))}</p><i class="arrow" aria-hidden="true"></i></div></section>`;
  if (r.id === 'phil') return `<section class="room" data-k="${k}"><div class="lab e"><p class="k">${esc(s('philK'))}</p><h2 class="t" aria-label="${esc(H)}">${HW(H)}</h2>
    <ol class="ph">${PHIL.map(p => `<li>${esc(p[L])}</li>`).join('')}</ol>${goL(about, s('read'))}</div></section>`;
  return `<section class="room ${r.id}" data-k="${k}"><div class="lab b">${head}${more[r.id]}</div></section>`; }).join('');
main.insertAdjacentHTML('beforeend', `<section class="exit" id="exitSec"><div class="ex-in" id="exIn"><p class="k">${esc(s('exK'))}</p><p class="ex-t">${esc(s('exT'))}</p><i class="ex-bar"><b id="exBar"></b></i>
  <a class="ex-go" href="${AR ? 'ar/' : 'index.html'}">${esc(s('exGo'))}</a></div></section>`);
main.insertAdjacentHTML('beforebegin', `<div class="uni planets" id="planets" role="group" aria-label="${esc(s('uniL'))}">${WHO.slice(1).map(w => `<button type="button" data-u="${w}"><span class="pn">${esc(UNI[w][L])}</span><span class="pq" aria-hidden="true">${esc(UQ[w][L])}</span></button>`).join('')}</div>`);
main.insertAdjacentHTML('beforebegin', `<nav class="pjs" id="pjs" aria-label="${esc(s('pj'))}">${[0, 1, 2, 3].map(() => '<a class="pj"><img alt="" decoding="async" draggable="false"><span><b></b><small></small></span></a>').join('')}</nav><button type="button" class="pgo" id="pgo">${esc(s('pjGo'))}</button><a class="skl" id="skA" href="basement/${AR ? '?l=ar' : ''}"><span>${esc(s('fall'))}</span></a><i class="fallv" aria-hidden="true"></i><div class="pins" id="pins" aria-hidden="true"></div>`);
const secs = [...main.querySelectorAll('.room')], labs = secs.map(x => x.querySelector('.lab'));
/* the chapter navigator: one mark per room down the side; click one to walk straight there */
const rnav = document.createElement('nav'); rnav.className = 'rnav'; rnav.setAttribute('aria-label', s('rooms'));
rnav.innerHTML = ROOMS.map((r, k) => `<button type="button" data-k="${k}"><span class="t">${esc(k ? r.h[L] : r.k[L])}</span><i></i></button>`).join('');
document.body.appendChild(rnav); const rbtn = [...rnav.querySelectorAll('button')];
const roomTop = k => { const s0 = secs[0], h = s0.offsetHeight; return s0.offsetTop + k * h + h / 2 - innerHeight / 2; };
const walk = k => scrollTo({ top: roomTop(k), behavior: calm ? 'auto' : 'smooth' });
rbtn.forEach(b => b.addEventListener('click', () => walk(+b.dataset.k))); document.getElementById('again').addEventListener('click', () => walk(0));
/* names that hang in a scene: the five crafts on the frame, the six places on the globe */
const PINS = [], pinEl = document.getElementById('pins'); const addPin = (k, p, t, i = -1) => { const el = document.createElement('span'); el.textContent = t; pinEl.append(el); PINS.push({ k, p, i, el, o: -1 }); };
ROOMS.forEach((r, k) => (r.pins || []).forEach(q => addPin(k, q[0], q[1][L]))); CH.forEach((c, i) => { const a = WHERE[i][0] * Math.PI / 180, b = WHERE[i][1] * Math.PI / 180, q = 5.1 * 1.17; addPin(GLOBE, [Math.cos(b) * Math.sin(a) * q, Math.sin(b) * q, Math.cos(b) * Math.cos(a) * q], c.place[L], i); });
document.body.insertAdjacentHTML('beforeend', `<span class="tips" aria-hidden="true">${esc(s(touch ? 'tipsT' : 'tips'))}</span>`);

/* ---------------- WebGL: every scene is the same body of sand. Its grains are drawn where one room has them, where the next one has them, or on their way between the two;
   all of that is worked out on the graphics card from the scroll position, so nothing jumps however you move. The shapes themselves come from void-geo.js, a worker. */
const cv = document.getElementById('gl');
const gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
if (!gl) { document.body.classList.add('nogl'); document.getElementById('boot').remove(); return; }
const M = small ? 130000 : 420000, MG = small ? 60000 : 210000, MD = small ? 500 : 1500;   /* grains in the buildings, on the ground, in the air */

/* shared by all three: a slow swirling wind, and a lens (grains away from the focus go large and faint) */
const LIB = `#version 300 es
precision highp float; precision highp sampler2D;
uniform mat4 uVP; uniform vec3 uEye, uRt, uUp; uniform float uT, uDpr, uH, uFocus, uAp, uAspect, uGain, uCalm, uLx, uLon; uniform vec3 uLc; uniform vec4 uM[3]; uniform vec4 uPulse[4];
vec3 wind(vec3 p, float t) { return vec3(sin(p.y * 1.1 + t) + sin(p.z * .7 - t * .8 + 1.3), sin(p.z * .9 + t * .7) + sin(p.x * .8 - t * .5 + 2.1), sin(p.x * 1.05 - t * .6) + sin(p.y * .9 + t * .9 + .7)) * .5; }
vec3 swirl(vec3 p, float t) { vec3 a = wind(p * .33, t * .5); return a * .7 + wind(p * .9 + a * 1.4, t * .8) * .3; }
/* px across for a grain of this size at this depth, and how much light is left in each of its pixels */
vec2 lens(float world, float depth) { float raw = world * uH / depth, coc = abs(1.0 - uFocus / depth) * uAp * uDpr, px = max(raw, 1.15 * uDpr), s = min(px + coc, 46.0 * uDpr); return vec2(s, min(1.0, raw / px + .25) * pow(px / s, 1.55)); }
/* the laser: a thin upright slice of the scene, bright on the line with a little spill beside it */
float laser(vec4 c) { if (c.w < .1) return 0.0; float d = abs(c.x / c.w - uLx) * uAspect; return uLon * (exp(-d * d * 26000.0) + .16 * exp(-d * d * 900.0)); }
/* the pointer stirs the sand: it is carried along the way the pointer moves, with a trail behind it */
vec4 stir(vec3 p, float r) { vec4 o = vec4(0.0); vec4 c = uVP * vec4(p, 1.0); if (c.w < .1) return o; vec2 nd = c.xy / c.w;
  for (int i = 0; i < 3; i++) { vec2 d = (nd - uM[i].xy) * vec2(uAspect, 1.0); float g = exp(-dot(d, d) * 34.0); vec2 v = uM[i].zw; o.xyz += (uRt * v.x + uUp * v.y) * g * (.35 + r) * c.w; o.w += g; }
  o.xyz += swirl(p * 1.3 + r * 2.0, uT * 1.3) * min(o.w, 1.0) * length(uM[0].zw) * 5.0; o.w = min(o.w, 1.0);
  for (int i = 0; i < 4; i++) { vec4 q = uPulse[i]; if (q.w <= 0.0) continue; float d = length((nd - q.xy) * vec2(uAspect, 1.0)), life = max(0.0, 1.0 - q.z / 2.2), k = d - q.z * .95, w = exp(-k * k * 130.0) * life * life; o.xyz += (uUp * .55 + swirl(p * 2.0, uT) * .5) * w * (.3 + r) * 1.1; o.w = max(o.w, w * 1.6); }
  return o; }
`;
const VS = LIB + `
layout(location=0) in vec3 aA; layout(location=1) in vec4 aAn; layout(location=2) in vec3 aB; layout(location=3) in vec4 aBn; layout(location=4) in vec3 aC; layout(location=5) in vec4 aCn; layout(location=6) in vec4 aR; 
uniform float uVx, uVt, uVs, uVf; uniform vec3 uVc; uniform float uMir, uZA, uZB, uF, uWipe, uWO, uHold, uBlow, uHA, uHB, uPeek, uPH, uCxA, uCxB, uAcc, uSkT, uDive; uniform vec2 uSk; uniform vec4 uSA, uSB, uSC; uniform vec3 uInk, uPA[4], uPB[4], uPK[4], uLight;
out vec4 vCol; out float vBig;
float ease(float t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
/* the vortex the sand comes out of and goes back into: the same formula as in sandveil.js, so the dots that cross from page to page stand among these */
vec2 vortex(vec4 s, float t) { float u = pow(s.x, .62), r = .05 + .95 * u, a = floor(s.y * 3.0) / 3.0 * 6.2831853 + (s.z - .5) * (2.3 - 1.5 * u) + u * 3.7 - t * .6; vec2 q = vec2(cos(a) * r, sin(a) * r * .44 + (s.w - .5) * .13 * (1.0 - u)); return vec2(q.x * .966 + q.y * .259, -(q.y * .966 - q.x * .259)); }
/* the globe turns: s = its angle, its tilt, where it stands, whether this is the globe. It is never mirrored, not even on the Arabic side */
void spin(inout vec3 p, inout vec3 n, vec4 s) { if (s.w < .5) return; vec3 c = vec3(s.z, 6.1, 0.0), q = p - c; float a = cos(s.x), b = sin(s.x), d = cos(s.y), e = sin(s.y);
  q = vec3(q.x * a + q.z * b, q.y, q.z * a - q.x * b); q = vec3(q.x, q.y * d - q.z * e, q.y * e + q.z * d); p = c + q * vec3(uMir, 1.0, 1.0); n = vec3(n.x * a + n.z * b, n.y, n.z * a - n.x * b); n = vec3(n.x, n.y * d - n.z * e, n.y * e + n.z * d) * vec3(uMir, 1.0, 1.0); }
/* running sand: from the middle of the rings down to where it lands, over and over */
vec3 pour(vec3 p, float cx, float t, out float k) { float f = fract(t * .16 + aR.x + aR.y * .37); k = smoothstep(0.0, .04, f) * smoothstep(1.0, .9, f); float y = 5.9 * (1.0 - f * f); vec2 c = vec2(cx, 0.0); return vec3(mix(c, p.xz, pow(f, .85) * (.92 + .08 * aR.z)), y).xzy; }
/* the hole in the floor: sand circles it, faster the closer it gets, tips over the edge and falls. From above only the edge shows; on the way down, all of it */
vec3 sink(out float k) { float f = fract(uSkT * (.06 + .03 * aR.y) + aR.x), g = min(f / .7, 1.0), h = max(f - .7, 0.0) / .3, r = mix(2.9, .95, pow(g, 1.5)) - .3 * h + (aR.w - .5) * .22, a = (floor(aR.z * 5.0) + pow(fract(aR.z * 5.0), 1.7)) * 1.2566 + 4.6 * g * g + 5.0 * h, y = .42 * exp(-(r - 2.2) * (r - 2.2) * 3.5) - .5 * smoothstep(1.7, .9, r) - 15.0 * h * h + .05 * aR.y;
  k = smoothstep(0.0, .1, f) * smoothstep(1.0, .85, f) * mix(smoothstep(-1.3, -.4, y), 1.0, uDive); return vec3(uSk.x + cos(a) * r, y, uSk.y + sin(a) * r); }
/* the figures are never still: a slow wave runs down their strands */
vec3 sway(vec3 p, float t) { float h = p.y * 1.5 - t * 1.1; return vec3(sin(h + p.z * 1.3), .3 * sin(h * .8 + p.x * 2.0), cos(h * .85 + p.x * 1.6)) * .085; }
void main() {
  vec3 A = aA, B = aB, C = aC; float ea = aAn.w, eb = aBn.w, ka = 1.0, kb = 1.0; bool ska = ea < -.7 && ea > -.9, skb = eb < -.7 && eb > -.9;
  if (ska) { A = sink(ka); ea = .6; } if (skb) { B = sink(kb); eb = .6; }
  if (ea < -.7) { A = pour(A, uCxA, uT, ka); ea = .34; } else if (ea < 0.0) { A += sway(A, uT); ea = -ea; } if (eb < -.7) { B = pour(B, uCxB, uT, kb); eb = .34; } else if (eb < 0.0) { B += sway(B, uT); eb = -eb; }
  vec3 na = aAn.xyz, nb = aBn.xyz, nc = aCn.xyz; spin(A, na, uSA); spin(B, nb, uSB); spin(C, nc, uSC);
  A.x *= uMir; B.x *= uMir; C.x *= uMir; A.z += uZA; B.z += uZB; C.z += uZA; na.x *= uMir; nb.x *= uMir; nc.x *= uMir;
  /* changing universe, or picking a place on the globe: the sand is swept up and laid down again as the next thing, outwards from where you clicked */
  float sw = 1.0;
  if (uWipe < 8.0) { vec4 q = uVP * vec4(C, 1.0); sw = ease(clamp((uWipe - abs(q.x / max(q.w, .1) - uWO) - aR.x * .25) / .7, 0.0, 1.0));
    { float h = sin(sw * 3.14159); na = mix(nc, na, sw); A = mix(C, A, sw) + (swirl(mix(C, A, sw) + aR.y, uT) * vec3(1.6, 1.0, 1.6) + vec3(0.0, -.9 * aR.z, .8 * aR.y)) * h; ea = mix(abs(aCn.w), ea, sw); } }
  /* from one room to the next: a building crumbles from the top, its sand runs low along the ground, and the next one is built from the ground up */
  float lead = aR.x * .3 + (1.0 - clamp(A.y / 12.0, 0.0, 1.0)) * .1 + clamp(B.y / 12.0, 0.0, 1.0) * .1, m = clamp(uF * 1.5 - lead, 0.0, 1.0), e = ease(m), skf = (ska ? 1.0 - e : 0.0) + (skb ? e : 0.0), fly = 4.0 * e * (1.0 - e);
  vec3 p; float form = 1.0;
  if (uCalm > .5) { float q = step(.5, uF); p = mix(A, B, q); form = abs(uF * 2.0 - 1.0); e = q; }
  else { float low = pow(aR.y, 2.0) * 4.6 + .05, xz = e, y1 = mix(A.y, low, ease(clamp(m * 2.0, 0.0, 1.0))), y2 = mix(low, B.y, ease(clamp(m * 2.0 - 1.0, 0.0, 1.0)));
    p = vec3(mix(A.x, B.x, xz), m < .5 ? y1 : y2, mix(A.z, B.z, xz)); vec3 s = swirl(vec3(p.x * .5, p.y * .8, p.z * .28) + aR.w * .9, uT); p += s * vec3(4.6, .8 + low * .5, 3.0) * fly; p.x += (aR.z - .5) * 11.0 * fly * fly; p.y = max(p.y, skf > .97 ? -40.0 : .02 + aR.y * .05); }
  vec3 nn = normalize(mix(na, nb, e) + 1e-5); float flat_ = step(.2, length(mix(na, nb, e))), edge = mix(ea, eb, e) , built = max(1.0 - fly * 3.0, 0.0), vq = 1.0 - ease(clamp((1.0 - uVx) * 1.8 - aR.x * .4 - aR.y * .4, 0.0, 1.0)); built *= 1.0 - smoothstep(0.0, .3, vq);
  if (uCalm < .5) { /* at rest the sand still breathes, and a few grains keep slipping off and falling */
    p += swirl(p * 1.6 + aR.w * 3.0, uT * .9) * .014; float slip = step(.955, aR.w) * built, ph = fract(uT * (.05 + aR.y * .05) + aR.z); vec3 fall = swirl(p + aR.x, uT * .8) * vec3(1.7, .2, 1.1) * ph; fall.x += ph * .8; p += fall * slip; p.y = mix(p.y, p.y * (1.0 - ph * ph) + .03, slip); edge = mix(edge, .5 * (1.0 - ph), slip); flat_ *= 1.0 - slip; }
  vec4 st = stir(p, aR.y); p += st.xyz * (1.0 - uCalm);
  /* holding: a wind takes it apart; letting go lets it settle again. blow: the same wind carries everything off when a page opens */
  float hw = uHold * (.25 + aR.y) ; if (hw > 0.0) p += (swirl(p * .55 + aR.w, uT * 1.6) * vec3(3.4, 2.2, 2.6) + vec3(1.4 * uMir, .5, .9)) * hw;
  float bl = clamp(uBlow * 1.5 - aR.x * .5, 0.0, 1.0); bl *= bl; p += (vec3(15.0 * uMir, 2.0, 5.0) * (.4 + aR.y) + swirl(p * .4, uT * 2.0) * 6.0) * bl; p.y = max(p.y, skf > .97 ? -40.0 : .02);
  /* the way in and the way out: every grain unwinds from the vortex to its place, or is wound back into it */
  if (vq > 0.0) { vec3 d = p - uVc; float x = dot(d, uRt), y = dot(d, uUp), h = sin(vq * 3.14159), an = -h * (.7 + aR.z * 1.5); vec3 rest = d - uRt * x - uUp * y; vec2 o = mix(vec2(x, y), vortex(aR, uVt) * uVs, vq); o = vec2(o.x * cos(an) - o.y * sin(an), o.x * sin(an) + o.y * cos(an)) * (1.0 + .16 * h); p = uVc + uRt * o.x + uUp * o.y + rest * (1.0 - vq) + swirl(p * .5 + aR.w, uT) * 1.3 * h; }
  vec3 to = uEye - p; float dist = length(to); vec4 c = uVP * vec4(p, 1.0); float depth = max(c.w, .05);
  /* light: a low lamp that wanders; walls are dust, edges are bright, round things glow at their rim, and what faces away is hidden while a building stands */
  float nv = dot(nn, to / max(dist, .01)), face = mix(1.0, smoothstep(-.06, .1, nv), flat_ * built), L = .22 + .78 * max(dot(nn, uLight), 0.0), rim = pow(1.0 - clamp(nv, 0.0, 1.0), 3.0) * flat_;
  float lum = mix(mix(.2, .36 * L, flat_) + rim * .5, 1.0, clamp(edge, 0.0, 1.0)); lum = mix(.36 + .8 * aR.z, lum, built); lum *= .38 + .5 * aR.z + 3.4 * step(.965, fract(aR.z * 37.0 + aR.x * 11.0));   /* most grains are dull, a few catch the light */
  float tw = .8 + .2 * sin(uT * (.8 + aR.z * 2.0) + aR.w * 60.0), sp = pow(.5 + .5 * sin(uT * (.5 + aR.y) + aR.x * 400.0), 36.0); lum = lum * tw + sp * 1.3 * (.25 + edge) * built + st.w * (.12 + min(length(uM[0].zw) * 9.0, .4));
  lum *= 1.0 + 6.0 * uDive * skf;
  float foot = 1.0 + .5 * exp(-max(p.y, 0.0) * 1.4) * built;
  vec2 ls = lens(.021 * (.7 + .7 * aR.z), depth); float hs = mix(1.0, .5 + 1.5 * fract(aR.w * 5.17), max(mix(uHA, uHB, sw), uPeek * uPH * .6));
  float nf = smoothstep(1.0, mix(13.0, 4.0, built), depth) * step(0.0, c.w), fog = 1.0 - smoothstep(46.0, 104.0, depth), a = lum * face * ls.y * nf * fog * foot * form * mix(ka, kb, e) * (1.0 - bl) * uGain * .27 * mix(1.0, .16 * uVf, smoothstep(.3, 1.0, vq));
  /* a third of the grains take the universe's own inks; the rest stay white */
  int ci = fract(aR.w * 13.7) < .34 ? int(fract(aR.z * 71.3) * 2.999) : -1; vec3 ia = ci < 0 ? uInk : uPA[ci], ib = ci < 0 ? uInk : uPB[ci], pk = ci < 0 ? uInk : uPK[ci];
  vec3 col = mix(mix(ia, ib, sw), pk, uPeek * .6); col = mix(col, mix(uPA[3], uPB[3], sw), min(1.0, st.w * uAcc));
  float lz = laser(c) * (1.0 - bl); col = mix(col, uLc, min(1.0, lz * 1.1)); a = a * (1.0 + lz * 2.2) + lz * .1 * ls.y * nf * fog * form;
  float ps = ls.x * hs * (1.0 + lz * .5);
  vCol = vec4(col, a); vBig = smoothstep(3.0, 9.0, ps / uDpr); gl_Position = a < .002 ? vec4(2.0, 2.0, 2.0, 1.0) : c; gl_PointSize = ps; }`;
/* the ground: dunes that go on for ever (the same grains wrap round the camera), lit by whatever stands on them, with gusts running over */
const VG = LIB + `
layout(location=0) in vec4 aR; uniform vec4 uPA_, uPB_, uPl[3], uPc[3]; uniform float uFade; uniform vec3 uInk, uHole; out vec4 vCol; out float vBig;
float dune(vec2 q) { return sin(q.x * .16 + sin(q.y * .11) * 1.3) * .34 + sin(q.y * .21 - q.x * .07) * .3 + sin(q.x * .9 + sin(q.y * .5) * 1.6 + q.y * 1.7) * .035; }
void main() { bool near = aR.w < .42; float LZ = near ? 30.0 : 118.0, WX = near ? 44.0 : 190.0; vec3 p; float back = uEye.z + 1.5;
  p.x = (aR.x - .5) * WX; p.x += uEye.x - mod(uEye.x, .0001); p.z = back - mod(back - aR.y * LZ, LZ); float cell = floor((back - aR.y * LZ) / LZ); p.x += (fract(sin(cell * 12.9898 + aR.z * 78.233) * 43758.5453) - .5) * 6.0;
  vec2 q = p.xz; float da = length((q - uPA_.xy) * vec2(1.0, 1.15)), db = length((q - uPB_.xy) * vec2(1.0, 1.15)), flatten = max(exp(-da * da / 150.0) * uPA_.z, exp(-db * db / 150.0) * uPB_.z);
  float path = 1.0 - exp(-pow((p.x - uEye.x) / 9.0, 2.0)); float h = dune(q), hx = dune(q + vec2(.25, 0.0)) - h, hz = dune(q + vec2(0.0, .25)) - h; p.y = (h + .25) * (1.0 - flatten) * (.35 + .9 * path) - .1 * (1.0 - flatten);
  float t = uT * (1.0 - uCalm), gust = smoothstep(.15, 1.0, sin(q.x * .11 - t * .34 + sin(q.y * .09 + t * .12) * 1.7)), hop = pow(aR.z, 9.0) * gust; p += vec3(1.0, .7, .2) * hop * (.6 + .5 * sin(t * 1.4 + aR.x * 50.0)); p += swirl(p + aR.w, t) * (.02 + hop * .5);
  vec4 st = stir(p, aR.z); st.y = abs(st.y); p += st.xyz * .6 * (1.0 - uCalm);
  vec4 c = uVP * vec4(p, 1.0); float depth = max(c.w, .05); vec3 nm = normalize(vec3(-hx * 4.0, 1.0, -hz * 4.0));
  float pool = uPA_.z * (.42 * exp(-da * da / 60.0) + .26 * exp(-da / 8.0)) + uPB_.z * (.42 * exp(-db * db / 60.0) + .26 * exp(-db / 8.0)), rake = pow(clamp(dot(nm, normalize(vec3(.75, .32, -.55))) * 1.35, 0.0, 1.0), 2.0);
  float sp = pow(.5 + .5 * sin(uT * (.4 + aR.z) + aR.x * 600.0), 40.0), lum = (.05 + .12 * rake + .12 * gust * rake + pool) * (.3 + .6 * aR.z + 2.4 * step(.95, fract(aR.z * 37.0 + aR.x * 11.0))) + sp * (.15 + pool * .8) + hop * .4 + st.w * .32;
  vec3 tn = vec3(0.0); float tg = 0.0; for (int i = 0; i < 3; i++) { vec2 d = q - uPl[i].xz; float g = exp(-dot(d, d) / 34.0) * uPc[i].w; tn += uPc[i].rgb * g; tg += g; }
  vec3 gc = mix(uInk, tn / max(tg, 1e-4), tg / (tg + lum * .5 + 1e-4)); lum += tg * (.2 + .8 * aR.z);   /* the planets colour the dunes under them */
  vec2 ls = lens(.026 * (.6 + .9 * aR.z), depth); float nf = smoothstep(.6, 2.6, depth) * step(0.0, c.w), fog = 1.0 - smoothstep(30.0, 100.0, depth), late = fract(aR.x * 91.7 + aR.z * 37.3) * .82, on = smoothstep(late, late + .18, uFade), a = lum * ls.y * nf * fog * on * uGain;   /* the ground comes and goes grain by grain: dimmed all at once, its faint colours would end in hard edges */
  a *= 1.0 - uHole.z * (1.0 - smoothstep(.95, 1.7, length(q - uHole.xy)));   /* no floor over the hole */
  float lz = laser(c); a = a * (1.0 + lz * 2.4) + lz * .34 * ls.y * nf * fog * on;
  vCol = vec4(mix(gc, uLc, min(1.0, lz * 1.1)), a); vBig = smoothstep(3.0, 9.0, ls.x / uDpr); gl_Position = a < .002 ? vec4(2.0, 2.0, 2.0, 1.0) : c; gl_PointSize = ls.x; }`;
/* the air: a few slow motes, out of focus close to the lens */
const VD = LIB + `
layout(location=0) in vec4 aR; uniform float uFade; uniform vec3 uInk; out vec4 vCol; out float vBig;
void main() { vec3 S = vec3(46.0, 15.0, 52.0), b = vec3(uEye.x - 23.0, .1, uEye.z - 51.0), v = vec3(.22 + aR.w * .2, .05 * (aR.w - .5), .12); vec3 p = b + mod(aR.xyz * S + v * uT * (1.0 - uCalm) - b, S); p.y = .1 + fract(aR.y + sin(uT * .05 + aR.x * 6.0) * .02) * 14.0; p += swirl(p * .5 + aR.w * 4.0, uT * .6) * .9;
  vec4 st = stir(p, aR.w); p += st.xyz; vec4 c = uVP * vec4(p, 1.0); float depth = max(c.w, .05); vec2 ls = lens(.045 * (.5 + aR.w), depth);
  float a = (.2 + .5 * aR.w * aR.w) * ls.y * smoothstep(.8, 2.4, depth) * step(0.0, c.w) * (1.0 - smoothstep(28.0, 50.0, depth)) * uFade; vCol = vec4(uInk, a + st.w * .1 * ls.y); vBig = 1.0; gl_Position = c; gl_PointSize = ls.x; }`;
/* the three universes: glass planets of sand, each with its own world turning inside, and dotted threads between them with a spark on each.
   aI: which planet, what the grain is (0 the glass, 1 the world inside, 2 a thread, 3 loose dust around it), how bright */
const VP_ = LIB + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aI; layout(location=2) in vec4 aR;
uniform vec4 uPl[3], uPc[3]; uniform vec3 uPs[3]; uniform float uForm, uFade, uHold, uBlow, uPx; uniform vec3 uInk; out vec4 vCol; out float vBig;
void main() { int i = int(aI.x + .5); vec4 P = uPl[i]; vec3 col = uPc[i].rgb, s = uPs[i], p, n = vec3(0.0, 0.0, 1.0); float t = uT * (1.0 - uCalm), R = P.w, lum = aI.z, ty = aI.y, em = s.y, fi = float(i);
  if (ty > 1.5 && ty < 2.5) { int j = i == 2 ? 0 : i + 1; vec3 d = uPl[j].xyz - P.xyz; float len = length(d); d /= max(len, .01); p = P.xyz + d * mix(R * 1.05, len - uPl[j].w * 1.05, aP.x); p.y -= sin(aP.x * 3.14159) * len * .06; float f = aP.x - fract(t * .1 + fi * .33), sp = exp(-f * f * 1600.0); lum = .16 + sp * 2.6; col = mix(mix(uInk, mix(col, uPc[j].rgb, aP.x), .35), col, min(sp, 1.0)); }
  else { float an = ty < .5 ? t * .05 : t * (.16 + .04 * fi) + fi * 2.0, c = cos(an), k = sin(an); vec3 q = vec3(aP.x * c + aP.z * k, aP.y, aP.z * c - aP.x * k); if (ty > 2.5) { float w = t * (.12 + .1 * aR.x); q = vec3(q.x * cos(w) + q.z * sin(w), q.y, q.z * cos(w) - q.x * sin(w)); }
    float tl = .22 - fi * .2; q.xy = mat2(cos(tl), sin(tl), -sin(tl), cos(tl)) * q.xy; n = normalize(q); p = P.xyz + q * R; vec3 to = normalize(uEye - p); float nv = dot(n, to);
    if (ty < .5) { float rim = 1.0 - abs(nv); lum = .035 + 1.5 * pow(rim, 5.0) + .22 * rim * rim + .3 * pow(max(dot(n, normalize(vec3(-.5, .75, .45))), 0.0), 14.0); col = mix(col, uInk, .12); }
    else if (ty < 1.5) { lum *= .45 + .75 * smoothstep(-.7, .8, dot(q, to)); col = mix(col, uInk, .1 + .5 * step(.93, aR.w)); } }
  p += swirl(p * 1.4 + aR.w * 3.0, t * .8) * (ty > 2.5 ? .12 : .012) * R * (1.0 + s.z * 3.0);
  lum *= .45 + .6 * aR.z + 2.0 * step(.96, fract(aR.z * 37.0 + aR.x * 11.0)); lum *= .85 + .15 * sin(t * (1.0 + aR.z * 2.0) + aR.w * 60.0);
  /* entering one: its glass bursts and rushes past, then gathers again */
  float b = s.x; if (b > 0.0 && b < 1.0 && ty < .5) { float g = 1.0 - pow(1.0 - min(b / .8, 1.0), 3.0); p += (n * (3.0 + 16.0 * aR.y) + swirl(p * .3, uT) * 3.0) * g * (b < .8 ? 1.0 : 0.0); lum = b < .8 ? (lum + .7) * pow(1.0 - b / .8, 1.4) : lum * smoothstep(.8, 1.0, b); }
  /* they gather out of the sand on the ground when the page opens */
  float f = clamp(uForm * 1.6 - aR.x * .6, 0.0, 1.0); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); float ga = aR.y * 6.2832, gr = sqrt(-log(max(aR.z, .004))); vec3 from = vec3(P.x + cos(ga) * gr * 5.0, .05, P.z + sin(ga) * gr * 3.4); p = mix(from, p, f) + swirl(p * .6 + aR.w * 2.0, uT) * vec3(1.6, .8, 1.2) * sin(f * 3.14159); lum *= mix(.35, 1.0, f) * smoothstep(aR.w * .12, aR.w * .12 + .06, uForm);   /* nothing lies there before its time */
  vec4 st = stir(p, aR.y); p += st.xyz * .3 * (1.0 - uCalm); p += swirl(p * .9 + aR.w, uT * 1.4) * R * uHold * (.2 + .5 * aR.y); float bl = clamp(uBlow * 1.5 - aR.x * .5, 0.0, 1.0); p += (vec3(12.0, 2.0, 4.0) + swirl(p * .4, uT * 2.0) * 5.0) * bl * bl;
  vec4 c = uVP * vec4(p, 1.0); if (ty < 1.5 || ty > 2.5) { float w0 = (uVP * vec4(P.xyz, 1.0)).w, k = max(max(1.0 - f, smoothstep(0.0, .1, b)), bl); c.w = mix(w0, c.w, k); }   /* seen as if from far off, so they stay round near the edge of the picture */
  float depth = max(c.w, .05); vec2 ls = lens(.021 * (.7 + .7 * aR.z), depth); float gn = ty > 1.5 ? .8 : uPx * pow(R, 1.45) , a = lum * em * ls.y * gn * smoothstep(.8, 4.0, depth) * step(0.0, c.w) * (1.0 - bl) * uFade;
  float lz = laser(c); a *= 1.0 + lz * 1.6; vCol = vec4(col, a); vBig = smoothstep(3.0, 9.0, ls.x / uDpr); gl_Position = a < .002 ? vec4(2.0, 2.0, 2.0, 1.0) : c; gl_PointSize = ls.x; }`;
/* how firmly the sand holds at a place in a picture (across, down): whole in the middle, nothing at an edge that wanders like a dune's */
const RIM = `
float rim(vec2 q, float i, float t) { float a = sin(q.y * 5.0 + i * 2.1 + t * .22) * .035 + sin(q.y * 17.0 + q.x * 6.0 - i * 1.3 - t * .31) * .022, b = sin(q.x * 5.5 + i * 1.7 - t * .2) * .04 + sin(q.x * 15.0 - q.y * 5.0 + i * 2.6 + t * .27) * .026; vec2 k = abs(q - .5) * 2.0; k *= k; float o = dot(k, k) + (a + b) * 2.0;
  return smoothstep(.03, .2, q.x + a) * smoothstep(.03, .2, 1.0 - q.x + a * .8 + b * .4) * smoothstep(.04, .24, q.y + b) * smoothstep(.04, .4, 1.0 - q.y + b * 1.3) * (1.0 - smoothstep(.62, 1.3, o)); }`;
/* the projects: sheets of sand lifted out of the dune, a grain for every spot, coloured by the picture itself. They have no frame: towards the edge fewer and fewer grains hold on, and the
   loose ones drift off and pour back down. aP: across, down, which of the four. uJs: how far it has risen, hovered, turned. uG: how far under its middle the dune lies */
const VJ = LIB + RIM + `
layout(location=0) in vec3 aP; layout(location=2) in vec4 aR; uniform vec4 uJ[4]; uniform vec3 uJs[4]; uniform float uG[4]; uniform vec3 uFw, uInk; uniform float uMix, uHold, uBlow, uPs, uHW, uFade; uniform vec2 uCell; uniform sampler2D uTa, uTb; out vec4 vCol; out float vBig;
float es(float f) { return f * f * f * (f * (f * 6.0 - 15.0) + 10.0); }
void main() { int i = int(aP.z + .5); float t = uT * (1.0 - uCalm); vec4 P = uJ[i]; vec2 uv = aP.xy + (aR.xy - .5) * uCell * .5; vec3 rt = uRt * cos(uJs[i].z) + uFw * sin(uJs[i].z), at = P.xyz + rt * (uv.x * 2.0 - 1.0) * P.w + uUp * (1.0 - uv.y * 2.0) * P.w * uHW;
  float f = es(clamp(uJs[i].x * 1.75 - aR.x * .3 - aP.y * .45, 0.0, 1.0)), mm = clamp(uMix * 1.5 - aR.x * .25 - mix(1.0 - aP.y, aP.y, step(.5, uMix)) * .25, 0.0, 1.0), m = step(.5, mm), G = uG[i]; f = min(f, es(abs(mm * 2.0 - 1.0))); float air = sin(f * 3.14159);   /* a new universe: the old four sink back into the dune, the next four come up */
  /* it lies along the dune, then streams up, the top of the picture first, and opens out */
  vec3 from = P.xyz + rt * ((uv.x - .5) * 2.4 + (aR.y - .5) * 1.5) * P.w - uUp * (G + (aR.z - .7) * P.w * .1), p = from + (at - from) * f; p -= rt * (uv.x - .5) * P.w * 1.3 * air;
  p += swirl(p * .9 + aR.w * 2.0, uT) * P.w * vec3(.7, .3, .6) * air;
  p += uFw * (sin(uv.x * 6.0 + uv.y * 3.5 - t * .5 + aP.z) * .05 + sin(uv.y * 9.0 + t * .35) * .02) * P.w * f + swirl(p * 2.2 + aR.w * 3.0, t * .9) * P.w * .006;
  /* the loose ones */
  float key = fract(aR.z * 91.7 + aR.x * 7.3) * .92 + .04, rm = rim(uv, aP.z, t), lo = max(1.0 - smoothstep(-.05, .05, rm - key), step(.985, aR.w)) * smoothstep(.6, 1.0, f), ph = fract(t * (.045 + .05 * aR.y) + aR.w * 7.31), low = smoothstep(.3, 1.0, uv.y), hg = G + (1.0 - uv.y * 2.0) * P.w * uHW;
  p += lo * P.w * (rt * (aR.y - .5 - (uv.x - .5) * .45) + uUp * (fract(aR.w * 23.1) - .5 + (uv.y - .5) * .35) * uHW) * (.5 - .3 * rm);   /* they start scattered, so no straight line is left */
  p += lo * (rt * ((uv.x - .5) * .5 + .3 * sin(t * .17 + aP.z * 1.7) + .12) * ph * P.w + swirl(p * 1.1 + aR.w * 2.0, t) * P.w * .3 * ph - uUp * hg * ph * ph * mix(.45, 1.0, low));
  vec4 st = stir(p, aR.y); p += st.xyz * .5 * (1.0 - uCalm); p += (swirl(p * .9 + aR.w, uT * 1.5) * 1.3 + vec3(.5, .3, .2)) * uHold * (.2 + aR.y); float bl = clamp(uBlow * 1.5 - aR.x * .5, 0.0, 1.0); bl *= bl; p += (vec3(7.0, 1.2, 2.0) * (.4 + aR.y) + swirl(p * .5, uT * 2.0) * 3.0) * bl; p.y = max(p.y, -3.0);
  vec4 c = uVP * vec4(p, 1.0); vec2 tc = vec2(uv.x, (clamp(uv.y, .006, .994) + aP.z) / 4.0); vec3 pic = mix(texture(uTa, tc).rgb, texture(uTb, tc).rgb, m); pic *= pic;
  float l = dot(pic, vec3(.3, .59, .11)); vec3 col = pic * (1.45 - .85 * l) + vec3(.012, .014, .02); col *= .74 + .4 * aR.z + .5 * step(.985, fract(aR.z * 37.0 + aR.x * 11.0)); col *= 1.0 + uJs[i].y * .25; vec3 sand = uInk * (.14 + .4 * aR.z + .5 * step(.96, fract(aR.z * 37.0 + aR.x * 11.0)));
  col = mix(sand, col, smoothstep(.55, 1.0, f)); col = mix(col, sand, lo * smoothstep(0.0, .7, ph)); col += uLc * laser(c) * (.12 + l) * .8;
  float a = smoothstep(0.0, .1, f) * (1.0 - bl) * uFade * mix(1.0, (1.0 - .4 * ph) * (1.0 - smoothstep(.85, 1.0, ph)) * mix(1.0, .25 + 1.6 * pow(.5 + .5 * sin(uv.x * 23.0 + aP.z * 2.0 + sin(uv.x * 9.0 + t * .13) * 2.0), 2.0), low * smoothstep(.0, .5, ph)) * smoothstep(0.0, .03, ph) * mix(.35, 1.0, rm), lo); vCol = vec4(col, a); vBig = 0.0; gl_Position = a < .004 ? vec4(2.0, 2.0, 2.0, 1.0) : c; gl_PointSize = uPs * P.w * mix(.6, 1.0, f) * (1.0 - .25 * lo) * clamp(6.2 / max(c.w, 1.0), .4, 2.0); }`;
/* and the dark behind them, as loose at the edge as they are, so the dunes do not shine through */
const VK = `#version 300 es
uniform mat4 uVP; uniform vec4 uB; uniform vec3 uRt, uUp; uniform float uHW; out vec2 v; void main() { v = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = uVP * vec4(uB.xyz + uRt * (v.x * 2.0 - 1.0) * uB.w + uUp * (v.y * 2.0 - 1.0) * uB.w * uHW, 1.0); }`;
const FK = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform float uA, uI, uT;` + RIM + `
void main() { o = vec4(0.0, 0.0, 0.0, uA * smoothstep(.2, .95, rim(vec2(v.x, 1.0 - v.y), uI, uT))); }`;
const FS = `#version 300 es
precision mediump float; in vec4 vCol; in float vBig; out vec4 o;
void main() { vec2 d = gl_PointCoord - .5; float l = dot(d, d) * 4.0; if (l > 1.0) discard; float g = mix(1.0 - l * l, (1.0 - l) * (1.0 - l) * 1.5, vBig * .7); o = vec4(vCol.rgb * vCol.a * g, 1.0); }`;
/* the picture: the sand, a tight glow and a wide one, rolled off like film */
const VQ = `#version 300 es
out vec2 v; void main() { v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(v * 2.0 - 1.0, 0.0, 1.0); }`;
const FB = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uS; uniform vec2 uD;
void main() { vec3 c = texture(uS, v).rgb * .227; c += (texture(uS, v + uD * 1.385).rgb + texture(uS, v - uD * 1.385).rgb) * .316; c += (texture(uS, v + uD * 3.231).rgb + texture(uS, v - uD * 3.231).rgb) * .0703; o = vec4(c, 1.0); }`;
const FC = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uS, uS1, uS2; uniform float uVig, uLt;
void main() { vec3 c = texture(uS, v).rgb, b = texture(uS1, v).rgb, w = texture(uS2, v).rgb; vec2 q = v - .5; c = c + b * mix(.34, .2, uLt) + w * mix(.3, .1, uLt); c *= 1.0 - uVig * smoothstep(.12, .62, dot(q, q) * 1.3); c = 1.0 - exp(-c * 1.35);
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); c += (n - .5) / 255.0; c = max(c, 0.0); float a = max(c.r, max(c.g, c.b)); o = vec4(c, a);
  /* on the light sheet the same light is laid down as ink: the more of it, the darker, and a coloured light keeps its colour */
  if (uLt > .5) { vec3 h = c / max(a, .001); float sat = 1.0 - min(h.r, min(h.g, h.b)); vec3 k = mix(vec3(.1, .098, .092), h * h * .62, smoothstep(.12, .6, sat)); a = min(1.0, a * 1.08); o = vec4(k * a, a); } }`;
/* the projects' pictures cannot be turned into ink, so on the light sheet they are laid over it in their own colours */
const FL = `#version 300 es
precision mediump float; in vec4 vCol; in float vBig; out vec4 o;
void main() { vec2 d = gl_PointCoord - .5; float l = dot(d, d) * 4.0; if (l > 1.0) discard; float a = min(1.0, vCol.a * (1.0 - l * l) * 1.3); o = vec4((1.0 - exp(-vCol.rgb * 2.6)) * a, a); }`;
function sh(t, src) { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
function program(v, f) { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < k; i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; }
let pS, pG, pD, pB, pC, pP, pJ, pJL, pK;
try { pS = program(VS, FS); pG = program(VG, FS); pD = program(VD, FS); pP = program(VP_, FS); pJ = program(VJ, FS); pJL = program(VJ, FL); pK = program(VK, FK); pB = program(VQ, FB); pC = program(VQ, FC); } catch (err) { console.error(err); document.body.classList.add('nogl'); document.getElementById('boot').remove(); return; }
const HDR = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); gl.getExtension('OES_texture_float_linear');
const rnd = Math.random;

/* the static part of each grain: four random numbers, in the same order in every room */
const buf = (data, use = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); return b; };
const rand4 = c => { const r = new Uint16Array(c * 4); for (let i = 0; i < r.length; i++) r[i] = rnd() * 65536; return buf(r); };
const rS = rand4(M), rG = rand4(MG), rD = rand4(MD), RB = [], TB = [], LMK = [];   /* the scenes' buffers, the opening words' for each universe, and the six landmarks' */
const vaoS = gl.createVertexArray(), vaoG = gl.createVertexArray(), vaoD = gl.createVertexArray(), vaoQ = gl.createVertexArray();
for (const [v, b, loc] of [[vaoS, rS, 6], [vaoG, rG, 0], [vaoD, rD, 0]]) { gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 4, gl.UNSIGNED_SHORT, true, 0, 0); }
const slot = [null, null, null];
function feed(i, r) { if (slot[i] === r) return; slot[i] = r; gl.bindBuffer(gl.ARRAY_BUFFER, r.p); gl.enableVertexAttribArray(i * 2); gl.vertexAttribPointer(i * 2, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, r.n); gl.enableVertexAttribArray(i * 2 + 1); gl.vertexAttribPointer(i * 2 + 1, 4, gl.BYTE, true, 0, 0); }

/* the planets' grains: [place in a ball of radius 1, which, what, how bright] */
const PN = small ? 7000 : 21000, vaoP = gl.createVertexArray(); let PC = 0;
{ const o = [], TAU = Math.PI * 2, ball = () => { const y = rnd() * 2 - 1, a = rnd() * TAU, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r]; }, add = (x, y, z, i, ty, b) => o.push(x, y, z, i, ty, b), j = () => (rnd() + rnd() - 1) * .006;
  for (let i = 0; i < 3; i++) { for (let k = 0; k < PN * .4; k++) add(...ball(), i, 0, 1);
    for (let k = 0; k < PN * .07; k++) { const a = rnd() * TAU, r = 1.12 + Math.pow(rnd(), 1.8) * .75; add(Math.cos(a) * r, (rnd() + rnd() - 1) * .07 * r, Math.sin(a) * r, i, 3, .16 + .2 * rnd()); }
    const nt = small ? 46 : 84; for (let k = 0; k < nt; k++) for (let q = 0; q < 4; q++) add((k + .5 + (rnd() - .5) * .12) / nt, 0, 0, i, 2, 1); }
  const m = PN * .53 | 0;
  /* architecture: a little city of towers on their plan */
  { const T = []; for (let k = 0; k < 400 && T.length < 30; k++) { const w = .07 + rnd() * .09, d = .07 + rnd() * .09, x = (rnd() - .5) * 1.2, z = (rnd() - .5) * 1.2, r = Math.hypot(x, z); if (r > .6 || T.some(t => Math.abs(t.x - x) < (t.w + w) / 2 + .03 && Math.abs(t.z - z) < (t.d + d) / 2 + .03)) continue; T.push({ x, z, w, d, h: Math.min(Math.sqrt(.8 - r * r) + .42, .16 + (1 - r / .75) * (.35 + rnd() * .95)) }); }
    const tot = T.reduce((q, t) => q + t.h + .25, 0), y0 = -.42; for (const t of T) { const c = m * .84 * (t.h + .25) / tot; for (let k = 0; k < c; k++) { const u = rnd(), e = rnd(); let x, z, y, b = 1;
        if (e < .5) { x = u < .5 ? -.5 : .5; z = rnd() < .5 ? -.5 : .5; y = rnd(); } else { if (rnd() < .5) { x = u - .5; z = rnd() < .5 ? -.5 : .5; } else { z = u - .5; x = rnd() < .5 ? -.5 : .5; } if (e < .66) y = 1; else { const fl = Math.max(2, Math.round(t.h / .06)); y = Math.floor(rnd() * fl) / fl; b = .4; } }
        add(t.x + x * t.w + j(), y0 + y * t.h + j(), t.z + z * t.d + j(), 0, 1, b); } }
    for (let k = 0; k < m * .16; k++) { const g = (Math.floor(rnd() * 11) / 10 - .5) * 1.5, v = (rnd() - .5) * 1.7; if (Math.hypot(g, v) > .82) continue; if (rnd() < .5) add(g + j(), y0 + j(), v, 0, 1, .4); else add(v, y0 + j(), g + j(), 0, 1, .4); } }
  /* design: a globe put together from circles, squares and triangles */
  { const S = 54; for (let k = 0; k < m; k++) { if (k % 9 === 0) { const b = ball(); add(b[0] * .3, b[1] * .3, b[2] * .3, 1, 1, .6); continue; } const q = rnd() * S | 0, y = 1 - (q + .5) / S * 2, r = Math.sqrt(1 - y * y), th = 2.39996 * q, n = [Math.cos(th) * r, y, Math.sin(th) * r], sd = [3, 4, 40][q % 3], sz = .125, e = Math.floor(rnd() * sd), u = rnd(), a0 = e / sd * TAU + .3, a1 = (e + 1) / sd * TAU + .3, a = sz * (Math.cos(a0) * (1 - u) + Math.cos(a1) * u), b = sz * (Math.sin(a0) * (1 - u) + Math.sin(a1) * u);
      const l = Math.hypot(n[0], n[2]) || 1, U = [-n[2] / l, 0, n[0] / l], V = [n[1] * U[2], n[2] * U[0] - n[0] * U[2], -n[1] * U[0]]; add(n[0] * .72 + U[0] * a + V[0] * b + j(), n[1] * .72 + U[1] * a + V[1] * b + j(), n[2] * .72 + U[2] * a + V[2] * b + j(), 1, 1, 1); } }
  /* research: points on a gyroid */
  for (let k = 0, c = 0; c < m && k < 4e5; k++) { const x = (rnd() - .5) * 1.64, y = (rnd() - .5) * 1.64, z = (rnd() - .5) * 1.64, q = 5.4; if (x * x + y * y + z * z > .66) continue; const g = Math.sin(x * q) * Math.cos(y * q) + Math.sin(y * q) * Math.cos(z * q) + Math.sin(z * q) * Math.cos(x * q); if (Math.abs(g) < .09) { add(x, y, z, 2, 1, .62); c++; } }
  PC = o.length / 6; gl.bindVertexArray(vaoP); buf(new Float32Array(o)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ARRAY_BUFFER, rS); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_SHORT, true, 0, 0); }

/* the pictures' grains, and one tall texture for each universe with its four pictures under each other, painted when it is first asked for */
const JX = small ? 114 : 222, JY = small ? 76 : 148, JN = JX * JY * 4, vaoJ = gl.createVertexArray(), JT = {}, JP = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, w: 0, h: 0, a: 0, g: 0, s: 0, v: 0 })), JS = { a: '', b: '', m: 1, r: 0 };
{ const o = new Float32Array(JN * 3); let n = 0; for (let i = 0; i < 4; i++) for (let y = 0; y < JY; y++) for (let x = 0; x < JX; x++) { o[n++] = (x + .5) / JX; o[n++] = (y + .5) / JY; o[n++] = i; }
  gl.bindVertexArray(vaoJ); buf(o); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, rS); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_SHORT, true, 0, 0); }
const pjEl = document.getElementById('pjs'), pjA = [...pjEl.children], pgo = document.getElementById('pgo');
const picOf = q => 'img/' + q[1].replace(/\.webp$/, '-800.webp');
function pics(w) { if (!PJ[w] || JT[w]) return; JT[w] = 1; const c = document.createElement('canvas'), tw = 480, th = 320, g = c.getContext('2d'); c.width = tw; c.height = th * 4; g.imageSmoothingQuality = 'high';
  Promise.all(PJ[w].map((q, i) => new Promise(ok => { const im = new Image(); im.onload = () => { const iw = im.naturalWidth || 1200, ih = im.naturalHeight || 800, k = Math.max(tw / iw, th / ih); g.save(); g.beginPath(); g.rect(0, i * th, tw, th); g.clip(); g.drawImage(im, (tw - iw * k) / 2, i * th + (th - ih * k) / 2, iw * k, ih * k); g.restore(); ok(); }; im.onerror = ok; im.src = picOf(q); }))).then(() => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); JT[w] = t; }); }
const has = w => typeof JT[w] === 'object';
function name3(w) { pjA.forEach((a, i) => { const q = PJ[w][i]; a.href = `${pre}work/${q[0]}/`; a.querySelector('img').src = picOf(q); a.querySelector('b').textContent = q[2][L]; a.querySelector('small').textContent = q[3][L]; }); }

/* words, painted big and handed to the worker as a mask */
async function mask(str, y0, wid) { const font = '190px "Milan Display"'; try { await document.fonts.load(font, str); } catch (e) {}
  const W = 1600, H = 320, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.font = font; x.direction = AR ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const m = x.measureText(str).width, k = Math.min(1.5, (W - 60) / m); x.translate(W / 2, H / 2); x.scale(k, k); x.fillText(str, 0, 0); const a = x.getImageData(0, 0, W, H).data, d = new Uint8Array(W * H); for (let i = 0; i < d.length; i++) d[i] = a[i * 4 + 3];
  return { d, W, H, wid, y0, mir: MIR }; }

/* ---------------- make the rooms: the page opens once the first few are there, the rest arrive while you read */
const bootN = document.getElementById('bootN'), bootBar = document.getElementById('bootBar'), OXS = ROOMS.map(r => r.ox * (tall ? .3 : 1));
const GEO_URL = new URL('void-geo.js' + (new URL(document.currentScript.src).search || ''), document.currentScript.src);
const HOLE = tall ? [3.1, 2] : [6.4, 5];
let ready = false, have = 0; const warm = [];
async function build() {
  const U0 = WHO.indexOf(uni), title = async j => ({ k: 100 + j, words: await mask(TI[WHO[j]][L], tall ? 3.4 : 3.1, 25 * TW * (tall ? .87 : 1)) }), jobs = [await title(U0)];
  ROOMS.forEach((r, k) => { if (k) jobs.push({ k, geo: r.g, ox: OXS[k] }); }); jobs.splice(4, 0, ...await Promise.all([0, 1, 2, 3].filter(j => j !== U0).map(title)));
  const w = new Worker(GEO_URL), need = 2; let got = 0;
  await new Promise((ok, bad) => { w.onerror = e => bad(new Error(e.message || 'worker')); w.onmessage = e => { const { k, pos, nrm } = e.data, r = { p: buf(pos), n: buf(nrm) }; got++;
      if (k >= 200) { LMK[k - 200] = r; warm.push(r); if (LMK.filter(Boolean).length === NC) w.terminate(); return; }
      if (k >= 100) { TB[k - 100] = r; if (k - 100 === U0) RB[0] = r; } else RB[k] = r; r.globe = k === GLOBE; while (RB[have + 1]) have++; warm.push(r);
      if (got <= need) { const p = Math.round(got / need * 100); bootN.textContent = String(p).padStart(3, '0'); bootBar.style.transform = `scaleX(${p / 100})`; } if (got === need) ok();
      if (got === jobs.length) w.postMessage({ M, jobs: GEOS.map((g, i) => ({ k: 200 + i, geo: g, ox: OXS[GLOBE] })) }); };   /* the landmarks last, while you walk */
    w.postMessage({ M, jobs, hole: HOLE }); });
  ready = true; t0 = performance.now(); document.body.classList.add('ready'); }

/* ---------------- the globe turns by itself; a picked place turns to you, then its landmark is built from the globe's own sand */
const GL = { a: -.6, v: 1, on: -1, from: null, to: null, t: 0, m: false }, TILT = .42, plB = [...document.querySelectorAll('.pl button')], glab = secs[GLOBE].querySelector('.lab');
const globeText = i => { const c = CH[i], r = ROOMS[GLOBE], k = c ? `${c.yr} · ${c.lm[L]}` : r.k[L], h = c ? c.place[L] : r.h[L], d = c ? c.d[L] : r.d[L], t = glab.querySelector('.t'); glab.querySelector('.k').textContent = k; glab.querySelector('.d').textContent = d; glab.classList.remove('on'); t.setAttribute('aria-label', h); t.innerHTML = HW(h); void t.offsetWidth; glab.classList.add('on');
  plB.forEach(b => { b.setAttribute('aria-pressed', String(+b.dataset.p === i)); if (b.classList.contains('back')) b.hidden = i < 0; }); };
let glT = 0;
function goPlace(i, quiet) { if (i === GL.on) return; const was = GL.on; GL.on = i; clearTimeout(glT); if (!quiet) globeText(i);
  const swap = () => { const to = i < 0 ? RB[GLOBE] : LMK[i]; if (!to) { glT = setTimeout(swap, 300); return; } GL.from = GL.to || RB[GLOBE]; GL.to = to; GL.t = performance.now(); GL.m = !calm && !quiet; US.o = 0; if (!quiet) tone(); };
  if (i >= 0 && was < 0 && !calm) glT = setTimeout(swap, 1100); else swap(); }
plB.forEach(b => b.addEventListener('click', () => goPlace(+b.dataset.p)));

/* ---------------- universes: the same picker as the classic site (and remembered with it); a line sweeps across and the new universe takes over behind it */
const root = document.documentElement, INK = [242, 240, 235]; let LIGHT = root.dataset.theme === 'light';   /* the site's own sand; on the light sheet the finished picture is turned into ink (FC) */
const PAL = { all: { p: [INK, INK, INK], a: [127, 216, 255], h: 0 }, architecture: { p: [[40, 170, 115], [120, 215, 160], [22, 132, 92]], a: [120, 230, 170], h: 0 },
  design: { p: [[230, 59, 31], [242, 185, 15], [70, 100, 240]], a: [255, 92, 60], h: 1 }, research: { p: [[242, 185, 15], [222, 142, 18], [255, 214, 102]], a: [242, 185, 15], h: 0 } };
const palOf = w => new Float32Array([...(w === 'all' ? [inkN, inkN.map((v, i) => v * .45 + CUR[i] * .55), INK] : PAL[w].p).flat(), ...PAL[w].a].map(v => v / 255));
let uni = KU.get();   /* saved with the rest of the site, or named by a link: void?for=architect (cc-boot.js) */
/* the cursor and its light carry the site's tint, lifted so that a deep one like Egyptian blue still glows on the dark; without a tint they are the sand's own white */
let CUR = INK; function curTint() { const m = /^#([0-9a-f]{6})$/i.exec(root.style.getPropertyValue('--tint').trim()); let c = INK, out = LIGHT ? [75, 75, 78] : INK; if (m) { const n = parseInt(m[1], 16), v = [n >> 16, n >> 8 & 255, n & 255].map(q => q / 255), hi = Math.max(...v), lo = Math.min(...v), l = (hi + lo) / 2, s0 = hi === lo ? 0 : (hi - lo) / (1 - Math.abs(2 * l - 1)),
      at = (to) => { const k = hi === lo ? 0 : s0 * (1 - Math.abs(2 * to - 1)) / (hi - lo); return v.map(q => Math.round((to + (q - l) * k) * 255)); }; c = at(Math.max(l, .64)); out = LIGHT ? at(Math.min(l, .4)) : c; }
  CUR = c; document.body.style.setProperty('--cur', out.map(Math.round).join(' ')); }
curTint(); pics(uni);
const US = { a: uni, b: uni, t: 0, on: false }, glog = document.createElement('div'); glog.className = 'glog'; glog.setAttribute('aria-live', 'polite'); document.body.appendChild(glog);
function paintUni() { document.body.dataset.u = uni; pref.querySelectorAll('[data-k=uni] button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === uni)));
  document.querySelectorAll('.uni button').forEach(b => { b.classList.toggle('on', b.dataset.u === uni); b.setAttribute('aria-pressed', String(b.dataset.u === uni)); }); }
/* the site's settings, the same panel and the same saved choices as on every other page; cc-boot.js applied them before the first paint */
const PREF = { theme: 'system', style: root.dataset.style || 'rounded', tint: root.style.getPropertyValue('--tint').trim() }; try { const t = localStorage.getItem('k-mode'); if (t === 'light' || t === 'dark') PREF.theme = t; } catch (e) {}
const MQ = matchMedia('(prefers-color-scheme: light)'), prefBtn = document.getElementById('prefBtn'), pref = document.createElement('div'); pref.className = 'pref'; pref.id = 'pref'; pref.hidden = true; pref.setAttribute('role', 'dialog'); pref.setAttribute('aria-label', s('pref')); prefBtn.setAttribute('aria-label', s('pref')); prefBtn.title = s('pref');
{ const seg = (k, vs, x = '') => `<div class="pseg${x}" data-k="${k}" role="group" aria-label="${esc(s({ uni: 'uniL' }[k] || k))}">${vs.map(([v, t, i]) => `<button type="button" data-v="${v}">${i || ''}<span>${esc(t)}</span></button>`).join('')}</div>`, lb = k => `<p class="plb">${esc(s(k))}</p>`;
  pref.innerHTML = lb('uniL') + seg('uni', WHO.map(w => [w, UNI[w][L]]), ' two') + lb('theme') + seg('theme', [['light', s('light'), '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.4"/><path d="M10 2.500v2M10 15.500v2M2.500 10h2M15.500 10h2M4.700 4.700l1.400 1.400M13.900 13.900l1.400 1.400M4.700 15.300l1.400-1.400M13.900 6.100l1.400-1.400"/></svg>'], ['dark', s('dark'), '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.500 12.500A6.500 6.500 0 0 1 7.500 4.500a6.500 6.500 0 1 0 8 8z"/></svg>']])
    + lb('style') + seg('style', [['square', s('square'), '<i class="sw sw-s"></i>'], ['rounded', s('rounded'), '<i class="sw sw-r"></i>'], ['glass', s('glass'), '<i class="sw sw-b"></i>']])
    + lb('tint') + `<div class="tints" data-k="tint" role="group" aria-label="${esc(s('tint'))}"><button type="button" data-v="" class="t0" aria-label="${esc(s('noTint'))}"></button>${[['#f0643c', 'Orange', 'برتقالي'], ['#e8467c', 'Pink', 'وردي'], ['#8b6cf6', 'Violet', 'بنفسجي'], ['#1034a6', 'Blue', 'أزرق'], ['#4caf50', 'Green', 'أخضر']].map(c => `<button type="button" data-v="${c[0]}" style="--c:${c[0]}" aria-label="${c[1 + L]}"></button>`).join('')}<label class="tplus"><input type="color" value="#f6c544" aria-label="${esc(s('ownTint'))}"><span aria-hidden="true">+</span></label></div>`; }
document.body.append(pref);
function applyPref(save) { LIGHT = PREF.theme === 'system' ? MQ.matches : PREF.theme === 'light'; if (LIGHT) root.dataset.theme = 'light'; else delete root.dataset.theme; if (PREF.style === 'rounded') delete root.dataset.style; else root.dataset.style = PREF.style;
  if (PREF.tint) { root.style.setProperty('--tint', PREF.tint); root.dataset.tint = PREF.tint === '#1034a6' ? 'base' : ''; } else { root.style.removeProperty('--tint'); delete root.dataset.tint; } document.querySelector('meta[name=theme-color]').content = LIGHT ? '#f5f3ef' : '#101113';
  const now = { theme: LIGHT ? 'light' : 'dark', style: PREF.style, tint: PREF.tint }; let own = !!PREF.tint; for (const k in now) pref.querySelectorAll(`[data-k=${k}] [data-v]`).forEach(b => { const on = b.dataset.v === now[k]; b.setAttribute('aria-pressed', String(on)); if (on && k === 'tint') own = false; }); pref.querySelector('.tplus').classList.toggle('on', own); curTint();
  if (save) try { localStorage.setItem('k-mode', PREF.theme); localStorage.setItem('k-style', PREF.style); localStorage.setItem('k-tint', PREF.tint || 'none'); } catch (e) {} }
pref.addEventListener('click', e => { const b = e.target.closest('[data-k] [data-v]'); if (!b) return; const k = b.closest('[data-k]').dataset.k; if (k === 'uni') setUni(b.dataset.v); else { PREF[k] = b.dataset.v; applyPref(true); } });
pref.querySelector('input').addEventListener('input', e => { PREF.tint = e.target.value; applyPref(true); }); MQ.addEventListener('change', () => { if (PREF.theme === 'system') applyPref(); });
addEventListener('storage', () => { try { const g = k => localStorage.getItem(k), t = g('k-mode'); PREF.theme = t === 'light' || t === 'dark' ? t : 'system'; PREF.style = /^(square|glass)$/.test(g('k-style')) ? g('k-style') : 'rounded'; PREF.tint = KU.tint(); applyPref(); } catch (e) {} });   /* changed in another tab */
const prefOpen = o => { if (pref.hidden === !o) return; pref.hidden = !o; prefBtn.setAttribute('aria-expanded', String(o)); if (o) pref.querySelector('[aria-pressed=true]').focus({ preventScroll: true }); else if (pref.contains(document.activeElement) || document.activeElement === document.body) prefBtn.focus({ preventScroll: true }); };
prefBtn.addEventListener('click', () => prefOpen(pref.hidden)); document.addEventListener('pointerdown', e => { if (!pref.hidden && !pref.contains(e.target) && !prefBtn.contains(e.target)) prefOpen(false); });
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || (e.target.closest && e.target.closest('input, textarea'))) return; if (e.key === ',') { e.preventDefault(); prefOpen(pref.hidden); } else if (e.key === 'Escape') prefOpen(false); });
applyPref();
function setUni(w) { if (w === uni) return; if (US.on) US.a = US.b; US.b = w; US.t = performance.now(); US.o = P.on > .3 ? P.x : 0; US.on = !calm; if (calm) US.a = w;
  uni = w; pics(w); try { localStorage.setItem('for', w); } catch (e) {} KU.sync(); PREF.tint = KU.tint(); applyPref(); paintUni(); tone();
  /* and a console line says what just loaded, as on the classic site */
  const cmd = `/eslamverse.load("${w}")`; let i = 0; clearInterval(glog._i); clearTimeout(glog._t); glog.classList.add('on'); glog.innerHTML = '<span></span><b></b>';
  glog._i = setInterval(() => { glog.firstChild.textContent = cmd.slice(0, ++i); if (i >= cmd.length) { clearInterval(glog._i); setTimeout(() => { glog.lastChild.textContent = ': Done;'; }, 160); glog._t = setTimeout(() => glog.classList.remove('on'), 1800); } }, 18); }
document.querySelectorAll('.uni button').forEach(b => b.addEventListener('click', () => { peek(''); const w = b.dataset.u, q = PL[WHO.indexOf(w) - 1]; setUni(w === uni ? 'all' : w); if (uni === w) q.b = performance.now(); US.o = q.x / W * 2 - 1; }));
/* hovering a universe previews it, as on the classic site: the other names dim, this one takes its colour and spreads out, the points shiver into its inks, the page trembles and a few words glitch into code */
const PK = { w: '', k: '', m: 0 }, GLY = '01<>/{}[]=+*#_;:|$%&';
let pkI = 0; const glitching = new Map();
function unglitch() { glitching.forEach((o, n) => { clearTimeout(n._gt); n.nodeValue = o; }); glitching.clear(); }
function peek(w) { PK.w = w; const g = document.querySelector('.uni'); clearInterval(pkI); unglitch();
  if (w) { pics(w); g.dataset.peek = w; document.body.dataset.peek = w; document.body.classList.add('peek'); } else { g.removeAttribute('data-peek'); document.body.removeAttribute('data-peek'); document.body.classList.remove('peek'); }
  if (!w || calm) return;
  pkI = setInterval(() => { const pool = [...document.querySelectorAll('.nm b, .lab.on .hint, .lab.on .k:not(.uni), .lab.on .d, .lab.on .ph li')].flatMap(el => [...el.childNodes].filter(n => n.nodeType === 3 && n.nodeValue.trim().length > 1 && !glitching.has(n)));
    const n = pool[Math.random() * pool.length | 0]; if (!n) return; const o = n.nodeValue; glitching.set(n, o);
    n.nodeValue = [...o].map(c => c === ' ' || Math.random() < .85 ? c : GLY[Math.random() * GLY.length | 0]).join('');
    n._gt = setTimeout(() => { n.nodeValue = o; glitching.delete(n); }, 90 + Math.random() * 60); }, 420); }
document.querySelectorAll('.uni button').forEach(b => { const on = () => peek(b.dataset.u), off = () => peek('');
  b.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') on(); }); b.addEventListener('focus', on); b.addEventListener('pointerleave', off); b.addEventListener('blur', off); });
paintUni();
pgo.addEventListener('click', () => walk(WORK));
pjA.forEach((a, i) => { const h = v => () => { JP[i].v = v; }; a.addEventListener('pointerenter', h(1)); a.addEventListener('pointerleave', h(0)); a.addEventListener('focus', h(1)); a.addEventListener('blur', h(0)); });
/* ---------------- camera, pointer, scroll */
const P = { x: 0, y: 0, on: 0, ton: 0 }, cam = { f: 0, z: 17, x: 0, tx: 0 };
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; P.x = e.clientX / innerWidth * 2 - 1; P.y = -(e.clientY / innerHeight * 2 - 1); P.ton = 1;
  laser.style.transform = `translate3d(${e.clientX}px,0,0)`; laserB.style.transform = `translate3d(0,${e.clientY}px,0)`; });
const laser = document.getElementById('laser'), laserB = laser.querySelector('b');
document.addEventListener('pointerleave', () => { P.ton = 0; });
function roomF() { const s0 = secs[0], h = s0.offsetHeight; return Math.max(0, Math.min(N - 1, (scrollY + innerHeight / 2 - s0.offsetTop - h / 2) / h)); }
/* the way down: the hole in the scene before last, the link that lies over it, and the fall (g: when it began) */
const SK = { d: 0, g: 0, t: 0, h: 0, v: 0 }, NEXT = at('next'), skA = document.getElementById('skA');
const sm = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
function along(f, fn) { const a = Math.floor(f), b = Math.min(N - 1, a + 1); return lerp(fn(a), fn(b), sm(f - a)); }
function persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; }
function look(e, c) { let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  let xx = zz, xy = 0, xz = -zx; l = Math.hypot(xx, xz); xx /= l; xz /= l; const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]; }
function mul(a, b) { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = v; } return o; }

let W = 0, H = 0, dpr = 1, RT = null;
/* where the planets hang in each scene, in screen pixels: large, over the opening words, under the dune in the work, over the closing words, and small in the corner in between */
const PL = [0, 1, 2].map(() => ({ x: 0, y: 0, r: 40, s: 0, h: 0, b: -1e9, d: 0 })); let SKY = [];
const BIGR = [0, WORK, N - 1];
function sky() { const u = Math.min(H, W * (tall ? 1.35 : .8)), pad = Math.max(16, Math.min(44, W * .03)); SKY = ROOMS.map((r, k) => { const row = (y, gap, R, up = 0) => [0, 1, 2].map(i => ({ x: W / 2 + (i - 1) * gap * MIR, y: y - (i === 1 ? up : 0), r: R * (i === 1 ? 1.12 : 1) }));
    if (k === 0) { const gap = tall ? W * .31 : Math.min(W * .25, u * .42); return [0, 1, 2].map(i => ({ x: W / 2 + (i - 1) * gap * MIR, y: H * (tall ? .215 : .255) - (i === 1 ? u * .035 : 0), r: u * (i === 1 ? .108 : .09) })); }
    if (k === WORK) return tall ? row(H * .6, W * .27, u * .036) : row(H * .8, u * .19, u * .042).map(q => ({ ...q, x: q.x + Math.max(0, 1250 - W) * .45 * MIR }));
    if (k === N - 1) return tall ? row(H * .2, W * .29, u * .06, u * .03) : row(H * .2, u * .3, u * .062, u * .03);
    const R = Math.max(15, u * .027), gap = Math.max(50, u * .082); return [0, 1, 2].map(i => ({ x: (AR ? W - pad - R * 1.3 : pad + R * 1.3) + i * gap * MIR, y: H * (tall ? .125 : .15) - (i === 1 ? R * .4 : 0), r: R })); }); }
/* where the pictures rise: a loose row over the dune, the middle two larger, each turned towards the middle; on a phone two and two. g: where the sand under each lies. The links lie over them in the same perspective */
function stand() { const h0 = tall ? Math.min(W * .4 / 1.5, H * .15) : Math.min(H * .35, W * .265 / 1.5), AT = [[.135, .4, .36, .8, .64], [.36, .335, .13, 1, .65], [.605, .335, -.13, 1, .65], [.83, .4, -.36, .8, .64]]; pjEl.style.perspective = (H / 2 / Math.tan((small && W / H < 1 ? 74 : 56) * Math.PI / 360)).toFixed(1) + 'px';
  JP.forEach((q, i) => { const A = AT[i], h = q.h = tall ? h0 : h0 * A[3], w = q.w = h * 1.5, s = pjA[i].style; if (tall) { q.x = W / 2 + (i % 2 ? .5 : -.5) * w * 1.07 * MIR; q.y = H * .2 + h / 2 + (i > 1 ? h + 34 : 0); q.a = 0; q.g = i > 1 ? Math.max(H * .56, q.y + h * .6) : q.y + h * .85; } else { q.x = AR ? W * (1 - A[0]) : W * A[0]; q.y = H * A[1]; q.a = A[2] * MIR; q.g = H * A[4]; }
    s.setProperty('--w', w + 'px'); s.setProperty('--h', h + 'px'); s.left = (q.x - w / 2) + 'px'; s.top = (q.y - h / 2) + 'px'; s.transform = `rotateY(${q.a}rad)`; s.transformOrigin = `50% ${h / 2}px`; }); }
/* what the sand is drawn into, and four small ones for the glow */
function target(w, h) { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); if (HDR) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
function targets() { if (RT) for (const r of RT) { gl.deleteTexture(r.t); gl.deleteFramebuffer(r.f); } const w = cv.width, h = cv.height, q = k => [Math.max(2, Math.ceil(w / k)), Math.max(2, Math.ceil(h / k))]; RT = [target(w, h), target(...q(4)), target(...q(4)), target(...q(16)), target(...q(16))]; }
function blur(from, to, dx, dy) { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.bindTexture(gl.TEXTURE_2D, from.t); gl.uniform2f(pB.u.uD, dx, dy); gl.drawArrays(gl.TRIANGLES, 0, 3); }
function size() { dpr = Math.min(devicePixelRatio || 1, small ? 1.6 : 1.75) * Q.res; W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); targets(); sky(); stand(); }
const Q = { n: 1, res: 1, t: 0, c: 0 };   /* how much of the sand this machine can carry; it only ever steps down */
addEventListener('resize', size); size();

/* ---------------- leaving: the sand is drawn back into the vortex, and the page you came from writes its text out of it (sandveil.js) */
let cutGo = null, walkedOut = false, vxOut = 0, rel = 0, seenF = 0; addEventListener('k-fly', () => { cutGo = { t: performance.now(), v: vxOut }; document.body.classList.add('cutting'); tone(); });
addEventListener('pageshow', e => { cutGo = null; armed = false; document.body.classList.remove('cutting'); if (e.persisted && walkedOut) scrollTo(0, roomTop(N - 1)); walkedOut = false; });   /* back after scrolling out: to the last scene, not onto the way out again */
const HOMEP = AR ? 'ar/' : 'index.html';
/* falling: the eye goes to the edge, looks down and drops with the sand; the basement catches it (room.js) */
{ const v = n => () => { SK.v = n; }; skA.addEventListener('pointerenter', v(1)); skA.addEventListener('focus', v(1)); skA.addEventListener('pointerleave', v(0)); skA.addEventListener('blur', v(0)); }
document.querySelectorAll('.skl').forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; try { sessionStorage.setItem('k-down', 'fall'); } catch (er) { /* it simply opens */ }
  e.preventDefault(); if (calm || !ready || document.body.classList.contains('nogl')) { location.href = a.href; return; } if (SK.g || cutGo) return; SK.g = performance.now(); document.body.classList.add('cutting', 'falling'); tone(); setTimeout(() => { location.href = a.href; }, 2250); }));
addEventListener('pageshow', () => { SK.g = 0; document.body.classList.remove('falling'); });

/* ---------------- scrolling past "Let's talk": the dunes rise with the scroll, and once they cover everything the classic site opens under them */
const nmS = document.getElementById('nmS'), exSec = document.getElementById('exitSec'), exIn = document.getElementById('exIn'), exBar = document.getElementById('exBar');
let exS = 0, armed = false;
const exitQ = () => { const a = exSec.offsetTop - innerHeight * .55, b = document.documentElement.scrollHeight - innerHeight; return Math.max(0, Math.min(1, (scrollY - a) / Math.max(1, b - a))); };

/* ---------------- clicking: a click sends a ripple through the sand; press and hold and a wind takes the building apart */
const PUL = [];
let hold = 0, holdOn = false, pd = null;
cv.addEventListener('pointerdown', e => { if (!ready || e.button || cutGo) return; pd = { x: e.clientX, y: e.clientY, t: performance.now() };
  pd.h = setTimeout(() => { if (pd) { holdOn = true; document.body.classList.add('holding'); rumble(); } }, 260); });
addEventListener('pointermove', e => { if (pd && !holdOn && Math.hypot(e.clientX - pd.x, e.clientY - pd.y) > 8) { clearTimeout(pd.h); pd = null; } });
addEventListener('pointerup', e => { if (!pd) return; clearTimeout(pd.h); const was = holdOn, q = pd; holdOn = false; pd = null; document.body.classList.remove('holding');
  if (!was && performance.now() - q.t < 450) pulse(e.clientX, e.clientY); });
addEventListener('pointercancel', () => { if (pd) clearTimeout(pd.h); pd = null; holdOn = false; document.body.classList.remove('holding'); });
cv.addEventListener('contextmenu', e => e.preventDefault());
function pulse(px, py) { PUL.unshift({ x: px / W * 2 - 1, y: -(py / H * 2 - 1), t: performance.now() }); if (PUL.length > 4) PUL.length = 4; ping(); }
/* ---------------- sound: a low hum that rises with your walking speed, off until asked for */
let ac = null, hum = null, flt = null, soundOn = false;
const snd = document.getElementById('snd'); snd.setAttribute('aria-label', s('soundOn').replace(/ .*/, '')); snd.title = s('soundOff');
snd.addEventListener('click', () => { soundOn = !soundOn; snd.setAttribute('aria-pressed', String(soundOn)); snd.setAttribute('aria-label', s('soundOn').replace(/ .*/, '')); snd.title = s(soundOn ? 'soundOn' : 'soundOff');
  if (soundOn && !ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); hum = ac.createGain(); hum.gain.value = 0; flt = ac.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 300; flt.Q.value = 6;
    for (const [f, t, g] of [[55, 'sine', .5], [55.4, 'sine', .4], [110.3, 'triangle', .12]]) { const o = ac.createOscillator(), gg = ac.createGain(); o.type = t; o.frequency.value = f; gg.gain.value = g; o.connect(gg).connect(flt); o.start(); }
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), ch = nb.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = rnd() * 2 - 1;
    const ns = ac.createBufferSource(), ng = ac.createGain(); ns.buffer = nb; ns.loop = true; ng.gain.value = .22; ns.connect(ng).connect(flt); ns.start(); flt.connect(hum).connect(ac.destination); }
  if (ac) ac[soundOn ? 'resume' : 'suspend'](); });
function ping() { if (!soundOn || !ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(1400, ac.currentTime); o.frequency.exponentialRampToValueAtTime(500, ac.currentTime + .35);
  g.gain.setValueAtTime(.08, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + .5); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .55); }
function rumble() { if (!soundOn || !ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(70, ac.currentTime); o.frequency.exponentialRampToValueAtTime(38, ac.currentTime + .9);
  g.gain.setValueAtTime(.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + 1); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 1.05); }
function tone() { if (!soundOn || !ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(900, ac.currentTime); o.frequency.exponentialRampToValueAtTime(120, ac.currentTime + .8);
  g.gain.setValueAtTime(.06, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + .85); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .9); }

/* ---------------- frame */
const pbtn = [...document.querySelectorAll('.planets button')], plV = new Float32Array(12), plC = new Float32Array(12), plG = new Float32Array(12), plS = new Float32Array(9); let pT0 = 0, inkN = INK;
const boot = document.getElementById('boot');
let crN = -1, t0 = 0, last = performance.now(), vel = 0, camV = 0, frame = 0;
const TR = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], um = new Float32Array(12), pu = new Float32Array(16), ink = c => c.map(v => v / 255), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* a spring without overshoot: the walk starts and stops softly whatever the wheel does */
function damp(x, to, time, dt) { const w = 2 / time, k = w * dt, ex = 1 / (1 + k + .48 * k * k + .235 * k * k * k), d = x - to, t = (camV + w * d) * dt; camV = (camV - w * t) * ex; return to + (d + t) * ex; }
/* if frames come late, draw at a lower resolution first, then with fewer grains (each a little brighter) */
function pace(ms) { if (!ready || document.hidden || ms > 250 || performance.now() - t0 < 1200) return; Q.t += ms; if (++Q.c < 40) return; const avg = Q.t / Q.c; Q.t = Q.c = 0; if (avg < 21) return;
  if (Q.res > .72 && Q.n < .8) { Q.res = .7; size(); } else if (Q.n > .3) Q.n = Math.max(.28, Q.n * (avg > 34 ? .6 : .78)); }
function shared(u, VP, eye, vm, t, asp) { gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3f(u.uEye, ...eye); gl.uniform3f(u.uRt, vm[0], vm[4], vm[8]); gl.uniform3f(u.uUp, vm[1], vm[5], vm[9]); gl.uniform1f(u.uT, t); gl.uniform1f(u.uDpr, dpr); gl.uniform1f(u.uH, cv.height * VP[5] * .5 / 1);
  gl.uniform1f(u.uFocus, lerp(tall ? 25 : 21, 7, SK.d)); gl.uniform1f(u.uAp, (tall ? 1.5 : 2.2) * (1 - .6 * SK.d)); gl.uniform1f(u.uAspect, asp); gl.uniform1f(u.uGain, 1 / Math.pow(Q.n, .55)); gl.uniform1f(u.uCalm, calm ? 1 : 0); gl.uniform1f(u.uLx, touch ? Math.sin(t * .4) * .92 : P.x); gl.uniform1f(u.uLon, touch ? (calm ? 0 : .7) : P.on); gl.uniform3f(u.uLc, ...ink(CUR)); gl.uniform4fv(u.uM, um); gl.uniform4fv(u.uPulse, pu); }
function draw(now) { requestAnimationFrame(draw); const ms = now - last, dt = clamp(ms / 1000, .001, .05); last = now; frame++; pace(ms);
  const tf = Math.min(roomF(), ready ? have : 0); if (calm) cam.f = tf; else cam.f = damp(cam.f, tf, .62, dt); vel = lerp(vel, Math.abs(camV), .1);
  P.on = lerp(P.on, P.ton, 1 - Math.pow(.001, dt));
  const eq = ready ? exitQ() : 0; exS = lerp(exS, eq, calm ? 1 : 1 - Math.pow(.004, dt)); if (eq < .85) armed = true;
  hold = lerp(hold, holdOn ? 1 : 0, 1 - Math.pow(holdOn ? .2 : .12, dt));
  /* the pointer, followed by two slower copies of itself */
  TR.forEach((q, i) => { const k = 1 - Math.pow([1e-5, .002, .03][i], dt), x = q[0], y = q[1]; q[0] = lerp(x, P.x, k); q[1] = lerp(y, P.y, k); const v = 1 - Math.pow(.004, dt); q[2] = lerp(q[2], clamp((q[0] - x) / dt, -3, 3) * .034, v); q[3] = lerp(q[3], clamp((q[1] - y) / dt, -3, 3) * .034, v); um.set([q[0] + (1 - P.on) * 6, q[1], q[2], q[3]], i * 4); });
  pu.fill(0); PUL.forEach((q, i) => { const age = (now - q.t) / 1000; if (age < 2.3) pu.set([q.x, q.y, age, 1], i * 4); });
  const T = now / 1000, t = calm ? 0 : T, z = -cam.f * SP + (tall ? 25 : 21) - sm(exS) * 12, R_ = (n, i) => along(cam.f, r => ROOMS[r][n][i]), cx = R_('e', 0) * MIR * (tall ? .4 : 1), lx = (R_('l', 0) + (tall ? 0 : 0)) * MIR * (tall ? .4 : 1);
  const eye = [cx + TR[1][0] * P.on * .7 + Math.sin(t * .13) * .35, R_('e', 1) + TR[1][1] * P.on * .3 + Math.sin(t * .17 + 1) * .1, z], at = [lx + TR[1][0] * P.on * 1.2, tall ? R_('l', 1) * .62 : R_('l', 1), z - 20];
  SK.h = lerp(SK.h, SK.v, 1 - Math.pow(.01, dt)); SK.t += calm ? 0 : dt * (1 + SK.h * 1.6 + (SK.g ? 2 : 0)); const skX = (OXS[NEXT] + HOLE[0]) * MIR, skZ = HOLE[1] - NEXT * SP;
  SK.d = SK.g ? sm(clamp((now - SK.g) / 900, 0, 1)) : 0;
  if (SK.g) { const p = Math.min(1, (now - SK.g) / 2300), a = sm(clamp(p / .5, 0, 1)), d = clamp((p - .4) / .6, 0, 1), y = 7.2 - 17 * d * d * d; [skX, y, skZ + .7].forEach((v, i) => { eye[i] = lerp(eye[i], v, a); }); [skX, Math.min(-1, y - 9), skZ].forEach((v, i) => { at[i] = lerp(at[i], v, a); }); }
  const asp = W / H, fov = (small && asp < 1 ? 74 : 56) * Math.PI / 180, vm = look(eye, at), VP = mul(persp(fov, asp, .1, 160), vm);
  if (!ready || !RB[0]) return;
  /* the vortex opens once the first pictures have really been drawn, so nothing of the way in is lost to loading */
  const KF = window.KFly; if (!rel && ++seenF > 5) { rel = 1; t0 = now; if (KF) KF.release(); }
  const IT = 4300, ip = calm ? 1 : rel ? Math.min(1, (now - t0) / IT) : 0;
  const ux = exS, cutP = cutGo ? Math.min(1, (now - cutGo.t) / (KF ? 1350 * (1 - cutGo.v * .6) : 1350)) : 0, blow = cutGo ? cutP * .5 : 0;
  if (KF && !cutGo && KF.under && KF.on) KF.vt = KF.clock - now / 1000; const vT = now / 1000 + (KF && KF.vt || 0); if (KF) KF.t = vT;
  /* how far the sand is wound up: all of it at first, none while you walk, and all again as you scroll out or leave by a link */
  vxOut = calm ? 0 : cutGo ? cutGo.v + (1 - cutGo.v) * sm(Math.min(1, cutP * 1.3)) : sm(clamp((ux - .06) / .9, 0, 1)); if (KF) KF.out = vxOut; const vx = Math.max(calm ? 0 : Math.pow(1 - ip, 1.3), vxOut), vf = cutGo ? 1 - clamp((cutP - .72) / .28, 0, 1) : rel ? Math.min(1, (now - t0) / 480) : 0;
  const b = document.body; if (ux > .002) { b.classList.add('scrub'); b.style.setProperty('--q', ux.toFixed(3)); } else if (b.classList.contains('scrub')) b.classList.remove('scrub');
  exBar.style.transform = `scaleX(${eq.toFixed(3)})`;
  if (armed && !calm && ux > .985 && eq > .985 && !cutGo) { armed = false; walkedOut = true; if (KF) KF.go(HOMEP); else location.href = HOMEP; }
  if (hum) { hum.gain.value = lerp(hum.gain.value, soundOn ? .05 + Math.min(.25, vel * .16) + hold * .1 : 0, .08); flt.frequency.value = lerp(flt.frequency.value, 220 + Math.min(1400, vel * 1100) + hold * 900, .08); }

  /* which two scenes the sand is between, and how far across. Some hold together until you have walked through them */
  const k = clamp(Math.floor(cam.f + .06), 0, N - 2), wn = ROOMS[k].w || [.12, .88], F = clamp((cam.f - k - wn[0]) / (wn[1] - wn[0]), 0, 1); let wipe = 9;
  if (US.on) { const p = Math.min(1, (now - US.t) / 1900); wipe = lerp(0, 3.1, sm(p)); if (p >= 1) { US.on = false; US.a = US.b; wipe = 9; } }
  /* the globe */
  if (Math.abs(cam.f - GLOBE) > .8 && GL.on >= 0 && !GL.m) { goPlace(-1, true); globeText(-1); glab.classList.remove('on'); }
  if (GL.on < 0) { GL.v = lerp(GL.v, calm ? 0 : 1, .02); GL.a += dt * .11 * GL.v; } else { const w = -WHERE[GL.on][0] * Math.PI / 180, d = Math.atan2(Math.sin(w - GL.a), Math.cos(w - GL.a)); GL.a += d * (calm ? 1 : 1 - Math.pow(.02, dt)); GL.v = 0; }
  const gNow = GL.to || RB[GLOBE], word = u => TB[WHO.indexOf(u)] || RB[0], ob = i => i === GLOBE ? gNow : i ? RB[i] : word(US.b); let morph = null; if (GL.m && k === GLOBE) { const p = Math.min(1, (now - GL.t) / 2300); wipe = lerp(0, 3.1, sm(p)); morph = GL.from; if (p >= 1) { GL.m = false; morph = null; wipe = 9; } } else if (GL.m && now - GL.t > 2300) GL.m = false;
  const A = ob(k), B = ob(k + 1) || A, C = morph || (k ? A : word(US.a)), live = Math.max(0, 1 - vxOut * 1.2), spinOf = r => [GL.a, TILT, OXS[GLOBE], r.globe ? 1 : 0];
  /* the light of the place: each scene has its own; inside a universe it only hints at it */
  { const m = uni === 'all' ? .7 : .25, f = sm(F), c0 = ROOMS[k].ink, c1 = ROOMS[k + 1].ink; inkN = INK.map((v, i) => v + (c0[i] + (c1[i] - c0[i]) * f - v) * m); }
  if (warm.length && frame % 2) { const r = warm.shift(); gl.bindVertexArray(vaoS); feed(0, r); gl.useProgram(pS.p); gl.uniform1f(pS.u.uGain, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, RT[3].f); gl.drawArrays(gl.POINTS, 0, M); }   /* new sand is read once, unseen, so the card has it before it is needed */
  gl.bindVertexArray(vaoS); feed(0, A); feed(1, B); feed(2, C);
  /* the planets: hung at a point on the screen, a little behind the words, so they never cover them; they lag behind the walk and drift against the pointer */
  if (rel && !pT0) pT0 = now; const pf = calm ? 1 : pT0 ? clamp((now - pT0 - 1300) / 3000, 0, 1) : 0, tn = Math.tan(fov / 2), big = clamp(1 - Math.min(...BIGR.map(r => Math.abs(cam.f - r))) * 2.2, 0, 1);
  PL.forEach((q, i) => { const w = WHO[i + 1], on = uni === w, dm = uni !== 'all' && !on, hv = PK.w === w; q.s = lerp(q.s, on ? 1 : dm ? -1 : 0, calm ? 1 : 1 - Math.pow(.02, dt)); q.h = lerp(q.h, hv ? 1 : 0, calm ? 1 : 1 - Math.pow(.004, dt));
    const at_ = p => along(cam.f, r => SKY[r][i][p]), D = (tall ? 25 : 21) + 2 + i * 1.6; q.r = at_('r') * (1 + (q.s > 0 ? .3 * q.s : .16 * q.s) + q.h * .12);
    q.x = at_('x') - TR[2][0] * P.on * (9 + i * 4) + Math.sin(t * .21 + i * 2) * 4 * (.4 + big * .6); q.y = at_('y') + TR[2][1] * P.on * (6 + i * 3) + Math.sin(t * .33 + i * 1.7) * 5 * (.4 + big * .6) - exS * H * .1;
    const sx = (q.x / W * 2 - 1) * asp * tn * D, sy = (1 - q.y / H * 2) * tn * D, R = q.r * 2 / H * tn * D; for (let a = 0; a < 3; a++) plV[i * 4 + a] = eye[a] + vm[a * 4] * sx + vm[a * 4 + 1] * sy - vm[a * 4 + 2] * D; plV[i * 4 + 3] = R;
    const e = 1 + (q.s > 0 ? .5 * q.s : .55 * q.s) + q.h * .7, c = ink(PAL[w].a); plC.set([...c, e], i * 4); plG.set([...c, .3 * e * big * sm(clamp(pf * 1.4 - .4, 0, 1))], i * 4); const ba = (now - q.b) / 1900; plS.set([ba < 1 && !calm ? Math.max(.0001, ba) : 0, e, q.h], i * 3);
    const d = Math.max(44, Math.round(q.r) * 2 + 6), el = pbtn[i]; if (Math.abs(d - q.d) > 1) { q.d = d; el.style.width = el.style.height = d + 'px'; } el.style.transform = `translate3d(${(q.x - q.d / 2).toFixed(1)}px,${(q.y - q.d / 2).toFixed(1)}px,0)`; });
  { const g = document.getElementById('planets'); g.style.setProperty('--big', big.toFixed(3)); g.style.opacity = (Math.max(0, 1 - ux * 3) * sm(clamp(pf * 2 - 1, 0, 1))).toFixed(3); g.classList.toggle('off', ux > .3); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, RT[0].f); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  const I = ink(inkN), pa = [OXS[k] * MIR, -k * SP, (1 - sm(F)) * (k === 0 ? sm(clamp(ip * 1.6 - .5, 0, 1)) * .75 : 1)], pb = [OXS[k + 1] * MIR, -(k + 1) * SP, sm(F) * (k + 1 === N - 1 ? .5 : 1)], g0 = calm ? 1 : sm(clamp(ip * 2.4 - .3, 0, 1)), fwd = [-vm[2], -vm[6], -vm[10]];
  if (live > .002) { gl.useProgram(pG.p); shared(pG.u, VP, eye, vm, t, asp); gl.uniform4f(pG.u.uPA_, ...pa, 0); gl.uniform4f(pG.u.uPB_, ...pb, 0); gl.uniform1f(pG.u.uFade, live * g0); gl.uniform3f(pG.u.uHole, skX, skZ, clamp(1.35 - Math.abs(cam.f - NEXT) * 2.4, 0, 1)); gl.uniform4fv(pG.u.uPl, plV); gl.uniform4fv(pG.u.uPc, plG); gl.uniform3f(pG.u.uInk, ...I); gl.bindVertexArray(vaoG); gl.drawArrays(gl.POINTS, 0, MG * Q.n | 0);
    gl.useProgram(pD.p); shared(pD.u, VP, eye, vm, t, asp); gl.uniform1f(pD.u.uFade, live * g0); gl.uniform3f(pD.u.uInk, ...I); gl.bindVertexArray(vaoD); gl.drawArrays(gl.POINTS, 0, MD);
    const v = pP.u; gl.useProgram(pP.p); shared(v, VP, eye, vm, t, asp); gl.uniform4fv(v.uPl, plV); gl.uniform4fv(v.uPc, plC); gl.uniform3fv(v.uPs, plS); gl.uniform1f(v.uForm, pf); gl.uniform1f(v.uFade, live * (1 - SK.d)); gl.uniform1f(v.uHold, calm ? 0 : hold); gl.uniform1f(v.uBlow, blow); gl.uniform1f(v.uPx, small ? .3 : .15); gl.uniform3f(v.uInk, ...I); gl.bindVertexArray(vaoP); gl.drawArrays(gl.POINTS, 0, PC); }
  const u = pS.u; gl.useProgram(pS.p); shared(u, VP, eye, vm, t, asp); gl.uniform1f(u.uMir, MIR); gl.uniform1f(u.uZA, -k * SP); gl.uniform1f(u.uZB, -(k + 1) * SP); gl.uniform1f(u.uF, F); gl.uniform1f(u.uVx, vx); gl.uniform1f(u.uVt, vT); gl.uniform1f(u.uVf, vf); { const DV = tall ? 25 : 21; gl.uniform3f(u.uVc, ...[0, 1, 2].map(a => eye[a] + fwd[a] * DV)); gl.uniform1f(u.uVs, 2 * tn * DV / H * (KF ? KF.rad() : Math.min(W, H) * .19)); } gl.uniform1f(u.uHold, calm ? 0 : hold); gl.uniform1f(u.uBlow, blow);
  gl.uniform4f(u.uSA, ...spinOf(A)); gl.uniform4f(u.uSB, ...spinOf(B)); gl.uniform4f(u.uSC, ...spinOf(C)); gl.uniform1f(u.uCxA, OXS[k]); gl.uniform1f(u.uCxB, OXS[k + 1]); gl.uniform1f(u.uSkT, SK.t); gl.uniform2f(u.uSk, OXS[NEXT] + HOLE[0], HOLE[1]); gl.uniform1f(u.uDive, SK.d); gl.uniform1f(u.uAcc, uni === 'all' ? 0 : .3); gl.uniform3f(u.uInk, ...I);
  { const l = [-.5 + Math.sin(t * .11) * .3, .55, .62], q = Math.hypot(...l); gl.uniform3f(u.uLight, l[0] / q * MIR, l[1] / q, l[2] / q); }
  gl.uniform1f(u.uWipe, wipe); gl.uniform1f(u.uWO, US.o || 0); gl.uniform1f(u.uHA, PAL[US.a].h); gl.uniform1f(u.uHB, PAL[US.b].h); gl.uniform3fv(u.uPA, palOf(US.a)); gl.uniform3fv(u.uPB, palOf(US.b));
  if (PK.w) PK.k = PK.w; PK.m += ((PK.w && PK.w !== uni ? 1 : 0) - PK.m) * (calm ? 1 : .08); const pk = PK.k || uni; gl.uniform1f(u.uPeek, calm ? 0 : PK.m); gl.uniform1f(u.uPH, PAL[pk].h); gl.uniform3fv(u.uPK, palOf(pk));
  gl.bindVertexArray(vaoS); gl.drawArrays(gl.POINTS, 0, M * Q.n | 0); let over = null;
  /* the projects of the universe you are in: they rise as you come to the dune, sink back as you walk on, and turn into the next four when the universe changes */
  { const w = uni, ok = has(w) && Math.abs(cam.f - WORK) < .6; if (ok && JS.b !== w) { if (JS.r < .06) { JS.a = JS.b = w; JS.m = 1; name3(w); } else if (JS.m >= 1) { JS.a = JS.b; JS.b = w; JS.m = 0; name3(w); } }
    if (JS.m < 1) JS.m = calm ? 1 : Math.min(1, JS.m + dt / 3.4); JS.r = calm ? (ok ? 1 : 0) : clamp(JS.r + (ok && Math.abs(cam.f - WORK) < .25 ? dt / 3.4 : Math.abs(cam.f - WORK) < .5 ? 0 : -1), 0, 1); const away = clamp(1.7 - Math.abs(cam.f - WORK) * 3.8, 0, 1), r = Math.min(JS.r, away), show = r > .72 && (JS.m >= .8 || calm) && !cutGo;
    document.body.classList.toggle('pj-on', away > .3); pjEl.classList.toggle('on', show);
    { const i = WHO.indexOf(uni) - 1, on = i >= 0 && big < .02 && ux < .02 && !cutGo; pgo.classList.toggle('on', on); if (on) pgo.style.transform = `translate3d(${PL[i].x.toFixed(1)}px,${(PL[i].y + PL[i].d / 2 + 24).toFixed(1)}px,0) translateX(-50%)`; }
    if (r > .001 && JS.b) { const D = 6.2, jv = new Float32Array(16), js = new Float32Array(12), jg = new Float32Array(4); gl.useProgram(pK.p); gl.uniformMatrix4fv(pK.u.uVP, false, VP); gl.uniform3f(pK.u.uUp, vm[1], vm[5], vm[9]); gl.uniform1f(pK.u.uHW, JP[0].h / JP[0].w); gl.uniform1f(pK.u.uT, t); gl.bindVertexArray(vaoQ); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
      JP.forEach((q, i) => { const n = tall ? i : [2, 0, 1, 3][i], rr = calm ? r : clamp(r * 1.35 - n * .13, 0, 1); q.s = lerp(q.s, q.v, calm ? 1 : 1 - Math.pow(.002, dt)); const y = q.y + (calm ? 0 : Math.sin(t * .5 + i * 1.9) * 1.5), sx = (q.x / W * 2 - 1) * asp * tn * D, sy = (1 - y / H * 2) * tn * D; for (let a = 0; a < 3; a++) jv[i * 4 + a] = eye[a] + vm[a * 4] * sx + vm[a * 4 + 1] * sy - vm[a * 4 + 2] * D; jv[i * 4 + 3] = q.w / H * tn * D; jg[i] = (q.g - y) / H * 2 * tn * D; js[i * 3] = rr; js[i * 3 + 1] = q.s; js[i * 3 + 2] = -q.a;
        { const c = Math.cos(-q.a), d = Math.sin(-q.a); gl.uniform3f(pK.u.uRt, ...[0, 1, 2].map(a => vm[a * 4] * c + fwd[a] * d)); } gl.uniform4f(pK.u.uB, ...jv.subarray(i * 4, i * 4 + 4)); gl.uniform1f(pK.u.uI, i); gl.uniform1f(pK.u.uA, .94 * sm(clamp(rr * 2.4 - 1.4, 0, 1)) * sm(clamp(Math.abs(JS.m * 2 - 1) * 2 - 1, 0, 1)) * (1 - blow) * (1 - hold)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
      gl.blendFunc(gl.ONE, gl.ONE); const pics4 = (pg) => { const v = pg.u; gl.useProgram(pg.p); shared(v, VP, eye, vm, t, asp); gl.uniform4fv(v.uJ, jv); gl.uniform3fv(v.uJs, js); gl.uniform1fv(v.uG, jg); gl.uniform3f(v.uInk, ...(LIGHT ? [.07, .068, .064] : I)); gl.uniform1f(v.uMix, JS.m); gl.uniform1f(v.uHold, calm ? 0 : hold); gl.uniform1f(v.uBlow, blow); gl.uniform1f(v.uPs, JP[0].w / jv[3] / JX * dpr * 1.45); gl.uniform1f(v.uHW, JP[0].h / JP[0].w); gl.uniform1f(v.uFade, live); gl.uniform2f(v.uCell, 1 / JX, 1 / JY); gl.uniform3f(v.uFw, ...fwd);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, JT[JS.b]); gl.uniform1i(v.uTb, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, JT[JS.a]); gl.uniform1i(v.uTa, 0); gl.bindVertexArray(vaoJ); gl.drawArrays(gl.POINTS, 0, JN); }; if (LIGHT) over = pics4; else pics4(pJ); } }
  /* the glow, then the picture */
  gl.disable(gl.BLEND); gl.bindVertexArray(vaoQ); gl.activeTexture(gl.TEXTURE0); gl.useProgram(pB.p); gl.uniform1i(pB.u.uS, 0);
  blur(RT[0], RT[1], 1.2 / RT[0].w, 1.2 / RT[0].h); blur(RT[1], RT[2], 1 / RT[1].w, 0); blur(RT[2], RT[1], 0, 1 / RT[1].h); blur(RT[1], RT[3], 1.5 / RT[1].w, 1.5 / RT[1].h); blur(RT[3], RT[4], 1 / RT[3].w, 0); blur(RT[4], RT[3], 0, 1 / RT[3].h); blur(RT[3], RT[4], 2 / RT[3].w, 0); blur(RT[4], RT[3], 0, 2 / RT[3].h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pC.p); [RT[0], RT[1], RT[3]].forEach((r, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, r.t); }); gl.uniform1i(pC.u.uS, 0); gl.uniform1i(pC.u.uS1, 1); gl.uniform1i(pC.u.uS2, 2); gl.uniform1f(pC.u.uVig, LIGHT ? .45 : .75); gl.uniform1f(pC.u.uLt, LIGHT ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
  if (over) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); over(pJL); gl.disable(gl.BLEND); }

  const fade = Math.max(0, 1 - ux * 3); labs.forEach((l, i) => { const d = cam.f - i, v = sm(clamp(1.3 - Math.abs(d) / .3, 0, 1)) * fade * (i ? 1 : sm(clamp((ip - .62) * 2.6, 0, 1))); l.style.opacity = v.toFixed(3); l.style.transform = `translate3d(0,${(-d * 34).toFixed(1)}px,0)`; if (i !== GLOBE || v < .05 || v > .25) l.classList.toggle('on', v > .25); });
  /* the names that hang in the scenes */
  for (const q of PINS) { const near = Math.abs(cam.f - q.k); let o = 0, x = 0, y = 0; if (near < .34 && !cutGo) { let [X, Y, Z] = q.p, front = 1;
      if (q.i >= 0) { const a = Math.cos(GL.a), b2 = Math.sin(GL.a), c = Math.cos(TILT), d = Math.sin(TILT), x1 = X * a + Z * b2, z1 = Z * a - X * b2, y2 = Y * c - z1 * d, z2 = Y * d + z1 * c; X = x1 * MIR; Y = y2 + 6.1; Z = z2; front = clamp((z2 - .6) / 1.4, 0, 1); }
      X = (X + OXS[q.k]) * MIR; Z -= q.k * SP; const w = VP[3] * X + VP[7] * Y + VP[11] * Z + VP[15]; if (w > 2) { x = ((VP[0] * X + VP[4] * Y + VP[8] * Z + VP[12]) / w * .5 + .5) * W; y = (.5 - (VP[1] * X + VP[5] * Y + VP[9] * Z + VP[13]) / w * .5) * H; o = front * sm(clamp((.34 - near) / .14, 0, 1)) * fade * (q.i < 0 || (gNow && gNow.globe) ? 1 : 0); } }
    if (o > 0 || q.o > 0) { q.o = o; q.el.style.opacity = o.toFixed(2); q.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`; } }
  { const near = Math.abs(cam.f - NEXT), on = near < .2 && !cutGo && !SK.g && ux < .02; skA.classList.toggle('on', on); if (on) { const Y = .1, w = VP[3] * skX + VP[7] * Y + VP[11] * skZ + VP[15], v = [0, 2.9].map(q => ((VP[0] * (skX + q) + VP[4] * Y + VP[8] * skZ + VP[12]) / w * .5 + .5) * W), y = (.5 - (VP[1] * skX + VP[5] * Y + VP[9] * skZ + VP[13]) / w * .5) * H, r = Math.abs(v[1] - v[0]); skA.style.width = (r * 2).toFixed(0) + 'px'; skA.style.transform = `translate3d(${(v[0] - r).toFixed(1)}px,${y.toFixed(1)}px,0) translateY(${tall ? -34 : -72}%)`; } }
  const cr = Math.round(cam.f); if (cr !== crN) { crN = cr; rbtn.forEach((x, i) => { x.classList.toggle('on', i === cr); if (i === cr) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); }); nmS.textContent = cr ? ROOMS[cr].h[L] : ''; } }
requestAnimationFrame(draw);
build().then(() => { boot.classList.add('gone'); }).catch(err => { console.error(err); document.body.classList.add('nogl'); boot.classList.add('gone'); });
})();

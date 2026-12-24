/* "Play with the site", the case study of the three hero games. The text of its overview is in case-data.js like every other project's;
   this file draws the rest (the chapters and the small working demos of the rules) into case6.js's write-up: window.KPlay.sections(lang) gives
   the chapters, KPlay.init() wakes the demos, KPlay.destroy() puts them away. The numbers in the demos are the games' own (home5.js, maze.js, stack.js).
   English and Arabic live here, chosen by the page's language. */
(() => {
'use strict';
const D = document, root = D.documentElement, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
let AR = false, L = null;
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------------------------------------------------------- the words ---------------------------------------------------------------- */
const S = {
en: {
  idea: 'The idea', keys: 'On the home page, press', keys2: 'to start, and again to stop.',
  why: 'Why a game?',
  whyP: ['Most portfolios open with a sentence and a button. You read the sentence, you press the button, you move on.',
    'I wanted the first screen to be something you can do, not only read. So on the home page, press <kbd>P</kbd> and the page stops being a page. It becomes a playfield.',
    'There are three games, and they take turns each time you press the key: a brick-breaker, a maze and a falling stack. Every game has three levels and three lives. Each level you clear opens a little more of my story, and if you lose all three lives, you start again from level 1.',
    'Here are some of the decisions behind them.'],
  lv: 'Level', of: 'of',
  c1: 'The page is the playfield',
  c1P: ['The games don’t load a separate world. When you press <kbd>P</kbd>, the script measures what is already on screen (the header buttons, the line under my name, the Work button) and treats each piece as a rectangle. The bricks are the real elements. When one is hit, it tumbles away with its own transform, and nothing is redrawn behind it.',
    'My name is the exception. It’s drawn as dots on a canvas, each letter sampled into small squares. In the brick game a letter you hit bursts into loose dots. In the maze and the stack, the dots leave the letters altogether and fly off to become the walls.'],
  dotsH: 'The dots of my name', dName: 'Name', dMaze: 'Maze', dWell: 'Well', dNew: 'New maze', dHint: 'Push the dots around with your pointer. Then send them to the walls.',
  c1P2: ['I like that the walls are the name. Nothing is added to the screen. The same dots are lent to the game, and when the game ends they go home.',
    'The first version wobbled. The dots’ springs were slightly underdamped, so each dot overshot its place and swung back before it settled. Setting the damping to match each spring’s stiffness (critical damping) made them glide in and stop, with no overshoot.'],
  c2: 'Three games, three kinds of rules',
  c2P: ['They share a few things: arrow keys or WASD, a touch mode for phones, Esc to stop, and the same sounds, short tones made in the browser. There are no audio files.'],
  bH: 'Bricks: every return is a choice',
  bP: ['Where the ball lands on the paddle decides where it goes. Catch it in the middle and it flies straight up. Catch it near the edge and it leaves at up to 58° from vertical. If the paddle is moving as you catch it, the motion adds spin.',
    'Without this you would only be moving a wall around. With it, you are aiming.'],
  pdH: 'Where the ball leaves the paddle', pdMove: 'Paddle', pdStill: 'still', pdR: 'moving right', pdL: 'moving left', pdOff: 'offset', pdAng: 'angle', pdHint: 'Move across the paddle.',
  pdOnPad: 'From vertical', pdSpin: 'spin',
  uH: 'Things that fall',
  uP: ['About one brick in five drops a power-up when it breaks. There are five, and each one changes how you play for a few seconds.'],
  pu: [['wide', 'Wide', 'The paddle grows to 1.6× its width.', '12 s'], ['multi', 'Multiball', 'Two more balls, fanned 28° either side.', 'instant'],
    ['slow', 'Slow', 'Every ball runs at 62% of its speed.', '10 s'], ['fire', 'Fire', 'The ball burns through bricks instead of bouncing.', '8 s'], ['glue', 'Glue', 'The ball sticks to the paddle and lets go after 1.4 s, or on a click.', '12 s']],
  uP2: ['Each frame is split into small physics steps, so even a fast ball can’t pass through something as thin as one letter. The ball also speeds up 1.2% with every return, up to one and a half times its starting speed.'],
  mH: 'Maze: three chasers, three minds',
  mP: ['In the maze, the blue circle of the Work button rolls off its button and eats the crumbs along the corridors. Three little blocks of nine dots chase it, and none of them thinks the same way.'],
  mw: [['#ef6b6b', 'Red', 'Heads straight for you.', 'leaves the centre at 1.2 s'], ['#e9b949', 'Yellow', 'Aims four cells ahead of where you are going.', 'at 3.7 s'], ['#2fb9a8', 'Teal', 'Wanders to random points on the board.', 'at 6.2 s']],
  mfH: 'The chasers', mEat: 'Eat a corner crumb', mTip: 'The four bright crumbs in the corners turn them pale for seven seconds. Click a pale chaser to eat it.', mChain: 'Chain',
  mP2: ['A chaser never turns back on its own, and at each crossing it takes the way that brings it closest to its target. Because they leave the centre box at different moments, they never arrive as a pack.',
    'Pale chasers slow down, wander and can be eaten. Each one eaten in a row is worth double the last: 200, 400, 800. An eaten chaser is just two eyes hurrying home.',
    'Every board is random. It’s carved by a walk that backs up when it gets stuck, then the dead ends are opened and a few more walls knocked out, so there are always loops to escape round.'],
  sH: 'Stack: nine dots to a block',
  sP: ['The stack is the familiar game with seven pieces, but every little square is a block of nine dots, like the dots of my name. Click a piece to turn it.'],
  spH: 'The seven pieces', sgH: 'Gravity, level by level', sRow: 'a row every', sGoal: 'lines to clear', sRows: 's',
  sP2: ['The well is 10 wide and 20 high. Pieces come from a shuffled bag of all seven, so you never wait long for the one you need. A faint ghost shows where the piece will land, and turning next to a wall nudges the piece sideways instead of refusing, if there’s room. A full row bursts back into loose dots.',
    'Each level the timer is 28% shorter. Fill the well to the top and you lose a life: the well empties and you carry on. On a phone, tap to turn, drag to move, swipe down to drop.'],
  c3: 'Three lives, three chapters',
  c3P: ['All three games follow the same rule: three levels, and three lives for the whole game, not for each level. Lose them all and you’re back at level 1.',
    'When you clear a level, the dots come back. They leave the game, fly to the hero and spell the next line of the story, with a short paragraph under it. In the brick game those words become the next level’s bricks: to read on, you have to break what you just read.'],
  rH: 'Try the rules', rClear: 'Clear the level', rLose: 'Lose a life', rAgain: 'Start again',
  rM: { start: 'Press “Clear the level” to see what happens to the dots.', cleared: 'Level {n} cleared. The dots spell something new…', next: 'Level {n} of 3 begins.', out: 'Out of lives. Back to level 1, and my name comes back.', life: 'A life gone.', done: 'All three levels done. The page comes back whole.' },
  name: ['Hi, I’m', 'Eslam'],
  story: [{ h: ['Trained as', 'an architect'], p: 'Before software, architecture. I worked at Zaha Hadid Architects in Venice, and as an art director in Manama.' },
    { h: ['Then came', 'a lost city'], p: 'My Master’s at Anhalt University asked how people with no design training can rebuild a lost city together with AI. It became Explore Imet, shown in a 360° dome in Plymouth.' },
    { h: ['Now I design', 'products'], p: 'At COMPREDICT in Dessau I design B2B SaaS and AI tools such as DataPilot. The question still drives my work: how to keep people in control when AI is in the loop.' }],
  c3P2: ['The three lines are about where I’ve been: the architect’s training, the lost city of Imet, and the work at COMPREDICT. Every sentence comes from the About page. Nothing here is new. It’s the same story, told the long way round.',
    'After the third line the hero comes back whole, “Hi, I’m Eslam” and everything under it, as if nothing had happened.'],
  q: ['The quick way is on the About page.', 'This is the long way round.'],
  endP: 'If you’d rather read than play, About has all of it in four short paragraphs. If you’d rather play, press P.',
  play: 'Play the game', about: 'Read About instead',
  credit: 'The idea of telling a story through game levels came from Thiago Costa’s <a href="https://tcosta.com/impermanence/" rel="noopener">Impermanence</a>. The three games here were built from scratch for this site.',
  by: 'Eslam El-Shamy'
},
ar: {
  idea: 'الفكرة', keys: 'في الصفحة الرئيسية، اضغط', keys2: 'للبدء، وأعد الضغط للإيقاف.',
  why: 'لماذا لعبة؟',
  whyP: ['تبدأ معظم ملفات الأعمال بجملة وزر. تقرأ الجملة، وتضغط الزر، وتمضي.',
    'أردت أن تكون الشاشة الأولى شيئًا يمكنك أن تفعله، لا أن تقرأه فقط. لذلك اضغط <kbd>P</kbd> في الصفحة الرئيسية فتتوقف الصفحة عن كونها صفحة وتصير ملعبًا.',
    'هناك ثلاث ألعاب تتناوب في كل مرة تضغط فيها المفتاح: لعبة كسر الطوب، ومتاهة، وبرج متساقط. لكل لعبة ثلاثة مستويات وثلاث محاولات. كل مستوى تنهيه يفتح جزءًا أكبر من قصتي، وإن خسرت المحاولات الثلاث تبدأ من المستوى الأول.',
    'وهذه بعض القرارات التي وراءها.'],
  lv: 'المستوى', of: 'من',
  c1: 'الصفحة هي الملعب',
  c1P: ['لا تحمّل الألعاب عالمًا منفصلًا. عند الضغط على <kbd>P</kbd> يقيس السكربت ما هو على الشاشة أصلًا (أزرار الشريط العلوي، والسطر تحت اسمي، وزر Work) ويعامل كل قطعة كمستطيل. الطوب هو العناصر الحقيقية نفسها. وعند إصابة أحدها يتدحرج بعيدًا بتحويله الخاص، ولا يُعاد رسم شيء خلفه.',
    'اسمي هو الاستثناء. فهو مرسوم نقاطًا على لوحة، وكل حرف مأخوذ عيّنات من مربعات صغيرة. في لعبة الطوب ينفجر الحرف الذي تصيبه إلى نقاط متفرقة. وفي المتاهة والبرج تغادر النقاط الحروف تمامًا وتطير لتصير الجدران.'],
  dotsH: 'نقاط اسمي', dName: 'الاسم', dMaze: 'متاهة', dWell: 'بئر', dNew: 'متاهة جديدة', dHint: 'حرّك النقاط بمؤشرك. ثم أرسلها إلى الجدران.',
  c1P2: ['يعجبني أن الجدران هي الاسم. لا يُضاف شيء إلى الشاشة. تُعار النقاط نفسها للّعبة، وعند انتهائها تعود إلى بيتها.',
    'النسخة الأولى كانت تهتز. كانت نوابض النقاط أقل من التخميد اللازم قليلًا، فيتجاوز كل نقطة مكانها ثم يرتد قبل أن تستقر. ضبط التخميد ليناسب صلابة كل نابض (التخميد الحرج) جعلها تنساب وتتوقف دون تجاوز.'],
  c2: 'ثلاث ألعاب، وثلاثة أنواع من القواعد',
  c2P: ['تشترك في أشياء قليلة: مفاتيح الأسهم أو WASD، ونمط لمس للهواتف، وEsc للإيقاف، والأصوات نفسها، وهي نغمات قصيرة تُصنع في المتصفح. ولا توجد ملفات صوتية.'],
  bH: 'الطوب: كل ارتداد قرار',
  bP: ['موضع سقوط الكرة على المضرب يحدد وجهتها. التقطها في الوسط فتصعد مستقيمة. التقطها قرب الحافة فتنطلق بزاوية تصل إلى ٥٨° عن العمودي. وإن كان المضرب يتحرك لحظة الالتقاط، تضيف الحركة دورانًا.',
    'بدون هذا ستكون تحرّك جدارًا فقط. ومعه أنت تصوّب.'],
  pdH: 'أين تغادر الكرة المضرب', pdMove: 'المضرب', pdStill: 'ساكن', pdR: 'يتحرك يمينًا', pdL: 'يتحرك يسارًا', pdOff: 'الإزاحة', pdAng: 'الزاوية', pdHint: 'حرّك المؤشر عبر المضرب.',
  pdOnPad: 'عن العمودي', pdSpin: 'دوران',
  uH: 'أشياء تسقط',
  uP: ['تسقط مكافأة من نحو طوبة واحدة من كل خمس عند كسرها. هناك خمس مكافآت، وكل واحدة تغيّر طريقة لعبك لبضع ثوانٍ.'],
  pu: [['wide', 'عريض', 'يكبر المضرب إلى ١٫٦ ضعف عرضه.', '١٢ ث'], ['multi', 'كرات متعددة', 'كرتان إضافيتان بزاوية ٢٨° على الجانبين.', 'فوري'],
    ['slow', 'بطيء', 'تسير كل كرة بـ ٦٢٪ من سرعتها.', '١٠ ث'], ['fire', 'نار', 'تحرق الكرة الطوب بدل أن ترتد عنه.', '٨ ث'], ['glue', 'صمغ', 'تلتصق الكرة بالمضرب وتتركه بعد ١٫٤ ثانية أو بنقرة.', '١٢ ث']],
  uP2: ['يُقسَّم كل إطار إلى خطوات فيزيائية صغيرة، فلا تعبر الكرة السريعة شيئًا رقيقًا كحرف واحد. وتتسارع الكرة ١٫٢٪ مع كل ارتداد حتى مرة ونصف سرعتها الأولى.'],
  mH: 'المتاهة: ثلاث مطارِدات، وثلاثة عقول',
  mP: ['في المتاهة تتدحرج الدائرة الزرقاء لزر Work خارج زرها وتأكل الفتات على الممرات. وتطاردها ثلاث كتل صغيرة من تسع نقاط، ولا تفكّر اثنتان منها بالطريقة نفسها.'],
  mw: [['#ef6b6b', 'الأحمر', 'يتجه إليك مباشرة.', 'يغادر المركز عند ١٫٢ ث'], ['#e9b949', 'الأصفر', 'يصوّب أربع خلايا أمام وجهتك.', 'عند ٣٫٧ ث'], ['#2fb9a8', 'الأخضر المزرق', 'يتجول إلى نقاط عشوائية في اللوحة.', 'عند ٦٫٢ ث']],
  mfH: 'المطارِدات', mEat: 'كُل فتاتة من الزاوية', mTip: 'تحوّلها الفتات الأربع اللامعة في الزوايا شاحبة لسبع ثوانٍ. انقر مطارِدة شاحبة لتأكلها.', mChain: 'السلسلة',
  mP2: ['لا ترجع المطارِدة على أعقابها من تلقاء نفسها، وعند كل تقاطع تسلك الطريق الأقرب إلى هدفها. ولأنها تغادر صندوق المركز في لحظات مختلفة، لا تصل كقطيع واحد.',
    'المطارِدات الشاحبة تبطؤ وتتجول ويمكن أكلها. وكل واحدة تؤكل تباعًا تساوي ضعف سابقتها: ٢٠٠ ثم ٤٠٠ ثم ٨٠٠. والمطارِدة المأكولة ليست إلا عينين تعودان مسرعتين إلى البيت.',
    'كل لوحة عشوائية. تُحفر بمسار يتراجع حين يعلق، ثم تُفتح النهايات المسدودة ويُهدم بضعة جدران أخرى، فتوجد دائمًا حلقات تهرب عبرها.'],
  sH: 'البرج: تسع نقاط للّبنة',
  sP: ['البرج هو اللعبة المألوفة بسبع قطع، لكن كل مربع صغير فيها لبنة من تسع نقاط، مثل نقاط اسمي. انقر قطعة لتديرها.'],
  spH: 'القطع السبع', sgH: 'الجاذبية، مستوى بعد مستوى', sRow: 'صف كل', sGoal: 'صفوف للإنهاء', sRows: 'ث',
  sP2: ['البئر بعرض ١٠ وارتفاع ٢٠. تأتي القطع من كيس مخلوط للسبع كلها، فلا تنتظر طويلًا القطعة التي تحتاجها. ويُظهر ظل باهت مكان هبوط القطعة، والتدوير بجانب جدار يدفع القطعة جانبًا بدل الرفض إن وُجد مكان. والصف الممتلئ ينفجر عائدًا نقاطًا متفرقة.',
    'في كل مستوى يقصر المؤقت ٢٨٪. وإن ملأت البئر حتى القمة تخسر محاولة: يفرغ البئر وتكمل. وعلى الهاتف: انقر للتدوير، واسحب للتحريك، وامسح للأسفل للإسقاط.'],
  c3: 'ثلاث محاولات، وثلاثة فصول',
  c3P: ['تتبع الألعاب الثلاث القاعدة نفسها: ثلاثة مستويات، وثلاث محاولات للعبة كلها لا لكل مستوى. وإن خسرتها كلها عدت إلى المستوى الأول.',
    'حين تنهي مستوى تعود النقاط. تغادر اللعبة وتطير إلى واجهة الصفحة وتكتب السطر التالي من القصة، وتحته فقرة قصيرة. وفي لعبة الطوب تصير تلك الكلمات طوب المستوى التالي: لتواصل القراءة عليك أن تكسر ما قرأته للتو.'],
  rH: 'جرّب القواعد', rClear: 'أنهِ المستوى', rLose: 'اخسر محاولة', rAgain: 'ابدأ من جديد',
  rM: { start: 'اضغط «أنهِ المستوى» لترى ما يحدث للنقاط.', cleared: 'اكتمل المستوى {n}. تكتب النقاط شيئًا جديدًا…', next: 'يبدأ المستوى {n} من ٣.', out: 'انتهت المحاولات. نعود إلى المستوى الأول ويعود اسمي.', life: 'ذهبت محاولة.', done: 'اكتملت المستويات الثلاثة. تعود الصفحة كاملة.' },
  name: ['مرحبًا، أنا', 'إسلام'],
  story: [{ h: ['تدرّبت', 'معماريًا'], p: 'قبل البرمجيات، العمارة. عملت في زها حديد للعمارة في البندقية، ومديرًا فنيًا في المنامة.' },
    { h: ['ثم جاءت', 'مدينة مفقودة'], p: 'سألت أطروحتي في جامعة أنهالت كيف يمكن لأشخاص بلا تدريب في التصميم أن يعيدوا بناء مدينة مفقودة مع الذكاء الاصطناعي. صارت استكشف إيمت، وعُرضت في قبة 360° في بليموث.' },
    { h: ['أصمم الآن', 'منتجات'], p: 'في COMPREDICT في ديساو أصمم أدوات B2B SaaS وأدوات ذكاء اصطناعي مثل DataPilot. ولا يزال السؤال يقود عملي: كيف يبقى الناس متحكمين حين يكون الذكاء الاصطناعي في الحلقة.' }],
  c3P2: ['السطور الثلاثة عن الأماكن التي مررت بها: تدريب المعماري، ومدينة إيمت المفقودة، والعمل في COMPREDICT. كل جملة مأخوذة من صفحة «عنّي». لا جديد هنا. إنها القصة نفسها، تُروى بالطريق الطويل.',
    'بعد السطر الثالث تعود الواجهة كاملة، «مرحبًا، أنا إسلام» وكل ما تحتها، كأن شيئًا لم يكن.'],
  q: ['الطريق السريع في صفحة «عنّي».', 'وهذا هو الطريق الطويل.'],
  endP: 'إن كنت تفضّل القراءة على اللعب ففي «عنّي» كل شيء في أربع فقرات قصيرة. وإن كنت تفضّل اللعب فاضغط P.',
  play: 'العب اللعبة', about: 'اقرأ «عنّي» بدلًا من ذلك',
  credit: 'جاءت فكرة رواية قصة عبر مستويات اللعبة من <a href="https://tcosta.com/impermanence/" rel="noopener">Impermanence</a> لـ Thiago Costa. أما الألعاب الثلاث هنا فبُنيت من الصفر لهذا الموقع.',
  by: 'إسلام الشامي'
} };

/* ---------------------------------------------------------------- the page ---------------------------------------------------------------- */
const HEART = 'M10 17s-6.5-4-6.5-8.6A3.6 3.6 0 0 1 10 6.1a3.6 3.6 0 0 1 6.5 2.3C16.5 13 10 17 10 17z';
const PW = { wide: ['M3 10h14M6 6.5 2.5 10 6 13.5M14 6.5l3.5 3.5-3.5 3.5', '', '#2fb9a8'], multi: ['', 'M10 3.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM5 11.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM15 11.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2z', '#e9b949'],
  slow: ['M10 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM10 6.2V10l2.8 1.8', '', '#6f9bff'], fire: ['', 'M10.2 2.5c.6 3.1 4.8 4.8 4.8 9.2a5 5 0 0 1-10 0c0-2.6 1.5-4 2.6-5.4.3 1.7 1.1 2.6 2.2 2.9-.5-2.6-.2-4.7.4-6.7z', '#ef6b6b'],
  glue: ['', 'M10 2.8c2.7 3.5 4.8 6.3 4.8 9a4.8 4.8 0 0 1-9.6 0c0-2.7 2.1-5.5 4.8-9z', '#c58cff'] };
const heartSvg = (off) => `<svg viewBox="0 0 20 20" class="${off ? 'off' : ''}" aria-hidden="true"><path d="${HEART}"/></svg>`;
const lvDots = (n) => `<b aria-hidden="true">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</b>`;
const lvLabel = (n) => `<div class="lv"><span>${L.lv} ${n} ${L.of} 3</span>${lvDots(n)}</div>`;
const wBox = (id, head, body, foot, right) => `<div class="w" id="${id}"><div class="w-h"><span>${head}</span>${right || ''}</div><div class="w-b">${body}</div>${foot ? `<div class="w-f">${foot}</div>` : ''}</div>`;

/* the seven pieces, as the stack game has them: cells in a 4x4 box, turned a quarter at a time */
const SHAPES = [[[0, 1], [1, 1], [2, 1], [3, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[2, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [2, 0], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]]];
const SIZE = [4, 3, 3, 4, 3, 3, 3];
const PCOL = ['var(--accl)', 'var(--fg)', 'color-mix(in srgb, var(--accl) 62%, var(--fg))', 'color-mix(in srgb, var(--accl) 38%, var(--fg))', 'var(--fg)', 'color-mix(in srgb, var(--accl) 80%, var(--fg))', 'color-mix(in srgb, var(--accl) 50%, var(--fg))'];
const cellsOf = (k, rot) => SHAPES[k].map(([x, y]) => { const n = SIZE[k] - 1; let u = x, v = y; for (let r = 0; r < (rot & 3); r++) [u, v] = [n - v, u]; return [u, v]; });
const pieceSvg = (k, rot) => { const cs = cellsOf(k, rot); let o = '';
  for (const [x, y] of cs) for (let v = 0; v < 3; v++) for (let u = 0; u < 3; u++) o += `<rect x="${x * 10 + 1 + u * 3}" y="${y * 10 + 1 + v * 3}" width="2.2" height="2.2" rx=".3"/>`;
  return `<svg viewBox="0 0 40 40" style="fill:${PCOL[k]}" aria-hidden="true">${o}</svg>`; };

function sections(lang) {
  AR = lang === 'ar'; L = S[AR ? 'ar' : 'en'];
  const sg = [[.8, 4], [.576, 5], [.415, 6]], P = (a, st) => a.map((p) => `<p${st ? ` style="${st}"` : ''}>${p}</p>`).join(''), pre = AR ? 'ar/' : '';
  const lv = (n) => `${L.lv} ${n} ${L.of} 3`;
  return [
  { nav: L.why, k: L.idea, h: L.why, body: P(L.whyP) + `<p class="keys">${L.keys} <kbd>P</kbd> ${L.keys2}</p>` },
  { nav: L.c1, k: lv(1), h: L.c1, body: P(L.c1P) +
    wBox('wDots', L.dotsH, '<canvas id="cvA" role="img" aria-label="' + esc(L.dotsH) + '"></canvas>', L.dHint,
      `<span class="row"><span class="seg" role="group"><button type="button" data-m="name" aria-pressed="true">${L.dName}</button><button type="button" data-m="maze" aria-pressed="false">${L.dMaze}</button><button type="button" data-m="well" aria-pressed="false">${L.dWell}</button></span><button type="button" class="btn" id="dNew" hidden>${L.dNew}</button></span>`) + P(L.c1P2) },
  { nav: L.c2, k: lv(2), h: L.c2, body: P(L.c2P) +
    `<h4>${L.bH}</h4>` + P(L.bP) +
    wBox('wPad', L.pdH, `<svg class="paddle" id="padSvg" viewBox="0 0 600 220" role="img" aria-label="${esc(L.pdH)}"></svg>
      <div class="read"><div>${L.pdOff}<b id="rdOff">0.00</b></div><div>${L.pdAng}<b id="rdAng">0°</b></div></div>
      <div class="code" style="margin-top:14px">offset = (ball.x − paddle.x) / half + speed / 120<br>angle = <b>−90° + offset × 58°</b></div>`, L.pdHint,
      `<span class="row">${L.pdMove}<span class="seg" role="group"><button type="button" data-v="0" aria-pressed="true">${L.pdStill}</button><button type="button" data-v="24" aria-pressed="false">${L.pdR}</button><button type="button" data-v="-24" aria-pressed="false">${L.pdL}</button></span></span>`) +
    `<h4>${L.uH}</h4>` + P(L.uP) +
    `<div class="pu">${L.pu.map(([k, n, t, d]) => `<div style="--c:${PW[k][2]}"><i><svg viewBox="0 0 20 20" style="fill:${PW[k][1] ? PW[k][2] : 'none'};stroke:${PW[k][0] ? PW[k][2] : 'none'};stroke-width:1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${PW[k][0] || PW[k][1]}"/></svg></i><b>${n}</b><small>${t}</small><em>${d}</em></div>`).join('')}</div>` +
    P(L.uP2, 'margin-top:22px') +
    `<h4>${L.mH}</h4>` + P(L.mP) +
    wBox('wMaze', L.mfH, `<div class="ch3" id="chs">${L.mw.map(([c, n, t, d], i) => `<div><span class="blk" data-i="${i}" style="--c:${c}">${'<s></s>'.repeat(9)}</span><b>${n}</b><small>${t}</small><small style="color:${c}">${d}</small></div>`).join('')}</div>
      <div class="fear" aria-hidden="true"><i id="fearBar"></i></div><div class="chain" id="chain"><span>+200</span><span>+400</span><span>+800</span></div>`, L.mTip,
      `<button type="button" class="btn" id="mEat">${L.mEat}</button>`) + P(L.mP2) +
    `<h4>${L.sH}</h4>` + P(L.sP) +
    wBox('wStack', L.spH, `<div class="pcs" id="pcs">${SHAPES.map((s, k) => `<button type="button" class="pc" data-k="${k}" data-r="0" aria-label="${L.spH} ${k + 1}">${pieceSvg(k, 0)}</button>`).join('')}</div>
      <h5>${L.sgH}</h5>
      <div class="lanes">${sg.map(([t, g], i) => `<div class="lane"><div>${L.lv} ${i + 1}<small>${L.sRow} ${t.toFixed(2)} ${L.sRows} · ${g} ${L.sGoal}</small></div><div class="shaft" aria-hidden="true"><i style="--t:${(t * 6).toFixed(2)}s"></i></div></div>`).join('')}</div>`, '') + P(L.sP2) },
  { nav: L.c3, k: lv(3), h: L.c3, body: P(L.c3P) +
    wBox('wRules', L.rH, `<canvas id="cvB" role="img" aria-label="${esc(L.rH)}"></canvas><p class="stage-p" id="stP"></p><p class="msg" id="stMsg"></p>`, '',
      `<span class="row"><span class="hearts" id="hearts" aria-hidden="true"></span><span id="lvTxt" style="direction:ltr"></span></span>`) +
    `<div class="row" style="margin:-14px 0 26px"><button type="button" class="btn" id="rClear">${L.rClear}</button><button type="button" class="btn" id="rLose">${L.rLose}</button></div>` + P(L.c3P2) +
    `<p class="quote">${L.q[0]}<span>${L.q[1]}</span></p>
    <div class="end"><p class="by">${L.by}</p><p style="margin-top:8px">${L.endP}</p>
      <div class="cta"><a class="pill go" id="ctaPlay" href="${AR ? 'ar/' : './'}">${L.play}</a><a class="pill" href="${pre}index.html#about">${L.about}</a></div>
      <p class="credit">${L.credit}</p></div>` }
  ];
}

/* ---------------------------------------------------------------- the dots ---------------------------------------------------------------- */
function Dots(cv, heightOf, n) {
  const ctx = cv.getContext('2d'), N = n || 1500; let W = 0, H = 0, dpr = 1, raf = 0, vis = false, ptr = null, last = '', lastArg = null;
  const dots = Array.from({ length: N }, () => ({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 }));
  const off = D.createElement('canvas'), oc = off.getContext('2d', { willReadFrequently: true });
  const fg = () => getComputedStyle(root).getPropertyValue('--fg').trim() || '#fff';
  function size() { const r = cv.getBoundingClientRect(); W = Math.max(200, Math.floor(r.width)); H = heightOf(W); cv.style.height = H + 'px'; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const sampleText = (lines) => { off.width = W; off.height = H; oc.clearRect(0, 0, W, H); const fam = AR ? "'Readex Pro'" : 'Archivo'; let sz = Math.min(H * .62 / lines.length, 150);
    const fit = () => { oc.font = `600 ${sz}px ${fam}, sans-serif`; return Math.max(...lines.map((l) => oc.measureText(l).width)); };
    while ((fit() > W * .86 || sz * lines.length * 1.12 > H * .9) && sz > 10) sz -= 3;
    oc.fillStyle = '#000'; oc.textAlign = 'center'; oc.textBaseline = 'middle'; oc.direction = AR ? 'rtl' : 'ltr';
    lines.forEach((l, i) => oc.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * sz * 1.12));
    const d = oc.getImageData(0, 0, W, H).data, st = Math.max(2.4, sz / 24), pts = [];
    for (let y = 0; y < H; y += st) for (let x = 0; x < W; x += st) if (d[((y | 0) * W + (x | 0)) * 4 + 3] > 120) pts.push([x, y]);
    return pts; };
  const walk = (segs, count) => { let L2 = 0; segs.forEach(([a, b, c, e]) => { L2 += Math.hypot(c - a, e - b); }); const sp = Math.max(2, L2 / Math.max(1, count)), out = []; let carry = 0;
    segs.forEach(([ax, ay, bx, by]) => { const len = Math.hypot(bx - ax, by - ay); if (!len) { out.push([ax, ay]); return; } for (let q = carry; q < len; q += sp) out.push([ax + (bx - ax) * q / len, ay + (by - ay) * q / len]); carry = (carry - len) % sp; if (carry < 0) carry += sp; }); return out; };
  const mazePts = () => { const cols = 21, rows = 11, c = Math.min((W - 24) / cols, (H - 16) / rows), x0 = (W - cols * c) / 2, y0 = (H - rows * c) / 2, w = new Uint8Array(cols * rows).fill(1), at = (i, j) => j * cols + i;
    const st = [[1, 1]]; w[at(1, 1)] = 0; while (st.length) { const [i, j] = st[st.length - 1], nb = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([a, b]) => { const u = i + a, v = j + b; return u > 0 && v > 0 && u < cols - 1 && v < rows - 1 && w[at(u, v)]; });
      if (!nb.length) { st.pop(); continue; } const [a, b] = nb[(Math.random() * nb.length) | 0]; w[at(i + a / 2, j + b / 2)] = 0; w[at(i + a, j + b)] = 0; st.push([i + a, j + b]); }
    for (let j = 1; j < rows - 1; j += 2) for (let i = 1; i < cols - 1; i += 2) { const ways = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !w[at(i + a, j + b)]).length;
      if (ways === 1 || Math.random() < .12) { const o = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => w[at(i + a, j + b)] && i + a * 2 > 0 && j + b * 2 > 0 && i + a * 2 < cols - 1 && j + b * 2 < rows - 1); if (o.length) { const [a, b] = o[(Math.random() * o.length) | 0]; w[at(i + a, j + b)] = 0; } } }
    const segs = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { if (!w[at(i, j)]) continue; const x = x0 + (i + .5) * c, y = y0 + (j + .5) * c; let any = 0;
      if (i + 1 < cols && w[at(i + 1, j)]) { segs.push([x, y, x + c, y]); any = 1; } if (j + 1 < rows && w[at(i, j + 1)]) { segs.push([x, y, x, y + c]); any = 1; } if (!any) segs.push([x, y, x, y]); }
    return walk(segs, 560); };
  const wellPts = () => { const c = (H - 20) / 21, x0 = W / 2 - 5 * c, y0 = 8, blocks = [], fill = (i, j) => { for (let v = 0; v < 3; v++) for (let u = 0; u < 3; u++) blocks.push([x0 + (i + .2 + u * .3) * c, y0 + (j + .2 + v * .3) * c]); };
    for (let i = 0; i < 10; i++) if (i !== 6) fill(i, 19); for (let i = 0; i < 10; i++) if (i % 3 !== 1) fill(i, 18); [[4, 8], [5, 8], [4, 9], [5, 9]].forEach(([i, j]) => fill(i, j));
    const segs = [[x0 - c * .5, y0, x0 - c * .5, y0 + 20 * c + c * .5], [x0 + 10 * c + c * .5, y0, x0 + 10 * c + c * .5, y0 + 20 * c + c * .5], [x0 - c * .5, y0 + 20 * c + c * .5, x0 + 10 * c + c * .5, y0 + 20 * c + c * .5]];
    return walk(segs, 330).concat(blocks); };
  function assign(pts, snap) { pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const m = pts.length; if (!m) return;
    dots.forEach((d, i) => { const q = pts[Math.min(m - 1, Math.floor(i * m / N))]; d.tx = q[0] + (m < N ? (Math.random() - .5) * 1.4 : 0); d.ty = q[1] + (m < N ? (Math.random() - .5) * 1.4 : 0);
      if (snap) { d.x = d.tx; d.y = d.ty; d.vx = d.vy = 0; } else { d.vx += (Math.random() - .5) * 3; d.vy += (Math.random() - .5) * 3; } }); kick(); }
  function show(kind, arg, snap) { last = kind; lastArg = arg; if (!W) size(); assign(kind === 'text' ? sampleText(arg) : kind === 'maze' ? mazePts() : wellPts(), snap || CALM); }
  const K = .055, DMP = 1.04 / ((1 + Math.sqrt(K)) ** 2);
  function frame() { raf = 0; ctx.clearRect(0, 0, W, H); ctx.fillStyle = fg(); let moving = false; const s = 2.3;
    for (const d of dots) { const dx = d.tx - d.x, dy = d.ty - d.y; d.vx = (d.vx + dx * K) * DMP; d.vy = (d.vy + dy * K) * DMP;
      if (ptr) { const px = d.x - ptr.x, py = d.y - ptr.y, r2 = px * px + py * py; if (r2 < 4900 && r2 > .01) { const r = Math.sqrt(r2), f = (1 - r / 70) * 3; d.vx += px / r * f; d.vy += py / r * f; } }
      d.x += d.vx; d.y += d.vy; if (Math.abs(d.vx) + Math.abs(d.vy) + Math.abs(dx) + Math.abs(dy) > .08) moving = true; ctx.fillRect(d.x - s / 2, d.y - s / 2, s, s); }
    if (vis && (moving || ptr)) raf = requestAnimationFrame(frame); }
  function kick() { if (!raf && vis) raf = requestAnimationFrame(frame); }
  cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); ptr = { x: e.clientX - r.left, y: e.clientY - r.top }; kick(); });
  cv.addEventListener('pointerleave', () => { ptr = null; });
  const io = new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) kick(); }, { rootMargin: '120px' }); io.observe(cv);
  let rw = 0; const ro = new ResizeObserver(() => { const w = Math.round(cv.getBoundingClientRect().width); if (!w || w === rw) return; const first = !rw; rw = w; size(); if (!first && last) show(last, lastArg, true); }); ro.observe(cv);
  const api = { dispose: () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); raf = 0; vis = false; }, show, text: (l, snap) => show('text', l, snap), maze: () => show('maze'), well: () => show('well') };
  live.push(api); return api;
}

const live = [], offs = []; let token = 0;

/* ---------------------------------------------------------------- the demos ---------------------------------------------------------------- */
function initDots() {
  const cv = $('#cvA'), dd = Dots(cv, (w) => (w < 520 ? 250 : 330)), nw = $('#dNew'), name = () => L.name; dd.text(name(), true);
  const set = (m) => { $$('#wDots .seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m))); nw.hidden = m !== 'maze'; if (m === 'name') dd.text(name()); else if (m === 'maze') dd.maze(); else dd.well(); };
  $$('#wDots .seg button').forEach((b) => b.addEventListener('click', () => set(b.dataset.m))); nw.addEventListener('click', () => dd.maze());
}

function initPad() {
  const svg = $('#padSvg'), NS = 'http://www.w3.org/2000/svg', pw = 300, px = 150, py = 180; let bx = 340, spd = 0;
  const mk = (t, a) => { const e = D.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
  mk('rect', { x: px, y: py, width: pw, height: 10, rx: 5, fill: 'currentColor', opacity: .9 }); mk('line', { x1: 300, y1: 40, x2: 300, y2: 170, stroke: 'currentColor', 'stroke-dasharray': '3 6', opacity: .25 });
  const ray = mk('line', { style: 'stroke:var(--accl)', 'stroke-width': 3, 'stroke-linecap': 'round' }), tip = mk('circle', { r: 5, style: 'fill:var(--accl)' }), ball = mk('circle', { r: 8, fill: 'currentColor' });
  const tl = mk('text', { y: 205, 'text-anchor': 'middle' }), tr = mk('text', { y: 205, 'text-anchor': 'middle' }); tl.setAttribute('x', px); tr.setAttribute('x', px + pw); tl.textContent = '\u2066−58°\u2069'; tr.textContent = '\u2066+58°\u2069';
  const draw = () => { const off = Math.max(-1, Math.min(1, (bx - 300) / (pw / 2) + spd / 120)), a = (-90 + off * 58) * Math.PI / 180, len = 120, by = py - 10;
    ball.setAttribute('cx', bx); ball.setAttribute('cy', by); ray.setAttribute('x1', bx); ray.setAttribute('y1', by); ray.setAttribute('x2', bx + Math.cos(a) * len); ray.setAttribute('y2', by + Math.sin(a) * len);
    tip.setAttribute('cx', bx + Math.cos(a) * len); tip.setAttribute('cy', by + Math.sin(a) * len); $('#rdOff').textContent = off.toFixed(2); const deg = Math.round(off * 58); $('#rdAng').textContent = (deg > 0 ? '+' : '') + deg + '°'; };
  const at = (e) => { const r = svg.getBoundingClientRect(); bx = Math.max(px - 8, Math.min(px + pw + 8, (e.clientX - r.left) / r.width * 600)); draw(); };
  svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at); svg.style.color = 'var(--fg)'; draw();
  $$('#wPad .seg button').forEach((b) => b.addEventListener('click', () => { spd = +b.dataset.v; $$('#wPad .seg button').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); draw(); }));
}

function initMaze() {
  const blks = $$('#chs .blk'), bar = $('#fearBar'), chain = $$('#chain span'); let fear = 0, n = 0, t0 = 0, raf = 0;
  const paint = () => blks.forEach((b) => { const pale = fear > 0 && !b.classList.contains('gone'); b.classList.toggle('pale', pale); b.classList.toggle('bl', pale && fear < 2); });
  const tick = (t) => { fear = Math.max(0, 7 - (t - t0) / 1000); bar.style.width = (fear / 7 * 100) + '%'; paint(); if (fear > 0) raf = requestAnimationFrame(tick); else { n = 0; chain.forEach((c) => c.classList.remove('on')); } };
  $('#mEat').addEventListener('click', () => { t0 = performance.now(); n = 0; chain.forEach((c) => c.classList.remove('on')); blks.forEach((b) => b.classList.remove('gone')); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); });
  blks.forEach((b) => { b.style.cursor = 'pointer'; b.addEventListener('click', () => { if (fear <= 0 || b.classList.contains('gone')) return; b.classList.add('gone'); if (chain[n]) chain[n].classList.add('on'); n++; paint(); setTimeout(() => { b.classList.remove('gone'); paint(); }, 1600); }); });
}

function initStack() {
  $$('#pcs .pc').forEach((b) => b.addEventListener('click', () => { const r = (+b.dataset.r + 1) & 3; b.dataset.r = r; b.innerHTML = pieceSvg(+b.dataset.k, r); }));
}

function initRules() {
  const dd = Dots($('#cvB'), (w) => (w < 520 ? 250 : 300)), hearts = $('#hearts'), lvTxt = $('#lvTxt'), msg = $('#stMsg'), sp = $('#stP'), clr = $('#rClear'), lose = $('#rLose');
  let lives = 3, level = 1, busy = 0, timer = 0, ended = false;
  const paint = () => { hearts.innerHTML = [0, 1, 2].map((i) => heartSvg(i >= lives)).join(''); lvTxt.textContent = `${L.lv} ${level} ${L.of} 3`; };
  const home = (m) => { dd.text(L.name); sp.textContent = ''; sp.style.opacity = 0; msg.textContent = m; };
  const reset = () => { lives = 3; level = 1; ended = false; clr.textContent = L.rClear; lose.disabled = false; paint(); };
  const say = (k, n) => { msg.textContent = L.rM[k].replace('{n}', n); };
  const show = (n) => { const c = L.story[n - 1]; dd.text(c.h); sp.textContent = c.p; sp.style.opacity = 1; };
  say('start'); dd.text(L.name, true); sp.style.opacity = 0; paint();
  clr.addEventListener('click', () => { clearTimeout(timer); if (ended) { reset(); home(L.rM.start); return; }
    show(level); say('cleared', level);
    if (level < 3) { level++; paint(); timer = setTimeout(() => say('next', level), 2600); }
    else { ended = true; level = 3; paint(); clr.textContent = L.rAgain; lose.disabled = true; timer = setTimeout(() => { home(L.rM.done); }, 5200); } });
  lose.addEventListener('click', () => { clearTimeout(timer); if (lives <= 0) return; lives--; paint(); say('life');
    if (lives <= 0) { timer = setTimeout(() => { reset(); home(L.rM.out); }, 900); } });
}

/* ---------------------------------------------------------------- waking and putting away ---------------------------------------------------------------- */
function bind() {
  const go = (e) => { e.preventDefault(); try { sessionStorage.setItem('k-intro', '1'); sessionStorage.setItem('k-autoplay', '1'); } catch (er) {} location.href = new URL(AR ? 'ar/' : './', D.baseURI).href; };
  const cta = $('#ctaPlay'); if (cta) cta.addEventListener('click', go);
  const key = (e) => { if ((e.key === 'p' || e.key === 'P') && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|textarea|select/i.test((e.target.tagName || ''))) go(e); };
  addEventListener('keydown', key); offs.push(() => removeEventListener('keydown', key));
}
function destroy() { token++; live.splice(0).forEach((d) => d.dispose()); offs.splice(0).forEach((f) => f()); }
function init() {
  destroy(); const my = token;
  const ready = D.fonts && D.fonts.load ? Promise.all([D.fonts.load(`600 60px ${AR ? "'Readex Pro'" : 'Archivo'}`, AR ? 'أ' : 'E'), D.fonts.ready]).catch(() => 0) : Promise.resolve();
  ready.then(() => { if (my !== token || !$('#cvA')) return; initDots(); initPad(); initMaze(); initStack(); initRules(); });
  bind();
}
window.KPlay = { sections, init, destroy };
})();

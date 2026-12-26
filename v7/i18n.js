/* All interface text in English and Arabic. Organisation names and paper titles stay in their original language. */
const I18N = {
  en: {
    name: 'Eslam El-Shamy', heroLines: ['ESLAM EL-SHAMY'], heroLinesM: ['ESLAM', 'EL-SHAMY'],
    ldName: 'Eslam El-Shamy', ldTitle: 'Product Designer', ldMsgs: ['Plotting sheet', 'Setting type', 'Gathering points', 'Ready'],
    heroSeq: ["Hi, I'm Eslam", 'I design AI tools people can actually use', 'A product designer, trained as an architect'], quoteBy: '', heroRole: 'Product Designer at COMPREDICT · Master’s from Anhalt University', heroTag: 'Product design · AI and interaction', email: 'Email', nExplore: 'Explore', rec: 'Recruiter view', exH: 'Explore', exP: 'This site is also my sketchbook. Switch it to one of three universes, enter the point-cloud void, or open the basement.', exA: 'Architecture', exAd: 'Buildings, competitions and the thesis behind them', exD: 'Product design', exDd: 'Interfaces, identities and installations', exR: 'Research', exRd: 'Human-AI co-design, papers and talks', exVoid: 'Enter the void →', exPg: 'Open the basement →', exAll: 'All projects →', nLinkedIn: 'LinkedIn',
    journey: ['Bahrain · 2021 — Bachelor of Architecture, University of Bahrain', 'Egypt · 2022 — Architecture and interior design', 'Mexico · 2023 — Architecture design projects', 'Pakistan · 2023 — Design and sales consultant', 'Italy · 2024 — Zaha Hadid Architects', 'Germany · 2026 — Master of Integrated Design, Anhalt University', 'England · 2026 — Immersive media in Real Ideas Market Hall, Europe’s largest 360 dome of its kind'],
    kTimeL: 'My local time in Dessau, Germany:', kBaseS: 'A pocket room, a studio, toys and an arcade, one floor below.', kBaseL: 'Basement. A pocket room, a studio, toys and an arcade, one floor below.', pg: 'Basement', pgK: 'A hidden corner of the site. Nothing here is serious.', curPlay: 'Play', pgToys: ['Particle Writer', 'Moholy-Nagy’s Canvas', 'Form Memory', 'Rings Runner', 'The 3310'],
    
    pgPlay: 'Play', pgAgain: 'Play again', pgOver: 'Game over', pgRunTitle: 'Rings Runner', pgNoGL: '3D isn’t available on this device.', caseBack: '← Work', caseStudy: 'Case study', caseMore: 'More detail',
    pgHints: ['Type anything. The dots will spell it.', 'Click and drag to place a form. Drag further to make it bigger.', 'Watch the forms light up, then repeat the order. Keys 1–4 work too.', 'Dodge the shapes and collect the rings. ← → to move, ↑ or Space to jump. On a phone: swipe.', 'The brick phone. Press Play to zoom into the screen and the Navi key for the menu. Drag to turn it, take it apart, see its blueprint. Some numbers do more than dial.', 'Click to walk, click things to snoop. Arrow keys and E work too. There is coffee to brew and a PS5 in the living room.'],
    pk_play: 'Play', pk_orbit: 'Orbit', pk_apart: 'Apart', pk_xray: 'Blueprint', pk_zin: '+', pk_zout: '−', pk_full: '⛶', pk_back: '← Back', pkKeys: '↑↓←→ = 2 8 4 6  ·  Enter = Navi  ·  Backspace = C  ·  wheel or pinch to zoom  ·  drag to turn',
    pkSub: ['STACK THE FLOORS, PRESS A', 'DRAW WITH THE D-PAD'], pkGo: 'START', pkFloors: 'FLOORS', pkTop: 'TOPPED OUT', pkAgain: 'A AGAIN  ·  P PRINT', pkEtch: 'B CLEARS  ·  P PRINTS',
    pkSketch: 'YOUR DRAWING', pkTest: 'TEST PRINT', pkBy: 'DRAWN BY YOU', pkSave: 'CLICK THE SLIP TO KEEP IT',
    pgType: 'Type here', pgReset: 'New city', pgAdd: 'Add a form', pgEx: 'Exercise', pgDots: 'dots', pgForms: 'forms', pgV1: 'Bauhaus', pgV2: '3310', pgV3: 'My flat',
    pgK2: 'The brick phone: Snake II, Stack and a runner on an 84 × 48 screen.', pgK3: 'A tiny pixel flat about me. Walk around, snoop, meet Karen and Oreo.',
    pkL: { idle: 'Enter or the Navi key opens the menu  ·  drag the phone to turn it', menu: '↑ ↓ choose  ·  Enter open  ·  Backspace back',
      runner: '5, ↑ or Enter jumps  ·  Backspace back', snake: '← ↑ → ↓ steer  ·  Backspace back', stack: '5 or Enter drops  ·  Backspace back', impact: '↑ ↓ move  ·  5 fires  ·  Backspace back',
      msg: 'Type with the keyboard or the keypad (tap a key again for the next letter) · Enter = send · Backspace = delete', sent: 'Enter = cancel while sending, then go on', secret: 'Enter to play' }, pgShuffle: 'Shuffle', pgClear: 'Clear', pgSave: 'Save image', pgStart: 'Start', pgWatch: 'Watch', pgTurn: 'Your turn', pgWrong: 'Wrong one. Press Start to try again.', pgScore: 'Score', pgBest: 'Best',
    sIntro: 'Intro', seeMore: 'See more', seeMoreK: 'Archive', pTitle: 'Archive', pList: 'Projects', pAll: 'All', home: '← Home', pIndex: '(Index)',
    menu: 'Menu', close: 'Close', paper: 'Paper', blueprint: 'Blueprint', langBtn: 'ع',
    nWork: 'Work', nXp: 'Experience', nRes: 'Research', nAbout: 'About', nContact: 'Contact', linkedin: 'LinkedIn ↗', website: 'Website ↗',
    tagline: 'Architect, designer and researcher working where human-AI co-design, immersive media and digital fabrication meet.',
    nWriting: 'Blog', wShare: 'Share', wCopyLink: 'Copy link', wEmail: 'Email', wCopied: 'Link copied ✓', wK: '(Articles)', bsIntro: 'Notes on design, cities and machines.', bsRead: 'Read article', wIntro: 'Articles on design, cities and machines. Flip through the stack, open one to read.', wSortNew: 'Latest', wSortReads: 'Most read', wBy: 'Eslam El-Shamy Blog',
    wDraft: 'Draft', wLab: 'WRITING', wShelf: 'Writing, a shelf of posts. Arrow keys browse, Enter opens.', wOpenPost: 'Open the post', tipLang: 'Switch to Arabic', tipBlue: 'Switch to blueprint', tipPaper: 'Switch to paper', tipCV: 'Download CV', tipTop: 'Back to the top', tipProj: 'Double click: all work', keysOn: 'Keys 1–4: on', keysOff: 'Keys 1–4: off',
    verse: { all: 'Multiverse', architecture: 'Archi-verse', design: 'Design-verse', research: 'Research-verse' }, wMin: 'min read', wTldr: 'TL;DR', wToc: 'Table of contents', sBtn: 'Search', sPh: 'Search projects, articles, experience…', sNone: 'Nothing found', sP: 'Work', sA: 'Articles', sE: 'Experience', sS: 'Sections', sHint: '↑ ↓ to move · Enter to open · Esc to close', wRefs: 'References', wSign: 'Sincerely,', wSignName: 'Eslam', wAll: 'All articles',
    rolesW: { architecture: 'Architecture', design: 'Product design', research: 'Research' }, swTo: 'Switch to this universe', swBack: 'Back to all universes',
    whoK: 'Pick a universe', who: { all: 'All of them', architecture: 'Architecture', design: 'Product design', research: 'Research' }, uniIn: 'Entering %n · %w universe', fig: 'Fig.',uniAll: 'Back to all universes', viewAll: 'Archive',
    whoLine: { architecture: 'Let’s build something', design: 'Let’s design something', research: 'Let’s explore something' },
    based: 'Based in Germany', holdScan: 'Hold to enter the void', cv: 'CV', scroll: 'Scroll ↓', roles: 'Designed and built with <span class="hrt">🤍</span> in <a class="dessau" href="https://dessau.eslamshamy.com" target="_blank" rel="noopener">Dessau</a>',
    marquee: ['Product design', 'UX research', 'Design systems', 'Prototyping in code', 'Human-AI co-design'],
    workK: 'Featured', workH: '<em>Work</em>', workHint: 'Scroll, drag or use ← →',
    cFor: 'Context', cYear: 'Year', cSheet: 'Country', curOpen: 'Open', curCopy: 'Copy', curDrag: 'Drag',
    xpH: 'Experience', resH: 'Research <em>&amp;</em> talks', vK: '(Testimonials)', vH: 'Kind <em>words</em>', vMore: 'Click to see more', vWind: 'Let the wind bring the next voice', vHint: 'Pick a note up and move it around', nVoices: 'Kind words',
    /* from the recommendations on linkedin.com/in/eslamshamy: shortened, every word theirs. [quote, name, title] */
    voices: [
      ['He showed an outstanding eye for design right from the start… He always delivered on time.', 'Stefan Hassels', 'Chief Product Officer, Compredict GmbH', 'https://compredict.ai'],
      ['What impressed me the most is how fast he works without sacrificing design quality.', 'Ksenia Gecse', 'UI/UX Manager, Compredict GmbH', 'https://compredict.ai'],
    ],
    aboutH: 'About', abIndex: '(Profile)', abCV: 'CV', abMore: 'Experience, research and talks', tipAbout: 'Double click: the about page',
    story: ['I\u2019m an interdisciplinary designer and researcher.', 'I studied for my Master\u2019s at Anhalt University.', 'Over five years of design practice, including Zaha Hadid Architects and the Materiability Research Group.',
      'I blend computational tools, mixed media and participatory workflows.', 'Today I co-found LOCAI, the Lab for Creative/Critical AI, and connect design research with real-world application.'],
    philMore: 'How does it look in practice?', philStory: 'A story from practice:', philOpen: 'Open the case study', wsCta: 'Discuss a project', philSub: 'The principles I work by', philTab: 'Principle', philK: ['Collaboration', 'Research', 'Making', 'Tools', 'Clarity'], philH: 'My philosophy', philPrac: 'In practice', wsH: 'Stages of work', wsIntro: 'The work is split into stages, and each one is shared and agreed before the next. No chaos, no surprises.', wsHint: 'Hover a stage to read more',
    phil: [['Collaboration before ownership', 'The best projects are made with the people they are for. I use workshops and participatory methods, so ideas come from the community and not only from me.'],
      ['Research leads, form follows', 'I start from the site, the archive or the question, and let the form come out of what I find.'],
      ['Make it to understand it', 'Models, prototypes and installations show what drawings cannot. I build early and test with real people.'],
      ['Tools in service of people', 'Computational and AI tools are materials, not answers. I keep a person in the loop and say what the tool did.'],
      ['A clear process, no surprises', 'You always know what we are doing, which stage we are in and what comes next, because each stage is shared and agreed before the next begins.']],
    stages: [['1', 'Brief', 'A short written brief: what it is, who it is for and what a good result looks like.'], ['1', 'Conversation', 'A call to listen: context, constraints, timeline and budget.'],
      ['2', 'Proposal', 'A clear scope, timeline and agreement before any work starts.'], ['3', 'Research and concept', 'The site, references and people. It ends in a first concept and a rough prototype to react to.'],
      ['4', 'Design development', 'The concept becomes drawings, models and a complete design, reviewed at every step.'], ['5', 'Build and present', 'Making, building or producing the final work, and preparing how it is shown.'],
      ['6', 'After launch', 'Documentation, handover, and what we learned, shared back.']],
    phH: 'Outside the studio', phCam: 'Shot on my phone', tkH: '/* My toolkit */',
    svH: 'Services',
    services: [['Creative direction', 'One clear idea carried through every part of a project, from the first pitch to the last detail.'], ['Brand design', 'Identity, language and visual systems for studios, exhibitions and cultural projects.'],
      ['Art direction', 'The look of a project: image, space, material and tone, kept consistent from poster to pavilion.'], ['Interaction design', 'How a thing feels in the hand and on the screen: flows, motion and small details that make it clear.'],
      ['Pitches', 'Fast, sharp concept work for competitions, biennales and clients who need to see it first.'], ['Game design', 'Playful systems and small worlds, like the pixel flat in my basement, where people explore by playing.'],
      ['Interactive storytelling', 'Archives, interviews and data turned into stories people can explore, as in New Lands.'], ['Web design', 'Fast, considered websites and web apps, designed and built end to end.'],
      ['Immersive experiences', 'Dome, VR and projection projects where a place or a memory can be walked through.'], ['Motion design', 'Movement and generative visuals for installations, screens and the web.']],
    prH: 'My process', prHint: 'Scroll, or move over the drawing to turn it', prOf: 'of',
    process: [['01', 'Sketch', 'Every project starts on paper: the site, the idea, a first loose drawing. Fast, wrong on purpose, easy to throw away.', 'Concept · Site reading · Hand drawing'],
      ['02', 'Model', 'The drawing is measured and built as a clean model: proportions, structure, plans and sections.', 'Plans · Sections · Digital model · Parametric'],
      ['03', 'Build', 'Then it gets its material, light and detail, and is made ready to be built or presented.', 'Materials · Light · Detailing · Drawings']], open: 'Open ↗',
    kinds: { Thesis: 'Thesis', Submitted: 'Submitted', Preprint: 'Preprint', Talk: 'Talk', Award: 'Award' },
    about: "I'm a product designer at COMPREDICT. I design B2B SaaS tools such as DataPilot from the first problem statement to the hand-off: flows, high-fidelity UI, prototypes, and testing with the people who use them. I came to product design from architecture. I studied it at the University of Bahrain, trained with Zaha Hadid Architects in Venice, then finished a Master's in Integrated Design at Anhalt University with a 1.4. My thesis asked how people with no design training can rebuild a lost city together with AI. That question is still behind most of what I make. I prototype in code, and I co-founded LOCAI, the Lab of Creative/Critical AI.",
    s1: 'Years of design experience', s2: 'Awards & grants', s3: 'Papers submitted', s4: 'Languages: AR · EN · DE',
    contactK: 'Contact', hello: 'Say hello', fName: 'Name', fEmail: 'Email', fSubject: 'Subject', fMessage: 'Message', send: 'Send message', sending: 'Opening mail…', sendingNow: 'Sending…', sent: 'Thank you. Your message is on its way.', sendFail: 'Couldn’t send from here. Opening your mail app instead…', invalid: 'Please check the email address.', wait: 'One moment, then try again.',
    direct: 'Or write directly', germany: 'Germany', thesis: 'Thesis ↗', copyright: '© Eslam El-Shamy 2026', top: 'Back to top ↑', copied: 'Email copied to clipboard',
    projects: null, // English project text lives in scenes.js
    xp: [
      ['Dec 2024 — Mar 2025', 'Assistant', 'Materiability Research Group', 'Germany'],
      ['Jun — Jul 2024', 'Trainee Architect', 'Zaha Hadid Architects, Italy', 'Italy'],
      ['Aug 2023 — May 2024', 'Art Director', 'Space Studio', 'Bahrain'],
      ['Feb — Jul 2023', 'Design & Sales Consultant', 'Chughtaiz Entreprise', 'Pakistan'],
      ['Dec 2021 — Dec 2022', 'Architect & Interior Designer', 'Wayout Interiors', 'Egypt'],
    ],
  },
  ar: {
    name: 'إسلام الشامي', heroLines: ['إسلام الشامي'], heroLinesM: ['إسلام', 'الشامي'],
    ldName: 'إسلام الشامي', ldTitle: 'مصمم منتجات', ldMsgs: ['رسم اللوحة', 'ضبط الحروف', 'تجميع النقاط', 'جاهز'],
    heroSeq: ['مرحباً، أنا إسلام', 'أصمم أدوات ذكاء اصطناعي يسهل استخدامها', 'مصمم منتجات بخلفية معمارية'], quoteBy: '', heroRole: 'مصمم منتجات في COMPREDICT · ماجستير من جامعة أنهالت', heroTag: 'تصميم المنتجات · الذكاء الاصطناعي والتفاعل', email: 'البريد', nExplore: 'استكشف', rec: 'عرض سريع', exH: 'استكشف', exP: 'هذا الموقع أيضاً دفتر رسوماتي. حوّله إلى أحد عوالمه الثلاثة، أو ادخل الفراغ المصنوع من النقاط، أو افتح القبو.', exA: 'العمارة', exAd: 'مبانٍ ومسابقات والرسالة التي وراءها', exD: 'تصميم المنتجات', exDd: 'واجهات وهويات وأعمال تركيبية', exR: 'البحث', exRd: 'التصميم التشاركي مع الذكاء الاصطناعي، أوراق ومحاضرات', exVoid: 'ادخل الفراغ ←', exPg: 'افتح القبو ←', exAll: 'كل المشاريع ←', nLinkedIn: 'لينكدإن',
    journey: ['البحرين · 2021 — بكالوريوس العمارة، جامعة البحرين', 'مصر · 2022 — عمارة وتصميم داخلي', 'المكسيك · 2023 — مشاريع تصميم معماري', 'باكستان · 2023 — مستشار تصميم ومبيعات', 'إيطاليا · 2024 — زها حديد للعمارة، استوديو البندقية', 'ألمانيا · 2026 — ماجستير التصميم المتكامل، جامعة أنهالت', 'إنجلترا · 2026 — وسائط غامرة في قاعة سوق ريل آيدياز، أكبر قبة 360 من نوعها في أوروبا'],
    kTimeL: 'التوقيت المحلي في ديساو، ألمانيا:', kBaseS: 'غرفة صغيرة واستوديو وألعاب وصالة أركيد، على بُعد طابق واحد.', kBaseL: 'القبو. غرفة صغيرة واستوديو وألعاب وصالة أركيد، على بُعد طابق واحد.', pg: 'القبو', pgK: 'ركن مخفي في الموقع. لا شيء هنا جدّي.', curPlay: 'العب', pgToys: ['الكاتب الآلي', 'لوحة موهولي ناجي', 'ذاكرة الأشكال', 'عدّاء الحلقات', 'هاتف 3310'],
    
    pgPlay: 'العب', pgAgain: 'العب مجدداً', pgOver: 'انتهت اللعبة', pgRunTitle: 'عدّاء الحلقات', pgNoGL: 'العرض ثلاثي الأبعاد غير متاح على هذا الجهاز.', caseBack: 'الأعمال →', caseStudy: 'دراسة حالة', caseMore: 'تفاصيل أكثر',
    pgHints: ['اكتب أي شيء، وستشكّله النقاط.', 'انقر واسحب لتضع شكلاً. اسحب أبعد ليكبر.', 'راقب الأشكال وهي تضيء، ثم كرّر الترتيب. تعمل المفاتيح 1–4 أيضاً.', 'تفادَ الأشكال واجمع الحلقات. ← → للتحرك، ↑ أو المسافة للقفز. على الهاتف: اسحب.', 'الهاتف الطوبة. اضغط «العب» للتكبير على الشاشة والزر الأوسط لفتح القائمة. اسحبه لتديره، فكّكه، وانظر مخططه. بعض الأرقام تفعل أكثر من الاتصال.', 'انقر لتمشي، وانقر على الأشياء لتتفحّصها. تعمل الأسهم ومفتاح E أيضاً. وهناك قهوة لتحضيرها.'],
    pk_play: 'العب', pk_orbit: 'دوران', pk_apart: 'تفكيك', pk_xray: 'المخطط', pk_zin: '+', pk_zout: '−', pk_full: '⛶', pk_back: 'رجوع →', pkKeys: '↑↓←→ = 2 8 4 6  ·  Enter = الزر الأوسط  ·  Backspace = C  ·  العجلة أو القرص للتكبير  ·  اسحب للتدوير',
    pgType: 'اكتب هنا', pgReset: 'مدينة جديدة', pgAdd: 'أضف شكلاً', pgEx: 'تمرين', pgDots: 'نقطة', pgForms: 'أشكال', pgV1: 'باوهاوس', pgV2: '3310', pgV3: 'شقتي',
    pgK2: 'الهاتف الطوبة: الثعبان والبرج وعدّاء صغير على شاشة 84 × 48.', pgK3: 'شقة بكسلات صغيرة عني. تجوّل فيها وتفحّص ما فيها وقابل كارين وأوريو.',
    pkL: { idle: 'Enter أو الزر الأوسط يفتح القائمة  ·  اسحب الهاتف لتديره', menu: '↑ ↓ للاختيار  ·  Enter للفتح  ·  Backspace للرجوع',
      runner: '5 أو ↑ أو Enter للقفز  ·  Backspace للرجوع', snake: '← ↑ → ↓ للتوجيه  ·  Backspace للرجوع', stack: '5 أو Enter للإسقاط  ·  Backspace للرجوع', impact: '↑ ↓ للتحريك  ·  5 للإطلاق  ·  Backspace للرجوع',
      msg: 'اكتب بلوحة المفاتيح أو بأزرار الهاتف · Enter للإرسال · Backspace للحذف', sent: 'Enter للإلغاء أثناء الإرسال ثم للمتابعة', secret: 'Enter للعب' }, pgShuffle: 'عشوائي', pgClear: 'مسح', pgSave: 'حفظ الصورة', pgStart: 'ابدأ', pgWatch: 'راقب', pgTurn: 'دورك', pgWrong: 'خطأ. اضغط ابدأ للمحاولة مجدداً.', pgScore: 'النتيجة', pgBest: 'الأفضل',
    sIntro: 'المقدمة', seeMore: 'شاهد المزيد', seeMoreK: 'الأرشيف', pTitle: 'الأرشيف', pList: 'المشاريع', pAll: 'الكل', home: 'الرئيسية →', pIndex: '(الفهرس)',
    menu: 'القائمة', close: 'إغلاق', paper: 'ورق', blueprint: 'مخطط أزرق', langBtn: 'EN',
    nWork: 'الأعمال', nXp: 'الخبرة', nRes: 'الأبحاث', nAbout: 'نبذة', nContact: 'تواصل', linkedin: 'لينكدإن ↖', website: 'الموقع ↖',
    tagline: 'معماري ومصمم وباحث، أعمل عند التقاء التصميم التشاركي بين الإنسان والذكاء الاصطناعي، والوسائط الغامرة، والتصنيع الرقمي.',
    nWriting: 'المدونة', wShare: 'مشاركة', wCopyLink: 'انسخ الرابط', wEmail: 'البريد', wCopied: 'تم نسخ الرابط ✓', wK: '(مقالات)', bsIntro: 'ملاحظات عن التصميم والمدن والآلات.', bsRead: 'اقرأ المقال', wSortNew: 'الأحدث', wSortReads: 'الأكثر قراءة', wIntro: 'مقالات عن التصميم والمدن والآلات. قلّب الكومة، وافتح واحدة لتقرأها.', wBy: 'مدونة إسلام الشامي',
    wDraft: 'مسودة', wLab: 'المدونة', wShelf: 'المدونة، رف من المقالات. استخدم الأسهم للتصفح وإدخال للفتح.', wOpenPost: 'افتح المقال', tipLang: 'التبديل إلى الإنجليزية', tipBlue: 'التبديل إلى المخطط الأزرق', tipPaper: 'التبديل إلى الورق', tipCV: 'تحميل السيرة الذاتية', tipTop: 'العودة إلى الأعلى', tipProj: 'نقرتان: كل الأعمال', keysOn: 'مفاتيح 1–4: تعمل', keysOff: 'مفاتيح 1–4: متوقفة',
    verse: { all: 'كل العوالم', architecture: 'عالم العمارة', design: 'عالم التصميم', research: 'عالم البحث' }, wMin: 'دقيقة قراءة', wTldr: 'باختصار', wToc: 'المحتويات', sBtn: 'بحث', sPh: 'ابحث في المشاريع والمقالات والخبرة…', sNone: 'لا توجد نتائج', sP: 'الأعمال', sA: 'المقالات', sE: 'الخبرة', sS: 'الأقسام', sHint: '↑ ↓ للتنقل · Enter للفتح · Esc للإغلاق', wRefs: 'المراجع', wSign: 'مع خالص التقدير،', wSignName: 'إسلام', wAll: 'كل المقالات',
    rolesW: { architecture: 'العمارة', design: 'تصميم المنتجات', research: 'البحث' }, swTo: 'انتقل إلى هذا العالم', swBack: 'عودة إلى كل العوالم',
    whoK: 'اختر عالماً', who: { all: 'كل العوالم', architecture: 'العمارة', design: 'تصميم المنتجات', research: 'البحث' }, uniIn: 'تدخل %n · عالم %w', fig: 'شكل',uniAll: 'عودة إلى كل العوالم', viewAll: 'كل الأعمال',
    whoLine: { architecture: 'لنبنِ شيئاً', design: 'لنصمم شيئاً', research: 'لنستكشف شيئاً' },
    based: 'مقيم في ألمانيا', holdScan: 'اضغط مطولًا لدخول الفراغ', cv: 'CV', scroll: 'مرّر ↓', roles: 'صُمّم وبُني بـ <span class="hrt">🤍</span> في <a class="dessau" href="https://dessau.eslamshamy.com" target="_blank" rel="noopener">دساو</a>',
    marquee: ['تصميم المنتجات', 'أبحاث تجربة المستخدم', 'أنظمة التصميم', 'النماذج الأولية بالكود', 'التصميم التشاركي مع الذكاء الاصطناعي'],
    workK: 'مميّز', workH: '<em>أعمال</em>', workHint: 'مرّر أو اسحب أو استخدم ← →',
    cFor: 'السياق', cYear: 'السنة', cSheet: 'البلد', curOpen: 'افتح', curCopy: 'انسخ', curDrag: 'اسحب',
    xpH: 'الخبرة', resH: 'الأبحاث <em>و</em>المحاضرات', vK: '(شهادات)', vH: 'كلمات <em>طيبة</em>', vMore: 'انقر لرؤية المزيد', vWind: 'دع الريح تأتي بالصوت التالي', vHint: 'التقط ورقة وحرّكها', nVoices: 'كلمات طيبة',
    voices: [
      ['أظهر منذ البداية حسًا تصميميًا استثنائيًا… وكان يسلّم دائمًا في الموعد.', 'Stefan Hassels', 'Chief Product Officer, Compredict GmbH', 'https://compredict.ai'],
      ['أكثر ما أثار إعجابي هو سرعته في العمل من دون التضحية بجودة التصميم.', 'Ksenia Gecse', 'UI/UX Manager, Compredict GmbH', 'https://compredict.ai'],
    ],
    aboutH: 'نبذة', abIndex: '(الملف الشخصي)', abCV: 'حمّل السيرة الذاتية', abMore: 'الخبرة والأبحاث والمحاضرات', tipAbout: 'نقرتان: صفحة النبذة',
    story: ['أنا مصمم وباحث متعدد التخصصات.', 'درست الماجستير في جامعة أنهالت.', 'أكثر من خمس سنوات من الممارسة التصميمية، منها العمل في زها حديد للعمارة ومجموعة Materiability البحثية.',
      'أمزج الأدوات الحاسوبية والوسائط المختلطة وأساليب العمل التشاركية.', 'واليوم أشارك في تأسيس LOCAI، مختبر الذكاء الاصطناعي الإبداعي/النقدي، وأربط البحث التصميمي بالتطبيق في الواقع.'],
    philMore: 'كيف يبدو ذلك عمليًا؟', philStory: 'قصة من الممارسة:', philOpen: 'افتح دراسة الحالة', wsCta: 'ناقش مشروعًا', philSub: 'المبادئ التي أعمل بها', philTab: 'مبدأ', philK: ['التعاون', 'البحث', 'الصنع', 'الأدوات', 'الوضوح'], philH: 'فلسفتي', philPrac: 'عمليًا', wsH: 'مراحل العمل', wsIntro: 'ينقسم العمل إلى مراحل، وتُعرض كل مرحلة وتُعتمد قبل التي تليها. لا فوضى ولا مفاجآت.', wsHint: 'مرّر على مرحلة لتقرأ أكثر',
    phil: [['التعاون قبل التملّك', 'أفضل المشاريع تُصنع مع من أُنجزت لأجلهم. أستخدم ورش العمل والأساليب التشاركية لتأتي الأفكار من المجتمع وليس مني وحدي.'],
      ['البحث يقود والشكل يتبع', 'أبدأ من الموقع أو الأرشيف أو السؤال، وأترك الشكل يخرج مما أجده.'],
      ['أصنعه لأفهمه', 'النماذج الأولية والتركيبات تُظهر ما لا تُظهره الرسومات. أبني مبكرًا وأختبر مع أشخاص حقيقيين.'],
      ['الأدوات في خدمة الناس', 'الأدوات الحاسوبية وأدوات الذكاء الاصطناعي مواد وليست إجابات. أُبقي الإنسان في الحلقة وأذكر ما فعلته الأداة.'],
      ['عملية واضحة بلا مفاجآت', 'تعرف دائمًا ما نفعله وفي أي مرحلة نحن وما التالي، لأن كل مرحلة تُعرض وتُعتمد قبل بدء التي بعدها.']],
    stages: [['1', 'الموجز', 'موجز مكتوب قصير: ما هو المشروع ولمن ومعنى النتيجة الجيدة.'], ['1', 'محادثة', 'مكالمة للاستماع: السياق والقيود والجدول الزمني والميزانية.'],
      ['2', 'العرض', 'نطاق واضح وجدول زمني واتفاق قبل بدء أي عمل.'], ['3', 'البحث والمفهوم', 'الموقع والمراجع والناس. وتنتهي بمفهوم أولي ونموذج تقريبي لتتفاعل معه.'],
      ['4', 'تطوير التصميم', 'يتحول المفهوم إلى رسومات ونماذج وتصميم كامل، يُراجع في كل خطوة.'], ['5', 'التنفيذ والعرض', 'صنع العمل النهائي أو بناؤه أو إنتاجه، والتحضير لكيفية عرضه.'],
      ['6', 'ما بعد الإطلاق', 'التوثيق والتسليم وما تعلمناه، يُشارك مجددًا.']],
    phH: 'خارج الاستوديو', phCam: 'بعدسة هاتفي', tkH: '/* أدواتي */',
    svH: 'الخدمات',
    services: [['الإدارة الإبداعية', 'فكرة واحدة واضحة تمتد عبر كل أجزاء المشروع، من العرض الأول إلى آخر تفصيلة.'], ['تصميم الهوية', 'هوية ولغة وأنظمة بصرية للاستوديوهات والمعارض والمشاريع الثقافية.'],
      ['التوجيه الفني', 'مظهر المشروع: الصورة والمكان والمادة والنبرة، متسقة من الملصق إلى الجناح.'], ['تصميم التفاعل', 'كيف يبدو الشيء بين اليدين وعلى الشاشة: المسارات والحركة وتفاصيل صغيرة تجعله واضحًا.'],
      ['العروض التقديمية للمشاريع', 'أعمال مفاهيمية سريعة ودقيقة للمسابقات والبيناليات والعملاء الذين يريدون رؤيتها أولًا.'], ['تصميم الألعاب', 'أنظمة ممتعة وعوالم صغيرة، مثل الشقة بالبكسل في ركن اللعب، حيث يستكشف الناس باللعب.'],
      ['السرد التفاعلي', 'أرشيفات ومقابلات وبيانات تتحول إلى حكايات يمكن استكشافها، كما في NEW LANDS.'], ['تصميم المواقع', 'مواقع وتطبيقات ويب سريعة ومدروسة، تُصمَّم وتُبنى من البداية إلى النهاية.'],
      ['التجارب الغامرة', 'مشاريع القباب والواقع الافتراضي والعرض الضوئي، حيث يمكنك السير داخل مكان أو ذكرى.'], ['تصميم الحركة', 'حركة ومرئيات توليدية للتركيبات والشاشات والويب.']],
    prH: 'طريقة عملي', prHint: 'مرّر للأسفل، أو حرّك المؤشر فوق الرسم لتديره', prOf: 'من',
    process: [['01', 'رسم أولي', 'يبدأ كل مشروع على الورق: الموقع والفكرة وأول رسم حرّ. سريع، يخطئ عمدًا، وسهل التخلّي عنه.', 'الفكرة · قراءة الموقع · الرسم اليدوي'],
      ['02', 'نموذج', 'يُقاس الرسم ويُبنى نموذجًا نظيفًا: النسب والبنية والمساقط والمقاطع.', 'مساقط · مقاطع · نموذج رقمي · بارامتري'],
      ['03', 'تنفيذ', 'ثم يأخذ مادته وضوءه وتفاصيله، ويصير جاهزًا للبناء أو للعرض.', 'خامات · إضاءة · تفاصيل · رسومات تنفيذية']], open: 'افتح ↖',
    kinds: { Thesis: 'رسالة', Submitted: 'قيد التحكيم', Preprint: 'نسخة أولية', Talk: 'محاضرة', Award: 'جائزة' },
    about: 'أنا مصمم منتجات في COMPREDICT. أصمم أدوات B2B SaaS مثل DataPilot من تعريف المشكلة حتى تسليمها للمطورين: مسارات الاستخدام، والواجهات عالية الدقة، والنماذج الأولية، واختبارها مع من يستخدمونها. جئت إلى تصميم المنتجات من العمارة؛ درستها في جامعة البحرين، وتدرّبت مع زها حديد للعمارة في البندقية، ثم أنهيت ماجستير التصميم المتكامل في جامعة أنهالت بتقدير 1.4. سألت في رسالتي كيف يمكن لأشخاص بلا تدريب في التصميم أن يعيدوا بناء مدينة مفقودة بالتعاون مع الذكاء الاصطناعي، وما زال هذا السؤال وراء معظم ما أصنعه. أبني نماذجي الأولية بالكود، وشاركت في تأسيس LOCAI، مختبر الذكاء الاصطناعي الإبداعي/النقدي.',
    s1: 'سنوات خبرة في التصميم', s2: 'جوائز ومنح', s3: 'أوراق بحثية قيد التحكيم', s4: 'لغات: العربية · الإنجليزية · الألمانية',
    contactK: 'تواصل', hello: 'قل مرحباً', fName: 'الاسم', fEmail: 'البريد الإلكتروني', fSubject: 'الموضوع', fMessage: 'الرسالة', send: 'أرسل الرسالة', sending: 'جارٍ فتح البريد…', sendingNow: 'جارٍ الإرسال…', sent: 'شكراً لك، وصلت رسالتك.', sendFail: 'تعذّر الإرسال من هنا. سأفتح تطبيق البريد بدلاً من ذلك…', invalid: 'يرجى التحقق من عنوان البريد الإلكتروني.', wait: 'لحظة، ثم حاول مرة أخرى.',
    direct: 'أو راسلني مباشرة', germany: 'ألمانيا', thesis: 'الرسالة ↖', copyright: '© إسلام الشامي 2026', top: 'العودة للأعلى ↑', copied: 'تم نسخ البريد الإلكتروني',
    projects: [
      { title: ['استكشف', 'إيمت'], cta: 'اقرأ القصة', desc: 'رحلة بصرية في مدينة مفقودة من دلتا مصر، صُمّمت بالتشارك بين الإنسان والذكاء الاصطناعي، وعُرضت كعرض تفاعلي في أكبر قبة غامرة 360 درجة من نوعها في أوروبا.' },
      { title: ['The', 'Bauhausifier'], cta: 'عرض المشروع', desc: 'عمل تركيبي تفاعلي يولّد في الزمن الحقيقي أشكالاً معمارية مستوحاة من الباوهاوس، عُرض ضمن Performative Machines في مئوية الباوهاوس.' },
      { title: ['AI Memory', 'Box'], cta: 'عرض المشروع', desc: 'عمل تركيبي ومحاضرة عن حفظ المشاعر الإنسانية في عصر الذكاء الاصطناعي، قُدّما في مؤتمر Irrationality and the Age of AI.' },
      { title: ['نظام هوية', 'Compredict'], cta: 'عرض المشروع', desc: 'إعادة بناء نظام الهوية البصرية الكامل للشركة من الأساس: لغة تصميم واحدة للمطبوعات والوسائط الرقمية والتفاعلية.' },
      { title: ['Tectonic', 'Chair'], cta: 'عرض المشروع', desc: 'أثاث كبير الحجم مطبوع بتقنية التصنيع الحبيبي المنصهر (FGF) من مواد مركّبة حيوية ومعاد تدويرها، مع نمذجة خوارزمية لتقليل استهلاك المادة.' },
      { title: ['بودكاست', 'مساحة'], cta: 'عرض المشروع', desc: 'هوية بصرية واستراتيجية محتوى مرئي لقناة بودكاست وصلت إلى أكثر من 30 ألف مشترك ومليوني مشاهدة في عامها الأول.' },
    ],
    xp: [
      ['ديسمبر 2024 — مارس 2025', 'مساعد', 'Materiability Research Group', 'ألمانيا'],
      ['يونيو — يوليو 2024', 'معماري متدرب', 'Zaha Hadid Architects, Italy', 'إيطاليا'],
      ['أغسطس 2023 — مايو 2024', 'مدير فني', 'Space Studio', 'البحرين'],
      ['فبراير — يوليو 2023', 'مستشار تصميم ومبيعات', 'Chughtaiz Entreprise', 'باكستان'],
      ['ديسمبر 2021 — ديسمبر 2022', 'معماري ومصمم داخلي', 'Wayout Interiors', 'مصر'],
    ],
  },
};

/* v4: the creative home (dark hero, clocks, latest-work card, sticker footer) */
Object.assign(I18N.en, {
  heroBig: 'Eslam', htagL: 'Product designer', htagR: 'Dessau, Germany', home: 'Home',
  latest: 'Latest work', tzYou: 'Your local time', tzMe: 'Eslam’s time in Dessau',
  doH: 'What I do', doSub: 'I design B2B SaaS and AI tools at COMPREDICT, from the first problem statement to the hand-off. I came to product design from architecture, and I prototype in code.',
  doItems: [
    ['Product design', 'Tools such as DataPilot, end to end: problem framing, flows, high-fidelity UI, prototypes and hand-off.', 'compredict-sensors', 'See COMPREDICT virtual sensors'],
    ['UX research', 'Interviews, participatory workshops and testing with the people who use the work. My thesis rebuilt a lost city with its community and AI.', 'imet', 'See Explore Imet'],
    ['Design systems & code', 'Brand and component systems, and prototypes built in HTML, CSS, JavaScript and React.', 'digital-dessau', 'See Digital Dessau'],
    ['Space & immersive media', 'Trained as an architect: installations, VR, 360° domes and 3D for the browser.', 'bauhausifier', 'See the Bauhausifier'],
  ],
  selH: 'Selected work', followH: 'Follow the work',
  fLine1: 'New work and experiments go up on LinkedIn first.', fLine2: 'Drag the stickers around. Tap one to open it.',
  stHello: 'Hallo', stVoid: 'The void', dragMe: 'Drag me ✦ Drag me ✦ Drag me ✦ ',
});
Object.assign(I18N.ar, {
  heroBig: 'إسلام', htagL: 'مصمم منتجات', htagR: 'ديساو، ألمانيا', home: 'الرئيسية',
  latest: 'أحدث الأعمال', tzYou: 'توقيتك المحلي', tzMe: 'توقيت إسلام في ديساو',
  doH: 'ماذا أفعل', doSub: 'أصمم أدوات B2B SaaS وأدوات الذكاء الاصطناعي في COMPREDICT، من تعريف المشكلة حتى تسليمها للمطورين. جئت إلى تصميم المنتجات من العمارة، وأبني نماذجي الأولية بالكود.',
  doItems: [
    ['تصميم المنتجات', 'أدوات مثل DataPilot من البداية إلى النهاية: صياغة المشكلة، ومسارات الاستخدام، والواجهات عالية الدقة، والنماذج الأولية، والتسليم.', 'compredict-sensors', 'شاهد حساسات COMPREDICT الافتراضية'],
    ['أبحاث تجربة المستخدم', 'مقابلات وورش عمل تشاركية واختبار مع من يستخدمون العمل. أعادت رسالتي بناء مدينة مفقودة مع مجتمعها والذكاء الاصطناعي.', 'imet', 'شاهد استكشف إيمت'],
    ['أنظمة التصميم والكود', 'أنظمة الهوية والمكوّنات، ونماذج أولية مبنية بـ HTML وCSS وJavaScript وReact.', 'digital-dessau', 'شاهد ديساو الرقمية'],
    ['الفراغ والوسائط الغامرة', 'خلفيتي معمارية: أعمال تركيبية، وواقع افتراضي، وقباب 360°، وتجارب ثلاثية الأبعاد في المتصفح.', 'bauhausifier', 'شاهد الباوهاوسيفاير'],
  ],
  selH: 'أعمال مختارة', followH: 'تابع الأعمال',
  fLine1: 'تُنشر الأعمال والتجارب الجديدة على LinkedIn أولاً.', fLine2: 'اسحب الملصقات، وانقر على أحدها لفتحه.',
  stHello: 'أهلاً', stVoid: 'الفراغ', dragMe: 'اسحبني ✦ اسحبني ✦ اسحبني ✦ ',
});

/* v4 card layout (eslamtst.carrd.co): the bar and the Work filter */
Object.assign(I18N.en, { crRole: 'Product designer at COMPREDICT | Architect', crAll: 'All', crDesign: 'Design', crPick: 'Pick a project' });
Object.assign(I18N.ar, { crRole: 'مصمم منتجات في COMPREDICT | معماري', crAll: 'الكل', crDesign: 'التصميم', crPick: 'اختر مشروعاً' });

/* ---------- v5 "Constellation": the redesign's own words ---------- */
Object.assign(I18N.en, {
  v5Work: 'Work', v5About: 'About', v5Contact: 'Contact', v5Quick: 'Quick read', v5CV: 'CV', v5Menu: 'Menu', v5Close: 'Close',
  v5Kick: 'Product designer · Architect',
  v5LineA: 'I design AI tools people can actually use,', v5LineB: 'trained as an architect.',
  v5NowK: 'Now', v5NowV: 'Product designer at COMPREDICT',
  v5EduK: 'Studied', v5EduV: 'Master’s in Integrated Design, Anhalt University',
  v5BaseK: 'Based', v5BaseV: 'Dessau, Germany',
  v5ReachK: 'Reach', v5ReachV: 'Say hello',
  v5Scroll: 'Scroll',
  v5WorkH: 'Selected work', v5WorkSub: 'Six projects from thirty, across product, research and architecture.', v5AllWork: 'Archive', v5Open: 'Open',
  v5ProfH: 'Profile', v5Full: 'Full profile', v5DlCV: 'Download CV',
  v5Spec: [['Role', 'Product designer at COMPREDICT'], ['Focus', 'B2B SaaS, AI tools, design systems, prototyping in code'], ['Education', 'Master of Integrated Design, Anhalt University (1.4) · Bachelor of Architecture, University of Bahrain'], ['Previously', 'Zaha Hadid Architects, Venice · Space Studio, Manama · Wayout Interiors, Cairo'], ['Based', 'Dessau, Germany']],
  v5PathH: 'Path', v5PathSub: 'Seven places, one line. The stars draw each one.',
  v5OffH: 'Off the clock',
  v5Off: [['Basement', 'Small games and toys, hidden under the site.', 'Go down'], ['The void', 'My story as a walk through a field of dots. Or press and hold the stars anywhere.', 'Step in'], ['Thesis', 'Designing with uncertainty: rebuilding a lost city with its community and AI.', 'Read it']],
  v5ContactH: 'Contact', v5Talk: 'Let’s talk.', v5TalkSub: 'A role, a project or a question: write to me.', v5Copy: 'Copy email', v5Copied: 'Email copied', v5Local: 'Local time',
  v5Hold: 'Hold to enter the void',
  v5QHead: 'The quick read', v5QSub: 'Everything a recruiter needs, in one screen.', v5QTop: 'Start with these',
  v5Rights: 'All rights reserved',
});
Object.assign(I18N.ar, {
  v5Work: 'الأعمال', v5About: 'نبذة', v5Contact: 'تواصل', v5Quick: 'قراءة سريعة', v5CV: 'السيرة', v5Menu: 'القائمة', v5Close: 'إغلاق',
  v5Kick: 'مصمم منتجات · معماري',
  v5LineA: 'أصمم أدوات ذكاء اصطناعي يسهل استخدامها،', v5LineB: 'بخلفية معمارية.',
  v5NowK: 'الآن', v5NowV: 'مصمم منتجات في COMPREDICT',
  v5EduK: 'الدراسة', v5EduV: 'ماجستير التصميم المتكامل، جامعة أنهالت',
  v5BaseK: 'المقر', v5BaseV: 'ديساو، ألمانيا',
  v5ReachK: 'تواصل', v5ReachV: 'قل مرحباً',
  v5Scroll: 'مرّر',
  v5WorkH: 'أعمال مختارة', v5WorkSub: 'ستة مشاريع من ثلاثين، بين المنتجات والبحث والعمارة.', v5AllWork: 'الأرشيف', v5Open: 'افتح',
  v5ProfH: 'الملف', v5Full: 'الملف الكامل', v5DlCV: 'حمّل السيرة',
  v5Spec: [['الدور', 'مصمم منتجات في COMPREDICT'], ['التركيز', 'أدوات B2B SaaS، أدوات الذكاء الاصطناعي، أنظمة التصميم، النماذج الأولية بالكود'], ['التعليم', 'ماجستير التصميم المتكامل، جامعة أنهالت (1.4) · بكالوريوس العمارة، جامعة البحرين'], ['سابقاً', 'زها حديد للعمارة، البندقية · سبيس ستوديو، المنامة · وايآوت إنتيريرز، القاهرة'], ['المقر', 'ديساو، ألمانيا']],
  v5PathH: 'المسار', v5PathSub: 'سبعة أماكن، خط واحد. والنجوم ترسم كل واحد منها.',
  v5OffH: 'خارج الدوام',
  v5Off: [['القبو', 'ألعاب صغيرة مخبأة تحت الموقع.', 'انزل'], ['الفراغ', 'قصتي كنزهة في حقل من النقاط. أو اضغط مطولاً على النجوم في أي مكان.', 'ادخل'], ['الرسالة', 'التصميم مع عدم اليقين: إعادة بناء مدينة مفقودة مع مجتمعها والذكاء الاصطناعي.', 'اقرأها']],
  v5ContactH: 'تواصل', v5Talk: 'لنتحدث.', v5TalkSub: 'وظيفة أو مشروع أو سؤال: اكتب لي.', v5Copy: 'انسخ البريد', v5Copied: 'نُسخ البريد', v5Local: 'التوقيت المحلي',
  v5Hold: 'اضغط مطولاً لدخول الفراغ',
  v5QHead: 'القراءة السريعة', v5QSub: 'كل ما يحتاجه مسؤول التوظيف، في شاشة واحدة.', v5QTop: 'ابدأ بهذه',
  v5Rights: 'جميع الحقوق محفوظة',
});

Object.assign(I18N.en, { v5AllSub: 'Thirty projects across product, research and architecture. Filter by kind, or switch to the index.' });
Object.assign(I18N.ar, { v5AllSub: 'ثلاثون مشروعًا في تصميم المنتجات والبحث والعمارة. صفِّها حسب النوع، أو انتقل إلى الفهرس.' });

/* the minimal home (after cyclopsclub.com's layout): its own words. Headline parts: plain text, or a picto token in brackets. */
Object.assign(I18N.en, {
  cHead: ['I design', '[img:imet]', 'AI tools', '[arrow]', 'people can', '[half]', 'actually use,', '[img:bauhausifier]', 'trained as an', '[star]', 'architect.'],
  cSub: 'Product designer at COMPREDICT, Dessau.<br>Master’s in Integrated Design, Anhalt University.',
  cCta: 'See selected work', cScroll: '( Scroll to discover )', cMail: 'Email me', cMenu: 'Menu', cClose: 'Close', cTheme: 'Switch light and dark',
  cNow: 'Now showing', cWithH: ['Where I’ve', '(worked)', '& studied'],
  cWith: ['COMPREDICT', 'Zaha Hadid Architects', 'Anhalt University', 'University of Bahrain', 'Real Ideas, Plymouth', 'Space Studio', 'Wayout Interiors'],
  cIntro: 'I’m a product designer at COMPREDICT. I design B2B SaaS tools such as DataPilot, from the first problem statement to the hand-off.',
  cStatN: '30', cStat: 'Projects across product, research and architecture.',
  cSmall: 'I came to product design from architecture. My thesis asked how people with no design training can rebuild a lost city together with AI.',
  cBandA: ['Product design', 'AI tools', 'Design systems', 'Prototyping in code'], cBandB: ['Architecture', 'Research', 'Immersive media', 'Installations'],
  cProj: 'Project', cProg: 'Progress', cNo: 'Number', cRec: 'Rec', cSource: 'Source', cSel: 'Selected work', cFile: 'File name', cKind: 'Kind', cWhere: 'Country', cCats: 'Fields',
  cOpen: 'Open case study', cAll: 'Archive (30)',
  cPathH: ['From', '(architecture)', 'to product design,', 'across seven countries.'],
  cTalkA: 'Drop me', cTalkB: 'a line', cTalkSub: 'A role, a project or a question: write to me.', cCopy: 'Copy email', cCopied: 'Email copied',
  cHi: 'Say hi', cElse: 'Elsewhere', cMade: 'Designed and built by Eslam El-Shamy', cTop: 'Back to top', cOff: 'Off the clock', cVoid: 'The void',
  cLoad: 'Loading'
});
Object.assign(I18N.ar, {
  cHead: ['أصمم', '[img:imet]', 'أدوات ذكاء اصطناعي', '[arrow]', 'يسهل', '[half]', 'استخدامها،', '[img:bauhausifier]', 'بخلفية', '[star]', 'معمارية.'],
  cSub: 'مصمم منتجات في COMPREDICT، ديساو.<br>ماجستير التصميم المتكامل، جامعة أنهالت.',
  cCta: 'شاهد أعمالًا مختارة', cScroll: '( مرّر للاكتشاف )', cMail: 'راسلني', cMenu: 'القائمة', cClose: 'إغلاق', cTheme: 'تبديل الوضع الفاتح والداكن',
  cNow: 'يُعرض الآن', cWithH: ['أين', '(عملت)', 'ودرست'],
  cWith: ['COMPREDICT', 'زها حديد للعمارة', 'جامعة أنهالت', 'جامعة البحرين', 'ريل آيدياز، بليموث', 'سبيس ستوديو', 'وايآوت إنتيريرز'],
  cIntro: 'أنا مصمم منتجات في COMPREDICT. أصمم أدوات B2B SaaS مثل DataPilot، من أول تعريف للمشكلة حتى التسليم.',
  cStatN: '30', cStat: 'مشروعًا في تصميم المنتجات والبحث والعمارة.',
  cSmall: 'جئت إلى تصميم المنتجات من العمارة. سألت أطروحتي كيف يمكن لأشخاص بلا تدريب في التصميم أن يعيدوا بناء مدينة مفقودة مع الذكاء الاصطناعي.',
  cBandA: ['تصميم المنتجات', 'أدوات الذكاء الاصطناعي', 'أنظمة التصميم', 'نماذج أولية بالكود'], cBandB: ['العمارة', 'البحث', 'الوسائط الغامرة', 'التركيبات'],
  cProj: 'المشروع', cProg: 'التقدّم', cNo: 'الرقم', cRec: 'تسجيل', cSource: 'المصدر', cSel: 'أعمال مختارة', cFile: 'اسم الملف', cKind: 'النوع', cWhere: 'البلد', cCats: 'المجالات',
  cOpen: 'افتح دراسة الحالة', cAll: 'الأرشيف (30)',
  cPathH: ['من', '(العمارة)', 'إلى تصميم المنتجات،', 'عبر سبع دول.'],
  cTalkA: 'اكتب', cTalkB: 'لي', cTalkSub: 'دور وظيفي، مشروع أو سؤال: راسلني.', cCopy: 'انسخ البريد', cCopied: 'تم نسخ البريد',
  cHi: 'مرحبًا', cElse: 'في أماكن أخرى', cMade: 'تصميم وبرمجة إسلام الشامي', cTop: 'إلى الأعلى', cOff: 'خارج الدوام', cVoid: 'الفراغ',
  cLoad: 'جارٍ التحميل'
});
Object.assign(I18N.en, { cFirst: 'Eslam', cLast: 'El-Shamy', skip: 'Skip to content', thesisShort: 'Thesis' });
Object.assign(I18N.ar, { cFirst: 'إسلام', cLast: 'الشامي', skip: 'انتقل إلى المحتوى', thesisShort: 'الأطروحة' });

/* the home after guljanshahmar.com and billysweeney.com: its own words. Audience lines are built only from facts used elsewhere on the site. */
Object.assign(I18N.en, {
  gNav: [['intro', 'Intro'], ['work', 'Work'], ['make', 'What I make'], ['background', 'Background'], ['about', 'About'], ['contact', 'Contact']],
  gName: 'Eslam El-Shamy',
  gFor: [
    ['For anyone', 'I design AI tools and B2B software that people can actually use. I trained as an architect first.'],
    ['Recruiters', 'I’m a product designer at COMPREDICT in Dessau, with a Master’s in Integrated Design from Anhalt University and a Bachelor of Architecture.'],
    ['Design leads', 'I take a product from the first problem statement to the hand-off: flows, a design system and prototypes built in code.'],
    ['Engineers', 'I prototype in code, so what I hand over already runs. I built this site, the Digital Dessau web app and a Chrome extension.'],
    ['Researchers', 'My thesis asked how people with no design training can rebuild a lost city together with AI, shown in a 360° dome.']
  ],
  kScroll: 'Scroll to see the work', gView: 'Work', gCV: 'Download CV', gContact: 'Contact', gTheme: 'Light or dark', gMenu: 'Sections',
  gWorkH: 'Selected work', gAll: 'See all 30 projects', gWall: 'Every project, at a glance',
  gStatN: '7', gStatL: 'Countries I’ve studied and worked in', gStatH: 'Seven countries, three disciplines, one way of working.',
  gStatP: 'Before product design I studied and worked as an architect and an art director across Bahrain, Egypt, Mexico, Pakistan, Italy, Germany and England.',
  gBased: 'Based in Dessau, Germany',
  gMakeH: 'What I make', gProjects: 'projects',
  gMake: [['uiux', 'Product design', 'Flows, interfaces and design systems for software.'], ['coding', 'Prototypes in code', 'Working builds that test an idea before it ships.'], ['multimedia', 'Multimedia', 'Motion, film and interactive pieces.'], ['architecture', 'Architecture', 'Buildings, interiors and competitions.'], ['installations', 'Installations', 'Physical pieces people can walk into or play with.'], ['research', 'Research', 'Papers, a thesis and talks on design with AI.']],
  gBgH: 'Background', gNow: 'Now', gNowRole: 'Product Designer', gNowCo: 'COMPREDICT', gNowWhere: 'Dessau, DE',
  gEdu: 'Education', gEduList: [['2026', 'Master of Integrated Design', 'Anhalt University', 'Dessau, DE'], ['2021', 'Bachelor of Architecture', 'University of Bahrain', 'Manama, BH']],
  gWith: 'Worked and studied with',
  gAboutH: 'About', gAboutP: 'I’m Eslam, a product designer in Dessau. I’ve worked across disciplines: architecture first, then art direction, then software. I speak Arabic, English and German.',
  gTalkH: 'Let’s make something useful', gTalkP: 'Open to talking about roles, projects and research.',
  gMail: 'Email me', gCopy: 'Copy', gCopied: 'Email copied',
  gCol: 'Colophon', gColP: 'Designed and built by Eslam El-Shamy. Set in Sora.', gTop: 'Back to top', gOff: 'Off the clock', gVoid: 'The void'
});
Object.assign(I18N.ar, {
  gNav: [['intro', 'مقدمة'], ['work', 'الأعمال'], ['make', 'ماذا أصنع'], ['background', 'الخلفية'], ['about', 'نبذة'], ['contact', 'تواصل']],
  gName: 'إسلام الشامي',
  gFor: [
    ['للجميع', 'أصمم أدوات ذكاء اصطناعي وبرمجيات B2B يسهل على الناس استخدامها. تدرّبت معماريًا أولًا.'],
    ['لمسؤولي التوظيف', 'أنا مصمم منتجات في COMPREDICT في ديساو، أحمل ماجستير التصميم المتكامل من جامعة أنهالت وبكالوريوس العمارة.'],
    ['لقادة التصميم', 'أقود المنتج من أول تعريف للمشكلة حتى التسليم: مسارات الاستخدام، نظام تصميم، ونماذج أولية مبنية بالكود.'],
    ['للمهندسين', 'أبني النماذج الأولية بالكود، فما أسلّمه يعمل فعلًا. بنيت هذا الموقع وتطبيق ديساو الرقمية وإضافة لمتصفح Chrome.'],
    ['للباحثين', 'سألت أطروحتي كيف يمكن لأشخاص بلا تدريب في التصميم أن يعيدوا بناء مدينة مفقودة مع الذكاء الاصطناعي، وعُرضت في قبة 360°.']
  ],
  kScroll: 'مرّر لترى الأعمال', gView: 'الأعمال', gCV: 'حمّل السيرة الذاتية', gContact: 'تواصل', gTheme: 'فاتح أو داكن', gMenu: 'الأقسام',
  gWorkH: 'أعمال مختارة', gAll: 'شاهد كل المشاريع الثلاثين', gWall: 'كل المشاريع في لمحة',
  gStatN: '7', gStatL: 'دول درست وعملت فيها', gStatH: 'سبع دول، ثلاثة تخصصات، وطريقة عمل واحدة.',
  gStatP: 'قبل تصميم المنتجات درست وعملت معماريًا ومديرًا فنيًا في البحرين ومصر والمكسيك وباكستان وإيطاليا وألمانيا وإنجلترا.',
  gBased: 'مقيم في ديساو، ألمانيا',
  gMakeH: 'ماذا أصنع', gProjects: 'مشاريع',
  gMake: [['uiux', 'تصميم المنتجات', 'مسارات وواجهات وأنظمة تصميم للبرمجيات.'], ['coding', 'نماذج أولية بالكود', 'نسخ تعمل تختبر الفكرة قبل إطلاقها.'], ['multimedia', 'الوسائط المتعددة', 'حركة وأفلام وأعمال تفاعلية.'], ['architecture', 'العمارة', 'مبانٍ وتصميم داخلي ومسابقات.'], ['installations', 'التركيبات', 'أعمال مادية يدخلها الناس أو يتفاعلون معها.'], ['research', 'البحث', 'أوراق وأطروحة ومحاضرات عن التصميم مع الذكاء الاصطناعي.']],
  gBgH: 'الخلفية', gNow: 'الآن', gNowRole: 'مصمم منتجات', gNowCo: 'COMPREDICT', gNowWhere: 'ديساو، ألمانيا',
  gEdu: 'التعليم', gEduList: [['2026', 'ماجستير التصميم المتكامل', 'جامعة أنهالت', 'ديساو، ألمانيا'], ['2021', 'بكالوريوس العمارة', 'جامعة البحرين', 'المنامة، البحرين']],
  gWith: 'عملت ودرست مع',
  gAboutH: 'نبذة', gAboutP: 'أنا إسلام، مصمم منتجات في ديساو. عملت في تخصصات مختلفة: العمارة أولًا، ثم الإدارة الفنية، ثم البرمجيات. أتحدث العربية والإنجليزية والألمانية.',
  gTalkH: 'لنصنع شيئًا مفيدًا', gTalkP: 'منفتح للحديث عن الأدوار والمشاريع والبحث.',
  gMail: 'راسلني', gCopy: 'نسخ', gCopied: 'تم نسخ البريد',
  gCol: 'عن الموقع', gColP: 'تصميم وبرمجة إسلام الشامي. الخط: Sora.', gTop: 'إلى الأعلى', gOff: 'خارج الدوام', gVoid: 'الفراغ'
});

/* v6 home, after tcosta.com and nabilbakour.com. Inline **bold** marks a link or a name, as on the first site. */
Object.assign(I18N.en, {
  kTabs: [['work', 'Work'], ['about', 'About'], ['craft', 'Craft']],
  kSide: 'Sidebar', kHi: 'I’m Eslam. Product designer at COMPREDICT.', kHi2: 'I design AI tools and B2B software, and I trained as an architect.',
  kSt1: 'Years of experience', kSt2: 'Awards & grants', kSt3: 'Languages: Arabic, English, German', kSt4: 'Published research papers',
  kIdPass: 'Studio pass', kIdBackH: 'ID pass · back', kIdSchool: 'School', kIdSchoolV: 'Anhalt University', kIdBased: 'Based in', kIdFocus: 'Focus', kIdFocusV: 'AI tools & B2B software', kIdTap: 'Tap to flip', kIdDrag: 'Drag to swing it', kIdFlip: 'Flip my ID', kIdFlipL: 'Flip the ID pass over',
  kSkipIntro: 'Skip intro', kIntroCap: 'Eslam\'s portfolio',
  kReel: 'Highlights', kReelN: '12 images', kPrev: 'Previous projects', kNext: 'Next projects', kPref: 'Interface preferences', kThemeL: 'Theme', kLangL: 'Language', kLight: 'Light', kDark: 'Dark', kStyle: 'Style', kSquare: 'Square', kRounded: 'Rounded', kGlass: 'Glass', kIdCo: 'Countries worked in', kIdLoc: 'Dessau, Germany', kIdPr: 'Projects on this page', kTint: 'Tint', kTintNone: 'No tint', kTintPick: 'Pick any colour', kSound: 'Sound', kOn: 'On', kOff: 'Off', kKeys: 'Keys', kList: 'List', kCatsL: 'Filter by category', kAllC: 'All', kHProj: 'Project', kHType: 'Type', kHCat: 'Category', kHYear: 'Year', kNone: 'Nothing in this category yet.', kHold: 'click + hold', kKPlay: 'Play', kKPref: 'Preferences', kPlay: 'Play with the site', kPlayHow: 'How the games work', kOutT: 'Out of lives. Tap to start again at level 1.', kPlayHintT: 'Drag to steer the paddle and catch the power-ups.', kPlayHint: 'Steer the paddle with the mouse or arrows, catch the power-ups. Esc stops.', kPlayDone: 'All three levels done. Nothing lasts; it builds itself again.',
  kLv: 'Level {n} of 3', kLvDone: 'Level {n} cleared. Something new appears…', kLvGo: 'Next: click or press a key', kEnd: 'That is the whole story. P to play again.',
  kStory: [
    { h: ['Trained as', 'an architect'], p: 'Before software, architecture. I worked at Zaha Hadid Architects in Venice, and as an art director in Manama.' },
    { h: ['Then came', 'a lost city'], p: 'My Master’s at Anhalt University asked how people with no design training can rebuild a lost city together with AI. It became Explore Imet, shown in a 360° dome in Plymouth.' },
    { h: ['Now I design', 'products'], p: 'At COMPREDICT in Dessau I design B2B SaaS and AI tools such as DataPilot. The question still drives my work: how to keep people in control when AI is in the loop.' }], kLives: 'Two lives left', kLife1: 'Last life', kOut: 'Out of lives. P or a click starts again at level 1.', kPw_wide: 'Wide paddle', kPw_multi: 'Three balls', kPw_slow: 'Slow motion', kPw_fire: 'Fireball: straight through', kPw_glue: 'Sticky paddle: click to launch', kFrag: 'Fragments', kFragH: 'Move the light to find the work. Click a picture to open it.', kHeroSub: 'Interdisciplinary designer and creative technologist with a specialization in brand & product design systems in 0-1 spaces.', kHeroNow: 'Currently designing @', kHeroCo: 'COMPREDICT', kHeroEdu: 'MA Integrated Design', kHeroBase: 'Based in Germany', kHeroOpen: 'Open to work', kHeadSub: 'I build my own ideas & help teams shape better products.', kCar: 'Carousel', kGrid: 'Grid', kRing: 'Ring', kRingL: 'Projects on a turning ring. Drag to spin.', kTop: 'Back to top',
  kAboutH: 'About', kAboutSub: 'Background, work and what I’m on now.',
  kAbout: [
    'Product designer at [COMPREDICT](work/compredict-sensors/) in Dessau.',
    'I design B2B SaaS and AI tools such as **DataPilot**, from the first problem statement to the hand-off: flows, a design system and prototypes built in code.',
    'Before that I trained as an architect, worked at [Zaha Hadid Architects](work.html) in Venice and as an art director in Manama, and finished a Master’s in Integrated Design at [Anhalt University](https://doi.org/10.25673/124351).',
    'My thesis asked how people with no design training can rebuild a lost city together with AI. It became [Explore Imet](work/imet/), shown in a 360° dome in Plymouth.'
  ],
  kLifeH: 'Life right now', kLifeSub: 'What is on my mind, sorted by how long and how much. Drag the stickers about.',
  kLifeAx: ['Curious', 'Obsessed', 'For years', 'Lately'],
  kSignNote: 'thanks for scrolling all the way here ! I am making this site with all my heart and codex tokens, one small piece at a time. ALOT more to come, stay tuned <3', kSignLinks: 'Find me elsewhere', kSignMail: 'Email',
  kLife: [
    { x: 17, y: 21, s: .19, r: -6, img: 'imet-1', t: 'Immersive media', c: 'My thesis became Explore Imet, shown in a 360° dome in Plymouth.' },
    { x: 36, y: 13, s: .13, r: 7, img: 'parametric-pottery-2', t: 'Digital fabrication', c: 'From screen to material: models, prototypes and fabrication tests.' },
    { x: 33, y: 37, s: .15, r: -3, word: 'LOCAI', tone: 'ink', t: 'Human-AI co-design', c: 'Co-founder of LOCAI, the Lab of Creative/Critical AI. Done in the open.' },
    { x: 64, y: 17, s: .19, r: 4, bau: 1, t: 'Bauhaus', c: 'A Master’s in Integrated Design at Anhalt University. The poster at home is Bauhaus-ish. Obviously.' },
    { x: 87, y: 13, s: .1, r: -9, ic: 'cup', t: 'Coffee', c: 'Ideas load faster after a cup.' },
    { x: 84, y: 36, s: .11, r: 8, ic: 'cat', t: 'Oreo', c: 'The cat at home. Wanders, sits, sleeps on the rug at night.' },
    { x: 61, y: 40, s: .15, r: -5, img: 'cover-mosque-of-unity', t: 'Architecture', c: 'Trained as an architect; worked at Zaha Hadid Architects in Venice.' },
    { x: 18, y: 63, s: .17, r: 5, word: 'Deutsch', tone: 'gold', t: 'Learning German', c: 'Arabic, English, Deutsch. The paperwork is a game of its own.' },
    { x: 37, y: 76, s: .1, r: -7, ic: 'film', t: 'Movie nights', c: 'Movie nights and racing games happen in the living room.' },
    { x: 17, y: 87, s: .2, r: -2, word: 'Maximum effort', tone: 'red', t: 'The Deadpool poster', c: 'It is staying. It is non-negotiable.' },
    { x: 66, y: 62, s: .18, r: -4, word: 'DataPilot', tone: 'acc', t: 'DataPilot', c: 'Designing B2B SaaS and AI tools at COMPREDICT, from the first problem to the hand-off.' },
    { x: 88, y: 64, s: .11, r: 10, ic: 'pad', t: 'PS5', c: 'Always ready. Two controllers on the sofa; co-op keeps the peace.' },
    { x: 74, y: 85, s: .11, r: -8, ic: 'dots', t: 'This site', c: 'Prototypes built in code. This site too, designed and built in Dessau.' }
  ],
  kBg: 'Experience', kEdu: 'Education', kNow: 'now', kSince: 'Since May 2025',
  fSay: 'Say hello', fName: 'Name', fEmail: 'Email', fSubject: 'Subject', fMessage: 'Message', fSend: 'Send message', fSending: 'Opening your mail app…', fInvalid: 'Please check the email address.', fWait: 'One moment, then try again.', fSent: 'Thank you. Your message is on its way.', fDirect: 'Or write directly', fDE: 'Germany', fCopy: 'Copy', fCopied: 'Copied', kSky: 'Sky', kSkyLive: 'Live', kSkyStill: 'Still', kContact: 'Contact', fHead: 'Let\'s create something extraordinary!', fThesis: 'Thesis', fCopyTip: 'Click to copy',
  kCraftH: 'Craft', kCraftSub: 'Every picture from every project. Hover to see where it’s from.',
  kG: [['Work', 'Selected'], ['By field', 'By field'], ['Elsewhere', 'Links'], ['Off the clock', 'Play']],
  kAll: 'All 30 projects', kMail: 'Email', kCV: 'CV', kCVdl: 'CV', kRV: 'Recruiter view', kThesis: 'Thesis', kTheme: 'Light or dark', kOpen: 'Open', kClose: 'Close', kOf: 'of'
});
Object.assign(I18N.ar, {
  kTabs: [['work', 'الأعمال'], ['about', 'نبذة'], ['craft', 'الحِرفة']],
  kSide: 'الشريط الجانبي', kHi: 'أنا إسلام. مصمم منتجات في COMPREDICT.', kHi2: 'أصمم أدوات ذكاء اصطناعي وبرمجيات B2B، وتدرّبت معماريًا.',
  kSt1: 'سنوات من الخبرة', kSt2: 'جوائز ومنح', kSt3: 'اللغات: العربية والإنجليزية والألمانية', kSt4: 'أوراق بحثية منشورة',
  kIdPass: 'بطاقة الاستوديو', kIdBackH: 'بطاقة تعريف · الخلف', kIdSchool: 'الدراسة', kIdSchoolV: 'جامعة أنهالت', kIdBased: 'المقر', kIdFocus: 'التركيز', kIdFocusV: 'أدوات الذكاء الاصطناعي وبرمجيات B2B', kIdTap: 'انقر للقلب', kIdDrag: 'اسحبها لتتأرجح', kIdFlip: 'اقلب البطاقة', kIdFlipL: 'اقلب بطاقة التعريف',
  kSkipIntro: 'تخطي المقدمة', kIntroCap: 'أعمال إسلام',
  kReel: 'لمحات', kReelN: '12 صورة', kPrev: 'المشاريع السابقة', kNext: 'المشاريع التالية', kPref: 'تفضيلات الواجهة', kThemeL: 'المظهر', kLangL: 'اللغة', kLight: 'فاتح', kDark: 'داكن', kStyle: 'الشكل', kSquare: 'مربّع', kRounded: 'مستدير', kGlass: 'زجاجي', kIdCo: 'دول عملت فيها', kIdLoc: 'ديساو، ألمانيا', kIdPr: 'مشروعاً في هذه الصفحة', kTint: 'اللون', kTintNone: 'بلا لون', kTintPick: 'اختر أي لون', kSound: 'الصوت', kOn: 'تشغيل', kOff: 'إيقاف', kKeys: 'المفاتيح', kList: 'قائمة', kCatsL: 'تصفية حسب التصنيف', kAllC: 'الكل', kHProj: 'المشروع', kHType: 'النوع', kHCat: 'التصنيف', kHYear: 'السنة', kNone: 'لا شيء في هذا التصنيف بعد.', kHold: 'انقر مطولًا', kKPlay: 'العب', kKPref: 'التفضيلات', kPlay: 'العب بالموقع', kPlayHow: 'كيف تعمل الألعاب', kOutT: 'انتهت المحاولات. انقر لتبدأ من المستوى 1.', kPlayHintT: 'اسحب لتوجيه المضرب والتقط المكافآت.', kPlayHint: 'وجّه المضرب بالمؤشر أو الأسهم، والتقط المكافآت. Esc للإيقاف.', kPlayDone: 'اكتملت المستويات الثلاثة. لا شيء يدوم؛ سيعود من جديد.',
  kLv: 'المستوى {n} من 3', kLvDone: 'اكتمل المستوى {n}. يظهر شيء جديد…', kLvGo: 'التالي: انقر أو اضغط أي مفتاح', kEnd: 'هذه هي القصة كلها. P للعب مجدداً.',
  kStory: [
    { h: ['تدرّبت', 'معماريًا'], p: 'قبل البرمجيات، العمارة. عملت في زها حديد للعمارة في البندقية، ومديرًا فنيًا في المنامة.' },
    { h: ['ثم جاءت', 'مدينة مفقودة'], p: 'سألت أطروحتي في جامعة أنهالت كيف يمكن لأشخاص بلا تدريب في التصميم أن يعيدوا بناء مدينة مفقودة مع الذكاء الاصطناعي. صارت استكشف إيمت، وعُرضت في قبة 360° في بليموث.' },
    { h: ['أصمم الآن', 'منتجات'], p: 'في COMPREDICT في ديساو أصمم أدوات B2B SaaS وأدوات ذكاء اصطناعي مثل DataPilot. ولا يزال السؤال يقود عملي: كيف يبقى الناس متحكمين حين يكون الذكاء الاصطناعي في الحلقة.' }], kLives: 'تبقّت محاولتان', kLife1: 'المحاولة الأخيرة', kOut: 'انتهت المحاولات. P أو انقر لتبدأ من المستوى 1.', kPw_wide: 'مضرب عريض', kPw_multi: 'ثلاث كرات', kPw_slow: 'حركة بطيئة', kPw_fire: 'كرة نارية: تخترق كل شيء', kPw_glue: 'مضرب لاصق: انقر للإطلاق', kFrag: 'شظايا', kFragH: 'حرّك الضوء لتجد الأعمال. انقر صورة لتفتحها.', kHeroSub: 'مصمم متعدد التخصصات وتقني مبدع متخصص في أنظمة تصميم العلامات التجارية والمنتجات، من الصفر إلى الواحد.', kHeroNow: 'أصمم حاليًا في', kHeroCo: 'COMPREDICT', kHeroEdu: 'ماجستير التصميم المتكامل', kHeroBase: 'مقيم في ألمانيا', kHeroOpen: 'متاح للعمل', kHeadSub: 'أبني أفكاري الخاصة وأساعد الفرق على صياغة منتجات أفضل.', kCar: 'عرض متتابع', kGrid: 'شبكة', kRing: 'حلقة', kRingL: 'المشاريع على حلقة تدور. اسحب لتدويرها.', kTop: 'إلى الأعلى',
  kAboutH: 'نبذة', kAboutSub: 'الخلفية والعمل وما أعمل عليه الآن.',
  kAbout: [
    'مصمم منتجات في [COMPREDICT](ar/work/compredict-sensors/) في ديساو.',
    'أصمم أدوات B2B SaaS وأدوات ذكاء اصطناعي مثل **DataPilot**، من أول تعريف للمشكلة حتى التسليم: مسارات الاستخدام، نظام تصميم، ونماذج أولية مبنية بالكود.',
    'قبل ذلك تدرّبت معماريًا، وعملت في [زها حديد للعمارة](ar/work.html) في البندقية ومديرًا فنيًا في المنامة، وأنهيت ماجستير التصميم المتكامل في [جامعة أنهالت](https://doi.org/10.25673/124351).',
    'سألت أطروحتي كيف يمكن لأشخاص بلا تدريب في التصميم أن يعيدوا بناء مدينة مفقودة مع الذكاء الاصطناعي. صارت [استكشف إيمت](ar/work/imet/)، وعُرضت في قبة 360° في بليموث.'
  ],
  kLifeH: 'الحياة الآن', kLifeSub: 'ما يشغل بالي، مرتّبًا حسب المدة والشغف. اسحب الملصقات كما تشاء.',
  kLifeAx: ['فضول', 'هوس', 'منذ سنوات', 'مؤخرًا'],
  kSignNote: 'شكرًا لأنك وصلت إلى هنا! أبني هذا الموقع بكل قلبي وبرموز codex، قطعة صغيرة بعد أخرى. والكثير جدًا قادم، ترقّبوا <3', kSignLinks: 'تجدني أيضًا هنا', kSignMail: 'البريد',
  kLife: [
    { x: 17, y: 21, s: .19, r: -6, img: 'imet-1', t: 'الوسائط الغامرة', c: 'صارت أطروحتي «استكشف إيمت»، وعُرضت في قبة 360° في بليموث.' },
    { x: 36, y: 13, s: .13, r: 7, img: 'parametric-pottery-2', t: 'التصنيع الرقمي', c: 'من الشاشة إلى المادة: نماذج ونماذج أولية وتجارب تصنيع.' },
    { x: 33, y: 37, s: .15, r: -3, word: 'LOCAI', tone: 'ink', t: 'التصميم المشترك مع الذكاء الاصطناعي', c: 'شريك مؤسس في LOCAI، مختبر الذكاء الاصطناعي الإبداعي والنقدي.' },
    { x: 64, y: 17, s: .19, r: 4, bau: 1, t: 'باوهاوس', c: 'ماجستير التصميم المتكامل في جامعة أنهالت. والملصق في البيت على طراز باوهاوس، طبعًا.' },
    { x: 87, y: 13, s: .1, r: -9, ic: 'cup', t: 'القهوة', c: 'الأفكار تُحمَّل أسرع بعد فنجان.' },
    { x: 84, y: 36, s: .11, r: 8, ic: 'cat', t: 'أوريو', c: 'قطة البيت. تتجول وتجلس وتنام على السجادة ليلًا.' },
    { x: 61, y: 40, s: .15, r: -5, img: 'cover-mosque-of-unity', t: 'العمارة', c: 'تدرّبت معماريًا، وعملت في زها حديد للعمارة في البندقية.' },
    { x: 18, y: 63, s: .17, r: 5, word: 'Deutsch', tone: 'gold', t: 'تعلّم الألمانية', c: 'العربية والإنجليزية والألمانية. والأوراق الرسمية لعبة قائمة بذاتها.' },
    { x: 37, y: 76, s: .1, r: -7, ic: 'film', t: 'ليالي الأفلام', c: 'ليالي الأفلام وألعاب السباق في غرفة المعيشة.' },
    { x: 17, y: 87, s: .2, r: -2, word: 'Maximum effort', tone: 'red', t: 'ملصق ديدبول', c: 'باقٍ في مكانه. هذا غير قابل للنقاش.' },
    { x: 66, y: 62, s: .18, r: -4, word: 'DataPilot', tone: 'acc', t: 'DataPilot', c: 'أصمّم أدوات B2B SaaS وأدوات ذكاء اصطناعي في COMPREDICT، من المشكلة الأولى حتى التسليم.' },
    { x: 88, y: 64, s: .11, r: 10, ic: 'pad', t: 'PS5', c: 'جاهز دائمًا. يدا تحكم على الأريكة، واللعب الجماعي يحفظ السلام.' },
    { x: 74, y: 85, s: .11, r: -8, ic: 'dots', t: 'هذا الموقع', c: 'نماذج أولية مبنية بالكود. وهذا الموقع أيضًا، صُمّم وبُني في ديساو.' }
  ],
  kBg: 'الخبرة', kEdu: 'التعليم', kNow: 'الآن', kSince: 'منذ مايو 2025',
  fSay: 'قل مرحباً', fName: 'الاسم', fEmail: 'البريد الإلكتروني', fSubject: 'الموضوع', fMessage: 'الرسالة', fSend: 'أرسل الرسالة', fSending: 'جارٍ فتح تطبيق البريد…', fInvalid: 'يرجى التحقق من عنوان البريد الإلكتروني.', fWait: 'لحظة، ثم حاول مرة أخرى.', fSent: 'شكراً لك، وصلت رسالتك.', fDirect: 'أو راسلني مباشرة', fDE: 'ألمانيا', fCopy: 'نسخ', fCopied: 'تم النسخ', kSky: 'السماء', kSkyLive: 'حيّة', kSkyStill: 'ثابتة', kContact: 'تواصل', fHead: 'لنصنع شيئًا استثنائيًا معًا!', fThesis: 'الأطروحة', fCopyTip: 'انقر للنسخ',
  kCraftH: 'الحِرفة', kCraftSub: 'كل صورة من كل مشروع. مرّر المؤشر لترى مصدرها.',
  kG: [['الأعمال', 'مختارة'], ['حسب المجال', 'حسب المجال'], ['في أماكن أخرى', 'روابط'], ['خارج الدوام', 'لعب']],
  kAll: 'كل المشاريع الثلاثين', kMail: 'البريد', kCV: 'السيرة الذاتية', kCVdl: 'السيرة الذاتية', kRV: 'عرض سريع', kThesis: 'الأطروحة', kTheme: 'فاتح أو داكن', kOpen: 'افتح', kClose: 'إغلاق', kOf: 'من'
});

/* v7: the About text, the sign-off and the archive link */
Object.assign(I18N.en, {
  kArchive: 'Access to the archive', kArchiveN: '', kArchiveTip: 'See all projects', kAboutMe: 'About me',
  roles: 'Designed and built with <span class="hrt">🤍</span> in <a class="dessau" href="https://dessau.eslamshamy.com" target="_blank" rel="noopener">Dessau</a>',
  kAbout: [
    'Product designer at [COMPREDICT](work/compredict-sensors/){compredict} in Dessau, working on B2B SaaS and AI tools for vehicle and machine data.',
    'I design tools such as **DataPilot** from the first problem statement to the hand-off: research with the people who use them, flows, a design system, high-fidelity UI and [prototypes built in code]{code}.',
    'I came to product design from architecture. I trained at the [University of Bahrain]{bahrain}, worked at [Zaha Hadid Architects](work/murrine/){zaha} in Venice and as an art director in Manama, and finished a Master’s in Integrated Design at [Anhalt University](https://doi.org/10.25673/124351){bauhaus}.',
    'My thesis asked how people with no design training can rebuild a lost city together with AI. It became [Explore Imet](work/imet/){imet}, a show in a 360° dome in Plymouth, nominated for the Dessau Design Award.',
    'That question still drives my work: how to keep people in control when AI is in the loop.'
  ]
});
Object.assign(I18N.ar, {
  kArchive: 'الوصول إلى الأرشيف', kArchiveN: '', kArchiveTip: 'شاهد كل المشاريع', kAboutMe: 'عنّي',
  roles: 'صُمّم وبُني بـ <span class="hrt">🤍</span> في <a class="dessau" href="https://dessau.eslamshamy.com" target="_blank" rel="noopener">دساو</a>',
  kAbout: [
    'مصمم منتجات في [COMPREDICT](ar/work/compredict-sensors/){compredict} في ديساو، أعمل على برمجيات B2B SaaS وأدوات ذكاء اصطناعي لبيانات المركبات والآلات.',
    'أصمم أدوات مثل **DataPilot** من أول تعريف للمشكلة حتى التسليم: بحث مع من يستخدمونها، ومسارات الاستخدام، ونظام تصميم، وواجهات عالية الدقة، و[نماذج أولية مبنية بالكود]{code}.',
    'جئت إلى تصميم المنتجات من العمارة. درست في [جامعة البحرين]{bahrain}، وعملت في [زها حديد للعمارة](ar/work/murrine/){zaha} في البندقية ومديرًا فنيًا في المنامة، وأنهيت ماجستير التصميم المتكامل في [جامعة أنهالت](https://doi.org/10.25673/124351){bauhaus}.',
    'سألت أطروحتي كيف يمكن لأشخاص بلا تدريب في التصميم أن يعيدوا بناء مدينة مفقودة مع الذكاء الاصطناعي. صارت [استكشف إيمت](ar/work/imet/){imet}، عرضًا في قبة 360° في بليموث، ورُشّحت لجائزة ديساو للتصميم.',
    'وما زال هذا السؤال يقود عملي: كيف يبقى الناس أصحاب القرار حين يكون الذكاء الاصطناعي جزءًا من العملية.'
  ]
});

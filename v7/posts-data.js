/* Writing: one entry per note. Newest first. Every text is [English, Arabic].
   body: a list of blocks — ['h', heading] · ['p', paragraph] · ['q', quote] · ['img', 'img/file.webp', caption]
   draft: true shows a DRAFT stamp; remove it when the text is final.
   The three notes below are scaffolds built from your projects: replace the bracketed text with your own words. */
const POSTS = [
  { slug: 'designing-with-uncertainty', date: '2026-09-16', draft: true,
    tag: ['Research', 'بحث'],
    title: ['Designing with uncertainty', 'التصميم مع عدم اليقين'],
    tldr: ['[Your one-paragraph summary.] When we rebuild a lost city with AI, every image is a guess. This note is about making that uncertainty visible instead of hiding it.',
      '[ملخصك في فقرة واحدة.] حين نعيد بناء مدينة مفقودة بالذكاء الاصطناعي، تكون كل صورة تخميناً. هذه الملاحظة عن إظهار عدم اليقين بدل إخفائه.'],
    body: [
      ['h', ['Where the record runs out', 'حين ينتهي السجل']],
      ['p', ['[Draft] Start from the moment the archive stops answering: what is known about Imet, and what had to be imagined.', '[مسودة] ابدأ من اللحظة التي يتوقف فيها الأرشيف عن الإجابة: ما المعروف عن إيمت، وما الذي كان لا بد من تخيله.']],
      ['h', ['A participatory framework', 'إطار تشاركي']],
      ['p', ['[Draft] Describe how the community and the model shared the work, and who had the last word on each image.', '[مسودة] صف كيف تقاسم المجتمع والنموذج العمل، ومن كانت له الكلمة الأخيرة في كل صورة.']],
      ['q', ['[A line you want readers to remember.]', '[سطر تريد أن يتذكره القراء.]']],
      ['h', ['Showing the guess', 'إظهار التخمين']],
      ['p', ['[Draft] How the uncertainty was drawn into the images themselves, and what visitors made of it in the dome.', '[مسودة] كيف رُسم عدم اليقين داخل الصور نفسها، وكيف تلقاه الزوار في القبة.']]
    ] },
  { slug: 'a-city-in-a-dome', date: '2026-07-02', draft: true,
    tag: ['Immersive media', 'وسائط غامرة'],
    title: ['A lost city, inside a 360° dome', 'مدينة مفقودة داخل قبة 360°'],
    tldr: ['[Your summary.] What changes when a reconstruction is not looked at on a screen but stood inside, in Europe’s largest 360 dome of its kind.',
      '[ملخصك.] ما الذي يتغير حين لا يُشاهَد الإعمار على شاشة بل يُعاش من الداخل، في أكبر قبة 360 من نوعها في أوروبا.'],
    body: [
      ['h', ['From a frame to a horizon', 'من الإطار إلى الأفق']],
      ['p', ['[Draft] What you had to unlearn about composing images once there was no edge to the frame.', '[مسودة] ما الذي اضطررت إلى نسيانه عن تكوين الصور حين لم يعد للإطار حدود.']],
      ['img', 'img/imet-1.webp', ['Explore Imet in the dome at Market Hall, Plymouth', 'استكشف إيمت في القبة، ماركت هول، بليموث']],
      ['h', ['What the audience did', 'ماذا فعل الجمهور']],
      ['p', ['[Draft] One or two moments from the show that surprised you.', '[مسودة] لحظة أو اثنتان من العرض فاجأتاك.']]
    ] },
  { slug: 'teaching-a-machine-bauhaus', date: '2026-03-21', draft: true,
    tag: ['Installation', 'عمل تركيبي'],
    title: ['Teaching a machine to pose like the Bauhaus', 'تعليم آلة أن تتخذ وضعية باوهاوس'],
    tldr: ['[Your summary.] The Bauhausifier turns a body’s pose into architecture in real time. Notes on what it got right, and what it could never get.',
      '[ملخصك.] يحوّل الباوهاوسيفاير وضعية الجسد إلى عمارة في الزمن الحقيقي. ملاحظات عما أصاب فيه، وما لم يكن ليصيبه أبداً.'],
    body: [
      ['h', ['Pose in, building out', 'وضعية تدخل، مبنى يخرج']],
      ['p', ['[Draft] The pipeline in plain words, for a reader who has never trained a model.', '[مسودة] المسار بكلمات بسيطة، لقارئ لم يدرّب نموذجاً من قبل.']],
      ['h', ['A hundred years later', 'بعد مئة عام']],
      ['p', ['[Draft] What showing it at the Bauhaus jubilee meant to you.', '[مسودة] ماذا عنى لك عرضه في يوبيل الباوهاوس.']]
    ] }
];

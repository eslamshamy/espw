// a page transition the browser cancels on the way in is not an error worth reporting (as boot.js does upstairs)
addEventListener('pagereveal', (e) => { const vt = e.viewTransition; if (vt) ['ready', 'finished', 'updateCallbackDone'].forEach((k) => { try { vt[k].catch(() => {}); } catch (x) {} }); });
addEventListener('unhandledrejection', (e) => { const r = e.reason; if (r && r.name === 'InvalidStateError' && /Transition was aborted|invalid state/i.test(r.message || '')) e.preventDefault(); });
// All site content lives here. Edit freely.
window.DATA = {
  toolkit: ["Rhino", "Grasshopper", "Revit", "AutoCAD", "Blender", "Lumion", "Stable Diffusion", "ComfyUI", "3D printing"],

  // img: board cover (or null). imgs: images fanned out in the project view. d: one-line description.
  // cats: used by the field filter.
  projects: [
    { t: "Explore Imet",        y: "Immersive media · 2026",            cats: ["Multimedia", "Installations", "Research"], img: "imet-1-800.webp",
      d: "A lost Delta city, reimagined with its community and shown in a 360° dome.", imgs: ["imet-1-800.webp", "imet-2-800.webp", "imet-3-800.webp"] },
    { t: "Bahrain Pavilion",    y: "Competition · Venice Biennale 2025", cats: ["Architecture", "Research"],                img: "bahrain-pavilion-1-800.webp",
      d: "Cool Migrations: adapting traditional cooling to a warming world.", imgs: ["bahrain-pavilion-1-800.webp", "bahrain-pavilion-2-800.webp", "bahrain-pavilion-3-800.webp"] },
    { t: "The Bauhausifier",    y: "Installation · 2025",               cats: ["Installations", "Multimedia"],             img: "bauhausifier-1-800.webp",
      d: "Strike a pose and get Bauhaus architecture, generated live.", imgs: ["bauhausifier-1-800.webp", "bauhausifier-2-800.webp", "bauhausifier-3-800.webp"] },
    { t: "AI Memory Box",       y: "Installation · 2026",               cats: ["Installations", "Research"],               img: null,
      d: "A mirror of how a memory felt, generated on a local model.", imgs: [] },
    { t: "Holodeck Dessau",     y: "VR · 2025",                         cats: ["Multimedia", "Architecture"],              img: "holodeck-dessau-1-800.webp",
      d: "A restored mosque and a giant fridge, both explored in VR.", imgs: ["holodeck-dessau-1-800.webp", "holodeck-dessau-2-800.webp", "holodeck-dessau-3-800.webp"] },
    { t: "DESSCOVER",           y: "Studio project · 2025",             cats: ["Multimedia", "Graphic Design"],            img: "desscover-1-800.webp",
      d: "A projection-mapped game that rediscovers five lost places in Dessau.", imgs: ["desscover-1-800.webp", "desscover-2-800.webp", "desscover-3-800.webp"] },
    { t: "Biomorphic Shell",    y: "Studio project · 2025",             cats: ["Architecture", "Installations"],           img: "biomorphic-shell-1-800.webp",
      d: "A fungi-inspired lattice that grows around a tree, 3D-printed in bio-material.", imgs: ["biomorphic-shell-1-800.webp", "biomorphic-shell-2-800.webp", "biomorphic-shell-3-800.webp"] },
    { t: "Parametric Pottery",  y: "Course project · 2025",             cats: ["Installations"],                           img: "parametric-pottery-1-800.webp",
      d: "Grasshopper-driven vessels, printed in porcelain.", imgs: ["parametric-pottery-1-800.webp", "parametric-pottery-2-800.webp", "parametric-pottery-3-800.webp"] },
    { t: "EONS",                y: "Course project · 2024",             cats: ["Architecture", "Installations"],           img: "eons-1-800.webp",
      d: "A modular node system, from Islamic geometry to 3D-printed joints.", imgs: ["eons-1-800.webp", "eons-2-800.webp", "eons-3-800.webp"] },
    { t: "The Fine Line",       y: "Photography · 2024",                cats: ["Multimedia"],                              img: "fine-line-1-800.webp",
      d: "One border ceremony, told in a photo series.", imgs: ["fine-line-1-800.webp", "fine-line-2-800.webp", "fine-line-3-800.webp"] },
    { t: "Murrine",             y: "Educational center · 2024",         cats: ["Architecture", "Research"],                img: "cover-murrine-800.webp",
      d: "A garden that grows like a Venetian salt marsh, with Zaha Hadid Architects’ studio.", imgs: ["cover-murrine-800.webp", "pdf-murrine-1-800.webp", "pdf-murrine-2-800.webp"] },
    { t: "New Hope",            y: "Architecture thesis · 2021",        cats: ["Architecture", "Research"],                img: "cover-new-hope-800.webp",
      d: "A homeless center in Cairo, from shelter to a job, built from earth blocks.", imgs: ["cover-new-hope-800.webp", "pdf-new-hope-1-800.webp", "pdf-new-hope-2-800.webp"] },
    { t: "Sakhir Oasis",        y: "Botanical garden · 2020",           cats: ["Architecture"],                            img: "cover-sakhir-oasis-800.webp",
      d: "A botanical garden with a voronoi skin, inspired by living plant cells.", imgs: ["cover-sakhir-oasis-800.webp", "pdf-sakhir-oasis-1-800.webp", "pdf-sakhir-oasis-2-800.webp"] },
    { t: "Mosque of Unity",     y: "Islamic center · 2018",             cats: ["Architecture"],                            img: "cover-mosque-of-unity-800.webp",
      d: "A mosque, school and events hall tied together by one rectangular geometry.", imgs: ["cover-mosque-of-unity-800.webp", "pdf-mosque-of-unity-1-800.webp", "pdf-mosque-of-unity-2-800.webp"] },
  ],

  experience: [
    ["May — Sep 2025",       "Multimedia Designer",           "Compredict GmbH",                       "Darmstadt, DE"],
    ["Dec 2024 — Mar 2025",  "Assistant",                     "Materiability Research Group",          "Dessau, DE"],
    ["Jun — Jul 2024",       "Trainee Architect",             "Zaha Hadid Architects, Venice Studio",  "Venice, IT"],
    ["Aug 2023 — May 2024",  "Art Director",                  "Space Studio",                          "Manama, BH"],
    ["Feb — Jul 2023",       "Design & Sales Consultant",     "Chughtaiz Entreprise",                  "Lahore, PK"],
    ["Dec 2021 — Dec 2022",  "Architect & Interior Designer", "Wayout Interiors",                      "Cairo, EG"],
    ["Apr — Sep 2021",       "Intern Architect",              "Planera Interiors",                     "Manama, BH"],
  ],

  research: [
    { k: "Master's thesis · published", t: "Human-AI co-design for lost ancient cities", d: "Anhalt University, Bauhaus Dessau." },
    { k: "Research collective",         t: "LOCAI",                                       d: "Lab of Creative/Critical AI. Co-founder." },
    { k: "Under review",                t: "Four papers",                                 d: "Submitted, currently in peer review." },
    { k: "Award",                       t: "Find Us at The Park",                         d: "WEF Innovation Award · 2025." },
  ],

  // Playground: the isometric studio. Each station lists project titles (must match projects[].t above);
  // "research" pulls the research list instead.
  playground: [
    { n: "00", name: "Research",            station: "holo",    projects: "research" },
    { n: "01", name: "Architecture",        station: "table",   projects: ["Bahrain Pavilion", "Murrine", "New Hope", "Sakhir Oasis", "Mosque of Unity"] },
    { n: "02", name: "Immersive media",     station: "dome",    projects: ["Explore Imet", "Holodeck Dessau", "DESSCOVER", "The Fine Line"] },
    { n: "03", name: "Digital fabrication", station: "printer", projects: ["Biomorphic Shell", "Parametric Pottery", "EONS"] },
    { n: "04", name: "AI installations",    station: "screens", projects: ["The Bauhausifier", "AI Memory Box"] },
  ],

  // Scroll universes on home, one per channel: 01 shapes -> design, 02 points -> research,
  // 03 plans that think -> architecture, 04 FIELD (no channel picked) -> the multiverse.
  // Each has three stops along the scroll; "open" is a project title (opens the project),
  // a page hash, or "uni:N" to step into universe N.
  universes: [
    { name: "Architecture", stops: [
      { k: "Venice Biennale · 2025", t: "Bahrain Pavilion", d: "Cool Migrations: adapting traditional cooling to a warming world.", open: "Bahrain Pavilion" },
      { k: "Educational center · 2024", t: "Murrine", d: "A garden that grows like a Venetian salt marsh, with Zaha Hadid Architects' studio.", open: "Murrine" },
      { k: "Architecture thesis · 2021", t: "New Hope", d: "A homeless center in Cairo, from shelter to a job, built from earth blocks.", open: "New Hope" },
    ] },
    { name: "Design", stops: [
      { k: "Installation · 2025", t: "The Bauhausifier", d: "Strike a pose and get Bauhaus architecture, generated live.", open: "The Bauhausifier" },
      { k: "Studio project · 2025", t: "DESSCOVER", d: "A projection-mapped game that rediscovers five lost places in Dessau.", open: "DESSCOVER" },
      { k: "Course project · 2025", t: "Parametric Pottery", d: "Grasshopper-driven vessels, printed in porcelain.", open: "Parametric Pottery" },
    ] },
    { name: "Research", stops: [
      { k: "N° 01 · Master's thesis · published", t: "Human-AI co-design for lost ancient cities", d: "Anhalt University, Bauhaus Dessau. Explore Imet rebuilds a lost Delta city with its community. Four papers in peer review.", open: "Explore Imet" },
      { k: "N° 02 · Installation · 2026", t: "AI Memory Box", d: "A mirror of how a memory felt, generated on a local model. Shown with a talk at Irrationality and the Age of AI.", open: "AI Memory Box" },
      { k: "N° 03 · Research collective", t: "LOCAI", d: "Co-founder of the Lab of Creative/Critical AI. WEF Innovation Award 2025 for Find Us at The Park.", open: "#about" },
    ] },
    { name: "Multiverse", stops: [
      { k: "U-01 · plans that think", t: "Architecture", d: "A night canyon of towers: Bahrain Pavilion, Murrine and New Hope.", open: "uni:0" },
      { k: "U-02 · shapes", t: "Design", d: "A red globe of linked forms: the Bauhausifier, DESSCOVER and Parametric Pottery.", open: "uni:1" },
      { k: "U-03 · points", t: "Research", d: "A point cloud on a gyroid: the thesis, AI Memory Box and LOCAI.", open: "uni:2" },
    ] },
  ],

  // Lab grid. size: "w" wide, "t" tall, "" normal.
  lab: [
    { img: "imet-4-800.webp",             cap: "Explore Imet",       size: "w" },
    { img: "bauhausifier-3-800.webp",     cap: "Bauhausifier",       size: "t" },
    { img: "holodeck-dessau-3-800.webp",  cap: "Holodeck Dessau",    size: "" },
    { img: "biomorphic-shell-1-800.webp", cap: "Biomorphic Shell",   size: "" },
    { img: "parametric-pottery-1-800.webp", cap: "Pottery",          size: "t" },
    { img: "eons-1-800.webp",             cap: "EONS",               size: "w" },
    { img: "bahrain-pavilion-1-800.webp", cap: "Bahrain Pavilion",   size: "" },
    { img: "fine-line-1-800.webp",        cap: "The Fine Line",      size: "w" },
    { img: "desscover-1-800.webp",        cap: "DESSCOVER",          size: "" },
  ],
};

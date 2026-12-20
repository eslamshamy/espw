#!/usr/bin/env node
/* Browser smoke tests: serves the built site (dist/) and checks, in a real headless Chrome, the things that must never break.

     node tools/smoke.js              run everything against dist/   (build first:  python3 tools/build.py)
     node tools/smoke.js --only form  run just the checks whose name contains "form"
     node tools/smoke.js --dist dist-v6    test another folder
     node tools/smoke.js --clean-urls serve addresses the way Cloudflare Pages does (without .html)

   Needs Chrome installed (it is driven with puppeteer-core, nothing is downloaded). Exit code 1 if anything fails.
   Missing project images / the CV file are reported as warnings, not failures: python3 tools/check.py already lists those content gaps. */
const http = require('http'), fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const root = path.resolve(__dirname, '..', arg('--dist') || 'dist'), only = arg('--only');
const V4 = /dist-v4$/.test(root);   /* v4: a card-style home (after eslamtst.carrd.co): a glass bar and one panel at a time (#about, #work, #contact), on v3's content */
const V3 = V4 || /dist-v3$/.test(root);   /* v3 moved the universes into the Explore section and dropped the sheet switch; v4 keeps both */
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => fs.existsSync(p));
if (!CHROME) { console.error('Chrome not found. Set CHROME=/path/to/chrome'); process.exit(2); }
if (!fs.existsSync(path.join(root, 'index.html'))) { console.error('No index.html in ' + root + ' (run python3 tools/build.py first)'); process.exit(2); }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain', '.bin': 'application/octet-stream' };
const CLEAN = process.argv.includes('--clean-urls');   // behave like Cloudflare Pages: /x.html -> /x (308), /dir -> /dir/, and /x serves x.html
const srv = http.createServer((req, res) => { const [rawPath, query] = req.url.split('?'); let p = decodeURIComponent(rawPath); const qs = query ? '?' + query : '';
  if (CLEAN) { const go = to => { res.writeHead(308, { location: to + qs }); res.end(); };
    if (p.endsWith('/index.html')) return go(p.slice(0, -'index.html'.length)); if (p.endsWith('.html')) return go(p.slice(0, -5));
    if (!path.extname(p) && !p.endsWith('/')) { const d = path.join(root, p); if (fs.existsSync(d) && fs.statSync(d).isDirectory() && fs.existsSync(path.join(d, 'index.html'))) return go(p + '/'); if (fs.existsSync(d + '.html')) p += '.html'; } }
  if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404, { 'content-type': 'text/html' }); return fs.existsSync(path.join(root, '404.html')) ? fs.createReadStream(path.join(root, '404.html')).pipe(res) : res.end('not found'); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = [], warnings = new Set(); let browser, base;
const ok = (c, msg) => { if (!c) throw new Error(msg); };
const live = new Set();   /* browser contexts still open: a failing test leaves its pages behind, and their animations slow every later test */
const test = async (name, fn) => { if (only && !name.toLowerCase().includes(only.toLowerCase())) return; const t = Date.now();
  try { await fn(); results.push([true, name]); console.log('  PASS  ' + name + '  (' + ((Date.now() - t) / 1000).toFixed(1) + 's)'); }
  catch (e) { results.push([false, name, e.message]); console.log('  FAIL  ' + name + '\n        ' + e.message.split('\n')[0]); }
  for (const c of live) await c.close().catch(() => {}); live.clear(); };
/* a fresh page: collects errors and failed requests */
const NF = '/no-such-page/x?y=1';
const open = async (url, { w = 1280, h = 800, mobile = false, ls = {}, expect404 = false } = {}) => {
  const ctx = await browser.createBrowserContext(); live.add(ctx); const page = await ctx.newPage(); await page.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  page.problems = []; page.ctx = ctx; await page.evaluateOnNewDocument(o => { for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); }, ls);
  page.on('pageerror', e => page.problems.push('page error: ' + e.message.split('\n')[0]));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) page.problems.push('console error: ' + m.text().slice(0, 140)); });
  page.on('response', r => { if (r.status() >= 400) { const u = r.url().replace(base, ''); if (expect404 && r.url() === base + url) return; if (/^\/(img\/|assets\/Eslam-ElShamy-CV)/.test(u)) warnings.add(r.status() + ' ' + u); else page.problems.push(r.status() + ' ' + u); } });
  await page.goto(base + url, { waitUntil: 'load' }); await page.waitForFunction(() => document.body && !document.body.classList.contains('loading'), { timeout: 30000 }).catch(() => {}); await sleep(600); return page; };
const done = async page => { const p = page.problems.slice(); live.delete(page.ctx); await page.ctx.close(); return p; };
const answer = async page => { await sleep(1600); };   /* the site opens straight on the intro now; this just lets it settle */
const accent = page => page.evaluate(() => document.body.dataset.accent);
const waitFor = (page, fn, arg, ms = 8000) => page.waitForFunction(fn, { timeout: ms }, arg);
const SLUG = (fs.readdirSync(path.join(root, 'blog')).filter(d => fs.existsSync(path.join(root, 'blog', d, 'index.html')))[0]) || '';

(async () => {
  await new Promise(r => srv.listen(0, r)); base = 'http://localhost:' + srv.address().port;
  browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
  console.log('Smoke tests on ' + path.relative(process.cwd(), root) + '  (' + (await browser.version()) + ')\n');

  const PAGES = ['/', '/ar/', '/work.html', '/ar/work.html', '/work/imet/', '/ar/work/bahrain-pavilion/', SLUG && '/blog/' + SLUG + '/', NF].filter(Boolean);
  for (const u of PAGES) await test('page loads cleanly: ' + u, async () => { const p = await open(u, { expect404: u === NF }); const bad = await done(p); ok(!bad.length, bad.join(' | ')); });

  await test('every page has CSP, one h1, a language, alt text, and no inline scripts', async () => { for (const u of PAGES) { const p = await open(u, { expect404: u === NF });
    const r = await p.evaluate(() => ({ csp: !!document.querySelector('meta[http-equiv="Content-Security-Policy"]'), h1: document.querySelectorAll('h1').length, lang: document.documentElement.lang, noAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length,
      inline: [...document.scripts].filter(s => !s.src && s.type !== 'application/ld+json').length, nameless: [...document.querySelectorAll('button, a[href]')].filter(e => !(e.textContent.trim() || e.getAttribute('aria-label') || e.title)).length }));
    live.delete(p.ctx); await p.ctx.close(); ok(r.csp && r.h1 === 1 && r.lang && !r.noAlt && !r.inline && !r.nameless, u + ' ' + JSON.stringify(r)); } });

  await test('404 page: says "Page not found", offers Home and "Send me a message", a point cloud of dots spells 404, can be gathered and returns', async () => { const p = await open(NF, { expect404: true });
    ok(/^Page not found/.test(await p.title()), 'title: ' + await p.title()); ok(/page\s+not\s+found/i.test(await p.$eval('h1', e => e.textContent)), 'no heading'); ok(!(await p.$('#path, #homeBtn')), 'the extra address line or top-right button is still there');
    const L = await p.$$eval('#links a', as => as.map(a => a.textContent.trim() + ' > ' + a.getAttribute('href'))); ok(L.length === 2 && /^Home/.test(L[0]) && /^Send me a message > \/#contact$/.test(L[1]), 'links: ' + L.join(' | '));
    await sleep(2500); const lit = () => p.evaluate(() => { const cv = document.getElementById('cloud'), x = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < x.length; i += 4) if (x[i]) n++; return n; });
    const n1 = await lit(); ok(n1 > 2000, 'the dots are not drawn: ' + n1);
    const box = await p.evaluate(() => { const w = innerWidth, h = innerHeight; return { x: w * .72, y: h * .5 }; }); const sc = () => p.evaluate(() => { const cv = document.getElementById('cloud'), x = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, w = cv.width; let n = 0, sx = 0; for (let i = 3; i < x.length; i += 4) if (x[i]) { n++; sx += ((i - 3) / 4) % w; } return n ? sx / n : 0; });
    await p.mouse.move(box.x, box.y); await p.mouse.down(); for (let i = 0; i < 25; i++) { await p.mouse.move(box.x + (i % 5) * 4, box.y + i * 2); await sleep(30); } const mid = await p.evaluate(() => { const cv = document.getElementById('cloud'), x = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < x.length; i += 4) if (x[i]) n++; return n; });
    await p.mouse.up(); await p.mouse.move(5, 5); await sleep(2500); const n2 = await lit(); ok(Math.abs(n2 - n1) / n1 < .15, 'the dots did not find their way back: ' + n1 + ' -> ' + n2 + ' (pulled: ' + mid + ')');
    await done(p); const q = await open(NF, { expect404: true, ls: { lang: 'ar' } }); ok(await q.evaluate(() => document.documentElement.dir === 'rtl' && document.querySelector('h1').textContent.includes('\u0627\u0644\u0635\u0641\u062d\u0629')), 'Arabic version'); const bad = await done(q); ok(!bad.length, bad.join(' | ')); });

  if (V4) await test('addresses open their panel (#about, #work, #contact); #experience moves to the about page; #blog/name opens the article page', async () => {
    for (const id of ['about', 'work', 'contact']) { const p = await open('/#' + id); await waitFor(p, id => !document.getElementById(id).hidden && document.querySelector('.cr-nav [aria-current]')?.dataset.p === id, id);
      ok(await p.evaluate(() => ['about', 'work', 'contact'].filter(x => !document.getElementById(x).hidden).length === 1), 'more than one panel open'); const bad = await done(p); ok(!bad.length, id + ': ' + bad.join(' | ')); }
    const q = await open('/#experience'); await waitFor(q, () => location.pathname === '/about.html' && location.hash === '#experience', null, 10000); await done(q);
    if (SLUG) { const r = await open('/#blog/' + SLUG); await waitFor(r, s => location.pathname === '/blog/' + s + '/', SLUG, 10000); await done(r); } });
  else await test('links to a section open the home page at that section', async () => { const p = await open('/#experience'); await sleep(2500); const r = await p.evaluate(() => [Math.round(scrollY), Math.round(document.getElementById('experience').getBoundingClientRect().top + scrollY)]); ok(Math.abs(r[0] - r[1]) < 140 && r[0] > 500, 'scrolled to ' + r[0] + ', experience starts at ' + r[1]); await done(p); });

  if (V4) await test('home: the dot cloud, the Latest work card, the bar with the name, four pills and the small buttons; no panel open', async () => { const p = await open('/'); await waitFor(p, () => document.body.classList.contains('ready')); await sleep(800);
    const r = await p.evaluate(() => ({ dots: (c => c && c.width > 0 && c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v > 0))(document.getElementById('pts')), chip: document.querySelector('.work-chip .wc-title').textContent.trim(), chipHref: document.querySelector('.work-chip').getAttribute('href'), name: document.querySelector('.cr-name').textContent.trim(), pills: [...document.querySelectorAll('.cr-nav .cr-pill')].map(a => a.getAttribute('href')).join(' '),
      icons: document.querySelectorAll('.cr-icons .cr-ico, .cr-icons #search').length, open: ['about', 'work', 'contact'].filter(x => !document.getElementById(x).hidden).length,
      bar: getComputedStyle(document.querySelector('.cr-bar')).backgroundColor, font: getComputedStyle(document.querySelector('.cr-name')).fontFamily }));
    ok(r.dots && r.chip.length > 0 && /^work\/|work.html/.test(r.chipHref) && /eslam/i.test(r.name) && r.pills === '#home #about #work #contact' && r.icons >= 6 && r.open === 0 && r.bar !== 'rgba(0, 0, 0, 0)' && /Sora/.test(r.font), JSON.stringify(r));
    await p.click('.cr-nav [data-p=about]'); await waitFor(p, () => !document.getElementById('about').hidden && document.getElementById('bio').textContent.length > 100);
    await p.click('.cr-nav [data-p=home]'); await waitFor(p, () => document.getElementById('about').hidden); const bad = await done(p); ok(!bad.length, bad.join(' | ')); });
  else await test('intro: the site opens straight on the intro, with no question screen', async () => { const p = await open('/'); ok(!(await p.$('#pre')), 'a question screen exists'); ok(await p.evaluate(() => document.body.classList.contains('ready')), 'not ready'); await sleep(1200); ok(await p.evaluate(() => !!document.querySelector('#hero') && document.getElementById('pts').width > 0), 'no intro'); ok((await done(p)).length === 0, 'errors'); });

  if (V4) await test('work filter: All, Architecture, Design, Research change the gallery and are remembered; hovering a picture names it', async () => { const p = await open('/#work'); await sleep(800);
    ok((await p.$$('.cr-filter [data-w]')).length === 4, 'expected four filters'); ok((await p.$$('#gal .cr-th')).length === 6, 'expected six pictures');
    const first = () => p.evaluate(() => document.querySelector('#gal .cr-th').getAttribute('href')); const a = await first();
    await p.click('.cr-filter [data-w=architecture]'); await waitFor(p, () => document.body.dataset.accent === 'architecture'); await sleep(500);
    ok(await p.evaluate(() => localStorage.getItem('for') === 'architecture'), 'not remembered'); ok(a !== await first(), 'the gallery did not change');
    await p.hover('#gal .cr-th:nth-child(2)'); await sleep(200); ok(await p.evaluate(() => document.getElementById('cap').textContent === document.querySelector('#gal .cr-th:nth-child(2)').dataset.t), 'no caption');
    await p.click('.cr-filter [data-w=all]'); await waitFor(p, () => document.body.dataset.accent === 'all'); const bad = await done(p); ok(!bad.length, bad.join(' | ')); });
  else await test('universe switch: dots, click, keys 1-4, and the keys can be turned off', async () => { const p = await open('/'); await answer(p);
    ok((await p.$$(V3 ? '#explore .ex-uni button' : '#uniSw button')).length === (V3 ? 3 : 4), 'expected the universe buttons');
    await p.evaluate(v3 => document.querySelector((v3 ? '#explore' : '#uniSw') + ' [data-w=architecture]').click(), V3); await waitFor(p, () => document.body.dataset.accent === 'architecture');
    await sleep(1200); await p.keyboard.press('3'); await waitFor(p, () => document.body.dataset.accent === 'design'); await sleep(1200); await p.keyboard.press('1'); await waitFor(p, () => document.body.dataset.accent === 'all'); await sleep(1200);
    await p.evaluate(() => { document.getElementById('menuBtn').click(); }); await sleep(900); await p.evaluate(() => document.getElementById('keysBtn').click()); ok(/off/i.test(await p.$eval('#keysBtn', e => e.textContent)), 'switch did not read off');
    await p.keyboard.press('Escape'); await sleep(900); await p.keyboard.press('2'); await sleep(1800); ok((await accent(p)) === 'all', 'key 2 still switched while shortcuts are off');
    await p.evaluate(() => { document.getElementById('menuBtn').click(); }); await sleep(700); await p.evaluate(() => document.getElementById('keysBtn').click()); await p.keyboard.press('Escape'); await sleep(900); await p.keyboard.press('2'); await waitFor(p, () => document.body.dataset.accent === 'architecture');
    const bad = await done(p); ok(!bad.length, bad.join(' | ')); });

  if (V4) await test('inner pages: the small glass bar links home, about, work and contact, marks the current page and keeps the language', async () => {
    const p = await open('/work.html'); const L = await p.$$eval('.cr-dock a', as => as.map(a => new URL(a.href).pathname + new URL(a.href).hash));
    ok(L.includes('/about.html') && L.includes('/work.html') && L.includes('/#contact'), 'dock: ' + L.join(' ')); ok(await p.$eval('.cr-dock [aria-current=page]', a => /work\.html$/.test(a.getAttribute('href'))), 'work not marked'); await done(p);
    const q = await open('/ar/about.html'); const r = await q.evaluate(() => { const c = document.querySelector('.cr-dock [aria-current=page]'); return { cur: c ? c.getAttribute('href') : '', paths: [...document.querySelectorAll('.cr-dock a')].map(a => new URL(a.href).pathname) }; });
    ok(/about\.html$/.test(r.cur) && r.paths.every(h => h.startsWith('/ar/')), 'Arabic about dock: ' + JSON.stringify(r)); const bad = await done(q); ok(!bad.length, bad.join(' | ')); });
  else await test('arrows move between sections (and back)', async () => { const p = await open('/'); await answer(p); const top = () => p.evaluate(() => Math.round(scrollY));
    await p.keyboard.press('ArrowRight'); await waitFor(p, () => scrollY > 300, null, 12000); await sleep(2500); const y = await top(); const w = await p.evaluate(() => document.getElementById('work').offsetTop); ok(Math.abs(y - w) < 80, 'right arrow landed at ' + y + ', work starts at ' + w);
    await p.keyboard.press('ArrowLeft'); await waitFor(p, () => scrollY < 40, null, 12000); ok((await done(p)).length === 0, 'errors'); });

  await test('language switch: Arabic is right-to-left and back', async () => { const p = await open('/'); await answer(p);
    await p.evaluate(() => document.getElementById('lang').click()); await waitFor(p, () => document.documentElement.dir === 'rtl'); ok(await p.evaluate(() => document.documentElement.lang === 'ar'), 'lang not ar');
    await sleep(800); await p.evaluate(() => document.getElementById('lang').click()); await waitFor(p, () => document.documentElement.dir === 'ltr'); const bad = await done(p); ok(!bad.length, bad.join(' | ')); });

  if (!V3) await test('sheet colour toggles', async () => { const p = await open('/'); await answer(p); await p.evaluate(() => document.getElementById('theme').click()); await waitFor(p, () => document.documentElement.classList.contains('blue')); ok((await done(p)).length === 0, 'errors'); });
  else await test('recruiter view: opens from the header and from its link, Escape closes', async () => { const p = await open('/'); await answer(p); await p.click('#recBtn'); await waitFor(p, () => !document.getElementById('brief').hidden);
    ok((await p.$$('#brief .bf-cases a')).length === 3, 'expected three cases'); await p.keyboard.press('Escape'); await waitFor(p, () => document.getElementById('brief').hidden);
    const q = await open('/?view=recruiter'); await waitFor(q, () => !document.getElementById('brief').hidden); ok((await done(p)).length === 0 && (await done(q)).length === 0, 'errors'); });

  if (!V4) await test('info bubble shows on hover', async () => { const p = await open('/'); await answer(p); await p.hover('#lang'); await waitFor(p, () => document.getElementById('tip').classList.contains('on')); ok(/arabic/i.test(await p.$eval('#tip', e => e.textContent)), 'wrong text'); await done(p); });

  await test('contact form: bad email is refused, the trap field is silent, nothing navigates', async () => { const p = await open(V4 ? '/#contact' : '/'); await answer(p); await p.evaluate(() => document.getElementById('contact').scrollIntoView()); await sleep(1200);
    const url0 = p.url(); await p.type('#form [name=message]', 'Hello there'); await p.type('#form [name=email]', 'not-an-email'); await p.evaluate(() => document.getElementById('form').requestSubmit());
    await waitFor(p, () => /email/i.test(document.querySelector('#send span').textContent)); await sleep(500);
    await p.evaluate(() => { const f = document.getElementById('form'); f.email.value = ''; f._gotcha.value = 'bot'; f.requestSubmit(); }); await waitFor(p, () => /thank/i.test(document.querySelector('#send span').textContent)); ok(p.url() === url0, 'page navigated'); await done(p); });

  if (!V4) await test('blog: a booklet opens the reader and Escape closes it', async () => { const p = await open('/'); await answer(p); await p.evaluate(() => document.getElementById('blog').scrollIntoView()); await sleep(1500);
    await p.evaluate(() => document.querySelector('#blog .bk').click()); await waitFor(p, () => !document.getElementById('rd').hidden); ok(await p.$eval('#rd h1', e => e.textContent.trim().length > 2), 'empty title');
    const open1 = new URL(p.url()).pathname; ok(/^\/blog\/[^/]+\/$/.test(open1) && !p.url().includes('#blog/'), 'the address while reading: ' + p.url()); ok(await p.evaluate(() => new URL(document.baseURI).pathname === '/'), 'relative addresses follow the address bar');
    await p.keyboard.press('Escape'); await waitFor(p, () => document.getElementById('rd').hidden); ok(new URL(p.url()).pathname === '/' && new URL(p.url()).hash === '#blog', 'after closing: ' + p.url()); ok((await done(p)).length === 0, 'errors'); });

  if (!V4) await test('blog addresses: an old #blog/name link still opens the post, and Arabic uses /ar/blog/name/', async () => {
    const p = await open('/#blog/' + SLUG); await waitFor(p, () => !document.getElementById('rd').hidden, null, 20000); ok(new URL(p.url()).pathname === '/blog/' + SLUG + '/', 'old link: ' + p.url()); ok((await done(p)).length === 0, 'errors');
    const q = await open('/ar/'); await q.evaluate(() => document.getElementById('blog').scrollIntoView()); await sleep(1500); await q.evaluate(() => document.querySelector('#blog .bk').click()); await waitFor(q, () => !document.getElementById('rd').hidden);
    ok(/^\/ar\/blog\/[^/]+\/$/.test(new URL(q.url()).pathname), 'Arabic address: ' + q.url()); const bad = await done(q); ok(!bad.length, bad.join(' | ')); });

  await test('share menu: projects and articles offer LinkedIn, X, WhatsApp, Facebook, e-mail and copy link', async () => {
    const menu = async p => p.evaluate(() => [...document.querySelectorAll('.sh-pop a, .sh-pop button')].map(e => e.textContent.trim() + '|' + (e.href || '')));
    const p = await open('/work/imet/'); await p.click('#csShare'); await sleep(300); const m = await menu(p);
    ok(m.length === 6 && m[0].startsWith('LinkedIn|https://www.linkedin.com/sharing/share-offsite/?url=') && decodeURIComponent(m[0]).includes('/work/imet/'), 'project menu: ' + m.join(' ; '));
    await p.keyboard.press('Escape'); await sleep(200); ok(!(await p.$('.sh-pop')), 'menu did not close'); ok((await done(p)).length === 0, 'errors');
    const q = await open('/blog/' + SLUG + '/'); await done(q); if (V4) return;
    const r = await open('/#blog/' + SLUG); await waitFor(r, () => !document.getElementById('rd').hidden, null, 20000); await r.click('#rdShare'); await sleep(300); const n = await menu(r);
    ok(n.length === 6 && decodeURIComponent(n[0]).includes('/blog/' + SLUG + '/'), 'article menu: ' + n.join(' ; ')); ok((await done(r)).length === 0, 'errors'); });

  await test('loading screen: plays on the first visit only, not when coming back from a project', async () => {
    const p = await open('/', {}); ok(await p.evaluate(() => sessionStorage.getItem('seen') === '1'), 'the visit was not remembered');
    await p.goto(base + '/work/imet/', { waitUntil: 'load' }); await p.goto(base + '/', { waitUntil: 'load' }); await sleep(400);
    if (V4) { await waitFor(p, () => document.body.classList.contains('ready')); ok(await p.evaluate(() => document.documentElement.classList.contains('seen') && !document.querySelector('.hload, #loader')), 'a loading screen came back'); }
    else ok(await p.evaluate(() => document.documentElement.classList.contains('seen') && document.body.classList.contains('ready') && getComputedStyle(document.getElementById('loader')).display === 'none'), 'the loading screen played again'); await done(p); });

  await test('search: finds projects, sections and Arabic text; Enter opens; Esc closes; "/" and Ctrl+E open it', async () => {
    const p = await open('/'); await p.keyboard.press('/'); await waitFor(p, () => !document.getElementById('srch').hidden); await p.keyboard.type('imet'); await sleep(500);
    const r = await p.evaluate(() => [...document.querySelectorAll('#srch .sr-it')].map(a => a.getAttribute('href')));
    ok(r.includes('/work/imet/'), 'no imet project: ' + r.join(' '));
    await p.keyboard.press('Escape'); await waitFor(p, () => document.getElementById('srch').hidden);
    await p.keyboard.down('Control'); await p.keyboard.press('e'); await p.keyboard.up('Control'); await waitFor(p, () => !document.getElementById('srch').hidden);
    await p.keyboard.type('experience'); await sleep(400); ok(await p.evaluate(() => [...document.querySelectorAll('#srch .sr-it')].some(a => a.getAttribute('href') === '/about.html#experience')), 'no experience section');
    await p.keyboard.press('Escape'); ok((await done(p)).length === 0, 'errors');
    const q = await open('/ar/'); await q.click(V4 ? '#search' : '#vnav .vnav-search'); await waitFor(q, () => !document.getElementById('srch').hidden); await q.keyboard.type('إيمت'); await sleep(500);
    ok(await q.evaluate(() => [...document.querySelectorAll('#srch .sr-it')].some(a => a.getAttribute('href') === '/ar/work/imet/')), 'Arabic search found nothing');
    await q.keyboard.press('Enter'); await waitFor(q, () => /\/ar\/work\/imet\//.test(location.pathname), null, 15000); ok((await done(q)).length === 0, 'errors'); });

  await test('playground: opens, the writer types, the canvas adds forms, the 3310 shows', async () => { const p = await open('/'); await answer(p); await p.evaluate(() => document.getElementById('pgTab').click()); await waitFor(p, () => document.body.classList.contains('pg'));
    await p.type('.pg-in', 'hi'); await sleep(900); ok(/^\d+\s/.test(await p.$eval('#pgHud', e => e.textContent)), 'writer hud: ' + await p.$eval('#pgHud', e => e.textContent));
    await p.evaluate(() => document.querySelectorAll('#pgTabs button')[1].click()); await sleep(900); const n0 = parseInt(await p.$eval('#pgHud', e => e.textContent));
    await p.evaluate(() => [...document.querySelectorAll('.pg-btn')].find(b => /add a form/i.test(b.textContent)).click()); await sleep(600); ok(parseInt(await p.$eval('#pgHud', e => e.textContent)) === n0 + 1, 'form not added');
    await p.evaluate(() => document.querySelector('#pgVer [data-v="2"]').click()); await sleep(2500); ok(await p.$eval('#pgPK', e => !e.hidden), '3310 canvas hidden');
    await p.keyboard.press('Escape'); await waitFor(p, () => !document.body.classList.contains('pg')); const bad = await done(p); ok(!bad.length, bad.join(' | ')); });

  await test('projects page lists everything and the filters work', async () => { const p = await open('/work.html'); const n = (await p.$$('.pc-frame')).length; ok(n >= 20, 'only ' + n + ' projects');
    await p.evaluate(() => document.querySelector('#filters button:nth-child(2)').click()); await sleep(1200); const shown = await p.evaluate(() => document.querySelectorAll('.pc:not([hidden]) .pc-frame').length); ok(shown > 0 && shown < n + 1, 'filter shows ' + shown); await done(p); });

  await test('case study: title, pictures and the share link', async () => { const p = await open('/work/imet/'); ok(await p.$eval('h1', e => e.textContent.trim().length > 5), 'no title'); ok((await p.$$('#cs img')).length > 3, 'few images'); ok(await p.$('#csShare'), 'no share button');
    ok(await p.evaluate(() => /\/work\/imet\//.test(document.querySelector('link[rel=canonical]').href)), 'canonical'); ok((await done(p)).length === 0, 'errors'); });

  for (const u of ['/', '/work.html', '/work/imet/', '/ar/']) await test('phone width: no sideways scrolling on ' + u, async () => { const p = await open(u, { w: 390, h: 844, mobile: true }); await answer(p);
    for (const f of [0, .3, .6, 1]) { await p.evaluate(f => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), f); await sleep(500); const r = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(r[0] <= r[1], 'page is ' + r[0] + ' px wide in a ' + r[1] + ' px screen'); } await done(p); });

  if (V4) await test('phone: the bar stacks its pills, and a pill opens its panel above the bar', async () => { const p = await open('/', { w: 390, h: 844, mobile: true }); await answer(p);
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('.cr-nav')).flexDirection === 'column'), 'pills are not stacked'); await p.click('.cr-nav [data-p=work]');
    await waitFor(p, () => { const w = document.getElementById('work'), b = document.querySelector('.cr-bar'); return !w.hidden && w.getBoundingClientRect().bottom <= b.getBoundingClientRect().top + 1; }); const bad = await done(p); ok(!bad.length, bad.join(' | ')); });
  else await test('phone menu has the universe row and the shortcuts switch', async () => { const p = await open('/', { w: 390, h: 844, mobile: true }); await answer(p); await p.evaluate(() => document.getElementById('menuBtn').click()); await sleep(1000);
    if (V3) ok(await p.$('#menu .menu-rec'), 'no recruiter view in the menu'); else ok((await p.$$('#menuUni button')).length === 4, 'expected 4 universe buttons'); ok(await p.$('#keysBtn'), 'no shortcuts switch'); await done(p); });

  await browser.close(); srv.close();
  const fails = results.filter(r => !r[0]);
  if (warnings.size) console.log('\n  warnings (content gaps, see tools/check.py):\n    ' + [...warnings].join('\n    '));
  console.log('\n' + (results.length - fails.length) + ' passed, ' + fails.length + ' failed'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('smoke tests crashed:', e); process.exit(2); });

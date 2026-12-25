#!/usr/bin/env python3
"""Build the site.

    python3 tools/build.py

Reads the source in  v7/  and the settings in  tools/site.config.json,  then
  1. checks the content for mistakes (tools/check.py)
  2. pulls the blog posts written in Google Docs (if "blogFeed" is set) and saves their images
  3. writes the generated pages into v7/: blog posts (blog/<slug>/), project pages (work/<id>/), their Arabic twins (ar/…),
     share pictures (og/), per-project data (cases/), small image copies (img/*-800.webp), the packed phone model,
     sitemap.xml, robots.txt, _headers
  4. writes a fast, minified copy to  dist/  with content-hashed links.  dist/ is what gets published.

Needs python3 with Pillow, node, and esbuild (cd tools && npm install, once).  See tools/CONTENT-GUIDE.md.
"""
import os, re, sys, json, gzip, shutil, hashlib, subprocess, datetime, html as H
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VER = sys.argv[sys.argv.index('--src') + 1] if '--src' in sys.argv else 'v7'   # python3 tools/build.py --src v6  builds an older copy into dist-v6/; the default (v7) builds into dist/
TITLE_EN, TITLE_AR = 'Eslam El-Shamy - Interdisciplinary Designer', 'إسلام الشامي - مصمم متعدد التخصصات'
SRC, DIST = os.path.join(ROOT, VER), os.path.join(ROOT, 'dist' if VER == 'v7' else 'dist-' + VER)
ESB = os.path.join(ROOT, 'tools', 'node_modules', '.bin', 'esbuild')
CFG = json.load(open(os.path.join(ROOT, 'tools', 'site.config.json')))
SITE = CFG['domain'].rstrip('/')
TODAY = datetime.date.today().isoformat()
sys.path.insert(0, os.path.join(ROOT, 'tools')); sys.path.insert(0, os.path.join(ROOT, 'tools', 'lib'))
import check, blogfeed, mdposts, mdprojects
try:
    from PIL import Image, ImageDraw, ImageFont, ImageOps
except ImportError:
    Image = None; print('  note     Pillow is not installed (pip3 install pillow): share pictures, small image copies and Google Docs images are skipped')

def node_json(file, expr):
    code = open(file, encoding='utf-8').read().replace('const ', 'var ')
    js = "const vm=require('vm');const c={window:{},SCENES:{}};vm.createContext(c);vm.runInContext(%s+';',c);console.log(JSON.stringify(%s))" % (json.dumps(code), expr)
    # stdin, not -e: a command-line argument over 128 KB fails on Linux (case-data.js is bigger than that)
    return json.loads(subprocess.run(['node', '-'], input=js, capture_output=True, text=True, encoding='utf-8', check=True).stdout)

# ---------------- 0. content check
problems, notes = check.run(SRC)
for m in problems: print('  PROBLEM ', m)
for m in notes: print('  note    ', m)
os.chdir(SRC)
WRITTEN = set()                                        # every generated file this run; stale ones are removed at the end
def write(path, data, mode='w'):
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    with open(path, mode) as f: f.write(data)
    WRITTEN.add(os.path.normpath(path))

# ---------------- security policy: nothing loads from outside, except the services switched on in site.config.json
origin = lambda u: '%s://%s' % (urlparse(u).scheme, urlparse(u).netloc) if u else ''
AN = CFG.get('analytics') or None
SCRIPT_X = ' ' + origin(AN['src']) if AN else ''
CONNECT_X = ''.join(' ' + o for o in dict.fromkeys(o for o in (origin(CFG.get('formEndpoint', '')), origin((AN or {}).get('connect') or (AN or {}).get('src', ''))) if o))
def csp(extra=True):
    return ("default-src 'self'; script-src 'self'%s; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'%s; "
            "media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self' mailto:; manifest-src 'self'; worker-src 'self' blob:") % ((SCRIPT_X, CONNECT_X) if extra else ('', ''))
esc = lambda s: H.escape(H.unescape(s or ''), quote=True)          # text that may already be escaped (Google Docs posts) is never escaped twice
first_sentence = lambda s: (re.match(r'^.*?[.!?؟](?=\s|$)', s) or [s])[0]
EN = lambda x: x[0] if isinstance(x, list) else (x or '')
AR = lambda x: (x[1] if len(x) > 1 else x[0]) if isinstance(x, list) else (x or '')
ldjson = lambda o: json.dumps(o, ensure_ascii=False).replace('<', '\\u003c')     # structured data can never close its own <script>
PERSON = {'@type': 'Person', 'name': 'Eslam El-Shamy', 'url': SITE + '/'}
def alternates(en_url, ar_url):
    return ('<link rel="alternate" hreflang="en" href="%s">\n<link rel="alternate" hreflang="ar" href="%s">\n<link rel="alternate" hreflang="x-default" href="%s">' % (en_url, ar_url, en_url)) if ar_url else ''

I18N = node_json('i18n.js', 'c.I18N')
if re.search(r"files: \[\], n: \d", open(os.path.join(SRC, 'about.js')).read()): problems.append('about.js: the travel photos (PHOTOS) still show empty frames; add your photos to v2/assets/photos/ and list them'); print('  PROBLEM  about.js: travel photos are still empty frames')
_ph = [v for v in I18N['en'].get('voices', []) if 'Placeholder' in ' '.join(v)]
if _ph: problems.append('i18n.js: %d testimonial(s) are still placeholders; replace them with real quotes (voices, in English and Arabic)' % len(_ph)); print('  PROBLEM  i18n.js: %d testimonial(s) are still placeholders' % len(_ph))
CASES = node_json('case-data.js', 'Object.entries(c.window.CASES_DATA.cases).map(([id,cs])=>{const h=cs.blocks.find(b=>b.type==="hero")||{};return {id,name:cs.name,img:h.img||null,k:h.k||null,p:h.p||null,h:h.h||null}})')

# Projects written in Pages CMS (content/projects/*.md): added to the hand-written ones, so they get a page, a card, search, a share picture and a sitemap entry
MDP, MDP_NOTES = mdprojects.load(os.path.join(ROOT, 'content', 'projects'), 'img/projects', Image, WRITTEN)
for m in MDP_NOTES:
    if m.startswith('PROBLEM'): problems.append(m[8:].strip())
    else: print('  ' + m)
_hand = {c['id'] for c in CASES}
MDP = [p for p in MDP if p['id'] not in _hand or print('  PROBLEM  content/projects: the address "%s" is already used by a hand-written project' % p['id'])]
for p in MDP:
    h = p['case']['blocks'][0]; CASES.append({'id': p['id'], 'name': p['case']['name'], 'img': h.get('img'), 'k': h['k'], 'p': h['p'], 'h': h['h']})

# ---------------- 1. blog posts: Google Docs feed + the posts in posts-data.js
POSTS = node_json('posts-data.js', 'c.POSTS')
for p in POSTS: p.setdefault('hasAr', True)
FEED_NOTE = 'off'
if CFG.get('blogFeed'):
    feed, FEED_NOTE = blogfeed.load(CFG['blogFeed'], os.path.join(ROOT, 'tools', '.cache'))
    if feed is not None:
        for sk in feed.get('skipped', []): print('  note     blog doc "%s" is not published: %s' % (sk.get('name'), sk.get('reason')))
        docs = blogfeed.convert(feed, 'img/blog', Image)
        for p in docs:
            if not re.match(r'^\d{4}-\d{2}-\d{2}$', p['date']): p['date'] = (p.get('updated') or TODAY)[:10]
            for b in p['body'] + (p.get('bodyAr') or []):
                if b[0] == 'img': WRITTEN.add(os.path.normpath(b[1]))
        if docs:                                            # once real posts arrive, the draft placeholders step aside
            taken = {p['slug'] for p in docs}
            POSTS = docs + [p for p in POSTS if not p.get('draft') and p['slug'] not in taken]
        FEED_NOTE = '%d post(s) from Google Docs, %s' % (len(docs), FEED_NOTE)
# Markdown posts (content/blog/*.md, written in Pages CMS): real posts, so they also push the draft placeholders aside
MD, MD_NOTES = mdposts.load(os.path.join(ROOT, 'content', 'blog'), 'img/blog', Image, WRITTEN, TODAY)
for m in MD_NOTES:
    if m.startswith('PROBLEM'): problems.append(m[8:].strip())
    else: print('  ' + m)
if MD:
    taken = {p['slug'] for p in MD}
    POSTS = MD + [p for p in POSTS if p['slug'] not in taken and not p.get('draft')]
POSTS.sort(key=lambda p: p['date'], reverse=True)
for p in POSTS:                                         # no cover chosen: the first picture in the text
    if not p.get('cover'):
        c = next((b[1] for b in p['body'] if b[0] == 'img'), None)
        if c: p['cover'] = c
for p in POSTS:                                         # a small copy of a large cover, for the blog's cards and the sidebar
    c = p.get('cover') or ''
    if not Image or not c.endswith('.webp') or c.endswith('-800.webp') or not os.path.exists(c): continue
    im = Image.open(c)
    if im.size[0] <= 1000: continue
    sm = c[:-5] + '-800.webp'
    if not os.path.exists(sm) or os.path.getmtime(sm) < os.path.getmtime(c):
        im = im.convert('RGB'); im.thumbnail((800, 800 * im.size[1] // im.size[0] + 1), Image.LANCZOS); im.save(sm, 'WEBP', quality=78, method=6)
    p['coverS'] = sm; WRITTEN.add(os.path.normpath(sm))

# ---------------- share pictures (1200x630): the cover photo with the title set on it
def font(sz):
    for fp in ('/System/Library/Fonts/Supplemental/Arial Black.ttf', '/System/Library/Fonts/Supplemental/Arial Bold.ttf', '/System/Library/Fonts/Helvetica.ttc', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'):
        if os.path.exists(fp): return ImageFont.truetype(fp, sz)
    try: return ImageFont.load_default(size=sz)          # build servers without system fonts (Pillow 10.1+)
    except TypeError: return ImageFont.load_default()
def wrap(d, text, f, width):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= width: cur = t
        else: lines.append(cur); cur = w
    return lines + ([cur] if cur else [])
def share_picture(name, kicker, img, out):
    W, H_ = 1200, 630; base = Image.new('RGB', (W, H_), (20, 20, 22))
    if img and os.path.exists(img) and img.endswith('.webp'):
        base.paste(ImageOps.fit(Image.open(img).convert('RGB'), (W, H_), Image.LANCZOS))
        grad = Image.new('L', (1, H_)); gp = grad.load()
        for y in range(H_): gp[0, y] = int(max(0, min(235, (y - H_ * .22) / (H_ * .78) * 250)))
        base.paste(Image.new('RGB', (W, H_), (12, 12, 14)), (0, 0), grad.resize((W, H_)))
    d = ImageDraw.Draw(base); ft = font(70)
    lines = wrap(d, H.unescape(name).upper(), ft, W - 140)[:3]; y = H_ - 70 - len(lines) * 80
    d.text((70, y - 44), H.unescape(kicker or '').upper()[:48], font=font(24), fill=(235, 235, 230))
    for ln in lines: d.text((70, y), ln, font=ft, fill=(255, 255, 255)); y += 80
    d.text((70, 52), 'E/S', font=font(44), fill=(255, 255, 255)); d.text((W - 70, 60), 'ESLAMSHAMY.COM', font=font(22), fill=(235, 235, 230), anchor='ra')
    os.makedirs(os.path.dirname(out), exist_ok=True); base.save(out, 'JPEG', quality=84, optimize=True, progressive=True); WRITTEN.add(os.path.normpath(out))

# ---------------- 2. a readable page per post, in English and Arabic
def block(b, up, ar, raw):
    k = b[0]; pick = (AR if ar else EN)
    txt = lambda v: (v if isinstance(v, str) else pick(v)) if raw else esc(v if isinstance(v, str) else pick(v))
    if k == 'h': return '<h2>%s</h2>' % esc(b[1] if isinstance(b[1], str) else pick(b[1]))
    if k == 'p': return '<p>%s</p>' % txt(b[1])
    if k == 'q': return '<blockquote>%s</blockquote>' % txt(b[1])
    if k == 'ol': return '<ol>%s</ol>' % ''.join('<li>%s</li>' % (x if raw else esc(x)) for x in b[1])
    if k == 'ul': return '<ul>%s</ul>' % ''.join('<li>%s</li>' % (x if raw else esc(x)) for x in b[1])
    if k == 'img':
        cap = b[2] if isinstance(b[2], str) else pick(b[2])
        return '<figure><img src="%s%s" alt="%s" loading="lazy" decoding="async">%s</figure>' % (up, b[1], esc(cap), '<figcaption class="mono">%s</figcaption>' % esc(cap) if cap else '')
    return ''
PROJ = {q['caseId']: q for q in node_json('projects-data.js', 'c.ALL_PROJECTS') if q.get('caseId')}
def post_projects(p):                                    # the projects an article links to, in its order
    ids = re.findall(r'(?:^|[/"])work/([a-z0-9-]+)/', json.dumps([p.get('body'), p.get('refs')], ensure_ascii=False)); return list(dict.fromkeys(ids))
def post_page(p, ar):
    pick = AR if ar else EN; lang = 'ar' if ar else 'en'; up = '../../../' if ar else '../../'
    title, tldr, tag = pick(p['title']), pick(p['tldr']), pick(p['tag'])
    draft = bool(p.get('draft')); slug = p['slug']
    en_url, ar_url = '%s/blog/%s/' % (SITE, slug), ('%s/ar/blog/%s/' % (SITE, slug) if p.get('hasAr') else '')
    url = ar_url if ar else en_url
    img = '%s/og/blog-%s.jpg' % (SITE, slug) if Image else SITE + '/og-image.png'
    d = datetime.date.fromisoformat(p['date'])
    date = ('%d %s %d' % (d.day, ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][d.month - 1], d.year)) if ar else d.strftime('%d %b %Y').upper()
    body = (p.get('bodyAr') or p['body']) if ar else p['body']
    ld = '' if draft else '<script type="application/ld+json">%s</script>' % ldjson({'@context': 'https://schema.org', '@type': 'BlogPosting', 'headline': H.unescape(title),
        'description': H.unescape(tldr), 'datePublished': p['date'], 'dateModified': (p.get('updated') or p['date'])[:10], 'inLanguage': lang, 'author': PERSON,
        'mainEntityOfPage': url, 'image': img, 'keywords': H.unescape(tag)})
    t = I18N[lang]; back = '→ ' + t['wAll'] if ar else '← ' + t['wAll']
    mins = (' · <span dir="ltr">%d</span> %s' % (p['mins'], t['wMin'])) if p.get('mins') else ''
    home = up + ('ar/' if ar else '')
    parts = [block(x, up, ar, p.get('html')) for x in body]; heads = []
    def ident(m): heads.append(re.sub('<[^>]+>', '', m.group(1))); return '<h2 id="s%d">%s</h2>' % (len(heads), m.group(1))
    parts = [re.sub(r'<h2>(.*?)</h2>', ident, x) for x in parts]
    refs = (p.get('refsAr') or p.get('refs')) if ar else p.get('refs')
    if refs: heads.append(t['wRefs'])
    toc = ('<nav class="toc" aria-label="%s"><span class="mono">%s</span><ol>%s</ol></nav>' % (t['wToc'], t['wToc'], ''.join('<li><a href="#s%d">%s</a></li>' % (i + 1, h) for i, h in enumerate(heads)))) if len(heads) > 1 else ''
    # beside the text: the projects the article links to, and the other articles (at the end of the text on a phone)
    cmp_ = ''; pr = [PROJ[i] for i in post_projects(p) if i in PROJ][:3]; more = [q for q in POSTS if q is not p and not q.get('draft')][:3]
    if pr: cmp_ += '<span class="mono">%s</span>%s' % ('مشاريع في هذا المقال' if ar else 'Projects in this article', ''.join('<a class="cr" href="%swork/%s/">%s<span>%s</span></a>' % (home, q['caseId'],
        '<img src="%s%s" alt="" loading="lazy" decoding="async">' % (up, re.sub(r'\.webp$', '-800.webp', q['img'])) if q.get('img') else '<i></i>', esc(((q.get('ar') if ar else None) or q['en'])['title'])) for q in pr))
    if more: cmp_ += '<span class="mono">%s</span>%s' % ('مقالات أخرى' if ar else 'More articles', ''.join('<a class="cm" href="%sblog/%s/">%s</a>' % (up + ('ar/' if ar and q.get('hasAr') else ''), q['slug'], esc(pick(q['title']))) for q in more))
    cover = p.get('cover') or next((b[1] for b in p['body'] if b[0] == 'img'), None)
    cover_html = '<img class="cov" src="%s%s" alt="" decoding="async">' % (up, cover) if cover else ''
    refs_html = ('<section class="refs"><h2 id="s%d">%s</h2><ol>%s</ol></section>' % (len(heads), t['wRefs'], ''.join('<li>%s</li>' % x for x in refs))) if refs else ''
    sign = '<div class="sig"><span class="mono">%s</span><span class="sig-w" data-sig="%s">%s</span></div>' % (t['wSign'], t['wSignName'], t['wSignName'])
    return f'''<!doctype html>
<html lang="{lang}" dir="{'rtl' if ar else 'ltr'}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{csp(False)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)} - {TITLE_AR if ar else TITLE_EN}</title>
<meta name="description" content="{esc(tldr)}">
{'<meta name="robots" content="noindex">' if draft else '<link rel="canonical" href="%s">' % url}
{alternates(en_url, ar_url)}
<meta property="og:type" content="article"><meta property="og:site_name" content="Eslam El-Shamy"><meta property="og:locale" content="{'ar_AR' if ar else 'en_US'}">
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(tldr)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="article:published_time" content="{p['date']}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{esc(title)}"><meta name="twitter:description" content="{esc(tldr)}"><meta name="twitter:image" content="{img}">
<meta name="theme-color" content="#101113" media="(prefers-color-scheme: dark)"><meta name="theme-color" content="#f5f3ef" media="(prefers-color-scheme: light)"><link rel="icon" href="{up}favicon.svg" type="image/svg+xml">
<script src="{up}cc-boot.js?v=1"></script>
<script src="{up}boot.js?v=1"></script>
<script src="{up}sig.js?v=2" defer></script>
<script src="{up}post.js?v=1" defer></script>
<script src="{up}cursor.js?v=1" defer></script>
<link rel="stylesheet" href="{up}fonts.css?v=1"><link rel="stylesheet" href="{up}post.css?v=1">
{ld}
</head>
<body>
<a class="skip" href="#post">{'انتقل إلى المقال' if ar else 'Skip to the post'}</a>
<header><a class="x" href="{home}#blog" aria-label="{t['wAll']}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5.5 5.5 9 9m0-9-9 9"/></svg></a><a class="who" href="{home}"><b>{'إسلام الشامي' if ar else 'Eslam El-Shamy'}</b><span>{'المدونة' if ar else 'Blog'}</span></a><a class="pill" href="{up}{'' if ar else 'ar/'}blog/{slug}/" hreflang="{'en' if ar else 'ar'}">{'English' if ar else 'العربية'}</a></header>
<article id="post">
<aside class="side">
{cover_html}
<h1>{esc(title)}</h1>
<p class="meta mono"><span dir="{'rtl' if ar else 'ltr'}">{esc(date)}</span>{mins}{' · <b>%s</b>' % t['wDraft'] if draft else ''}</p>
{toc}
{'<div class="cmp">%s</div>' % cmp_ if cmp_ else ''}
</aside>
<div class="main">
<span class="mono art-l">{'المقال' if ar else 'Article'}</span>
<div class="tldr"><span class="mono">{t['wTldr']}</span>{esc(tldr)}</div>
{chr(10).join(parts)}
{refs_html}
{sign}
{'<div class="cmp cmp-m">%s</div>' % cmp_ if cmp_ else ''}
<div class="foot mono"><a href="{home}#blog">{back}</a></div>
</div>
</article>
</body>
</html>
'''
for p in POSTS:
    write('blog/%s/index.html' % p['slug'], post_page(p, False))
    if p.get('hasAr'): write('ar/blog/%s/index.html' % p['slug'], post_page(p, True))
    if Image:
        cover = p.get('cover') or next((b[1] for b in p['body'] if b[0] == 'img'), None)
        share_picture(EN(p['title']), EN(p['tag']), cover, 'og/blog-%s.jpg' % p['slug'])

# ---------------- 3. a page per project (English + Arabic), each loading only its own data
case_src = open('case.html').read()
CD = node_json('case-data.js', 'c.window.CASES_DATA')
for p in MDP: CD['cases'][p['id']] = p['case']
order = list(CD['cases'].keys())
for i, cid in enumerate(order):
    nxt = order[(i + 1) % len(order)]
    write('cases/%s.js' % cid, '/* generated by tools/build.py from case-data.js — edit that file, not this one */\nwindow.CASES_DATA = %s;\n' %
          json.dumps({'ui': CD['ui'], 'order': order, 'cases': {cid: CD['cases'][cid], **({nxt: {'name': CD['cases'][nxt]['name']}} if nxt != cid else {})}}, ensure_ascii=False))
def case_page(c, ar):
    cid = c['id']; pick = AR if ar else EN
    name = pick(c['name']); desc = first_sentence(H.unescape(pick(c['p']) or pick(c['h']) or name)).replace('*', '')
    img = '%s/og/%s.jpg' % (SITE, cid) if Image else '%s/og-image.png' % SITE
    en_url, ar_url = '%s/work/%s/' % (SITE, cid), '%s/ar/work/%s/' % (SITE, cid)
    url = ar_url if ar else en_url; t = '%s - %s' % (name, TITLE_AR if ar else TITLE_EN)
    pg = case_src
    if ar: pg = pg.replace('<html lang="en" dir="ltr">', '<html lang="ar" dir="rtl">', 1)
    pg = re.sub(r'<title>.*?</title>', lambda m: '<title>%s</title>' % esc(t), pg)
    pg = pg.replace('<meta charset="utf-8">\n', '<meta charset="utf-8">\n<base href="%s">\n<meta name="case-id" content="%s">\n%s' % ('../../../' if ar else '../../', cid, '<meta name="page-lang" content="ar">\n' if ar else ''), 1)
    for pat, val in (('property="og:title"', t), ('property="og:description"', desc), ('property="og:url"', url), ('property="og:image"', img),
                     ('name="twitter:title"', t), ('name="twitter:description"', desc), ('name="twitter:image"', img)):
        pg = re.sub(r'<meta %s content="[^"]*">' % pat, lambda m, pat=pat, val=val: '<meta %s content="%s">' % (pat, esc(val)), pg)
    ld = ldjson({'@context': 'https://schema.org', '@type': 'CreativeWork', 'name': H.unescape(name), 'description': desc, 'url': url, 'image': img,
                     'genre': H.unescape(pick(c['k']) or ''), 'inLanguage': 'ar' if ar else 'en', 'creator': PERSON})
    pg = pg.replace('</head>', '<meta name="description" content="%s">\n<link rel="canonical" href="%s">\n%s\n<script type="application/ld+json">%s</script>\n</head>' % (esc(desc), url, alternates(en_url, ar_url), ld), 1)
    pg = pg.replace('<a class="skip" href="#cs">', '<a class="skip" href="%swork/%s/#cs">' % ('ar/' if ar else '', cid))
    pg = re.sub(r'src="case-data\.js\?v=(\d+)"', r'src="cases/%s.js?v=\1"' % cid, pg)
    return pg
for c in CASES:
    write('work/%s/index.html' % c['id'], case_page(c, False)); write('ar/work/%s/index.html' % c['id'], case_page(c, True))
    if Image: share_picture(EN(c['name']), EN(c['k']) or 'Case study', c['img'], 'og/%s.jpg' % c['id'])

# ---------------- 4. Arabic home and projects pages (same page, Arabic from the first paint, their own address for search engines)
def ar_twin(src, path, title, desc):
    pg = open(src).read().replace('<html lang="en" dir="ltr">', '<html lang="ar" dir="rtl">', 1)
    pg = pg.replace('<meta charset="utf-8">\n', '<meta charset="utf-8">\n<base href="../">\n<meta name="page-lang" content="ar">\n', 1)
    url = '%s/ar/%s' % (SITE, re.sub(r'\.html$', '', path))      # without .html: hosts such as Cloudflare Pages redirect /work.html to /work
    pg = re.sub(r'<title>.*?</title>', lambda m: '<title>%s</title>' % esc(title), pg)
    pg = re.sub(r'<meta name="description" content="[^"]*">', lambda m: '<meta name="description" content="%s">' % esc(desc), pg)
    for pat, val in (('property="og:title"', title), ('property="og:description"', desc), ('property="og:url"', url), ('name="twitter:title"', title), ('name="twitter:description"', desc)):
        pg = re.sub(r'<meta %s content="[^"]*">' % pat, lambda m, pat=pat, val=val: '<meta %s content="%s">' % (pat, esc(val)), pg)
    pg = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="%s">' % url, pg)
    if 'rel="canonical"' not in pg: pg = pg.replace('</head>', '<link rel="canonical" href="%s">\n</head>' % url, 1)
    pg = pg.replace('<a class="skip" href="#main">', '<a class="skip" href="ar/%s#main">' % path) if path else pg
    write('ar/%s' % (path or 'index.html'), pg)
A = I18N['ar']
ar_twin('index.html', '', '' + TITLE_AR, re.sub('<[^>]+>', '', A['tagline']))
ar_twin('about.html', 'about.html', 'نبذة - ' + TITLE_AR, 'إسلام الشامي: معماري ومصمم وباحث. الخبرة والأبحاث والمحاضرات.')
ar_twin('work.html', 'work.html', 'الأعمال - ' + TITLE_AR, 'كل مشاريع إسلام الشامي: عمارة، هوية بصرية، وسائط متعددة، أعمال تركيبية وأبحاث.')
ar_twin('void.html', 'void.html', 'الفراغ - ' + TITLE_AR, 'تجوّل في قصة إسلام الشامي داخل فراغ من الرمال: مكان لكل فصل.')

# ---------------- 5. small copies of large photos (phones load these), and the packed phone model
if Image:
    made = 0
    for f in os.listdir('img'):
        if not f.endswith('.webp') or f.endswith('-800.webp'): continue
        small = 'img/' + f[:-5] + '-800.webp'
        if os.path.exists(small) and os.path.getmtime(small) >= os.path.getmtime('img/' + f): continue
        im = Image.open('img/' + f)
        if im.size[0] <= 1000: continue
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'); im.thumbnail((800, 800 * im.size[1] // im.size[0] + 1), Image.LANCZOS)
        im.save(small, 'WEBP', quality=80, method=6); made += 1
    if made: print('  made %d small image copies' % made)
if not os.path.exists('assets/nokia3310.bin') or os.path.getmtime('assets/nokia3310.bin') < os.path.getmtime('assets/nokia3310.obj'):
    subprocess.run(['node', os.path.join(ROOT, 'tools', 'lib', 'pack-model.js'), 'assets/nokia3310.obj', 'assets/nokia3310.bin'], check=True)

# ---------------- 6. sitemap, robots, headers
# ---------------- search: one small file with every project, article and section, in both languages
def _strings(v, out):
    if isinstance(v, str): out.append(v)
    elif isinstance(v, list): [_strings(x, out) for x in v]
    elif isinstance(v, dict): [_strings(x, out) for k, x in v.items() if k not in ('img', 'src', 'type', 'cover', 'href', 'id')]
def _clean(s): return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', H.unescape(s)).replace('*', ' ')).strip()
def _pair(v): return [_clean(v[0]), _clean(v[1] if len(v) > 1 else v[0])] if isinstance(v, list) else [_clean(v or ''), _clean(v or '')]
def _words(v):
    out = []; _strings(v, out)
    return ' '.join(s for s in (_clean(x) for x in out) if s and not re.match(r'^[\w./#:?=&%-]+\.(webp|jpg|png|svg|js)$|^(https?://|img/|assets/)', s))
SEARCH = []
for c in CASES:
    cs = CD['cases'][c['id']]; hero = next((b for b in cs['blocks'] if b.get('type') == 'hero'), {})
    SEARCH.append({'t': 'p', 'u': 'work/%s/' % c['id'], 'n': _pair(cs.get('name')), 's': _pair(hero.get('k') or ''), 'x': _words(cs['blocks'])[:5000].lower()})
for p in POSTS:
    if p.get('draft'): continue
    SEARCH.append({'t': 'a', 'u': 'blog/%s/' % p['slug'], 'n': _pair(p['title']), 's': _pair(p['tldr']), 'ar': bool(p.get('hasAr')),
                   'x': (_words(p['body']) + ' ' + _words(p.get('bodyAr') or [])).lower()[:5000]})
for en, ar in zip(I18N['en']['xp'], I18N['ar']['xp']):
    SEARCH.append({'t': 'e', 'u': 'about.html#experience', 'n': [_clean(en[1]), _clean(ar[1])], 's': [_clean(en[2]), _clean(ar[2])], 'x': (_words(en) + ' ' + _words(ar)).lower()})
for sec, key in (('#work', 'nWork'), ('about.html', 'nAbout'), ('about.html#experience', 'nXp'), ('about.html#research', 'nRes'), ('#blog', 'nWriting'), ('#contact', 'nContact')):
    SEARCH.append({'t': 's', 'u': sec, 'n': [I18N['en'][key], I18N['ar'][key]], 's': ['', ''], 'x': (I18N['en'][key] + ' ' + I18N['ar'][key]).lower()})
write('search.json', json.dumps(SEARCH, ensure_ascii=True, separators=(',', ':')))

urls = [('', 1.0), ('ar/', .9), ('work', .8), ('ar/work', .7), ('about', .8), ('ar/about', .7)] + [(u % c['id'], .6) for c in CASES for u in ('work/%s/', 'ar/work/%s/')] + \
       [(u % p['slug'], .5) for p in POSTS if not p.get('draft') for u in (('blog/%s/', 'ar/blog/%s/') if p.get('hasAr') else ('blog/%s/',))]
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ''.join('  <url><loc>%s/%s</loc><lastmod>%s</lastmod><priority>%.1f</priority></url>\n' % (SITE, u, TODAY, pr) for u, pr in urls) + '</urlset>\n')
write('robots.txt', 'User-agent: *\nAllow: /\nDisallow: /404.html\n\nSitemap: %s/sitemap.xml\n' % SITE)
# Old project addresses keep working (Netlify and Cloudflare Pages both read _redirects): the pages were /projects, /projects.html and /projects/<id>/ before they became /work
write('_redirects', '/projects/ /work 301\n/ar/projects/ /ar/work 301\n/projects.html /work 301\n/ar/projects.html /ar/work 301\n/projects /work 301\n/ar/projects /ar/work 301\n/projects/* /work/:splat 301\n/ar/projects/* /ar/work/:splat 301\n')
# v6's sky panel may ask for the visitor's location; only from this site
FA, XFO, GEO = ("'none'", 'DENY', '(self)' if VER == 'v6' else '()')
write('_headers', f'''# Security and caching headers. Netlify and Cloudflare Pages read this file as it is.
/*
  Content-Security-Policy: {csp()}; frame-ancestors {FA}; upgrade-insecure-requests
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: {XFO}
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation={GEO}, payment=(), usb=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin

/*.html
  Cache-Control: no-cache
/
  Cache-Control: no-cache
/*.js
  Cache-Control: public, max-age=31536000, immutable
/*.css
  Cache-Control: public, max-age=31536000, immutable
/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/assets/vendor/*
  Cache-Control: public, max-age=31536000, immutable
/assets/*
  Cache-Control: public, max-age=2592000
/img/*
  Cache-Control: public, max-age=2592000
/og/*
  Cache-Control: public, max-age=2592000
''')
# generated folders hold only what this run made: a deleted post or project disappears from the site too
for d in ('blog', 'work', 'ar', 'cases', 'og', 'img/blog'):
    for dp, dn, fn in os.walk(d, topdown=False):
        for f in fn:
            if os.path.normpath(os.path.join(dp, f)) not in WRITTEN: os.remove(os.path.join(dp, f))
        if not os.listdir(dp): os.rmdir(dp)

# ---------------- 7. the optimized copy
SKIP = {'.DS_Store'}; EXCLUDE = {os.path.normpath('assets/nokia3310.obj')}        # the model ships packed; its source stays in v7
os.makedirs(DIST, exist_ok=True)
for dp, dn, fn in os.walk('.'):
    for f in fn:
        rel = os.path.normpath(os.path.join(dp, f))
        if f in SKIP or rel in EXCLUDE: continue
        d = os.path.join(DIST, rel); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy2(rel, d)
for dp, dn, fn in os.walk(DIST, topdown=False):                                          # dist mirrors the source exactly
    for f in fn:
        rel = os.path.normpath(os.path.relpath(os.path.join(dp, f), DIST))
        if not os.path.exists(os.path.join(SRC, rel)) or rel in EXCLUDE: os.remove(os.path.join(dp, f))
    if dp != DIST and not os.listdir(dp): os.rmdir(dp)
os.chdir(DIST)
open('config.js', 'w').write('window.SITE = %s;\n' % json.dumps({'formEndpoint': CFG.get('formEndpoint', ''), 'formExtra': CFG.get('formExtra', {}), 'analytics': AN and {'src': AN['src']}}))
if MDP:                                                  # the cards of the Markdown projects, first in the list (newest year first)
    open('projects-data.js', 'a').write('\nALL_PROJECTS.unshift(...%s);\n' % json.dumps([{k: v for k, v in p['listing'].items() if k != 'year'} for p in MDP], ensure_ascii=False))
def _now():                                              # content/now.md: the Now panel in the sidebar
    path = os.path.join(ROOT, 'content', 'now.md')
    if not os.path.exists(path) or not mdposts.yaml: return {}
    head, _ = mdposts.split_front(open(path, encoding='utf-8').read())
    try: d = mdposts.yaml.safe_load(head or '') or {}
    except Exception as e: print('  PROBLEM  content/now.md could not be read: %s' % str(e).split('\n')[0]); return {}
    d['updated'] = str(d.get('updated') or '')[:10]
    for k in ('working_on', 'reading', 'learning'): d[k] = [x if isinstance(x, dict) else {'text': str(x)} for x in (d.get(k) or [])]
    return d
open('now-data.js', 'w', encoding='utf-8').write('window.NOW = %s;\nwindow.POSTLINKS = %s;\n' % (json.dumps(_now(), ensure_ascii=False),
    json.dumps([{'slug': p['slug'], 'title': p['title'], 'hasAr': bool(p.get('hasAr')), 'ids': post_projects(p)} for p in POSTS if not p.get('draft')], ensure_ascii=False)))
LIVE = [{k: v for k, v in p.items() if k != 'updated'} for p in POSTS]
open('posts-data.js', 'w').write('const POSTS = %s;\n' % json.dumps(LIVE, ensure_ascii=False))
def esbuild(path, loader):
    out = subprocess.run([ESB, '--minify', '--loader=' + loader, '--legal-comments=none', '--target=es2020', '--charset=utf8'], input=open(path).read(), capture_output=True, text=True)
    if out.returncode: print('esbuild failed for', path, out.stderr[:300]); return
    open(path, 'w').write(out.stdout)
for f in [f for f in os.listdir('.') if f.endswith('.js') and f != 'config.js']: esbuild(f, 'js')
for f in os.listdir('cases'): esbuild('cases/' + f, 'js')
for f in ('style.css', 'fonts.css', 'post.css'): esbuild(f, 'css')
def fhash(p):
    d = open(p, 'rb').read()
    if os.path.basename(p) == 'void.js': d += open(os.path.join(os.path.dirname(p), 'void-geo.js'), 'rb').read()   # it starts void-geo.js with its own version number
    return hashlib.md5(d).hexdigest()[:8]
all_html = [os.path.normpath(os.path.join(dp, f)) for dp, dn, fn in os.walk('.') for f in fn if f.endswith('.html')]
NO_ANALYTICS = {'404.html'}
for hp in all_html:
    t = open(hp).read(); base = os.path.dirname(hp)
    bm = re.search(r'<base href="([^"]+)"', t)
    if bm: base = os.path.normpath(os.path.join(base, bm.group(1)))                   # pages with a <base> resolve their links from there
    t = re.sub(r'<!--(?!\[).*?-->', '', t, flags=re.S)
    t = re.sub(r'(<meta http-equiv="Content-Security-Policy" content=")[^"]*(")', lambda m: m.group(1) + csp() + m.group(2), t)
    if AN and hp not in NO_ANALYTICS:
        attrs = ''.join(' %s%s' % (k, '="%s"' % esc(v) if v != '' else '') for k, v in (AN.get('attrs') or {}).items())
        t = t.replace('</head>', '<script src="%s"%s></script>\n</head>' % (esc(AN['src']), attrs), 1)
    def rep(m):
        target = os.path.normpath(m.group(2)[1:] if m.group(2).startswith('/') else os.path.join(base, m.group(2)))   # root-relative addresses (the 404 page) resolve from the site root
        if m.group(2).endswith('pg-loader.js'): target = os.path.normpath(os.path.join(base, 'playground.js'))      # the loader passes this hash on to the playground it loads
        return '%s="%s?v=%s"' % (m.group(1), m.group(2), fhash(target)) if os.path.exists(target) else m.group(0)
    t = re.sub(r'(href|src)="([^"?]+)\?v=\d+"', rep, t)
    open(hp, 'w').write(t)
def gz(p): return len(gzip.compress(open(p, 'rb').read(), 9))
print('built %d pages: %d posts, %d projects, each in English and Arabic; blog from Google Docs: %s; form service: %s; analytics: %s' % (
      len(all_html), len(POSTS), len(CASES), FEED_NOTE, 'on' if CFG.get('formEndpoint') else 'off (mail app)', 'on' if AN else 'off'))
for f in ['main.js', 'style.css', 'playground.js', 'cases/%s.js' % order[0], 'assets/nokia3310.bin']:
    print('  %-30s %5.0f KB  (gzip %4.0f KB)' % (f, os.path.getsize(f) / 1024, gz(f) / 1024))
print('  total dist: %.1f MB' % (sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk('.') for f in fs) / 1e6))
if problems: print('\n%d content problem(s) listed at the top: the site was still built, but fix them before publishing.' % len(problems))

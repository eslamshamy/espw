"""Blog posts written in Google Docs: reads the feed made by tools/google-docs/BlogFeed.gs and turns it into site posts.

The feed is fetched at build time. If it can't be reached, the last copy that worked is used (tools/.cache/blog-feed.json),
so a Google hiccup never empties the blog. Text is escaped here; only bold, italic and http(s)/mailto links become HTML.
"""
import os, re, json, base64, io, math, unicodedata, urllib.request, html as H

def _esc(s): return H.escape(s or '', quote=True)

def _runs(runs):
    """[[text, bold, italic, link], ...] -> safe HTML"""
    if isinstance(runs, str): return _esc(runs)
    out = []
    for r in runs:
        text, b, i, link = (list(r) + ['', False, False, ''])[:4]
        s = _esc(text).replace('\n', '<br>').replace('\r', '<br>').replace('\u000b', '<br>')
        if i: s = '<em>%s</em>' % s
        if b: s = '<strong>%s</strong>' % s
        if link and re.match(r'^(https?://|mailto:)', link, re.I):
            s = '<a href="%s" target="_blank" rel="noopener">%s</a>' % (_esc(link), s)
        out.append(s)
    return ''.join(out)

def _plain(runs): return runs if isinstance(runs, str) else ''.join(r[0] for r in runs)

def slugify(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:70]

def load(src, cache_dir):
    """src: the web-app URL (or a local .json file, handy for testing). Returns the raw feed dict, or None."""
    os.makedirs(cache_dir, exist_ok=True); cache = os.path.join(cache_dir, 'blog-feed.json')
    try:
        if re.match(r'^https?://', src):
            req = urllib.request.Request(src, headers={'User-Agent': 'site-build'})
            with urllib.request.urlopen(req, timeout=90) as r: data = json.loads(r.read().decode('utf-8'))
        else:
            data = json.load(open(src))
        if 'posts' not in data: raise ValueError(data.get('error') or 'no posts in the feed')
        json.dump(data, open(cache, 'w'))
        return data, 'fresh'
    except Exception as e:
        if os.path.exists(cache): return json.load(open(cache)), 'cached copy (feed failed: %s)' % str(e)[:120]
        return None, 'feed failed: %s' % str(e)[:160]

def convert(feed, img_dir, Image=None):
    """Feed -> list of posts in the site's format, images written to img_dir (img/blog/)."""
    os.makedirs(img_dir, exist_ok=True); posts, used = [], set()
    for f in feed.get('posts', []):
        title = f.get('title') or ['Untitled', 'Untitled']
        slug = slugify(f.get('slug') or '') or slugify(title[0]) or ('post-' + f.get('id', 'x')[:8])
        while slug in used: slug += '-2'
        used.add(slug); imgs = f.get('images') or {}; n = [0]; done = {}

        def image(name):
            if name in done: return done[name]                       # the same picture in both languages is saved once
            im = imgs.get(name)
            if not im or not Image: return None
            n[0] += 1; out = '%s/%s-%d.webp' % (img_dir, slug, n[0])
            try:
                pic = Image.open(io.BytesIO(base64.b64decode(im['data'])))
                pic = pic.convert('RGBA' if pic.mode in ('RGBA', 'LA', 'P') else 'RGB')
                pic.thumbnail((1600, 1600)); pic.save(out, 'WEBP', quality=82, method=6)
                done[name] = out; return out
            except Exception: return None

        def blocks(bl):
            res = []
            for b in bl or []:
                k = b[0]
                if k == 'h': res.append(['h', _esc(_plain(b[1]))])
                elif k == 'p': res.append(['p', _runs(b[1])])
                elif k == 'q': res.append(['q', _runs(b[1])])
                elif k == 'ul': res.append(['ul', [_runs(x) for x in b[1]]])
                elif k == 'img':
                    path = image(b[1])
                    if path: res.append(['img', path, _esc(b[2] if len(b) > 2 else '')])
            return res
        body = blocks(f.get('body')); body_ar = blocks(f.get('bodyAr')) if f.get('bodyAr') else None
        words = sum(len(re.sub('<[^>]+>', ' ', x if isinstance(x, str) else ' '.join(x)).split()) for b in body for x in b[1:2])
        pair = lambda v: [_esc(v[0]), _esc(v[1] if len(v) > 1 else v[0])] if isinstance(v, list) else [_esc(v), _esc(v)]
        posts.append({'slug': slug, 'date': (f.get('date') or '')[:10], 'updated': f.get('updated', ''),
                      'tag': pair(f.get('tag') or ['Notes', 'ملاحظات']), 'title': pair(title), 'tldr': pair(f.get('tldr') or ['', '']),
                      'body': body, 'bodyAr': body_ar, 'mins': max(1, math.ceil(words / 220)), 'html': True, 'hasAr': bool(body_ar)})
    return posts

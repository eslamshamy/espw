"""Blog posts written as Markdown files in content/blog/ (edited with Pages CMS, or any text editor).

One file per post: YAML front matter between --- lines, then the English text. Arabic text goes in the `body_ar` field.
Files whose name starts with _ or . are ignored. Everything is escaped here; only bold, italic, code, and safe links become HTML.
Returns posts in the site's format (same as blogfeed.convert) plus a list of notes/problems.
"""
import os, re, io, math, html as H
try: import yaml
except ImportError: yaml = None
from blogfeed import slugify

STATUSES = ('published', 'draft', 'hidden')
def _esc(s): return H.escape(s or '', quote=True)

def inline(t, media):
    """markdown inline -> safe HTML"""
    codes = []
    def keep(m): codes.append('<code>%s</code>' % _esc(m.group(1))); return '\x00%d\x00' % (len(codes) - 1)
    t = re.sub(r'`([^`]+)`', keep, t)
    t = _esc(t)
    def link(m):
        label, url = m.group(1), H.unescape(m.group(2)).strip()
        if re.match(r'^(https?://|mailto:|/|#|\./|\.\./)', url, re.I) and not url.lower().startswith('javascript'):
            ext = url.lower().startswith('http')
            return '<a href="%s"%s>%s</a>' % (_esc(url), ' target="_blank" rel="noopener"' if ext else '', label)
        return label
    t = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', link, t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<em>\1</em>', t)
    t = re.sub(r'(?<![\w_])_(?!\s)(.+?)(?<!\s)_(?![\w_])', r'<em>\1</em>', t)
    return re.sub('\x00(\\d+)\x00', lambda m: codes[int(m.group(1))], t)

def blocks(md, image, warn):
    """markdown text -> [['h', ...], ['p', ...], ['q', ...], ['ul', [...]], ['ol', [...]], ['img', path, caption]]"""
    out, para = [], []
    lines = (md or '').replace('\r\n', '\n').replace('\r', '\n').split('\n'); i = 0
    def flush():
        if para: out.append(['p', inline(' '.join(s.strip() for s in para), None).replace('  ', ' ')]); para.clear()
    while i < len(lines):
        ln = lines[i]; s = ln.strip()
        if not s: flush(); i += 1; continue
        m = re.match(r'^#{1,6}\s+(.*?)\s*#*$', s)
        if m: flush(); out.append(['h', _esc(m.group(1))]); i += 1; continue
        m = re.match(r'^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)$', s)
        if m:
            flush(); path = image(m.group(2))
            if path: out.append(['img', path, _esc(m.group(1))])
            i += 1; continue
        if s.startswith('>'):
            flush(); q = []
            while i < len(lines) and lines[i].strip().startswith('>'): q.append(lines[i].strip().lstrip('>').strip()); i += 1
            out.append(['q', inline(' '.join(x for x in q if x), None)]); continue
        m = re.match(r'^([-*+]|\d+[.)])\s+', s)
        if m:
            flush(); ordered = m.group(1)[0].isdigit(); items = []
            while i < len(lines):
                mm = re.match(r'^\s*([-*+]|\d+[.)])\s+(.*)$', lines[i])
                if mm and (mm.group(1)[0].isdigit() == ordered): items.append(mm.group(2)); i += 1
                elif items and lines[i].startswith((' ', '\t')) and lines[i].strip(): items[-1] += ' ' + lines[i].strip(); i += 1
                else: break
            out.append(['ol' if ordered else 'ul', [inline(x, None) for x in items]]); continue
        if re.match(r'^(-{3,}|\*{3,}|_{3,})$', s): flush(); i += 1; continue
        para.append(ln); i += 1
    flush(); return out

def split_front(text):
    text = text.lstrip('﻿')
    m = re.match(r'^---[ \t]*\n(.*?)\n---[ \t]*(?:\n|$)(.*)$', text, re.S)
    if not m: return None, text
    return m.group(1), m.group(2)

def load(folder, img_dir, Image=None, written=None, today=''):
    """-> (posts, notes). notes are strings for the build output; ones starting with 'PROBLEM' count as problems."""
    posts, notes, used = [], [], set()
    if not os.path.isdir(folder): return posts, notes
    if yaml is None: return posts, ['PROBLEM  content/blog needs PyYAML (pip install pyyaml); the Markdown posts were skipped']
    media_root = os.path.join(os.path.dirname(folder), 'media')
    for fn in sorted(os.listdir(folder)):
        if fn.startswith(('_', '.')) or not fn.lower().endswith(('.md', '.markdown')): continue
        raw = open(os.path.join(folder, fn), encoding='utf-8').read(); where = 'content/blog/' + fn
        fm, body = split_front(raw)
        if fm is None: notes.append('PROBLEM  %s: no front matter (the --- block at the top)' % where); continue
        try: meta = yaml.safe_load(fm) or {}
        except Exception as e: notes.append('PROBLEM  %s: front matter is not valid (%s)' % (where, str(e).splitlines()[0][:100])); continue
        if not isinstance(meta, dict): notes.append('PROBLEM  %s: front matter is not a list of fields' % where); continue
        status = str(meta.get('status') or 'draft').strip().lower()
        if status not in STATUSES: notes.append('PROBLEM  %s: status "%s" should be published, draft or hidden' % (where, status)); continue
        if status == 'hidden': notes.append('note     %s is hidden' % where); continue
        title = str(meta.get('title') or '').strip()
        if not title: notes.append('PROBLEM  %s: no title' % where); continue
        slug = slugify(str(meta.get('slug') or '')) or slugify(os.path.splitext(fn)[0]) or slugify(title)
        if not slug or slug in used: notes.append('PROBLEM  %s: the address name "%s" is empty or used twice' % (where, slug)); continue
        used.add(slug); n = [0]; done = {}

        def image(src, slug=slug, where=where, done=done, n=n):
            if src in done: return done[src]
            if re.match(r'^[a-z]+:|^//', src, re.I): notes.append('PROBLEM  %s: image %s is not in the repository, upload it with the editor instead' % (where, src[:60])); return None
            rel = src.lstrip('/')
            for cand in (os.path.join(media_root, os.path.basename(rel)), os.path.join(os.path.dirname(media_root), rel), os.path.join(os.path.dirname(os.path.dirname(media_root)), rel)):
                if os.path.isfile(cand): break
            else: notes.append('PROBLEM  %s: image %s was not found' % (where, src)); return None
            if not Image: return None
            n[0] += 1; out = '%s/%s-%d.webp' % (img_dir, slug, n[0])
            try:
                pic = Image.open(cand); pic = pic.convert('RGBA' if pic.mode in ('RGBA', 'LA', 'P') else 'RGB')
                pic.thumbnail((1600, 1600)); os.makedirs(img_dir, exist_ok=True); pic.save(out, 'WEBP', quality=82, method=6)
            except Exception as e: notes.append('PROBLEM  %s: image %s could not be read (%s)' % (where, src, str(e)[:60])); return None
            if written is not None: written.add(os.path.normpath(out))
            done[src] = out; return out

        warn = lambda m: notes.append(m)
        en = blocks(body, image, warn); ar_src = str(meta.get('body_ar') or '').strip(); ar = blocks(ar_src, image, warn) if ar_src else None
        if not en: notes.append('PROBLEM  %s: the post has no text' % where); continue
        summary = str(meta.get('summary') or '').strip()
        if not summary: notes.append('PROBLEM  %s: no summary (it is the line under the title in the list)' % where); continue
        d = meta.get('date'); d = d.isoformat()[:10] if hasattr(d, 'isoformat') else str(d or '')[:10]
        if not re.match(r'^\d{4}-\d{2}-\d{2}$', d):
            d = today or ''; notes.append('note     %s has no valid date, using today' % where)
        words = sum(len(re.sub('<[^>]+>', ' ', x if isinstance(x, str) else ' '.join(x)).split()) for b in en for x in b[1:2])
        t_ar = str(meta.get('title_ar') or '').strip() or title
        pair = lambda a, b: [_esc(a), _esc(b or a)]
        post = {'slug': slug, 'date': d, 'updated': '', 'tag': pair(str(meta.get('tag') or 'Article'), str(meta.get('tag_ar') or '') or 'مقال'),
                'title': pair(title, t_ar), 'tldr': pair(summary, str(meta.get('summary_ar') or '').strip()),
                'body': en, 'bodyAr': ar, 'mins': max(1, math.ceil(words / 220)), 'html': True, 'hasAr': bool(ar)}
        for key, dst in (('references', 'refs'), ('references_ar', 'refsAr')):
            items = meta.get(key) or []
            if isinstance(items, str): items = [items]
            items = [inline(str(x).strip(), None) for x in items if str(x).strip()]
            if items: post[dst] = items
        cover = str(meta.get('cover') or '').strip()
        if cover:
            c = image(cover)
            if c: post['cover'] = c
        try: post['reads'] = max(0, int(meta.get('reads') or 0))
        except (TypeError, ValueError): notes.append('PROBLEM  %s: reads should be a whole number' % where)
        if status == 'draft': post['draft'] = True
        posts.append(post)
    return posts, notes

def selftest():
    def img(s): return 'img/blog/x.webp'
    b = blocks('# Hi\n\nA **bold** and *it* with `a<b` and [ok](https://x.com) [bad](javascript:alert(1)) <script>x</script>\n\n> quote\n\n- a\n- b\n\n1. one\n2. two\n\n![cap](pic.png)\n', img, print)
    assert b[0] == ['h', 'Hi'], b
    assert '<strong>bold</strong>' in b[1][1] and '<em>it</em>' in b[1][1] and '<code>a&lt;b</code>' in b[1][1], b[1]
    assert 'javascript' not in b[1][1].replace('bad', '') and '&lt;script&gt;' in b[1][1], b[1]
    assert b[2][0] == 'q' and b[3] == ['ul', ['a', 'b']] and b[4] == ['ol', ['one', 'two']] and b[5] == ['img', 'img/blog/x.webp', 'cap'], b
    assert split_front('---\na: 1\n---\nbody')[1] == 'body'
    return 'mdposts ok'

if __name__ == '__main__': print(selftest())

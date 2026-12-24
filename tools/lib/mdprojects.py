"""Project pages written in Pages CMS: one Markdown file per project in content/projects/, built from stackable blocks (text, cards, gallery, quote, timeline, accordion, links).
load() turns each file into the same data the hand-written projects use (a case for the project page and a card for the projects list), so the rest of the build does not care where a project came from."""
import os, re, hashlib

try: import yaml
except ImportError: yaml = None
from blogfeed import slugify
from mdposts import split_front

CATS = ['architecture', 'multimedia', 'graphic', 'uiux', 'installations', 'coding', 'research']
LOOKS = ['bauhaus', 'memory', 'newlands']
ACCENT = {'acc': '#2F5BFF', 'acc2': '#1C3E9A', 'accInk': '#FFFFFF', 'soft': '#DCE6FF'}
ALL_EN, ALL_AR = 'All', 'الكل'

def _s(v): return str(v).strip() if v is not None else ''
def _pair(en, ar=None): en = _s(en); return [en, _s(ar) or en]
def _items(v): return [x for x in (v or []) if isinstance(x, dict)]

def load(folder, img_dir, Image=None, written=None):
    """-> (projects, notes). Each project is {'id','case','listing'}; notes starting with 'PROBLEM' count as problems."""
    out, notes, used = [], [], set()
    if not os.path.isdir(folder): return out, notes
    if yaml is None: return out, ['PROBLEM  content/projects needs PyYAML (pip install pyyaml); the Markdown projects were skipped']
    media_root = os.path.join(os.path.dirname(folder), 'media')
    for fn in sorted(os.listdir(folder)):
        if fn.startswith(('_', '.')) or not fn.lower().endswith(('.md', '.markdown')): continue
        where = 'content/projects/' + fn
        fm, _ = split_front(open(os.path.join(folder, fn), encoding='utf-8').read())
        if fm is None: notes.append('PROBLEM  %s: no front matter (the --- block at the top)' % where); continue
        try: m = yaml.safe_load(fm) or {}
        except Exception as e: notes.append('PROBLEM  %s: front matter is not valid (%s)' % (where, str(e).splitlines()[0][:100])); continue
        if not isinstance(m, dict): notes.append('PROBLEM  %s: front matter is not a list of fields' % where); continue
        status = _s(m.get('status') or 'hidden').lower()
        if status == 'hidden': notes.append('note     %s is hidden' % where); continue
        if status != 'published': notes.append('PROBLEM  %s: status "%s" should be published or hidden' % (where, status)); continue
        title = _s(m.get('title'))
        if not title: notes.append('PROBLEM  %s: no title' % where); continue
        slug = slugify(_s(m.get('slug'))) or slugify(os.path.splitext(fn)[0]) or slugify(title)
        if not slug or slug in used: notes.append('PROBLEM  %s: the address name "%s" is empty or used twice' % (where, slug)); continue
        used.add(slug); n = [0]; done = {}

        def image(src, slug=slug, where=where, done=done, n=n):
            src = _s(src)
            if not src: return None
            if src in done: return done[src]
            if re.match(r'^[a-z]+:|^//', src, re.I): notes.append('PROBLEM  %s: image %s is not in the repository, upload it with the editor instead' % (where, src[:60])); return None
            rel = src.lstrip('/')
            for cand in (os.path.join(media_root, os.path.basename(rel)), os.path.join(os.path.dirname(media_root), rel), os.path.join(os.path.dirname(os.path.dirname(media_root)), rel)):
                if os.path.isfile(cand): break
            else: notes.append('PROBLEM  %s: image %s was not found' % (where, src)); return None
            if not Image: return None
            n[0] += 1; dest = '%s/%s-%d.webp' % (img_dir, slug, n[0])
            try:
                pic = Image.open(cand); pic = pic.convert('RGBA' if pic.mode in ('RGBA', 'LA', 'P') else 'RGB')
                pic.thumbnail((1600, 1600)); os.makedirs(img_dir, exist_ok=True); pic.save(dest, 'WEBP', quality=82, method=6)
            except Exception as e: notes.append('PROBLEM  %s: image %s could not be read (%s)' % (where, src, str(e)[:60])); return None
            if written is not None: written.add(os.path.normpath(dest))
            done[src] = dest; return dest

        summary = _s(m.get('summary'))
        if not summary: notes.append('PROBLEM  %s: no summary (the line on the project card and under the big heading)' % where); continue
        cats = [c for c in (m.get('categories') or []) if c in CATS] or ['multimedia']
        year = _s(m.get('year')); kind = _s(m.get('kind')) or 'Project'; kind_ar = _s(m.get('kind_ar')) or kind
        t_ar = _s(m.get('title_ar')) or title
        cover = image(m.get('cover'))
        look = _s(m.get('look')) if _s(m.get('look')) in LOOKS else 'bauhaus'
        scene = _s(m.get('scene')) or 'bauhaus'

        hero = {'type': 'hero', 'k': _pair('%s · %s' % (title, kind), '%s · %s' % (t_ar, kind_ar)), 'h': _pair(m.get('headline') or title, m.get('headline_ar') or m.get('headline') or t_ar),
                'p': _pair(m.get('intro') or summary, m.get('intro_ar') or m.get('summary_ar') or m.get('intro') or summary)}
        meta = [[_pair(x.get('label'), x.get('label_ar')), _pair(x.get('value'), x.get('value_ar'))] for x in _items(m.get('meta')) if _s(x.get('label')) and _s(x.get('value'))]
        if meta: hero['meta'] = meta
        chips, chips_ar = [_s(c) for c in (m.get('chips') or []) if _s(c)], [_s(c) for c in (m.get('chips_ar') or []) if _s(c)]
        if chips: hero['chips'] = [_pair(c, chips_ar[i] if i < len(chips_ar) else '') for i, c in enumerate(chips)]
        stats = []
        for x in _items(m.get('stats')):
            try: num = float(x.get('number'))
            except (TypeError, ValueError): notes.append('PROBLEM  %s: a number in "Numbers" is not a number (%s)' % (where, _s(x.get('number'))[:20])); continue
            stats.append([int(num) if num == int(num) else num, _s(x.get('suffix')), _pair(x.get('label'), x.get('label_ar'))])
        if stats: hero['stats'] = stats
        if cover: hero['img'] = cover
        blocks = [hero]

        for i, b in enumerate(_items(m.get('blocks')), 1):
            t = _s(b.get('type')); head = lambda: {'nav': _pair(b.get('kicker'), b.get('kicker_ar')), 'k': _pair(b.get('kicker'), b.get('kicker_ar')), 'h': _pair(b.get('heading'), b.get('heading_ar'))}
            if t == 'text':
                if not _s(b.get('text')): notes.append('PROBLEM  %s: text block %d has no text' % (where, i)); continue
                blocks.append({'type': 'text', **head(), 'p': [_pair(b.get('text'), b.get('text_ar'))]})
            elif t == 'steps':
                items = [[_pair(x.get('title'), x.get('title_ar')), _pair(x.get('text'), x.get('text_ar'))] for x in _items(b.get('items')) if _s(x.get('title'))]
                if items: blocks.append({'type': 'steps', **head(), 'steps': items})
            elif t == 'gallery':
                items = []
                for x in _items(b.get('images')):
                    img = image(x.get('image'))
                    if img: items.append(['all', img, _pair(x.get('caption'), x.get('caption_ar'))])
                if items: blocks.append({'type': 'gallery', **head(), 'tabs': [['all', [ALL_EN, ALL_AR]]], 'items': items})
            elif t == 'quote':
                if _s(b.get('quote')): blocks.append({'type': 'quote', 'q': _pair(b.get('quote'), b.get('quote_ar')), 'by': _pair(b.get('by'), b.get('by_ar'))})
            elif t == 'timeline':
                items = [[_pair(x.get('date'), x.get('date_ar')), _pair(x.get('text'), x.get('text_ar'))] for x in _items(b.get('items')) if _s(x.get('text'))]
                if items: blocks.append({'type': 'timeline', **head(), 'items': items})
            elif t == 'accordion':
                items = [[_pair(x.get('title'), x.get('title_ar')), _pair(x.get('text'), x.get('text_ar'))] for x in _items(b.get('items')) if _s(x.get('title'))]
                if items: blocks.append({'type': 'accordion', **head(), 'items': items})
            elif t == 'links':
                items = []
                for x in _items(b.get('items')):
                    url = _s(x.get('url'))
                    if not re.match(r'^https?://', url): notes.append('PROBLEM  %s: link "%s" must start with https://' % (where, _s(x.get('label'))[:30] or url[:30])); continue
                    items.append([_pair(x.get('label'), x.get('label_ar')), url])
                if items: blocks.append({'type': 'links', 'links': items})
            else: notes.append('PROBLEM  %s: block %d has an unknown type "%s"' % (where, i, t))

        case = {'style': look, **ACCENT, 'title': _pair('%s · Case study · Eslam El-Shamy' % title, '%s · دراسة حالة · إسلام الشامي' % t_ar), 'name': _pair(title, t_ar), 'blocks': blocks}
        listing = {'slug': slug, 'cats': cats, 'img': cover, 'scene': scene if re.match(r'^[a-z]+$', scene) else 'bauhaus', 'seed': int(hashlib.md5(slug.encode()).hexdigest()[:4], 16) % 40,
                   'href': None, 'caseId': slug, 'year': year, 'country': _pair(m.get('country') or '', m.get('country_ar')),
                   'en': {'kind': '%s · %s' % (kind, year) if year else kind, 'title': title, 'desc': summary},
                   'ar': {'kind': '%s · %s' % (kind_ar, year) if year else kind_ar, 'title': t_ar, 'desc': _s(m.get('summary_ar')) or summary}}
        out.append({'id': slug, 'case': case, 'listing': listing})
    out.sort(key=lambda p: p['listing']['year'], reverse=True)
    return out, notes

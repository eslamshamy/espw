"""Content checker: run by the build, and on its own with  python3 tools/check.py
Looks for the mistakes that are easy to make when you edit the data files, and says what to fix."""
import os, re, json, subprocess, sys

def node_eval(file, expr):
    code = open(file, encoding='utf-8').read().replace('const ', 'var ')
    js = "const vm=require('vm');const c={window:{},SCENES:{}};vm.createContext(c);vm.runInContext(%s+';',c);console.log(JSON.stringify(%s))" % (json.dumps(code), expr)
    # the code goes in through stdin: as a command-line argument it can exceed Linux's 128 KB limit per argument (case-data.js does)
    r = subprocess.run(['node', '-'], input=js, capture_output=True, text=True, encoding='utf-8')
    if r.returncode or not r.stdout.strip(): print('  could not read %s: %s' % (file, (r.stderr.strip().splitlines() or ['?'])[-1][:120])); return None
    return json.loads(r.stdout)

def run(src):
    os.chdir(src); problems = []; notes = []
    P = lambda m: problems.append(m)
    # ---- the files every page links must exist
    for f in ('index.html', 'projects.html', 'case.html', '404.html', 'impressum.html', 'datenschutz.html'):
        if not os.path.exists(f): P('missing page: ' + f); continue
        for m in re.finditer(r'(?:href|src)="([^"#?:][^"?#]*)', open(f).read()):
            u = m.group(1)
            if u.startswith(('http', '//', 'mailto', 'data:', '/')): continue
            if not os.path.exists(u): P('%s links to %s, which does not exist' % (f, u))
    # ---- blog posts
    posts = node_eval('posts-data.js', 'c.POSTS') or []
    slugs = set()
    for p in posts:
        s = p.get('slug', '?')
        if s in slugs: P('blog: two posts share the slug "%s"' % s)
        slugs.add(s)
        for k in ('title', 'tldr', 'tag', 'date', 'body'):
            if not p.get(k): P('blog "%s": missing %s' % (s, k))
        for k in ('title', 'tldr', 'tag'):
            v = p.get(k)
            if isinstance(v, list) and len(v) != 2: P('blog "%s": %s needs [English, Arabic]' % (s, k))
        if p.get('draft'): notes.append('blog "%s" is still a draft (hidden from search)' % s)
        txt = json.dumps(p, ensure_ascii=False)
        if re.search(r'\[(Draft|Your)', txt) and not p.get('draft'): P('blog "%s" still has [bracketed] placeholder text but is not marked draft' % s)
        for b in p.get('body', []):
            if b[0] == 'img' and not os.path.exists(b[1]): P('blog "%s": image %s not found' % (s, b[1]))
    # ---- projects and case studies
    projs = node_eval('projects-data.js', 'c.ALL_PROJECTS') or []
    cases = node_eval('case-data.js', 'c.window.CASES_DATA.cases') or {}
    for p in projs:
        if p.get('caseId') and p['caseId'] not in cases: P('project "%s" opens case "%s", which does not exist' % (p.get('slug'), p['caseId']))
        if p.get('img') and not os.path.exists(p['img']): P('project "%s": image %s not found' % (p.get('slug'), p['img']))
    for cid, c in cases.items():
        for b in c.get('blocks', []):
            for im in re.findall(r'img/[A-Za-z0-9_./-]+\.(?:webp|svg|png)', json.dumps(b)):
                if not os.path.exists(im): P('case "%s": image %s not found' % (cid, im))
    # ---- both languages have the same words
    i18n = node_eval('i18n.js', 'c.I18N')
    if i18n:
        en, ar = i18n.get('en', {}), i18n.get('ar', {})
        for k in sorted(set(en) - set(ar)):
            if not k.startswith('pk'): P('Arabic is missing the text "%s"' % k)   # pk*: the phone's own screen text, English on purpose
        for k in sorted(set(ar) - set(en)): notes.append('English is missing "%s" (only Arabic has it)' % k)
    # ---- images: size and a rough weight check
    big = [(os.path.getsize('img/' + f) // 1024, f) for f in os.listdir('img') if f.endswith('.webp') and os.path.getsize('img/' + f) > 450 * 1024]
    for kb, f in sorted(big, reverse=True)[:5]: notes.append('image %s is %d KB: consider a lighter export' % (f, kb))
    return problems, notes

if __name__ == '__main__':
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    pr, nt = run(os.path.join(root, 'v2'))
    for m in pr: print('PROBLEM ', m)
    for m in nt: print('note    ', m)
    print('%d problem(s), %d note(s)' % (len(pr), len(nt))); sys.exit(1 if pr else 0)

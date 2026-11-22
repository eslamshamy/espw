#!/usr/bin/env python3
"""Finds (and with --write removes) CSS in v2/style.css that can never match anything.

    python3 tools/prune-css.py            # report only
    python3 tools/prune-css.py --write    # remove the dead rules and unused @keyframes

A rule is dead only when EVERY one of its selectors needs a class or id that appears nowhere in the site's HTML or JavaScript.
Names inside :not() / :is() / :where() / :has() and in [attribute] selectors are ignored (so a rule is never wrongly judged dead),
and a name counts as used if any JS builds class names from its prefix. Comments are left alone.
Run the browser smoke tests afterwards:  node tools/smoke.js
"""
import re, os, sys, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); V2 = os.path.join(ROOT, 'v2')
path = os.path.join(V2, 'style.css'); css = open(path).read()
src = ''.join(open(f).read() for f in glob.glob(V2 + '/*.html') + glob.glob(V2 + '/*.js'))
dyn = set(re.findall(r"['\"`]([a-z][\w-]*-)['\"`]\s*\+", src)) | set(re.findall(r"`([a-z][\w-]*-)\$\{", src))

def used(name):
    return bool(re.search(r'(?<![\w-])' + re.escape(name) + r'(?![\w-])', src)) or any(name.startswith(p) for p in dyn)

def strip_groups(sel):
    """remove :not(...) :is(...) :where(...) :has(...) with balanced parentheses"""
    out, i = '', 0
    while i < len(sel):
        m = re.match(r':(not|is|where|has|matches)\(', sel[i:])
        if m:
            d = 1; i += m.end()
            while i < len(sel) and d:
                d += (sel[i] == '(') - (sel[i] == ')'); i += 1
        else: out += sel[i]; i += 1
    return out

def tokens(sel):
    t = re.sub(r'\[[^\]]*\]', '', strip_groups(sel)); t = re.sub(r'"[^"]*"|\'[^\']*\'', '', t)
    return re.findall(r'[.#]([A-Za-z_][\w-]*)', t)

def split_commas(s):
    out, d, cur = [], 0, ''
    for ch in s:
        if ch in '([': d += 1
        elif ch in ')]': d -= 1
        if ch == ',' and d == 0: out.append(cur); cur = ''
        else: cur += ch
    out.append(cur); return [x.strip() for x in out if x.strip()]

def skip_ws_comments(s, i):
    while i < len(s):
        if s[i].isspace(): i += 1
        elif s.startswith('/*', i): j = s.find('*/', i + 2); i = len(s) if j < 0 else j + 2
        else: break
    return i

def block_end(s, j):
    """s[j] == '{'; returns index just after the matching '}', aware of comments and strings"""
    d = 0; q = None; i = j
    while i < len(s):
        ch = s[i]
        if q: q = None if ch == q else q
        elif s.startswith('/*', i): k = s.find('*/', i + 2); i = len(s) if k < 0 else k + 1
        elif ch in '"\'': q = ch
        elif ch == '{': d += 1
        elif ch == '}':
            d -= 1
            if d == 0: return i + 1
        i += 1
    return len(s)

def walk(s, lo, hi, ctx, out):
    """collect (start, end, head, kind, ctx) for the rules in s[lo:hi]"""
    i = lo
    while i < hi:
        i = skip_ws_comments(s, i)
        if i >= hi: break
        j = i; q = None
        while j < hi and (q or s[j] not in '{;'):
            if q: q = None if s[j] == q else q
            elif s[j] in '"\'': q = s[j]
            j += 1
        if j >= hi or s[j] == ';': i = j + 1; continue
        head = s[i:j].strip(); k = block_end(s, j)
        if head.startswith('@media') or head.startswith('@supports'): walk(s, j + 1, k - 1, head, out)
        elif head.startswith('@keyframes'): out.append((i, k, head, 'keyframes', ctx))
        elif head.startswith('@'): pass
        else: out.append((i, k, head, 'rule', ctx))
        i = k

rules = []; walk(css, 0, len(css), '', rules)
dead = []
for a, b, head, kind, ctx in rules:
    if kind == 'rule':
        sels = split_commas(re.sub(r'/\*.*?\*/', '', head, flags=re.S))
        if sels and all(any(not used(t) for t in tokens(s)) for s in sels): dead.append((a, b, head))
# keyframes nobody references (in the stylesheet itself, or in HTML/JS)
body_wo_kf = css
for a, b, head, kind, ctx in sorted((r for r in rules if r[3] == 'keyframes'), reverse=True): body_wo_kf = body_wo_kf[:a] + body_wo_kf[b:]
for a, b, head, kind, ctx in rules:
    if kind == 'keyframes':
        name = head.split()[1]
        if not re.search(r'(?<![\w-])' + re.escape(name) + r'(?![\w-])', body_wo_kf + src): dead.append((a, b, head))

size = sum(b - a for a, b, _ in dead)
print('%d rules and keyframes can never apply: %d bytes of %d (%.1f%%)' % (len(dead), size, len(css), 100 * size / len(css)))
by_prefix = {}
for _, _, h in dead:
    m = re.search(r'[.#]([A-Za-z]+(?:-[A-Za-z]+)?)', h); k = m.group(1) if m else h[:20]; by_prefix[k] = by_prefix.get(k, 0) + 1
print('mostly:', ', '.join('%s (%d)' % kv for kv in sorted(by_prefix.items(), key=lambda kv: -kv[1])[:14]))
if '--write' not in sys.argv: print('(report only: add --write to remove them)'); sys.exit(0)
new = css
for a, b, _ in sorted(dead, reverse=True): new = new[:a] + new[b:]
for _ in range(4): new = re.sub(r'@(?:media|supports)[^{};]*\{\s*(?:/\*.*?\*/\s*)*\}', '', new, flags=re.S)   # media blocks left empty
new = re.sub(r'\n{3,}', '\n\n', new)
open(path, 'w').write(new); print('wrote %s: %d -> %d bytes' % (os.path.relpath(path, ROOT), len(css), len(new)))

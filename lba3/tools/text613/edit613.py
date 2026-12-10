#!/usr/bin/env python3
# TEXT-613 editor: replace `key: <literal>` in a text file with `key: <new>, key_o613: <old literal>` (EN and HE),
# and make sure the English file imports old613 and calls it at its end. Spec: a JSON list of
# {"file": "ch1.js", "key": "...", "en": "...", "he": "..."} (en/he may be a list for array lines).
import json, re, sys, os
ROOT = sys.argv[1]
spec = json.load(open(sys.argv[2]))
LIT = r"""('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`|\[(?:[^\]'"]|'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")*\])"""

def js(v):
    if isinstance(v, list):
        return '[' + ', '.join(js(x) for x in v) + ']'
    if "'" not in v:
        return "'" + v.replace('\\', '\\\\') + "'"
    return json.dumps(v, ensure_ascii=False)

def edit(path, key, new):
    s = open(path, encoding='utf8').read()
    if re.search(r'(?<![\w$])' + r'o613_' + re.escape(key) + r'\s*:', s):
        # already edited once: just replace the current value, keep the first old
        pat = re.compile(r'(?<![\w$])(' + re.escape(key) + r')(\s*:\s*)' + LIT)
        m = pat.search(s)
        s = s[:m.start()] + m.group(1) + m.group(2) + js(new) + s[m.end():]
        open(path, 'w', encoding='utf8').write(s)
        return
    pat = re.compile(r'(?<![\w$])(' + re.escape(key) + r')(\s*:\s*)' + LIT)
    ms = list(pat.finditer(s))
    if len(ms) != 1:
        raise SystemExit(f'{path}: {key}: {len(ms)} matches')
    m = ms[0]
    old = m.group(3)
    s = s[:m.start()] + m.group(1) + m.group(2) + js(new) + ', o613_' + key + ': ' + old + s[m.end():]
    open(path, 'w', encoding='utf8').write(s)

def ensure_old(path):
    s = open(path, encoding='utf8').read()
    if 'old613' in s:
        return
    s = re.sub(r"(import '\.\./he-text\.js';[^\n]*)", lambda m: m.group(1) + "\nimport { old613 } from '../text613.js';   // (TEXT-613: ?text613=old puts the old lines back)", s, count=1)
    s = s.rstrip('\n') + '\nold613();\n'
    open(path, 'w', encoding='utf8').write(s)

for e in spec:
    en = os.path.join(ROOT, 'src/game/text', e['file'])
    he = os.path.join(ROOT, 'src/game/text/he', e['file'])
    edit(en, e['key'], e['en'])
    edit(he, e['key'], e['he'])
    ensure_old(en)
print('edited', len(spec))

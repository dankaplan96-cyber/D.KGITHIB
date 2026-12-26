#!/usr/bin/env python3
# TEXT-613: put one key back to its old words (EN and HE) and drop its o613_ copy.
# usage: revert613.py <lba3 root> <file.js> <key>
import re, sys
root, fname, key = sys.argv[1:4]
LIT = r"""('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`|\[(?:[^\]'"]|'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")*\])"""
for path in (f'{root}/src/game/text/{fname}', f'{root}/src/game/text/he/{fname}'):
    s = open(path, encoding='utf8').read()
    pat = re.compile(r'(?<![\w$])' + re.escape(key) + r'(\s*:\s*)' + LIT + r',\s*o613_' + re.escape(key) + r'\s*:\s*' + LIT)
    ms = list(pat.finditer(s))
    if len(ms) != 1:
        raise SystemExit(f'{path}: {len(ms)} matches')
    m = ms[0]
    s = s[:m.start()] + key + m.group(1) + m.group(3) + s[m.end():]
    open(path, 'w', encoding='utf8').write(s)
    print('reverted', path)

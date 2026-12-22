#!/usr/bin/env python3
"""Joins src/ into the single-file game.

  python3 build.py            build index.html from src/
  python3 build.py --split    (re)create src/ from index.html

src/shell.html holds the markup; every <script>/<style> block lives in its own file and is
pulled in where the shell says @@INCLUDE name@@. The order in the shell is the load order.
"""
import re, sys, pathlib
ROOT = pathlib.Path(__file__).parent
SRC, OUT = ROOT / 'src', ROOT / 'index.html'

def split():
    text = OUT.read_bytes().decode('utf-8')
    SRC.mkdir(exist_ok=True)
    n = 0
    def take(m):
        nonlocal n
        n += 1
        tag, attrs, body = m.group(1), m.group(2), m.group(3)
        if len(body) < 200 or 'src=' in attrs:
            return m.group(0)
        i = re.search(r'id="([\w-]+)"', attrs)
        name = f"{n:03d}-{i.group(1) if i else tag}.{'js' if tag == 'script' else 'css'}"
        (SRC / name).write_bytes(body.encode('utf-8'))
        return f'<{tag}{attrs}>@@INCLUDE {name}@@</{tag}>'
    shell = re.sub(r'<(script|style)([^>]*)>([\s\S]*?)</\1>', take, text)
    (SRC / 'shell.html').write_bytes(shell.encode('utf-8'))
    return n

def build():
    shell = (SRC / 'shell.html').read_bytes().decode('utf-8')
    return re.sub(r'@@INCLUDE ([\w.-]+)@@', lambda m: (SRC / m.group(1)).read_bytes().decode('utf-8'), shell)

if __name__ == '__main__':
    if '--split' in sys.argv:
        print('blocks', split())
    out = build().encode('utf-8')
    same = OUT.exists() and OUT.read_bytes() == out
    OUT.write_bytes(out)
    print('index.html', len(out), 'bytes', '(unchanged)' if same else '')

"""Puts the 3D picture on top of ../index.html and writes one stand-alone file. The game itself is only read."""
import subprocess, sys, os
D = os.path.dirname(os.path.abspath(__file__)); G = D + '/../index.html'; O = sys.argv[1] if len(sys.argv) > 1 else D + '/../boffiman-3d.html'
NM = os.environ.get('NODE_MODULES', D + '/node_modules')
r = subprocess.run([NM + '/.bin/esbuild', D + '/src/main.js', '--bundle', '--format=iife', '--minify', '--loader:.glb=base64', '--loader:.woff2=dataurl', '--legal-comments=none', '--target=es2020'], env={**os.environ, 'NODE_PATH': NM}, capture_output=True, text=True)
if r.returncode: sys.exit(r.stderr)
safe = lambda t: t.replace('</script', '<\\/script'); rd = lambda p: safe(open(D + '/src/' + p, encoding='utf8').read())
s = open(G, encoding='utf8').read(); i = s.index('<head>') + 6; s = s[:i] + '\n<script>' + rd('iso.js') + '</script>' + s[i:]
i = s.rindex('</body>'); s = s[:i] + '<script>' + rd('start.js') + '</script>\n<!-- three.js, MIT License, (c) three.js authors -->\n<script>' + safe(r.stdout) + '</script>\n' + s[i:]
s = s.replace('<title>', '<title>תלת ממד: ', 1); open(O, 'w', encoding='utf8').write(s); print(O, len(s.encode()) // 1024, 'KB')

import sys, re, html
src, dst = sys.argv[1], sys.argv[2]
L = open(src, encoding='utf-8').read().split('\n')
def inl(t):
    t = html.escape(t)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    return t
title = L[0].lstrip('# ').strip()
head = '''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s</title><style>body{margin:0;font:16px/1.5 Rubik,system-ui,sans-serif;background:#eaf4fb;color:#10202e;padding:16px 18px}
@media(prefers-color-scheme:dark){body{background:#0d1a24;color:#e6eef5}.i{border-color:#24384c!important}.b{border-color:#9cb0c0!important}}
h1{font-size:26px;margin:0 0 4px}h2{font-size:18px;margin:20px 0 6px;color:#2f7fc1}p{margin:2px 0;opacity:.8;font-size:14px}
.i{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-bottom:1px solid #d3e2ee}
.b{flex:none;width:20px;height:20px;border:2px solid #4f6475;border-radius:5px;display:grid;place-items:center;font-size:13px;color:#fff;margin-top:2px}
.done .b{background:#2e8a57;border-color:#2e8a57}.done{opacity:.75}.plain{padding-inline-start:30px}.sub{padding-inline-start:30px;font-size:14px;border-bottom:none;padding:2px 0 2px 0;margin-inline-start:30px}</style></head><body>''' % html.escape(title)
out = [head]
for ln in L:
    if not ln.strip(): continue
    m = re.match(r'^(\s*)- \[( |x)\] (.*)$', ln)
    if ln.startswith('# '): out.append('<h1>%s</h1>' % inl(ln[2:]))
    elif ln.startswith('## '): out.append('<h2>%s</h2>' % inl(ln[3:]))
    elif m:
        d = m.group(2) == 'x'
        out.append('<div class="i%s"><span class="b">%s</span>%s</div>' % (' done' if d else '', '✓' if d else '', inl(m.group(3))))
    elif re.match(r'^\s+- ', ln): out.append('<div class="i sub">• %s</div>' % inl(ln.strip()[2:]))
    elif ln.startswith('- '): out.append('<div class="i plain">%s</div>' % inl(ln[2:]))
    else: out.append('<p>%s</p>' % inl(ln.strip()))
out.append('</body></html>')
open(dst, 'w', encoding='utf-8').write('\n'.join(out) + '\n')

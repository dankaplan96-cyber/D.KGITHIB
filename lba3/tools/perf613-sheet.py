# PERF-RESEARCH-613: the before / after sheet from tools/perf613-sheet.mjs's four pictures.
#   python3 tools/perf613-sheet.py <dir with the pngs> <sheet.jpg>
import sys, os
from PIL import Image, ImageDraw, ImageChops
src, out = sys.argv[1], sys.argv[2]
rows = [('otringal', "Otringal's plaza"), ('citadel', "Citadel's square")]
pad, top = 6, 22
W, H = Image.open(os.path.join(src, 'otringal-now.png')).size
sheet = Image.new('RGB', (3 * W + 4 * pad, 2 * (H + top) + 3 * pad), (24, 24, 28)); d = ImageDraw.Draw(sheet)
for r, (pid, name) in enumerate(rows):
    a = Image.open(os.path.join(src, pid + '-before.png')).convert('RGB'); b = Image.open(os.path.join(src, pid + '-now.png')).convert('RGB')
    diff = ImageChops.difference(a, b); n = sum(1 for p in diff.getdata() if p != (0, 0, 0))
    mark = diff.point(lambda v: 255 if v else 0)
    y = pad + r * (H + top + pad)
    for c, (im, label) in enumerate([(a, name + ': as before (?perf613shadow=old)'), (b, name + ': now'), (mark, 'differing pixels (two separate walks: the people, the sea and the clouds moved; shadow edges are the thin lines)')]):
        x = pad + c * (W + pad); d.text((x + 2, y + 4), label, fill=(230, 230, 230)); sheet.paste(im, (x, y + top))
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
sheet.save(out, quality=72, optimize=True); print(out, os.path.getsize(out) // 1024, 'KB')

#!/usr/bin/env python3
"""LOW-613: the side-by-side sheet from tools/low613-probe.mjs's pictures and counts.
   python3 tools/low613-sheet.py <shots dir> <probe json> <out.jpg>
   Each row a view (Citadel street, Desert Island, Zeelich): old Low | new Low | Balanced, the view's counts under each."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D, J, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
probe = json.load(open(J))
COLS = [('old', 'old Low (?low613=old)'), ('low', 'new Low'), ('balanced', 'Balanced')]
ROWS = [('street', 'Citadel, the populated street (the benchmark\'s street route, Follow camera)'), ('desert', 'Desert Island, the arrival point'), ('zeelich', 'Zeelich, the busiest street spot')]
TW, TH, PAD, HEAD = 560, 315, 8, 74
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F, FS, FT = font(15), font(12), font(19)
W = PAD + len(COLS) * (TW + PAD)
H = HEAD + len(ROWS) * (22 + TH + 34 + PAD) + 6
S = Image.new('RGB', (W, H), (24, 24, 28))
d = ImageDraw.Draw(S)
d.text((PAD, 8), 'LOW-613: the new Low, half way between the old Low and Balanced  -  old Low | new Low | Balanced', fill=(240, 240, 240), font=FT)
d.text((PAD, 36), 'automated runtime only (SwiftShader, headless Chromium, 1280x720 window, dPR 1, Resolution Full, ?sky=golden). Not measured on hardware.', fill=(220, 200, 140), font=FS)
d.text((PAD, 52), 'Under each: draw calls main+shadow, triangles main+shadow, render target and MSAA, lights. SwiftShader frame ms are relative only.', fill=(200, 190, 150), font=FS)
y = HEAD
for place, cap in ROWS:
    d.text((PAD, y), cap, fill=(235, 235, 235), font=F)
    y += 22
    for i, (cfg, name) in enumerate(COLS):
        x = PAD + i * (TW + PAD)
        p = os.path.join(D, f'{place}-{cfg}.jpg')
        if os.path.exists(p):
            im = Image.open(p).convert('RGB').resize((TW, TH), Image.LANCZOS)
            S.paste(im, (x, y))
        d.rectangle((x, y, x + 12 + int(d.textlength(name, font=F)), y + 20), fill=(0, 0, 0))
        d.text((x + 5, y + 2), name, fill=(255, 230, 120), font=F)
        r = probe.get(cfg, {}).get(place)
        if r:
            t1 = f"calls {r['main']}+{r['shadow']} · tris {r['mainTris']//1000}k+{r['shadowTris']//1000}k · {r['rt']} MSAA {r['msaa']} · {r['pool']} lights"
            t2 = f"shadows {r['map'] or 'off'} {r['filter'] if r['shadows'] else ''} · trees {r['treeNear']} m · grass {r['smallFar']} m x{r['small']} · sea {'new' if r['sea'] else 'old'} · SwiftShader {r['msMedian']} ms"
            d.text((x, y + TH + 2), t1, fill=(210, 210, 210), font=FS)
            d.text((x, y + TH + 17), t2, fill=(190, 190, 190), font=FS)
    y += TH + 34 + PAD
S.save(OUT, quality=88)
print('wrote', OUT, S.size)

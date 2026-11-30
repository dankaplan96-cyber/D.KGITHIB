#!/usr/bin/env python3
"""CLOTHES-177: the before/after sheet from tools/clothes177-shots.mjs's pictures (docs/lba-maturity/CLOTHES-177.md).
   python3 tools/clothes177-sheet.py <shots dir> <out.jpg>
   Top: each row of the cast at the play camera, BEFORE | AFTER. Then each look close, front and three-quarter,
   BEFORE | AFTER, two looks a line. A JPEG kept under 2 MB (the quality stepped down until it fits)."""
import glob, io, json, os, sys
from PIL import Image, ImageDraw, ImageFont

D, OUT = sys.argv[1], sys.argv[2]
PAD = 8


def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, n)
    return ImageFont.load_default()


F, FS, FT = font(15), font(13), font(20)
infos = {}
for p in glob.glob(os.path.join(D, 'info-*-*.json')):
    j = json.load(open(p))
    if 'switch' not in j or 'cast' not in j:
        continue   # (not clothes177-shots.mjs's)
    row = os.path.basename(p)[5:-5].rsplit('-', 1)[0]
    infos.setdefault(row, {})[j['tag']] = j
rows = sorted(infos)
looks = []
for r in rows:
    for n in infos[r].get('after', infos[r].get('before', {})).get('cast', []):
        if n != 'twinsen' and n not in looks:
            looks.append(n)

GW, GH, GBOX = 900, 330, (150, 150, 1130, 510)          # the play camera: the row's band
CW, CH_, CBOX = 250, 400, (440, 0, 840, 640)             # a close shot: the middle of the frame
LINE = 2 * (4 * CW + 3 * PAD) + 3 * PAD
W = max(PAD + 2 * (GW + PAD), LINE)
HEAD = 84
H = HEAD + len(rows) * (GH + 30 + PAD) + ((len(looks) + 1) // 2) * (CH_ + 30 + PAD) + 10
S = Image.new('RGB', (W, H), (24, 24, 28))
d = ImageDraw.Draw(S)
d.text((PAD, 8), 'CLOTHES-177: the townspeople in everyday colours (P177)  -  BEFORE (the game now) | AFTER (?clothes177=1)', fill=(240, 240, 240), font=FT)
d.text((PAD, 40), "automated runtime only (SwiftShader, headless Chromium, 1280x720, High); the game's own renderer at Citadel's square, noon, the idle frozen. Colours only: the same models.", fill=(220, 200, 140), font=FS)
d.text((PAD, 58), "Twinsen stands in each play-camera row for scale (unchanged). 'look#n' = DRESS-1's n-th other dress of the look (the people who share the model).", fill=(200, 190, 150), font=FS)
y = HEAD


def paste(name, box, w, h, x, y):
    p = os.path.join(D, name + '.png')
    if not os.path.exists(p):
        d.text((x + 10, y + 10), 'missing: ' + name, fill=(255, 120, 120), font=FS)
        return
    im = Image.open(p).convert('RGB').crop(box)
    im.thumbnail((w, h))
    S.paste(im, (x + (w - im.width) // 2, y))


for r in rows:
    cast = infos[r].get('after', infos[r].get('before'))['cast']
    d.text((PAD, y), f'Play camera (Follow): ' + ', '.join(cast), fill=(235, 235, 235), font=F)
    y += 24
    for i, tag in enumerate(('before', 'after')):
        x = PAD + i * (GW + PAD)
        paste(f'game-{r}-{tag}', GBOX, GW, GH, x, y)
        k = infos[r].get(tag, {}).get('res', {}).get(f'game-{r}')
        lab = tag.upper() + (f"   draws {k['calls']}, tris {k['tris']:,}, programs {k['programs']}" if k else '')
        d.text((x + 6, y + GH - 20), lab, fill=(255, 255, 255), font=FS)
    y += GH + 6 + PAD
for i in range(0, len(looks), 2):
    for j, n in enumerate(looks[i:i + 2]):
        x0 = PAD + j * (4 * CW + 3 * PAD + 3 * PAD)
        d.text((x0, y), f'{n}: front, three-quarter', fill=(235, 235, 235), font=F)
        f = n.replace('#', '-')
        for k, (shot, tag) in enumerate((('c', 'before'), ('c', 'after'), ('c3', 'before'), ('c3', 'after'))):
            x = x0 + k * (CW + PAD)
            paste(f'{shot}-{f}-{tag}', CBOX, CW, CH_, x, y + 24)
            d.text((x + 6, y + 24 + CH_ - 20), tag.upper(), fill=(255, 255, 255), font=FS)
    y += CH_ + 30 + PAD
for q in (85, 80, 74, 68, 60, 50):
    b = io.BytesIO()
    S.save(b, 'JPEG', quality=q, optimize=True)
    if b.tell() <= 2_000_000:
        break
open(OUT, 'wb').write(b.getvalue())
print(OUT, S.size, f'{b.tell() / 1e6:.2f} MB, quality {q}')

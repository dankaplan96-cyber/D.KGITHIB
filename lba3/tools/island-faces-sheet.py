# ISLAND-FACES (registry row 353): the before/after sheet from tests/island-faces.mjs's pictures (TAG=old with
# QUERY=islandfaces=old, TAG=new without): old left, new right; per person and view the frame as captured and a crop
# round his head (the test's <TAG>-meta.json: the head's place on screen), enlarged so the face can be judged.
#   python3 tools/island-faces-sheet.py <pictures dir> captures/island-faces/sheet.jpg [<lookdev dir>]
# With a lookdev dir: a last part from lookdev.html (neutral light, the same model files, ?islandfaces=old left): each one
# turned round (front, three-quarter, side, back; turn-<look>-<old|new>.png) and his head close up talking under a smile and
# concerned (mouth-*, concern-*), since the game's camera never comes this close (rooms keep their fixed camera in a talk).
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFont

SRC, OUT = sys.argv[1], sys.argv[2]
LD = sys.argv[3] if len(sys.argv) > 3 else None
FW, FH = 560, 315          # a frame, scaled from 960x540
CW, CH = 560, 315          # a crop round the head, enlarged
LAB = 28


def font(sz):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, sz)
    return ImageFont.load_default()


F, FB = font(16), font(20)
meta = {t: json.load(open(os.path.join(SRC, t + '-meta.json'))) for t in ('old', 'new')}


def frame(tag, view):
    return Image.open(os.path.join(SRC, f'{tag}-{view}.png')).convert('RGB')


WHO = [('merrow', 'Merrow (p68_merrow, a Rabbibunny), the Library\'s keeper, in the Library'),
       ('corvel', 'Captain Corvel (p68_corvel, a Rabbibunny), at the ferry pier\'s head'),
       ('pember', 'Pember (p68_pember, a Grobo), the tavern keeper, behind his counter')]
VIEWS = [('play', "play view: the game's follow camera, Twinsen a few metres before him", 3.5),
         ('talk', "dialogue: the game's talk camera, Twinsen before him, E pressed", 2.2)]
rows = []
for who, name in WHO:
    for view, title, k in VIEWS:
        v = f'{who}-{view}'
        if not all(os.path.exists(os.path.join(SRC, f'{t}-{v}.png')) for t in ('old', 'new')) or not all(meta[t].get(v) for t in ('old', 'new')):
            continue
        pair_f = [frame(t, v).resize((FW, FH), Image.LANCZOS) for t in ('old', 'new')]
        # (each side cropped round its own head, both at the larger of the two heads' size, so a bigger head is not cropped)
        hp = max(12, meta['old'][v]['headPx'], meta['new'][v]['headPx'])
        pair_c = []
        for t in ('old', 'new'):
            im = frame(t, v)
            h = hp * k
            w = h * CW / CH
            cx, cy = meta[t][v]['head']
            cy += 0.15 * hp   # (the test's head point is the middle of head bone -0.04 .. +0.36 m: centred a little lower, on the face)
            box = (int(cx - w / 2), int(cy - h * 0.5), int(cx + w / 2), int(cy + h * 0.5))
            pair_c.append(im.crop(box).resize((CW, CH), Image.LANCZOS))
        rows.append((f'{name}: {title}', pair_f, f'crop round the head, {k:g} head heights tall, enlarged {CH / (hp * k):.1f}x', pair_c))
# (lookdev rows: (title, [old, new]) at FW wide each)
lrows = []
if LD:
    for look, nm in (('p68Merrow', 'Merrow'), ('p68Corvel', 'Corvel'), ('p68Pember', 'Pember')):
        pair = [Image.open(os.path.join(LD, f'turn-{look}-{t}.png')).convert('RGB') for t in ('old', 'new')]
        lrows.append((f'lookdev: {nm} turned round (front, 3/4, side, back), idle', [im.resize((FW, int(im.height * FW / im.width)), Image.LANCZOS) for im in pair]))
        pair = []
        for t in ('old', 'new'):
            a, b = (Image.open(os.path.join(LD, f'{k}-{look}-{t}.png')).convert('RGB') for k in ('mouth', 'concern'))
            c = Image.new('RGB', (a.width + b.width, max(a.height, b.height))); c.paste(a, (0, 0)); c.paste(b, (a.width, 0))
            pair.append(c.resize((FW, int(c.height * FW / c.width)), Image.LANCZOS))
        lrows.append((f'lookdev: {nm}\'s head, talking under a smile (left) and concerned (right)', pair))
W = 2 * FW + 30
H = 70 + sum(2 * LAB + FH + CH + 18 for _ in rows) + sum(LAB + p[0].height + 14 for _, p in lrows) + 30
S = Image.new('RGB', (W, H), (28, 30, 34))
d = ImageDraw.Draw(S)
d.text((12, 10), "Principal Island, chapter 17 (staged-c17-mid): Merrow, Corvel, Pember", font=FB, fill=(240, 240, 240))
d.text((12, 40), 'LEFT: before (?islandfaces=old)    RIGHT: after (default)    automated runtime only (SwiftShader)', font=F, fill=(250, 210, 120))
y = 70
for title, pf, ct, pc in rows:
    d.text((12, y + 5), title, font=F, fill=(220, 220, 220))
    y += LAB
    for i, im in enumerate(pf):
        S.paste(im, (i * (FW + 30), y))
    y += FH
    d.text((12, y + 5), ct, font=F, fill=(180, 180, 180))
    y += LAB
    for i, im in enumerate(pc):
        S.paste(im, (i * (FW + 30), y))
    y += CH + 18
for title, pair in lrows:
    d.text((12, y + 5), title, font=F, fill=(220, 220, 220))
    y += LAB
    for i, im in enumerate(pair):
        S.paste(im, (i * (FW + 30), y))
    y += pair[0].height + 14
d.text((12, H - 26), 'new: the adult Rabbibunnies\' round head, eyes and neck (no fuller body); Pember the adult Grobos\' legs, eyes, mouth and height', font=F, fill=(160, 160, 160))
os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True)
S.save(OUT, quality=88)
print(OUT, S.size)

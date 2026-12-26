# ONDINE-FACE (registry row 349): the before/after sheet from tests/ondine-face.mjs's pictures (TAG=old with
# QUERY=ondineface=old, TAG=new without): old left, new right; per view the frame as captured and a crop round her head
# (the test's <TAG>-meta.json: her head's place on screen), enlarged so the face can be judged.
#   python3 tools/ondine-face-sheet.py <pictures dir> captures/ondine-face/sheet.jpg
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFont

SRC, OUT = sys.argv[1], sys.argv[2]
FW, FH = 640, 360          # a frame, scaled from 960x540
CW, CH = 640, 360          # a crop round the head, enlarged
LAB = 30


def font(sz):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, sz)
    return ImageFont.load_default()


F, FB = font(17), font(21)
meta = {t: json.load(open(os.path.join(SRC, t + '-meta.json'))) for t in ('old', 'new')}


def frame(tag, view):
    return Image.open(os.path.join(SRC, f'{tag}-{view}.png')).convert('RGB')


# (view, title, crop scale: the crop's height in heads); the crop's scale is taken from the OLD picture's head so both sides
# show the same patch of the screen at the same enlargement
ROWS = [('play', 'Play view: the placed camera of the stall shot (tests/ch17restore.mjs), high three-quarter from the front', 3.2),
        ('talk', "Dialogue: the game's talk camera, Twinsen at the counter, E pressed", 2.2),
        ('lio', "Dialogue: her son Lio (p68Lio) on the quay: his own model now too (the model itself not changed)", 2.2)]
rows = []
for view, title, k in ROWS:
    if not all(os.path.exists(os.path.join(SRC, f'{t}-{view}.png')) for t in ('old', 'new')):
        continue
    pair_f, pair_c = [], []
    for t in ('old', 'new'):
        pair_f.append(frame(t, view).resize((FW, FH), Image.LANCZOS))
    # one patch for both: the old picture's head place and size (the camera is the same; the head moved little)
    m0 = meta['old'][view]
    for t in ('old', 'new'):
        im = frame(t, view)
        hp = max(12, m0['headPx'])
        h = hp * k
        w = h * CW / CH
        cx, cy = m0['head']
        box = (int(cx - w / 2), int(cy - h * 0.48), int(cx + w / 2), int(cy + h * 0.52))
        pair_c.append(im.crop(box).resize((CW, CH), Image.LANCZOS))
    rows.append((title, pair_f, f'crop round the head, {k:g} head heights tall, enlarged {CH / (hp * k):.1f}x', pair_c))
W = 2 * FW + 30
H = 70 + sum(2 * LAB + FH + CH + 20 for _ in rows) + 30
S = Image.new('RGB', (W, H), (28, 30, 34))
d = ImageDraw.Draw(S)
d.text((12, 10), "Ondine (p68_hessa, look p68Hessa): her face at chapter 17's stall once it is built (staged-c17-mid + the stall's after-state)", font=FB, fill=(240, 240, 240))
d.text((12, 40), 'LEFT: before (?ondineface=old)    RIGHT: after (default)    automated runtime only (SwiftShader)', font=F, fill=(250, 210, 120))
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
    y += CH + 20
d.text((12, H - 26), 'old: the sculpted stand-in she wore in play    new: her own model (story/p68.js waits for it), reworked head, neck, brows, smile', font=F, fill=(160, 160, 160))
os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True)
S.save(OUT, quality=88)
print(OUT, S.size)

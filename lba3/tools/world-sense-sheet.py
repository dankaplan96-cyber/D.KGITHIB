#!/usr/bin/env python3
"""WORLD-SENSE (P229 + P233): the before/after sheet from tests/world-sense.mjs's SHOTS pictures.
   python3 tools/world-sense-sheet.py <before dir> <after dir> <out.jpg>
   before: SHOTS of a run with QUERY='&worldsense=old' (the jukebox where it stood, the signs without their colliders);
   after: SHOTS of a plain run. One row per picture name found in both: the tavern from the door's side, then each
   sampled sign as he walked at its board's far end by the keyboard (the picture is taken where the walk ended)."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

B, A, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
TW, TH, PAD, HEAD, LAB = 480, 270, 6, 70, 22
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F, FT = font(14), font(18)
names = sorted(n for n in os.listdir(A) if n.endswith('.jpg') and os.path.exists(os.path.join(B, n)))
names.sort(key=lambda n: (not n.startswith('tavern'), n))
CAP = {'tavern-game.jpg': "Chez Luc (Citadel): the jukebox mid-room by the stair's foot -> against the gallery's face, by the cellar door"}
W = PAD + 2 * (TW + PAD)
H = HEAD + len(names) * (TH + LAB + PAD) + 8
S = Image.new('RGB', (W, H), (22, 22, 26))
d = ImageDraw.Draw(S)
d.text((PAD, 8), 'WORLD-SENSE (P229 signs, P233 the jukebox): before (?worldsense=old) | after', fill=(240, 240, 240), font=FT)
d.text((PAD, 36), 'automated runtime only (SwiftShader, headless): the game camera; the sign rows end where a keyboard walk at the board stopped', fill=(220, 200, 140), font=F)
y = HEAD
for n in names:
    cap = CAP.get(n) or ('walked at: ' + n[5:-4].replace('-', ' '))
    d.text((PAD, y), cap, fill=(255, 225, 150), font=F)
    y += LAB
    for i, D in enumerate((B, A)):
        im = Image.open(os.path.join(D, n)).convert('RGB').resize((TW, TH))
        S.paste(im, (PAD + i * (TW + PAD), y))
    y += TH + PAD
os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True)
S.save(OUT, quality=82)
print('wrote', OUT, len(names), 'rows')

#!/usr/bin/env python3
# PORT-312: the arrival film's step-off strip from tests/port312.mjs's film frames (ONLY=film writes <tag>-film-NN.jpg,
# one every 0.25 s of the arrival film from its first sample, and results.json's film.<tag>.samples: [film time, his body
# shown, metres from the pad's middle, state]). Two rows, ?port312=old and option B, from the sample before he is first
# seen to the last frame kept.
# usage: python3 tools/port312-film-strip.py [<raw dir> [<out.jpg>]]   (default captures/port-312/raw ->
#        captures/port-312/film-stepoff.jpg). The frames are not kept in the repository: run ONLY=film first.
import json
import sys
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/port-312/raw'
out = sys.argv[2] if len(sys.argv) > 2 else 'captures/port-312/film-stepoff.jpg'
R = json.load(open(f'{src}/results.json'))['film']
W, H, CAP, TOP, N = 400, 225, 22, 50, 7
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    bold = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
except OSError:
    font = bold = ImageFont.load_default()


def picks(S):
    first = next(i for i, s in enumerate(S) if s[1])
    last = min(len(S), 40) - 1
    # the sample before he is seen, the first three after, then evenly to the last frame kept
    idx = [max(0, first - 1), first, first + 1, first + 2]
    rest = N - len(idx)
    idx += [first + 2 + round((last - first - 2) * (k + 1) / rest) for k in range(rest)]
    return first, sorted(set(i for i in idx if i <= last))


rows = []
for tag, head in (('old', '?port312=old'), ('new', 'option B (PORT-312)')):
    S = R[tag]['samples']
    first, idx = picks(S)
    rows.append((tag, head, S, first, idx))
cols = max(len(r[4]) for r in rows)
sheet = Image.new('RGB', (cols * W, TOP + len(rows) * (CAP + H)), (24, 24, 24))
d = ImageDraw.Draw(sheet)
d.text((8, 6), 'PORT-312: the arrival film at Zeelich Spaceport (Citadel -> Zeelich by the pad\'s menu): he steps off the ship. Old and option B.', fill=(235, 235, 235), font=bold)
d.text((8, 27), 'Automated runtime only (SwiftShader, headless Chromium). Stills 0.25 s apart: they show where he is, not how smoothly he moves.', fill=(200, 200, 200), font=font)
y = TOP
for tag, head, S, first, idx in rows:
    d.text((8, y + 3), f'{head}: first seen at film time {S[first][0]} s, {S[first][2]} m from the pad\'s middle (the drawn hull is about 5.0 m)', fill=(255, 220, 120), font=font)
    for j, i in enumerate(idx):
        x = j * W
        im = Image.open(f'{src}/{tag}-film-{i:02d}.jpg').convert('RGB').resize((W, H))
        sheet.paste(im, (x, y + CAP))
        s = S[i]
        t = (f'in play after the film, {s[2]} m from the pad' if s[3] == 'play'
             else f't {s[0]} s, ' + (f'{s[2]} m from the pad' if s[1] else 'not off the ship yet'))
        d.rectangle([x, y + CAP + H - 20, x + 8 + d.textlength(t, font=font), y + CAP + H], fill=(0, 0, 0))
        d.text((x + 4, y + CAP + H - 18), t, fill=(240, 240, 240), font=font)
    y += CAP + H
sheet.save(out, quality=84)
print(out, sheet.size)

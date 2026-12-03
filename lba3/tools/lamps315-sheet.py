#!/usr/bin/env python3
"""LAMPS-315: the old/new sheet from tools/lamps315-shots.mjs's pictures and info.json.
   python3 tools/lamps315-sheet.py <shots dir> <out.jpg>
   One row per place and hour: old (?lamps315=old) | a close-up of its lamp's globe | new | the new close-up. Under each
   picture: the pool's real lights lit (their strengths), the term's lamps, draw calls. LOW=<shots dir of a Q=low run>:
   its rows added after, marked "preset Low"."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D, OUT = sys.argv[1], sys.argv[2]
TW, TH, CW, PAD, HEAD, LAB = 448, 252, 252, 6, 70, 22
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F, FS, FT = font(14), font(12), font(19)
info = json.load(open(os.path.join(D, 'info.json')))
SPOTS = [s for s in (os.environ.get('SPOTS') or 'square,zeelich,quay').split(',')]
SKIES = ('dawn', 'morning', 'noon', 'dusk', 'night')
rows = [(D, info, s, k, '') for s in SPOTS for k in SKIES if f'{s}-{k}-old' in info and f'{s}-{k}-new' in info]
LOW = os.environ.get('LOW')
if LOW:
    li = json.load(open(os.path.join(LOW, 'info.json')))
    rows += [(LOW, li, s, k, ', preset Low (no bloom)') for s in SPOTS for k in SKIES if f'{s}-{k}-old' in li and f'{s}-{k}-new' in li]
NAMES = {'p68': 'Principal Island: the quay (twelve lamps with a builder\'s light each)', 'square': "Citadel's square (the photo's lamps: blue globes, the builder's light in two)", 'zeelich': 'Zeelich: the street where he arrives (lanterns)', 'quay': "Citadel's quay: the blue-globe lamp with a builder's light"}
W = PAD + 2 * (TW + CW + 2 * PAD) + PAD
H = HEAD + len(rows) * (TH + LAB + 18 + PAD) + 10
S = Image.new('RGB', (W, H), (22, 22, 26))
d = ImageDraw.Draw(S)
d.text((PAD, 8), "LAMPS-315: street lamps by the hour — old (?lamps315=old) | new (default); High unless marked; beside each: a globe, closer", fill=(240, 240, 240), font=FT)
d.text((PAD, 36), 'automated runtime only (SwiftShader, headless Chromium, 960x540): the pictures show the look; counts are counts, no GPU time', fill=(220, 200, 140), font=F)
def crop(img, at):
    w, h = img.size; x, y = int(at[0] * w), int(at[1] * h)
    r = 70
    box = (max(0, min(w - 2 * r, x - r)), max(0, min(h - 2 * r, y - r)))
    return img.crop((box[0], box[1], box[0] + 2 * r, box[1] + 2 * r)).resize((CW, CW), Image.LANCZOS)
y = HEAD
for dd, inf, spot, sky, note in rows:
    d.text((PAD, y), f'{NAMES.get(spot, spot)} — {sky}{note}', fill=(255, 225, 150), font=F)
    y += 18
    x = PAD
    for tag in ('old', 'new'):
        nm = f'{spot}-{sky}-{tag}'; r = inf[nm]
        img = Image.open(os.path.join(dd, nm + '.png')).convert('RGB')
        S.paste(img.resize((TW, TH), Image.LANCZOS), (x, y))
        S.paste(crop(img, r['globe']), (x + TW + PAD, y))
        d.rectangle([x, y, x + TW + PAD + CW, y + TH], outline=(90, 90, 100) if tag == 'old' else (120, 170, 110))
        lit = r.get('lit') or []
        d.text((x, y + TH + 3), f"{tag}: real lights lit {len(lit)} {lit[:3] if lit else ''}  term {r.get('term')}  calls {r.get('calls')}", fill=(200, 200, 200), font=FS)
        x += TW + CW + 2 * PAD
    y += TH + LAB + PAD
S.save(OUT, quality=88)
print('wrote', OUT, S.size)

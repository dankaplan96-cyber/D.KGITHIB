#!/usr/bin/env python3
"""SHARP-613: Balanced before / after from tools/sharp613-probe.mjs's pictures, with a 2x crop of a face or a sign.
   python3 tools/sharp613-sheet.py <shots dir> <out.jpg> [<low sheet.jpg> <combined.jpg>]
   Each view: old Balanced at full resolution | old Balanced at its old 85 % floor (where it went under load) | new
   Balanced (floor 1.0, sharpened). With the last two arguments it also stacks LOW-613's sheet over this one."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D, OUT = sys.argv[1], sys.argv[2]
probe = json.load(open(os.path.join(D, 'sharp613-probe.json')))
COLS = [('old-full', 'old Balanced, 100 %'), ('old-floor', 'old Balanced at its 85 % floor (under load)'), ('new-full', 'new Balanced (floor 1.0, sharpened)')]
# (view, caption, crop box in the 1280x720 canvas: 280x157, shown 2x)
ROWS = [('street', 'Citadel street - crop: the shop front, its keeper and the awning', (440, 95, 720, 252)),
        ('desert', 'Desert Island arrival - crop: the signboard and the fence at the top of the ramp', (520, 40, 800, 197)),
        ('zeelich', 'Zeelich, the arrival pier - crop: the house front, its tiles and window', (130, 60, 410, 217))]
TW, TH, CW, CH, PAD, HEAD = 560, 315, 560, 314, 8, 92
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F, FS, FT = font(15), font(12), font(19)
W = PAD + len(COLS) * (TW + PAD)
H = HEAD + len(ROWS) * (22 + TH + 4 + CH + 22 + PAD) + 6
S = Image.new('RGB', (W, H), (24, 24, 28))
d = ImageDraw.Draw(S)
d.text((PAD, 8), 'SHARP-613: a sharper Balanced  -  old (?sharp613=old) | old at its 85 % floor | new', fill=(240, 240, 240), font=FT)
d.text((PAD, 36), 'automated runtime only (SwiftShader, headless Chromium). The user\'s kind of screen: an integrated GPU (forced) on a devicePixelRatio 1.475 window, so', fill=(220, 200, 140), font=FS)
d.text((PAD, 52), 'Balanced draws at pixel ratio 1.0 (1280x720) and the browser stretches it. Pictures are the canvas as drawn; crops are enlarged 2x (bilinear, like the stretch).', fill=(220, 200, 140), font=FS)
d.text((PAD, 68), 'Sharpening cost on SwiftShader (on vs off, alternated, same view): within its noise at all three views. Not measured on hardware.', fill=(200, 190, 150), font=FS)
y = HEAD
for place, cap, box in ROWS:
    d.text((PAD, y), cap, fill=(235, 235, 235), font=F)
    y += 22
    for i, (k, name) in enumerate(COLS):
        x = PAD + i * (TW + PAD)
        p = os.path.join(D, f'sharp-{place}-{k}.jpg')
        if not os.path.exists(p): continue
        im = Image.open(p).convert('RGB')
        S.paste(im.resize((TW, TH), Image.LANCZOS), (x, y))
        sx, sy = TW / im.width, TH / im.height
        d.rectangle((x + box[0] * sx, y + box[1] * sy, x + box[2] * sx, y + box[3] * sy), outline=(255, 230, 120))
        d.rectangle((x, y, x + 12 + int(d.textlength(name, font=F)), y + 20), fill=(0, 0, 0))
        d.text((x + 5, y + 2), name, fill=(255, 230, 120), font=F)
        S.paste(im.crop(box).resize((CW, CH), Image.BILINEAR), (x, y + TH + 4))
        mode, part = k.split('-')
        st = probe.get(mode, {}).get(place, {}).get('floorState' if part == 'floor' else 'full', {})
        t = f"scene {round(st.get('scale', 1) * 100)} % · pixel ratio {st.get('pr')} · sharpen {st.get('sharpen')} · floor {st.get('floor')}"
        if mode == 'new' and probe['new'][place].get('cost'):
            c = probe['new'][place]['cost']; t += f" · SwiftShader on {c['onMedian']} / off {c['offMedian']} ms"
        d.text((x, y + TH + 4 + CH + 3), t, fill=(200, 200, 200), font=FS)
    y += TH + 4 + CH + 22 + PAD
S.save(OUT, quality=88)
print('wrote', OUT, S.size)
if len(sys.argv) > 4:
    A = Image.open(sys.argv[3]).convert('RGB'); B = S
    C = Image.new('RGB', (max(A.width, B.width), A.height + B.height + 12), (12, 12, 14))
    C.paste(A, (0, 0)); C.paste(B, (0, A.height + 12))
    C.save(sys.argv[4], quality=86)
    print('wrote', sys.argv[4], C.size)

# CLUTTER-613 part 2: the before/after sheet at 1x. Run from lba3/ after tests/clutter613.mjs FIXES=tools/clutter613b-fixes.json
# with TAG=before (Q='clutter613=old') and TAG=after:
#   python3 tools/clutter613b-sheet.py  -> captures/clutter613b/sheet.jpg
# One row per fix: left the nearer look with ?clutter613=old, right the same view by default (960 x 540 each, not scaled).
# Evidence: automated runtime only (SwiftShader); judged by the agent, not a person.
import json, os, textwrap
from PIL import Image, ImageDraw, ImageFont
def font(n):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
    except Exception: return ImageFont.load_default()
F, FB = font(15), font(20)
L = json.load(open('tools/clutter613b-fixes.json'))
W, H, LAB, PAD, TOP = 960, 540, 44, 6, 34
S = Image.new('RGB', (2 * W + 3 * PAD, TOP + len(L) * (LAB + H + PAD)), '#14161a'); d = ImageDraw.Draw(S)
d.text((PAD, 8), 'CLUTTER-613 part 2: left ?clutter613=old, right default (the nearer look). Automated runtime only (SwiftShader); judged by the agent, not a person.', fill='#e8e0c8', font=F)
for i, s in enumerate(L):
    y = TOP + i * (LAB + H + PAD)
    for k, line in enumerate(textwrap.wrap(f"{s['n']}. {s['area']}: {s['what']}", 250)[:2]): d.text((PAD, y + 2 + k * 19), line, fill='#e8e0c8', font=F)
    for k, t in enumerate(['before', 'after']):
        p = f"captures/clutter613/{s['area']}/tiles/fix{s['n']}-{t}-close.jpg"
        im = Image.open(p).convert('RGB') if os.path.exists(p) else Image.new('RGB', (W, H), '#402020')
        x = PAD + k * (W + PAD); S.paste(im, (x, y + LAB))
        d.text((x + 8, y + LAB + 6), '?clutter613=old' if t == 'before' else 'default (fixed)', fill='#ffff40', font=FB, stroke_width=2, stroke_fill='#000000')
os.makedirs('captures/clutter613b', exist_ok=True)
S.save('captures/clutter613b/sheet.jpg', quality=80); print('captures/clutter613b/sheet.jpg', S.size)

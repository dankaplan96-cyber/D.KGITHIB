# CLUTTER-613 part 3: the before/after sheet at 1x. Run from lba3/ after tests/clutter613.mjs FIXES=tools/clutter613c-fixes.json
# with TAG=before (Q='clutter613=old') and TAG=after:
#   python3 tools/clutter613c-sheet.py  -> captures/clutter613c/sheet.jpg
#   python3 tools/clutter613c-sheet.py tops <old dir> <new dir>  -> captures/clutter613c/otringal-homes.jpg (from above)
# One row per fix: left the nearer look with ?clutter613=old, right the same view by default (960 x 540 each, not scaled).
# Evidence: automated runtime only (SwiftShader); judged by the agent, not a person.
import json, os, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
def font(n):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
    except Exception: return ImageFont.load_default()
F, FB = font(15), font(20)
if len(sys.argv) > 1 and sys.argv[1] == 'tops':
    # python3 tools/clutter613c-sheet.py tops <old dir> <new dir>: the rooms from above (tools/clutter613c-tops.mjs), each
    # pair left ?clutter613=old, right default, three pairs to a row (each view 960 x 540 shown at 640 x 360)
    old, new = sys.argv[2], sys.argv[3]
    ids = sorted(f[:-4] for f in os.listdir(new) if f.endswith('.jpg'))
    W, H, LAB, PAD, TOP, N = 640, 360, 24, 6, 34, 3
    tw = 2 * W + PAD
    S = Image.new('RGB', (N * tw + (N + 1) * PAD * 3, TOP + -(-len(ids) // N) * (LAB + H + PAD)), '#14161a'); d = ImageDraw.Draw(S)
    d.text((PAD, 8), 'CLUTTER-613 part 3: the isle homes changed, from above; each pair left ?clutter613=old, right default. Automated runtime only (SwiftShader).', fill='#e8e0c8', font=F)
    for i, rid in enumerate(ids):
        x0, y = PAD * 3 + (i % N) * (tw + PAD * 3), TOP + (i // N) * (LAB + H + PAD)
        d.text((x0, y + 3), rid, fill='#e8e0c8', font=F)
        for k, (dr, lab) in enumerate([(old, '?clutter613=old'), (new, 'default')]):
            im = Image.open(f'{dr}/{rid}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
            S.paste(im, (x0 + k * (W + PAD), y + LAB)); d.text((x0 + k * (W + PAD) + 6, y + LAB + 4), lab, fill='#ffff40', font=F, stroke_width=2, stroke_fill='#000000')
    os.makedirs('captures/clutter613c', exist_ok=True)
    S.save('captures/clutter613c/otringal-homes.jpg', quality=82); print('captures/clutter613c/otringal-homes.jpg', S.size); sys.exit(0)
L = json.load(open('tools/clutter613c-fixes.json'))
W, H, LAB, PAD, TOP = 960, 540, 44, 6, 34
S = Image.new('RGB', (2 * W + 3 * PAD, TOP + len(L) * (LAB + H + PAD)), '#14161a'); d = ImageDraw.Draw(S)
d.text((PAD, 8), 'CLUTTER-613 part 3 (the user, 9.12: vary the Otringal homes, move the shelf, Bero\'s line): left ?clutter613=old, right default. Automated runtime only (SwiftShader); judged by the agent, not a person.', fill='#e8e0c8', font=F)
for i, s in enumerate(L):
    y = TOP + i * (LAB + H + PAD)
    for k, line in enumerate(textwrap.wrap(f"{s['n']}. {s['area']}: {s['what']}", 250)[:2]): d.text((PAD, y + 2 + k * 19), line, fill='#e8e0c8', font=F)
    for k, t in enumerate(['before', 'after']):
        p = f"captures/clutter613/{s['area']}/tiles/fix{s['n']}-{t}-close.jpg"
        im = Image.open(p).convert('RGB') if os.path.exists(p) else Image.new('RGB', (W, H), '#402020')
        x = PAD + k * (W + PAD); S.paste(im, (x, y + LAB))
        d.text((x + 8, y + LAB + 6), '?clutter613=old' if t == 'before' else 'default', fill='#ffff40', font=FB, stroke_width=2, stroke_fill='#000000')
os.makedirs('captures/clutter613c', exist_ok=True)
S.save('captures/clutter613c/sheet.jpg', quality=80); print('captures/clutter613c/sheet.jpg', S.size)

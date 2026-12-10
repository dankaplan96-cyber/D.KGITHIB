# CLUTTER-613 part 5: the before/after sheet at 1x. Run from lba3/ after tests/clutter613.mjs FIXES=<a copy of
# tools/clutter613e-fixes.json holding one state's entries> OUT=captures/clutter613e/shots, with TAG=before
# (Q='clutter613=old&zfight613=old') and TAG=after, in that entry's state (SAVE=<fixture> or STAGE=<chapter>, the entry's `state`):
#   python3 tools/clutter613e-sheet.py                 -> captures/clutter613e/sheet.jpg
#   python3 tools/clutter613e-sheet.py ask <list.json> <out.jpg> [title]   one picture per entry (TAG=look), 1x
# One row per fix: left the nearer look with ?clutter613=old, right the same view by default (960 x 540 each, not scaled).
# Evidence: automated runtime only (SwiftShader); judged by the agent, not a person.
import json, os, sys, textwrap
from PIL import Image, ImageDraw
from PIL import ImageFont
def font(n):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
    except Exception: return ImageFont.load_default()
F, FB = font(15), font(20)
W, H, LAB, PAD, TOP = 960, 540, 44, 6, 34
D = os.environ.get('SHOTS', 'captures/clutter613e/shots')
def tile(area, n, tag, kind):
    p = f"{D}/{area}/tiles/fix{n}-{tag}-{kind}.jpg"
    return Image.open(p).convert('RGB') if os.path.exists(p) else Image.new('RGB', (W, H), '#402020')
if len(sys.argv) > 1 and sys.argv[1] == 'ask':
    L = json.load(open(sys.argv[2])); out = sys.argv[3]; title = sys.argv[4] if len(sys.argv) > 4 else ''
    S = Image.new('RGB', (2 * W + 3 * PAD, TOP + len(L) * (LAB + H + PAD)), '#14161a'); d = ImageDraw.Draw(S)
    d.text((PAD, 8), (title + '  ' if title else '') + 'left: the play camera, right: nearer. Automated runtime only (SwiftShader); judged by the agent, not a person.', fill='#e8e0c8', font=F)
    for i, s in enumerate(L):
        y = TOP + i * (LAB + H + PAD)
        for k, line in enumerate(textwrap.wrap(f"{s['n']}. {s['area']} ({s.get('state', '')}): {s['what']}", 250)[:2]): d.text((PAD, y + 2 + k * 19), line, fill='#e8e0c8', font=F)
        for k, kind in enumerate(['play', 'close']): S.paste(tile(s['area'], s['n'], s.get('tag', 'look'), kind), (PAD + k * (W + PAD), y + LAB))
    os.makedirs(os.path.dirname(out), exist_ok=True); S.save(out, quality=80); print(out, S.size); sys.exit()
L = json.load(open('tools/clutter613e-fixes.json'))
S = Image.new('RGB', (2 * W + 3 * PAD, TOP + len(L) * (LAB + H + PAD)), '#14161a'); d = ImageDraw.Draw(S)
d.text((PAD, 8), 'CLUTTER-613 part 5: left ?clutter613=old&zfight613=old, right default (the nearer look), each in its chapter state. Automated runtime only (SwiftShader); judged by the agent, not a person.', fill='#e8e0c8', font=F)
for i, s in enumerate(L):
    y = TOP + i * (LAB + H + PAD)
    for k, line in enumerate(textwrap.wrap(f"{s['n']}. {s['area']} ({s.get('state', '')}): {s['what']}", 250)[:2]): d.text((PAD, y + 2 + k * 19), line, fill='#e8e0c8', font=F)
    for k, t in enumerate(['before', 'after']):
        x = PAD + k * (W + PAD); S.paste(tile(s['area'], s['n'], t, s.get('kind', 'close')), (x, y + LAB))
        d.text((x + 8, y + LAB + 6), '?clutter613=old&zfight613=old' if t == 'before' else 'default (fixed)', fill='#ffff40', font=FB, stroke_width=2, stroke_fill='#000000')
os.makedirs('captures/clutter613e', exist_ok=True)
S.save('captures/clutter613e/sheet.jpg', quality=80); print('captures/clutter613e/sheet.jpg', S.size)

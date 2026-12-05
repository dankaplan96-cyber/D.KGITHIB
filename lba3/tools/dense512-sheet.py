# DENSE-512: the before/after sheet for the user, one row per place: the play camera with ?dense512=old (before) and by
# default (after), the same frame. Shots: SERVE=1 node <shots tool> <dir>/before|after (docs/lba-maturity/DENSE-512.md).
#   python3 tools/dense512-sheet.py <dir> captures/dense-512/sheet.jpg
# Evidence: automated runtime only (SwiftShader).
import sys, os, textwrap
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
ROWS = [
    ('01-cit-junction-from-west', 'Citadel, harbour path / lane', "the lane's HARBOUR board (3.7 m from the junction post, 4.1 m from the cart stop) moved to the harbour path's start; the HARBOUR pictogram post that said the same went"),
    ('02-cit-junction-from-south', 'the same junction, from the south', 'before, the junction post, the HARBOUR board and the cart stop within 5.5 m; now the post and the cart stop (the ticket kiosk beyond is a booth)'),
    ('03-cit-junction-from-bridge', 'the same junction, from the east', 'the board stands on the harbour path now, its face to the path and the lane'),
    ('04-isle-celebration-landing', 'Celebration, the shuttle landing', 'the direction post (FESTIVAL / THE FIGURE / SHUTTLE) stood 3.3 m from the departures board; it stands 6.9 m from it now, 4.4 m further on'),
    ('05-gardens-gate-tour-frame', "Ballastra, the Water Gardens' gate (the tour's frame)", 'bare paving before; a planted bed with a small tree, two benches by the water, pots, a herb trough either side of the gate'),
    ('06-gardens-plaza-east', 'the west plaza, looking east', 'the bed at the head of the upper basin, off the ways to the paths'),
    ('07-gardens-plaza-north', 'the west plaza, from the south path', 'the benches between the bed and the water'),
    ('08-gardens-plaza-west', 'the west plaza, looking back to the gate', 'the gate and the way from it kept clear'),
]
TW, TH, PAD, LW = 480, 270, 8, 300
W = LW + 2 * (TW + PAD) + PAD
H = 70 + len(ROWS) * (TH + PAD) + PAD
sheet = Image.new('RGB', (W, H), (24, 26, 32))
d = ImageDraw.Draw(sheet)
try:
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
except Exception:
    f = fb = ImageFont.load_default()
d.text((PAD, 10), 'DENSE-512: signs side by side, and the empty plaza in Ballastra. Left ?dense512=old, right the default.', fill=(240, 240, 240), font=fb)
d.text((PAD, 36), 'Play camera, 960x540, Balanced, noon. Automated runtime only (SwiftShader); nobody played this.', fill=(190, 190, 190), font=f)
d.text((LW + PAD, 52), 'before', fill=(255, 200, 120), font=f)
d.text((LW + TW + 2 * PAD, 52), 'after', fill=(140, 230, 160), font=f)
for i, (tag, title, note) in enumerate(ROWS):
    y = 70 + i * (TH + PAD)
    tl = textwrap.wrap(title, 28)
    for k, line in enumerate(tl):
        d.text((PAD, y + 4 + k * 21), line, fill=(240, 240, 240), font=fb)
    for k, line in enumerate(textwrap.wrap(note, 34)):
        d.text((PAD, y + 12 + 21 * len(tl) + k * 18), line, fill=(200, 200, 200), font=f)
    for j, side in enumerate(['before', 'after']):
        p = os.path.join(src, side, tag + '.jpg')
        if os.path.exists(p):
            im = Image.open(p).convert('RGB').resize((TW, TH), Image.LANCZOS)
            sheet.paste(im, (LW + PAD + j * (TW + PAD), y))
        else:
            d.text((LW + PAD + j * (TW + PAD) + 10, y + 10), 'missing', fill=(255, 80, 80), font=f)
os.makedirs(os.path.dirname(out), exist_ok=True)
sheet.save(out, quality=84)
print(out, sheet.size)

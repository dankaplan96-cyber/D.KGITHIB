# BALDINO-HOUSE (S38): the before/after contact sheet of Kesh's plaza. Run after tools/baldino-shots.mjs <dir>/before
# (on the base) and <dir>/after (with the house):
#   python3 tools/baldino-sheet.py captures/baldino-house captures/baldino-house/sheet.png
import sys, os, textwrap
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
ROWS = [
    ('play-plaza', "Kesh's plaza, looking north", "the tall house on the plaza's north-west corner, its door to the plaza; the stall 5 m east"),
    ('play-south', 'From the south-east', 'the house over the plaza, its shut door and board; kesh0 (S39) beside it, Brosk at the stall'),
    ('play-track', 'The track north', 'looking back south past the oasis: the way stays open; the palm that stood 0.8 m off the east wall is left out'),
    ('above', 'From above', 'the footprint, the telescope on the roof: 1.5 m clear of kesh0\'s stair (west), the track north (east), Gleb, the oasis and every stop'),
]
TW, TH, PAD, LW = 640, 360, 10, 300
W = LW + 2 * (TW + PAD) + PAD
H = 70 + len(ROWS) * (TH + PAD) + PAD
sheet = Image.new('RGB', (W, H), (24, 26, 32))
d = ImageDraw.Draw(sheet)
try:
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
except Exception:
    f = fb = ImageFont.load_default()
d.text((PAD, 8), "S38: Baldino's tall house on Kesh's plaza (Desert Island)", fill=(240, 240, 240), font=fb)
d.text((PAD, 34), 'Automated runtime only (SwiftShader). Play camera and a high view, Medium, chapter 4, 2560x1440. Left: before. Right: after.', fill=(255, 210, 120), font=f)
for i, (spot, name, what) in enumerate(ROWS):
    y = 70 + i * (TH + PAD)
    d.text((PAD, y + 6), name, fill=(240, 240, 240), font=fb)
    yy = y + 34
    for line in textwrap.wrap(what, 32):
        d.text((PAD, yy), line, fill=(200, 200, 205), font=f); yy += 20
    for j, tag in enumerate(['before', 'after']):
        p = os.path.join(src, tag, spot + '.png')
        x = LW + PAD + j * (TW + PAD)
        if os.path.exists(p):
            sheet.paste(Image.open(p).convert('RGB').resize((TW, TH), Image.LANCZOS), (x, y))
        else:
            d.rectangle([x, y, x + TW, y + TH], outline=(90, 90, 90)); d.text((x + 10, y + 10), 'missing', fill=(200, 160, 80), font=f)
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
sheet.save(out)
print('wrote', out, sheet.size)

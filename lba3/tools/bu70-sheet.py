# BU-70: the before/after sheet for the user, one row per spot at the game's own camera. Run after
# tools/bu70-shots.mjs <dir>/before before and <dir>/after after:
#   python3 tools/bu70-sheet.py <dir> captures/bu-70/sheet.png
import sys, json, os, textwrap
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
ROWS = [
    ('front', "The Temple of Bù's upper hall", "its old way in, set into the ridge's north face south of the dig, under the original's stone gate on the brow: a tours board, the Project's CORE STORE plate, Odo's bench"),
    ('ridge', 'The ridge from the dig', 'the hall\'s front under the brow (our reading of the original\'s bodies 68-70)'),
    ('hall', 'Inside the upper hall (ch. 4)', "a new room: the Project's core store in the temple's cool; Odo at his old ticket window, Vera at her table; the tour map; the stair under rubble"),
    ('hall5', 'The hall after chapter 4', 'the stair cleared from below: down into the lower temple and back; Vera gone with the ferry, her note'),
    ('temple', 'The lower temple (after ch. 4)', 'a stair up through its west wall to the hall (one frieze gives way); the relief and the maze unchanged'),
    ('pad', 'The old landing pad', 'a round pad on a low rise by the east shore: dates drying on the painted star, a lean-to against the old billboard, a washing line on the beacon mast'),
    ('padnear', 'On the pad', 'Dunya at the mats, Tobi by the beacon (the favour: light it with the ball)'),
    ('padlit', 'The beacon lit', 'the lamp stays lit once the favour is done'),
    ('holomap', 'The Holomap', '"Temple hall" and "Old landing pad" labels added'),
]
def draws(tag):
    try: return {r['spot']: r for r in json.load(open(os.path.join(src, tag, 'draws-%s.json' % tag)))}
    except Exception: return {}
DB, DA = draws('before'), draws('after')
TW, TH, PAD, LW = 560, 315, 10, 300
W = LW + 2 * (TW + PAD) + PAD
H = 70 + len(ROWS) * (TH + PAD) + PAD
sheet = Image.new('RGB', (W, H), (24, 26, 32))
d = ImageDraw.Draw(sheet)
try:
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
except Exception:
    f = fb = ImageFont.load_default()
d.text((PAD, 8), 'BU-70: the Temple of Bù as a whole place, and the old landing pad, twelve years on (?bu70=new)', fill=(240, 240, 240), font=fb)
d.text((PAD, 34), 'automated runtime only (SwiftShader). Game camera, Medium, chapter 4 (the hall5/temple rows chapter 5). Left: before (switch off). Right: after (switch on).', fill=(255, 210, 120), font=f)
for i, (spot, name, what) in enumerate(ROWS):
    y = 70 + i * (TH + PAD)
    d.text((PAD, y + 6), name, fill=(240, 240, 240), font=fb)
    yy = y + 34
    for line in textwrap.wrap(what, 32):
        d.text((PAD, yy), line, fill=(200, 200, 205), font=f); yy += 20
    b, a = DB.get(spot, {}), DA.get(spot, {})
    def dc(r): return ('%d + %d' % (r['main'], r['shadow'])) if 'main' in r else 'n/a'
    if spot != 'holomap':
        d.text((PAD, yy + 10), 'draws (main + shadow)', fill=(160, 200, 255), font=f)
        d.text((PAD, yy + 30), 'before %s' % dc(b), fill=(160, 200, 255), font=f)
        d.text((PAD, yy + 50), 'after  %s' % dc(a), fill=(160, 200, 255), font=f)
    for j, tag in enumerate(['before', 'after']):
        p = os.path.join(src, tag, spot + '.png')
        x = LW + PAD + j * (TW + PAD)
        if os.path.exists(p):
            im = Image.open(p).convert('RGB').resize((TW, TH), Image.LANCZOS)
            sheet.paste(im, (x, y))
        else:
            d.rectangle([x, y, x + TW, y + TH], outline=(90, 90, 90)); d.text((x + 10, y + 10), 'not there before' if tag == 'before' else 'missing', fill=(200, 160, 80), font=f)
os.makedirs(os.path.dirname(out), exist_ok=True)
sheet.save(out)
print('wrote', out, sheet.size)

# CITADEL-72: the before/after sheet for the user, one row per room at the game's own room camera. Run after
# tools/citadel72-shots.mjs <dir>/before before and <dir>/after after:
#   python3 tools/citadel72-sheet.py <dir> captures/citadel-72/sheet.png
import sys, json, os, textwrap
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
ROWS = [
    ('tavern', 'Chez Luc (LBA2 s3)', 'pale rounded blocks; crenellated far-wall tops'),
    ('bazoo', "Mr Bazoo's shop (s14)", 'pale blocks; the arched door; a Project radiator under the prices'),
    ('ticket', 'Ferry ticket office (s8)', 'pale blocks; the arched door; a stand of forgotten umbrellas'),
    ('pharmacy', 'Pharmacy (s22)', 'pale blocks; the arched door; the second globe lamp, left front'),
    ('baggage', 'Baggage claim (s5)', 'pale blocks (the unclaimed old case is on the belt upstairs, out of this frame)'),
    ('nellhouse', "Paul's old home (s7)", "Nell lives there now. Rounded wall ends; her half-built machine off Paul's sitting room"),
    ('cschool', 'The school (s37), back', "before: the shut 'stone' house; after: the rebuilt classroom"),
]
def draws(tag):
    try: return {r['room']: r for r in json.load(open(os.path.join(src, tag, 'draws-%s.json' % tag)))}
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
d.text((PAD, 8), "CITADEL-72: Citadel's interiors closer to LBA2, and the school back (?citadel72=new)", fill=(240, 240, 240), font=fb)
d.text((PAD, 34), 'automated runtime only (SwiftShader). Game room camera, Medium, chapter 2. Left: before (switch off). Right: after (switch on).', fill=(255, 210, 120), font=f)
for i, (room, name, what) in enumerate(ROWS):
    y = 70 + i * (TH + PAD)
    d.text((PAD, y + 6), name, fill=(240, 240, 240), font=fb)
    yy = y + 34
    for line in textwrap.wrap(what, 32):
        d.text((PAD, yy), line, fill=(200, 200, 205), font=f); yy += 20
    b, a = DB.get(room, {}), DA.get(room, {})
    def dc(r): return ('%d + %d' % (r['main'], r['shadow'])) if 'main' in r else 'n/a'
    d.text((PAD, yy + 10), 'draws (main + shadow)', fill=(160, 200, 255), font=f)
    d.text((PAD, yy + 30), 'before %s%s' % (dc(b), ' (street)' if b.get('outside') else ''), fill=(160, 200, 255), font=f)
    d.text((PAD, yy + 50), 'after  %s' % dc(a), fill=(160, 200, 255), font=f)
    for j, tag in enumerate(['before', 'after']):
        p = os.path.join(src, tag, room + '.png')
        x = LW + PAD + j * (TW + PAD)
        if os.path.exists(p):
            im = Image.open(p).convert('RGB').resize((TW, TH), Image.LANCZOS)
            sheet.paste(im, (x, y))
        else:
            d.rectangle([x, y, x + TW, y + TH], outline=(90, 90, 90)); d.text((x + 10, y + 10), 'missing', fill=(200, 80, 80), font=f)
os.makedirs(os.path.dirname(out), exist_ok=True)
sheet.save(out)
print('wrote', out, sheet.size)

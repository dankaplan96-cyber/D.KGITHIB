# DESERT-73: the before/after sheet for the user, one row per spot at the game's own camera. Run after
# tools/desert73-shots.mjs <dir>/before before and <dir>/after after:
#   python3 tools/desert73-sheet.py <dir> captures/desert-73/sheet.png
import sys, json, os, textwrap
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
ROWS = [
    ('pier', 'The pier', "the sign: KESH before; PORT LUDO with KESH under it after (the ferry lands at LBA2's old town)"),
    ('plaza', "Kesh's plaza", 'unchanged: Kesh is the newer quarter; Port Ludo lies beyond the market, to the north'),
    ('bar', "S39, LBA2's beach bar", "a faded BAR board over its door (Brosk's store now)"),
    ('square', "Port Ludo's square", "Anatole and Carlo's bowls moved here from Kesh's yacht stop; Gleb watches"),
    ('yachtstop', "Kesh's yacht stop", 'the bowls were here before; the stop itself is unchanged'),
    ('s40', "S40, LBA2's ticket office", "a faded FERRY TICKETS board beside its door (Bashir's home now)"),
    ('hacienda', 'The Hacienda (S24)', 'back at the original\'s place on the north-east terrace: the bar house, the guest house, the walled yard, palms, pillars'),
    ('hacdoor', "The Hacienda's bar door", 'its east door leads in; the old wise man stands on its roof; HACIENDA board'),
    ('hacroom', 'Inside the Hacienda', 'a new room: the owner behind the counter, tables'),
    ('holomap', 'The Holomap', 'Port Ludo and Hacienda labels added; Kesh kept'),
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
d.text((PAD, 8), 'DESERT-73: Port Ludo back beside Kesh, and the Hacienda back (?desert73=new)', fill=(240, 240, 240), font=fb)
d.text((PAD, 34), 'automated runtime only (SwiftShader). Game camera, Medium, chapter 4. Left: before (switch off). Right: after (switch on).', fill=(255, 210, 120), font=f)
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

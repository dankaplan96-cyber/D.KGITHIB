"""ESMERBASE-202: the contact sheet of tools/esmer202-shots.mjs's pictures, and the overview's labels.
   python3 tools/esmer202-sheet.py <shots dir> <out dir>
Writes <out dir>/1-overview-labelled.png (the overview with the places named, from labels.json) and
<out dir>/sheet.png (all pictures, captioned). Labelled automated runtime only (SwiftShader)."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
def font(n):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(p): return ImageFont.truetype(p, n)
    return ImageFont.load_default()
CAP = {
    'overview': 'Desert Island from high up: Bald Mountain, the mesa south-west of the Hacienda',
    'approach': "The mesa from Ilka's survey camp: the sand path north, the climb",
    'climb': "The mesa from the School's side: the climb round the flank, the landing, the top",
    'door': "The landing halfway up and the base's round door (half open)",
    'top': 'The top: the X lid, its broken quarter over the shaft; the family; sand',
    'hall': 'The entrance hall (29): the guard post, its rubble ramp, the lookout, date racks',
    'dorm': 'The dormitory (25): the bunks on their dais, one still made; the caved-in corner',
    'lift': 'The lobby (30): the old lift, its call button, the stair down',
    'hangar': 'The hangar (32): the grounded shuttle, the gallery and its stair, the lift',
    'shaft': 'The light down the launch shaft: dust in it, plants growing at its foot',
}
files = sorted([f for f in os.listdir(src) if f.endswith('.png') and f[0].isdigit()], key=lambda f: int(f.split('-')[0]))
labels = json.load(open(os.path.join(src, 'labels.json'))) if os.path.exists(os.path.join(src, 'labels.json')) else {}
pics = []
for f in files:
    name = f.split('-', 1)[1][:-4]
    im = Image.open(os.path.join(src, f)).convert('RGB')
    if name == 'overview' and labels:
        d = ImageDraw.Draw(im); W, H = im.size; F = font(max(18, W // 70))
        for text, (u, v) in labels.items():
            x, y = u * W, v * H
            if not (0 <= x < W and 0 <= y < H): continue
            main = text.startswith('Bald')
            r = 14 if main else 8
            d.ellipse([x - r, y - r, x + r, y + r], outline=(230, 40, 30) if main else (255, 255, 255), width=4 if main else 3)
            tw = d.textlength(text, font=F)
            tx, ty = min(max(4, x + r + 6), W - tw - 4), y - F.size // 2
            d.rectangle([tx - 4, ty - 3, tx + tw + 4, ty + F.size + 5], fill=(0, 0, 0))
            d.text((tx, ty), text, font=F, fill=(255, 220, 120) if main else (255, 255, 255))
        im.save(os.path.join(dst, '1-overview-labelled.png'))
    pics.append((name, im))
# the sheet: two columns, each picture at 960 wide, a caption bar under it
CW, n = 960, len(pics)
cols, rows = 2, (n + 1) // 2
CH = int(CW * 9 / 16); BAR = 40; HEAD = 70
sheet = Image.new('RGB', (cols * CW + (cols + 1) * 12, HEAD + rows * (CH + BAR + 12) + 12), (24, 24, 28))
d = ImageDraw.Draw(sheet)
d.text((14, 14), 'ESMERBASE-202, the full build (the default; ?esmer202=old turns it off) - automated runtime only (SwiftShader), not played', font=font(24), fill=(255, 255, 255))
d.text((14, 44), 'The mesa and the rooms at ORDER-88\'s sizes; layout, look and contents our own, twelve years on', font=font(16), fill=(200, 200, 200))
for i, (name, im) in enumerate(pics):
    c, r = i % cols, i // cols
    x, y = 12 + c * (CW + 12), HEAD + r * (CH + BAR + 12)
    sheet.paste(im.resize((CW, CH)), (x, y))
    d.text((x + 6, y + CH + 8), f'{i + 1}. {CAP.get(name, name)}', font=font(20), fill=(240, 240, 240))
sheet.save(os.path.join(dst, 'sheet.png'))
print('wrote', os.path.join(dst, 'sheet.png'))

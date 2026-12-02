# PUMPROOM-277: the before/after sheet from tools/pump277-shots.mjs's pictures.
#   python3 tools/pump277-sheet.py <shots dir> <out.jpg>
import json, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageStat
D, OUT = sys.argv[1], sys.argv[2]
info = json.load(open(os.path.join(D, 'info.json')))
W = 560
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
except Exception: F = ImageFont.load_default()
ROWS = [('stairs', 'high', 'the stairs (spawn), High'), ('bypass', 'high', 'the bypass behind the pier: SQUARE and HOUSES, High'),
        ('pump', 'high', "the booster pump: its maker's plate and gauge, High"), ('bypass', 'low', 'the bypass, Low (no lamp term: the old pools)')]
ROWS = [r for r in ROWS if f'{r[0]}-{r[1]}-old' in info and f'{r[0]}-{r[1]}-new' in info]
pics = []
for spot, q, label in ROWS:
    row = []
    for tag in ('old', 'new'):
        im = Image.open(os.path.join(D, f'{spot}-{q}-{tag}.png')).convert('RGB')
        lum = ImageStat.Stat(im.convert('L')).mean[0]
        im = im.resize((W, round(im.height * W / im.width)))
        row.append((im, tag, lum, info[f'{spot}-{q}-{tag}']))
    pics.append((label, row))
H0 = 24
h = sum(H0 + r[0][0].height for _, r in pics)
sheet = Image.new('RGB', (W * 2 + 6, h), (12, 12, 14))
d = ImageDraw.Draw(sheet)
y = 0
for label, row in pics:
    d.text((6, y + 4), 'PUMPROOM-277  ' + label, fill=(235, 235, 235), font=F)
    y += H0
    for i, (im, tag, lum, r) in enumerate(row):
        x = i * (W + 6)
        sheet.paste(im, (x, y))
        cap = ('before (?pump277=old)' if tag == 'old' else 'after') + f'   mean luma {lum:.0f}   sun {r["sun"]}  sky fill {r["hemi"]}  people {r["level"]:.2f}'
        d.rectangle((x, y, x + W, y + 20), fill=(0, 0, 0))
        d.text((x + 6, y + 2), cap, fill=(255, 210, 90) if tag == 'old' else (130, 230, 140), font=F)
    y += row[0][0].height
os.makedirs(os.path.dirname(OUT), exist_ok=True)
sheet.save(OUT, quality=86)
print('sheet', OUT, sheet.size)

# LID-ACCORDION (ANSWERS-269): the before/after sheet from tools/lid-accordion-shots.mjs's pictures, each cropped round
# the well and zoomed.   python3 tools/lid-accordion-sheet.py BEFORE_DIR AFTER_DIR OUT.jpg
import json, sys
from PIL import Image, ImageDraw, ImageFont

before, after, out = sys.argv[1], sys.argv[2], sys.argv[3]
KS = ['0', '0.33', '0.66', '1']
NAMES = {'0': 'shut', '0.33': 'a third', '0.66': 'two thirds', '1': 'open'}
CW, CH, CROP = 352, 220, (560, 350)
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
except OSError:
    font = big = ImageFont.load_default()


def cell(d, name):
    im = Image.open(f'{d}/{name}.jpg').convert('RGB')
    cx, cy = json.load(open(f'{d}/sweep.json'))['where'].get(name, [0.5, 0.5])
    W, H = im.size
    x0 = int(min(max(cx * W - CROP[0] / 2, 0), W - CROP[0]))
    y0 = int(min(max(cy * H - CROP[1] / 2, 0), H - CROP[1]))
    return im.crop((x0, y0, x0 + CROP[0], y0 + CROP[1])).resize((CW, CH), Image.LANCZOS)


rows = [('The play camera in front of the well (Twinsen 3 m out at the front, the follow camera behind him; zoomed)', 'front'),
        ('From the side (a camera set by hand east of the well): the front, his side, is on the right; the far rim on the left', 'side')]
pad, lab, head = 6, 22, 26
Wt = pad + 4 * (CW + pad)
Ht = 34 + len(rows) * (head + 2 * (CH + lab + pad))
sheet = Image.new('RGB', (Wt, Ht), (22, 22, 26))
dr = ImageDraw.Draw(sheet)
dr.text((pad, 8), 'LID-ACCORDION (ANSWERS-269): before, the back half lifts away and the front one hangs under it; after, the halves fold together like an accordion onto the far rim',
        font=big, fill=(235, 235, 235))
y = 34
for title, kind in rows:
    dr.text((pad, y + 4), title, font=font, fill=(240, 200, 120))
    y += head
    for tag, d, col in (('BEFORE', before, (240, 150, 130)), ('AFTER', after, (150, 230, 150))):
        for i, k in enumerate(KS):
            x = pad + i * (CW + pad)
            sheet.paste(cell(d, f'{kind}-{k}'), (x, y))
            dr.text((x + 2, y + CH + 2), f'{tag}: {NAMES[k]}', font=font, fill=col)
        y += CH + lab + pad
sheet.save(out, quality=86)
print('wrote', out, sheet.size)

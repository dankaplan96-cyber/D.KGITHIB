# ZEELICH-GAPS: the contact sheet, before | after at each of the five spots (the play camera and the view from above).
#   python3 tools/zeelich-gaps-sheet.py captures/zeelich-gaps
# Reads <dir>/before/<spot>-{play,above}.png and <dir>/after/..., writes <dir>/sheet.png.
import sys, os
from PIL import Image, ImageDraw

D = sys.argv[1] if len(sys.argv) > 1 else 'captures/zeelich-gaps'
SPOTS = [('g1-council-alley', '1  council arcade | the new house behind the plaza (2378.3, -9.0)'),
         ('g2-watch-stair', '2  the new north house | the watch house, its stair (2405.5, -7.1)'),
         ('g3-octagon-alley', '3  the new house | the octagonal hall (2384.8, -5.8)'),
         ('g4-plaza-workshop', '4  the plaza | Baldino\'s workshop court (2382.4, 4.9)'),
         ('g5-plaza-vault', '5  the vaulted house\'s court | the plaza (2364.8, 5.0)')]
W, H, LAB, HEAD = 640, 360, 26, 34
cols = [('before', 'play'), ('after', 'play'), ('before', 'above'), ('after', 'above')]
sheet = Image.new('RGB', (W * len(cols), HEAD + len(SPOTS) * (H + LAB)), (24, 24, 28))
d = ImageDraw.Draw(sheet)
for i, (k, v) in enumerate(cols):
    d.text((i * W + 8, 10), f'{k.upper()}  ({"play camera" if v == "play" else "from above"})', fill=(240, 240, 240))
for r, (spot, label) in enumerate(SPOTS):
    y = HEAD + r * (H + LAB)
    d.text((8, y + 6), label, fill=(250, 220, 120))
    for i, (k, v) in enumerate(cols):
        p = os.path.join(D, k, f'{spot}-{v}.png')
        if os.path.exists(p):
            sheet.paste(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS), (i * W, y + LAB))
        else:
            d.text((i * W + 8, y + LAB + 8), 'missing', fill=(255, 80, 80))
sheet.save(os.path.join(D, 'sheet.png'))
print('wrote', os.path.join(D, 'sheet.png'), sheet.size)

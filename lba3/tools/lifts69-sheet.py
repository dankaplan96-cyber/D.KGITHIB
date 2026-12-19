# LIFTS-69: the sheet of the new lifts in place (tests/lifts-69.mjs SHOTS=captures/lifts-69). Only chapter 1-2 places
# are pictured. Run: python3 tools/lifts69-sheet.py [dir]
import sys, os
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1] if len(sys.argv) > 1 else 'captures/lifts-69'
SHOTS = [('harbour-yard.png', 'Harbour cargo lift: the deck at the harbour yard (2.4 m), its gate shut above'),
         ('harbour-top.png', 'At the promenade (6.08 m): Twinsen on the deck, "Go Down"'),
         ('headland-beach.png', 'Headland hoist: the beach under the lighthouse (2.4 m)'),
         ('headland-top.png', 'At the headland (6.05 m): the gangway to the lighthouse path')]
W, H = 800, 450
try:
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
    FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except OSError:
    F = FB = ImageFont.load_default()
sheet = Image.new('RGB', (W * 2 + 30, 2 * (H + 40) + 110), (24, 26, 30)); d = ImageDraw.Draw(sheet)
d.text((10, 8), 'LIFTS-69 (?lifts69=new): the new lifts in place. Automated runtime only (SwiftShader).', fill=(240, 240, 240), font=FB)
for i, (f, cap) in enumerate(SHOTS):
    p = os.path.join(D, f)
    x, y = 10 + (i % 2) * (W + 10), 44 + (i // 2) * (H + 40)
    if os.path.exists(p): sheet.paste(Image.open(p).convert('RGB').resize((W, H)), (x, y))
    d.text((x, y + H + 6), cap, fill=(220, 220, 220), font=F)
Y = 44 + 2 * (H + 40) + 6
d.text((10, Y), 'Both on Citadel, open from chapter 1: no place past chapter 2 is pictured.', fill=(200, 200, 160), font=F)
d.text((10, Y + 26), 'Camera: a fixed view for each picture (camRig.override); Follow in play. Branch lifts69.', fill=(160, 160, 160), font=F)
sheet.save(os.path.join(D, 'sheet.png')); print('wrote', os.path.join(D, 'sheet.png'))

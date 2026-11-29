# VEHICLES2-191 (P191 stage 2): the sheet of Hesk's yacht line and Doran's boat (tests/vehicles2-191.mjs
# SHOTS=captures/vehicles2). Run: python3 tools/vehicles2-sheet.py [dir]
import sys, os
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1] if len(sys.argv) > 1 else 'captures/vehicles2'
ROWS = [('Hesk\'s yacht line (Desert Island, chapter 5)', 'vehicles2-yacht', ['The hall\'s stop: its post and rag', 'E at Kesh: the list', 'The film: leaving Kesh, Hesk at the helm', 'Arrival at the buried hall: he steps off']),
        ('Doran\'s boat (Citadel, after the story)', 'vehicles2-boat', ['The lighthouse stage and its sign', 'E on the pier\'s leg: the list', 'The film: backing out of the slip', 'Arrival at the stage: he steps off'])]
W, H = 640, 360
try:
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
    FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except OSError:
    F = FB = ImageFont.load_default()
sheet = Image.new('RGB', (W * 4 + 50, 2 * (H + 70) + 80), (24, 26, 30)); d = ImageDraw.Draw(sheet)
d.text((10, 8), 'VEHICLES2-191 (?vehicles2=old turns both off): the stops, the E list, the film, the arrival. Automated runtime only (SwiftShader).', fill=(240, 240, 240), font=FB)
for r, (title, pre, caps) in enumerate(ROWS):
    y = 44 + r * (H + 70)
    d.text((10, y), title, fill=(230, 210, 150), font=FB)
    for i, cap in enumerate(caps):
        p = os.path.join(D, f'{pre}-{i + 1}-{["stop", "list", "film", "arrival"][i]}.png')
        x = 10 + i * (W + 10)
        if os.path.exists(p): sheet.paste(Image.open(p).convert('RGB').resize((W, H)), (x, y + 28))
        d.text((x, y + 28 + H + 6), cap, fill=(220, 220, 220), font=F)
d.text((10, 2 * (H + 70) + 50), 'deviceScaleFactor 2 captures, scaled down. The stops\' pictures from a fixed view (camRig.override); the rest the game\'s own cameras.', fill=(160, 160, 160), font=F)
sheet.save(os.path.join(D, 'sheet.png')); print('wrote', os.path.join(D, 'sheet.png'))

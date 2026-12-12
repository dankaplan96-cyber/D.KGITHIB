#!/usr/bin/env python3
# SPELLS-613: the contact sheet of tests/spells613.mjs's captures (captures/spells613/NN-*.png), three to a row, each
# with its caption. usage: python3 tools/spells613-sheet.py [<dir> [<out.jpg>]]. Labelled: automated runtime only (SwiftShader).
import sys, os
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/spells613'
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(src, 'sheet.jpg')
CAPS = {
    '01-ch4-gate-scene': 'Ch 4, the dig gate: mites below, Ilka names the lightning',
    '02-ch4-hougo-pearl': "Ch 4, School of Magic: Hougo's pearl",
    '03-ch4-lightning-received': "Ch 4, Bersimon's tent: the lightning received",
    '04-ch6-ward-scene': "Ch 6, the winch: Ker'aooc's ward scene",
    '05-ch6-protection-received': 'Ch 6: the protection received',
    '06-ch10-bersimon-scene': 'Ch 10, fortress shelter: Bersimon calls him over',
    '07-ch10-wind-received': 'Ch 10: the Wind Gust received',
    '08-ch10-fire-before': 'Ch 10: the straw smouldering in the doorway',
    '09-ch10-wind-on-fire': 'Ch 10: the gust on the fire (out)',
    '10-ch10-wind-on-fan': 'Ch 10: the gust into the fan (turning)',
    '11-wind-on-enemy': 'The gust on an ice mite (pushed back, unhurt)',
    '12-hud-wind-pill': 'HUD: the smoke objective, how to use the gust (pill: 09, 11)',
    '13-hud-wheel-wind': 'HUD: the weapon wheel, the gust beside the lightning',
    '14-later-drift': 'Later use: the desert drift cleared, the locker',
    '15-later-wheel': "Later use: the Hamalayi's wind wheel turning",
}
W, H, CAP, GAP, HEAD, COLS = 400, 225, 20, 6, 34, 3
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = big = ImageFont.load_default()
names = sorted(n[:-4] for n in os.listdir(src) if n.endswith('.png') and n[:2].isdigit())
cells = [(CAPS.get(n, n), Image.open(os.path.join(src, n + '.png')).convert('RGB').resize((W, H), Image.LANCZOS)) for n in names]
rows = (len(cells) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * W + (COLS + 1) * GAP, HEAD + rows * (CAP + H + GAP) + GAP), (24, 24, 28))
d = ImageDraw.Draw(sheet)
d.text((GAP, 8), 'SPELLS-613: lightning (ch 4), protection (ch 6), the new Wind Gust (ch 10 on). Automated runtime only (SwiftShader).', fill=(240, 230, 200), font=big)
for i, (cap, im) in enumerate(cells):
    x, y = GAP + (i % COLS) * (W + GAP), HEAD + (i // COLS) * (CAP + H + GAP)
    d.text((x, y + 3), cap, fill=(220, 220, 220), font=font)
    sheet.paste(im, (x, y + CAP))
sheet.save(out, quality=85)
print(out, len(cells), 'captures')

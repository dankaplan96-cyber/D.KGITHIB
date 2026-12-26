#!/usr/bin/env python3
# PORT-312: the comparison sheet of tests/port312.mjs's pictures. Three columns: old (the page opened with
# ?port312=old: the base build's staging), option A (HULL-311's camera hint, branch hull311 b19c5090: its own committed
# pictures and numbers, reused, not rendered again: a-*.jpg and a-results.json), option B (PORT-312 as shipped: new-*).
# usage: python3 tools/port312-sheet.py [<raw dir> [<out.jpg>]]   (default captures/port-312/raw -> captures/port-312/sheet.jpg)
# Rows: Zeelich Spaceport's gate, boarding, arrival, the arrival's first line; 560 x 315 each (from 960 x 540), a caption
# with the view's tilt, arm and the ship's share of the frame.
import json
import sys
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1] if len(sys.argv) > 1 else 'captures/port-312/raw'
out = sys.argv[2] if len(sys.argv) > 2 else 'captures/port-312/sheet.jpg'
ROWS = [
    ('z-stand-face-gate', 'At the gate (GATE · PAD 1), facing it'),
    ('z-board', 'Boarding: out of the terminal\'s gate onto the deck, facing the ship'),
    ('z-after-9s', 'Arrival (2396, 6, 37.4): standing after the arrival talks'),
    ('z-arrive-line0', 'Arrival: the first dialogue line (a talk shot; reported, not judged)'),
]
COLS = [('old', 'old (?port312=old)'), ('a', 'option A (HULL-311, reused pictures)'), ('new', 'option B (PORT-312)')]


def load(path):
    try:
        return json.load(open(path))
    except OSError:
        return {}


R = load(f'{src}/results.json')
A = load(f'{src}/a-results.json')
NUM = {'old': (R.get('old') or {}).get('R') or {}, 'new': (R.get('new') or {}).get('R') or {}, 'a': A.get('R') or {}}
W, H, CAP, GAP, TOP = 560, 315, 24, 6, 52
sheet = Image.new('RGB', (len(COLS) * W + (len(COLS) - 1) * GAP, TOP + len(ROWS) * (CAP + H + GAP)), (24, 24, 24))
d = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    bold = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = bold = ImageFont.load_default()
d.text((8, 6), 'PORT-312, Zeelich Spaceport: old | option A (camera hint) | option B (the ship parked 4 m further out). Follow camera, Far, Classic, 960 x 540.', fill=(235, 235, 235), font=bold)
d.text((8, 28), 'Automated runtime only (SwiftShader, headless Chromium; staged positions and harness input). Tilt: the view\'s angle down onto him; arm: lens to him, flat; ship: share of the frame.', fill=(200, 200, 200), font=font)


def cap(tag, name):
    v = NUM[tag].get(name)
    if not v:
        return 'no picture'
    by = sorted({p.split(':')[1] for p in v.get('seen', '').split() if ':' in p})
    return (f"tilt {v['tilt']}°, arm {v['arm']} m, ship {round(100 * (v['share'] or 0))}%"
            + (f"; behind the {', '.join(by)}" if by else ''))


y = TOP
for name, title in ROWS:
    d.text((8, y + 4), title, fill=(255, 220, 120), font=font)
    for i, (tag, head) in enumerate(COLS):
        x = i * (W + GAP)
        try:
            im = Image.open(f'{src}/{tag}-{name}.jpg').convert('RGB').resize((W, H))
        except FileNotFoundError:
            continue
        sheet.paste(im, (x, y + CAP))
        t = f'{head}: {cap(tag, name)}'
        d.rectangle([x, y + CAP + H - 22, x + 10 + d.textlength(t, font=font), y + CAP + H], fill=(0, 0, 0))
        d.text((x + 5, y + CAP + H - 20), t, fill=(240, 240, 240), font=font)
    y += CAP + H + GAP
sheet.save(out, quality=86)
print(out, sheet.size)

"""DINOFLY-206: the contact sheet of the flight's key moments (tests/dinofly206.mjs with SHOTS=<dir>).

  python3 tools/dinofly206-sheet.py [shots dir] [out.jpg]

Reads dinofly206-<n>-<name>.png from the shots dir (default captures/dinofly-206/raw, not kept in git), lays them out
two across with a caption each, and writes a JPEG under 2 MB (default captures/dinofly-206/sheet.jpg).
"""
import os
import sys
from PIL import Image, ImageDraw, ImageFont

SRC = sys.argv[1] if len(sys.argv) > 1 else 'captures/dinofly-206/raw'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'captures/dinofly-206/sheet.jpg'
CAPS = [
    ('dinofly206-1-takeoff', 'Take-off from the garden (Citadel)'),
    ('dinofly206-2-thermal', 'Warm air over the sea (the column ahead)'),
    ('dinofly206-3-flowers', 'Cloud flowers, the strip: wings and the count'),
    ('dinofly206-4-barlow', 'The bar run empty: "tired wings", gliding to warm air'),
    ('dinofly206-9-secret', 'From above: the X lid on Bald Mountain'),
    ('dinofly206-5-circle', 'The destination ahead, its landing circle and beam'),
    ('dinofly206-6-landing', 'Landing at Desert Island\'s perch'),
    ('dinofly206-7-score', 'The score card'),
    ('dinofly206-8-baldino', 'Chapter 10: Baldino waits in the garden with the harness'),
]
W, H, PAD, CAP = 640, 360, 8, 26


def main():
    shots = [(f, c) for f, c in CAPS if os.path.exists(os.path.join(SRC, f + '.png'))]
    if not shots:
        raise SystemExit('no shots in ' + SRC)
    cols = 2
    rows = (len(shots) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * (W + PAD) + PAD, rows * (H + CAP + PAD) + PAD), (24, 28, 34))
    d = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype('DejaVuSans.ttf', 17)
    except OSError:
        font = ImageFont.load_default()
    for i, (f, cap) in enumerate(shots):
        im = Image.open(os.path.join(SRC, f + '.png')).convert('RGB').resize((W, H), Image.LANCZOS)
        x, y = PAD + (i % cols) * (W + PAD), PAD + (i // cols) * (H + CAP + PAD)
        sheet.paste(im, (x, y))
        d.text((x + 4, y + H + 4), cap, fill=(240, 232, 214), font=font)
    os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True)
    q = 84
    while True:
        sheet.save(OUT, quality=q, optimize=True)
        if os.path.getsize(OUT) < 1_900_000 or q <= 50:
            break
        q -= 6
    print(OUT, sheet.size, os.path.getsize(OUT), 'bytes, quality', q)


if __name__ == '__main__':
    main()

# NATURE-142 part 2: captures/nature142b/sheet.jpg, each view before (?nature142b=old, left) | after (right), with the
# view's draws and triangles. Run from lba3/: [SHOTS=<dir of the single pictures>] python3 tools/nature142b-sheet.py
# Also captures/nature142b/ask.jpg from the ask pictures when they are there.
import json, os
from PIL import Image, ImageDraw, ImageFont
D = 'captures/nature142b'; SH = os.environ.get('SHOTS') or D
cams = json.load(open(f'{D}/cams.json'))
M = {v: {r['id']: r for r in json.load(open(f'{D}/measure-{v}.json'))['results']} for v in ['before', 'after']}
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
except Exception: F = ImageFont.load_default()
W, H, PAD, LAB = 560, 315, 6, 22
S = Image.new('RGB', (PAD + 2 * (W + PAD), 28 + len(cams) * (H + LAB + PAD)), '#14161a'); d = ImageDraw.Draw(S)
d.text((PAD, 7), 'NATURE-142 part 2: before (?nature142b=old) | after, same camera. Balanced, 1280x720. Automated runtime only (SwiftShader).', fill='#e8e0c8', font=F)
for i, c in enumerate(cams):
    y = 28 + i * (H + LAB + PAD)
    for k, v in enumerate(['before', 'after']):
        m = M[v].get(c['id'], {})
        S.paste(Image.open(f'{SH}/{v}/{c["id"]}.jpg').convert('RGB').resize((W, H)), (PAD + k * (W + PAD), y + LAB))
        d.text((PAD + k * (W + PAD), y + 3), f'{c["id"]}: {v}  ({m.get("draws")} draws, {m.get("tris")} tris)', fill='#d8d0b8', font=F)
S.save(f'{D}/sheet.jpg', quality=80); print(f'{D}/sheet.jpg', S.size)
A = [f for f in ['ask-herb-kit', 'ask-herb-matched'] if os.path.exists(f'{SH}/{f}.jpg')]
if A:
    S = Image.new('RGB', (PAD + len(A) * (W + PAD), 28 + H + LAB + PAD), '#14161a'); d = ImageDraw.Draw(S)
    d.text((PAD, 7), "Ask: herb pots. Left two: today's (ORDER-133 herbSpire, herbRound); right three: ORDER-142 herbPot0-2. Not in the game.", fill='#e8e0c8', font=F)
    for k, f in enumerate(A):
        S.paste(Image.open(f'{SH}/{f}.jpg').convert('RGB').resize((W, H)), (PAD + k * (W + PAD), 28 + LAB))
        d.text((PAD + k * (W + PAD), 31), {'ask-herb-kit': 'herbPot0-2 at the kit size', 'ask-herb-matched': 'herbPot0-2 x 1.9 (as wide as today\'s pot)'}[f], fill='#d8d0b8', font=F)
    S.save(f'{D}/ask.jpg', quality=80); print(f'{D}/ask.jpg', S.size)

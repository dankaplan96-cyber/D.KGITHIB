# FLOW-613: lay a wave's before/after pictures (tools/flow613-shots.mjs) in one sheet, captures/flow613/wave-<n>.jpg.
# Rows: each step; columns: before (?flow613=old), after. Extra "after"-only pictures (the journal's Hint) get a row of
# their own with an empty before. Usage: python3 tools/flow613-sheet.py 1
import sys, os
from PIL import Image, ImageDraw, ImageFont
wave = sys.argv[1] if len(sys.argv) > 1 else '1'
SW = {'1': '?flow613=old', '1b': '?flow613a=old', '2': '?flow613b=old', '3': '?flow613c=old'}
root = os.path.join(os.path.dirname(__file__), '..', 'captures', 'flow613')
B, A = os.path.join(root, f'w{wave}-before'), os.path.join(root, f'w{wave}-after')
names = sorted(set(os.listdir(A)) | set(os.listdir(B) if os.path.isdir(B) else []))
names = [n for n in names if n.endswith('.jpg')]
W, H = 640, 360
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
except Exception:
    font = ImageFont.load_default()
pad, head = 8, 28
sheet = Image.new('RGB', (pad + 2 * (W + pad), head + len(names) * (H + head + pad)), (24, 26, 30))
d = ImageDraw.Draw(sheet)
d.text((pad, 4), f'FLOW-613 wave {wave}: before ({SW.get(wave, '?flow613' + wave + '=old')}) | after (default). Automated runtime only (SwiftShader), staged states', fill=(255, 220, 120), font=font)
for i, n in enumerate(names):
    y = head + i * (H + head + pad)
    d.text((pad, y + 4), n[:-4], fill=(230, 230, 230), font=font)
    for j, dirp in enumerate((B, A)):
        p = os.path.join(dirp, n)
        x = pad + j * (W + pad)
        if os.path.exists(p):
            sheet.paste(Image.open(p).convert('RGB').resize((W, H)), (x, y + head))
        else:
            d.rectangle([x, y + head, x + W, y + head + H], outline=(70, 70, 70))
            d.text((x + 12, y + head + 12), '(after only)' if j == 0 else '(none)', fill=(140, 140, 140), font=font)
out = os.path.join(root, f'wave-{wave}.jpg')
sheet.save(out, quality=82)
print('wrote', out)

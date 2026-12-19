# DRESS-139: captures/dress139/<area>/sheet-N.jpg, each piece before (?dress139=old) | after. Run from lba3/: python3 tools/dress139-sheet.py [area]
import json, sys
from PIL import Image, ImageDraw, ImageFont
A = sys.argv[1] if len(sys.argv) > 1 else 'citadel'; D = f'captures/dress139/{A}'; cams = json.load(open(f'{D}/cams.json'))
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: F = ImageFont.load_default()
W, H, PAD, LAB, PER = 480, 270, 6, 20, 10
for s in range(0, len(cams), PER):
    part = cams[s:s + PER]; rows = (len(part) + 1) // 2
    S = Image.new('RGB', (PAD + 4 * (W + PAD), 26 + rows * (H + LAB + PAD)), '#14161a'); d = ImageDraw.Draw(S)
    d.text((PAD, 6), f'DRESS-139, {A}: before (?dress139=old) | after, each piece from 3.2 m. Balanced, 1280x720. Automated runtime only (SwiftShader).', fill='#e8e0c8', font=F)
    for i, c in enumerate(part):
        x0 = PAD + (i % 2) * 2 * (W + PAD); y = 26 + (i // 2) * (H + LAB + PAD)
        for k, v in enumerate(['before', 'after']):
            S.paste(Image.open(f'{D}/{v}/{c["id"]}.jpg').convert('RGB').resize((W, H)), (x0 + k * (W + PAD), y + LAB)); d.text((x0 + k * (W + PAD), y + 3), f'{c["id"]} ({c["x"]}, {c["z"]}): {v}', fill='#d8d0b8', font=F)
    S.save(f'{D}/sheet-{s // PER + 1}.jpg', quality=86); print(f'{D}/sheet-{s // PER + 1}.jpg', S.size)

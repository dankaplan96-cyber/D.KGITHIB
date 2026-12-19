# MSAA A/B (task #5): captures/msaa-ab/sheet.jpg. Per view a row: the whole picture at ?msaa=2 (small, the crop's frame
# marked), then the same crop at ?msaa=0 | 2 | 4 enlarged 4x (nearest neighbour: the pixels as drawn). Run from lba3/.
from PIL import Image, ImageDraw, ImageFont
D = 'captures/msaa-ab'; VIEWS = [('citadel-square', "Citadel's square", (560, 120)), ('p68-quay', "Principal Island: the quay", (520, 200)), ('zeelich-street', "Zeelich: the street", (560, 200))]
CW, CH, Z, PAD, LAB = 120, 90, 4, 6, 20
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: F = ImageFont.load_default()
W = PAD + (640 + PAD) + 3 * (CW * Z + PAD); S = Image.new('RGB', (W, 26 + len(VIEWS) * (360 + LAB + PAD)), '#14161a'); d = ImageDraw.Draw(S)
d.text((PAD, 6), 'MSAA A/B: ?msaa=0 | 2 | 4, Balanced, 1280x720; crops enlarged 4x. Balanced today: 2x. Automated runtime only (SwiftShader).', fill='#e8e0c8', font=F)
for r, (k, name, (cx, cy)) in enumerate(VIEWS):
    y = 26 + r * (360 + LAB + PAD)
    full = Image.open(f'{D}/m2/{k}.png').convert('RGB'); sm = full.resize((640, 360)); dd = ImageDraw.Draw(sm); dd.rectangle([cx // 2, cy // 2, (cx + CW) // 2, (cy + CH) // 2], outline='#ffd040', width=2)
    S.paste(sm, (PAD, y + LAB)); d.text((PAD, y + 3), name + ' (msaa=2; the crop framed)', fill='#d8d0b8', font=F)
    for c, m in enumerate([0, 2, 4]):
        im = Image.open(f'{D}/m{m}/{k}.png').convert('RGB').crop((cx, cy, cx + CW, cy + CH)).resize((CW * Z, CH * Z), Image.NEAREST)
        x = PAD + 640 + PAD + c * (CW * Z + PAD); S.paste(im, (x, y + LAB)); d.text((x, y + 3), f'msaa={m}' + (' (edges smoothed in the output pass)' if m == 0 else ''), fill='#d8d0b8', font=F)
S.save(f'{D}/sheet.jpg', quality=92); print(S.size)

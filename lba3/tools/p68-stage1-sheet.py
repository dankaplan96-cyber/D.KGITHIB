# #68 stage 1: the before | after sheet from tools/p68-stage1-shots.mjs (captures/p68-stage1/{before,after}).
#   python3 tools/p68-stage1-sheet.py   ->  captures/p68-stage1/sheet.jpg (and sheet-rooms.jpg: the rooms, unchanged)
import json, os
from PIL import Image, ImageDraw, ImageFont
D = 'captures/p68-stage1'
SHOTS = [('0-overview', 'overview from the south'), ('1-quay', 'the quay, up the street'), ('14-harbour-front', 'the harbour front from the pier'),
         ('10-harbour-west', 'the quay, east'), ('2-oldtown-tavern', 'old town: the tavern'), ('3-locksmith', 'the locksmith'),
         ('11-terrace-steps', 'the steps onto the upper terrace'), ('5-upper-town', 'the upper terrace'), ('4-library', 'the Library'),
         ('15-library-portico', "the Library's portico"), ('12-library-terrace', "the Library's terrace wall"), ('8-hq-gate', "the HQ's gate"),
         ('13-hq', "FunFrock's headquarters"), ('9-old-grounds', 'the old grounds (stage 2)')]
ROOMS = [('6-library-hall', 'inside: the Library hall'), ('7-tavern-room', 'inside: the tavern'), ('7b-locksmith-room', 'inside: the locksmith')]
W, H, PAD, LAB = 640, 360, 6, 22
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
except Exception: font = ImageFont.load_default()
st = {k: json.load(open(f'{D}/{k}/stats.json')) for k in ('before', 'after')}
def sheet(rows, out, title):
    img = Image.new('RGB', (2 * W + 3 * PAD, 30 + len(rows) * (H + LAB + PAD)), (18, 18, 22))
    d = ImageDraw.Draw(img)
    d.text((PAD, 8), title, fill=(255, 230, 160), font=font)
    for i, (name, label) in enumerate(rows):
        y = 30 + i * (H + LAB + PAD)
        for j, k in enumerate(('before', 'after')):
            x = PAD + j * (W + PAD)
            p = f'{D}/{k}/{name}.jpg'
            if os.path.exists(p): img.paste(Image.open(p).resize((W, H)), (x, y + LAB))
            s = st[k].get(name, {})
            d.text((x + 2, y + 3), f'{k}: {label}   ({s.get("calls", "?")} draws, {round(s.get("tris", 0) / 1000)}k tris)', fill=(255, 220, 140), font=font)
    img.save(out, quality=84)
    print(out, img.size)
sheet(SHOTS, f'{D}/sheet.jpg', '#68 stage 1, Principal Island (?principal68=1): before (the blockout, &p68s1=old) | after. Balanced, 1280x720. Automated runtime only (SwiftShader).')
sheet(ROOMS, f'{D}/sheet-rooms.jpg', '#68 stage 1: the rooms are stage 2 and unchanged (before | after).')

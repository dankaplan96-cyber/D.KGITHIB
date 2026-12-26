# python3 -I tools/citadel-polish1-sheet.py
# CITADEL-POLISH-1 before/after sheets from tests/citadel-polish1-shots.mjs (OUT=before with QUERY=citadelpolish1=old,
# OUT=after without): captures/citadel-polish1/sheet-fixes.jpg and sheet-signs.jpg. The game camera's view with Twinsen
# put at the spot; where a row says "nearer", the camera was moved toward the thing along its own line of sight.
import os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
D = ROOT + 'captures/citadel-polish1/'
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
except Exception: F = FS = ImageFont.load_default()
W, H, PAD, HEAD = 640, 360, 8, 30
def sheet(name, title, rows):
    img = Image.new('RGB', (PAD * 3 + W * 2, HEAD + 26 + len(rows) * (H + 24 + PAD)), (245, 242, 235)); d = ImageDraw.Draw(img)
    d.text((PAD, 6), title, font=F, fill=(20, 20, 20)); d.text((PAD, HEAD), 'before (?citadelpolish1=old)', font=FS, fill=(150, 30, 30)); d.text((PAD * 2 + W, HEAD), 'after (default)', font=FS, fill=(0, 110, 50))
    y = HEAD + 22
    for cap, f in rows:
        d.text((PAD, y), cap, font=FS, fill=(20, 20, 20)); y += 20
        for i, side in enumerate(('before', 'after')):
            p = D + side + '/' + f
            if os.path.exists(p): img.paste(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS), (PAD + i * (W + PAD), y))
            else: d.text((PAD + i * (W + PAD) + 10, y + 10), 'missing: ' + side + '/' + f, font=FS, fill=(150, 30, 30))
        y += H + 4 + PAD
    out = D + name; img.save(out, quality=86); print(out, img.size)
T = ' (automated runtime only, SwiftShader; chapter 1)'
sheet('sheet-fixes.jpg', 'CITADEL-POLISH-1: people and props' + T, [
    ('1. Tim and Lulu by the square (nearer): her feet in the ring\'s lower step / on the street beside it', 'lulufeet-ch1-z.png'),
    ('2. the water office (nearer): the heat post in the window\'s flower box / on the door\'s other side', 'hpwater-ch1-z.png'),
    ('3. the neighbours\' house (nearer): the same', 'hpnbr-ch1-z.png'),
    ('4. the pharmacy (nearer): the same', 'hppharm-ch1-z.png'),
    ('5. the spaceport deck (nearer): the trolley 0.6 m from the tool cart / 1.3 m further along the rail', 'trolley-ch1-z.png'),
    ('5b. the square\'s south side (nearer): the bush 26 degrees off the low box by it (a corner that held him) / a metre clear', 'bush-ch1-z.png')])
sheet('sheet-signs.jpg', 'CITADEL-POLISH-1: the public places\' door signs' + T, [
    ('6. Bug Street from the square (nearer): the pharmacy and the baggage claim, no name / a bottle and a suitcase', 'bugst-ch1-side.png'),
    ('7. the quay (nearer): the harbour office (ferry tickets)', 'quay-ch1-side.png'),
    ('8. Chez Luc from the east street (nearer)', 'luc-ch1-side.png'),
    ('9. the school (nearer)', 'school-ch1-side.png'),
    ('10. Mr Bazoo\'s shop (nearer)', 'bazoo-ch1-side.png'),
    ('11. the harbour office from the quay, straight on (the board hangs edge-on to this view; it is read along the quay, 7)', 'ticketz-ch1-z.png')])

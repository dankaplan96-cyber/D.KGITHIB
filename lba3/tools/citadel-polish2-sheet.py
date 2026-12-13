# python3 -I tools/citadel-polish2-sheet.py
# CITADEL-POLISH-2 before/after sheets from tests/citadel-polish2-shots.mjs (OUT=before with QUERY=citadelpolish2=old,
# OUT=after without): captures/citadel-polish2/sheet-fixes.jpg; and the chapter 8 and 10 tour, sheet-tour.jpg (SAVE=base-11-town CH=8 into OUT=ch8; CH=10, by its flags, into OUT=ch10). The game camera's view with Twinsen
# put at the spot; where a row says "nearer", the camera was moved toward the thing along its own line of sight.
import os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
D = ROOT + 'captures/citadel-polish2/'
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
except Exception: F = FS = ImageFont.load_default()
W, H, PAD, HEAD = 640, 360, 8, 30
def sheet(name, title, rows, sides=('before', 'after'), heads=('before (?citadelpolish2=old)', 'after (default)')):
    img = Image.new('RGB', (PAD * 3 + W * 2, HEAD + 26 + len(rows) * (H + 24 + PAD)), (245, 242, 235)); d = ImageDraw.Draw(img)
    d.text((PAD, 6), title, font=F, fill=(20, 20, 20)); d.text((PAD, HEAD), heads[0], font=FS, fill=(150, 30, 30)); d.text((PAD * 2 + W, HEAD), heads[1], font=FS, fill=(0, 110, 50))
    y = HEAD + 22
    for cap, f in rows:
        d.text((PAD, y), cap, font=FS, fill=(20, 20, 20)); y += 20
        for i, side in enumerate(sides):
            p = D + side + '/' + f.replace('{}', side)
            if os.path.exists(p): img.paste(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS), (PAD + i * (W + PAD), y))
            else: d.text((PAD + i * (W + PAD) + 10, y + 10), 'missing: ' + p[len(D):], font=FS, fill=(150, 30, 30))
        y += H + 4 + PAD
    out = D + name; img.save(out, quality=86); print(out, img.size)
T = ' (automated runtime only, SwiftShader)'
sheet('sheet-fixes.jpg', 'CITADEL-POLISH-2: the open items, chapter 1' + T, [
    ('1. the harbour office from the quay, straight on: its board edge-on / across its arm, facing the quay', 'ticketz-ch1-f.png'),
    ('2. Twinsen\'s bench (nearer): its back in the window\'s flower box / 12 cm clear', 'bench-ch1-f.png'),
    ('3. the shop\'s awning (nearer): a 0.33 m slot between the broom and bucket and the pole / none', 'terrace-ch1-f.png'),
    ('4. Pippa\'s stall, the ending\'s delivery shown by a test hook (STOCKON): on the ring\'s step / on the square\'s flat', 'stock-ch1-f.png'),
    ('5. the pier (nearer): the barge\'s crate 4 cm in the deck, the bitt\'s plate in the crate / on the deck, clear (centimetres: judged by tests/place-scan.mjs, not by eye)', 'pier-ch1-f.png')])
sheet('sheet-tour.jpg', 'CITADEL-POLISH-2: the chapter 8 and chapter 10 states, default build' + T, [
    ('a. the square', 'square-{}.png'), ('b. the quay and the harbour office', 'quay-{}.png'), ('c. home', 'home-{}.png'),
    ('d. the stepping stones up to the plateau', 'stones-{}.png'), ('e. the plateau', 'plateau-{}.png'), ('f. the lighthouse door', 'lighthouse-{}.png'),
    ('g. the spaceport deck', 'spaceport-{}.png')], sides=('ch8', 'ch10'), heads=('chapter 8 (save base-11-town)', 'chapter 10 (throttle, by its flags over save base-12)'))
sheet('sheet-pass3.jpg', 'CITADEL-POLISH-3: stone boulders (ch. 8), three corners (ch. 1)' + T, [
    ('1. the stepping stones, the lower nook (nearer): an unseen fill across its mouth / a boulder', 'stonesA-ch8-s.png'),
    ('2. the upper nook (nearer): the same', 'stonesB-ch8-s.png'),
    ('3. the pink house (nearer): a bottle crate 0.7 m from the heat post, the tub behind / no crate', 'pink-ch1-k.png'),
    ('4. Mr Bazoo\'s wall (nearer): the path crate 0.65 m off the wall / against it, clear of the heat post', 'bazoo-ch1-k.png'),
    ('5. the spaceport deck (nearer): the lamp 0.4 m off the wall, 0.9 m short of the rail / by the wall\'s end, 0.25 m from the rail', 'lamp-ch1-k.png')], sides=('c3before', 'c3after'))

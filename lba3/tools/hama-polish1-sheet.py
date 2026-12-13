# python3 -I tools/hama-polish1-sheet.py
# HAMA-POLISH-1 before/after sheet: captures/hama-polish1/sheet.jpg. Pictures from tests/hama-polish1-shots.mjs (OUT=before
# with QUERY=hamapolish1=old, OUT=after without) and tests/hama-polish1.mjs (OLD=1 writes before/, the default after/):
# the game camera's view with Twinsen put at the spot. Automated runtime only (SwiftShader); a debug of nobody's play.
import os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
D = ROOT + 'captures/hama-polish1/'
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
except Exception: F = FS = ImageFont.load_default()
W, H, PAD, HEAD, TXT = 640, 360, 8, 30, 70
ROWS = [
    ('H1. Chapter 7, the tag lawn by the camp: a child leaving its game turned back toward the game\'s stop, then to its path', None,
     ['before: CHAPTERS=7 feedback-guard WALK FAIL, lh_kid2 31 degrees at 17.4 s; tests/hama-polish1-walk.mjs, 300 s at the camp: 7 quick back-and-forth turns of 8 degrees or more',
      'after (with H7): feedback-guard WALK PASS (CHAPTERS=7, CHAPTERS=6,7, all chapters); the probe: 1 (a restored tag round\'s runner dodging the chaser in the first half second, 18)']),
    ('H2. Lhar, a save from before the trip thread (base-09-trip1): the headline names no one / names the riders', 'headline.png', None),
    ('H3. The gorge\'s east end: the flat water ran into the snow ramp in a straight line / it comes out from under an ice shelf', 'riverE-c6-trip1.png', None),
    ('H3. The same, nearer, from the river', 'riverE2-c6-trip1.png', None),
    ('H3. The same from the ramp, looking west down the gorge', 'rampW-c6-trip1.png', None),
    ('H5. The lift\'s foot, the platform up at the top, walked into by keys: stopped by an unseen pillar / in the empty frame', 'liftfoot.png', None),
    ('H6. A save made where a house stands in Lhar (x, z only): loaded on its roof, 7 m up / on the ground beside it', 'unwedge.png', None),
    ('H3. Under the water, the shelf\'s ledge met each slab by 6 cm, less than physics\' inner margins: a seam of river bed', None,
     ['first shelf run: one lane stuck at x 36.9, dropped into the seam (y 0.12) and pushed 0.4 m back by the slab, over and over',
      'now the ledge reaches 0.2 m under the slab: SHELF PASS, three lanes up the ramp and back down to mid-river']),
    ('H7. Chapter 7, the camp: Kroptman stood at its hub, a metre off the way from the crates to the sledge / its south side', 'kropt-c7-start.png', None),
]
h = HEAD + 26 + sum((TXT if f is None else H) + 24 + PAD for _, f, _ in ROWS)
img = Image.new('RGB', (PAD * 3 + W * 2, h), (245, 242, 235)); d = ImageDraw.Draw(img)
d.text((PAD, 6), 'HAMA-POLISH-1: the Hamalayi, chapters 6-7 (automated runtime only, SwiftShader)', font=F, fill=(20, 20, 20))
d.text((PAD, HEAD), 'before (?hamapolish1=old)', font=FS, fill=(150, 30, 30)); d.text((PAD * 2 + W, HEAD), 'after (default)', font=FS, fill=(20, 110, 40))
y = HEAD + 22
for cap, f, lines in ROWS:
    d.text((PAD, y), cap, font=FS, fill=(20, 20, 20)); y += 20
    if f is None:
        for i, t in enumerate(lines): d.text((PAD + 10, y + 6 + i * 22), t, font=FS, fill=(40, 40, 40))
        y += TXT + 4 + PAD; continue
    for i, side in enumerate(('before', 'after')):
        p = D + side + '/' + f
        if os.path.exists(p): img.paste(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS), (PAD + i * (W + PAD), y))
        else: d.text((PAD + i * (W + PAD) + 10, y + 10), 'missing: ' + side + '/' + f, font=FS, fill=(150, 30, 30))
    y += H + 4 + PAD
out = D + 'sheet.jpg'; img.save(out, quality=86); print(out, img.size)

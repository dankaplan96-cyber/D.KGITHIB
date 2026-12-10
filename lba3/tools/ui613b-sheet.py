# UI-613 part 2: captures/ui613b/sheet.jpg, each state before (?ui613b=old) | after (the default). Run from lba3/ after
# the pictures:
#   SERVE=1 VIEW=desk LANGUAGE=en SCALE=1 OUT=captures/ui613b/before QS='&ui613b=old' ONLY='citadel_prompt|^modern|settings' node tests/ui613-shots.mjs
#   SERVE=1 VIEW=phone LANGUAGE=en SCALE=1 OUT=captures/ui613b/before QS='&ui613b=old' ONLY='citadel_prompt|^modern|settings|pause|savegame' node tests/ui613-shots.mjs
#   (the same two with OUT=captures/ui613b/after and no QS)
#   python3 tools/ui613b-sheet.py
import os
from PIL import Image, ImageDraw, ImageFont
D = 'captures/ui613b'
ROWS = [
    ('desk-en', 'citadel_prompt', '1. Desktop, beside Zoé: the step panel named the key the prompt names ("W Talk" twice); after: the panel keeps the goal, the key is in the prompt'),
    ('phone-en', 'citadel_prompt', '1. Phone held sideways, beside Zoé: the same'),
    ('phone-en', 'modern', '2. Phone, Modern HUD: the minimap lay under the touch buttons, the behaviour row on the stick; after: no minimap, the row right of the stick'),
    ('phone-en', 'modern_prompt', '2. Phone, Modern HUD beside somebody, a behaviour just switched: the prompt and the caption with the row'),
    ('phone-en', 'settings', '3. Phone, Settings: choices 30 px high; after: 40 px, the page scrolls (Back and the line stay)'),
    ('phone-en', 'pause', '3. Phone, pause (unchanged: buttons 36 px)'),
    ('phone-en', 'savegame', '3. Phone, Save Game (unchanged: slots 37 px)'),
    ('desk-en', 'modern', 'Desktop, Modern HUD (unchanged: the minimap stays where there is no touch)'),
    ('desk-en', 'settings', 'Desktop, Settings (unchanged)'),
]
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except Exception: F = FB = ImageFont.load_default()
W, PAD, LAB, TOP = 800, 8, 24, 30
def frame(v, cfg, st):
    im = Image.open(f'{D}/{v}/{cfg}-{st}.jpg').convert('RGB')
    return im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
cells = [(frame('before', c, s), frame('after', c, s), lab) for c, s, lab in ROWS if os.path.exists(f'{D}/before/{c}-{s}.jpg') and os.path.exists(f'{D}/after/{c}-{s}.jpg')]
H = TOP + sum(a.height + LAB + PAD for a, _, _ in cells)
S = Image.new('RGB', (PAD + 2 * (W + PAD), H), '#14161a'); d = ImageDraw.Draw(S)
d.text((PAD, 7), 'UI-613 part 2: left ?ui613b=old (before), right the default (after). English, 1280x720 and a phone 844x390 (touch). Automated runtime only (SwiftShader).', fill='#e8e0c8', font=F)
y = TOP
for a, b, lab in cells:
    d.text((PAD, y + 3), lab, fill='#f0d890', font=FB)
    for k, (v, im) in enumerate([('before', a), ('after', b)]):
        x = PAD + k * (W + PAD)
        S.paste(im, (x, y + LAB))
        d.rectangle((x, y + LAB, x + 62, y + LAB + 20), fill='#14161a'); d.text((x + 5, y + LAB + 2), v, fill='#e8e0c8', font=F)
    y += a.height + LAB + PAD
S.save(f'{D}/sheet.jpg', quality=84); print(f'{D}/sheet.jpg', S.size, len(cells), 'rows')

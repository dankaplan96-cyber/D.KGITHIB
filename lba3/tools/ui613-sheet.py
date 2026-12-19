# UI-613: captures/ui613/sheet.jpg, each state before (?ui613=old) | after (the default), and captures/ui613/ask.jpg
# (the three "ask the user" items). Run from lba3/ after the pictures:
#   SERVE=1 VIEW=desk LANGUAGE=en OUT=captures/ui613/before QS='&ui613=old' node tests/ui613-shots.mjs   (and phone, he)
#   SERVE=1 VIEW=desk LANGUAGE=en OUT=captures/ui613/after node tests/ui613-shots.mjs                    (and phone, he)
#   python3 tools/ui613-sheet.py
import os
from PIL import Image, ImageDraw, ImageFont
D = 'captures/ui613'
ROWS = [
    ('phone-he', 'house', 'Phone, Hebrew, at home: the goal panel repeated the step panel; the step panel lay on the stick'),
    ('desk-en', 'house', 'Desktop, English, at home: the goal panel repeated the step panel ("Next: Take the magic ball...")'),
    ('phone-he', 'citadel_prompt', 'Phone, Hebrew, beside Zoe: the prompt lay on the hero (after: under him)'),
    ('desk-en', 'late_play', 'Desktop, English, chapter 10: a message lay over the goal panel; the panel said its nearest step twice'),
    ('phone-he', 'late_play', 'Phone, Hebrew, chapter 10: the same'),
    ('phone-he', 'pause', 'Phone, Hebrew, pause: buttons were off the screen; a message showed through the goal'),
    ('desk-he', 'pause', 'Desktop, Hebrew, pause: a message ("Game saved") showed over the menu; after: it steps aside'),
    ('phone-en', 'journal', 'Phone, English, journal: the list entry was cut by its page row; after: whole entries, larger page buttons'),
    ('phone-en', 'inventory', 'Phone, English, inventory: tabs, Close and counters larger to tap'),
    ('desk-he', 'talk', 'Desktop, Hebrew, a conversation (unchanged)'),
    ('desk-en', 'shop', 'Desktop, English, a shop (unchanged)'),
    ('desk-he', 'map', 'Desktop, Hebrew, the Holomap (unchanged)'),
    ('desk-en', 'settings', 'Desktop, English, Settings (unchanged)'),
]
ASK = [
    ('desk-en', 'citadel_prompt', 'ASK 1. The opening: the step panel names the key ("W Talk") and so does the prompt under him. Kept (asked for in P92/P115).'),
    ('phone-en', 'modern', 'ASK 2. Modern HUD on a phone: the minimap lies under the touch buttons, the behaviour row touches the stick. Kept.'),
    ('phone-en', 'settings', 'ASK 3. Settings on a phone held sideways: rows 30 px high (they fit the screen that way). Kept.'),
]
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except Exception: F = FB = ImageFont.load_default()
W, PAD, LAB, TOP = 800, 8, 24, 30
def frame(v, cfg, st):
    im = Image.open(f'{D}/{v}/{cfg}-{st}.jpg').convert('RGB')
    return im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
def sheet(rows, out, head):
    cells = [(frame('before', c, s), frame('after', c, s), lab) for c, s, lab in rows if os.path.exists(f'{D}/before/{c}-{s}.jpg') and os.path.exists(f'{D}/after/{c}-{s}.jpg')]
    H = TOP + sum(a.height + LAB + PAD for a, _, _ in cells)
    S = Image.new('RGB', (PAD + 2 * (W + PAD), H), '#14161a'); d = ImageDraw.Draw(S)
    d.text((PAD, 7), head, fill='#e8e0c8', font=F)
    y = TOP
    for a, b, lab in cells:
        d.text((PAD, y + 3), lab, fill='#f0d890', font=FB)
        for k, (v, im) in enumerate([('before', a), ('after', b)]):
            x = PAD + k * (W + PAD)
            S.paste(im, (x, y + LAB))
            d.rectangle((x, y + LAB, x + 62, y + LAB + 20), fill='#14161a'); d.text((x + 5, y + LAB + 2), v, fill='#e8e0c8', font=F)
        y += a.height + LAB + PAD
    S.save(f'{D}/{out}', quality=84); print(f'{D}/{out}', S.size, len(cells), 'rows')
sheet(ROWS, 'sheet.jpg', 'UI-613: left ?ui613=old (before), right the default (after). 1280x720 and a phone 844x390 (touch), at 2x. Automated runtime only (SwiftShader).')
sheet(ASK, 'ask.jpg', 'UI-613, ask the user: left ?ui613=old, right the default (both the same: nothing was changed here). Automated runtime only (SwiftShader).')

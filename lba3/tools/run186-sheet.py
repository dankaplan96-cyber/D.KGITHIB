# RUN-186: the before/after sheet of Twinsen's run (docs/lba-maturity/RUN-186.md).
#   python3 tools/run186-sheet.py <cycle-dir> <out.png> [video-dir out.mp4]
# <cycle-dir> holds {old,new}-c{0..7}-{side,iso}.png: one stride each, from the left foot's touchdown, eight pictures evenly
# through the cycle, stepped on the game clock (taken in headless Chromium, SwiftShader). With a video dir ({old,new}-vNNN-{side,iso}.png,
# every 1/60 s frame from a standing start) it also writes a side-by-side mp4 (real time) and a half-speed one.
import os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font = lambda s, b=False: ImageFont.truetype(FB if b else F, s)
N = 8
SIDE = (40, 40, 360, 560)   # the crop of the 400x560 side picture round him
CW, SH, IH = 190, 309, 228  # column width, side row height, iso row height


def sheet(src, out):
    pad, lw, top = 14, 150, 96
    W = lw + N * CW + pad
    H = top + 2 * (SH + IH) + 4 * 8 + 150
    S = Image.new('RGB', (W, H), '#f4f2ec')
    d = ImageDraw.Draw(S)
    d.text((pad, 10), "Twinsen's run, before / after (RUN-186, ?run186=new)", fill='#222', font=font(24, True))
    d.text((pad, 44), 'automated runtime only (SwiftShader)  ·  one stride (two steps) from the left foot\'s touchdown, 8 pictures stepped on the game clock  ·  Athletic, 4.96 m/s, Citadel', fill='#a33', font=font(14, True))
    d.text((pad, 66), 'side: everything but Twinsen hidden for that render, a 0.5 m checker floor at his ground  ·  isometric: the game\'s own LBA camera (Settings: Camera LBA), cropped round him', fill='#444', font=font(13))
    y = top
    rows = [('old', 'side', 'BEFORE\nside', SH), ('new', 'side', 'AFTER\nside', SH), ('old', 'iso', 'BEFORE\nisometric', IH), ('new', 'iso', 'AFTER\nisometric', IH)]
    for vr, view, label, rh in rows:
        d.multiline_text((pad, y + rh // 2 - 22), label, fill='#a33' if vr == 'new' else '#333', font=font(17, True), spacing=4)
        for i in range(N):
            im = Image.open(f'{src}/{vr}-c{i}-{view}.png').convert('RGB')
            if view == 'side': im = im.crop(SIDE)
            im.thumbnail((CW - 4, rh), Image.LANCZOS)
            S.paste(im, (lw + i * CW + (CW - im.width) // 2, y + (rh - im.height) // 2))
        y += rh + 8
    for i in range(N):
        d.text((lw + i * CW + 6, top - 18), f'{i}/{N} cycle', fill='#555', font=font(12))
    notes = [
        'BEFORE: the run every runner shares (RUN_KEYS; for his robe the thighs × 0.75, the knee held under 69°): 3.3 m a cycle, 3.0 steps a second, a slight lean, small bounce, its soles 5 cm into the ground at landing.',
        'AFTER: our own keys (RUN186): a 30° lean, fists pumped up to the chin on bent elbows, the knee driven up (thigh to 66° forward) and the heel flicked up behind,',
        '   the pelvis squashing into each landing and springing up ~16 cm into a flight (60 % of every step in the air); 2.8 m a cycle, 3.5 steps a second at the same 4.96 m/s.',
        '   The standing leg is solved from where its foot stands (it moves back at exactly his speed), so the foot holds: the ball of the foot moves 0.1-0.4 cm a frame while down (60 Hz).',
        'Unchanged: speed, controls, turning, collision, the jump, his hair and mesh. Only Twinsen\'s own body (NPCs, Zoé: the old run). Keys authored here, nothing taken from the original games.',
    ]
    for k, t in enumerate(notes):
        d.text((pad, y + 6 + k * 22), t, fill='#222' if k else '#444', font=font(13))
    S.save(out)
    print('sheet', out, S.size)


def video(src, out):
    tmp = out + '.frames'
    os.makedirs(tmp, exist_ok=True)
    n = len([f for f in os.listdir(src) if f.startswith('old-v') and f.endswith('-side.png')])
    for i in range(n):
        S = Image.new('RGB', (1280, 720), '#f4f2ec'); d = ImageDraw.Draw(S)
        for c, vr in enumerate(['old', 'new']):
            a = Image.open(f'{src}/{vr}-v{i:03d}-side.png').convert('RGB').crop(SIDE).resize((320, 520))
            b = Image.open(f'{src}/{vr}-v{i:03d}-iso.png').convert('RGB').resize((260, 312))
            x = 20 + c * 640
            S.paste(a, (x, 110)); S.paste(b, (x + 340, 160))
            d.text((x, 70), 'BEFORE' if vr == 'old' else 'AFTER  ?run186=new', fill='#a33' if vr == 'new' else '#333', font=font(24, True))
        d.text((20, 14), "Twinsen's run (RUN-186): standing start, Athletic, every 1/60 s frame of the game clock", fill='#222', font=font(20, True))
        d.text((20, 42), f'automated runtime only (SwiftShader)  ·  t = {i / 60:.3f} s  ·  side (scene hidden) | game\'s LBA camera', fill='#a33', font=font(15, True))
        S.save(f'{tmp}/f{i:04d}.png')
    for fps, name in [(60, out), (30, out.replace('.mp4', '-half-speed.mp4'))]:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', f'{tmp}/f%04d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', name], check=True)
        print('video', name)
    for f in os.listdir(tmp): os.remove(f'{tmp}/{f}')
    os.rmdir(tmp)


if __name__ == '__main__':
    sheet(sys.argv[1], sys.argv[2])
    if len(sys.argv) > 4: video(sys.argv[3], sys.argv[4])

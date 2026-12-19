"""The opening film's frames (tools/opening-film.mjs) into an mp4 with its sound, and a sheet of stills.

    python3 tools/opening-film.py <frames dir> <out.mp4> [--sheet <sheet.png> --at t1,t2,...] [--label "..."]

Sound: the film's music cue (assets/music/<cue>.mp3) from its start time, and each subtitle's dubbed line
(assets/voice-el, matched by speaker and words) from the subtitle's time, the music ducked under the voices as the game
ducks it (to 0.5, 0.25 s down, 0.9 s back after 0.45 s). The game's synthesized sound effects and room tones are not in
it (they are made in the page's audio graph, not files). A line with no dubbed file is silent (its subtitle is drawn).
"""
import glob
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
LBA3 = os.path.dirname(HERE)
SR = 48000
MUSIC_VOL, VOICE_VOL, DUCK = 0.55, 1.15, 0.5


def arg(k, d=None):
    a = sys.argv
    return a[a.index('--' + k) + 1] if '--' + k in a else d


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def main():
    src, out = sys.argv[1], sys.argv[2]
    logs = [json.load(open(p)) for p in sorted(glob.glob(os.path.join(src, 'log-*.json')), key=lambda p: int(p.split('-')[-1].split('.')[0]))]
    frames = {}
    for L in logs:
        for f in L['frames']:
            frames[f['i']] = f
    n = max(frames) + 1
    missing = [i for i in range(n) if i not in frames or not os.path.exists(os.path.join(src, 'f%05d.jpg' % i))]
    if missing:
        raise SystemExit(f'missing frames: {missing[:10]} ... ({len(missing)})')
    meta = logs[-1]
    dur = n / 30
    mix = np.zeros((int(dur * SR) + SR, 2), dtype=np.float32)
    # the voices, and where they duck the music
    man = json.load(open(os.path.join(LBA3, 'assets/voice-el/manifest.json')))
    lines = man.get('lines', man)
    by = {}
    for k, e in lines.items():
        if isinstance(e, dict) and 'words' in e:
            by.setdefault((e.get('speaker'), e['words']), e)
    duck = np.ones(len(mix), dtype=np.float32)
    placed, silent = [], []
    for s in meta['subs']:
        sp = (s.get('voice') or '').replace('n_', '')
        e = by.get((sp, s['text']))
        if not e:
            silent.append(s['text'])
            continue
        v = decode(os.path.join(LBA3, 'assets/voice-el', e['file'])) * float(e.get('gain', 1)) * VOICE_VOL
        a = int(s['t'] * SR)
        b = min(len(mix), a + len(v))
        mix[a:b] += v[:b - a]
        placed.append((round(s['t'], 2), e['key']))
        # (the music down while the line speaks: 0.25 s down, back up over 0.9 s from 0.45 s after it)
        d0, d1 = a, a + len(v)
        r0 = int(0.25 * SR)
        for i in range(d0, min(len(duck), d1 + int(1.35 * SR))):
            if i < d0 + r0:
                g = 1 - (1 - DUCK) * (i - d0) / r0
            elif i < d1 + int(0.45 * SR):
                g = DUCK
            else:
                g = DUCK + (1 - DUCK) * (i - d1 - int(0.45 * SR)) / int(0.9 * SR)
            duck[i] = min(duck[i], g)
    m = decode(os.path.join(LBA3, 'assets/music', meta['music']['name'] + '.mp3')) * MUSIC_VOL
    a = int(meta['music']['at'] * SR)
    b = min(len(mix), a + len(m))
    mix[a:b] += m[:b - a] * duck[a:b, None]
    mix = mix[:int(dur * SR)]
    peak = float(np.abs(mix).max()) or 1
    if peak > 0.89:
        mix *= 0.89 / peak
    tmp = tempfile.mkdtemp()
    wav = os.path.join(tmp, 'mix.f32')
    mix.astype(np.float32).tofile(wav)
    label = arg('label', 'automated runtime only (SwiftShader)')
    font = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    vf = f"drawtext=fontfile={font}:text='{label}':x=w-tw-14:y=12:fontsize=15:fontcolor=white@0.7:box=1:boxcolor=black@0.35:boxborderw=5"
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '30', '-i', os.path.join(src, 'f%05d.jpg'),
                    '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', wav,
                    '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', arg('crf', '27'), '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
                    '-c:a', 'aac', '-b:a', '160k', '-shortest', out], check=True)
    print(json.dumps({'frames': n, 'seconds': round(dur, 2), 'voices': placed, 'silent': silent, 'peak': round(peak, 3)}))
    sheet = arg('sheet')
    if sheet:
        at = [float(x) for x in arg('at').split(',')]
        names = (arg('names') or '').split('|') if arg('names') else [''] * len(at)
        times = sorted(frames.values(), key=lambda f: f['i'])
        tw, th, pad, head = 640, 360, 14, 46
        img = Image.new('RGB', (pad + 3 * (tw + pad), head + 2 * (th + 30 + pad)), (18, 18, 22))
        d = ImageDraw.Draw(img)
        fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
        fr = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
        d.text((pad, 13), 'OPENING-FRAME: the framed opening film (?opening=frame), 6 stills — ' + label, fill=(235, 230, 220), font=fb)
        for k, t in enumerate(at):
            f = min(times, key=lambda q: abs(q['t'] - t))
            im = Image.open(os.path.join(src, 'f%05d.jpg' % f['i'])).resize((tw, th), Image.LANCZOS)
            x, y = pad + (k % 3) * (tw + pad), head + (k // 3) * (th + 30 + pad)
            img.paste(im, (x, y))
            d.text((x, y + th + 6), f"{f['t']:.1f} s  {names[k] if k < len(names) else ''}", fill=(220, 215, 205), font=fr)
        img.save(sheet, optimize=True)
        print('sheet', sheet)


if __name__ == '__main__':
    main()

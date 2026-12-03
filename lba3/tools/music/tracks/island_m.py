"""Island Exploration, "mysterious" variant (MUSIC-208, 30.11.2026; behind ?music208=1, docs/lba-maturity/MUSIC-208.md).

The same piece as island.py, bar for bar (C, 4/4, 120, 2 + 44 bars, the same loop points): the walking tune (IA), the
A-minor strain (IB) and Twinsen's theme in C at the same bars (first statements note for note; the flute's repeat in long notes). The sunny strum, bouncing bass, marimba
and congas go: a fingerpicked nylon guitar and the harp move in eighths, the bass holds each chord, pads and a soft
choir sustain, a bass drum on one and a shaker on the beat. The tune is reharmonised toward A minor (Am7, Fmaj7, Em7,
Dm7 under the same C-major notes), so the walk starts in the shade and each phrase lands on Cadd9; the bridge ends on
G7 back into Am7 instead of home. Twinsen's theme (bars 27-34) gets the same modal chords as the title's variant
(Am9, Fmaj7#11, Em7), on a soft horn. The recorder, the island's colour, comes back for the last statement. Original.

  intro  1-2   guitar, pad
  A      3-10  the walking tune, clarinet
  A'    11-18  the tune in long notes on the flute (its skeleton), harp, celesta at the phrase ends
  B     19-26  A minor: English horn, the violins' line underneath, harp
  C     27-34  Twinsen's theme in C on a soft horn, violins, choir; a timpani roll instead of hits
  A''   35-46  the tune on the recorder over the violins (12 bars: the last four a quiet walk back to bar 3)
"""
from score import Song, P, pad, arp, bassline, groove, roll
from themes import TWIN_A, shift
from tracks.island import IA, IB

IA_CH = 'Am7 | Fmaj7 | Em7 | Am | Am7 | Dm7 | Dm7 Em7 | Cadd9'
IA_LONG = 'G4:q E5:q G5:h | A5:h. C5:q | D5:h G5:h | E5:h C5:h | A4:q E5:q A5:h | F5:h. C5:q | F5:h D5:q B4:q | C5:h. r:q'
IB_CH = 'Am9 | Em7 | Fmaj7 | C/E | Dm9 | Em7 | Am | G7sus4'
TW_CH = 'Am9 | Fadd9 | Em7 | Fmaj7#11 | Am9 | Fmaj7 | Dm9 Em7 | Cadd9'
PICK = '0 2 1 3 2 1 3 2'
PULSE = {'bd': 'x...............', 'shaker': 'o...o...o...o...'}


def song():
    S = Song('island_m', 500000, title='Island Exploration (mysterious)', role='Citadel island outdoors (MUSIC-208 variant)')
    S.intro_bars, S.body_bars = 2, 44
    S.mix = {'room': {'rt60': 2.5, 'predelay': 0.022, 'bright': 0.45}, 'wet': {'front': 0.24, 'mid': 0.3, 'back': 0.42},
             'lufs': -17.0}
    S.chords(1, 'Fmaj7 | Em7')
    for b in (3, 11, 35):
        S.chords(b, IA_CH)
    S.chords(19, IB_CH)
    S.chords(27, TW_CH)
    S.chords(43, 'Am7 | Fmaj7 | Dm9 | G7')

    cl = S.part('clarinet', 'clarinet', stem='front', pan=50, vol=96, legato=True, dyn='mp')
    fl = S.part('flute', 'flute', stem='front', pan=68, vol=88, legato=True, dyn='mp')
    eh = S.part('ehorn', 'ehorn', stem='front', pan=60, vol=98, legato=True, dyn='mp')
    rc = S.part('recorder', 'recorder', stem='front', pan=56, vol=96, legato=True, dyn='mp')
    ce = S.part('celesta', 'celesta', stem='front', pan=24, vol=88, dyn='p')
    gt = S.part('guitar', 'nylon', stem='mid', pan=32, vol=90, dyn='mp')
    hp = S.part('harp', 'harp', stem='mid', pan=80, vol=82, dyn='p')
    vn = S.part('violins', 'strings', stem='mid', pan=40, vol=88, legato=True, dyn='p')
    wp = S.part('pad', 'warmpad', stem='mid', pan=64, vol=60, dyn='pp')
    st = S.part('strings', 'strings_slow', stem='mid', pan=52, vol=74, dyn='pp')
    ch = S.part('choir', 'oohs', stem='back', pan=58, vol=62, dyn='pp')
    cb = S.part('bass', 'contrabass', stem='mid', pan=64, vol=86, legato=True, dyn='mp')
    hn = S.part('horn', 'horn', stem='back', pan=44, vol=86, legato=True, dyn='mp')
    ti = S.part('timpani', 'timpani', stem='back', pan=58, vol=70, dyn='p')
    dr = S.part('perc', 'drums', stem='back', pan=64, vol=66, dyn='p')

    def bed(b0, b1, lvl='mp', perc=True, guitar=True):
        if guitar:
            gt.dyn(b0, lvl)
            arp(gt, b0, b1, PICK, step=0.5, n=4, low=P('C3'), high=P('C5'), length=0.9)
        cb.dyn(b0, 'mp' if lvl != 'p' else 'p')
        bassline(cb, b0, b1, 'R:w', octave=2)
        if perc:
            dr.dyn(b0, 'p' if lvl != 'p' else 'pp')
            groove(dr, b0, b1, PULSE)

    # ------------------------------------------------------------ intro (1-2)
    bed(1, 3, 'p', perc=False)
    wp.hairpin(1, 3, 'pp', 'p')
    pad(wp, 1, 3, n=3, low=P('G3'), high=P('G4'))

    # ------------------------------------------------------------ A (3-10): clarinet
    cl.dyn(3, 'mp')
    cl.line(3, IA)
    bed(3, 11)
    wp.dyn(3, 'pp')
    pad(wp, 3, 11, n=3, low=P('G3'), high=P('G4'))

    # ------------------------------------------------------------ A' (11-18): flute, harp, celesta
    fl.dyn(11, 'mp')
    fl.line(11, IA_LONG)
    hp.dyn(11, 'p')
    arp(hp, 11, 19, '0 1 2 3 4 3 2 1', step=0.5, n=5, low=P('A2'), high=P('C5'), length=0.9)
    ce.line(14, 'r:h. E5:e G5:e')
    ce.line(18, 'r:h. G5:e B5:e')
    st.dyn(11, 'pp')
    pad(st, 11, 19, n=3, low=P('E3'), high=P('E4'))
    bed(11, 19, 'mp', guitar=False)

    # ------------------------------------------------------------ B (19-26): A minor, English horn, violins, harp
    eh.dyn(19, 'mp')
    eh.line(19, IB)
    vn.dyn(19, 'p')
    vn.line(19, 'C4:h E4:h | B3:h. D4:q | C4:h A3:h | G3:h C4:h | A3:h C4:h | D4:h B3:h | C4:h C4:h | D4:h. r:q')
    hp.dyn(19, 'p')
    arp(hp, 19, 27, '0 1 2 3 2 1 2 3', step=0.5, n=4, low=P('A3'), high=P('A5'), length=0.9)
    wp.dyn(19, 'pp')
    pad(wp, 19, 27, n=3, low=P('E4'), high=P('E5'))
    bed(19, 27, 'p', guitar=False)

    # ------------------------------------------------------------ C (27-34): Twinsen's theme, soft horn
    hn.dyn(27, 'mp')
    hn.line(27, shift(TWIN_A, -14))
    vn.dyn(27, 'p')
    vn.line(27, shift(TWIN_A, -2))
    ch.hairpin(27, 31, 'pp', 'p')
    pad(ch, 27, 35, n=3, low=P('A3'), high=P('A4'))
    bed(27, 35, 'mp')
    ti.dyn(34, 'p')
    roll(ti, 34, 'C2', 4.0, 28, 48)

    # ------------------------------------------------------------ A'' (35-46): recorder + violins, a quiet walk back
    rc.dyn(35, 'mp')
    rc.line(35, IA)
    vn.dyn(35, 'pp')
    vn.line(35, IA, transpose=-12)
    st.dyn(35, 'pp')
    pad(st, 35, 43, n=3, low=P('E3'), high=P('E4'))
    bed(35, 43, 'mp')
    bed(43, 47, 'p', perc=False)
    wp.dyn(43, 'pp')
    pad(wp, 43, 47, n=3, low=P('G3'), high=P('G4'))
    ce.dyn(43, 'p')
    ce.line(44, 'r:h. A4:e C5:e')
    ce.line(46, 'r:h G4:e B4:e D5:e F5:e')
    return S

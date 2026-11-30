"""Main Theme, "mysterious" variant (MUSIC-208, 30.11.2026; behind ?music208=1, docs/lba-maturity/MUSIC-208.md).

The same piece as main_theme.py, bar for bar (D, 4/4, 112, 4 + 40 bars, the same loop points): Twinsen's theme
(themes.TWIN_A / TWIN_B) at the same bars, note for note, but reharmonised with modal colours (B minor and G lydian
under the D-major tune: Bm9, Gmaj7#11, F#m7, Em9) and arranged for space: held pads (warm pad, slow strings, a
soft choir), harp in quarter notes instead of the marimba's eighths, a bass that holds each chord, no kit groove (a
soft orchestral bass drum and a shaker on the beat), softer-attack leads (flute, English horn, clarinet, horn).
The busy adventure episode (bars 29-36) becomes a slow passage: the hook stretched out on the clarinet (its C# the
lydian colour, then a C natural for the shadow), the celesta answering. Still in D, still ending each phrase on D. Original, written by hand.

  intro  1-4   pad and harp, the hook teased on the flute (as in the original)
  A      5-12  the theme on the flute
  A'    13-20  the theme an octave lower on the clarinet, the cello's countermelody, flowing harp, celesta at the ends
  B     21-28  B-minor strain on the English horn over a choir pad, two bars a chord where the tune allows
  C     29-36  slow passage: the hook slowed on the clarinet, celesta answers, glass pad, no percussion
  A''   37-44  the theme on the horn with the flute above, strings, flowing harp; thins in its last bar back to bar 5
"""
from score import Song, P, pad, arp, bassline, groove, roll
from themes import TWIN_A, TWIN_B

# the theme's own harmony, recoloured (the tune is unchanged; every held tune note is a chord tone or a 9th/#11)
A_CH = 'Bm9 | Gadd9 | F#m7 | Gmaj7#11 | Bm9 | Gmaj7 | Em9 F#m7 | Dadd9'
B_CH = 'Bm9 | Em9 F#m7 | Bm Gmaj7 | Asus2 A | Gadd9 | A | Em7 | A7sus4 A7'
C_CH = 'Gadd9 | Gadd9 | Em9 | Em9 | Am7 | Am7 | Bm9 | A7sus4 A7'
C_LEAD = ("B4:q. C#5:e D5:q G5:q~ | G5:h F#5:q D5:q | E5:w | r:w |"
          "C5:q D5:q E5:q A5:q~ | A5:h G5:q E5:q | F#5:w | r:h r:q A4:q")
CELESTA_C = {32: 'r:q G5:e A5:e B5:q E6:q', 36: 'r:h C#6:e E6:e A6:q'}
CELLO_CTR = ("F#3:h A3:h | B3:h. A3:q | A3:h E3:q C#3:q | D3:q. E3:e F#3:q A3:q |"
             "A3:h F#3:h | F#3:h G3:h | G3:h E3:q C#3:q | D3:h. r:q")
PULSE = {'bd': 'x...............', 'shaker': 'o...o...o...o...'}


def song():
    S = Song('main_theme_m', 536000, title='Main Theme (mysterious)', role='Title screen (MUSIC-208 variant)')
    S.intro_bars, S.body_bars = 4, 40
    S.mix = {'room': {'rt60': 2.6, 'predelay': 0.022, 'bright': 0.45}, 'wet': {'front': 0.26, 'mid': 0.32, 'back': 0.42},
             'lufs': -16.5}

    S.chords(1, 'Bm9 | Gmaj7#11 | Em9 | Asus4 A')
    for b in (5, 13, 37):
        S.chords(b, A_CH)
    S.chords(21, B_CH)
    S.chords(29, C_CH)

    fl = S.part('flute', 'flute', stem='front', pan=66, vol=88, legato=True, dyn='mp')
    cl = S.part('clarinet', 'clarinet', stem='front', pan=54, vol=96, legato=True, dyn='mp')
    eh = S.part('ehorn', 'ehorn', stem='front', pan=48, vol=96, legato=True, dyn='mp')
    hn = S.part('horn', 'horn', stem='back', pan=44, vol=88, legato=True, dyn='mp')
    ce = S.part('celesta', 'celesta', stem='front', pan=28, vol=92, dyn='mp')
    hp = S.part('harp', 'harp', stem='mid', pan=30, vol=86, dyn='mp')
    wp = S.part('pad', 'warmpad', stem='mid', pan=64, vol=62, dyn='pp')
    st = S.part('strings', 'strings_slow', stem='mid', pan=52, vol=78, dyn='pp')
    ch = S.part('choir', 'oohs', stem='back', pan=60, vol=64, dyn='pp')
    gl = S.part('glass', 'glass', stem='mid', pan=40, vol=56, dyn='pp')
    vc = S.part('cello', 'cello', stem='mid', pan=80, vol=84, legato=True, dyn='p')
    cb = S.part('bass', 'contrabass', stem='mid', pan=64, vol=88, legato=True, dyn='mp')
    ti = S.part('timpani', 'timpani', stem='back', pan=58, vol=70, dyn='p')
    dr = S.part('perc', 'drums', stem='back', pan=64, vol=70, dyn='p')

    def low(b0, b1, lvl='mp'):
        cb.dyn(b0, lvl)
        bassline(cb, b0, b1, 'R:w', octave=2)

    # ------------------------------------------------------------ intro (1-4): pad, harp, the hook teased
    wp.hairpin(1, 5, 'pp', 'p')
    pad(wp, 1, 5, n=3, low=P('A3'), high=P('A4'))
    hp.dyn(1, 'p')
    arp(hp, 1, 5, '0 1 2 3', step=1.0, n=4, low=P('B2'), high=P('B4'), length=1.6)
    low(2, 5, 'p')
    fl.dyn(3, 'p')
    fl.line(3, 'r:h r:e D5:e E5:e F#5:e | B5:h r:q. A4:e')

    # ------------------------------------------------------------ A (5-12): the theme, flute
    fl.dyn(5, 'mp')
    fl.line(5, TWIN_A)
    st.dyn(5, 'pp')
    pad(st, 5, 13, n=3, low=P('D4'), high=P('D5'))
    hp.dyn(5, 'p')
    arp(hp, 5, 13, '0 1 2 3', step=1.0, n=4, low=P('B2'), high=P('B4'), length=1.6)
    low(5, 13)
    dr.dyn(9, 'p')
    groove(dr, 9, 13, PULSE)

    # ------------------------------------------------------------ A' (13-20): clarinet, an octave lower, cello counter
    cl.dyn(13, 'mp')
    cl.line(13, TWIN_A, transpose=-12)
    vc.dyn(13, 'p')
    vc.line(13, CELLO_CTR)
    wp.dyn(13, 'pp')
    pad(wp, 13, 21, n=3, low=P('A4'), high=P('A5'))
    hp.dyn(13, 'p')
    arp(hp, 13, 21, '0 1 2 3 4 3 2 1', step=0.5, n=5, low=P('B2'), high=P('D5'), length=0.9)
    ce.dyn(16, 'p')
    ce.line(16, 'r:h. A5:e D6:e')
    ce.line(20, 'r:h. F#5:e A5:e')
    low(13, 21)
    groove(dr, 13, 21, PULSE)

    # ------------------------------------------------------------ B (21-28): English horn over a choir
    eh.dyn(21, 'mp')
    eh.line(21, TWIN_B)
    ch.dyn(21, 'pp')
    pad(ch, 21, 29, n=3, low=P('D4'), high=P('D5'))
    st.dyn(21, 'pp')
    pad(st, 21, 29, n=2, low=P('F#3'), high=P('F#4'))
    hp.dyn(21, 'p')
    arp(hp, 21, 29, '0 1 2 3 2 1 2 3', step=1.0, n=4, low=P('B2'), high=P('B4'), length=1.6)
    low(21, 29, 'p')
    dr.dyn(21, 'pp')
    groove(dr, 21, 29, {'bd': 'x...............', 'tri': '................ ........x.......'})

    # ------------------------------------------------------------ C (29-36): lydian passage, no percussion
    cl.dyn(29, 'mp')
    cl.line(29, C_LEAD)
    for b, t in CELESTA_C.items():
        ce.line(b, t)
    gl.hairpin(29, 33, 'pp', 'p')
    pad(gl, 29, 37, n=3, low=P('B3'), high=P('B4'))
    wp.dyn(29, 'pp')
    pad(wp, 29, 37, n=3, low=P('F#4'), high=P('F#5'))
    hp.dyn(29, 'p')
    arp(hp, 29, 37, '0 1 2 3 4 3 2 1', step=1.0, n=5, low=P('G2'), high=P('D5'), length=1.6)
    low(29, 37, 'p')
    ti.dyn(36, 'p')
    roll(ti, 36, 'A2', 4.0, 30, 52)

    # ------------------------------------------------------------ A'' (37-44): horn with the flute above, strings
    hn.dyn(37, 'mp')
    hn.line(37, TWIN_A, transpose=-12)
    fl.dyn(37, 'p')
    fl.line(37, TWIN_A)
    st.hairpin(37, 41, 'p', 'mp')
    pad(st, 37, 44, n=3, low=P('D4'), high=P('D5'))
    ch.dyn(41, 'pp')
    pad(ch, 41, 44, n=3, low=P('F#4'), high=P('F#5'))
    hp.dyn(37, 'p')
    arp(hp, 37, 45, '0 1 2 3 4 3 2 1', step=0.5, n=5, low=P('B2'), high=P('D5'), length=0.9)
    low(37, 45)
    groove(dr, 37, 44, PULSE)
    dr.dyn(44, 'pp')
    groove(dr, 44, 45, {'bd': 'x...............'})
    fl.line(44, 'r:h. r:e A4:e')
    return S

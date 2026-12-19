"""Desert Island, "mysterious" variant (MUSIC-208, 30.11.2026; behind ?music208=1, docs/lba-maturity/MUSIC-208.md).

The same piece as desert_isle.py, bar for bar (D, 4/4, 104, 2 + 40 bars, the same loop points): the desert tune (DA)
on the harmonica, the B-minor strain (DB) and Twinsen's theme with the flat seventh (DC) at the same bars, note for
note (the flute's repeat of the tune in long notes). Heat haze instead of noon: a low D drone (a sitar plucked once a bar, a held pad), a nylon guitar picking in
quarters instead of the steel guitar's strum, a fretless bass that holds, soft hand drums (a low conga and a shaker,
no kick, side stick, guiro or cowbell). The tune's chords stay inside D mixolydian but lean on its minor chords (Bm7,
Am7, Em7 under the same notes), each phrase coming home to D. The harmonica plays softer; the tin whistle's Twinsen
theme goes to the pan flute; the fiddle's strain to a solo violin. Original, written by hand.

  intro  1-2   drone, guitar
  A      3-10  the desert tune, harmonica
  A'    11-18  the flute with the tune in long notes, the harp an octave down with it whole, the harmonica's fills
  B     19-26  B minor -> D: the solo violin, horns and strings held underneath
  C     27-34  Twinsen's theme with the flat seventh, pan flute, the harp, a choir
  A''   35-42  harmonica and violin together, horns; thins in its last bar back to bar 3
"""
from score import Song, P, pad, arp, bassline, groove
from tracks.desert_isle import DA, DB, DC, HM_FILL

DA_CH = 'Bm7 | Am7 | Em7 | Bm7 | Bm7 | Cadd9 | Em7 Am7 | Dadd9'
DB_CH = 'Bm7 | Gadd9 | A | D | Bm7 | Gadd9 | C A | Dsus2 D'
DC_CH = 'Bm7 | Em7 | Am7 | Bm7 | Bm7 | Cadd9 | Am7 | D'
DA_LONG = 'D5:h F#5:q A5:q | G5:h. A4:q | B4:q E5:q B5:h | F#5:h D5:h | D5:h F#5:q A5:q | C6:h A5:q G5:q | B5:h E5:q C5:q | D5:h. r:q'
PICK = '0 2 1 3'
HANDS = {'conga': 'x.....x...x.....', 'shaker': 'o...o...o...o...'}


def song():
    S = Song('desert_isle_m', 576000, meter=(4, 4), title='Desert Island (mysterious)',
             role="Desert Island outdoors, Kesh's houses, the post's cabins, the crew's bunkhouse (MUSIC-208 variant)")
    S.intro_bars, S.body_bars = 2, 40
    S.mix = {'room': {'rt60': 2.3, 'predelay': 0.02, 'bright': 0.45}, 'wet': {'front': 0.22, 'mid': 0.28, 'back': 0.4},
             'lufs': -17.5}
    S.chords(1, 'D | Cmaj7')
    for b in (3, 11, 35):
        S.chords(b, DA_CH)
    S.chords(19, DB_CH)
    S.chords(27, DC_CH)

    hm = S.part('harmonica', 'harmonica', stem='front', pan=56, vol=112, legato=True, dyn='mp')
    fl = S.part('flute', 'flute', stem='front', pan=70, vol=86, legato=True, dyn='mp')
    vl = S.part('violin', 'violin', stem='front', pan=44, vol=100, legato=True, dyn='mp')
    pf = S.part('panflute', 'panflute', stem='front', pan=60, vol=92, legato=True, dyn='mp')
    hp = S.part('harp', 'harp', stem='mid', pan=80, vol=82, dyn='p')
    gt = S.part('guitar', 'nylon', stem='mid', pan=34, vol=90, dyn='mp')
    si = S.part('sitar', 'sitar', stem='drone', pan=24, vol=70, dyn='p')
    dn = S.part('drone', 'warmpad', stem='drone', pan=64, vol=58, dyn='pp')
    st = S.part('strings', 'strings_slow', stem='mid', pan=50, vol=70, dyn='pp')
    ch = S.part('choir', 'oohs', stem='back', pan=56, vol=60, dyn='pp')
    bs = S.part('bass', 'fretless', stem='mid', pan=64, vol=80, dyn='mp')
    hn = S.part('horns', 'horn', stem='back', pan=42, vol=58, legato=True, dyn='p')
    dr = S.part('kit', 'kit', stem='back', pan=64, vol=70, dyn='p')

    def bed(b0, b1, lvl='mp', hands=True):
        gt.dyn(b0, lvl)
        arp(gt, b0, b1, PICK, step=1.0, n=4, low=P('D3'), high=P('D5'), length=1.2)
        bs.dyn(b0, 'mp')
        bassline(bs, b0, b1, 'R:h. 5:q', octave=2)
        for b in range(b0, b1):   # the drone: D and A, plucked once a bar, held under every chord
            si.note(S.pos(b), P('D3'), 3.6, int(si.level(S.pos(b))))
            si.note(S.pos(b, 2.0), P('A3'), 1.6, int(si.level(S.pos(b)) - 10))
            dn.note(S.pos(b), P('D3'), 4.0, int(dn.level(S.pos(b))))
            dn.note(S.pos(b), P('A3'), 4.0, int(dn.level(S.pos(b))))
        if hands:
            dr.dyn(b0, 'p' if lvl != 'p' else 'pp')
            groove(dr, b0, b1, HANDS)

    # ------------------------------------------------------------ intro (1-2)
    si.dyn(1, 'p')
    dn.hairpin(1, 3, 'pp', 'p')
    bed(1, 3, 'p', hands=False)
    dn.dyn(3, 'pp')

    # ------------------------------------------------------------ A (3-10): harmonica
    hm.dyn(3, 'mp')
    hm.line(3, DA)
    bed(3, 11)

    # ------------------------------------------------------------ A' (11-18): flute, harp an octave down, harmonica fills
    fl.dyn(11, 'mp')
    fl.line(11, DA_LONG)
    hp.dyn(11, 'p')
    hp.line(11, DA, transpose=-12)
    hm.dyn(11, 'p')
    hm.line(11, HM_FILL)
    bed(11, 19)

    # ------------------------------------------------------------ B (19-26): solo violin in B minor, horns, strings
    vl.dyn(19, 'mp')
    vl.line(19, DB)
    hn.dyn(19, 'pp')
    pad(hn, 19, 27, n=2, low=P('D4'), high=P('B4'))
    st.dyn(19, 'pp')
    pad(st, 19, 27, n=3, low=P('F#3'), high=P('F#4'))
    hp.dyn(19, 'p')
    arp(hp, 19, 27, '0 2 1 2 0 2 1 2', step=0.5, n=3, low=P('B3'), high=P('B4'), length=0.8)
    bed(19, 27, 'p')

    # ------------------------------------------------------------ C (27-34): Twinsen's theme, pan flute, choir
    pf.dyn(27, 'mp')
    pf.line(27, DC)
    hp.dyn(27, 'p')
    arp(hp, 27, 35, '0 1 2 3 2 1 2 3', step=0.5, n=4, low=P('A3'), high=P('A5'), length=0.8)
    ch.hairpin(27, 31, 'pp', 'p')
    pad(ch, 27, 35, n=3, low=P('A3'), high=P('A4'))
    hn.dyn(30, 'p')
    hn.line(30, 'r:h E4:e F#4:e A4:q')
    hn.line(34, 'r:h F#4:e A4:e C5:q')
    bed(27, 35, 'mp')

    # ------------------------------------------------------------ A'' (35-42): harmonica + violin, horns
    hm.dyn(35, 'mp')
    hm.line(35, DA)
    vl.dyn(35, 'p')
    vl.line(35, DA, transpose=-12)
    hn.dyn(35, 'pp')
    pad(hn, 35, 42, n=2, low=P('D4'), high=P('B4'))
    bed(35, 42)
    bed(42, 43, 'p', hands=False)
    return S

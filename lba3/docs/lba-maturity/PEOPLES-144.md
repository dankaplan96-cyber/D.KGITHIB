# PEOPLES-144: women and children for every people (ORDER-144)

**Branch:** `local/order-144`, on `local/order-143b`.
**Blender:** `cast_poly.py` (the cast's peoples), `ballastra_poly.py` (the canal dwellers), `ballastra_peoples.py` (the
arch dwellers and the reed people), `sups143_poly.py` (the Sups); then `charlook.py`; the Mosquibees' wings `bee_wings.py`.
No one is placed: the cloud places them. All load on demand (`ONDEMAND_POLYS`: `...Object.keys(V144)` and `ztri10`).

## The survey (what LOOKS had, 7.12)
A woman counts where the look or its comment says so; nothing else is assumed.

| People | Women before | Children before | Added |
|---|---|---|---|
| Quetch | 8 | 9 | none |
| Rabbibunny | mira, ilka, odile | none | 2 children |
| Grobo | none | pim | 3 women, 1 child |
| Sphero | none | none | 3 women, 2 children |
| Franco (`esmer`) | nara | none | 2 women, 2 children |
| Mosquibee | zbee2, zbee2_b | none | 1 woman, 2 children |
| Wannie | zmole2, zmole2_b | none | 1 woman, 2 children |
| Sup | ztri3, ztri4 | ztri6, ztri9 | 1 woman (ztri10) |
| Canal dwellers | tessa | none | 2 women, 2 children |
| Arch dwellers | arch2 | none | 2 women, 2 children |
| Reed people | none | none | 3 women, 2 children |

## Who they are (`characters.js` V144; each its own settings in its builder)
Each is a base look as the game builds it, with its own changes (V124's pattern), and its own face settings (CAST V144 in
`cast_poly.py`, PEOPLE in the Ballastra and Sup builders). A woman is told apart by lashes, a coloured lip, finer brows,
her clothes and hair; a child by its size, lighter brows and a wider smile.

| Look | On | Who | Triangles |
|---|---|---|---|
| bunnyKid1 | farmerB | a boy, a blue shirt, red trousers, the sleeves rolled | 3040 |
| bunnyKid2 | weaver | a girl, a marigold dress with a white trim, a bow at the back | 3350 |
| groboW1 | farmerC | a farmer's wife: a long rust skirt (the Grobo coat), a cream apron | 3952 |
| groboW2 | councilC | an official: a long sea-green coat, a gold trim, spectacles | 3728 |
| groboW3 | bram | a market woman: a long plum skirt, a cream headscarf knotted at the back (a new Grobo `kerchief`) | 4220 |
| groboKid2 | pim | a girl in a pink dress, a bow | 3648 |
| esmerW1 | nara | a stall keeper: a sea-green robe, a cream headcloth | 2482 |
| esmerW2 | keeper | a scholar: a wine robe, spectacles, a satchel | 2572 |
| esmerKid1, esmerKid2 | xil, nara | a boy in amber, a girl in blue (a child's skeleton, the face175 pivots from it) | 2372, 2374 |
| zbeeW1 | zbee2 | a worker in amber with a white scarf, no crown | 3220 |
| zbeeKid1, zbeeKid2 | zbee1, zbee2 | two young ones, smaller (the wings are built to the adult's) | 3248, 3284 |
| zmoleW1 | zmole2 | a woman in a blue smock and a cream apron | 2590 |
| zmoleKid1, zmoleKid2 | zmole1, zmole2 | a boy in ochre, a girl in rose with a white apron, smaller | 2594, 2574 |
| spheroW1-W3 | sphero1, sphero2 | a skirt to the knee, a bow at the crest, lashes, finer arched brows (new in `build_sphero`) | 5816 each |
| spheroKid1, spheroKid2 | sphero1, sphero2 | a boy and a girl, smaller, the softer brows | 5120, 5672 |
| ztri10 | (Sup) | a woman in a teal Zeelich robe, a gold sash, drop earrings | 2926 |
| canalW1 | docker2's vest | a cream shirt, a plum vest, the hair in a low bun with a blue band | 3520 |
| canalW2 | docker1's smock | older: a violet smock, grey hair, a yellow headband | 3790 |
| canalKid1, canalKid2 | docker1, docker2 | a boy in a blue smock and a knit cap; a girl in a red vest, two short tails | 3562, 3584 |
| archW1 | arch2's cut | the high collar and pendant, auburn hair swept back to a tail | 3850 |
| archW2 | arch3's cut | the sleeves rolled, a satchel, the hair in a knot | 3926 |
| archKid1, archKid2 | arch3, arch2 | a boy and a girl | 3830, 3898 |
| reedW1-W3 | reed1-reed3's cuts | lashes, a narrower waist, pink / yellow / pale plumes | 3772, 3852, 3828 |
| reedKid1, reedKid2 | reed1, reed2 | a boy with a satchel, a girl with a small rake | 3676, 3852 |

Every one is within its people's budget (the base's count, plus a few hundred for a skirt, an apron or a bow).

**The children's bodies:** the Grobos' and the Francos' are `kid` (a child's skeleton). The Rabbibunnies', Mosquibees',
Wannies' and Spheros' are their people's body drawn smaller: on a child's skeleton the Rabbibunny's and the Wannie's
mouth stood off the face (face-attach F3), and the bee's wings and the Sphero's star are built to the adult's. The
Ballastra children are their people's skeleton, shorter in the legs and body, with the head kept (the canal children's ear
bones set to their own head height).

## Pictures (`captures/peoples144/`; lookdev, no place from the game)
One picture per people, each beside Twinsen and a base: `rabbibunny.jpg`, `grobo.jpg`, `franco.jpg`, `sphero.jpg`,
`mosquibee-wannie.jpg`, `sup.jpg`, `canal.jpg`, `arch.jpg`, `reed.jpg`; all of them in `contact-sheet.jpg`.

## Checks
- `tests/face-attach.mjs`, ONLY= the 35 with baldino and nara: **PASS** (F1-F5). The new Spheros, Wannies and Mosquibees
  are listed in its OPEN as their bases are (`as sphero1`, `as zmole1`, `as zbee1`): the same head and mouth, the same
  reading. A fresh build of their bases reads the same.
- **Not run:** the suites, the game in any place, frame timings (no measurements, as asked).
- **Left for the cloud:** where they stand, their names and lines; whether a people's women should differ more (a hair
  piece for the Grobos, for instance).

## Where they stand today, and a recommendation (the cloud's task 3, 8.12; for the user's decision)

Counted in `src/game` on 8.12 (a look's name outside `characters.js`). **In use (9):** bunnyKid1, bunnyKid2, groboW1-W3,
spheroW1-W3, spheroKid1. **In no place (26):** groboKid2, esmerW1, esmerW2, esmerKid1, esmerKid2, zbeeW1, zbeeKid1,
zbeeKid2, zmoleW1, zmoleKid1, zmoleKid2, spheroKid2, ztri10, canalW1, canalW2, canalKid1, canalKid2, archW1, archW2,
archKid1, archKid2, reedW1-W3, reedKid1, reedKid2.

Nothing was assigned: giving a named resident a woman's or a child's look changes who that person is, and their lines may
say otherwise. That is the user's call. The recommendation, in the order of least risk:

1. **New passers-by, not re-dressed residents.** Add the unused looks to the walkers and background people of each people's
   home (no name, no lines, so nothing to contradict): the Mosquibee isle (zbeeW1, zbeeKid1/2), the Wannies' undergas and
   platform (zmoleW1, zmoleKid1/2), Zeelich's streets (ztri10, the Esmers' esmerW1/W2 and esmerKid1/2 where Esmers walk),
   the Sphero isle (spheroKid2), Ballastra's canals, arches and gardens (canal*, arch*, reed*), Citadel and the island
   (groboKid2).
2. **Residents who share one look with many others,** where a second look would end a row of twins. Today: `xil` is worn
   by 11 residents, `keeper` by 8, `nara` by 6 (the Esmers); `zmole1` by zo_gant, ug_foreman, pf_foreman, pf_chaplain;
   `zmole2` by pf_vill1, pf_vill2; `zbee2` by mb_bzzra, mb_astrid, ot_guest; `zbee1` by mb_tend2, mb_flier. Candidates
   with no gendered line, to be confirmed one by one: pf_vill2 → zmoleW1; mb_tend2 → zbeeW1; one of the two Sphero
   children → spheroKid2.
3. **Not recommended:** changing a resident the story names and speaks about (Bzzra, Astrid, Gant, the foremen, the
   chaplain).

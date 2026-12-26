// PLACE-1 (the user, 11.11, P13: "every item stands in a sensible place and not in the middle of the room, arranged
// normally, and no items one on top of another"): a measured sweep of every interior's placed pieces.
// tests/lib/placerec.js is installed before the game loads: props.js's Kit reports every placed piece (k.at, the
// room builders' put) and every drawn part, so each piece's drawn parts are known in the world as turned boxes, with
// its prop's name (chair, bed, bookcase ...). Every area and room is built; tests/lib/placecollect.js gathers each
// interior's pieces, its walls and partitions (the parts drawn outside pieces, the wall colliders), its floor, its
// exits and landing spot; tests/lib/placejudge.mjs judges them (its head lists each finding and its measure):
// inside, wall, float, sunk, back (a bookcase/wardrobe/bed turned or adrift), facing (a chair's back to its table),
// door (in the lane in from a door), adrift (a crate alone in the open).
//   FAIL  a finding not on the LEFT list below (each with its priority and why it is left)
//   SHOTS=<dir>  per finding: the game camera's view (Twinsen put by the piece) and a nearer look with the piece
//                outlined red (the other piece of a pair yellow); ONLY=room,room limits the rooms; FRAMES=i,j only those
//   REPORT=<file.json>  every finding with its measure; DUMP=<file.json> the raw collection (placejudge.mjs reads it)
// The chapter state is a new game's (room furniture does not change with the chapters; the quest props that do are
// listed in docs/lba-maturity/PLACE-1.md). Outdoors (Citadel, Zeelich, the isles, the Desert and the Hamalayi) PLACE-2
// measures what is built outside the Kit too (tests/lib/placeout.js: Batch parts, merged meshes, the meshes and
// instances left in the scene, grouped into pieces by their maker) and judges them with outdoor rules
// (placejudge.mjs judgeOut: inside, building walls, float/sunk against the ground, doors, stairs, walkways, paths,
// benches, signs, wall-type pieces). docs/lba-maturity/PLACE-2.md has the outdoor list.
// PLACE-3 (docs/lba-maturity/PLACE-3.md) swept the Desert and the Hamalayi; the Hamalayi's put() names its pieces, and the
// Kit's buildings outdoors (a house's frames, the observatory's windows, the monastery's gate, walls' copings, snow
// drifts) are fixtures, as outside the Kit. SHOTS works for pieces built outside the Kit; VIEWS for regions.
// Run: BOOT_TIMEOUT=900000 GAME_URL=http://localhost:8123/ node tests/place-scan.mjs   (~3 min). Automated runtime only.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { judge, judgeOut } from './lib/placejudge.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker();
const lib = (f) => fileURLToPath(new URL('./lib/' + f, import.meta.url));

// Measured and left (docs/lba-maturity/PLACE-1.md has each with its priority): [room, kind, item, why, near [x, z]
// in the room's frame (Citadel: the world)]
// (STRAIGHT-2412: every row has its place, one [x, z] or a list of them, so a new fault of the same kind elsewhere is found; []:
//  the row's find did not come up on 24.12, kept with its reason, it accepts nothing)
const LEFT = [
  // CH1718-POLISH (13.12): Principal Island outdoors, scanned for chapters 17-18 (64 findings, each seen in a close
  // picture, captures/ch1718-polish; automated runtime only): things hung on or leaning against what holds them
  ['p68', 'inside', 'buildHouse', 'by design (8 cm): the Library\'s window boxes, hung on its wall under the windows', [-96, -43], 14],
  ['p68', 'inside', 'more', 'by design (8 cm): signs, washing lines and bunting fixed to their poles', [-22, 27], 110],
  ['p68', 'inside', 'bar', 'by design (7 cm): the bandstand\'s rails let into its posts', [55.8, 52.1], 3],
  ['p68', 'float', 'stall', 'by design (64-92 cm): goods standing on a market counter, not on the ground', [3.6, 52.3], 1.5],
  ['p68', 'float', 'stall', 'by design (88-90 cm): jars standing on the small stall\'s counter', [-15.35, 45.3], 1.5],
  ['p68', 'float', 'flowerBox', 'by design (40 cm): window boxes hung under a house window', [-25, 38], 95],
  ['p68', 'float', 'fence', 'left, minor (25-39 cm under one end): the east field\'s rail fence steps down a steep slope; its posts reach the ground', [99, -39], 4],
  ['p68', 'sunk', 'fence', 'left, minor (13 cm): the same fence\'s top panel, set into the slope\'s shoulder', [99, -43.45], 1],
  ['p68', 'float', 'pole', 'left, minor (15 cm): a mast on the west meadow; not seen at the game camera\'s distance', [-114.6, 7.4], 1],
  // EXP-2 (17.11): the Ballastra harbour's two by design (the rest of EXP-1's twelve fixed: the crate stacks spaced, the
  // sacks on the barrows' beds, the herb pot off the lantern, the pump room's crates out of the door's lane)
  ['ballastra', 'inside', 'crate', 'by design: crane A\'s load, crates hung in a cargo net (harbor.js)', [21.1, 12.85]],
  ['ballastra', 'inside', 'crate', 'by design: crane A\'s load, crates hung in a cargo net (harbor.js)', [21.45, 13.6]],
  ['ballastra', 'inside', 'crate', 'by design (6 cm): a crate on the cargo balance\'s pan, under its hanger (harbor.js)', [11.4, 5.6]],
  ['ballastra', 'inside', 'sack', 'by design: a hand barrow\'s load, the sack lying in its bed between its sides (look.js barrow)', [13.2, 1.6]],
  ['ballastra', 'float', 'sack', 'not measurable: the sack lies on the barrow\'s bed, which is not recorded as ground (look.js barrow)', [13.2, 1.6]],
  ['bl_gardens', 'inside', 'sack', 'by design: a hand barrow\'s load, the sack lying in its bed between its sides (look.js barrow)', [-50.8, -15.6]],
  ['bl_gardens', 'float', 'sack', 'not measurable: the sack lies on the barrow\'s bed, which is not recorded as ground (look.js barrow)', [-50.8, -15.6]],
  // (PROPS-613: with ORDER-133's sack the same load is read the other way round, the barrow into its sack: 24 cm against 22)
  ['ballastra', 'inside', 'barrow', 'by design: a hand barrow\'s load, the sack lying in its bed between its sides (look.js barrow; the kit\'s sack)', [13.2, 1.6]],
  ['bl_gardens', 'inside', 'barrow', 'by design: a hand barrow\'s load, the sack lying in its bed between its sides (look.js barrow; the kit\'s sack)', [-50.8, -15.6]],
  ['house', 'float', 'custom', 'by design: the bathroom\'s towel rail on the wall (HOME-BATH, the desktop 14.11): towels hang', [-7.35, 8.79]],
  // by design: what the measure reads as wrong is meant
  // (WORLD-SENSE P233: the jukebox's 'back' entry went: the user asked for it against a wall, tavern.js; it is now)
  ['otrbar', 'back', 'aquarium', 'by design: LBA2\'s Otringal bar has it in the middle, by the booths (otrbar.js)', [4.6, 1.6]],
  ['control', 'inside', 'console_', 'by design: three consoles joined into one curved bank (their side wings meet)', [[-3.15, -2.42], [-0.05, -2.42]]],
  ['tavern', 'inside', 'counter', 'by design: the L-shaped bar, two counters meeting at the corner', [-4, 0.68]],
  ['otrbar', 'inside', 'counter', 'by design: the L-shaped bar, two counters meeting at the corner', [-3.12, 5.65]],
  ['c3core', 'float', 'custom', 'by design: the receivers\' brass cages round the floating crystals, on their arms (underground.js)', [[-8.73, 5.58], [-9.41, -1.67], [1.34, -9.74]]],
  ['c3core', 'sunk', 'custom', 'by design: a pylon standing in the floor\'s ring channel (underground.js)', [8.07, 6.14]],
  ['c3shaft', 'float', 'rockWallRun', 'not a piece: the shaft\'s rock wall, rising from the shaft\'s floor 6 m down', [9.05, -5.36]],
  ['asylum', 'float', 'custom', 'not measured: LBA1\'s floors are cells (lba1room.js), not recorded parts: the boiler and the stove grate stand on them', [[-18.64, 18.21], [-16.07, 20.78]]],
  ['otrbar', 'float', 'railing', 'not measured: the gallery\'s railing stands on the gallery\'s edge, its floor not under its middle', [-8.23, -2.95]],
  // POLISH-SWEEP (the desktop, 20.11; docs/lba-maturity/POLISH-SWEEP.md): looked at in the game camera and left
  ['citadel', 'inside', 'decorate', "by design: the house's supply joint (TUT-MYSTERY, hometap.js) hidden behind the near barrel until the ball knocks it aside", [-47.98, 74.95]],
  ['citadel', 'sunk', 'custom', "not seen: Nell's lean-to's posts run 40 cm down through the quay's paving (the roof and the bench stand right)", [-102.8, 33.87]],
  ['isle_knartas', 'inside', 'buildIsland0', "by design (4-5 cm): the jar yard's fence rails set into their posts (zislands.js buildIsland0)", []],
  // low: a few centimetres, seen only up close
  ['citadel', 'inside', 'workbench', 'low (6 cm): Nell\'s tapered landing leg on the bench, its thick end touching the top', [-102.8, 33.17]],
  ['office', 'inside', 'pottedPlant', 'low (6 cm): the plant behind the open door\'s leaf (a stealth room: left alone)', [3.6, -3.07]],
  ['workshop', 'inside', 'draftingTable', 'low (6 cm): Baldino\'s helix model on the drafting table\'s edge', [-3.43, 2.45]],
  ['pharmacy', 'inside', 'basket', 'low (5 cm): the basket under the bauble tree\'s branches', [1.64, 0.08]],
  ['otrbar', 'inside', 'railing', 'low (5 cm): the booths\' rail meeting the booths\' backs', [-3.05, -4.82]],
  ['otrbar', 'inside', 'custom', 'low (6 cm): the till on the bar\'s corner', [-3.2, 5.4]],
  ['otrhotel', 'inside', 'coinMachine', 'low (4 cm): the two coin machines\' tops under the tier lamp\'s shade', []],
  ['c3shaft', 'inside', 'barrel', 'low (6 cm, chapter 11): a barrel against the column at the tunnel', [7.8, -4.7]],
  ['hamalayi', 'inside', 'pv', 'low (11 cm, outdoors, chapter 6): two pieces of the pass\'s dressing touching', [4289.8, 78.7]],
  ['hamalayi', 'inside', 'barrel', 'low (5 cm, outdoors): a barrel against its stack', [4304.19, 0.02]],
  ['hamalayi', 'inside', 'crate', 'low (7 cm, outdoors): a crate against its stack', [4304, -0.68]],
  ['hamalayi', 'inside', 'fn', 'low (4–6 cm, outdoors): stacked goods touching', []],
  ['hamalayi', 'inside', 'custom', 'low (10 cm, outdoors): a market piece touching the stall', [4330.83, -34]],
  ['hamalayi', 'inside', 'custom', 'low (10 cm, outdoors): a market piece touching the stall', [4337.17, -34]],
  // not measurable here: the round room's glazing parts are arcs, their boxes reach into the room (the cabinet's back is
  // at 2.68 m from the middle, the glass at 2.9–3.0 m; looked at: it stands before the glazing)
  // PLACE-3, outdoors (docs/lba-maturity/PLACE-3.md): the Desert and the Hamalayi after the campaign waves
  ['desert', 'float', 'tent', 'not a standing piece: a tent\'s guy lines, from its ridge and eaves to the tops of their pegs (17 cm up the peg)', []],
  ['desert', 'inside', 'lantern', 'by design (5 cm): a lantern hung from its post\'s arm (desertdress.js lanternPost)', []],
  ['desert', 'inside', 'wheel', 'by design: the sand-yacht\'s wheels in their forks, under its axle and bowsprit (one vehicle, desert.js)', [[3375.13, 9.55], [3375.13, 12.53], [3377.64, 11.02]]],
  ['desert', 'inside', 'windsock', 'by design: the glider field\'s sock on its mast', [[3316.35, 33]]],
  ['desert', 'inside', 'buildTestStand', 'by design: the drill string\'s banded drive drum (DIGTEST-ART) on its kelly, its collar under it (teststand.js)', [[3481, -17.4]]],
  ['desert', 'inside', 'a2', 'by design: the drill string\'s kelly and collar through its drive drum (DIGTEST-ART, teststand.js)', [[3481, -17.4]]],
  ['desert', 'wall', 'buildTestStand', 'measured, not a contact (DESERT-POLISH-3): the derrick\'s four legs lean in from 1.5 m to 0.3 m, and the judge takes each leg\'s footprint over its whole height; at the drive drum\'s height (5.0-5.4 m) the legs stand 1.09-1.13 m from the string on each axis, 1.54-1.59 m on the diagonal, and the drum reaches 0.85 m', [3442, -18]],
  ['hamalayi', 'inside', 'windsock', 'by design: the glider field\'s sock on its mast', [[4314.35, 88.5]]],
  ['hamalayi', 'inside', 'barrel', 'low (5 cm): the two barrels by house 2 touching', [4304.02, 0.22]],
  ['hamalayi', 'float', 'crate', 'low: a stack\'s top crate turned on the one under it, a corner over its edge (Lhar\'s west crates, the observatory\'s supplies)', [[4273.76, 0.31], [4280.36, -68.96]]],
  ['hamalayi', 'inside', 'winch', 'by design (chapter 6): the frozen winch in its ice (pass.js thaws it)', [[4326.3, -21.06]]],
  ['hamalayi', 'float', 'winch', 'not changed: the lift winch\'s sled 12 cm over the snow; wave 3\'s crank sits on its drum at this height (winchline.js): reported, not moved', [4326.3, -21.06]],
  ['hamalayi', 'inside', 'freight', 'low (4 cm): the freight\'s crate against its barrel', [[4330.58, -22.52]]],
  ['hamalayi', 'inside', 'yardCrates', 'low (5 cm): the yard\'s crate against its barrel', [[4326.72, -40.26]]],
  ['hamalayi', 'inside', 'decorate', 'by design: the frozen mooring rope\'s post by the winch, the rope tied to the winch (pass.js)', [[4327.32, -20.57]]],
  ['hamalayi', 'wall', 'wheels', 'by design: the prayer wheels\' roof against the monastery hall\'s front (a lean-to row)', [[4328.95, -44.92], [4339.05, -44.92]]],
  ['hamalayi', 'float', 'wheels', 'not measurable: the prayer wheels stand on the yard\'s paving, which is not recorded as ground (looked at: on the paving)', [[4328.95, -44.92]]],
  ['hamalayi', 'wall', 'barrel', 'not measurable: the observatory\'s round wall, its parts arcs whose boxes reach out; the barrel stands 0.5 m off its plinth', [4280.59, -68.4]],
  ['hamalayi', 'sunk', 'foldHay', 'low (9 cm): the fold\'s hay rack in the snow', [[4277.03, 79.59]]],
  ['hamalayi', 'sunk', 'custom', 'by design: LBA1\'s old gate set on the lowest ground under its posts (hamalayi.js place), its foot in the snow', [4294.5, 58]],
  // Citadel (chapters 1–2)
  ['citadel', 'inside', 'buildTownLife', 'by design: Nell\'s lean-to, the bench under its roof against its back wall (one structure, two builders)', [-102.8, 34.32]],
  ['citadel', 'inside', 'barrels', 'low (4 cm): the station\'s barrels, the lying one against a standing one', [-38.35, -60.4]],
  ['citadel', 'inside', 'barrels', 'by design: the depot yard\'s barrels, a lying one against the standing ones and the hand cart (looked at)', [-75.6, -77.2]],
  ['citadel', 'inside', 'barrels', 'by design: the depot yard\'s barrels against the hand cart (4 cm)', [-75.47, -75.76]],
  ['citadel', 'inside', 'handcart', 'by design: one hand cart, its wheels and its body', [-77.03, -76.26]],
  ['citadel', 'inside', 'crateStack', 'low (7–17 cm): a stack\'s crates turned against each other in the depot yard', [[-66.09, -69.4], [-66.5, -67.2], [-72, -77.41]]],
  ['citadel', 'inside', 'crate', 'low (9 cm): the harbour\'s Esmer crate stack, a wooden crate against a teal one', [-81.38, 43.22]],
  ['citadel', 'inside', 'buildLid', 'by design: the dry well\'s lid and the crates\' lids resting on them (chapter 1 decoration)', [[-42, -4]]],
  ['citadel', 'inside', 'cargoLift', 'by design (CITADEL-POLISH-2, measured): the barge\'s crate sits on its deck (0.39 m; crate foot 0.40) inside the hull\'s 7 cm coaming; the harbour moved since this row was written at (-85.3, -0.92)', [-122.15, 48.3]],
  ['citadel', 'inside', 'barrels', 'by design (CITADEL-POLISH-2, measured): the depot\'s third barrel touches the other two (PLACE-325): bellies 0.82 m across, centres 0.85 m apart, 3 cm clear; the 16 cm is their square boxes\' overlap', [-74.87, -77.38]],
  ['citadel', 'stair', 'heatPosts', 'by design (CITADEL-POLISH-2, measured and looked at): the shop\'s heat post stands on its terrace (top 2.74 m), which is the square\'s ring brick: the scan reads 32 cm and 50 cm of its drawn shaft below that top, inside the brick, unseen; its foot shows at the terrace\'s level (captures/citadel-polish2/sheet-fixes.jpg 3)', [-33.95, 0.35]],
  ['citadel', 'inside', 'windsock', 'by design: the glider field\'s sock on its mast', [-102.82, -68]],
  ['citadel', 'wall', 'meshFence', 'by design: the depot gate\'s hinge post beside the fence\'s end post', [-65, -77.3]],
  ['citadel', 'sunk', 'meshFence', 'by design: a fence post planted in the ground', [-65, -77.3]],
  ['citadel', 'wall', 'barrels', 'low (12 cm): a depot barrel against the yard\'s fence', [-74.8, -77.3]],
  ['citadel', 'float', 'custom', 'not a standing piece: the sewer hatch lever\'s quadrant on its post (sewers.js; the post is drawn outside the piece)', [[-27.99, 28.11], [-24.59, -30.99]]],
  ['citadel', 'float', 'flowerBox', 'low (6 cm): a window box under Twinsen\'s window', [-46.7, 82.1]],
  ['citadel', 'walk', 'mkCrate', 'by design: cargo by the crane on the stone pier\'s leg (3.2 m wide; CITADEL-ORIG-2: the lift turned onto the L\'s leg)', [-125.1, 46.19]],
  ['citadel', 'path', 'handcart', 'by design: the depot\'s staff yard behind the painted line; goods along its fence (world.js pathDist still runs through it)', [[-77.37, -76.29], [-77.7, -76.28], [-77.03, -76.26]]],
  ['citadel', 'path', 'barrels', 'by design: the depot\'s staff yard behind the painted line; goods along its fence', []],
  ['citadel', 'path', 'crateMesh', 'by design: the depot\'s breakable crates (W.crates: there to be broken)', []],
  ['citadel', 'path', 'well', 'by design: the square\'s well, the paths meet round it', [-41.6, -4]],
  ['citadel', 'path', 'pot', 'by design: the pot beside the tavern\'s door, where its path ends', [-45.59, 26.6]],
  ['citadel', 'path', 'barrel', 'by design: Twinsen\'s barrels by his house (the home-barrels search spot)', [-48.77, 74.46]],
  // Zeelich
  ['zeelich', 'wall', 'cartWheel', 'by design: the cart wheel leaning against Baldino\'s wall (its turned box reaches into his collider)', [[2392.05, 11]]],
  ['zeelich', 'sunk', 'cartWheel', 'by design: the leaning wheel\'s rim on the ground', [[2392.05, 11]]],
  // the isles (chapters 4–5): what is left after the original's small things are seated on what is under them
  ['isle_otringal', 'float', 'fit', 'not measurable: the original\'s fitted pieces (a brass finial on a wall pier, looked at): the wall\'s top is not recorded as ground', [[1969.48, 1833.25]]],
  ['isle_knartas', 'float', 'fit', 'not measurable: a bush on the quay\'s paving, a slab with no brick under it (looked at: it stands on the paving)', [[2197.45, 1764.48], [2264.23, 1797.66]]],
  ['isle_mosquibee', 'float', 'fit', 'not measurable: the original\'s fitted pieces on the bank\'s lip', [[2526.86, 1825.28]]],
  ['isle_platform', 'float', 'fit', 'not measurable: a cypress on the bank\'s edge, its crown over the drop (looked at: its trunk on the ground)', [[3852.1, 1827.77]]],
  ['isle_otringal', 'inside', 'railing', 'by design (7–10 cm): a railing\'s end meeting the stall\'s canopy post and the planks against it', [[1889.85, 1788.84], [1892.3, 1844.73]]],
  ['isle_otringal', 'inside', 'crate', 'low (4–9 cm): a stack\'s crates touching', []],
  ['isle_otringal', 'sunk', 'jar', 'low (9 cm): seated on the lowest ground under it, on a slope', [[1876.89, 1779.68]]],
  ['isle_otringal', 'sunk', 'crate', 'low (9–29 cm): seated on the lowest ground under it on a slope; the stall\'s crate under its counter', [[1877.53, 1801.7]]],
  ['isle_otringal', 'float', 'jars', 'by design: the stall\'s jars on its sloping shelf', [[1878.47, 1801.72]]],
  ['isle_otringal', 'float', 'zplant', 'not a standing piece: the plant in its planter', [[1890.91, 1807]]],
  ['isle_otringal', 'door', 'planter', 'by design: beside the hotel\'s door, in the trigger\'s ring, the way in clear (island-doors)', [[1884.56, 1793.58]]],
  ['isle_knartas', 'inside', 'jar', 'low (16 cm): the original\'s two jars side by side', [[2253.36, 1834.46]]],
  ['isle_knartas', 'inside', 'crate', 'low (4 cm): a stack\'s crates touching', [[2198.24, 1761.23]]],
  ['isle_knartas', 'float', 'fence', 'low: a fence along a slope, its rails level (one end 57 cm over the bank)', [[2203.87, 1780.84]]],
  ['isle_knartas', 'float', 'pole', 'low: a washing pole on the bank\'s edge', [[2272.77, 1791.87], [2272.77, 1786.73]]],
  ['isle_knartas', 'float', 'barrel', 'low: a container barrel on a slope (containers.js)', []],
  ['isle_knartas', 'sunk', 'jar', 'low (11–40 cm): the original\'s jars seated on the lowest ground under them, on the bank', [[2253.36, 1834.46], [2252.49, 1834.96], [2276.44, 1832.56], [2275.55, 1832.55], [2270.46, 1831.53], [2255.9, 1819.47]]],
  ['isle_knartas', 'door', 'jar', 'low: beside the homes\' doors, in the trigger\'s ring; the way in clear (island-doors)', [[2272.37, 1832.56]]],
  ['isle_mosquibee', 'inside', 'crate', 'low (5 cm): a stack\'s crates touching', [[2581.81, 1792.49], [2581.92, 1793.15]]],
  ['isle_mosquibee', 'float', 'jar', 'not measurable: on the bank\'s lip, where the drawn ground and the heights differ (looked at: it stands on the grass)', []],
  ['isle_celebration', 'float', 'pole', 'low (19–21 cm): a banner pole on the slope\'s edge', [[2901.43, 1799.25], [2896.51, 1790.55], [2883.45, 1799.14], [2887.6, 1808.39]]],
  ['isle_undergas', 'inside', 'crate', 'low (6–8 cm): the original\'s crates in rows, side by side', [[3263.23, 1792.72], [3242.69, 1788.44], [3245.25, 1832.1], [3250.39, 1832.1], [3246.97, 1819.26], [3239.21, 1796.39]]],
  ['isle_undergas', 'wall', 'crate', 'low: a crate of the island home\'s planner against the wall\'s pilaster (ihomes.js)', [[3183.54, 1780.4], [3199.21, 1758.92]]],
  ['isle_undergas', 'float', 'jar', 'low: a jar on the slope\'s edge', [[3246.19, 1794.44]]],
  // (ZPOLISH 12.12: measured and looked at: the three barrels PLACE-325 set against the original's big round jar stand 5–6 cm
  //  off its drawn twelve-sided body; the judge boxes the round jar, and its box's corner is what the barrels "go into")
  ['isle_undergas', 'inside', 'barrel', 'by design (measure): barrels 5-6 cm from the big round jar\'s body; the judge boxes the round jar (zislands.js jar)', [3239.94, 1796.84]],
  ['isle_undergas', 'float', 'crate', 'by design: the original\'s crate on top of the row', []],
  ['isle_undergas', 'float', 'planter', 'low (18 cm): a planter on a slope', []],
  ['isle_undergas', 'sunk', 'jar', 'low (10–13 cm): seated on the lowest ground under it', [[3239.51, 1798.6], [3243.31, 1797.71], [3239.54, 1803.12]]],
  ['isle_platform', 'inside', 'crate', 'low (4 cm): a stack\'s crates touching', [[3898.17, 1774.87]]],
  ['isle_platform', 'sunk', 'jar', 'low: seated on the lowest ground; one 3.2 m jar half in the bank as the original has it', [[3866.22, 1780.65], [3927.51, 1810.7]]],
  ['isle_platform', 'sunk', 'bench', 'low (13–18 cm): a bench set on the lowest ground under it on a slope (zislands.js groundUnder: rather sunk than floating)', []],
  ['isle_liftdock', 'inside', 'railRun', 'by design (9 cm): the deck\'s rail behind the goods at its edge', [[4211.96, 1808.15]]],
  ['isle_liftdock', 'inside', 'crate', 'low (4–5 cm): a stack\'s crates touching', [[4213.23, 1814.6], [4213.39, 1813.93]]],
  ['isle_liftdock', 'float', 'jar', 'by design: jars at the deck\'s edge (the samples past the edge read the cloud sea)', [[4213.1, 1801.82]]],
  ['isle_orchard', 'inside', 'crate', 'low (4–10 cm): a stack\'s crates touching', [[4876.71, 1782.91]]],
  ['isle_orchard', 'sunk', 'crate', 'low (10–20 cm): goods set on the lowest ground under them on the orchard\'s slopes (zislands.js groundUnder: rather sunk than floating)', [[4863.19, 1793.44], [4869.68, 1815.2], [4876.7, 1783.52]]],
  ['isle_orchard', 'sunk', 'honeyJars', 'low (9–20 cm): as the crates beside them', []],
  ['isle_orchard', 'sunk', 'bench', 'low (10 cm): a bench on a slope', [[4835.56, 1787.99]]],
  ['isle_orchard', 'float', 'crate', 'low: a stack\'s top crate over a slope\'s low side', [[4877.11, 1783.45]]],
  // NOTCHES-275 (1.12): the 151 found then, looked at by their makers' code. Fixed: the ring of steps read as a disc (29,
  // placejudge.mjs ringPen), the isles' goods set under the original's paving slabs (57, zislands.js), the Esmer rooms'
  // dropped helmet (4), the deep landing's crate bridging two (1), the Blow's overturned cart (1). Left:
  ['isle_knartas', 'sunk', 'custom', "by design: the Francos' dig (francosworld.js): open holes and old filled ones, low mounds of turned earth, lie in the ground", [2252, 1807.5], 9],
  ['isle_knartas', 'inside', 'custom', "by design: the Francos' dig: the spades stand in their holes' spoil; the Founder's Seat over the hole where the Great Waker lay (a story spot)", [2252, 1807.5], 9],
  ['isle_knartas', 'wall', 'jar', "low (17 cm): the original's jar against a house's wall", [2274.45, 1832.55]],
  ['citadel', 'sunk', 'buildCartStops', "by design: the cart stops' sign posts planted 10 cm in the ground (towncart.js)", []],
  ['citadel', 'inside', 'kerbMesh', 'low (9-12 cm): a kerb stone against the base of a piece beside the path (town.js kerbMesh)', [[-52.98, 4.52], [-52.43, 4.52], [-33.38, 4.67], [-43.98, 52.27], [-43.98, 34.44], [-43.98, 35]]],
  ['citadel', 'inside', 'tulipBed', "low (7 cm): the harbour's tulip bed against the piece beside it", [-110.3, 38]],
  ['citadel', 'walk', 'signPost', "low (10 cm): the boat stage's sign post at the walkway's side (vehicles2.js)", [-126.5, 53.95]],
  ['desert', 'wall', 'custom', "by design: the ledge out of the mask's cheek, the clover box on it (keysclover.js, a puzzle spot)", [3407.4, 0.65]],
  ['hamalayi', 'wall', 'pv', "by design: a building's own door and window frames on its wall (hamalayi.js)", [4279, 27], 3],
  ['hamalayi', 'sunk', 'pv', "by design: the door frame's foot set into the slope with its house", [4279, 25.14]],
  ['hamalayi', 'sunk', 'goatHay', 'low (10 cm): the goats\' hay in the snow', [4280.19, 24.21]],
  ['zcell', 'wall', 'bed', "low (12 cm): the holding room's bunk along its wall (zcell.js)", [1.26, -2.5]],
  ['zcell', 'back', 'bed', "by design: a holding room's bunk lies along the wall", [1.26, -2.5]],
  ['wm_landing', 'inside', 'lampRack', "low (13 cm): the lamp rack against a wall's timber set", [2.6, -6.85]],
  ['wm_gallery', 'inside', 'custom', "low (17 cm): the tunnel mouth's post against a wall's timber set", [14.5, -6.17]],
  ['wm_gallery', 'door', 'custom', "by design: the exit's own timbered mouth (wanniemine.js tunnelMouth)", [-1.5, -6.17]],
  ['isle_otringal', 'float', 'custom', "not a standing piece: the busker's guitar on his lap (wave4world.js)", [1855.6, 1806.18]],
  // (the isles' kerb stones run on under goods set on the paving's edge: tests/path-ends.mjs's P140/P149 want every patch
  //  to end at a kerb and no kerb to stop short at a prop — ending them under the goods failed it, NOTCHES-275)
  ['isle_otringal', 'inside', 'buildIsland0', "by design (5-14 cm): a kerb stone under the foot of goods, a lamp or a fence on the paving's edge (zislands.js kerbs; path-ends P140/P149)", []],
  ['isle_platform', 'inside', 'buildIsland0', "by design (5-14 cm): a kerb stone under the foot of goods, a bench or a fence on the paving's edge (zislands.js kerbs; path-ends P140/P149)", [[3886.57, 1812.59], [3886.39, 1812.91], [3886.02, 1813.49], [3886.2, 1813.24], [3886, 1813.99], [3887.47, 1814.71], [3887.98, 1814.63], [3888.48, 1814.48], [3917.95, 1810.5], [3909.46, 1815.64], [3909.96, 1815.66], [3910.46, 1815.67], [3910.77, 1815.74], [3908.45, 1804.96]]],
  ['isle_undergas', 'inside', 'buildIsland0', "by design (5-14 cm): a kerb stone under the foot of a lamp or a bin on the paving's edge (zislands.js kerbs; path-ends P140/P149)", []],
  ['zeelich', 'stair', '*', "by design: the plaza's rim, a ring 0.23 m wide and 3 cm high (zeelich.js PLAZA, FEET-66B); its lamps, benches, planters and stall stand across it", [2376, 0], 11],
  ['kc_pump', 'wall', 'cloverBox', 'by design: the clover box on its wall shelf (keyrooms.js, a puzzle spot)', [1.05, -1.72]],
  // STUCK-282 (2.12): the outer ring of the square's steps. The crate and the east bench were sunk in its brick (moved off
  //  it). These two stand on the shop's terrace (top 2.75, town.js buildTerrace), whose west edge covers the rings there:
  //  the ground at their middle and round their foot is the terrace's top, so they are seated on it, not in a step
  ['citadel', 'stair', 'heatPosts', "by design: the shop's heat post on the shop's terrace (top 2.75), which covers the square's ring of steps there (town.js)", [-33.25, 0.35]],
  ['citadel', 'stair', 'barrel', "by design: the shop's barrel on the shop's terrace (top 2.75), which covers the square's ring of steps there (town.js)", [-33.41, -2.63]],
  ['lighttop', 'wall', 'transmitterCabinet', 'not measurable: a round wall\'s parts are arcs whose boxes reach into the room; looked at, it stands before the glazing', [-0.82, -2.24]],
  // STRAIGHT-2412 (row 501): found on the isles and in the Desert, measured, and each read in its maker's code
  ['desert', 'inside', 'boards', "not a fault: the ticket kiosk's boards are one merged mesh of two signs, on its front and its side; the box round both holds the kiosk (desertpolish2.js)", [[3448.03, -42.79]]],
  ['desert', 'float', 'buildTestStand', "on its pad (teststand.js), which is not recorded as ground", [[3473.25, -20.9]]],
  ['isle_otringal', 'inside', 'signShutDoor', "by design (5 cm): the SHUT sign hung on its door", [[1901.7, 1770.76], [1899.83, 1825.68], [1904.98, 1855.22], [1898.72, 1858.49], [1941.11, 1844.97], [1905.43, 1751.03], [1907.28, 1749.06]]],
  ['isle_knartas', 'inside', 'signShutDoor', "by design (5 cm): the SHUT sign hung on its door", [[2255.25, 1781.81], [2266.25, 1777.29]]],
  ['isle_mosquibee', 'inside', 'signShutDoor', "by design (5 cm): the SHUT sign hung on its door", [[2522.89, 1825.25]]],
  ['isle_platform', 'inside', 'pile', "by design: a mooring line made fast round the pile's head", [[3860.74, 1834.67], [3861.59, 1838.95], [3859.03, 1837.24], [3861.54, 1835.36], [3863.14, 1840.72], [3848.75, 1845.8], [3851.32, 1847.51], [3850.41, 1842.21]]],
  ['isle_otringal', 'sunk', 'obench', "by design (15 cm): the stone bench's ends let into the paving (WORLD-167z)", [[1890.36, 1765.04], [1865.12, 1787.02], [1895.26, 1801.38], [1909.75, 1837.31]]],
];
const left = (f) => LEFT.find(([r, k, it, why, near, rad = 0.6]) => r === f.room && (k === '*' || k === f.kind) && (it === '*' || it === f.item) && (Array.isArray(near[0]) ? near : near.length ? [near] : []).some((n) => Math.hypot(f.at[0] - n[0], f.at[1] - n[1]) < rad));

const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(1800000);
await page.addInitScript({ path: lib('placerec.js') });
// (PLACE-2: three's module hands itself to the recorder as it loads, so the recorder knows where each mesh is added;
//  the game's files are served as they are)
// (read from this checkout, not fetched: SERVE=1 has no server to fetch from — WORLD-SENSE)
const THREE_SRC = fs.readFileSync(fileURLToPath(new URL('../vendor/three/build/three.module.min.js', import.meta.url)), 'utf8');
await page.route('**/vendor/three/build/three.module.min.js', (route) => route.fulfill({ status: 200, headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' },
  body: THREE_SRC + "\nimport * as __PLACE_T from './three.module.min.js'; globalThis.__PLACE_REC?.three?.(__PLACE_T);\n" }));
await open(page, '?nocine' + (process.env.PS_QUERY || ''));   // (PS_QUERY='&props613=old': the kits' switches)
await menu(page, 'new');
// (PROPS-613: the approved kits fetched before the on-the-spot builds below, which cannot wait for a fetch: the pieces judged
//  are the ones the game places; with PS_QUERY='&props613=old' the switches keep the code-built ones)
await page.evaluate(async () => { const M = await import('/src/game/props613.js'); await Promise.all([130, 131, 132, 133, 134, 135].map(M.load613)); });
await page.addScriptTag({ path: lib('placecollect.js') });
await page.addScriptTag({ path: lib('placeout.js') });
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
// VIEWS=<file.json>: [{ name, room, focus: [x, z], at: [x, z], span?, dir? [x, z] }] in the room's frame (its centre; Citadel: the world):
// Twinsen put at `at`, the game camera's picture and a nearer look at `focus`, nothing judged (before/after pictures)
if (process.env.VIEWS) {
  const views = JSON.parse(fs.readFileSync(process.env.VIEWS)), dir = process.env.SHOTS || '.'; fs.mkdirSync(dir, { recursive: true });
  await page.evaluate(async () => { await PLACE.init(); const G = game; for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } });
  for (const v of views) {
    const ok = await page.evaluate(([v]) => { const G = game, R = v.room === 'citadel' ? null : G.regions.ensure(v.room, 'test'); const cc = R ? R.center || G.regions.centreOf(v.room) : null, c = cc ? [cc.x, cc.z] : [0, 0];   // (PLACE-3: a region keeps its centre in regions.js)
      const f = [v.focus[0] + c[0], v.focus[1] + c[1]], a = [v.at[0] + c[0], v.at[1] + c[1]]; PLACE.stage(v.room, f, a); window.__f = f; return true; }, [v]).catch((e) => String(e).slice(0, 200));
    if (ok !== true) { console.log('VIEW', v.name, 'failed', ok); continue; }
    await page.screenshot({ path: path.join(dir, v.name + '-game.jpg'), type: 'jpeg', quality: 80 });
    // (PLACE-3: DRAWS=1 counts one frame's draw calls and triangles at the game camera's view, all passes; counts only)
    const dc = process.env.DRAWS ? await page.evaluate(() => { const G = game, R = G.renderer.renderer; G.perf.beginFrame(); G.renderer.render(); return [R.info.render.calls + G.perf.sub, R.info.render.triangles]; }) : null;
    const url = await page.evaluate((v) => PLACE.close(window.__f, [], v.span || 4.2, v.dir || null), v);
    fs.writeFileSync(path.join(dir, v.name + '-close.jpg'), Buffer.from(url.split(',')[1], 'base64'));
    console.log('VIEW', v.name, 'written' + (dc ? ` draws ${dc[0]} tris ${dc[1]}` : ''));
  }
  await browser.close();
  process.exit(0);
}
const data = await page.evaluate(async (ONLY) => {
  const G = game; await PLACE.init();
  window.__IH = (await import('./src/game/ihomes.js')).IH;
  for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  G.regions.ensureAll('test'); G.step(0.1);
  const ids = ['citadel', ...Object.keys(G.rooms)].filter((id) => (id === 'citadel' || G.regions.centreOf(id)) && (!ONLY || ONLY.includes(id)));
  const D = PLACE.collect(ids);
  // (PLACE-2: outdoors, what the Kit did not place)
  const outIds = ids.filter((id) => D[id]?.outdoor);
  const O = await PLACE.collectOut(outIds);
  for (const id of outIds) D[id].out = O[id];
  return D;
}, ONLY);
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(data));
console.log('INFO kits (props613.js STATS613: kit pieces placed / code-built in their place):', JSON.stringify(await page.evaluate(async () => { const M = await import('/src/game/props613.js'); const t = (o) => Object.values(o).reduce((a, b) => a + b, 0); return { placed: t(M.STATS613.new), codeBuilt: M.STATS613.old }; })));

const all = [];
let pieces = 0, outPieces = 0;
for (const [id, A] of Object.entries(data)) {
  const r = A.outdoor && A.out ? judgeOut(id, A) : judge(id, A); pieces += r.pieces;
  if (A.out?.leftOut?.length) console.log(`LEFT OUT ${id}: ${A.out.leftOut.length} of the original's small things not drawn: ${JSON.stringify(A.out.leftOut.reduce((a, q) => (a[q.why] = (a[q.why] || 0) + 1, a), {}))}`);
  if (A.outdoor && A.out) { outPieces += r.own; console.log(`OUTDOOR ${id}: ${r.pieces} pieces (${r.kit} Kit, ${r.own} built outside it), ${A.out.walls.length} wall parts, ${A.out.doors.length} doors, ${A.out.stairs.length} stairs, ${A.out.walks.length} walkways; not pieces: ${JSON.stringify(A.out.skipped)}`); }
  if (r.find.length) console.log(`AREA ${id}: ${r.pieces} pieces, ${r.find.length} findings`);
  for (const f of r.find) { f.left = left(f)?.[3] || null; console.log(`  ${f.left ? 'left ' : 'FOUND'} ${f.kind.padEnd(6)} ${f.item}#${f.frame} at ${f.at.join(', ')} (world ${f.world.join(', ')}): ${f.what} — ${f.measure}${f.left ? ' [LEFT: ' + f.left + ']' : ''}`); }
  all.push(...r.find.map((f) => ({ ...f, A })));
}
console.log(`MEASURE ${Object.keys(data).length} rooms, ${pieces} pieces, ${all.length} findings (${all.filter((f) => f.left).length} on the LEFT list)`);
const byKind = {}; for (const f of all) byKind[f.kind] = (byKind[f.kind] || 0) + 1;
console.log('MEASURE by kind ' + JSON.stringify(byKind));
if (process.env.REPORT) fs.writeFileSync(process.env.REPORT, JSON.stringify(all.map(({ A, ...f }) => f), null, 1));

if (process.env.SHOTS) {
  const dir = process.env.SHOTS; fs.mkdirSync(dir, { recursive: true });
  const FR = process.env.FRAMES ? process.env.FRAMES.split(',').map(Number) : null;
  const seen = new Set();
  for (const f of all) {
    if (FR && !FR.includes(f.frame)) continue;
    const key = f.room + '#' + f.frame; if (seen.has(key)) continue; seen.add(key);
    // (PLACE-3: a piece built outside the Kit, outdoors, is A.out's piece i − 100000: its own hull and heights)
    const ownP = (i) => (i >= 100000 ? f.A.out?.pieces?.find((q) => q.i === i - 100000) : null);
    const P = ownP(f.frame) || f.A.frames.find((q) => q.i === f.frame), Q = f.other != null ? ownP(f.other) || f.A.frames.find((q) => q.i === f.other) : null;
    const box = (fr, all, color) => { if (fr.hull) return { hull: fr.hull, y0: fr.y0, y1: fr.y1, color }; const ps = []; const kids = (x) => { ps.push(...x.parts); for (const c of all.frames.filter((c) => c.p === x.i)) kids(c); }; kids(fr); const pts = ps.flatMap((p) => p[0]); return { hull: pts, y0: Math.min(...ps.map((p) => p[1])), y1: Math.max(...ps.map((p) => p[2])), color }; };
    const outl = [box(P, f.A, 0xff2020)]; if (Q) outl.push(box(Q, f.A, 0xffd020));
    // (a box of lines round each: the hull of every part's corners)
    for (const o of outl) { const xs = o.hull.map((p) => p[0]), zs = o.hull.map((p) => p[1]); o.hull = [[Math.min(...xs), Math.min(...zs)], [Math.max(...xs), Math.min(...zs)], [Math.max(...xs), Math.max(...zs)], [Math.min(...xs), Math.max(...zs)]]; }
    const stood = await page.evaluate(([id, w]) => PLACE.stage(id, w), [f.room, f.world]);
    const name = `${f.room}-${f.frame}-${f.item}`;
    if (stood) await page.screenshot({ path: path.join(dir, name + '-game.jpg'), type: 'jpeg', quality: 70 });
    const url = await page.evaluate(([w, o]) => PLACE.close(w, o), [f.world, outl]);
    fs.writeFileSync(path.join(dir, name + '-close.jpg'), Buffer.from(url.split(',')[1], 'base64'));
  }
}

check(`every interior collected and judged (${Object.keys(data).length} rooms, ${pieces} pieces)`, Object.keys(data).length >= (ONLY ? ONLY.length : 100) && pieces > 0);
// (PLACE-2: the outdoor areas measured beyond the Kit: Citadel's dressing, Zeelich's street, the nine isles; PLACE-3: the
//  Desert and the Hamalayi)
const OUTDOOR = ['citadel', 'zeelich', 'isle_otringal', 'isle_knartas', 'isle_mosquibee', 'isle_celebration', 'isle_undergas', 'isle_platform', 'isle_liftdock', 'isle_orchard', 'isle_oldwatch', 'desert', 'hamalayi'].filter((id) => !ONLY || ONLY.includes(id));
const thin = OUTDOOR.filter((id) => !(data[id]?.out?.pieces?.length >= 20));
check(`the outdoor areas' dressing built outside the Kit measured (${outPieces} pieces; every one of ${OUTDOOR.length} areas ≥ 20)`, !thin.length, thin);
const open_ = all.filter((f) => !f.left);
check(`no piece out of place but those measured and left (${open_.length})`, open_.length === 0, open_.slice(0, 12).map((f) => `${f.room} ${f.kind} ${f.item}#${f.frame} at ${f.at}: ${f.measure}`));
await browser.close();
done();

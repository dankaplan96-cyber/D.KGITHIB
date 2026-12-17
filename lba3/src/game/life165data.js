// LIFE-165 phase A (docs/lba-maturity/LIFE-165.md): what stands in each enlarged room. Pure data, no three.js: the
// story module (story/life165.js) reads it, and a node check can read it too.
// Places are in the room's own metres from its centre (R.center), read from each room's plan in rooms161*.js; `cell`
// is a Temple room's plan cell (temple161plan.js cellWorld). `a` faces as the game's people face (0 looks to +z).
//
// PEOPLE
//   own  a new person (three, where no one of the cast can stand without leaving a story spot empty): Pava, Marit, Orla
//   twin a person of the cast seen in a second room (hamlife.js's indoor self: own id, the original's name and dress).
//        Only in the chapters given, and only while the original is nowhere in the world then (so never two of one)
//   ch   [first, last] chapter keys (inclusive; last null: to the end); when: a flag or state test by name (story/life165.js)
// THINGS
//   one per room, at `at` (or `cell`), reach r; `y`: the floor it is reached from (temple rooms: checked against him)
// THIN
//   [room, pieces it is shown at (the first the room has), line key]: the island homes' one small meaning each

export const PEOPLE = {
  l165_pava: { kind: 'own', room: 'hc_court', at: [7.2, -1.9], a: -Math.PI / 2, char: 'weaver', color: '#f0c8a8', anim: 'tinker',
    colors: { tunic: '#c8603a', tunicTrim: '#f2e2c0', belt: '#5a3a2a', pants: '#6a5a4a' }, lines: 'kesh' },
  l165_marit: { kind: 'own', room: 'office', at: [12.1, 13.0], a: Math.PI, char: 'farmerB', color: '#b8d0f0',
    colors: { tunic: '#3a6a8a', tunicTrim: '#e8d8b0', belt: '#4a3a2a', pants: '#4a4a5a' }, lines: 'town', when: 'notEvac' },
  l165_orla: { kind: 'own', room: 'ih_kesh_house4', at: [-1.6, -2.35], a: 0.2, char: 'lharWoman', color: '#f0d0a0',
    colors: { tunic: '#8a6a3a', tunicTrim: '#f2e6c8', belt: '#c8452f', pants: '#5a4a3a' }, kit: ['strawHat'], lines: 'kesh' },
  // the cast in a second room
  l165_tim: { kind: 'twin', of: 'tim', room: 'wtent', at: [3.0, 3.0], a: Math.PI / 4, ch: ['project', 'observatory'], pair: 'l165_lulu' },
  l165_lulu: { kind: 'twin', of: 'lulu', room: 'wtent', at: [5.6, 3.0], a: -Math.PI / 4, ch: ['project', 'observatory'], pair: 'l165_tim' },
  l165_arthur: { kind: 'twin', of: 'arthur', room: 'cellar', at: [-3.6, 3.0], a: -Math.PI / 2, ch: ['zeelich', 'observatory'] },
  l165_ilka: { kind: 'twin', of: 'ilka', room: 'butemple', cell: [15.0, 3.2], a: 0.6, ch: ['pass', 'evacuation'] },
  l165_lulu2: { kind: 'twin', of: 'lulu', room: 'sewervault', at: [2.0, -1.2], a: Math.PI, ch: ['evacuation', null], when: 'sw_chest' },
  l165_fosse: { kind: 'twin', of: 'fosse', room: 'sewerglobe', at: [-5.8, 3.4], a: -Math.PI / 2, ch: ['well', null], when: 'sw_works' },
};

export const THINGS = {
  // ---- the Hacienda
  ih_hacienda: [
    { id: 'notice', at: [-9.05, 3.4], r: 1.6, label: 'p_read' },
    { id: 'boot', at: [-4.0, 5.75], r: 1.9, label: 'p_take', prop: 'boot' },
  ],
  hc_wbath: [{ id: 'valve', at: [-0.2, -4.2], r: 1.5, label: 'p_turn' }],
  hc_mbath: [{ id: 'toolboard', at: [-1.1, -4.2], r: 1.7, label: 'p_look' }],
  hc_secret: [{ id: 'guardtable', at: [2.1, 2.6], r: 1.6, label: 'p_look', prop: 'ckey' }],
  // ---- the Temple of Bù (the hall's tour map and the altar answer through BU-70's own reads: story/life165.js)
  bu_ship: [{ id: 'spanner', cell: [8.4, 7.4], r: 1.4, label: 'p_take', prop: 'spanner' }],
  bu_craft: [{ id: 'cactus', cell: [14.8, 13.8], r: 1.4, label: 'p_l165_water', prop: 'flower' }],
  bu_well: [{ id: 'ladder', cell: [5.0, 7.4], r: 1.6, label: 'p_look' }],
  // ---- Citadel
  office: [{ id: 'model', at: [-9.1, 2.8], r: 2.3, label: 'p_look' }],
  cellar: [{ id: 'cork', at: [-7.9, -5.0], r: 1.7, label: 'p_look' }],
  nbrhouse: [{ id: 'rolls', at: [-5.3, 2.25], r: 1.5, label: 'p_read' }],
  nellhouse: [{ id: 'pitch', at: [4.25, 1.2], r: 1.25, label: 'p_take' }],
  tavern: [{ id: 'cabinet', at: [-6.75, 11.35], r: 1.4, label: 'p_l165_kick' }],
  ticket: [{ id: 'timetable', at: [-4.7, 0.9], r: 1.7, label: 'p_read' }],
  cschool: [{ id: 'books', at: [-2.85, 3.5], r: 1.6, label: 'p_look' }],
  pharmacy: [{ id: 'honey', at: [3.3, 1.0], r: 1.3, label: 'p_look' }],
  bazoo: [{ id: 'prices', at: [5.6, -2.1], r: 1.6, label: 'p_read' }],
  wtent: [{ id: 'page', at: [-2.2, 1.7], r: 1.9, label: 'p_read', prop: 'page' }],
  // ---- Port Ludo and Kesh
  ih_kesh_house0: [{ id: 'tally', at: [-5.6, 7.9], r: 1.6, label: 'p_read' }],
  ih_kesh_house4: [{ id: 'boots', at: [3.9, 0.95], r: 1.2, label: 'p_look' }],
  ih_house_s40: [{ id: 'booth', at: [2.55, -2.5], r: 1.4, label: 'p_l165_buy' }],
  // ---- the School of Magic: the study hall's yard (the foyer's board and the practice room already have theirs)
  school: [{ id: 'tarp', at: [-8.2, 10.4], r: 1.9, label: 'p_read' }],
  // ---- Principal Island
  p68_library: [{ id: 'returns', at: [-5.2, 24.6], r: 1.7, label: 'p_look' }],
};

// [room, pieces (preferred first), key]
export const THIN = [
  ['ih_otringal_6_m29', ['crates', 'boxes', 'workbench', 'table'], 'l165_t_tiles'],
  ['ih_otringal_45_m52', ['desk', 'filing', 'table', 'counter'], 'l165_t_form'],
  ['ih_otringal_55_m47', ['table', 'chest', 'bed'], 'l165_t_family'],
  ['ih_otringal_63_m52', ['desk', 'table', 'shelf'], 'l165_t_lifts'],
  ['ih_otringal_59_m60', ['chest', 'table', 'shelf', 'bed'], 'l165_t_horn'],
  ['ih_otringal_47_m68', ['bookcase', 'shelf', 'table'], 'l165_t_guide'],
  ['ih_otringal_m55_m15', ['crates', 'bigcrates', 'boxes', 'barrels'], 'l165_t_store'],
  ['ih_otringal_4_26', ['desk', 'radiodesk', 'table', 'filing'], 'l165_t_log'],
  ['ih_otringal_m21_m10', ['washtubs', 'linen', 'table'], 'l165_t_towel'],
  ['ih_otringal_m49_55', ['chest', 'bed', 'table'], 'l165_t_boots'],
  ['ih_otringal_4_31', ['lectern', 'chalk', 'pews', 'table'], 'l165_t_vote'],
  ['ih_otringal_3_65', ['glassshelf', 'workbench', 'table', 'shelf'], 'l165_t_glass'],
  ['ih_otringal_12_43', ['table', 'stove', 'dresser'], 'l165_t_cups'],
  ['ih_otringal_40_43', ['crates', 'bigcrates', 'boxes'], 'l165_t_cheese'],
  ['ih_knartas_m30_m18', ['desk', 'table', 'filing'], 'l165_t_lens'],
  ['ih_knartas_25_m22', ['table', 'stove', 'shelf'], 'l165_t_rota'],
  ['ih_knartas_33_m20', ['workbench', 'crates', 'shelf'], 'l165_t_pick'],
  ['ih_knartas_28_m36', ['fishrack', 'barrels', 'table'], 'l165_t_smoke'],
  ['ih_knartas_14_m36', ['crates', 'sacks', 'shelf'], 'l165_t_rope'],
  ['ih_knartas_37_m14', ['bunk', 'bed', 'cot'], 'l165_t_bunk'],
  ['ih_knartas_21_19', ['workbench', 'table', 'shelf'], 'l165_t_cap'],
  ['ih_knartas_22_15', ['bed', 'desk', 'table'], 'l165_t_digmap'],
  ['ih_knartas_16_18', ['table', 'chest', 'bed'], 'l165_t_drawing'],
  ['ih_knartas_9_32', ['lectern', 'chalk', 'pews', 'table'], 'l165_t_hall'],
  ['ih_knartas_44_37', ['drums', 'barrels', 'crates'], 'l165_t_cans'],
  ['ih_knartas_35_12', ['workbench', 'crates', 'table'], 'l165_t_skiff'],
  ['ih_mosquibee_m15_28', ['honeyshelf', 'jarshelf', 'comb', 'shelf'], 'l165_t_honey'],
  ['ih_celebration_m9_4', ['lanterns', 'table', 'shelf'], 'l165_t_lantern'],
  ['ih_platform_m24_m27', ['table', 'workbench', 'shelf'], 'l165_t_lamp'],
  ['ih_platform_27_m38', ['desk', 'table', 'crates'], 'l165_t_ore'],
  ['ih_platform_35_15', ['table', 'chest', 'shelf'], 'l165_t_tinbell'],
  ['ih_platform_30_27', ['altar', 'lectern', 'pews'], 'l165_t_chapel'],
  ['ih_platform_50_46', ['shelf', 'workbench', 'table'], 'l165_t_mended'],
  ['ih_post_cabin0', ['desk', 'radiodesk', 'table', 'filing'], 'l165_t_letter'],
  ['ih_post_cabin2', ['crates', 'bigcrates', 'boxes'], 'l165_t_cores'],
  ['ih_kesh_house1', ['loom', 'woolshelf', 'table'], 'l165_t_loom'],
  ['ih_ham_landing0', ['harness', 'lockers', 'shelf', 'table'], 'l165_t_pegs'],
];

// the flags this phase writes (all optional; an old save has none)
export const FLAGS = ['l165_notice', 'l165_boot', 'l165_bootDone', 'l165_tap', 'l165_ckey', 'l165_locker', 'l165_map', 'l165_token',
  'l165_bird', 'l165_birdPaid', 'l165_spanner', 'l165_spannerPaid', 'l165_cactus', 'l165_slot', 'l165_slotPaid', 'l165_roll',
  'l165_pitch', 'l165_cabinet', 'l165_lucGal', 'l165_primer', 'l165_page', 'l165_honey', 'l165_honeyUsed', 'l165_rainjar',
  'l165_rainjarSaid', 'l165_ticket', 'l165_fine', 'l165_tray', 'l165_glass'];

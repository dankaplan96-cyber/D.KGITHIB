// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): the cemetery crater and the School of Magic, the
// crew's bunkhouse, the dormitory, Tali's court. desert.js's local frame (metres). D4 (local/desert-1812-school) edits
// this file; what reads it follows. Plain data (it reads only the harbour's plaza, for the School's yard today).
//   desertold.js        the School's mask, its door and doorway, the great hall (the dormitory, its door 'hall', the
//                       study crystal), the bunkhouse tower (its door 's28', the crew's board), Tali's court's yard
//   desert.js           the School valley's floor rule (VALLEY); R.schoolYard, R.dorm
//   desertpolish1.js    the cemetery, its steps, the flagged path to the School; desertpolish4.js the second graves,
//                       the dune's apron north of the cemetery
//   storylife.js        the School group's round (SCHOOL_YARD: the basin, the herb bed, the master, the three pupils)
//                       and Oni's at the dormitory's door (DORM)
import { PLAZA } from './harbour.js';

// the School's mask at S28 (body 43), facing south down the valley; where he stands to go in (LBA2's own door zone for
// scene 28); the doorway's box where the sand is cut back to the sill
export const SCHOOL_SITE = { x: 4.1, z: 2.9, ry: Math.PI, w: 6.69, d: 3.34, h: 8.64 };
export const SCHOOL_DOOR = { x: 4.1, z: -0.2 };
export const SCHOOL_DOORWAY = { x0: 2.8, x1: 5.4, z0: -0.6, z1: 1.6 };
// the School valley's floor rule (desert.js groundGrid: no neighbour lower by more than k a metre, easing over soft m)
export const VALLEY = { x0: -8.0, x1: 2.0, z0: -12.2, z1: -3.6, k: 1.05, soft: 1.5 };
// the great hall, the pupils' dormitory (body 48; its top 6.69 m over the pool's floor), in the harbour's sunken pool
export const HALL = { x: -67.8, z: -61.7, w: 10.19, d: 7.02, top: 6.69 };
// the crew's bunkhouse, a grey tower on the valley's east side (its door to the west: 's28', ihomes.js)
export const BUNKHOUSE = { x: 4.7, z: -16.0, w: 2.47, d: 7.19, h: 8.36 };
// Tali's court (offwall.js) on the School's back terrace: the old court moved by (dx, dz), its yard held level at g
export const COURT = { dx: 70.6, dz: 98.4, g: 4.6 };
export const COURT_YARD = { x0: -10.6, x1: 0.6, z0: 13.2, z1: 30.6 };
// the old cemetery on the valley's floor, its worn steps down from the plateau (desertpolish1.js adds their top), the
// flagged path on to the School's face; the second graves east of the School's door; the dune's apron north of the wall
export const CEMETERY = { x0: -9.4, x1: -3.0, z0: -19.9, z1: -12.9, y: 0.45 };
export const STEPS_AT = { x0: -15.4, x1: -9.4, z: -16.4, w: 1.9, n: 11 };
export const CEMETERY_PATH = [[-3.0, -15.2], [-2.0, -11.0], [0.8, -8.0], [2.4, -5.0], [3.6, -2.6]];
export const GRAVES2 = { x: 17.2, z: -13.0 };
export const CEMETERY_DUNE = { x0: -10.0, x1: -2.4, z1: -12.3, y: 0.45 };

// ------------------------------------------------------------------ anchors for the rounds (storylife.js)
// the School group's yard: today the harbour plaza's middle (the master's watch, the pupils' spells, the water basin
// and the herb bed are offsets from it; D4 sets it at the mask's stone tubs and they follow)
export const SCHOOL_YARD = { x: (PLAZA.x0 + PLAZA.x1) / 2, z: (PLAZA.z0 + PLAZA.z1) / 2 };
// the dormitory's door: the hall's north face on its axis (Oni's round; the door 'hall' 1.2 m out of it, desertold.js)
export const DORM = { x: HALL.x, z: HALL.z - HALL.d / 2 };

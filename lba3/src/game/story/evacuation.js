// Chapter 8 — "Evacuation" (Citadel Island, changed).
//
// Twinsen comes home to an island being evacuated by the project's list: project ships at the spaceport and a
// queue on its bridge, the heat posts dark, the square fenced. Zoé's plan: the town goes underground, the hill families to the lighthouse
// cliffs. Gilbert knows FunFrock's two shelters (a lever by the old cistern in the station yard, guarded by
// crowd-control drones; a hatch wheel on the depot bunker's door — the ball turns it, the door rolls a hand's width and
// sticks on a bar dropped inside: someone small has to slip in and lift it, and Lulu is the small one), Mira gives water and the key
// to FunFrock's valve control room, Pippa sends supplies. Zoé (playable) brings the three hill farms to the
// lighthouse and finds that its transmitter relays to Zeelich's council chamber. In the station's control
// room Vesk announces three days to full depth. Twinsen boards a project ship at Citadel Spaceport for Zeelich
// (the planets are joined by spaceship only, PLANET-1). → chapter 9.
import * as THREE from 'three';
import { W1812, stillWater, stillDisc } from '../oldwater.js';   // (WATER-1812: the cistern's water; ?water1812=old)
import { ChapterBase } from './base.js';
import { tm, pm, bbox, cyl, mesh, Batch } from '../kit.js';
import '../text/ch8.js';
import { buildShelter, centreForWheel, shelterFrame, addCart, addBundle, addBale } from './shelters.js';
import { crossByShip } from '../travelfilm.js';
import { LaneThread } from './laneline.js';
import { PLACES164 } from '../places164.js';   // (PLACES-164 §2: Lulu's chalk arrow, Arthur knows it)
import { PX612 } from '../px612.js';   // (PX-612 #1, #11: the next step findable; Vesk's broadcast on the screen's voice)
import { t } from '../i18n.js';
import { FLOW613C, FLOW613E, FLOW613F, FLOW1512 } from '../hint613.js';   // (FLOW-613 wave 3: the depot gap's own Hint; wave 6: one for each open task)
import { WEDGE613 } from '../wedge613.js';   // (WEDGE-613: a barrier's end by a lamp post)
import { TEXT613 } from '../text613.js';   // (TEXT-613: Twinsen's recap of Vesk's broadcast left out; ?text613=old puts it back)
import { CLUTTER613 } from '../clutter613.js';   // (CLUTTER-613 part 2: `?clutter613=old`)
import { openCloseup, CLOSEUP_W3 } from '../closeup613.js';   // (CLOSEUP-613 wave 3: the cistern's pump and lever enlarged; ?closeup613w3=old: a prompt each)
import { CTRL_W1 } from '../closeup613w1.js';
import { paintPump, paintLever } from '../closeup613w3.js';
const SHIP_HULL = 3.0;   // (the ship's hull radius on the spaceport's pad, spaceport.js hullAt)

// (the farmers work the fields south of town; the landing and the fort on the northern plateau)
const FARMS = [{ id: 'farmer1', char: 'farmerA', x: -50, z: 30, a: 0.4 }, { id: 'farmer2', char: 'farmerB', x: -30, z: 45, a: -1.2 }, { id: 'farmer3', char: 'farmerC', x: -60, z: 55, a: 2.6 }];
// LIGHTHOUSE-GATHER (the campaign): the hill families gather where Zoé says they will, by the lighthouse on the south-west
// headland (island.js LIGHTHOUSE, -107.5, 90.5), on the lighthouse path's last flat stretch before the tower (its door at
// -107.5, 94.2): the way every signpost marks LIGHTHOUSE, a short walk from the family's house. It was on the northern
// plateau by the glider field (-66, -55), 150 m from the lighthouse, past the town and the fort: a player told "Zoé: go
// to the lighthouse" followed the signs to the tower and found nothing there.
const LANDING = { x: -58, z: -60 }, GATHER = { x: -89, z: 96.5 };
// the farmers set off for the gather point along the lanes (the first stretch is what is seen; out of sight, or after
// MARCH_T s, they are there). The way the bot's planner walks it from each farm (A* over the collision, 0.5 m cells):
// down to the house's lane, west past the bay to the lighthouse path.
const ROAD = [[-70.8, 91.4], [-74, 93.2], [-79.5, 94.2], [-87, 95.6]];
// (each farmer's first leg: out of his farm and down to the lighthouse path; round the houses and fences)
// (CAMPAIGN-6: farmer 2 goes round the garden railing's west end: the lane's mouth has its water gate, shut in this chapter)
const LEAD = [[[-52.1, 35], [-61.1, 44.5], [-67.1, 64.5], [-68.1, 82]], [[-32, 47.7], [-37.5, 55.2], [-42.5, 57.7], [-44, 57.2], [-51.5, 57.9], [-60.5, 59.0], [-63.5, 77.2]], [[-68, 72.7], [-68, 81.7]]];
const MARCH_SPEED = 2.1, MARCH_T = 20, MARCH_FAR = 26, MARCH_HARD = 90;
// (the lever and its cistern stand on the yard's floor, clear of the station's tanks as rebuilt to the original layout)
const FORT = { door: { x: -50, z: -71 }, lever: { x: -33, z: -70 } };
const DEPOT = { door: { x: -90, z: -72 } };
// (the shelters' doors face the way the plateau path brings people (the fort's south, the depot's east): src/game/story/shelters.js. The fort's block
// stands where it did; the depot's is set so that the hatch wheel on its door is at the ball's target, wheelSpot)
const FORT_RY = 0.3, DEPOT_RY = 1.4;
const FORT_F = shelterFrame(FORT.door.x, FORT.door.z, FORT_RY);
const WHEEL = { x: DEPOT.door.x - 1.7, z: DEPOT.door.z };
const DEPOT_C = centreForWheel(WHEEL.x, WHEEL.z, DEPOT_RY);
const DEPOT_F = shelterFrame(DEPOT_C.x, DEPOT_C.z, DEPOT_RY);
// MIDDLE-VARIETY (REVIEW-TASKS-19-11 task 6): the depot's door was one throw at its wheel, right after the fort's lever.
// Now the throw turns the wheel and the door rolls a hand's width (GAP of its travel) and sticks on a bar dropped across
// it inside: too narrow for him. Tim and Lulu (Pippa sends them with her cart, or he asks them on the quay) come to the
// door; Lulu slips in and lifts the bar, and the door rolls open with her standing in it. A second throw only jerks the
// stuck door. Flags (saved): c8_gap (the door stuck ajar), c8_kids (the children asked on the quay); c8_depot as before
// (open). A save from before with c8_depot plays as it did; one without it starts again at the wheel.
const GAP = 0.25, SQUEEZE_IN = 0.9, SQUEEZE_MAX = 7;   // (s: from her arrival at the gap to the bar; at most, from the start)
const GAP_AT = DEPOT_F.at(0.5, -0.8);   // (in front of the gap, the door's left end: the leaf slides right)

// PX-612 #1: where Zoé and Arthur wait at their door (metres out from the door, along its front to the side), Arthur
// apart from her so E on either is not taken by the other; and the hill farms' board by the lane north of the house
// (Zoé's run starts at its door), turned to the way she comes, its arrow up the lane: a post and a painted board
const HOME_AT = { zoe: [1.5, 2.2], arthur: [1.8, 4.5] };
const FARM_SIGN = { x: -49.0, z: 71.2, ry: -0.35 };
function buildFarmSign(parent, W, cols, P) {
  const { x, z, ry } = FARM_SIGN, y = W.H(x, z);
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  const wood = tm('wood', { color: '#a87a4a' });
  mesh(g, bbox(0.12, 1.9, 0.12, 0.02), wood, 0, 0.95, 0);
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const x2 = c.getContext('2d');
  x2.fillStyle = '#e9dcc0'; x2.fillRect(0, 0, 256, 128); x2.strokeStyle = '#6a4424'; x2.lineWidth = 8; x2.strokeRect(4, 4, 248, 120);
  x2.fillStyle = '#7a2a1a'; x2.font = 'bold 34px sans-serif'; x2.textAlign = 'center'; x2.fillText('HILL FARMS', 128, 52);
  // (three goats' heads and the arrow up: the way, language-free like the island's signs)
  x2.fillStyle = '#3a2410';
  for (let i = 0; i < 3; i++) { const cx = 46 + i * 34, cy = 92; x2.beginPath(); x2.ellipse(cx, cy, 11, 8, 0, 0, 7); x2.fill(); x2.fillRect(cx - 9, cy - 16, 3, 9); x2.fillRect(cx + 6, cy - 16, 3, 9); }
  x2.beginPath(); x2.moveTo(198, 108); x2.lineTo(198, 84); x2.lineTo(186, 84); x2.lineTo(204, 64); x2.lineTo(222, 84); x2.lineTo(210, 84); x2.lineTo(210, 108); x2.closePath(); x2.fill();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  mesh(g, bbox(1.1, 0.58, 0.06, 0.02), wood, 0, 1.6, 0.06);
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); q.position.set(0, 1.6, 0.095); g.add(q);   // (the painted face toward the house; the back plain)
  cols.push(P.add({ type: 'cyl', x, z, r: 0.15, top: y + 1.9, noStand: true, seeThrough: true, enabled: false }));
  return { x, z };
}

export class Evacuation extends ChapterBase {
  get W() { return this.game.world; }
  get gather() { return { ...GATHER }; }   // (where Zoé's run ends: tests read it here)
  // CAMPAIGN-6: the lane left behind, its water gate, the list cart, the culvert's cock (laneline.js; asked first)
  get ev() { return (this.story._ev ||= new LaneThread(this)); }
  outdoors() { return !this.game.room; }
  farmsDone() { return FARMS.filter((p) => this.f['c8_' + p.id]).length; }
  townDone() { const f = this.f; return !!(f.c8_gilbert && f.c8_fort && f.c8_depot && f.c8_mira && f.c8_pippa); }
  // MIDDLE-VARIETY: Tim and Lulu by the depot's door (sent with Pippa's cart, or asked on the quay)
  kidsAtDepot() { const f = this.f; return !!(f.c8_pippa || f.c8_kids); }

  npcDefs() {
    return [...FARMS.map((p) => ({ id: p.id, name: 'n_' + p.id, char: p.char, color: '#e8d0a0', x: p.x, z: p.z, angle: p.a })), ...this.ev.npcDefs()];
  }
  enemyDefs() {
    const P = [[-38, -75], [-30, -75], [-30, -69], [-38, -69]];
    return [
      { id: 'cc1', kind: 'drone', group: 'ccyard', x: P[0][0], z: P[0][1], patrol: P, wp: 1, when: (f) => this.isCur(f) && !f.c8_fort },
      { id: 'cc2', kind: 'drone', group: 'ccyard', x: P[2][0], z: P[2][1], patrol: P, wp: 3, when: (f) => this.isCur(f) && !f.c8_fort },
      // Vesk's crowd-control squad: a Quetch guard and a Grobo guard
      { id: 'ccg1', kind: 'guard', group: 'ccyard', x: P[1][0], z: P[1][1], patrol: [...P].reverse(), wp: 0, when: (f) => this.isCur(f) && !f.c8_fort },
      { id: 'ccclone', kind: 'fclone', group: 'ccyard', x: P[0][0], z: P[0][1], patrol: [...P], wp: 1, when: (f) => this.isCur(f) && !f.c8_fort },
      { id: 'ccdog', kind: 'gdog', coat: 'grey', group: 'ccyard', x: P[2][0], z: P[2][1], patrol: [...P].reverse(), wp: 1, when: (f) => this.isCur(f) && !f.c8_fort },
      { id: 'ccg2', kind: 'guardG', group: 'ccyard', x: P[3 % P.length][0], z: P[3 % P.length][1], patrol: [P[3 % P.length]], when: (f) => this.isCur(f) && !f.c8_fort },
    ];
  }

  // ---------------------------------------------------------------- props on Citadel for this chapter
  decorate() {
    if (!this.once('citadel')) return;
    this.ev.decorate();   // (CAMPAIGN-6: the lane's water gate and landing stand in every chapter; the board and the cart are this one's)
    const g = this.game, W = this.W, root = W.root, P = g.physics;
    const H = (x, z) => W.H(x, z);
    const grp = new THREE.Group(); grp.visible = false; root.add(grp);
    this.props = grp; this.cols = [];
    const hazard = tm('hazard'), iron = pm('#4a4c54', 0.5, { metalness: 0.5 });
    // the fence around the square (project barriers)
    const V = W.well;
    // (OREN-GUARDIAN OG-2: each segment kept, so chapter 11 of the expanded campaign can make one of them the gate: survey.js)
    this.fence = [];
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, x = V.x + Math.cos(a) * 5.6, z = V.z + Math.sin(a) * 5.6;
      const b = mesh(grp, bbox(2.7, 0.9, 0.18, 0.04, 0.6), hazard, x, H(x, z) + 0.75, z, -a + Math.PI / 2);
      const posts = [-1, 1].map((s) => mesh(grp, cyl(0.05, 0.05, 1.2, 6, 0), iron, x + Math.sin(a) * s * 1.2, H(x, z) + 0.6, z - Math.cos(a) * s * 1.2));
      const col = P.add({ type: 'box', x, z, hw: 1.35, hd: 0.15, rot: -a + Math.PI / 2, top: H(x, z) + 1.2, noStand: true, seeThrough: true, enabled: false });
      this.cols.push(col);
      // (WEDGE-613: a segment ends 0.3 m from the square's north-east lamp post: a slot narrower than him that held him
      //  between the two (-37.1, -7.8, chapter 10's sweep). Where a segment ends that near a post the slot is closed
      //  (physics.closeSlot: on with the segment and the post, off with either). ?wedge613=old)
      if (WEDGE613) {
        col.enabled = true;
        for (const c of new Set([...P.near(x, z), ...P.near(x + Math.sin(a) * 1.5, z - Math.cos(a) * 1.5), ...P.near(x - Math.sin(a) * 1.5, z + Math.cos(a) * 1.5)])) if (c.type === 'cyl' && c.r <= 0.3 && c.enabled && !c.fill && Math.hypot(c.x - x, c.z - z) < 2.6) P.closeSlot(c, col);
        col.enabled = false;
      }
      this.fence.push({ a, x, z, mesh: b, posts, col });
    }
    // the two shelters (FunFrock's): a headwall and a sliding steel door facing the way people come, in an earth mound;
    // the depot's door carries the hatch wheel the ball must hit. Their static parts, and the carts and bundles on the
    // plateau, are merged in one batch (the farms' have another, so neither draws when out of sight)
    // (each area is a group of its own, shown only while Twinsen is within reach of it: a merged batch spanning the
    // plateau is drawn, shadows and all, whenever its bounds touch the view, from anywhere on the island)
    const plateauG = new THREE.Group(), farmG = new THREE.Group(); grp.add(plateauG, farmG);
    const plateau = new Batch(plateauG), plateauFlat = new Batch(plateauG, { cast: false }), farmB = new Batch(farmG);
    // (CLUTTER-613 part 4: the gather point's cart and bundles were in the plateau's batch, drawn only within reach of the
    //  plateau, 160 m off since LIGHTHOUSE-GATHER moved the point to the lighthouse: never seen where they stand, while the
    //  cart's collider stood there, an invisible block on the beach. They have a group of their own, shown near the point)
    const gatherG = CLUTTER613 ? new THREE.Group() : null; if (gatherG) grp.add(gatherG);
    const gatherB = gatherG ? new Batch(gatherG) : plateau;
    const wy = H(DEPOT.door.x, DEPOT.door.z) + 2.95;
    this.wheelSpot = { x: WHEEL.x, y: wy, z: WHEEL.z };
    this.fortDoor = buildShelter({ x: FORT.door.x, z: FORT.door.z, ry: FORT_RY, wheel: false, label: 0, H, parent: plateauG, batch: plateau, flat: plateauFlat, physics: P, cols: this.cols });
    this.depotDoor = buildShelter({ x: DEPOT_C.x, z: DEPOT_C.z, ry: DEPOT_RY, wheel: true, label: 1, wheelY: wy, H, parent: plateauG, batch: plateau, flat: plateauFlat, physics: P, cols: this.cols });
    this.wheel = this.depotDoor.wheel;
    // (the doors slide on the world's own clock: the payoff plays under the line that follows the hit)
    const near = (G, cx, cz, R) => { const h = g.hero.pos, d = Math.hypot(h.x - cx, h.z - cz); G.visible = G.visible ? d < R + 8 : d < R; };
    W.updaters.push((dt) => { this.fortDoor.tick(dt); this.depotDoor.tick(dt); near(plateauG, -72, -64, 70); near(farmG, -47, 43, 60); if (gatherG) near(gatherG, GATHER.x, GATHER.z, 45); });
    // the cistern lever in the station yard
    const ly = H(FORT.lever.x, FORT.lever.z);
    // (PUZZLES phase 2: an open cistern now, so its water can be seen: the drum without its lid, a stone lip, the inner wall)
    mesh(grp, cyl(1.2, 1.3, 0.8, 16, 0, true), tm('stone', { color: '#a8a090' }), FORT.lever.x + 1.6, ly + 0.4, FORT.lever.z);
    mesh(grp, cyl(1.06, 1.06, 0.78, 16, 0, true), new THREE.MeshStandardMaterial({ color: '#7a7264', roughness: 0.95, side: THREE.BackSide }), FORT.lever.x + 1.6, ly + 0.41, FORT.lever.z, 0, { cast: false });
    mesh(grp, new THREE.RingGeometry(1.05, 1.21, 20).rotateX(-Math.PI / 2), tm('stone', { color: '#a8a090' }), FORT.lever.x + 1.6, ly + 0.8, FORT.lever.z, 0, { cast: false });
    this.lever = mesh(grp, cyl(0.06, 0.06, 1.2, 6, 0), iron, FORT.lever.x, ly + 0.6, FORT.lever.z);
    // (PUZZLES phase 2: FunFrock's door runs on the cistern's water, and the cistern is dry: its bottom shows, cracked and
    //  dark. The old hand pump on its south side fills it in three strokes (the water's face rises each time); full, the
    //  lever opens the door, and the cistern drains with it)
    const CX = FORT.lever.x + 1.6, CZ = FORT.lever.z;
    mesh(grp, cyl(1.08, 1.08, 0.02, 16, 0), pm('#3a3026', 0.95), CX, ly + 0.12, CZ, 0, { cast: false });
    // (WATER-1812: the cistern's water Citadel's still water, its face where the old disc's top was; `?water1812=old`: the disc)
    this.cisternWater = W1812 ? mesh(grp, stillDisc(1.1, 16), stillWater('dark'), CX, ly + 0.15, CZ, 0, { cast: false }) : mesh(grp, cyl(1.1, 1.1, 0.02, 16, 0), pm('#3c7c9a', 0.15, { metalness: 0.1 }), CX, ly + 0.14, CZ, 0, { cast: false });
    this.cisternWater.visible = false;
    this.cisternY = (n) => { this.cisternWater.visible = n > 0; this.cisternWater.position.y = ly + (W1812 ? 0.15 : 0.14) + Math.min(3, n) * 0.2; };
    this.pumpAt = { x: CX, z: CZ + 1.75 };
    const py = H(this.pumpAt.x, this.pumpAt.z);
    mesh(grp, cyl(0.09, 0.11, 1.05, 8, 0), iron, this.pumpAt.x, py + 0.52, this.pumpAt.z);
    mesh(grp, cyl(0.04, 0.04, 0.5, 6, 0), iron, this.pumpAt.x, py + 0.92, this.pumpAt.z - 0.25, 0, { rx: Math.PI / 2 });
    this.pumpHandle = mesh(grp, cyl(0.03, 0.03, 0.75, 6, 0), pm('#7a4a2a', 0.8), this.pumpAt.x, py + 1.05, this.pumpAt.z + 0.3, 0, { rx: 1.1 });
    this.cols.push(P.add({ type: 'cyl', x: this.pumpAt.x, z: this.pumpAt.z, r: 0.2, top: py + 1.1, noStand: true, enabled: false }));
    // (PX-612 #1: the pump was a dark iron stick against the yard's dark tanks and never named: a stone slab under it, a
    //  brass cap, the spout's lip and a wooden bucket on the slab, so it reads as a pump from the lever)
    if (PX612) {
      const A = this.pumpAt, brass = pm('#c89a3a', 0.4, { metalness: 0.6 });
      mesh(grp, bbox(0.62, 0.12, 0.62, 0.03), tm('stone', { color: '#b8b0a0' }), A.x, py + 0.06, A.z, 0, { cast: false });
      mesh(grp, cyl(0.12, 0.12, 0.08, 10, 0), brass, A.x, py + 1.07, A.z);
      mesh(grp, cyl(0.06, 0.05, 0.08, 8, 0), brass, A.x, py + 0.88, A.z - 0.5);
      mesh(grp, cyl(0.13, 0.1, 0.24, 10, 0, true), pm('#8a5a32', 0.85), A.x + 0.22, py + 0.24, A.z + 0.14);
      this.farmSign = buildFarmSign(grp, W, this.cols, P);
    }
    this.cols.push(P.add({ type: 'cyl', x: FORT.lever.x + 1.6, z: FORT.lever.z, r: 1.3, top: ly + 0.8, noStand: true, enabled: false }));
    // hay, a cart and bundles at each farm; a cart and bundles waiting at the gather point and by the depot shelter
    const solid = (x, z, ry, hw, hd, top) => this.cols.push(P.add({ type: 'box', x, z, hw, hd, rot: ry, top: H(x, z) + top, noStand: true, enabled: false }));
    const loads = ['hay', 'sacks', 'crates'];
    FARMS.forEach((p, i) => {
      const cx = p.x - 2.6 + (i === 1 ? 5.2 : 0), cz = p.z + 0.9, cr = 1.2 + i * 1.9;
      // (bales and bundle on the west side, clear of the way in to the farmer and of the lane past the house)
      const bx = p.x - (i === 1 ? -5.2 : 5.2), bz = p.z - 0.3;
      addBale(farmB, bx, H(bx, bz), bz, 0.5 + i);
      // (CLUTTER-613 part 2: the second farm's second bale stood east of the first, half over the cliff above the
      //  spaceport's footbridge, 1.7 m of air under one side, its height read 1.6 m away; it stands west of the first, inland)
      if (CLUTTER613) addBale(farmB, bx - 0.8, H(bx - 0.8, bz + 1.2), bz + 1.2, 1.4 + i);
      else addBale(farmB, bx + (i === 1 ? 0.8 : -0.8), H(bx - 0.8, bz + 1.2), bz + 1.2, 1.4 + i);
      // (CLUTTER-613 part 4: the first farm's cart stood on the lane before the notice board, on the rest stop of Tobb's
      //  round (walkrounds.js tobb_back, -52.5, 31.0): from chapter 8 on he stood pushed against its side; it and its
      //  bundle stand in the farm's yard west of the house, clear of the lane, the board and the bales)
      if (CLUTTER613 && i === 0) {
        const yx = p.x - 5.6, yz = p.z - 2.4;
        addCart(farmB, yx, H(yx, yz), yz, cr, loads[i]); solid(yx, yz, cr, 0.7, 0.95, 1.0);
        addBundle(farmB, yx + 1.9, H(yx + 1.9, yz + 0.6), yz + 0.6, 0.3 + i);
        return;
      }
      addCart(farmB, cx, H(cx, cz), cz, cr, loads[i]);
      solid(cx, cz, cr, 0.7, 0.95, 1.0);
      addBundle(farmB, cx + (i === 1 ? 1.6 : -1.6), H(cx - 1.6, cz + 2.0), cz + 2.0, 0.3 + i);
    });
    {
      // (CLUTTER-613 part 4: the gather point's cart stood on the beach's slope, its low side 0.9 m down toward the water;
      //  it stands on the flat east of where the families wait, its shafts toward them)
      const [gx, gz, gr] = CLUTTER613 ? [GATHER.x + 4.5, GATHER.z + 0.5, Math.PI / 2] : [GATHER.x + 3.4, GATHER.z + 3.6, 2.2];
      addCart(gatherB, gx, H(gx, gz), gz, gr, 'bundles'); solid(gx, gz, gr, 0.7, 0.95, 1.0);
      for (const [dx, dz] of [[-3.8, 2.2], [-4.6, 3.1], [4.2, -0.8]]) addBundle(gatherB, GATHER.x + dx, H(GATHER.x + dx, GATHER.z + dz), GATHER.z + dz, dx);
      const dp = DEPOT_F.at(1.6, -3.9), dr = DEPOT_RY + Math.PI / 2;
      addCart(plateau, dp.x, H(dp.x, dp.z), dp.z, dr, 'sacks'); solid(dp.x, dp.z, dr, 0.7, 0.95, 1.0);
    }
    plateau.build(); plateauFlat.build(); farmB.build(); if (gatherG) gatherB.build();
  }
  showProps(on) {
    if (this.props) this.props.visible = !!on;
    for (const c of this.cols || []) c.enabled = !!on;
  }

  place(id) {
    const f = this.f, W = this.W;
    { const lp = this.ev.place(id); if (lp !== undefined) return lp; }   // (CAMPAIGN-6: the lane's people, the cart's driver, Zoé at the landing)
    const farm = FARMS.find((p) => p.id === id);
    if (farm) {
      if (!this.reached()) return null;
      const k = FARMS.indexOf(farm);
      if (this.march?.some((m) => m.npc.def.id === id)) return undefined;   // (on the road: left where he is)
      return f['c8_' + id] ? { x: GATHER.x + k * 1.6 - 1.6, z: GATHER.z + 1, a: -Math.PI / 2 } : { x: farm.x, z: farm.z, a: farm.a };   // (facing the lighthouse)
    }
    if (!this.reached()) return undefined;
    const V = W.well, S = W.stall, Q = W.pierStart; // (the quay, where the pier starts)
    const B = W.spaceport?.bridge;                   // (the project's boarding queue: on the spaceport's bridge)
    switch (id) {
      case 'zoe':
        if (f.c8_zoeStart && !f.c8_zoeDone) return null;
        if (f.c8_zoeDone) return { x: GATHER.x - 1, z: GATHER.z - 1.5, a: 0 };
        if (PX612 && this.isCur()) return this.homeSpot('zoe');   // (PX-612 #1: at the door until he is home, then indoors)
        return undefined;     // (at home, as usual)
      case 'arthur': return PX612 && this.isCur() && !f.c8_zoeStart ? this.homeSpot('arthur') : undefined;
      case 'gilbert': { const p = FORT_F.at(1.9, 1.9); return f.c8_gilbert ? { x: p.x, z: p.z, a: FORT_RY + Math.PI + 0.35 } : { x: V.x + 3.5, z: V.z + 8.0, a: Math.PI }; }
      case 'pippa': return S ? { x: S.x, z: S.z, a: S.a } : undefined;
      case 'tim': { const p = DEPOT_F.at(2.2, 2.0); return this.kidsAtDepot() ? { x: p.x, z: p.z, a: DEPOT_RY + Math.PI - 0.4 } : { x: Q.x + 2.5, z: Q.z + 2, a: Math.PI / 2 }; }
      case 'lulu': {
        // (MIDDLE-VARIETY: at the gap while she slips in; in the doorway once the bar is up)
        if (this.squeeze || (f.c8_depot && f.c8_gap)) return { x: GAP_AT.x, z: GAP_AT.z, a: DEPOT_RY + Math.PI };
        const p = DEPOT_F.at(3.0, 1.3); return this.kidsAtDepot() ? { x: p.x, z: p.z, a: DEPOT_RY + Math.PI - 0.7 } : { x: Q.x + 2.5, z: Q.z + 3.2, a: Math.PI / 2 };
      }
      case 'xil': return { x: Q.x + 4.5, z: Q.z - 0.5, a: -Math.PI / 2 };
      case 'worker': return B ? { x: B.x1 - 3.0, z: B.z + 1.3, a: Math.PI / 2 } : { x: Q.x + 6.5, z: Q.z + 0.2, a: -Math.PI / 2 };
      case 'doran': case 'vesk': case 'hesk': return null;
      // (SPACEPORT-2: at the bridge's end beside the terminal's door, facing the queue: the deck past it is airside)
      case 'guard': return B ? { x: B.x1 - 1.3, z: B.z + 1.45, a: -Math.PI / 2 } : { x: Q.x - 0.5, z: Q.z, a: -Math.PI / 2 };
    }
    return undefined;
  }

  begin() {
    const g = this.game, W = this.W;
    // WC-1: Hesk's glider comes down on Citadel's glider field on the plateau, due north of the lighthouse (travel.js
    // citadel_glider): he steps off on its landing spot, where the glider's journey film leaves him
    const L = g.travel?.points.citadel_glider?.landing || { ...LANDING, a: Math.PI };
    if (g.room) g.exitRoom({ x: L.x, z: L.z, a: L.a }, true);
    else { g.hero.pos.set(L.x, g.physics.groundAt(L.x, L.z), L.z); g.hero.angle = L.a; }
    g.hero.swapBody?.('twinsen'); g.hero.hasBall = true;
    W.station?.setActive?.(false);
    W.ferry?.setVisible?.(true);
    this.showProps(true);
    this.story.refreshCast({ walk: true });
    this.ev.begin();   // (CAMPAIGN-6: a game that reaches chapter 8 now has the lane ahead)
    this.chain([['narrator', 'c8_narr'], ['heskradio', 'c8_hesk_1'], ['hero', 'c8_tw_1']], () => {
      this.f.c8_started = true; g.updateObjective(); g.save(false);
      // (CAMPAIGN-6: from the plateau he sees the project's cart come down to the lane's shut gate and turn away)
      if (this.ev.on && !this.f.ev_cart) this.ev.pass(() => this.chain([['hero', 'ev_cart_1']], () => g.save(false)));
    });
  }

  doors() { return this.story.townDoors(); }

  // ---------------------------------------------------------------- interaction
  interactables(consider, dist) {
    const f = this.f, g = this.game;
    this.ev.interactables(consider, dist);   // (CAMPAIGN-6: the board, the culvert's pipe and cock)
    if (!this.isCur() || !this.outdoors()) return;
    if (f.c8_gilbert && !f.c8_fort) consider(dist(FORT.lever.x, FORT.lever.z), 1.6, { kind: 'c8lever', label: 'p_lever' });
    if (f.c8_gilbert && !f.c8_fort && (f.c8_pump || 0) < 3 && this.pumpAt) consider(dist(this.pumpAt.x, this.pumpAt.z), 1.3, { kind: 'c8pump', label: 'p_pump' });
    if (this.farmSign) consider(dist(this.farmSign.x, this.farmSign.z), 1.8, { kind: 'c8sign', label: 'p_read' });   // (PX-612 #1)
    if (f.c8_gilbert && !f.c8_depot && !this.squeeze) { const p = DEPOT_F.at(1.9, 0); consider(dist(p.x, p.z), 2.2, { kind: 'c8hatch', label: f.c8_gap ? 'p_look' : 'p_shelter' }); }
    // a project ship on the spaceport's pad (same spot and reach as the pad's travel menu: the chapter wins the tie)
    const sp = this.W.spaceport;
    if (f.c8_relay && f.c8_vesk && sp) consider(dist(sp.pad.x, sp.pad.z) - SHIP_HULL, 5.0 - SHIP_HULL, { kind: 'c8ship', label: 'p_board' });   // (FULL-TEST: ranked by the distance to the hull, not its centre — Pema at the hose no longer takes the prompt from the ship he walks up to)
    void g;
  }
  interact(it) {
    const g = this.game, f = this.f, h = g.hero;
    if (this.ev.interact(it)) return true;
    switch (it.kind) {
      case 'c8lever':
        if (CLOSEUP_W3) { this.cisternCloseup(1); return true; }   // (CLOSEUP-613 wave 3: the pump and the lever enlarged)
        h.act('use', 1.0, () => { const r = this.pullLever(); if (r.lines.length) this.chain(r.lines, () => (r.open ? this.progress() : g.updateObjective())); }, 0.6);
        return true;
      case 'c8pump':
        if (CLOSEUP_W3) { this.cisternCloseup(0); return true; }
        h.act('use', 0.7, () => { const lines = this.strokePump(); if (lines.length) this.chain(lines, () => g.updateObjective()); }, 0.4);
        return true;
      case 'c8sign': this.chain([['narrator', 'c8_farm_sign']]); return true;   // (PX-612 #1)
      case 'c8hatch':
        if (f.c8_gap) { this.depotDoor.jolt(); g.audio.play('clunk'); }   // (he tugs the leaf: it jerks against the bar)
        this.chain([['hero', f.c8_gap ? 'c8_gap_more' : 'c8_wheel_hint']]); return true;
      case 'c8ship':
        f.c8_done = true; g.save(false);
        crossByShip(g, (then) => g.startTransition(() => this.story.nextChapter(), this.story.nextAreas(), then), { onward: { to: 'zeelich_port', mode: 'ship' } });   // (TRAVEL-1: the ship's departure film first; WC-1: then it is seen coming down on Zeelich Spaceport's pad, where chapter 9 starts)
        return true;
    }
    return false;
  }
  ballHit(p) {
    const g = this.game, f = this.f, w = this.wheelSpot;
    if (!this.isCur() || !this.outdoors() || !f.c8_gilbert || f.c8_depot || !w) return false;
    if (Math.hypot(p.x - w.x, p.y - w.y, p.z - w.z) < 1.0) {
      // (MIDDLE-VARIETY: the wheel turns, the door rolls a hand's width and sticks on the bar inside; hit again, it only
      //  jerks against it)
      if (f.c8_gap) { if (!this.squeeze) { this.depotDoor.jolt(); g.audio.play('clunk'); g.hud.toast('c8_toast_bar'); } return true; }
      f.c8_gap = true; this.depotDoor.ajar(GAP); g.audio.play('grind'); g.camRig.shake(0.08);
      this.chain([['hero', 'c8_gap']], () => this.progress());
      return true;
    }
    return false;
  }
  ballTargets() {
    const f = this.f, w = this.wheelSpot;
    // (still one after the door sticks: a second throw curves to it and gets its answer, the jerk against the bar)
    return this.isCur() && this.outdoors() && f.c8_gilbert && !f.c8_depot && !this.squeeze && w ? [{ x: w.x, y: w.y, z: w.z }] : [];
  }
  // MIDDLE-VARIETY: Lulu goes to the gap and slips in; the bar comes up and the door rolls open with her in it
  startSqueeze() {
    this.squeeze = { t: 0 };
    this.story.refreshCast({ walk: true });
  }
  squeezeStep(dt) {
    const S = this.squeeze, g = this.game, f = this.f;
    if (!S || g.state !== 'play') return;
    S.t += dt;
    const lu = this.npc('lulu');
    if (lu?.present && Math.hypot(lu.pos.x - GAP_AT.x, lu.pos.z - GAP_AT.z) < 0.8) S.at ??= S.t;
    if (!(S.at != null && S.t - S.at >= SQUEEZE_IN) && S.t < SQUEEZE_MAX) return;
    this.squeeze = null;
    f.c8_depot = true; this.depotDoor.open(); g.audio.play('clang'); g.audio.play('door');
    this.story.refreshCast();   // (she is in the doorway as it opens, wherever her walk had got to)
    this.chain([['hero', 'c8_shelter_depot'], ['lulu', 'c8_lulu_in']], () => this.progress());
  }
  progress() { this.game.updateObjective(); this.game.save(false); }
  // the cistern's lever pulled (the prompt's and the close-up's): dry (under three strokes), it drops and springs back
  // with a gurgle, said once; full, the fortress door opens and the cistern drains. The lines it is news for (said by
  // the caller); open: the door has opened
  pullLever() {
    const g = this.game, f = this.f;
    // (PUZZLES phase 2: dry, the lever drops and springs back with a gurgle; said once, then only the gurgle)
    if ((f.c8_pump || 0) < 3) {
      this.lever.rotation.z = 0.6; this.leverBack = 0.45;
      g.audio.play('clunk'); g.audio.play('trickle'); this.leverAt = g.time;
      if (f.c8_dry) return { lines: [] };
      f.c8_dry = true;
      return { lines: [['hero', 'c8_lever_dry'], ...(PX612 ? [['hero', 'c8_pump_see']] : [])] };
    }
    f.c8_fort = true; this.lever.rotation.z = 1.0; this.fortDoor.open(); g.audio.play('door'); g.camRig.shake(0.2);
    this.drainT = 1.6;
    this.story.refreshCast({ walk: true });
    return { open: true, lines: [['hero', 'c8_lever_water'], ['hero', 'c8_shelter_fort']] };
  }
  // one stroke of the hand pump (the prompt's and the close-up's): the cistern a third fuller; full: his line (returned)
  strokePump(toast = true) {
    const g = this.game, f = this.f;
    f.c8_pump = Math.min(3, (f.c8_pump || 0) + 1); this.cisternY(f.c8_pump);
    this.pumpHandle.rotation.x = 0.4; this.handleBack = 0.3;
    g.audio.play('trickle'); this.leverAt = g.time;
    if (toast) g.hud.toast('c8_toast_pump', { n: f.c8_pump });
    return f.c8_pump >= 3 ? [['hero', 'c8_pump_full']] : [];
  }
  // CLOSEUP-613 wave 3: the cistern enlarged (closeup613.js), opened from either prompt: 1 the hand pump with the water
  // in the basin (a third a stroke), 2 the lever. A stroke or a pull changes the world at once (the flags as the prompts
  // set them); what it does is the caption (the first dry pull: his line, the pump right there on the screen). Full and
  // pulled: the screen closes first, then the door's lines are said in play
  cisternCloseup(sel = 0) {
    const g = this.game, f = this.f, ch = this;
    openCloseup(g, {
      get title() { return f.c8_dry ? 'cuw3_c8_title1' : 'cuw3_c8_title0'; },
      note: 'cuw3_c8_note', ctrl: CTRL_W1, angle: () => 0,
      paint: (x, p, R) => (p.pump ? paintPump(x, p, R) : paintLever(x, p, R)),
      parts: () => { const n = f.c8_pump || 0; return [{ pump: true, value: n, full: n >= 3, label: ['cuw3_c8_level', { n }], lamp: n >= 3 ? '#8ef08e' : null }, { value: f.c8_fort ? 1 : 0, down: !!f.c8_fort, label: 'cuw3_c8_up' }]; },
      turn: (i) => {
        if (f.c8_fort) return { close: true };
        if (i === 0) {
          if ((f.c8_pump || 0) >= 3) return [null, 'cuw3_c8_brim'];
          const lines = ch.strokePump(false);
          if (lines.length) { g.updateObjective(); return lines[0]; }
          return [null, 'c8_toast_pump', { n: f.c8_pump }];
        }
        const r = ch.pullLever();
        if (r.open) return { close: true, then: () => ch.chain(r.lines, () => ch.progress()) };
        if (r.lines.length) { g.updateObjective(); return r.lines[0]; }
        return [null, 'cuw3_c8_gurgle'];
      },
    }, sel);
  }
  // MIDDLE-VARIETY: the children sent to the depot from the quay walk (index.js walkOn); a walk left behind out of view
  // while he waits at the door (its far end seen, so never finished) is taken up again near the door, round a corner
  // he can't see, and walked in from there
  kidsCatchUp() {
    const f = this.f, S = this.story, h = this.game.hero;
    if (!f.c8_kids || f.c8_depot || this.squeeze || !this.outdoors() || this.game.state !== 'play') return;
    if (Math.hypot(h.pos.x - DEPOT_C.x, h.pos.z - DEPOT_C.z) > 30) return;
    for (const id of ['tim', 'lulu']) {
      const n = this.npc(id), p = this.place(id);
      if (!n?.present || !p || Math.hypot(n.pos.x - p.x, n.pos.z - p.z) < 12 || S.seen(n.pos)) continue;   // (the corners below are all nearer than 12 m)
      const from = [[-3, 6], [-3, -7], [6, 8], [6, -9]].map(([a, b]) => DEPOT_F.at(a, b)).find((q) => !S.seen(q));
      S.moving?.delete(n); n.track = null;
      if (!from) { n.placeAt(p); continue; }
      n.placeAt({ x: from.x, z: from.z, a: Math.atan2(p.x - from.x, p.z - from.z) });
      if (!S.walkOn(n, p, true)) n.placeAt(p);
    }
  }

  talk(npc) {
    const g = this.game, f = this.f, id = npc.def.id;
    if (!this.isCur()) return false;
    const c = (lines, done) => { this.chain(lines, done); return true; };
    const farm = FARMS.find((p) => p.id === id);
    if (farm) {
      if (f.c8_zoeStart && !f.c8_zoeDone && !f['c8_' + id]) return c([[id, 'c8_' + ['f1', 'f2', 'f3'][FARMS.indexOf(farm)] + '_1']], () => { f['c8_' + id] = true; this.setOff(npc, FARMS.indexOf(farm)); this.progress(); });
      return c([[id, 'c8_' + ['f1', 'f2', 'f3'][FARMS.indexOf(farm)] + '_1']]);
    }
    // MIDDLE-VARIETY: the depot's door stuck on its bar: the children (on the quay, or by the door with Pippa's cart)
    if ((id === 'tim' || id === 'lulu') && f.c8_gap && !f.c8_depot) {
      if (this.squeeze) return true;
      if (!this.kidsAtDepot()) return c([['hero', 'c8_tw_kids'], ['lulu', 'c8_lulu_q'], ['tim', 'c8_tim_q']], () => { f.c8_kids = true; this.story.refreshCast({ walk: true }); this.progress(); });
      // (caught up with on their way from the quay, away from the door: they run on ahead)
      const h = g.hero;
      if (Math.hypot(h.pos.x - DEPOT_C.x, h.pos.z - DEPOT_C.z) > 15) return c([['tim', 'c8_tim_q']]);
      return c(f.c8_kids ? [['lulu', 'c8_lulu_bar']] : [['hero', 'c8_tw_bar'], ['tim', 'c8_tim_bar'], ['lulu', 'c8_lulu_bar']], () => this.startSqueeze());
    }
    switch (id) {
      case 'zoe':
        if (!f.c8_home) return c([['zoe', 'c8_zoe_1'], ['arthur', 'c8_ar_1'], ['zoe', 'c8_zoe_2'], ['hero', 'c8_tw_z1'], ['zoe', 'c8_zoe_3'], ['arthur', 'c8_ar_2'], ['zoe', 'c8_zoe_4'],
          ...(this.ev.on && f.ev_cart ? [['hero', 'ev_tw_cart'], ['zoe', 'ev_zoe_cart']] : [])], () => { f.c8_home = true; if (PX612) this.story.refreshCast({ walk: true }); this.progress(); });   // (CAMPAIGN-6: the cart he saw)
        if (this.townDone() && !f.c8_zoeStart) return c([['hero', 'c8_tw_z2'], ['zoe', 'c8_zoe_5']], () => this.startZoe());
        // (P81: asked again: who to ask, on its own — c8_zoe_4 answered Arthur's line in the first talk; at the lighthouse
        //  once her part is done, her own business there)
        return c([['zoe', f.c8_zoeDone ? 'c8_zoe_done' : 'c8_zoe_wait']]);
      case 'arthur':
        if (PX612 && !f.c8_home) { const z = this.npc('zoe'); if (z?.present) return this.talk(z); }   // (PX-612 #1: at the door with her: the homecoming)
        // (PLACES-164 §2: he told Twinsen about the map (sw_arthur): he knows Lulu's chalk by the street hatch; once a visit)
        if (PLACES164 && f.sw_arthur && !this._p164lulu) { this._p164lulu = true; return c([['arthur', f.c8_gilbert ? 'c8_ar_after' : 'c8_ar_2'], ['arthur', 'c8_ar_lulu']]); }
        return c([['arthur', f.c8_gilbert ? 'c8_ar_after' : 'c8_ar_2']]);   // (P81: once Gilbert has told)
      case 'gilbert':
        if (f.c8_home && !f.c8_gilbert) return c([['gilbert', 'c8_gil_1'], ['hero', 'c8_tw_g1'], ['gilbert', 'c8_gil_2'], ['gilbert', 'c8_gil_3']], () => { f.c8_gilbert = true; this.story.refreshCast({ walk: true }); this.progress(); });
        return c([['gilbert', f.c8_gilbert ? 'c8_gil_after' : 'c8_gil_1']]);
      case 'mira':
        if (f.c8_home && !f.c8_mira) return c([['mira', 'c8_mira_1'], ['hero', 'c8_tw_m1'], ['mira', 'c8_mira_2']], () => { f.c8_mira = true; g.found('valvekey', 'c8_toast_key'); this.progress(); });
        return c([['mira', f.c8_mira ? 'c8_mira_after' : 'c8_mira_1']]);
      case 'pippa':
        // (PX-612 #17: "they owe me for the stone business" only where chapter 1's Tim paid for her stones: pr_stones)
        if (f.c8_home && !f.c8_pippa) { this.chain([['pippa', f.pr_stones ? 'c8_pippa_1' : 'c8_pippa_1b']], () => { f.c8_pippa = true; this.story.refreshCast({ walk: true }); this.progress(); }); return true; }
        this.chain([['pippa', 'c8_pippa_after']], () => g.openShop()); return true;
    }
    return false;
  }

  // a farmer, told, takes his bundle and sets off along the road for the gather point (driven here, not by his own
  // track: a walker that stops to face Zoé while she is near would never get going). Out of sight (MARCH_FAR m from
  // her), at the end of the road or after MARCH_T s he is at his place there.
  setOff(npc, k) {
    if (!npc.present) return;
    this.march ??= [];
    npc.controlled = true;
    this.march.push({ npc, k, t: 0, i: 0, route: [...LEAD[k], ...ROAD, [GATHER.x + k * 1.6 - 1.6, GATHER.z + 1]] });   // (to his own spot: no step at the end)
  }
  marchStep(dt) {
    const g = this.game, h = g.hero, P = g.physics;
    for (let n = (this.march?.length || 0) - 1; n >= 0; n--) {
      const m = this.march[n], a = m.npc, tg = m.route[m.i];
      m.t += dt;
      // (put at his place only where nobody sees it happen: he and his place both out of the camera's view; in view he
      //  walks on along the road. He popped to the gather point in front of Zoé when she walked with him for MARCH_T s,
      //  or once 26 m off with the follow camera still on him. MARCH_HARD: a failsafe for a farmer stuck in view)
      const W = g.walkers, unseen = (p) => !W || W.unseen(p.x, p.z, p.y ?? P.groundAt(p.x, p.z));
      const late = m.t > MARCH_T || Math.hypot(a.pos.x - h.pos.x, a.pos.z - h.pos.z) > MARCH_FAR;
      let done = !tg || m.t > MARCH_HARD || (late && unseen(a.pos) && unseen({ x: GATHER.x + m.k * 1.6 - 1.6, z: GATHER.z + 1 }));
      if (!done) {
        const dx = tg[0] - a.pos.x, dz = tg[1] - a.pos.z, d = Math.hypot(dx, dz);
        if (d < 1.0) m.i++;
        else {
          // (round whatever stands in the way: the first free heading of a few either side, tried again every third of a second)
          const want = Math.atan2(dx, dz);
          m.hold = (m.hold || 0) - dt;
          if (m.hold <= 0) {
            m.off = 0; m.hold = 0.35;
            for (const o of [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1]) {
              const hd = want + o;
              if (!P.blockedAt(a.pos.x + Math.sin(hd) * 1.0, a.pos.z + Math.cos(hd) * 1.0, a.pos.y, 0.45)) { m.off = o; break; }
            }
          }
          const hd = want + (m.off || 0), diff = Math.atan2(Math.sin(hd - a.angle), Math.cos(hd - a.angle));
          a.angle += Math.max(-5 * dt, Math.min(5 * dt, diff));
          if (Math.abs(diff) < 1.0) P.move(a, Math.sin(hd) * MARCH_SPEED * dt, Math.cos(hd) * MARCH_SPEED * dt);
        }
        P.fall(a, dt);
        a.rig.play('walk'); a.rig.update(dt, MARCH_SPEED); a.sync();
      }
      if (done) { this.march.splice(n, 1); a.controlled = false; this.placeFarmer(a); }
    }
  }
  placeFarmer(a) {
    const p = this.place(a.def.id);
    if (p) a.placeAt(p);
  }
  finishMarch() { while (this.march?.length) { const m = this.march.pop(); m.npc.controlled = false; this.placeFarmer(m.npc); } }
  // Zoé's part: the hill farms, then the lighthouse
  startZoe() {
    const g = this.game, f = this.f, h = g.hero;
    f.c8_zoeStart = true;
    this.saved = { behaviour: h.behaviour };
    g.startTransition(() => {
      // out of the front door (a fixed point here ended up inside the square's barrier ring after the Citadel rebuild)
      // (CAM-HANDOVER, PLAYTHROUGH PT-4: a step clear of the door as any walk out of it, Game.doorStep: left on the
      //  doorstep, under the eaves, her first view was from over the house's roof, cut by the frame's foot)
      if (g.room) g.exitRoom(g.doorStep(this.story.exitTo('outdoor')), true);
      h.swapBody('zoe'); h.hasBall = false; h.noBehaviours = true; h.behaviour = 'normal'; g.hud.behaviour('normal');
      this.story.refreshCast({ walk: true });
      this.progress();   // (the objective panel: "Zoé: bring the hill families to the lighthouse")
    });
  }
  endZoe() {
    const g = this.game, f = this.f, h = g.hero;
    this.finishMarch();
    this.chain([['zoe', 'c8_zoe_lh'], ['zoe', 'c8_zoe_lh2'], ['zoe', 'c8_zoe_lh3']], () => {
      // (CAMPAIGN-6: with the lane ahead she stays on: the board on this path, then the lane's people: laneline.js)
      if (this.ev.on && !f.ev_board) { f.c8_relay = true; this.progress(); return; }
      f.c8_zoeDone = true; f.c8_relay = true;
      g.startTransition(() => {
        h.swapBody('twinsen'); h.hasBall = true; h.noBehaviours = false; h.behaviour = this.saved?.behaviour || 'normal'; g.hud.behaviour(h.behaviour);
        const st = this.W.station;
        if (st) { const d = st.control.door; h.pos.set(d.x, g.physics.groundAt(d.x, d.z + 3), d.z + 3); h.angle = Math.PI; }
        this.story.refreshCast({ walk: true });
        this.progress();
      });
    });
  }
  // CAMPAIGN-6: Zoé's part over at the lane's landing: Twinsen again, standing at `at` (laneline.js)
  backToTwinsen(at, then) {
    const g = this.game, f = this.f, h = g.hero;
    this.finishMarch();
    g.startTransition(() => {
      f.c8_zoeDone = true;
      h.swapBody('twinsen'); h.hasBall = true; h.noBehaviours = false; h.behaviour = this.saved?.behaviour || 'normal'; g.hud.behaviour(h.behaviour);
      h.pos.set(at.x, g.physics.groundAt(at.x, at.z), at.z); h.angle = at.a ?? 0;
      this.story.refreshCast({ walk: true });
      this.progress();
    }, null, then);
  }
  onEnterRoom(id) {
    const g = this.game, f = this.f;
    if (!this.isCur()) return;
    this.ev.onEnterRoom(id);
    if (id === 'control' && f.c8_relay && !f.c8_vesk && this.ev.ready()) {
      // (PX-612 #11: Vesk is on the screen, not in the room: the screen's voice, veskwire, as the test stand's wire;
      //  #12: his 262-character broadcast in two lines)
      const vk = PX612 ? 'veskwire' : 'vesk', screen = (i, id) => { if (id === 'veskwire') g.audio.play('radio'); };
      this.chain([['narrator', 'c8_control_1'], [vk, 'c8_vesk_1'], [vk, 'c8_vesk_1b'], ...(TEXT613 ? [] : [['hero', 'c8_tw_c1']]), ['zoeradio', 'c8_zoe_radio'], ['hero', 'c8_tw_c2']], () => { f.c8_vesk = true; this.progress(); }, PX612 ? screen : undefined);
    }
    void g;
  }
  update(dt = 1 / 60) {
    // (PUZZLES phase 2: the cistern drains as the door opens; tried dry and a while with nothing done: the pump)
    if (this.drainT > 0) { this.drainT -= dt; this.cisternY?.(Math.max(0, 3 * this.drainT / 1.6)); }
    if (this.leverBack > 0 && (this.leverBack -= dt) <= 0 && !this.f.c8_fort) this.lever.rotation.z = 0;
    if (this.handleBack > 0 && (this.handleBack -= dt) <= 0) this.pumpHandle.rotation.x = 1.1;
    this.nudge(dt, 'c8pump', this.isCur() && !!this.f.c8_dry && !this.f.c8_fort && (this.f.c8_pump || 0) < 3 && this.game.time - (this.leverAt ?? -1e9) > 15, 30, 'c8_nudge_pump');
    const g = this.game, f = this.f, h = g.hero;
    if (!this.isCur()) return;
    this.marchStep(dt);
    this.squeezeStep(dt);
    this.kidsCatchUp();
    // (MIDDLE-VARIETY: stuck at the depot's gap for a while: who is small enough; never while he is getting on with it)
    this.nudge(dt, 'c8gap', !!(f.c8_gap && !f.c8_depot && !this.squeeze && this.outdoors()), 45, 'c8_nudge_kids');
    this.ev.update(dt);
    if (f.c8_zoeStart && !f.c8_zoeDone && this.farmsDone() >= 3 && this.outdoors() && g.state === 'play' && !this.ending && Math.hypot(h.pos.x - GATHER.x, h.pos.z - GATHER.z) < 6) { this.ending = true; this.endZoe(); }
  }
  applyFlags() {
    const f = this.f, W = this.W;
    this.ending = false;
    this.ev.applyFlags();   // (CAMPAIGN-6: before the run's own reset below: the lane's part of Zoé's run resets with it)
    // (the fences and the open shelters stay through chapter 10, while the town waits underground; and through 11 and 12,
    //  when the shaft's lift brings him up in the station's yard (SHAFT-CITADEL), as they are when he comes up in play)
    // (CITADEL-3-9: and through chapter 9, the council, when the ship back from Zeelich is open: played on from chapter 8
    //  the fences, the dark heat posts and the open shelters were still there in chapter 9; a load in chapter 9 took them
    //  away, and chapter 10 put them back) (and the expanded campaign's chapters before the network: the town still waits
    //  in the shelters)
    const key = this.story.cur?.key, on = this.isCur() || ['council', 'throttle', 'survey', 'ballastra', 'balances', 'network'].includes(key);
    this.showProps(on || key === 'shell' || key === 'core');
    if (!on) return;
    W.station?.setActive?.(false);
    W.ferry?.setVisible?.(true);
    if (f.c8_fort) { this.fortDoor.open(true); this.lever.rotation.z = 1.0; }
    this.cisternY?.(f.c8_fort ? 0 : (f.c8_pump || 0));   // (PUZZLES phase 2: the cistern as the pump left it; drained once the door opened)
    // (MIDDLE-VARIETY: the depot's door stuck ajar on its bar; a squeeze cut off by a load is not half done)
    this.squeeze = null;
    if (f.c8_depot) this.depotDoor.open(true);
    else { this.depotDoor.close(); if (f.c8_gap) this.depotDoor.ajar(GAP, true); }
    this.finishMarch();
    // a save during Zoé's run resumes before it
    if (f.c8_zoeStart && !f.c8_zoeDone) { f.c8_zoeStart = false; for (const p of FARMS) f['c8_' + p.id] = false; }
  }
  objective() {
    const f = this.f;
    if (!f.c8_started) return '';
    { const lo = this.ev.objective(); if (lo) return lo; }   // (CAMPAIGN-6: the board, the lane, the gate, the boarding)
    if (f.c8_vesk) return this.goal('c8_obj_ship');
    if (f.c8_relay) return this.goal('c8_obj_control');
    if (f.c8_zoeStart) { const n = this.farmsDone(); return n >= 3 ? this.goal('c8_obj_lighthouse') : this.goal('c8_obj_farms', { n }); }
    if (this.townDone()) return this.goal('c8_obj_zoe');
    // (OBJ-HEAD-613 O1: the headline names the first thing to do, Gilbert, and is his step until he is asked; then what is left)
    if (f.c8_home) return (this.oh ? (f.c8_gilbert ? this.goal('oh_c8_town') + this.sub(true, 'c8_sub_gilbert') : this.goal('oh_c8_gil')) : this.goal('c8_obj_shelters') + this.sub(!!f.c8_gilbert, 'c8_sub_gilbert')) + (f.c8_gilbert ? this.sub(!!f.c8_fort, PX612 && this.pumpStep() ? 'c8_sub_pump' : 'c8_sub_fort', { n: f.c8_pump || 0 }) + this.sub(!!f.c8_depot, f.c8_gap && !f.c8_depot ? 'c8_sub_bar' : 'c8_sub_depot') : '') + this.sub(!!f.c8_mira, 'c8_sub_mira') + this.sub(!!f.c8_pippa, 'c8_sub_pippa');
    return this.goal('c8_obj_home');
  }
  items() { return this.f.c8_mira ? [{ id: 'valvekey', icon: 'key' }] : []; }
  // FLOW-613 wave 3: the depot's gap, known (he has looked), has its own Hint while he is nearer it than the fortress's
  // lever (or the fortress is done); its timed line is this hint's solution, so the generic hint never borrows it for
  // the fortress's step (hintNudges)
  hint() {
    if (FLOW1512) { const lh = this.ev.hint1512?.(); if (lh) return lh; }   // (FLOW-1512: the lane's culvert cock, laneline.js)
    if (FLOW613F) return this.rowHint();
    const f = this.f, h = this.game.hero;
    if (!FLOW613C || !this.isCur() || !f.c8_gap || f.c8_depot || this.squeeze || !this.outdoors()) return null;
    const p = DEPOT_F.at(1.9, 0), d = Math.hypot(h.pos.x - p.x, h.pos.z - p.z), dl = Math.hypot(h.pos.x - FORT.lever.x, h.pos.z - FORT.lever.z);
    if (!f.c8_fort && dl < d) return null;
    return { id: 'c8:gap', dir: 'h613_c8_gap_dir', place: 'h613_c8_gap_pl', sol: 'c8_nudge_kids', mark: null };
  }
  get hintNudges() { return FLOW613C ? (FLOW613F ? ['c8gap', 'c8pump'] : ['c8gap']) : []; }
  // FLOW-613 wave 6 (the owner, 11.12): the town's open tasks (Gilbert, the fortress, the depot, Mira, Pippa) and, as Zoé,
  // the three farms are done in any order: each has its own Hint (a reason, the place and its mark, the action), and the
  // journal helps with the task he is at or asked about (hint613.js pickRow; "Other task" goes round the rest). The
  // depot's gap keeps wave 3's lines and no mark (marking Lulu would give the answer). ?flow613e=old: wave 3's hint
  rowHint() {
    const f = this.f, g = this.game, W = this.W, H = this.story.h613;
    if (!H || !this.isCur() || !f.c8_started || this.ev.objective()) return null;
    const K = { k: g.hud?.key?.('interact') ?? 'E' }, B = { ball: g.hud?.key?.('ball') ?? 'F' };
    const at = (p) => (p && Number.isFinite(p.x) ? { x: p.x, z: p.z } : null);
    const who = (id, fb) => { const n = this.npc(id); return at(n?.present ? n.pos : fb); };
    const rows = [];
    if (f.c8_zoeStart && !f.c8_zoeDone) {
      if (this.farmsDone() >= 3) return null;
      FARMS.forEach((p, i) => { if (!f['c8_' + p.id]) { const q = who(p.id, p); rows.push({ key: p.id, id: 'c8:' + p.id, task: 'n_' + p.id, dir: 'h613_c8_farm_dir', place: 'h613_c8_farm' + (i + 1) + '_pl', sol: ['h613_c8_farm_sol', { name: t('n_' + p.id), ...K }], mark: q, at: q }); } });
      return H.pickRow('c8farms', rows);
    }
    if (!f.c8_home || this.townDone()) return null;
    if (!f.c8_gilbert) { const q = who('gilbert'); rows.push({ key: 'gil', id: 'c8:gil', task: 'c8_sub_gilbert', dir: 'h613_c8_gil_dir', place: 'h613_c8_gil_pl', sol: ['h613_c8_gil_sol', K], mark: q, at: q }); }
    else {
      if (!f.c8_fort) {
        const st = !f.c8_dry ? 'lever' : this.pumpStep() ? 'pump' : 'full', m = at(st === 'pump' ? this.pumpAt : FORT.lever);
        rows.push({ key: 'fort', id: 'c8:fort:' + st, task: PX612 && this.pumpStep() ? ['c8_sub_pump', { n: f.c8_pump || 0 }] : 'c8_sub_fort', dir: 'h613_c8_' + st + '_dir', place: st === 'pump' ? 'h613_c8_pump_pl' : 'h613_c8_lever_pl', sol: ['h613_c8_' + st + '_sol', K], mark: m, at: at(FORT.lever) });
      }
      if (!f.c8_depot && !this.squeeze) {
        const d = at(DEPOT_F.at(1.9, 0));
        rows.push(f.c8_gap ? { key: 'depot', id: 'c8:gap', task: 'c8_sub_bar', dir: 'h613_c8_gap_dir', place: 'h613_c8_gap_pl', sol: 'c8_nudge_kids', mark: null, at: d }
          : { key: 'depot', id: 'c8:wheel', task: 'c8_sub_depot', dir: 'h613_c8_wheel_dir', place: 'h613_c8_wheel_pl', sol: ['h613_c8_wheel_sol', B], mark: at(this.wheelSpot) || d, at: d });
      }
    }
    if (!f.c8_mira) { const door = at(W.houses?.find((x) => x.id === 'water')?.door); rows.push({ key: 'mira', id: 'c8:mira', task: 'c8_sub_mira', dir: 'h613_c8_mira_dir', place: 'h613_c8_mira_pl', sol: ['h613_c8_mira_sol', K], mark: g.room?.id === 'office' ? null : door, at: door, rooms: ['office'] }); }
    if (!f.c8_pippa) { const q = who('pippa', W.stall); rows.push({ key: 'pippa', id: 'c8:pippa', task: 'c8_sub_pippa', dir: 'h613_c8_pippa_dir', place: 'h613_c8_pippa_pl', sol: ['h613_c8_pippa_sol', K], mark: q, at: q }); }
    return H.pickRow('c8town', rows, null, f.c8_gilbert ? null : 'gil');   // (wave 6f: Gilbert first, as the headline says, unless he is at another task)
  }
  markers() {
    { const lm = this.ev.markers(); if (lm) return lm; }   // (CAMPAIGN-6)
    const sp = this.W.spaceport;
    if (this.isCur() && this.f.c8_vesk) return sp ? [{ x: sp.pad.x, z: sp.pad.z, kind: 'star', color: '#ffcf4a', r: 7, edge: true }] : [];
    return PX612 && this.isCur() ? this.stepStars() : [];
  }
  // PX-612 #1: the objective's star follows the step, read in objective()'s order (the lane's own steps are laneline.js's,
  // asked first): from the plateau home to Zoé at her door; then each open row of "Get the town to safety" (Gilbert, the
  // cistern's lever, the hand pump once it is found dry, the depot's wheel, the children for its bar, Mira's office,
  // Pippa); Zoé at home; as Zoé, each farmer not yet told, then the lighthouse; the station's control room. A star stands
  // on the thing E is pressed on (a person, the lever, the pump, the wheel's door); a person in a room, or a room's own
  // business, on that room's street door unless he is in it. Every frame: nothing built, people read only when present.
  pumpStep() { const f = this.f; return !!f.c8_dry && !f.c8_fort && (f.c8_pump || 0) < 3; }
  stepStars() {
    const f = this.f, g = this.game, W = this.W, m = [];
    if (!f.c8_started) return m;
    const star = (p, label) => { const s = this.star(p); if (s) { if (label) s.label = t(label); m.push(s); } };
    const room = g.room?.id ?? null;
    const doorOf = (id) => W.houses?.find((x) => x.id === id)?.door;
    const person = (id, label, roomId, door) => {
      if (roomId && room !== roomId) return star(door, label);   // (in his room: its street door)
      const n = this.npc(id);
      if (n?.present) star(n.pos, label);
    };
    // (Zoé: on her at the door, or in the house while he is in it; else on the house's door)
    const home = () => { const z = this.npc('zoe'); if (z?.present && (room === 'house' || (!room && !f.c8_home))) star(z.pos, 'n_zoe'); else if (!room) star(doorOf('twinsen'), 'c8_mk_home'); };
    if (f.c8_relay) { if (room !== 'control') star(W.station?.control?.door, 'c8_mk_control'); return m; }
    if (f.c8_zoeStart) {
      if (this.farmsDone() < 3) { for (const p of FARMS) if (!f['c8_' + p.id]) { const n = this.npc(p.id); if (n?.present) star(n.pos, 'n_' + p.id); } }
      else star(GATHER, 'c8_mk_lighthouse');
      return m;
    }
    if (this.townDone() || !f.c8_home) { home(); return m; }
    if (room && room !== 'office') return m;   // (indoors elsewhere: the map's stars are the street's)
    if (!f.c8_gilbert) person('gilbert', 'n_gilbert');
    else {
      if (!f.c8_fort) { if (this.pumpStep() && this.pumpAt) star(this.pumpAt, 'c8_mk_pump'); else star(FORT.lever, 'c8_mk_lever'); }
      if (!f.c8_depot && !this.squeeze) {
        if (f.c8_gap) person('lulu', 'n_lulu');
        else star(DEPOT_F.at(1.9, 0), 'c8_mk_depot');
      }
    }
    if (!f.c8_mira) person('mira', 'n_mira', 'office', doorOf('water'));
    if (!f.c8_pippa) person('pippa', 'n_pippa');
    return m;
  }
  // PX-612 #1: Zoé and Arthur wait just outside their front door (beside it, the doorway clear) until he is home; then
  // they go in through it (Story.walkOn's `via`) to their places in the house
  homeSpot(id) {
    const f = this.f, W = this.W, H = W.houses?.find((x) => x.id === 'twinsen'), R = this.game.rooms?.house;
    if (!H) return undefined;
    const ox = H.door.x - H.x, oz = H.door.z - H.z, l = Math.hypot(ox, oz) || 1, o = { x: ox / l, z: oz / l }, sd = { x: o.z, z: -o.x };
    if (f.c8_home) { const p = R?.npcSpots?.[id]; return p ? { ...p, via: { x: H.door.x + o.x * 0.5, z: H.door.z + o.z * 0.5 } } : undefined; }
    const [out, side] = HOME_AT[id];
    return { x: H.door.x + o.x * out + sd.x * side, z: H.door.z + o.z * out + sd.z * side, a: Math.atan2(o.x, o.z) + (id === 'arthur' ? 0.5 : 0.25) };
  }
  journal() {
    const f = this.f;
    return [
      { key: 'c8_j_home', done: !!f.c8_home },
      { key: f.c8_gap ? 'c8_j_shelters2' : 'c8_j_shelters', done: this.townDone() },   // (MIDDLE-VARIETY: Lulu and the bar)
      { key: 'c8_j_farms', done: !!f.c8_zoeDone },
      { key: 'c8_j_relay', done: !!f.c8_relay },
      { key: 'c8_j_vesk', done: !!f.c8_vesk },
    ].filter((l) => l.done).concat(this.ev.journal());   // (G1-NARR: what has happened, in the past tense; the step ahead is the objective)
  }
  // CAMPAIGN-6: the lane's people are spoken to before the town's own stories (index.js talkRest)
  talkFirst(npc) { return this.ev.talkFirst(npc); }
}

// Chapter 10 — "Baldino's Network" (all five islands).
//
// The council's order is paper; the shaft opens only on a code sent from every station at once. Baldino has
// built five relays, each powered by what is already there and each held by a friend: the water mains under
// Citadel (Mira, in FunFrock's valve room: two marks on every gauge), the lighthouse transmitter (Zoé holds the
// frequency, Arthur reads the needle, and gets to say "station ready"), Baldino's old mill on Zeelich (Oku;
// ride his sack hoist up with the sails turning, stall the shaft with a pulse, set the relay: millhoist.js), the bore vent on Desert Island (Ilka and Dallan; project drones
// come for the relay), and Sefa's dome on the Hamalayi (Pim holds the big mirror's chain; ice mites on the
// ridge). Hesk's glider flies Twinsen between Twinsun's regions (Citadel, Desert Island, the Hamalayi), in any
// order; between Zeelich and Twinsun he takes the spaceship, Zeelich Spaceport ⇄ Citadel Spaceport (travel.js: the
// planets are joined by spaceship only, PLANET-1). With all five lamps lit, Baldino takes a ship to Citadel and waits
// at the station in the old fort, by the bore's collar: the top of the shaft through Twinsun's shell (SHAFT-CITADEL, the
// user's decision of 2.11.2026). His code box on the project's own code line sends the code; every friend holds for a
// minute; the blast doors over the collar open → chapter 11.
import * as THREE from 'three';
import { ChapterBase } from './base.js';
import { VALVE_EFFECT, buildGlider, buildRelay } from '../valveroom.js';
import { SHAFT_TOP } from '../island.js';
import { storyJourney } from '../travelfilm.js';
import { NetThread } from './netline.js';
import { V2212 } from '../vehicles2212.js';
import { NetB8 } from './balances.js';   // (EXP-3: Tessa's B-8 on the valve room's relay, the expanded campaign only)
import { MillHoist } from './millhoist.js';   // (#27 PACE: Oku's sack hoist, the old mill's second way up)
import '../text/ch10.js';
import '../text/stuck190.js';
import { PX612 } from '../px612.js';   // (PX-612 #2: the lighthouse's one order)
import { CP16 } from '../ch1416polish.js';   // (CH1416-POLISH: the water office's hatch; the two stations' lasting signs)
import { glowSprite } from '../interiors.js';
import { t } from '../i18n.js';   // (OBJ-HEAD-613 O6: the nearest station's name in the headline)
import { FLOW613, FLOW613E, FLOW613F, FLOW1612 } from '../hint613.js';   // (FLOW-613: the five stations in any order: no station picked for him)
import { TEXT613 } from '../text613.js';   // (TEXT-613: the plan's question moved; ?text613=old as before)
import { openCloseup, CLOSEUP_W3 } from '../closeup613.js';   // (CLOSEUP-613 wave 3: the valve room and the lamp room enlarged; ?closeup613w3=old: a prompt each)
import { paintWheel, CTRL_W1 } from '../closeup613w1.js';
import { gaugeCanvas } from '../closeup613w3.js';
import { dialFaceCanvas } from '../dials613.js';
import { NETTWO, BY_RADIO } from '../nettwo2412.js';   // (NETTWO-2412: two stations his, three by radio; ?nettwo=old: five)
import { PLACES164 } from '../places164.js';   // (PLACES-164 §5: Arthur's slip of Zoé's marks; the signal by the dials)
import { CRITIC } from '../critic2412.js';
// GUARDWALK-2212 (row 430): Dallan's guard at the bore walks all the way back to his cabin, also when the clone and the sentry
// fall first and the station is done meanwhile (he was gone from one frame to the next). ?guardwalk2212=old: as before
const GUARDWALK = typeof location === 'undefined' || !/[?&]guardwalk2212=old\b/.test(location.search);

const STATIONS = ['mill', 'valves', 'light', 'bore', 'dome'];
// PLACES-164 §15 (the owner's brief): each station, as it joins, answers with a sound of its own place already heard
// there: the valve room's pressure let off, the transmitter catching, the mill's gears, the bore's air, the dome's chain
// drawn tight (one short sound, no speech; the toast is the board's movement). When the code goes out, the station that
// joined last answers first. ?places164=old: as before
const NET_SND = { valves: 'tSteam', light: 'radio', mill: 'gearClack', bore: 'gust', dome: 'ropeCreak' };
// (the lighthouse dials: 0 sun · 1 wave · 2 star) PX-612 #2: sun, wave, star, chapter 3's order, from its lamp room's own
// dials; before, star, sun, wave ("my old warning with the star moved to the front"), still taken from a save whose Zoé
// said so (c10_zoeAsk without px612_ask). The dials start on wave, star, sun (chapter 3's start), never already right
const LIGHT_CODE = PX612 ? [0, 1, 2] : [2, 0, 1];
const LIGHT_OLD = [2, 0, 1];
const LIGHT_START = PX612 ? [1, 2, 0] : [0, 1, 2];
const CITADEL_LANDING = { x: -58, z: -60 };
const LIGHTHOUSE_DOOR = { x: -107.5, z: 94.2 };
// The lamp room's cast (GATE-FIX B-1). People are solid since SOLID-NPC (0.37.0), and the room is a ring round the lens:
// from the stair top the only way to the dial bank is round the west side, between the lens and the keeper's desk and
// microphone, a gap one person wide. Zoé (at the microphone) and Arthur (beside her) used to stand in it, so the dials
// could not be reached. Now they wait on the east side by the stair top, against the low rim, where the hero comes up
// ("There you are"), and watch the transmitter across the stair well: Arthur has the needle in view past the lens,
// Zoé holds the frequency beside him, and the relay lights up beside the stairs. All three stand clear of the way
// round, of the stair top and of the stairs down (tests/chapter10.mjs walks to each dial). Degrees round the room
// as interiors.js buildLightTop (0 = +z, 90 = +x), metres from the lens.
const LIGHT_CAST = { zoe: [64, 2.3], arthur: [86, 2.45], relay: [108, 2.6] };
// SHAFT-CITADEL: at the bore in the station's yard, south of the collar (2.85 m round; the deck runs to 4.8 m): Baldino's
// code box on the project's code line, and Baldino beside it, facing it
const CODE_BOX = { x: SHAFT_TOP.x, z: SHAFT_TOP.z + 3.6 };
const BAL_AT_SHAFT = { x: SHAFT_TOP.x - 1.6, z: SHAFT_TOP.z + 4.4, a: Math.atan2(1.6, -0.8) };
const REGION_OF = { zeelich: 'zeelich', workshop: 'zeelich', upper: 'zeelich', council: 'zeelich', archive: 'zeelich', desert: 'desert', condA: 'desert', condB: 'desert', hamalayi: 'hamalayi', obsv: 'hamalayi' };

const HALLREAD = !/^(old|.*\bold-hall\b.*)$/.test(typeof location === 'undefined' ? '' : (/[?&]stutter2212=([\w,-]+)/.exec(location.search)?.[1] || ''));   // (STUTTER-2212: place() reads an area only for those who stand in it; `old-hall`: as before)
export class Network extends ChapterBase {
  // CAMPAIGN-8 (wave 6): the friends seen taking their stations over, the knocking turned to four (story/netline.js)
  get thread() { return (this.story._nw ||= new NetThread(this)); }
  get light() { return { code: LIGHT_CODE, start: LIGHT_START, old: LIGHT_OLD }; }   // (PX-612 #2: the lamp room's dials, for the tests' player)
  get b8() { return (this.story._b8 ||= new NetB8(this)); }
  get hoist() { return (this.story._hoist ||= new MillHoist(this)); }
  codeBoxAt() { return CODE_BOX; }
  get R() { return this.game.rooms; }
  get Z() { return this.R.zeelich; }
  get D() { return this.R.desert; }
  get M() { return this.R.hamalayi; }
  room() { return this.game.room?.id; }
  region() { return REGION_OF[this.room()] || 'citadel'; }
  // (NETTWO-2412: the bore and the dome are his; the other three light their own: netline.js calls. A save that heard the
  //  plan before this keeps its five)
  get two() { return NETTWO && !!this.f.nw_two; }
  mine(s) { return !(this.two && BY_RADIO.includes(s)); }
  done() { return STATIONS.filter((s) => this.f['c10_' + s]).length; }
  boreDrones() { return this.game.enemies.filter((e) => /^ndrone/.test(e.def?.id || '')); }
  // the bore fight, wave 2: Vesk's guards out of the cabins (the clone and the Grobo guard) and the sentry at the gate
  // (the Grobo guard is left out once Dallan has stood him down: STAND-DOWN, update)
  boreGuards() { return this.game.enemies.filter((e) => /^(nclone|nguard|nsentry)$/.test(e.def?.id || '') && !(e.def.id === 'nguard' && this.f.c10_guardDown && !this.guardLeaving)); }
  boreFoes() { return [...this.boreDrones(), ...this.boreGuards()]; }
  ridgeMites() { return this.game.enemies.filter((e) => /^nmite|^ncrawler/.test(e.def?.id || '')); }

  // where Hesk's glider comes down in each of Twinsun's regions, and where Hesk waits beside it (the glider never
  // goes to Zeelich: on Zeelich, landing() is where the spaceship sets him down)
  landing(r) {
    const Z = this.Z, D = this.D, M = this.M;
    switch (r) {
      case 'zeelich': return Z.spaceport?.landing || Z.dock;
      case 'desert': return D.netArrive ? { ...D.netArrive } : { x: D.dock.x + 28, z: D.dock.z, a: Math.PI / 2 }; // (past the pier: DESERT-1812 D0, the room's R.netArrive, from its landing)
      // (REV-HAM: outside the gate, facing it, west of the glider's wing on the monks' slope (decorate). It was inside the
      //  yard, where chapter 6 left the villagers: he came down under the glider's wing among Yorna, Hesk and Lhar's
      //  elder, the Follow camera held at 3 m for the first 13 s, and Pim stood inside the fuselage)
      case 'hamalayi': { const gt = M.monastery.gate; return { x: gt.x - 1.4, z: gt.z + 2.8, a: 2.68 }; }   // (3 m clear of the wing's tip, turned to the gate: the view behind him away from the glider)
      default: return { x: CITADEL_LANDING.x, z: CITADEL_LANDING.z, a: Math.PI };
    }
  }
  // the lamp room's spots (LIGHT_CAST), facing the dial bank's middle (the needle)
  lightSpot(id) {
    const L = this.R.lighttop; if (!L) return undefined;
    const c = L.group.position, [deg, r] = LIGHT_CAST[id], ph = (deg * Math.PI) / 180;
    const x = c.x + Math.sin(ph) * r, z = c.z + Math.cos(ph) * r, n = L.searches?.find((s) => s.id === 'dial2') ?? c;
    return { x, z, a: id === 'relay' ? ph : Math.atan2(n.x - x, n.z - z) };
  }
  heskSpot(r) { if (r === 'zeelich') return null; const l = this.landing(r), x = l.x + Math.cos(l.a) * 1.8, z = l.z - Math.sin(l.a) * 1.8; return { x, z, a: Math.atan2(l.x - x, l.z - z) }; }

  // ---------------------------------------------------------------- props: gliders at the landings, relays
  decorate() {
    const g = this.game, Z = this.Z, D = this.D, M = this.M;
    this.gliders ??= []; this.relays ??= {};
    const put = (obj, parent, x, y, z, ry) => { obj.position.set(x - parent.position.x, y - parent.position.y, z - parent.position.z); obj.rotation.y = ry; obj.visible = false; parent.add(obj); return obj; };
    const gy = (x, z) => g.physics.groundAt(x, z);
    // (each remembered by its region with its world place and heading: the glider films fly it, gliderSpot)
    const keep = (r, obj, x, z, a) => { this.gliders.push(obj); (this.gliderAt ??= {})[r] = { obj, x, z, a }; };
    // (Desert Island's: 2 m further toward the pier than it was, so the film's camera stands clear of the notice board
    //  north-east of the landing, which stood in front of it for a fifth of the take-off)
    if (D?.group && this.once('gl-desert')) { const l = this.landing('desert'); keep('desert', put(buildGlider(), D.group, l.x - 4, gy(l.x - 4, l.z - 7), l.z - 7, -Math.PI / 2), l.x - 4, l.z - 7, -Math.PI / 2); }
    // (CH1416-POLISH: the dome's answer light, a cyan glow on the dome's peak (a machine's glow, as the relays' lamps; no
    //  light of the pool), shown from the dome's station on: signs)
    if (CP16 && M?.group && M.observatory && this.once('dome-sign')) {
      const o = M.observatory, y = gy(o.x, o.z), grp = new THREE.Group();
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshBasicMaterial({ color: '#8af4ff', fog: false })); grp.add(core);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.5, 6), new THREE.MeshStandardMaterial({ color: '#4a4c54', roughness: 0.6, metalness: 0.5 })); mast.position.y = -0.9; grp.add(mast);
      // (follow-up 13.12: from Lhar's square, 84 m off at noon, the 3.4 m halo could not be picked out: a wider one and a bright heart)
      for (const [c, size, op] of [['#5ae8ff', 6.5, 0.85], ['#e8feff', 2.6, 1]]) { const halo = glowSprite(c, size, op); halo.material.fog = false; grp.add(halo); }
      this.domeSign = put(grp, M.group, o.x, y + 1.6, o.z, 0); this.signs();
    }
    // (Citadel's: 7 m south of the landing, its nose to the south (a little west, clear of the bush at its east side),
    //  so the film's take-off runs down the open field: it stood 5 m east, nose to the north-east, and ran north behind
    //  the pine by the landing and the rock shelf above)
    if (g.world?.root && this.once('gl-citadel')) { const l = CITADEL_LANDING, x = l.x, z = l.z - 7; keep('citadel', put(buildGlider(), g.world.root, x, g.world.H(x, z), z, 3.3), x, z, 3.3); }
    // (the Hamalayi's: on the monks' slope east of the gate, nose south over the drop to Lhar as chapter 7's take-off
    //  (observatory.js SLOPE), 1.3 m further east and 0.8 m further south than that spot, so its body and tailplane
    //  clear the gate's signpost (the gate + (4.5, 1.5)) and its wing the sign's arms. It stood inside the yard, on the
    //  villagers' spots (REV-HAM), and before that 6 m east of the landing across the yard's east wall, wings through it)
    if (M?.group && this.once('gl-hamalayi')) { const gt = M.monastery.gate, x = gt.x + 6.3, z = gt.z + 3.8; keep('hamalayi', put(buildGlider(), M.group, x, gy(x, z), z, 0), x, z, 0); }
    // relays: one at each station
    const mt = Z?.millTop;
    if (mt && !this.relays.mill) this.relays.mill = put(buildRelay(), Z.group, mt.x + 0.5, mt.y - 0.05, mt.z + 0.3, 0);
    if (mt) this.hoist.build();   // (#27: the sack hoist's jib and sling, shown from this chapter on)
    const V = this.R.valves;
    if (V && !this.relays.valves) this.relays.valves = put(buildRelay(), V.group, V.board.x + 2.8, 0, V.board.z - 0.5, 0);
    const L = this.R.lighttop;
    if (L && !this.relays.light) { const s = this.lightSpot('relay'); this.relays.light = put(buildRelay(), L.group, s.x, 0, s.z, s.a); }
    if (D?.bore && !this.relays.bore) this.relays.bore = put(buildRelay(), D.group, D.bore.x + 1.4, (D.bore.y ?? gy(D.bore.x, D.bore.z)), D.bore.z - 1.2, 0);
    const O = this.R.obsv;
    if (O?.telescope && !this.relays.dome) this.relays.dome = put(buildRelay(), O.group, O.telescope.x - 1.3, 0, O.telescope.z - 0.4, 0);
    // Baldino's code box at the shaft's collar (Citadel)
    if (g.world?.root && !this.codeBox) { this.codeBox = put(buildRelay(), g.world.root, CODE_BOX.x, gy(CODE_BOX.x, CODE_BOX.z), CODE_BOX.z, Math.PI); this.codeBox.userData.setOn?.(true); }
  }

  // ---------------------------------------------------------------- cast
  enemyDefs() {
    const out = [], D = this.D, M = this.M;
    // THE BORE FIGHT (DIFFICULTY: it was six at once on a small pad, the drones all round the relay from the first second).
    // Wave 1: the three patrol drones, coming in over the east fence one after another (the second 8 s after the first,
    // the third 16 s, or at once when one falls: boreWant) and patrolling the ring round the bore from their own side.
    // Wave 2, once the drones are down (f.c10_boreW2: a heart and a flask, a breath, the save): Vesk's clone and Grobo
    // guard out of the two north cabins' doors, and the sentry at the gate (the old pad's six, in two groups).
    // The station is done when all of them are down.
    const live = (f) => this.isCur(f) && !!f.c10_boreRelay && !f.c10_bore;
    if (D?.bore) {
      // (DESERT-1812 D3: the compact post east of the rock gives its own ring, the drones' way in and the two doors: R.post.net)
      const b = D.bore, post = D.post, NT = post?.net, R = NT?.R ?? 7, ring = [0, 1, 2, 3, 4, 5].map((k) => { const a = (k / 6) * Math.PI * 2; return [b.x + Math.cos(a) * R, b.z + Math.sin(a) * R]; });
      // (the three come over the east fence, 3 m inside it; spread along it, never inside a cabin or the tank)
      const xe = Math.min(b.x + 14, (post?.x1 ?? b.x + 16) - 2.5);
      (NT ? NT.drones.map((p) => [p.x, p.z]) : [[xe, b.z - 1.0], [xe - 1.0, b.z - 7.0], [xe - 1.0, b.z + 9.0]]).forEach(([x, z], i) => {
        const P = i === 1 ? [...ring].reverse() : ring, wp = P.reduce((best, p, k) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(P[best][0] - x, P[best][1] - z) ? k : best), 0);
        out.push({ id: 'ndrone' + i, kind: 'drone', group: 'nbore', x, z, patrol: P, wp, when: (f) => live(f) && !f.c10_boreW2 && (this.boreWant ?? 1) > i });
      });
      // a Grobo guard of Vesk's and a clone come out of the two north cabins (doors on the pad's side, 1 m clear of them)
      const face = (x, z) => Math.atan2(b.x - x, b.z - z);
      const cl = NT ? { ...NT.clone } : { x: b.x - 5.4, z: b.z - 9.3 }, gd = NT ? { ...NT.guard } : { x: b.x + 10.1, z: b.z - 9.4 };
      out.push({ id: 'nclone', kind: 'fclone', group: 'nbore', x: cl.x, z: cl.z, angle: face(cl.x, cl.z), hp: 4, armour: 1, when: (f) => live(f) && !!f.c10_boreW2 });
      // (STAND-DOWN: the guard is a man of Dallan's old roster. When he comes out, Dallan, at the bore, orders him to stand
      //  down under the council's order, and he walks back to his cabin: the clone and the sentry are FunFrock's machines,
      //  reactivated by the project, and they keep to their old orders. Once he is gone he stays gone, after a load too.)
      out.push({ id: 'nguard', kind: 'guardG', group: 'nbore', x: gd.x, z: gd.z, angle: face(gd.x, gd.z), when: (f) => (live(f) && !!f.c10_boreW2 && (this.boreWant ?? 2) > 1 && (!f.c10_guardDown || !!this.guardLeaving)) || (GUARDWALK && this.isCur(f) && !!f.c10_guardDown && !!this.guardLeaving) });   // (GUARDWALK-2212: his walk back is finished, also when the two machines fall before he is in)
    }
    if (D?.bore && D.post) {
      // the sentry automaton at the post's gate: the last of the second wave (it keeps its post: it comes at him when he walks to it)
      const gt = D.post.gate;
      out.push({ id: 'nsentry', kind: 'sentry', x: gt.x + 1.5, z: gt.z + 2.5, angle: 0, group: 'npost', when: (f) => live(f) && !!f.c10_boreW2 });
    }
    if (M?.observatory) {
      const d = M.observatory.door, g = M.monastery.gate;
      // on the open ridge: a crystal crawler on its own, then two mites near the dome's door
      out.push({ id: 'ncrawler', kind: 'crawler', x: g.x + (d.x - g.x) * 0.5, z: g.z + (d.z - g.z) * 0.5, group: 'nridge', when: (f) => this.isCur(f) && !!f.c10_pim && !f.c10_dome });
      // (SPELLS-UNIQUE-2112: crystal-shelled, as chapter 4's: a later use of the lightning; the gust still pushes them)
      [0.86, 0.9].forEach((t, i) => out.push({ id: 'nmite' + i, kind: 'mite', shell: true, x: g.x + (d.x - g.x) * t + (i ? 2 : -2), z: g.z + (d.z - g.z) * t, group: 'nridge2', when: (f) => this.isCur(f) && !!f.c10_pim && !f.c10_dome }));
    }
    return out;
  }
  place(id) {
    const f = this.f, R = this.R;
    if (!this.reached()) return undefined;
    { const dp = this.story.df?.place(id); if (dp !== undefined) return dp; }   // (DINOFLY-206: Baldino with the harness in the garden; ?dinofly206=1 only)
    if (id === 'vesk' || id === 'doran') return null;
    { const tp = this.thread.place(id); if (tp !== undefined) return tp; }
    if (!['baldino', 'hesk', 'oku', 'mira', 'zoe', 'arthur', 'ilka', 'dallan', 'pim'].includes(id)) return undefined;
    // (LAZY-REGIONS: the area is read only for this chapter's own cast: an NPC whose spot is in an area not built
    //  yet waits for it, Story.refreshCast)
    // (all five lit: he has taken a ship to Citadel and waits at the shaft's collar in the station's yard, through the
    //  next two chapters too)
    if (id === 'baldino' && this.done() >= 5) return { ...BAL_AT_SHAFT };
    // (STUTTER-2212: Zeelich only for its own three: Zoé and Arthur in the lamp room, Mira in the valve room, Ilka and Dallan
    //  at the bore and Pim in the dome waited hidden for it after a load in the chapters past this one)
    const Z = HALLREAD && !['baldino', 'hesk', 'oku'].includes(id) ? {} : this.Z, D = id === 'ilka' || id === 'dallan' ? this.D : null;
    if (!Z) return undefined;
    switch (id) {
      case 'baldino':
        return R.workshop?.npcSpots?.baldino ?? Z.npcSpots.baldinoOut;
      case 'hesk': return f.c10_started ? this.heskSpot(this.region()) : null;
      case 'oku': return f.c10_okuAsk ? { x: Z.millTop.x + 2.2, z: Z.millTop.z + 3.0, a: Math.PI } : Z.npcSpots.esmer2;
      // (STUCK-237, the tester 30.11: she was cast in the valve room from her first word on, and the only way down is with
      //  her: left before the valves were set, he found no Mira and no door. Down there while he is, or once the valves are
      //  set; until then in the office, where asking her takes him down again)
      case 'mira': return f.c10_miraAsk && R.valves && (f.c10_valves || this.room() === 'valves') ? { x: R.valves.spawn.x + 1.6, z: R.valves.spawn.z - 1.8, a: Math.PI * 0.75 } : undefined;
      case 'zoe': case 'arthur': return this.lightSpot(id);   // (the lamp room, by the stair top: LIGHT_CAST)
      case 'ilka': return D?.bore ? { x: D.bore.x - 2.6, z: D.bore.z + 2.4, a: 0.6 } : undefined;
      case 'dallan': return D?.bore ? { x: D.bore.x + 2.8, z: D.bore.z + 2.6, a: -0.6 } : undefined;
      // (up to the dome by its door, seen going: he vanished from the monastery's yard in front of Twinsen: story/index.js walkOn)
      case 'pim': return f.c10_pim && R.obsv ? { x: R.obsv.telescope.x - 1.0, z: R.obsv.telescope.z + 1.1, a: Math.PI * 0.8, via: (HALLREAD ? this.game.regions?.rooms_.hamalayi : this.game.regions?.built('hamalayi'))?.observatory?.door } : undefined;   // (the door if it is there: asked so, he does not wait for it)
      case 'vesk': case 'doran': return null;
    }
    return undefined;
  }

  begin() {
    const g = this.game, f = this.f;
    g.world.station?.setSealed?.(true, true);   // (SHAFT-CITADEL: still shut since chapter 3; the code below opens it)
    g.hero.swapBody?.('twinsen'); g.hero.hasBall = true; g.hero.disguised = false;
    this.thread.begin();
    if (this.R.workshop) g.enterRoom('workshop', null, true); else g.enterRoom('zeelich', this.Z.workshopDoor, true);
    this.story.refreshCast({ walk: true });
    // (Twinsen got Baldino's test pair talking in chapter 3: he remembers it)
    this.plan(true);
  }
  // Baldino's plan, the pulse tool and Hesk's call. Played as the chapter opens; if a load or a closed game cut it short
  // (the chapter saves as it opens: STUCK-218), talking to Baldino plays it again, so the relays are never out of reach
  plan(first) {
    const g = this.game, f = this.f;
    // (NETTWO-2412: his isolator comes over on Baldino's own ship: no Mill Lane on the way)
    if (NETTWO && !f.c10_started) { f.nw_two = true; f.nw_irsa = 'past'; this.thread.push(); }
    const two = this.two;
    // (TEXT-613: Twinsen's question, "How do I reach all five?", just before its answer, "The way is already here. Listen.":
    //  the pulse tool and the side errands first. ?text613=old: his summary right after the plan, as before)
    const ask = [['hero', two ? 'nt_tw_two' : 'c10_tw_b1']];
    this.chain([...(first ? [['narrator', this.story.inCampaign('throttle') ? 'c10_narr_exp' : 'c10_narr']] : []), ['baldino', 'c10_bal_1'], ['baldino', 'c10_bal_2'], ['baldino', 'c10_bal_3'], ...(two ? [['baldino', 'nt_bal_split']] : []), ...(f.w_pair ? [['baldino', 'c10_bal_pair']] : []), ...(TEXT613 ? [] : ask), ['baldino', 'c10_bal_pulse1'], ['baldino', 'c10_bal_pulse2'], ...(this.thread.on && !two ? [['baldino', 'nw_bal_iso'], ['baldino', 'nw_bal_iso2']] : []), ...(this.b8.has() && !two ? [['baldino', 'nwb_bal']] : []), ...(this.story.df?.openLines() || []), ...(TEXT613 ? ask : []), ['baldino', 'c10_bal_4'], ['heskradio', 'c10_hesk_1']], () => {
      if (f.c10_started) return;
      f.c10_started = true; f.c10_pulse = true;
      g.hero.hasPulse = true;
      this.story.refreshCast({ walk: true }); g.updateObjective(); g.save(false);
      g.found('pulse', 'it_pulse', () => g.hud.toast('c10_toast_pulse', { k: g.hud.kref('weapons') }));   // (the relays: the objective panel names them)
    });
  }

  // ---------------------------------------------------------------- moving about
  doors() {
    if (!this.isCur()) return [];
    const out = [];
    const RG = this.game.regions, Z = RG.built('zeelich'), M = RG.built('hamalayi');   // (doors in an area: once it is built)
    if (Z) out.push({ region: 'zeelich', x: Z.workshopDoor.x, z: Z.workshopDoor.z, r: 0.9, room: 'workshop' });
    out.push(...this.story.townDoors());
    if (RG.has('lighttop')) out.push({ x: LIGHTHOUSE_DOOR.x, z: LIGHTHOUSE_DOOR.z, r: 1.0, room: 'lighttop' });
    if (M?.observatory && RG.has('obsv')) out.push({ region: 'hamalayi', x: M.observatory.door.x, z: M.observatory.door.z, r: 1.0, room: 'obsv' });
    return out;
  }
  exitTo(to) {
    const R = this.R;
    if (!this.isCur()) return null;
    if (to === 'outdoor-lighthouse') return { x: LIGHTHOUSE_DOOR.x, z: LIGHTHOUSE_DOOR.z + 2.2, a: 0 };
    // (CH1416-POLISH: up beside the hatch he went down by; before, at the office's street door)
    if (to === 'valves-out') return { room: 'office', ...(CP16 && R.office.valveHatch ? R.office.valveHatch.out : R.office.spawn) };   // (R: the rooms, read only here)
    return null;
  }
  canExit(room) {
    if (!this.isCur()) return true;
    if (room.id === 'lighttop' && this.f.c10_zoeAsk && !this.f.c10_light && this.lightBusy) return false;
    return true;
  }
  // the parked glider of a region as a travel spot for the journey films (travelfilm.js: its id names it in travel's
  // vehicles, so the film flies its twin and hides it meanwhile; landing: where fly() sets him down)
  gliderSpot(r) {
    const G = this.gliderAt?.[r], T = this.game.travel;
    if (!G || !T) return null;
    const id = 'c10_glider_' + r;
    (T.vehicles ??= {})[id] = G.obj;
    return { id, region: r, mode: 'glider', x: G.x, z: G.z, a: G.a, landing: this.landing(r) };
  }
  // GLIDER-FILM (HANDOFF queue 4: the menu's flights were a plain fade): Hesk's glider seen taking off from where he
  // is and coming down at the other landing (storyJourney, as chapters 5 and 7 end); Hesk flies with him. Films off, or
  // a glider not there: the plain scene change as before. Hesk's word at the landing waits for the film (update).
  fly(dest) {
    const g = this.game, here = this.region(), hesk = this.npc('hesk');
    const from = ['citadel', 'desert', 'hamalayi'].includes(here) && (g.room?.id ?? 'citadel') === here ? this.gliderSpot(here) : null, to = from ? this.gliderSpot(dest) : null;
    const go = (then) => this.flyTo(dest, then);
    if (from && to) storyJourney(g, { from, to, mode: 'glider', aboard: [hesk], landWith: [hesk] }, go); else go();
  }
  // VEHICLES-2212: there is one glider in this chapter, Hesk's, at his landings; the field's own is away (story/index.js,
  // story/kesh.js). A flight picked at a field's board is flown with him: from where it stands to where he sets it down, so
  // no craft appears at an empty field or is gone as the film ends (travel.js travelTo). false: not now, the plain journey
  fieldFlight(p) {
    if (!V2212.twogliders || !this.isCur() || !this.f.c10_started || p.mode !== 'glider' || !this.gliderAt?.[this.region()]) return false;
    this.fly(p.region); return true;
  }
  flyTo(dest, then = null) {
    const g = this.game;
    g.startTransition(() => {
      const l = this.landing(dest);
      if (dest === 'citadel') {
        if (g.room) g.exitRoom(l, true);
        else { g.hero.pos.set(l.x, g.physics.groundAt(l.x, l.z), l.z); g.hero.angle = l.a; }
      } else g.enterRoom(dest, l, true);
      this.story.refreshCast({ walk: true });
      g.audio.play('door');
      this.landSay = true;   // (said once back in play: after the arrival film when there is one)
    }, null, then);
  }
  openFlights() {
    const g = this.game, f = this.f, here = this.region();
    // (Twinsun only: a glider doesn't cross to another planet)
    const of = { citadel: ['valves', 'light'], desert: ['bore'], hamalayi: ['dome'] };
    const items = ['citadel', 'desert', 'hamalayi'].map((r) => ({
      key: 'fly_' + r, id: r, disabled: r === here,
      note: r === here ? 'fly_here' : this.two && r === 'citadel' ? '' : of[r].every((s) => f['c10_' + s]) ? 'fly_done' : '',
    }));
    g.openMenu('fly_title', items, (it) => this.fly(it.id));
  }
  onEnterRoom() { if (this.isCur()) this.story.refreshCast({ walk: true }); this.setupRoom(); this.thread.onEnterRoom(); }
  // CH1416-POLISH: the water office's hatch to the valve room (interiors.js buildOffice) stands open from Mira's word on,
  // through this chapter; the room shuts it on every entry, so it is opened here (each frame he is in the office: a load,
  // a quiet scene change)
  // (STUTTER-2212: the office read only in it: asked elsewhere, a load anywhere in this chapter built it, 0.3 s of a frame)
  syncHatch() { if (HALLREAD && this.room() !== 'office') return; const H = this.R.office?.valveHatch; if (H && this.room() === 'office') H.setOpen(this.isCur() && !!this.f.c10_miraAsk); }
  onExitRoom() { if (this.isCur()) this.story.refreshCast({ walk: true }); }

  // ---------------------------------------------------------------- interaction
  interactables(consider, dist) {
    const g = this.game, f = this.f, r = this.room(), h = g.hero;
    if (!this.isCur() || !f.c10_started || this.thread.busy) return;
    this.thread.interactables(consider, dist);
    this.b8.interactables(consider, dist);
    if (r === 'zeelich') {
      const mt = this.Z.millTop;
      // (#27: still by the brake, or for a few seconds by a pulse at the gearbox; turning, the hoist's 'c10millspin' says why not)
      if ((f.c10_millBraked || this.hoist.stalled()) && !f.c10_mill && Math.abs(h.pos.y - mt.y) < 1.3) consider(dist(mt.x, mt.z), 1.8, { kind: 'c10mill', label: 'p_relay' });
      this.hoist.interactables(consider, dist);
    } else if (!r) {   // (Citadel, outdoors: Baldino's code box at the shaft's collar)
      if (this.done() >= 5 && !f.c10_done && !this.thread.on) consider(dist(CODE_BOX.x, CODE_BOX.z), 1.8, { kind: 'c10console', label: 'p_station' });   // (CAMPAIGN-8: the joint instead, netline.js)
    } else if (r === 'office' && f.c10_miraAsk && this.R.office?.valveHatch) {   // (CH1416-POLISH: the open hatch, the way down again)
      const H = this.R.office.valveHatch; consider(dist(H.x, H.z), 1.3, { kind: 'c10hatch', label: 'p_down' });
    } else if (r === 'valves' && f.c10_miraAsk && !f.c10_valves) {
      for (const v of this.R.valves.valves) consider(dist(v.x, v.z), 1.1, { kind: 'c10valve', valve: v, label: 'p_valve' });
    } else if (r === 'lighttop' && f.c10_zoeAsk && !f.c10_light) {
      for (const s of this.R.lighttop.searches || []) { const m = /^dial(\d)$/.exec(s.id); if (m) consider(dist(s.x, s.z), s.r + 0.2, { kind: 'c10dial', i: +m[1] - 1, label: 'p_dial' }); }
    } else if (r === 'desert' && f.c10_ilka && !f.c10_boreRelay) {
      const b = this.D.bore; consider(dist(b.x, b.z), 2.6, { kind: 'c10bore', label: 'p_relay' });
    } else if (r === 'obsv' && f.c10_pim && !f.c10_dome) {
      const T = this.R.obsv.telescope;
      if (f.c10_keeper && !f.c10_domeRelay) consider(dist(T.x, T.z), 2.0, { kind: 'c10domeRelay', label: 'p_relay' });
      if (f.c10_domeRelay) consider(dist(T.x, T.z), 2.0, { kind: 'c10scope', label: 'p_scope' });
    }
  }
  interact(it) {
    const g = this.game, f = this.f, h = g.hero, T = this.thread;
    if (T.interact(it)) return true;
    if (this.b8.interact(it)) return true;
    if (this.hoist.interact(it)) return true;
    switch (it.kind) {
      case 'c10mill':
        // (#27: a stall about to run out holds through the act, so the sails don't start under his hands)
        if (this.hoist.stalled()) this.hoist.stallT = Math.max(this.hoist.stallT, 2);
        h.act('use', 1.0, () => {
          this.hoist.stallT = 0;
          this.lightRelay('mill');
          this.Z.mills[0].setSpinning(true);
          // (PUZZLES phase 2: up with the hop-pack on his back, Oku has a word about it)
          this.chain([['narrator', 'c10_relay_mill'], ['oku', h.arms?.jetpackOn ? 'c10_oku_2hop' : 'c10_oku_2']], () => this.stationDone('mill'));
        }, 0.5);
        return true;
      case 'c10valve': {
        const v = it.valve;
        if (CLOSEUP_W3) { this.valvesCloseup(v.i); return true; }   // (CLOSEUP-613 wave 3: the four wheels and the gauges enlarged)
        h.act('use', 0.6, () => { if (this.turnValve(v)) this.valvesSet(); }, 0.3);
        return true;
      }
      case 'c10dial': {
        if (CLOSEUP_W3) { this.lightCloseup(it.i); return true; }   // (CLOSEUP-613 wave 3: the lamp room's three dials enlarged)
        h.act('use', 0.5, () => { const right = this.turnLightDial(it.i); if (right === 3) this.lightSet(it.i); else g.hud.toast(right === 2 ? 'c10_ar_close' : 'c10_ar_wrong'); }, 0.3);
        return true;
      }
      case 'c10bore':
        // (CAMPAIGN-8: the relay's steam is the relief wheel; Ilka takes the wheel as the drones come)
        if (T.on && f.nw_ilka !== 'past') {
          T.boreRelay(() => {
            f.c10_boreRelay = true; this.boreT = 0; this.boreWant = undefined;
            this.story.refreshCast({ walk: true }); g.audio.play('alert');
            this.chain([['hero', 'c10_drones']], () => { g.updateObjective(); g.save(false); });
          });
          return true;
        }
        h.act('use', 1.0, () => {
          f.c10_boreRelay = true; this.lightRelay('bore'); this.boreT = 0; this.boreWant = undefined;
          this.story.refreshCast({ walk: true }); g.audio.play('alert');
          this.chain([['narrator', 'c10_relay_bore'], ['hero', 'c10_drones']], () => { g.updateObjective(); g.save(false); });
        }, 0.5);
        return true;
      case 'c10domeRelay':
        h.act('use', 1.0, () => { f.c10_domeRelay = true; g.audio.play('chest'); const nw = T.on && f.nw_yorna !== 'past'; if (nw) T.domeRelay(); this.chain([['narrator', nw ? 'nw_relay_dome' : 'c10_relay_dome']], () => { g.updateObjective(); g.save(false); }); }, 0.5);
        return true;
      case 'c10scope':
        // (CAMPAIGN-8: the setting lever to SUNS by hand; Yorna takes it as he lets go)
        if (T.on && f.nw_yorna !== 'past') { T.domeScope(() => this.stationDone('dome')); return true; }
        f.c10_domeLit = true; g.audio.play('door'); g.camRig.shake(0.3); this.lightRelay('dome');
        this.chain([['narrator', 'c10_scope'], ['pim', 'c10_pim_2'], ['keeper', 'c10_keeper_2']], () => this.stationDone('dome'));
        return true;
      case 'c10console': this.sendCode(); return true;
      case 'c10hatch': g.audio.play('door'); g.startTransition(() => { g.enterRoom('valves', null, true); }); return true;   // (CH1416-POLISH)
    }
    return false;
  }
  // a valve wheel turned (the prompt's and the close-up's): open / shut, the gauges follow; true: all three on green
  turnValve(v) {
    const g = this.game, f = this.f;
    v.setOpen(!v.open); (f.c10_valveSet ||= {})[v.i] = v.open; g.audio.play(v.open ? 'valve' : 'valveShut'); this.thread.lastValve = v.i;
    const lv = this.gaugeLevels(); this.R.valves.gauges.set(lv);
    return lv.every((x) => x === 2);
  }
  // all three on green: (EXP-3: Oren trims the relay's share first; Tessa's B-8 set, the station goes on as below: NetB8)
  valvesSet() { if (this.b8.on()) this.b8.trim(() => this.valvesGreen()); else this.valvesGreen(); }
  // CLOSEUP-613 wave 3: the valve room enlarged (closeup613.js), opened from any wheel's prompt: the four wheels (open /
  // shut) and, beside them, the board's three gauges with their green marks. A turn changes the world at once (the wheel,
  // the needles, c10_valveSet); all three on green, the screen closes first and Mira takes the wheel in play, as before
  valvesCloseup(sel = 0) {
    const g = this.game, f = this.f, V = this.R.valves.valves;
    openCloseup(g, {
      title: 'cuw3_c14v_title', note: 'cuw3_c14v_note', ctrl: CTRL_W1, paint: paintWheel, steps: 2,
      angle: (val) => (val ? Math.PI / 2 : 0),
      parts: () => V.map((v, k) => ({ value: v.open ? 1 : 0, num: ['I', 'II', 'III', 'IV'][k], label: v.open ? 'c5_open' : 'c5_shut', lamp: v.open ? '#8ef08e' : null })),   // (I-IV as painted over the wheels)
      clues: () => this.gaugeLevels().map((lv, k) => ({ canvas: ((this._cuGauge ||= {})[lv] ||= gaugeCanvas(lv)), text: 'cuw3_g_' + k })),
      turn: (i) => {
        if (f.c10_valves) return { close: true };
        if (this.turnValve(V[i])) return { close: true, then: () => this.valvesSet() };
        return null;
      },
    }, sel);
  }
  // a lamp-room dial one step on (the prompt's and the close-up's): how many of the three are right now
  turnLightDial(i) {
    const g = this.game, f = this.f, d = this.R.lighttop.dials[i];
    d.set(d.value + 1); (f.c10_dials ||= [...LIGHT_START])[i] = d.value; g.audio.play('select');
    const oldOk = PX612 && f.c10_zoeAsk && !f.px612_ask;   // (PX-612 #2: she told this save the old order)
    const right = Math.max(f.c10_dials.filter((v, k) => v === LIGHT_CODE[k]).length, oldOk ? f.c10_dials.filter((v, k) => v === LIGHT_OLD[k]).length : 0);
    if (PLACES164) this.R.lighttop.transmitter?.setPartial?.(right);
    if (right === 3 && PX612 && f.c10_dials.every((v, k) => v === LIGHT_CODE[k])) f.px612_dial = true;   // (the order chapter 16's box then asks)
    return right;
  }
  // all three right: the transmitter on; (CAMPAIGN-8: Zoé reads the needle, Arthur says it from home, and she takes the
  // dial bank as he lets go)
  lightSet(i) {
    const T = this.thread;
    this.R.lighttop.transmitter?.setOn?.(true); this.lightRelay('light');
    if (T.on && T.arthurHome()) { T.busy = true; T.after(0.35, () => T.lightDone(i, () => this.stationDone('light'))); }
    else this.chain([['arthur', 'c10_ar_right'], ['arthur', 'c10_ar_mic'], ['zoe', 'c10_zoe_3']], () => this.stationDone('light'));
  }
  // CLOSEUP-613 wave 3: the lamp room's three dials enlarged, as chapter 3's (chapter2.js dialsCloseup): Arthur's word on
  // the needle is the caption; all three right, the screen closes first and the station goes on in play, as before
  lightCloseup(sel = 0) {
    const g = this.game, f = this.f, rings = ['#3f8a5a', '#d8a13b', '#c8452f'];
    openCloseup(g, {
      title: 'cu613_title_c10',
      parts: () => (f.c10_dials || LIGHT_START).map((v, i) => ({ value: v, ring: rings[i], num: i + 1 })),
      face: (ring) => dialFaceCanvas(ring),
      turn: (i) => {
        if (f.c10_light) return { close: true };
        const right = this.turnLightDial(i);
        if (right === 3) return { close: true, then: () => this.lightSet(i) };
        return ['arthur', right === 2 ? 'c10_ar_close' : 'c10_ar_wrong'];
      },
    }, sel);
  }
  // the valve room's three gauges green: the relay lights; Mira takes the wheel he holds (or says so)
  valvesGreen() {
    const g = this.game, T = this.thread;
    this.lightRelay('valves'); g.audio.play('shard');
    // (CAMPAIGN-8: he holds the wheel he turned last, and Mira takes it as he lets go)
    if (T.on && T.f.nw_mira !== 'past') { T.busy = true; T.after(0.4, () => T.valvesDone(() => this.stationDone('valves'))); }
    else this.chain([['narrator', 'c10_valves_ok'], ['mira', 'c10_mira_3']], () => this.stationDone('valves'));
  }
  gaugeLevels() {
    const st = this.f.c10_valveSet || {}, out = [0, 0, 0];
    VALVE_EFFECT.forEach((eff, i) => { if (st[i]) eff.forEach((e, k) => { out[k] += e; }); });
    return out;
  }
  lightRelay(s) { this.relays?.[s]?.userData.setOn?.(true); if (this.relays?.[s]) this.relays[s].visible = true; this.b8.dress(); }
  stationDone(s, radio = false) {
    const g = this.game, f = this.f;
    if (f['c10_' + s]) return;
    f['c10_' + s] = true;
    if (PLACES164) { g.audio.play(NET_SND[s]); this.p164last = s; }
    this.signs();
    const n = this.done();
    this.story.refreshCast({ walk: true });
    // (EXP-3, CAMPAIGN-CLARITY §7.1: Tessa's B-8 on this relay, and whose hand set its band; the friends are in place now)
    const b8 = radio ? null : this.b8.stationLine(s);
    const go = () => {
      g.hud.toast('c10_toast_station', { n });
      if (n >= 5) this.chain([['balradio', 'c10_all_1']], () => { this.story.refreshCast({ walk: true }); this.showProps(); g.updateObjective(); g.save(false); });
      else { g.updateObjective(); g.save(false); }
    };
    if (b8) this.chain([['narrator', b8]], go); else go();
  }

  // Oku's mill: the ball on the north mill's brake holds it still for the climb
  ballHit(p) {
    const f = this.f;
    if (!this.isCur() || this.room() !== 'zeelich' || !f.c10_okuAsk || f.c10_millBraked) return false;
    const m = this.Z.mills[0];
    if (Math.hypot(p.x - m.brake.x, p.y - m.brake.y, p.z - m.brake.z) < 0.9) {
      const g = this.game;
      f.c10_millBraked = true; m.setSpinning(false); this.hoist.stallT = 0;
      g.audio.play('chest'); g.particles.burst(m.brake.x, m.brake.y, m.brake.z, '#ffe8a0', 16, 3);
      // (#27: from below, Oku's word on the habit: the hoist stops with her, the stones it is; from the gallery: clip it on)
      this.chain([['oku', this.hoist.onTop() ? 'c10_mill_stall' : 'c10_oku_brake']], () => { g.updateObjective(); g.save(false); });
      return true;
    }
    return false;
  }
  // the pulse tool stalls the north mill too (machinery: the tool's other use)
  // (#27: from the gallery a pulse stalls the sail shaft for a few seconds instead: millhoist.js)
  pulseHit(o) {
    const f = this.f;
    if (this.hoist.pulse(o)) return true;
    if (!this.isCur() || this.room() !== 'zeelich' || !f.c10_okuAsk || f.c10_millBraked) return false;
    const m = this.Z.mills[0], dx = m.brake.x - o.x, dz = m.brake.z - o.z, d = Math.hypot(dx, dz);
    if (d > o.range + 1.5 || (dx * o.fx + dz * o.fz) / d < Math.cos(o.cone + 0.3)) return false;
    return this.ballHit({ x: m.brake.x, y: m.brake.y, z: m.brake.z });
  }
  ballTargets() {
    const f = this.f;
    if (!this.isCur() || this.room() !== 'zeelich' || !f.c10_okuAsk || f.c10_millBraked) return [];
    const m = this.Z.mills[0]; return [{ x: m.brake.x, y: m.brake.y, z: m.brake.z }];
  }

  // (TALK-ORDER, base.js: the givers' people with a talk here still to be had: Ilka's greeting at the bore before her
  //  notebook's fork; Arthur, who hands the talk to Zoé until she has asked, before his Pocket Set — not in the house
  //  while the thread has him at home, where his line is a repeat)
  pendingTalk(id) {
    const f = this.f;
    if (!this.isCur()) return false;
    if (id === 'ilka') return !f.c10_ilka && !(f.nw_ilka === true && (f.c10_boreRelay || f.c10_bore));
    if (id === 'arthur') return !f.c10_zoeAsk && !(this.thread.arthurHome() && this.room() === 'house');
    return false;
  }
  talk(npc) {
    const g = this.game, f = this.f, id = npc.def.id;
    if (!this.isCur()) return false;
    if (this.thread.talkFirst(npc)) return true;
    const c = (lines, done) => { this.chain(lines, done); return true; };
    const ok = () => { this.story.refreshCast({ walk: true }); g.updateObjective(); g.save(false); };
    const ln = (k) => this.thread.line(k);
    // (NETTWO-2412: he goes to one of the three before their call: the same news face to face)
    if (f.c10_started && this.thread.inPerson(id)) return true;
    switch (id) {
      case 'hesk':
        if (!f.c10_started) return false;
        return c([['hesk', 'c10_hesk_fly']], () => this.openFlights());
      case 'baldino':
        if (!f.c10_started) { this.plan(false); return true; }   // (STUCK-218: the plan cut short by a load)
        if (this.done() >= 5 && !f.c10_done) return c([['baldino', 'c10_bal_p1']]);
        return c([['baldino', 'c10_bal_after']]);
      case 'oku': {
        // (#27 PACE: the second climb is new: Oku's sack hoist runs off the turning sails (chapter 3 took the gearbox's
        //  cog), so the brake is the wrong habit this time; braked, the stones still go up, and the hop-pack works anyway)
        if (!f.c10_okuAsk) return c([['oku', 'c10_oku_1']], () => { f.c10_okuAsk = true; ok(); });
        if (f.c10_mill) return c([['oku', 'c10_oku_2']]);
        return c([['oku', f.c10_millBraked ? 'c10_oku_brake' : 'c10_oku_again']]);
      }
      case 'mira':
        if (!f.c10_miraAsk) return c([['mira', f.og_room ? 'c10_mira_1x' : 'c10_mira_1'], ['mira', 'c10_mira_2']], () => { f.c10_miraAsk = true; g.startTransition(() => { g.enterRoom('valves', null, true); ok(); if (!this.thread.valvesIn()) this.chain([['narrator', 'c10_valves_in'], ['hero', 'c10_valve_hint']]); }); });
        // (STUCK-237: asked again in the office before the valves are set, she takes him down again)
        if (!f.c10_valves && this.room() !== 'valves') return c([['mira', 'c10_mira_1x'], ['mira', 'c10_mira_2']], () => { g.startTransition(() => { g.enterRoom('valves', null, true); ok(); if (!this.thread.valvesIn()) this.chain([['narrator', 'c10_valves_in'], ['hero', 'c10_valve_hint']]); }); });
        return c([['mira', f.c10_valves ? 'c10_mira_3' : 'c10_mira_2']]);
      case 'zoe':
        if (!f.c10_zoeAsk) return c([['zoe', 'c10_zoe_1'], ['arthur', 'c10_ar_1'], ['zoe', PX612 ? 'c10_zoe_2_612' : 'c10_zoe_2']], () => { f.c10_zoeAsk = true; if (PLACES164 && this.R.lighttop?.noteSlip) this.R.lighttop.noteSlip.visible = true; if (PX612) f.px612_ask = true; ok(); });
        return c([['zoe', f.c10_light ? 'c10_zoe_after' : PX612 ? 'c10_zoe_again_612' : 'c10_zoe_again']]);   // (asked again: the channel plainly)
      case 'arthur':
        if (!f.c10_zoeAsk) return this.talk(this.npc('zoe'));
        return c([['arthur', f.c10_light ? 'c10_ar_right' : 'c10_ar_1']]);
      case 'ilka': {
        // (COMBAT-2: the bore's two waves are the chapter's longest fight, and he flies in from Citadel with whatever the
        //  mill's stones and the chapter before left him (the playthrough's bot: 3 health, once 1). Ilka's canteen puts his
        //  life back whenever he is hurt, as Yorna's broth does on the Hamalayi; not while the fight is on: wave 2 has its heart)
        const h = g.hero, hurt = h.hp < h.maxHp && !(f.c10_boreRelay && !f.c10_bore), water = hurt ? [['ilka', 'c10_ilka_water']] : [];
        if (hurt) { h.hp = h.maxHp; g.audio.play('heal'); g.hud.toast('c10_toast_water'); g.hud.stats?.(h); }
        if (!f.c10_ilka) return c([['ilka', 'c10_ilka_1'], ...water, ['ilka', ln('c10_ilka_2')]], () => { f.c10_ilka = true; ok(); });
        return c([...water, ['ilka', f.c10_bore ? 'c10_ilka_3' : ln('c10_ilka_2')]]);
      }
      case 'dallan': return c([['dallan', 'c10_dallan_1']]);
      case 'yorna': case 'pim': {
        // (CHAPTER-BALANCE: he comes in by glider straight from the bore's fight, and a Retry brings him back here with what
        //  the save holds, as little as 4: Yorna's broth puts his life back whenever he is hurt, before the ridge's crawler)
        const h = g.hero, hurt = id === 'yorna' && h.hp < h.maxHp, tea = hurt ? [['yorna', 'c10_yorna_broth']] : [];
        if (hurt) { h.hp = h.maxHp; g.audio.play('heal'); g.hud.toast('c10_toast_broth'); g.hud.stats?.(h); }
        if (!f.c10_pim) return c([...tea, ['yorna', 'c10_yorna_1'], ['pim', 'c10_pim_1'], ['yorna', ln('c10_yorna_2')]], () => { f.c10_pim = true; ok(); });
        return c([...tea, [id, id === 'pim' ? 'c10_pim_2' : ln('c10_yorna_2')]]);
      }
      case 'keeper':
        if (f.c10_pim && !f.c10_keeper) return c([['keeper', ln('c10_keeper_1')]], () => { f.c10_keeper = true; ok(); });
        return c([['keeper', f.c10_dome ? 'c10_keeper_2' : ln('c10_keeper_1')]]);
    }
    return false;
  }

  // the code goes out on all five relays; every friend holds for a minute
  sendCode() {
    const g = this.game, f = this.f;
    if (this.sending) return;
    this.sending = true;
    g.audio.cue?.('revelation');
    // (CAMPAIGN-8: Baldino has said his piece at the joint; Irsa and Arthur answer too)
    const call = this.thread.on ? [['hero', 'c10_tw_p1'], ...this.thread.rollCall(), ['baldino', this.thread.line('c10_bal_p2')]] : [['baldino', 'c10_bal_p1'], ['hero', 'c10_tw_p1'], ['miraradio', 'c10_radio_mira'], ['zoeradio', 'c10_radio_zoe'], ['okuradio', 'c10_radio_oku'], ['ilkaradio', 'c10_radio_ilka'], ['pimradio', 'c10_radio_pim'], ['baldino', 'c10_bal_p2']];
    this.chain(call, () => {
      g.camRig.shake(0.8); g.audio.play('horn');
      if (PLACES164 && this.p164last) g.audio.play(NET_SND[this.p164last]);   // (§15: the last to join answers first)
      this.game.world.station?.setSealed?.(false);   // (the blast doors over the collar draw back)
      this.game.world.station?.setActive?.(true);   // (LBA3-RUN story #2: lit and running as a load of the next chapter shows it)
      // MAGIC-LEVELS (story/magic.js): the five stations' heat comes up the open shaft: level 4, the fire ball
      const rest = () => this.chain([['baldino', 'c10_bal_p3'], ...(f.cn_stop ? [['baldino', 'c10_bal_needle']] : []), ['hero', 'c10_tw_p2']], () => {   // (LBA3-RUN story #1: the drill's restart is told)
        g.audio.endCue?.(); this.sending = false;
        f.c10_done = true; g.save(false);
        g.startTransition(() => this.story.nextChapter(), this.story.nextAreas());
      });
      this.chain([['narrator', 'c10_shaft']], () => this.story.magic.grant(4, { lines: [['narrator', 'ml_c10_heat'], ['hero', 'ml_c10']], same: [['narrator', 'ml_c10_same']], done: rest }));
    });
  }

  setupRoom() {
    const f = this.f, r = this.room();
    if (!this.isCur()) return;
    if (r === 'valves') { const V = this.R.valves; for (const v of V.valves) v.setOpen(!!f.c10_valveSet?.[v.i]); V.gauges.set(this.gaugeLevels()); }
    if (r === 'lighttop') {
      const d = f.c10_dials || LIGHT_START, L = this.R.lighttop; L.dials?.forEach((x, i) => x.set?.(d[i])); L.transmitter?.setOn?.(!!f.c10_light);
      // (PLACES-164 §5: the valves by how many are right, as chapter 2's; Arthur's slip taped over the bank once Zoé has asked)
      if (PLACES164) { L.transmitter?.setPartial?.(f.c10_light ? 0 : d.filter((v, k) => v === LIGHT_CODE[k]).length); if (L.noteSlip) L.noteSlip.visible = !!f.c10_zoeAsk; }
    }
  }
  // wave 2 of the bore fight: the last drone is down. A heart and a flask pop out beside him, Ilka says so, the guards
  // come out of the cabins, and the save is made here (a Retry starts the second wave, not the first)
  startBoreWave2() {
    const g = this.game, f = this.f, h = g.hero;
    f.c10_boreW2 = true; this.boreWant = 1; this.boreT = 0;   // (the clone first: the guard follows, see update)
    const a = h.angle + Math.PI, x = h.pos.x + Math.sin(a) * 1.1, z = h.pos.z + Math.cos(a) * 1.1, y = g.physics.groundAt(x, z, h.pos.y + 1) + 1.0;
    g.giveBonus(['life'], 1, x, y, z, null, { loot: 'c10-bore-heart' });
    g.giveBonus(['magic'], 1, x, y, z, null, { loot: 'c10-bore-flask' });
    this.story.refreshCast({ walk: true });
    g.alertGroup('nbore', h.pos, 1);
    g.audio.play('alert');
    this.chain([['ilka', 'c10_ilka_w2']], () => { g.updateObjective(); g.save(false); });
  }
  // STAND-DOWN: a second after the Grobo guard comes out of his cabin, Dallan (at the bore) orders him to stand down, and he
  // walks back to his cabin's door. Dallan was project security on this island for a year: the guard answers to him, the
  // machines do not. (Only while Dallan is there and the guard is up; once, saved as c10_guardDown.)
  guardGone() {
    if (!this.guardLeaving) return;
    const gd = this.game.enemies.find((e) => e.def?.id === 'nguard');
    if (!gd || gd.gone || !gd.present) { this.guardLeaving = false; this.story.refreshCast({ walk: true }); }
  }
  standDownGuard(dt) {
    const g = this.game, f = this.f;
    const gd = g.enemies.find((e) => e.def?.id === 'nguard'), dl = this.npc('dallan');
    this.guardGone();
    if (f.c10_guardDown || !gd || !gd.present || !gd.alive || !dl?.present) { this.guardSeen = 0; return; }
    this.guardSeen = (this.guardSeen || 0) + dt;
    if (this.guardSeen < 1.0 || g.state !== 'play') return;
    f.c10_guardDown = true; this.guardLeaving = true;
    gd.standDown({ x: gd.def.x, z: gd.def.z - 1.0 });   // (his cabin's door: 1 m behind where he came out)
    this.chain([['dallan', 'c10_dallan_stand'], ['narrator', 'c10_guard_stand'], ['hero', 'c10_tw_stand']]);
  }
  update(dt = 0) {
    this.syncHatch();
    const g = this.game, f = this.f;
    if (!this.isCur()) return;
    if (this.landSay && g.state === 'play' && !g.trans && !g.cine) { this.landSay = false; this.chain([['hesk', 'c10_hesk_land']], () => { g.updateObjective(); g.save(false); this.thread.landed(); }); }
    this.thread.update(dt);
    this.hoist.update(dt);
    // (STUCK-190: Mira's valve room, the campaign's one combination puzzle: a second word, then a third that nearly says it)
    const vstuck = this.room() === 'valves' && !!f.c10_miraAsk && !f.c10_valves && !this.gaugeLevels().every((x) => x === 2);   // (not while the relay is trimmed, EXP-3)
    this.nudge(dt, 'c10_valves2', vstuck, 60, 'p190_c10_valves2');
    this.nudge(dt, 'c10_valves3', vstuck, 150, 'p190_c10_valves3');
    if (this.room() === 'hamalayi') this.M.snow.focus = g.hero.pos;
    if (GUARDWALK && f.c10_bore) this.guardGone();
    if (!f.c10_boreRelay || f.c10_bore) { if (this.boreWant != null) { this.boreWant = undefined; this.boreT = 0; } }
    else if (g.state === 'play') {
      const ds = this.boreDrones();
      if (!f.c10_boreW2) {
        // wave 1: the drones come one at a time (see enemyDefs); the next is there at once when one falls
        this.boreT = (this.boreT || 0) + dt;
        const dead = ds.filter((e) => !e.alive).length, want = Math.min(3, Math.max(1 + (this.boreT >= 8) + (this.boreT >= 16), dead + 1));
        if (want !== this.boreWant) { this.boreWant = want; this.story.refreshCast({ walk: true }); }
        if (ds.length && dead === ds.length) this.startBoreWave2();
      } else {
        // wave 2: the clone, then the Grobo guard 12 s later (at once when the clone falls, or after a load); the sentry holds the gate
        const clone = this.game.enemies.find((e) => e.def?.id === 'nclone');
        if (this.boreWant == null) this.boreT = 12;
        this.boreT = (this.boreT || 0) + dt;
        const want = this.boreT >= 12 || (clone && !clone.alive) ? 2 : 1;
        // the first of them down and he is hurt: the clone's bonus is a heart, whatever the dice say (once)
        if (clone && !clone.alive && !f.c10_boreH2 && g.hero.hp <= 6) {
          f.c10_boreH2 = true;
          g.giveBonus(['life'], 1, clone.pos.x, clone.pos.y + 0.8, clone.pos.z, g.hero.pos, { loot: 'c10-bore-heart2' });
        }
        if (want !== this.boreWant) { this.boreWant = want; this.story.refreshCast({ walk: true }); }
        this.standDownGuard(dt);
        const foes = this.boreFoes();
        if (foes.length && foes.every((e) => !e.alive)) { f.c10_bore = 'pending'; this.chain([['ilka', 'c10_ilka_3'], ['dallan', 'c10_dallan_1']], () => { f.c10_bore = false; this.stationDone('bore'); }); }
      }
    }
    if (f.c10_pim && !f.c10_mitesSeen && this.room() === 'hamalayi' && g.state === 'play' && this.ridgeMites().some((e) => e.present && e.alive && e.distTo?.(g.hero) < 12)) {
      f.c10_mitesSeen = true; this.chain([['hero', 'c10_mites']]);
    }
  }
  // the gliders and relays as the flags have them (again after an area's build brings new ones: regionBuilt)
  // CH1416-POLISH (the coordinator, 13.12): what a station leaves to be seen once he has gone, in every chapter after:
  // the lighthouse's lantern keeps the count (world.js, W.lighthouse.signal), and a steady light stands on the dome's
  // peak over Lhar (decorate). Read from the stations' own flags; ?ch1416polish=old: neither
  signs() { const f = this.f, L = this.game.world?.lighthouse; if (L) L.signal = CP16 && !!f.c10_light; if (this.domeSign) this.domeSign.visible = CP16 && !!f.c10_dome; }
  showProps() {
    const f = this.f, on = this.isCur();
    for (const gl of this.gliders || []) gl.visible = on;
    // (each parked glider's body is solid while it stands there: Twinsen walked through the fuselages. The box: the
    //  body from tail to nose, under the wing — the wing is head-high, walked under, as Hesk's round does at Citadel;
    //  rot is the glider's turn)
    for (const [r, G] of Object.entries(this.gliderAt || {})) {
      if (!G.col) G.col = this.game.physics.add({ type: 'box', x: G.x, z: G.z, hw: 0.75, hd: 3.1, rot: G.a, top: this.game.physics.groundAt(G.x, G.z) + 1.7, noStand: true });
      G.col.enabled = on;
    }
    this.signs();
    // (Baldino's code box stays on the code line while he waits at the collar: through The Shell and The Core too)
    if (this.codeBox) this.codeBox.visible = this.done() >= 5 && ['network', 'shell', 'core'].includes(this.story.cur?.key);
    this.thread.push();   // (CAMPAIGN-8: the code line's joint beside it; the isolator off Kell's feed box)
    for (const [s, r] of Object.entries(this.relays || {})) { r.visible = on && (!!f['c10_' + s] || (s === 'bore' && !!f.c10_boreRelay)); r.userData.setOn?.(!!f['c10_' + s] || (s === 'bore' && !!f.c10_boreRelay)); }
    this.b8.dress();   // (EXP-3: Tessa's boxes on the relays)
    this.hoist.show();
  }
  regionBuilt() { this.showProps(); }
  // (END-RESUME, base.js: the end saved, the next chapter not begun: on to it after a load)
  endSaved() { return !!this.f.c10_done; }
  applyFlags() {
    const f = this.f, on = this.isCur();
    // the pulse tool is Twinsen's from here on (older saves past this chapter get it too)
    if (f.c10_pulse || this.story.index > this.pos) this.game.hero.hasPulse = true;
    this.thread.applyFlags();
    this.b8.applyFlags();
    this.hoist.reset();
    this.showProps();
    if (!on) return;
    // (LAZY-REGIONS: the flags are set now; what they change in an area goes on it when it is built — at once if it
    //  is: regions.whenBuilt. A load builds the save's area and its chapter's first.)
    this.game.regions.whenBuilt('zeelich', (Z) => {
      // the mills turn again (chapter 9), the north one held still for the climb
      for (const m of Z.mills) m.setSpinning(!(m === Z.mills[0] && f.c10_millBraked && !f.c10_mill));
      Z.ferry?.setVisible?.(!!this.story.ferry?.open);   // (U-1's laid-up ferry at the dock: its own rule, story/ferry.js, as chapter2.js)
    });
    if (f.c10_bore === 'pending') f.c10_bore = false;
    this.setupRoom();
  }

  // ---------------------------------------------------------------- HUD
  // GUIDE: the five stations, then the code box at the station, each on its own region's map (base.js star)
  markers() {
    const f = this.f, g = this.game, RG = g.regions;
    if (!this.isCur() || !f.c10_started) return [];
    { const tm = this.thread.markers(); if (tm) return tm; }
    if (this.done() >= 5) return f.c10_done ? [] : this.stars(CODE_BOX);
    const Z = RG?.built('zeelich'), D = RG?.built('desert'), M = RG?.built('hamalayi'), office = g.world?.houses?.find((h) => h.id === 'water')?.door;
    return this.stars(this.mine('mill') && !f.c10_mill && Z?.millTop, this.mine('valves') && !f.c10_valves && office, this.mine('light') && !f.c10_light && LIGHTHOUSE_DOOR, !f.c10_bore && D?.bore, !f.c10_dome && M?.observatory?.door);
  }
  objective() {
    const f = this.f;
    if (!f.c10_started) return this.goal('c10_obj_bal');
    { const to = this.thread.objective(); if (to) return to + (this.story.df?.objSub(this) || ''); }   // (DINOFLY-206: the harness's optional line; nothing without the switch)
    const n = this.done();
    if (n >= 5) return this.goal('c10_obj_platform');
    // (NETTWO-2412: his two, in any order; the count of five is the toasts')
    if (this.two) {
      const a = (ok, key) => `<span class="s any ${ok ? 'ok' : ''}">◆ ${t(key)}</span>`;
      return this.goal('nt_obj') + a(!!f.c10_bore, 'c10_sub_bore') + a(!!f.c10_dome, 'c10_sub_dome') + ((this.region() === 'zeelich' ? this.sub(false, 'c10_sub_fly') : '') + (this.story.df?.objSub(this) || '')).replace(/class="s /g, 'class="s any ');
    }
    // (OBJ-HEAD-613 O6: the headline names the nearest station still without a relay, and its row leads the list, so the
    //  panel's "Next:" is that station too; the rest in their old order)
    // FLOW-613 (the owner's design, QUEST-GUIDANCE.he.md example 3): the five stations are done in any order, so neither
    // the headline nor the panel's "Next:" picks one: the headline counts, the list names each with its friend and shows
    // which have their relay (rows marked .any: hud.js gives them no "Next:"). The journal's Hint says where each open
    // one is. ?flow613=old: OBJ-HEAD-613's nearest station in the headline
    if (FLOW613) {
      const a = (ok, key) => `<span class="s any ${ok ? 'ok' : ''}">◆ ${t(key)}</span>`;
      return this.goal('c10_obj_stations', { n }) + a(!!f.c10_mill, 'c10_sub_mill') + a(!!f.c10_valves, 'c10_sub_valves') + (this.thread.subIrsa() + this.b8.sub()).replace(/class="s /g, CRITIC ? 'class="s any ' : 'class="s ') + a(!!f.c10_light, this.thread.line('c10_sub_light')) + a(!!f.c10_bore, 'c10_sub_bore') + a(!!f.c10_dome, 'c10_sub_dome') + ((n === 0 && this.region() === 'zeelich' ? this.sub(false, 'c10_sub_fly') : '') + (this.story.df?.objSub(this) || '')).replace(/class="s /g, 'class="s any '); // FLOW-613: the trailing travel/optional rows are never the HUD's 'Next'
    }
    const near = this.oh ? this.nearest() : null;
    if (near) {
      const rows = { mill: this.sub(!!f.c10_mill, 'c10_sub_mill'), valves: this.sub(!!f.c10_valves, 'c10_sub_valves') + this.thread.subIrsa() + this.b8.sub(), light: this.sub(!!f.c10_light, this.thread.line('c10_sub_light')), bore: this.sub(!!f.c10_bore, 'c10_sub_bore'), dome: this.sub(!!f.c10_dome, 'c10_sub_dome') };
      return this.goal('oh_c10_next', { n, where: t('oh_c10_w_' + near) }) + rows[near] + Object.keys(rows).filter((k) => k !== near).map((k) => rows[k]).join('') + (n === 0 && this.region() === 'zeelich' ? this.sub(false, 'c10_sub_fly') : '') + (this.story.df?.objSub(this) || '');
    }
    return this.goal('c10_obj_stations', { n }) + this.sub(!!f.c10_mill, 'c10_sub_mill') + this.sub(!!f.c10_valves, 'c10_sub_valves') + this.thread.subIrsa() + this.b8.sub() + this.sub(!!f.c10_light, this.thread.line('c10_sub_light')) + this.sub(!!f.c10_bore, 'c10_sub_bore') + this.sub(!!f.c10_dome, 'c10_sub_dome') + (n === 0 && this.region() === 'zeelich' ? this.sub(false, 'c10_sub_fly') : '') + (this.story.df?.objSub(this) || '');
  }
  // FLOW-613: the journal's Hint for the five stations: any order; then where each open one is (its row: the island, the
  // place, the friend) and the way between the islands. No solution tier: each station's own task is found there
  hint() {
    if (!FLOW613) return null;
    const f = this.f;
    // (FLOW-1612: the code line's joint, the thread's last step, had the generic hint and no solution: its own three tiers)
    if (FLOW1612 && this.isCur() && f.c10_started && this.done() >= 5) return this.thread.hint1612?.() ?? null;
    if (!this.isCur() || !f.c10_started || this.thread.objective() || this.done() >= 5) return null;
    if (FLOW613F) return this.stationHint();
    const rows = { mill: 'c10_sub_mill', valves: 'c10_sub_valves', light: this.thread.line('c10_sub_light'), bore: 'c10_sub_bore', dome: 'c10_sub_dome' };
    const open = Object.keys(rows).filter((k) => this.mine(k) && !f['c10_' + k]);
    return { id: 'c10:' + open.join(','), dir: 'h613_c10_dir', places: [...open.map((k) => rows[k]), 'c10_sub_fly'], sol: null, mark: null };
  }
  // FLOW-613 wave 6 (the owner, 11.12): each open station its own Hint: what it needs, where (and, once he is on its
  // island, its mark), then the action of its step now (ask the friend; then the station's own task). The journal helps
  // with the station he is at or asked about; else the nearest by the way there (nearest()); "Other task" goes round
  // the rest (hint613.js pickRow). ?flow613e=old: the any-order list above
  stationHint() {
    const f = this.f, g = this.game, RG = g.regions, room = this.room() ?? null, H = this.story.h613;
    if (!H) return null;
    const K = { k: g.hud?.key?.('interact') ?? 'E' }, at = (p) => (p && Number.isFinite(p.x) ? { x: p.x, z: p.z } : null);
    const Z = RG?.built('zeelich'), D = RG?.built('desert'), M = RG?.built('hamalayi'), office = g.world?.houses?.find((h) => h.id === 'water')?.door;
    const of = (r) => Object.keys(REGION_OF).filter((k) => REGION_OF[k] === r);
    const told = !PX612 || (f.c10_zoeAsk && !f.px612_ask);   // (PX-612 #2: a save told the old order keeps it)
    const rows = [], row = (key, st, task, o) => rows.push({ key, id: 'c10:' + key + ':' + st, task, dir: `h613_c10_${key}_${st}_dir`, place: `h613_c10_${key}_${st}_pl`, sol: [`h613_c10_${key}_${st}_sol`, { ...K, ...(o.v || {}) }], mark: o.mark ?? null, rooms: o.rooms, at: o.at ?? null });
    if (this.mine('mill') && !f.c10_mill) row('mill', f.c10_okuAsk ? 'up' : 'ask', 'c10_sub_mill', { rooms: of('zeelich'), mark: room === 'zeelich' ? at(Z?.millTop) : null });
    if (this.mine('valves') && !f.c10_valves) row('valves', f.c10_miraAsk ? 'set' : 'ask', 'c10_sub_valves', { rooms: ['office', 'valves'], at: at(office), mark: !room ? at(office) : null });
    if (this.mine('light') && !f.c10_light) row('light', f.c10_zoeAsk ? 'set' : 'ask', this.thread.line('c10_sub_light'), { rooms: ['lighttop'], at: LIGHTHOUSE_DOOR, mark: !room ? LIGHTHOUSE_DOOR : null, v: { code: t(told ? 'h613_c10_code_old' : 'h613_c10_code') } });
    if (!f.c10_bore) row('bore', !f.c10_ilka ? 'ask' : !f.c10_boreRelay ? 'set' : 'hold', 'c10_sub_bore', { rooms: of('desert'), mark: room === 'desert' ? at(D?.bore) : null });
    if (!f.c10_dome) row('dome', !f.c10_pim ? 'ask' : !f.c10_keeper ? 'keeper' : !f.c10_domeRelay ? 'set' : 'turn', 'c10_sub_dome', { rooms: of('hamalayi'), mark: room === 'hamalayi' ? at(M?.observatory?.door) : null });
    return H.pickRow('c10', rows, this.nearest());
  }
  // OBJ-HEAD-613 O6: the nearest station still without a relay: one on this island first (of Citadel's two, the nearer
  // to him); else by the way there (from Zeelich the ship lands on Citadel; from anywhere else Hesk's glider)
  nearest() {
    const f = this.f, g = this.game, here = this.region(), open = (k) => this.mine(k) && !f['c10_' + k];
    const cit = () => {
      if (open('valves') && open('light') && !g.room) { const h = g.hero.pos, o = g.world?.houses?.find((x) => x.id === 'water')?.door; return o && Math.hypot(h.x - o.x, h.z - o.z) > Math.hypot(h.x - LIGHTHOUSE_DOOR.x, h.z - LIGHTHOUSE_DOOR.z) ? 'light' : 'valves'; }
      return open('valves') ? 'valves' : open('light') ? 'light' : null;
    };
    const at = { zeelich: () => (open('mill') ? 'mill' : null), citadel: cit, desert: () => (open('bore') ? 'bore' : null), hamalayi: () => (open('dome') ? 'dome' : null) };
    for (const r of [here, 'citadel', 'desert', 'hamalayi', 'zeelich']) { const k = at[r]?.(); if (k) return k; }
    return null;
  }
  items() {
    const f = this.f;
    if (!this.reached() || !f.c10_started) return [];
    const left = this.two ? !f.c10_bore + !f.c10_dome : 5 - this.done();
    return [...(left > 0 && this.isCur() ? [{ id: 'relay', icon: 'part', n: left }] : []), ...this.thread.items()];
  }
  journal() {
    const f = this.f;
    return [
      { key: 'c10_j_plan', done: !!f.c10_started },
      { key: 'c10_j_fly', done: !!f.c10_started },
      ...this.thread.journal().filter((l) => !/_j_held$/.test(l.key)),
      ...this.b8.journal(),
      { key: this.thread.line('c10_j_all'), done: !!f.c10_done },
      ...this.thread.journal().filter((l) => /_j_held$/.test(l.key)),
    ].filter((l) => l.done);   // (G1-NARR: what has happened, in the past tense; the step ahead is the objective)
  }
}

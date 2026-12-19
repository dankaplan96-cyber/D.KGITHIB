// CAMPAIGN-1 (the user's treatment of 11.11.2026, section 1 "Home — the water stops"): chapter 1's household problem,
// played before anything needs saving. It continues from the opening film (the tap coughed, ran warm, stopped again;
// "I'll check the well"; Zoé: "I'll ask next door"): it does not show those again.
//
//   1. The kitchen. Arthur is at his boat; Zoé has gone next door, as the film showed. The brass pipe over the sink knocks
//      by itself until Twinsen tries the tap: he holds his hand under the spout (not a drop; the pipe shakes on the wall)
//      and Arthur says it has knocked like that since breakfast. Optional: the door only waits for the magic ball (the
//      film's "Take your magic ball").
//   2. The yard. The garden standpipe by the door: his hand on its handle, it knocks too ("it runs under the lane, toward
//      the square"); up the lane the pipe at the pump room's door knocks as he passes. The project's fitters left spare
//      pipe lengths on the path (a low stack: jumped in Athletic, or walked round).
//   3. The well's bottom. The pool at the shaft's foot is warm to his hand; when the pump starts above, the crystals
//      grown on the old masonry lean toward it. Sendell's words stay as they were. His last thought gives the reason to
//      stay on Citadel: the pump runs in cycles, and he wants to watch the next.
//
// OPENING-TUT (the user, 14.11.2026): Arthur's cup objective is gone (its cup, trivet, overflow pipe, lines and the door
// that waited for it). Flags (saved): pr_v2 (a game begun with this thread), pr_tap, pr_yard, pr_lane, pr_pool,
// pr_growth, pr_arTrick. A save from before has no pr_v2: every step counts as done and the chapter plays as it did; a
// save with pr_cup or pr_zoeOut (the cup's flags) loads and plays on: they are no longer read.
// Not a chapter: story/prologue.js owns it and asks it first (as chapter1.js asks depotwatch.js).
import * as THREE from 'three';
import { crystalGem, linkedCore, asShell, gemGeo } from '../crystallook.js';
import { t as tr } from '../i18n.js';
import { mergeStatic } from '../../engine/merge.js';
import { buildPumpKiosk } from '../pumproom.js';
import { touch, handTo } from './reach.js';
import { PLACE325_OLD } from '../place325.js';
import { FLOW613A } from '../hint613.js';   // (FLOW-613 wave 1b: the bucket out from the wall)
import '../text/thread.js';


// the garden standpipe, on the house's east wall 1.65 m north of the door (the line comes out of the wall's foot there)
// (PLACE-325: it stood loose 3 m across the garden path from the door, at (-43.9, 74.7), 0.8 m off the path's middle.
//  1.2 m north of the door is the yellow flower pot by the door's north jamb, so 1.65 m, between the pot and the house's
//  corner. ?place325=old: where it was. tests/lib/placelogic.mjs reads the literal below)
const YARD = { x: -46.65, z: 75.55 };
const YARD_AT = PLACE325_OLD ? { x: -43.9, z: 74.7 } : YARD;
const POOL = { x: -8.0, z: 1.9, r: 0.6, h: 0.44 };   // the catch basin at the foot of the shaft, the cave's frame (interiors.js buildWell): knee high, so a hand reaches its water
const GROW = { x: -3.0, z: 1.5, r: 0.7 };    // the slate pillar nearest the shaft: the growth is on its west side

export class HomeTap {
  constructor(ch) { this.ch = ch; this.game = ch.game; this.story = ch.story; this.knockT = 2; this.parts = {}; }
  get f() { return this.game.flags; }
  get on() { return !!this.f.pr_v2 && this.ch.isCur() && !this.f.prologueDone; }
  // the kitchen pipe knocks by itself until he has tried the tap (a save from before the thread: never)
  get indoors() { return this.on && !this.f.pr_tap; }

  // ---------------------------------------------------------------- the things
  build() {
    const g = this.game, W = g.world, P = this.parts;
    const brass = new THREE.MeshStandardMaterial({ color: '#c9a040', roughness: 0.32, metalness: 0.8 });
    if (!P.yard && W?.root) {
      // the garden standpipe: a brass riser with a tap on a stone foot, a bucket under it
      // (PLACE-325: on the wall, its spout 0.12 m lower (at 0.75 m, over the bucket), clamped to the wall's face, the line
      //  out of the wall's foot into it; its foot on the path's ground, not on a footing along the wall)
      const Y = YARD_AT, onWall = !PLACE325_OLD, sp = onWall ? 0.12 : 0;
      const gy = onWall ? Math.min(g.physics.groundAt(Y.x, Y.z), g.physics.groundAt(Y.x + 0.45, Y.z)) : g.physics.groundAt(Y.x, Y.z);
      const grp = new THREE.Group(); grp.position.set(Y.x, gy, Y.z); grp.userData.keep = true; W.root.add(grp);
      const add = (geo, m, x, y, z, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; grp.add(o); return o; };
      const stone = new THREE.MeshStandardMaterial({ color: '#8f8a80', roughness: 0.95 }), tin = new THREE.MeshStandardMaterial({ color: '#7f8a94', roughness: 0.5, metalness: 0.6 });
      add(new THREE.CylinderGeometry(0.2, 0.24, 0.12, 10), stone, 0, 0.06, 0);
      add(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), brass, 0, 0.55, 0);
      // (FLOW-613 wave 1b, the owner's yes to QUEST-GUIDANCE example 1: the bucket a hand further out from the wall, on the
      //  path's side, bigger and lighter, its bail up, the spout reaching over it: seen from the path, not under the eave.
      //  ?flow613a=old: the small bucket against the riser)
      //  (the spout swings a little along the wall, +z, so the bucket stays 0.36 m clear of where he stands for the handle,
      //  hand.front below: 0.51 m from its centre, as against 0.55 m for the old one)
      const BX = FLOW613A ? 0.3 : 0.2, BZ = FLOW613A ? 0.15 : 0, BL = Math.hypot(BX, BZ);
      add(new THREE.CylinderGeometry(0.022, 0.022, BL, 8), brass, BX / 2, 0.92 - sp, BZ / 2, 0, Math.PI / 2).rotation.y = -Math.atan2(BZ, BX);
      add(new THREE.CylinderGeometry(0.02, 0.026, 0.08, 8), brass, BX, 0.88 - sp, BZ);
      add(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 10), brass, 0, 1.045, 0);   // (the handle: its top at 1.06 m, where the set-down hand comes down on it)
      if (FLOW613A) {
        const tin2 = new THREE.MeshStandardMaterial({ color: '#b4bec6', roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide });
        add(new THREE.CylinderGeometry(0.155, 0.115, 0.27, 12, 1, true), tin2, BX, 0.135, BZ);
        add(new THREE.CircleGeometry(0.115, 12), tin2, BX, 0.01, BZ, -Math.PI / 2);   // (its floor)
        add(new THREE.TorusGeometry(0.155, 0.009, 4, 12, Math.PI), brass, BX, 0.27, BZ);   // (the bail, standing up)
      } else add(new THREE.CylinderGeometry(0.13, 0.1, 0.22, 10, 1, true), tin, 0.2, 0.11, 0).material.side = THREE.DoubleSide;
      if (onWall) {
        for (const y of [0.4, 0.85]) add(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 6), brass, -0.12, y, 0, 0, Math.PI / 2);
        add(new THREE.CylinderGeometry(0.034, 0.034, 0.26, 8), brass, -0.12, 0.17, 0, 0, Math.PI / 2);
      }
      mergeStatic(grp, { recolor: false });
      g.physics.add({ type: 'cyl', x: Y.x, z: Y.z, r: 0.2, top: gy + 1.05, noStand: true, seeThrough: true });
      // (its water, once the houses' line is open again: chapter 2, story/pumpline.js)
      const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.64 - sp, 6), new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05, transparent: true, opacity: 0.75, emissive: '#5a8ab0', emissiveIntensity: 0.2 }));
      stream.position.set(Y.x + BX, gy + 0.52 - sp / 2, Y.z + BZ); stream.visible = false; stream.userData.keep = true; W.root.add(stream);
      // his hand on the handle on top (the set-down clip's hand height, 1.05 m: the handle's top is 1.06), from the path's
      // side, facing west (OPENING-TUT: the water inspected by hand, as at the kitchen tap)
      // (PLACE-325: on the wall, from the north-east, facing south-west: from the east he stood 0.78 m from the door's
      //  point, inside its 0.9 m trigger, and against the flower pot by the door)
      const hand = touch(Y.x, Y.z, onWall ? -Math.PI / 4 : -Math.PI / 2, 'setDown');
      P.yard = { grp, stream, x: Y.x, z: Y.z, y: gy, t: null, hand, front: hand.front };
      // the pump room's door on the lane (src/game/pumproom.js): shut in this chapter; its pipe knocks
      P.kiosk = W.pumpKiosk || buildPumpKiosk(g);
    }
    if (!P.joint && W?.homeBarrel) {
      // TUT-MYSTERY: the house's supply joint behind the near barrel at the house's corner (town.js W.homeBarrel), the one
      // Twinsen mended yesterday: a short run of pipe along the wall's foot from the lane side, a coupling, a crust of
      // pale crystals on it, the ground dark and wet round the barrel's foot (seen before the barrel moves: something
      // leaks there), a drop that falls from the coupling. Knocked aside by the ball, the barrel shows it
      const B = W.homeBarrel, jx = B.x, jz = B.z + 0.47, jy = B.y;
      const grp = new THREE.Group(); grp.position.set(jx, jy, jz); grp.userData.keep = true; W.root.add(grp);
      const lead = new THREE.MeshStandardMaterial({ color: '#7d7f84', roughness: 0.45, metalness: 0.7 });
      const fur = new THREE.MeshStandardMaterial({ color: '#e6f4f2', roughness: 0.6 });
      const add = (geo, m, x, y, z, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); grp.add(o); return o; };
      add(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 8), lead, 0.62, 0.14, 0, 0, Math.PI / 2);     // (along the wall's foot, from the lane side)
      add(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 8), lead, -0.05, 0.14, 0.1, Math.PI / 2);   // (an elbow into the wall)
      add(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 12), brass, 0.02, 0.14, 0, 0, Math.PI / 2);  // the coupling (his repair: bright brass)
      for (let i = 0; i < 14; i++) { const c = add(gemGeo(i, 0.03 + (i % 3) * 0.012), fur, -0.1 + (i % 6) * 0.04, 0.12 + ((i * 3) % 5) * 0.03 - 0.02, -0.075 + ((i * 7) % 4) * 0.02); c.scale.y = 1.8; c.rotation.set(i, i * 2, 0.4); }
      mergeStatic(grp, { recolor: false });
      // the wet ground: a dark, shiny patch round the barrel's foot (a little shows past the barrel before it moves)
      const wet = new THREE.Mesh(new THREE.CircleGeometry(0.62, 18), new THREE.MeshStandardMaterial({ color: '#2a1e14', roughness: 0.1, metalness: 0.15, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      wet.rotation.x = -Math.PI / 2; wet.scale.set(1.15, 0.9, 1); wet.position.set(jx + 0.05, g.physics.groundAt(jx, jz - 0.35) + 0.015, jz - 0.35); wet.userData.keep = true; W.root.add(wet);
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05 }));
      drop.position.set(jx + 0.02, jy + 0.08, jz - 0.06); drop.visible = false; drop.userData.keep = true; W.root.add(drop);
      // the near barrel: where it stands, and where the ball's knock leaves it (a metre out from the wall, north)
      P.joint = { grp, wet, drop, x: jx, y: jy, z: jz, dropT: 0 };
      P.barrel = { B, x0: B.x, z0: B.z, x1: B.x - 0.05, z1: B.z - 1.0, t: null, rock: null, wait: 0, amp: 1, aside: false };
      // (its motion is the world's (every state): a rock or the knock plays on under a line in the dialogue box)
      W.updaters.push((dt) => this.barrelTick(dt));
    }
    const H = g.regions?.built?.('house');
    if (!P.house && H?.kitchen && H.group) {
      const K = H.kitchen, o = H.group.position, BZ = K.spout.z - o.z - 0.27, bx = K.spout.x - o.x;
      // the supply: a brass riser up the wall beside the picture, an elbow across to the tap's plate (it shakes: kept apart)
      const pipe = new THREE.Group(); pipe.position.set(bx - 0.27, 0, BZ + 0.035); pipe.userData.keep = true; H.group.add(pipe);
      const pm = (geo, x, y, z, rz = 0) => { const m = new THREE.Mesh(geo, brass); m.position.set(x, y, z); m.rotation.z = rz; pipe.add(m); };
      pm(new THREE.CylinderGeometry(0.02, 0.02, 1.55, 8), 0, 1.3 + 0.775, 0);
      pm(new THREE.CylinderGeometry(0.02, 0.02, 0.27, 8), 0.135, 1.3, 0, Math.PI / 2);
      pm(new THREE.SphereGeometry(0.03, 8, 6), 0, 1.3, 0);
      for (const y of [1.75, 2.45]) pm(new THREE.TorusGeometry(0.028, 0.008, 5, 10), 0, y, 0);
      mergeStatic(pipe, { recolor: false });
      // (the kitchen floor wet in front of the sink: chapter 2, the tap Arthur left open; story/pumpline.js)
      const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), new THREE.MeshStandardMaterial({ color: '#6fa8c8', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.45 }));
      puddle.rotation.x = -Math.PI / 2; puddle.scale.set(1.25, 0.8, 1); puddle.position.set(bx + 0.1, 0.012, BZ + 1.05); puddle.visible = false; H.group.add(puddle);
      // his hand under the spout, over the basin's front (the tap's handle is at the wall, out of an arm's reach across
      // the sink)
      const tap = touch(K.spout.x + 0.18, o.z + BZ + 0.44, Math.PI, 'setDown');
      P.house = { H, K, o, BZ, pipe, puddle, shake: 0, tap, spout: { x: K.spout.x, z: K.spout.z }, front: tap.front };
    }
    // (WELL-71: the cave's warm water and the growth that leans with the pump are the well's own now, on its one pump
    //  clock: wellworks.js, story/well71.js. pr_pool and pr_growth keep their meaning for the journal)
  }
  // a new game's first frame of play (the things were built before its flags were set)
  reset() { this.setGrowth(0); }
  setGrowth(k) { const C = this.parts.cave; if (!C) return; C.lean = k; C.growth.rotation.z = -0.22 * k; C.growth.scale.y = 1 + 0.12 * k; }

  // ---------------------------------------------------------------- the story's hooks (prologue.js asks first)
  // (OPENING-TUT: the cup's hooks are gone: Zoé is not held at the sink, the door does not wait, the objective is the
  //  chapter's own "Check the well" with the ball's step. Nothing here holds the player.)
  interactables(consider, dist) {
    const g = this.game, P = this.parts.house, Y = this.parts.yard;
    if (this.on && g.room?.id === 'house' && P) consider(dist(P.tap.x, P.tap.z), 1.45, { kind: 'h_tap', label: 'p_tap' });
    // the garden standpipe: his hand on it (from the path; not from the other side of the lane's pipe)
    if (this.on && !g.room && Y && Math.abs(g.hero.pos.y - Y.y) < 0.6) consider(dist(Y.x, Y.z), 1.5, { kind: 'h_yard', label: 'p_tap' });
    // (TUT-MYSTERY: the near barrel, until the ball has knocked it aside: a shove by hand is a reasonable try)
    const Rb = this.parts.barrel;
    if (this.on && !g.room && Rb && !Rb.aside) consider(dist(Rb.x0, Rb.z0), 1.35, { kind: 'h_barrel', label: 'p_look' });
    const C = this.parts.cave;
    if (this.on && C && g.room === C.R) {
      consider(dist(C.pool.x, C.pool.z), 1.6, { kind: 'h_pool', label: 'p_feel' });
      if (this.f.pr_growth) consider(dist(C.grow.x, C.grow.z), 1.3, { kind: 'h_growth', label: 'p_look' });
    }
    const Kk = this.parts.kiosk;
    if (Kk && !g.room && this.ch.isCur()) consider(dist(Kk.door.x, Kk.door.z), 1.5, { kind: 'h_kiosk', label: 'p_door' });
  }
  interact(it) {
    const g = this.game, f = this.f, h = g.hero, ch = this.ch, P = this.parts.house, C = this.parts.cave;
    switch (it.kind) {
      case 'h_tap':
        // his hand under the spout (he steps to the sink first): not a drop, and the pipe knocks behind the tiles; Arthur,
        // at his boat, has heard it all morning
        handTo(h, P.tap, () => {
          this.knock(true);
          if (f.pr_tap) { ch.chain([['hero', 'prh_tap_2']]); return; }
          const ar = this.ch.speaker('arthur'), near = ar?.present && ar.distTo(h) < 8;
          ch.chain([['hero', 'prh_tap_1'], ...(near ? [['arthur', 'prh_ar_knock']] : [])], () => { f.pr_tap = true; g.updateObjective(); g.save(false); });
        });
        return true;
      case 'h_yard': {
        // his hand on the garden standpipe's handle: dry, and it knocks too; the sound runs on under the lane
        // (TUT-MYSTERY: and the knock answers from behind the near barrel at the house's corner, where the supply goes
        //  into the wall: the barrel rocks on its foot and Zoé turns to look at it. Once the joint is found, the old line)
        const Y = this.parts.yard, R = this.parts.barrel, lead = R && !R.aside && this.on;
        handTo(h, Y.hand, () => {
          this.rattle('yard');
          // (the barrel's rock is the world's own animation (W.updaters), so it plays under his line in the box)
          if (lead) { this.rockBarrel(1, 0.45); this.lookAtBarrel(); }
          ch.chain([['hero', f.pr_yard ? 'prh_yard_2' : lead ? 'prh_yard_b' : 'prh_yard']], () => { if (!f.pr_yard) { f.pr_yard = true; g.updateObjective(); g.save(false); } });
        });
        return true;
      }
      case 'h_barrel':
        // (TUT-MYSTERY: a reasonable wrong try, a shove by hand: it rocks and settles back; he says what would move it)
        this.rockBarrel(0.6);
        ch.chain([['hero', 'prh_barrel_try']]);
        return true;
      case 'h_pool': {
        // he bends to the basin from where he came to it, turned so that his hand (not his chest) is over the water
        const a0 = Math.atan2(C.pool.x - h.pos.x, C.pool.z - h.pos.z), d = POOL.r + 0.44;
        const p = { x: C.pool.x, z: C.pool.z, a: a0 + 0.64, clip: 'pickup', front: { x: C.pool.x - Math.sin(a0) * d, z: C.pool.z - Math.cos(a0) * d } };
        handTo(h, p, () => {
          g.audio.play('trickle');
          g.particles.burst(C.pool.x - Math.sin(a0) * 0.3, POOL.h + 0.05, C.pool.z - Math.cos(a0) * 0.3, '#cfefff', 6, 1.2);
          ch.chain([['hero', f.pr_pool ? 'prh_pool_2' : 'prh_pool_1']], () => { if (!f.pr_pool) { f.pr_pool = true; g.save(false); this.pumpIn = 1.2; } });
        });
        return true;
      }
      case 'h_growth': ch.chain([['hero', 'prh_growth_look']]); return true;
      case 'h_kiosk': g.audio.play('doorLocked'); this.rattle('kiosk'); ch.chain([['hero', 'ct_kiosk_locked']]); return true;
    }
    return false;
  }
  // Arthur at his boat, in the house: the morning (before the ball), then the trick he wants to see (once)
  talk(npc) {
    const f = this.f, ch = this.ch, id = npc.def.id, g = this.game;
    if (!this.on || g.room?.id !== 'house' || id !== 'arthur') return false;
    if (!g.hero.hasBall) { ch.chain([['arthur', f.pr_tap ? 'prh_ar_knock2' : 'prh_ar_boat']]); return true; }
    if (!f.pr_arTrick) { ch.chain([['arthur', 'prh_ar_trick']], () => { f.pr_arTrick = true; g.save(false); }); return true; }
    return false;
  }
  journal() {
    const f = this.f;
    return [{ key: 'prh_j_tap', done: true, show: !!f.pr_yard }, { key: 'prh_j_growth', done: true, show: !!f.pr_growth && !!f.pr_v2 }];
  }

  // ---------------------------------------------------------------- what moves
  // three knocks in the pipe (heard where it is), the pipe shaking on the wall
  knock(now = false) {
    const g = this.game, P = this.parts.house;
    if (!P) return;
    const at = { x: P.spout.x, z: P.spout.z };
    P.shake = 0.9;
    P.K.toyBoat?.rock(0.9);   // (PLACES-164 §3: Arthur's boat in the dry basin jumps with the pipe)
    for (let i = 0; i < 3; i++) (this.later ||= []).push({ t: (now ? 0.25 : 0) + i * 0.22, fn: () => { g.audio.play('pipeKnock', at); if (g.room === P.H) g.particles.burst(P.spout.x - 0.27, 1.9 + i * 0.2, P.spout.z - 0.2, '#d8cdb8', 2, 0.6); } });
  }
  rattle(which) {
    const g = this.game, T = this.parts[which];
    if (!T) return;
    T.t = 0;
    const at = which === 'kiosk' ? T.pipe : T;
    for (let i = 0; i < 3; i++) (this.later ||= []).push({ t: i * 0.22, fn: () => { g.audio.play('pipeKnock', at); g.particles.burst(at.x, (at.y ?? T.y) + 0.9, at.z, '#b8a890', 3, 0.8); } });
  }
  // ---------------------------------------------------------------- TUT-MYSTERY: the near barrel and the joint behind it
  // the barrel rocks on its foot (the knock behind it answering the garden tap; or a shove by hand), after `wait` s
  rockBarrel(amp = 1, wait = 0) { const R = this.parts.barrel; if (!R || R.aside || R.t != null) return; R.rock = 0; R.wait = wait; R.amp = amp; R.heard = false; }
  // Zoé turns to look at it for a few seconds (as she would at a knock from there)
  lookAtBarrel() {
    const R = this.parts.barrel, z = this.ch.npc('zoe');
    if (!R || !z?.present || this.game.room) return;
    this.lookObj = { pos: { x: R.x0, y: R.B.y, z: R.z0 } }; this.lookT = 3.2;
    z.listenTo = this.lookObj;
  }
  // the ball's knock (or a kick): the barrel shuffles a metre out from the wall on its rim; the joint shows
  knockBarrel(animate = true) {
    const R = this.parts.barrel;
    if (!R || R.aside) return false;
    R.aside = true; R.rock = null;
    const c = R.B.c; c.x = R.x1; c.z = R.z1; this.game.physics.update(c);
    if (animate) R.t = 0; else this.setBarrel(true);
    return true;
  }
  // its place without animation: aside (the joint found, chapter 1) or where it always stood
  setBarrel(aside) {
    const R = this.parts.barrel;
    if (!R) return;
    R.aside = aside; R.t = null; R.rock = null;
    const g = R.B.grp, c = R.B.c;
    g.position.set(aside ? R.x1 : R.x0, R.B.y, aside ? R.z1 : R.z0); g.rotation.set(0, R.B.ry, R.B.rz);
    c.x = aside ? R.x1 : R.x0; c.z = aside ? R.z1 : R.z0; this.game.physics.update(c);
  }
  barrelTick(dt) {
    const R = this.parts.barrel, J = this.parts.joint, g = this.game;
    if (!R) return;
    const G = R.B.grp, rz = R.B.rz;
    if (R.rock != null) {
      if (R.wait > 0) R.wait -= dt;
      else {
        if (!R.heard) { R.heard = true; g.audio.play('pipeKnock', { x: R.x0, z: R.z0 }); }
        R.rock += dt;
        const k = Math.max(0, 1 - R.rock / 1.1), a = R.amp * k;
        G.rotation.z = rz + Math.sin(R.rock * 22) * 0.12 * a; G.rotation.x = Math.sin(R.rock * 17 + 0.7) * 0.06 * a;
        G.position.y = R.B.y + Math.abs(Math.sin(R.rock * 22)) * 0.04 * a;
        if (k <= 0) { R.rock = null; G.rotation.set(0, R.B.ry, rz); G.position.y = R.B.y; }
      }
    }
    if (R.t != null) {
      R.t += dt;
      const k = Math.min(1, R.t / 0.95), e = k * k * (3 - 2 * k), w = Math.sin(k * Math.PI * 3), d = 1 - k;
      G.position.set(R.x0 + (R.x1 - R.x0) * e, R.B.y + Math.abs(w) * 0.06 * d, R.z0 + (R.z1 - R.z0) * e);
      G.rotation.set(Math.sin(k * Math.PI * 3 + 1) * 0.14 * d, R.B.ry + e * 0.9, rz + w * 0.2 * d);
      if (k >= 1) { R.t = null; G.position.set(R.x1, R.B.y, R.z1); G.rotation.set(0, R.B.ry + 0.9, rz); }
    }
    if (this.lookT > 0 && (this.lookT -= dt) <= 0) { const z = this.ch.npc('zoe'); if (z && z.listenTo === this.lookObj) z.listenTo = null; this.lookObj = null; }
    // the joint weeps while chapter 1's water is off: a drop from the coupling every second or so (near him only)
    if (J) {
      const on = this.on && !g.room;
      if (J.wet.visible !== on) J.wet.visible = on;
      const h = g.hero;
      if (!on || Math.hypot(h.pos.x - J.x, h.pos.z - J.z) > 25) { if (J.drop.visible) J.drop.visible = false; return; }
      J.dropT = (J.dropT + dt) % 1.15;
      const f = J.dropT / 0.4;
      J.drop.visible = f < 1;
      if (f < 1) J.drop.position.y = J.y + 0.08 - f * f * 0.07;
    }
  }

  // the pump starts above the cave: a hum and a thump through the rock, the growth leaning toward it
  pumpStarts() {
    const g = this.game, f = this.f, C = this.parts.cave, ch = this.ch;
    if (!C || f.pr_growth) return;
    f.pr_growth = true;
    C.pump = 0;
    g.audio.play('rumble'); g.audio.play('motor'); g.camRig.shake(0.25);
    const h = g.hero;
    h.angle = Math.atan2(C.grow.x + 0.6 - h.pos.x, C.grow.z - h.pos.z);
    this.pendingLine = { t: 1.6, fn: () => ch.chain([['hero', 'prh_growth_1'], ['hero', 'prh_growth_2']], () => { g.updateObjective(); g.save(false); }) };
  }

  update(dt) {
    const g = this.game, f = this.f, h = g.hero, P = this.parts.house, C = this.parts.cave, Y = this.parts.yard, Kk = this.parts.kiosk;
    if (this.later?.length) { for (const l of this.later) l.t -= dt; const due = this.later.filter((l) => l.t <= 0); this.later = this.later.filter((l) => l.t > 0); for (const l of due) l.fn(); }
    if (this.pendingLine && g.state === 'play' && !this.pendingLine.hold?.() && (this.pendingLine.t -= dt) <= 0) { const fn = this.pendingLine.fn; this.pendingLine = null; fn(); }
    if (P) {
      // the pipe's shake
      if (P.shake > 0) { P.shake = Math.max(0, P.shake - dt); P.pipe.rotation.z = Math.sin(g.time * 55) * 0.012 * P.shake; P.pipe.position.y = Math.sin(g.time * 70) * 0.004 * P.shake; }
      // the wall knocks by itself until he has tried the tap (what draws him to the sink: no marker)
      if (this.indoors && g.room === P.H && g.state === 'play' && (this.knockT -= dt) <= 0) { this.knockT = 5.5; this.knock(); }
    }
    // the yard's standpipe knocks once as he first comes by (its prompt is his to take); the lane's pipe at the pump
    // room's door, as he passes it: the sound runs toward the square
    if (this.on && !g.room && g.state === 'play' && !g.trans) {
      if (Y && !this.yardHeard && !f.pr_yard && Math.hypot(h.pos.x - Y.x, h.pos.z - Y.z) < 3.4) { this.yardHeard = true; this.rattle('yard'); }
      else if (Kk && !f.pr_lane && !this.pendingLine && Math.hypot(h.pos.x - Kk.pipe.x, h.pos.z - Kk.pipe.z) < 3.6) {
        f.pr_lane = true; this.rattle('kiosk');
        // (ORDER-70: the line opened as he ran at the copper pipe in Athletic and cut off the first jump. With the opening
        //  steps' pipe still to clear, it waits until he has cleared it (or had his tries), or has walked on from it)
        const pipeOpen = () => f.pr_tut2 && !f.pr_pipe && Math.hypot(h.pos.x - Kk.pipe.x, h.pos.z - Kk.pipe.z) < 7;
        this.pendingLine = { t: 0.9, hold: () => pipeOpen() || !h.onGround, fn: () => this.ch.chain([['hero', f.pr_yard ? 'prh_lane' : 'prh_lane0']], () => g.save(false)) };
      }
    }
    for (const T of [Y, Kk]) if (T && T.t != null) { T.t += dt; const k = Math.max(0, 1 - T.t / 0.9); T.grp.rotation.z = Math.sin(T.t * 48) * 0.035 * k; if (k <= 0) { T.t = null; T.grp.rotation.z = 0; } }
    if (C) {
      // the pump's cycle below: first heard a moment after he has felt the water (or as he nears the pillar)
      if (this.on && g.room === C.R && g.state === 'play' && !f.pr_growth) {
        if (this.pumpIn != null && (this.pumpIn -= dt) <= 0) { this.pumpIn = null; this.pumpStarts(); }
        else if (this.pumpIn == null && Math.hypot(h.pos.x - C.grow.x, h.pos.z - C.grow.z) < 2.4) this.pumpStarts();
      }
      if (C.pump != null) {
        C.pump += dt;
        const k = Math.min(1, C.pump / 1.4), e = k * k * (3 - 2 * k);
        this.setGrowth(e);
        C.glow.emissiveIntensity = 0.9 + 1.4 * Math.sin(Math.min(1, C.pump / 2.2) * Math.PI);
        if (C.pump < 2.2 && Math.random() < dt * 14) g.particles.burst(C.grow.x + 0.5, 0.4 + Math.random() * 2.2, C.grow.z + (Math.random() - 0.5) * 0.6, '#bff8ff', 1, 0.9);
        if (C.pump >= 2.4) { C.pump = null; C.glow.emissiveIntensity = 1.1; }
      }
    }
  }

  applyFlags() {
    const f = this.f;
    this.later = []; this.pendingLine = null; this.pumpIn = null; this.yardHeard = false;
    this.build();
    const C = this.parts.cave; if (C) { C.pump = null; this.setGrowth(f.pr_growth || !f.pr_v2 ? 1 : 0); }
    if (this.parts.house) this.parts.house.shake = 0;
    // (TUT-MYSTERY: the near barrel aside once the joint is found, in chapter 1; put back afterwards)
    this.setBarrel(!!f.pr_barrel && this.on);
    this.lookObj = null; this.lookT = 0;
  }
}


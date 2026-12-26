// DINOFLY-206 (the flight itself: ../dinofly206.js; docs/lba-maturity/DINOFLY-206.md): when the Dino-Fly flies, where
// from, and the first flight's story moment. Not a chapter: the director (index.js) asks it beside the chapter, as it asks
// the town cart and the lines. Nothing here runs without ?dinofly206=1 (every hook below answers "no" then).
//
// When he flies (no save field: read from the story and three flags):
//   before chapter 10 (`network`; chapter 14 of the expanded campaign)   never: he naps, as before
//   chapter 10, before the harness   Baldino waits in the garden on Citadel (while Twinsen is on Citadel and fewer than
//                 five relays are lit) with the harness made of the glider's spare parts; talking to him, or to the
//                 Dino-Fly, plays the moment, then the first flight (df_first once he has landed). After five relays
//                 Baldino is at the shaft as the chapter has him; the harness then waits for chapter 11.
//   chapter 10 after the first flight, chapters 11–12, the epilogue, free play   flights open between the perches
//   a save past chapter 10 that never saw the moment   flights open at once (the first from the garden has Twinsen's
//                 one line), nothing to replay
// Always: Twinsen himself (not Zoé), out of a fight, from a perch (the garden, by the Dino-Fly himself; Desert Island's
// and the Hamalayi's perch posts by their glider fields). Landings only at the perches (no gate skipped).
// Flags: df_first (the harness moment and first flight done), df_best_<way>, df_perfect_<way> (the prize paid), df_x
// (the X on Bald Mountain seen). All absent in older saves.
import * as THREE from 'three';
import { DF206, PERCHES, perch, startFlight } from '../dinofly206.js';
import { regionOf } from '../travel.js';
import { mergeStatic } from '../../engine/merge.js';
import { MAT } from '../props.js';
import '../text/dinofly206.js';

// Baldino in the garden: by the Dino-Fly's flank, facing him
const BAL_GARDEN = { x: -50.8, z: 72.6, a: Math.atan2(-2.9, -2.0) };
const NONE = [];

export class DinoFlyService {
  constructor(story) {
    this.story = story; this.game = story.game;
    this.on = DF206;
    if (!this.on) return;
    // the garden Dino-Fly's prompt and E (dinofly.js asks W.dinoflyHook first)
    const W = this.game.world;
    W.dinoflyHook = {
      label: (S) => (this.open() && !S.asleep() ? 'p_dfly' : null),
      talk: (g, S) => {
        if (this.pending() && regionOf(g) === 'citadel') { this.beat(); return true; }
        if (this.open() && !S.asleep()) { this.call(perch('citadel')); return true; }
        return false;
      },
    };
  }
  get f() { return this.game.flags; }
  idx(key) { return this.story.chapters.findIndex((c) => c.key === key); }
  key() { return this.story.cur?.key; }
  // chapter 10 or later in this campaign's order
  reached() { const i = this.idx('network'); return i >= 0 && this.story.index >= i; }
  // the harness moment waits (chapter 10, the chapter begun, before five relays, not had yet)
  pending() {
    if (!this.on || this.key() !== 'network' || this.f.df_first) return false;
    const ch = this.story.cur;
    return !!this.f.c10_started && (ch.done?.() ?? 0) < 5 && this.game.hero?.body !== 'zoe';
  }
  // the flights open now
  open() {
    if (!this.on || !this.reached() || this.game.hero?.body === 'zoe') return false;
    if (this.key() === 'network') return !!this.f.df_first;
    return true;
  }

  // ---------------------------------------------------------------- chapter 10's hooks (network.js asks)
  openLines() { return this.on ? [['baldino', 'df_bal_open']] : NONE; }
  objSub(ch) { return this.pending() ? ch.sub(false, 'df_sub') : ''; }
  place(id) {
    if (id !== 'baldino' || !this.pending()) return undefined;
    return regionOf(this.game) === 'citadel' ? { ...BAL_GARDEN } : undefined;
  }
  markers() {
    if (!this.pending() || regionOf(this.game) !== 'citadel') return NONE;
    return (this._mk ??= [{ x: BAL_GARDEN.x, z: BAL_GARDEN.z, kind: 'star', color: '#ffcf4a', r: 7, edge: true }]);
  }
  talkFirst(npc) {
    if (!this.on || npc?.def?.id !== 'baldino' || !this.pending() || regionOf(this.game) !== 'citadel') return false;
    this.beat();
    return true;
  }

  // ---------------------------------------------------------------- the harness moment (chapter 10)
  beat() {
    const g = this.game, ch = this.story.cur;
    if (g.inFight?.()) { g.hud.toast('df_busy'); return; }
    ch.chain([['baldino', 'df_bal_1'], ['hero', 'df_tw_1'], ['baldino', 'df_bal_2'], ['baldino', 'df_bal_3'], ['narrator', 'df_ready'], ['dinofly', 'df_dino_ready']], () => this.menu(perch('citadel'), { first: true }));
  }

  // ---------------------------------------------------------------- the perches
  perchHere() {
    const g = this.game, r = regionOf(g);
    if (g.room && !g.room.outdoor) return null;
    return PERCHES.find((p) => !p.off && p.region === r) || null;
  }
  // a far perch's post (Desert Island, the Hamalayi): built in its region's group once the region is built and the
  // flights are open there; merged
  buildPost(p) {
    const g = this.game, R = g.regions?.built?.(p.region);
    if (!R?.group || !p.post || R._dfPost) return;
    const root = new THREE.Group(); root.name = 'dfPerch'; R.group.add(root);
    const o = R.group.position, PH = g.physics, wood = MAT.wood('dark'), rope = MAT.wood('honey');
    const put = (geo, m, x, y, z, ry = 0, rz = 0) => { const s = new THREE.Mesh(geo, m); s.position.set(x - o.x, y - o.y, z - o.z); s.rotation.set(0, ry, rz); s.castShadow = true; s.receiveShadow = true; root.add(s); };
    const x = p.post.x, z = p.post.z, y = PH.groundAt(x, z, 60), a = Math.atan2(p.spot.x - x, p.spot.z - z);
    put(new THREE.CylinderGeometry(0.09, 0.12, 3.0, 7), wood, x, y + 1.5, z);
    put(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 6), wood, x, y + 2.85, z, a, Math.PI / 2);   // (the perch's bar, across)
    put(new THREE.TorusGeometry(0.22, 0.035, 5, 12), rope, x, y + 2.45, z, a);   // (the harness ring hanging under it)
    PH.add({ type: 'cyl', x, z, r: 0.14, top: y + 3.0, noStand: true, seeThrough: true });
    mergeStatic(root);
    R._dfPost = root;
  }
  interactables(consider, dist) {
    if (!this.on || !this.open()) return;
    const p = this.perchHere();
    if (!p || p.garden) return;   // (the garden: the Dino-Fly himself answers, dinofly.js)
    this.buildPost(p);
    consider(dist(p.at.x, p.at.z), p.r, { kind: 'dfPerch', perch: p, label: 'p_dfcall' });
  }
  interact(it) {
    if (it.kind !== 'dfPerch') return false;
    if (this.open()) this.call(it.perch);
    return true;
  }
  // E at a perch: Twinsen's own line the first time after chapter 10 (no harness moment had), then the list
  call(from) {
    const g = this.game;
    if (g.inFight?.()) { g.hud.toast('df_busy'); return; }
    if (!this.f.df_first && this.key() !== 'network') { this.story.cur.chain([['hero', 'df_tw_self']], () => this.menu(from, { first: true, self: true })); return; }
    if (this.story.dome?.tell(from, () => this.menu(from, {}))) return;   // (DOME-209: what he saw from the air, once)
    this.menu(from, {});
  }
  menu(from, o) {
    const g = this.game, dests = PERCHES.filter((p) => !p.off && p.region !== from.region);
    g.audio.play('select');
    const dome = o.first ? null : this.story.dome?.dest(from);   // (DOME-209: the slate islet, from the garden, once seen)
    g.openMenu('df_title', dests.map((p) => ({ key: p.name, id: p.id, note: '' })).concat(dome ? [dome] : []), (it) => {
      if (it.id === 'dome') { this.story.dome.fly(); return; }
      startFlight(g, from.id, it.id, { first: !!o.first, onLand: () => this.landed(o) });
    });
  }
  // back in play at the destination: the first flight's end (the flag; Baldino back to his workshop; Twinsen's line)
  landed(o) {
    const g = this.game, f = this.f;
    if (!o.first || f.df_first) return;
    f.df_first = true;
    this.story.refreshCast(); g.updateObjective();
    if (!o.self) this.story.cur.chain([['hero', 'df_tw_land'], ['dinofly', 'df_dino_land']], () => g.save(false));
  }
}

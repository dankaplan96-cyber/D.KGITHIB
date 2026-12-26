// LIFE-165 phase B, the Hacienda (docs/lba-maturity/LIFE-165.md, "Who Rides the Plate" and mini-boss B1): the quest
// through the bar, the courtyard and the two baths, and the cistern tick under the baths. Not a chapter: the director
// (index.js) asks it beside phase A (life165.js) and the Water Office (life165b.js).
//   - the quest, one line each from the people already there (ROOMS-161, PEOPLE-162): Tomas and the owner in the bar
//     (warm drinks at the cold price; "the cold room's shut"), Old Fennet in the courtyard (the owner went down "for
//     ice"; nobody goes down now but Tamsin), Tamsin in the women's bath (she rides the plate; something knocks down
//     there, and the water came up warm), Doval in the men's bath (the plate goes down; he oils it). From then the
//     knocking is heard under the plate;
//   - B1, the cistern tick (`hc_secret`): a strainer-tick like the well's in chapter 1 (well71.js's rig, its strainer and
//     its numbers, TICK), wedged in the cistern basin's outflow grate so the basin stands and warms. Out of the grate it
//     guards the floor and the landing: it plants (its tell) and charges in a straight line. A charge that ends at the
//     east channel's edge north of the boat goes into the running water, and the current pins it against the landing's
//     north post with the clasp on its back in the open: a ball or a blow there costs it a third (three phases: a quicker
//     tell, then a second charge, and 2 then 3 mites out of the outflow). Its shell turns everything else. The lift's
//     plate and the floor round it are never in its lanes. A lost fight is the game's own Game Over → Retry (the room's
//     autosave at the lift's foot), the tick back in the grate; nothing of the fight is saved;
//   - after it: the basin drains into the channel again (the warm tint and the steam gone), the empty strainer hangs on
//     the post; the owner pays 10 kashes for the repair, and from then a cold drink at his counter gives a little life
//     back once per visit; Tamsin's bucket comes up cold; in Kesh's "after" the courtyard fountain trickles.
// Window: Kesh open (chapter 4, dig) to the end. Flags: only l165_hc1 … l165_hc4 (the four talks), l165_hc5 (1 the
// cistern runs, 2 the owner has paid) and l165_b_tick (beaten). Nothing on the main path depends on any of it.
// `?life165=old` or `?life165d=old`: none of it.
import * as THREE from 'three';
import { ChapterBase } from './base.js';
import { LIFE165_ON } from '../life165.js';
import { createMiteRig, createEnemy } from '../enemies.js';
import { strainerMesh } from '../wellworks.js';
import { TICK } from './well71.js';
import { MAT, cyl, rbox, plane } from '../props.js';
import '../text/life165d.js';

export const LIFE165D = typeof location === 'undefined' || !/[?&]life165d=old\b/.test(location.search);
// FIGHT-1812 (PLAY-1812, the local agent's play on the real GPU: "stepping aside moves Twinsen off the line, so the charge
// doesn't end at the channel; standing still pins it every time, at 2 life points"): its aim locks earlier in the tell
// (a flash and a grind tell him: now step aside), and a charge aimed at him by the channel's edge runs on into the water
// whether he is still there or not; a charge that stops short of the water says why, once; the hint says it plainly and
// comes sooner. ?fight1812=old as before
const F1812 = typeof location === 'undefined' || !/[?&]fight1812=old\b/.test(location.search);
const LOCK1812 = 0.55;   // (the tell's share before the aim locks: about half a second to step aside at the start)

const PAY = 10, SIP = 3;
// hc_secret's plan, in metres from its centre (rooms161.js secret(): the floor Q high, the landing DK, the water east of
// CX and south of CZ; the lift's plate north of the landing; the mooring posts at the landing's east edge)
const CX = 4.04, CZ = 8.65, DX = -2.56, DZ0 = -1.85;
// the lift's corner: the plate and the floor before it (the room's spawn). He is never charged there, and the tick never
// stays there (KEEP: its middle kept that far from the corner's, its body then clear of the plate and the spawn); a charge
// may cross it, harmlessly
const LIFT = { x: 0.9, z: -3.9 }, SAFE = { x: 0.9, z: -3.3, r: 1.6 }, KEEP = 2.3;
const POST = { x: 3.84, z: -1.25 };            // (the landing's north post: the current pins it here)
const PIN = { x: CX + 0.72, z: POST.z - 0.9 }; // (in the water, pressed against the post from upstream)
const BANK = { x: 2.75, z: -0.2 };              // (where it hauls itself out again: the landing, south of the post)
const GRATE = { x: CX, z: 9.32 };              // (the basin's outflow into the channel, the basin the south pocket)
// (wedged in the grate; out along the basin and up onto the floor west of the sacks, where it is open; its home the
//  landing's west half. The crates by the grate leave no way for its body between them and the water)
const LUMP = { x: 3.25, z: 9.3 }, WADE = { x: -1.3, z: 9.25 }, OUT = { x: -1.75, z: 7.6 }, HOME = { x: -1.0, z: 0.6 };
const SEE = 12;   // (the whole room is its ground, but for the lift's corner)
// the fight, from TICK (well71.js); per phase: the tell, a second charge, how long the post holds it, the mites
const T = { ...TICK, pin: [3.4, 2.9, 2.4] };

export class Life165D extends ChapterBase {
  constructor(story) { super(story); this.visit = 0; this._n = {}; this.P = null; this.B = null; this.mites = []; this._bar = undefined; }
  get on() { return LIFE165_ON && LIFE165D; }
  able() { const b = this.game.hero?.body; return !b || b === 'twinsen'; }
  open() { return !!this.story.kesh?.open; }
  kp() { return this.open() ? this.story.kesh.phase() : null; }
  beaten() { return !!this.f.l165_b_tick; }
  turn(id) { return (this._n[id] = (this._n[id] ?? -1) + 1); }
  near(id, r = 14) { const n = this.npc(id), h = this.game.hero.pos; return n?.present && Math.hypot(n.pos.x - h.x, n.pos.z - h.z) < r ? n : null; }
  R() { const R = this.game.room; return R?.id === 'hc_secret' && R.center ? R : null; }
  Wd(x, z) { const c = this.game.room.center; return { x: c.x + x, z: c.z + z }; }
  heroL() { const c = this.game.room.center, p = this.game.hero.pos; return { x: p.x - c.x, z: p.z - c.z }; }
  gy(x, z) { const w = this.Wd(x, z), y = this.game.physics.groundAt(w.x, w.z, 3); return Number.isFinite(y) ? y : 0.5; }
  inSafe(x, z, m = 0) { return Math.hypot(x - SAFE.x, z - SAFE.z) < SAFE.r + m; }
  inKeep(B) { return Math.hypot(B.x - SAFE.x, B.z - SAFE.z) < KEEP; }

  // ---------------------------------------------------------------- talk (asked first, after the chapter's own pending talk)
  talkFirst(npc) {
    if (!this.on || !this.able() || !this.open()) return false;
    const id = npc?.def?.id, f = this.f, g = this.game, done = this.beaten(), save = () => g.save(false);
    const say = (lines, then) => { if (this.ownFirst(npc)) return true; this.chain(lines, then); return true; };
    switch (id) {
      case 'ih_hctomas':
        if (!done && !f.l165_hc1) return say([['ih_hctomas', 'l165d_tomas_warm'], ...(this.near('ih_hacowner') ? [['ih_hacowner', 'l165d_owner_shut']] : [['hero', 'l165d_tw_shut']])], () => { f.l165_hc1 = true; save(); });
        if (done && this.turn(id) % 2 === 0) return say([['ih_hctomas', 'l165d_tomas_cold']]);
        return false;
      case 'ih_hacowner': {
        if (done && (f.l165_hc5 || 0) < 2) return say([['ih_hacowner', 'l165d_owner_down'], ['ih_hacowner', 'l165d_owner_pay']], () => { f.l165_hc5 = 2; this.story.l165.coins(PAY); save(); });
        if (done) {
          const h = g.hero, rid = g.room?.id;
          // (the drink is his as the line is said: a short line from the owner may come as a remark over his head, the game
          //  not paused, whose end waits on the clock, and he may walk off before it)
          if (h.hp < h.maxHp && this._sip !== this.visit + ':' + rid) {
            if (this.ownFirst(npc)) return true;
            this._sip = this.visit + ':' + rid; h.hp = Math.min(h.maxHp, h.hp + SIP); g.audio.play('heal'); g.hud.stats?.(h);
            this.chain([['ih_hacowner', 'l165d_owner_drink']]); return true;
          }
          if (this.turn(id) % 2 === 0) return say([['ih_hacowner', 'l165d_owner_after']]);
          return false;
        }
        if (f.l165_hc1 && this.turn(id) % 2 === 0) return say([['ih_hacowner', 'l165d_owner_repairs']]);
        return false;
      }
      case 'ih_hcsabi':
        if (!done && f.l165_hc1 && !f.l165_hc3 && this.turn(id) % 2 === 0) return say([['ih_hcsabi', 'l165d_sabi_down']]);
        return false;
      case 'ih_hcfenn':
        if (!done && f.l165_hc1 && !f.l165_hc2) return say([['hero', 'l165d_tw_ice'], ['ih_hcfenn', 'l165d_fenn_ice'], ['ih_hcfenn', 'l165d_fenn_tamsin']], () => { f.l165_hc2 = true; save(); });
        if (this.trickle() && this.turn(id) % 2 === 0) return say([['ih_hcfenn', 'l165d_fenn_trickle']]);
        return false;
      case 'l165_pava':
        if (this.trickle() && this.turn(id) % 2 === 0) return say([['l165_pava', 'l165d_pava_trickle']]);
        return false;
      case 'ih_hcmirra':
        if (!done && f.l165_hc2 && !f.l165_hc3) return say([['hero', 'l165d_tw_plate'], ['ih_hcmirra', 'l165d_tamsin_plate'], ['ih_hcmirra', 'l165d_tamsin_knock']], () => { f.l165_hc3 = true; save(); });
        if (done && this.turn(id) % 2 === 0) return say([['ih_hcmirra', this.turn(id + '#') % 2 ? 'l165d_tamsin_teeth' : 'l165d_tamsin_cold']]);
        return false;
      case 'ih_hcdov':
        if (!done && f.l165_hc3 && !f.l165_hc4) return say([['hero', 'l165d_tw_doval'], ['ih_hcdov', 'l165d_dov_plate']], () => { f.l165_hc4 = true; save(); });
        if (done && this.turn(id) % 2 === 0) return say([['ih_hcdov', 'l165d_dov_quiet']]);
        return false;
    }
    return false;
  }
  // the courtyard fountain's trickle: the cistern runs, and Kesh is past its steam (its "after")
  trickle() { return this.on && this.beaten() && this.kp() === 'after'; }

  // ---------------------------------------------------------------- the director's hooks
  onEnterRoom(id) {
    this.leave();
    if (!this.on) return;
    this.camPair();
    this.visit++;
    this._knockT = 4; this._toldShell = false; this._hint = { t: 0, pinTold: false };
    if (id === 'hc_court') this.fountain();
    if (id !== 'hc_secret' || !this.open()) return;
    this.build();
    this.reset();
  }
  onExitRoom() { this.leave(); }
  applyFlags() {
    if (!this.on) return;
    const g = this.game;
    if (g.room?.id === 'hc_court') this.fountain();
    if (this.R() && this.P?._g === g.room.group) this.reset();
  }
  // the room left (or a load): the fight's pieces put away, nothing of it kept
  leave() {
    this.clearMites();
    if (this.P) { this.P.rig.root.visible = false; this.P.tBody.done = this.P.tClasp.done = true; }
    this.B = null; this.bar(null);
  }
  // ---------------------------------------------------------------- the props (made on the room's first visit)
  build() {
    const g = this.game, R = this.R();
    if (!R || this.P?._g === R.group) return;
    const G = R.group, gp = G.position, P = (this.P = { _g: G });
    const loc = (x, y, z) => new THREE.Vector3(R.center.x + x - gp.x, y - gp.y, R.center.z + z - gp.z);
    // the tick: the game's crystal mite grown big, the rusty strainer on its back (well71.js's)
    const rig = createMiteRig(); rig.root.scale.setScalar(T.scale); rig.root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    const st = strainerMesh(); rig.parts.body.add(st); st.position.set(0, 0.34, -0.1); st.rotation.set(-0.1, 0, 0); st.scale.setScalar(0.88);
    rig.root.name = 'l165d_tick'; rig.root.visible = false; G.add(rig.root);
    P.rig = rig; P.st = st; P.loc = loc;
    // the basin's outflow grate (into the channel), and the basin's standing water, warm and dull until it runs again
    const grate = new THREE.Group(); grate.name = 'l165d_grate';
    const iron = MAT.iron();
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(cyl(0.03, 0.03, 0.62, 6), iron); m.position.set(0, 0.31, -0.6 + i * 0.24); grate.add(m); }
    for (const y of [0.12, 0.58]) { const m = new THREE.Mesh(rbox(0.06, 0.06, 1.4, 0.01), iron); m.position.set(0, y, 0); grate.add(m); }
    grate.position.copy(loc(GRATE.x, 0, GRATE.z)); G.add(grate); P.grate = grate;
    const warm = new THREE.Mesh(plane(CX - DX - 0.04, 10 - CZ - 0.04), new THREE.MeshStandardMaterial({ color: '#5e6a4a', roughness: 0.35, transparent: true, opacity: 0.55, depthWrite: false }));
    warm.rotation.x = -Math.PI / 2; warm.position.copy(loc((CX + DX) / 2, 0.03, (CZ + 10) / 2)); warm.name = 'l165d_basin'; G.add(warm); P.warm = warm;
    // the empty strainer on the post, once it is beaten
    const left = strainerMesh(); left.scale.setScalar(T.scale * 0.8); left.position.copy(loc(POST.x + 0.45, 0.45, POST.z - 0.35)); left.rotation.set(0.2, 0.9, Math.PI / 2 - 0.25);
    left.userData.clasp.rotation.z = -1.2; left.name = 'l165d_strainer'; G.add(left); P.left = left;
    // the ball's targets: the shell (it glances) and the clasp (only while the post holds it)
    const tg = (o) => { const q = { r: 0.8, material: 'armor', result: 'hit', ...o, done: true }; R.ballTargets.push(q); return q; };
    P.tBody = tg({ x: 0, y: 1, z: 0, r: T.bodyR, result: 'blocked', onHit: () => this.glance() });
    P.tClasp = tg({ x: 0, y: 1, z: 0, r: T.claspR, result: 'switch', onHit: () => this.clasp() });
    void g;
  }
  // flags → the room: the tick back in the grate (or gone), the basin warm (or running)
  reset() {
    const P = this.P; if (!P || !this.R()) return;
    this.clearMites();
    const gone = this.beaten() || !this.open();
    P.warm.visible = !this.beaten(); P.left.visible = this.beaten();
    if (gone) { this.B = null; P.rig.root.visible = false; P.tBody.done = P.tClasp.done = true; this.bar(null); return; }
    this.B = { state: 'lump', x: LUMP.x, z: LUMP.z, a: Math.PI, t: 0, cool: 1.5, hp: T.hp, phase: 1, second: false, hit: false, run: 0, len: 0, aim: 0, pinT: 0, flinch: 0 };
    P.st.visible = true; P.st.userData.clasp.rotation.x = 0; P.rig.parts.crystal.emissive.set('#30c8f0'); P.rig.root.scale.setScalar(T.scale);
    P.rig.root.visible = true;
    this.pose(0, 'idle', 0);
  }

  // ---------------------------------------------------------------- the fight
  glance() {
    const g = this.game, B = this.B; if (!B) return;
    const w = this.Wd(B.x, B.z);
    g.particles.burst(w.x, this.gy(B.x, B.z) + 1.0, w.z, '#ffd9a0', 8, 3); g.audio.play('clang', w);
    B.flinch = 0.25;
    if (B.state === 'lump') this.wake();
    if (!this._toldShell) { this._toldShell = true; g.hud.toast('l165d_toast_shell'); }
  }
  // the clasp struck while the post holds it: a third of its strength; it wrenches free, angrier. The last opens it
  clasp() {
    const g = this.game, B = this.B, P = this.P;
    if (!B || B.state !== 'pinned') return;
    B.hp = Math.max(0, B.hp - 1);
    const w = this.Wd(B.x, B.z);
    g.audio.play('clang', w); g.camRig.shake(0.22);
    g.particles.burst(w.x, this.gy(POST.x, POST.z) + 0.9, w.z, '#ffcf8a', 12, 3.5);
    P.tClasp.done = true;
    if (B.hp > 0) {
      B.state = 'wrench'; B.t = 0; B.phase = T.hp - B.hp + 1; B.second = false;
      g.audio.play('growl', w);
      P.st.userData.clasp.rotation.x = -0.35 * (T.hp - B.hp);
      P.rig.parts.crystal.emissive.set(B.phase >= 3 ? '#ff7a3a' : '#ffb04a');
      this.spawnMites(T.mites[B.phase - 1] - this.mitesAlive());
      const h = g.hero.pos; g.phaseHearts?.('l165d-heart-' + B.phase, h.x, h.y + 1.0, h.z, null);
      return;
    }
    B.state = 'freed'; B.t = 0; P.tBody.done = true;
    g.audio.play('clunk', w);
    this.win();
  }
  // beaten: the flags (all that is saved of it), the basin runs, the empty strainer stays on the post
  win() {
    const g = this.game, f = this.f, P = this.P;
    f.l165_b_tick = true; if (!f.l165_hc5) f.l165_hc5 = 1;
    for (const m of this.mites) if (m.e?.alive) g.particles.burst(m.e.pos.x, m.e.pos.y + 0.3, m.e.pos.z, '#bfae95', 8, 1.6);
    this.clearMites();
    P.st.visible = false; P.left.visible = true; P.warm.visible = false;
    const w = this.Wd(GRATE.x, GRATE.z); g.audio.play('waterRun', w);
    this.bar(null);
    g.save(false);
    this.chain([['hero', 'l165d_tw_won']]);
  }
  wake() {
    const B = this.B; if (!B || B.state !== 'lump') return;
    B.state = 'stir'; B.t = 0;
  }
  // the mites (the game's own Mite) out of the outflow, one after another. Not saved: a load starts the fight without them
  mitesAlive() { return this.mites.filter((m) => !m.e || m.e.alive).length; }
  spawnMites(n) {
    for (let i = 0; i < n; i++) { const p = this.Wd(OUT.x - 0.6 - i * 0.55, OUT.z + 0.1); this.mites.push({ pending: 0.6 + i * 0.7, p, id: 'l165d_mite' + (this._mn = (this._mn || 0) + 1) }); }
  }
  mitesStep(dt) {
    const g = this.game;
    for (const m of this.mites) {
      if (m.e || (m.pending -= dt) > 0) continue;
      const e = createEnemy(g, { id: m.id, kind: 'mite', x: m.p.x, z: m.p.z, group: 'l165d', hp: 2 });
      e.state = 'chase'; e.angle = Math.atan2(g.hero.pos.x - e.pos.x, g.hero.pos.z - e.pos.z); m.e = e;
      g.enemies.push(e);
      g.particles.burst(e.pos.x, e.pos.y + 0.3, e.pos.z, '#bfae95', 10, 2); g.audio.play('alert', e.pos);
    }
    // (their kills are the fight's, not the world's: never kept in the save's list of the beaten)
    if (g.killed?.some((k) => k.startsWith('l165d_mite'))) g.killed = g.killed.filter((k) => !k.startsWith('l165d_mite'));
  }
  clearMites() {
    const g = this.game;
    for (const m of this.mites) {
      const e = m.e; if (!e) continue;
      const i = g.enemies.indexOf(e); if (i >= 0) g.enemies.splice(i, 1);
      e.rig.root.removeFromParent(); e.shadow?.removeFromParent(); g.combatDir?.done?.(e);
    }
    this.mites = [];
    if (g.killed?.some((k) => k.startsWith('l165d_mite'))) g.killed = g.killed.filter((k) => !k.startsWith('l165d_mite'));
  }
  // the boss bar (the game's own) while the fight is on
  bar(v) { if (v === this._bar) return; this._bar = v; this.game.hud.boss?.(v, 'l165d_boss_name'); }
  // FIGHT-1812c (PLAY-1812b: "the channel and the pinned tick sit at the frame's bottom edge while Twinsen is top right"):
  // while the tick is out of its grate the room's fixed view keeps both in the frame (camera.js isoPair: it leans on the
  // middle between them, eased). Chained after any other room's own pair; installed once
  camPair() {
    const cam = this.game.camRig;
    if (!F1812 || !cam || this._pairOn) return;
    this._pairOn = true;
    const prev = cam.isoPair, v = new THREE.Vector3();
    cam.isoPair = () => {
      const B = this.B, R = this.on ? this.R() : null;
      if (R && B && !['lump', 'gone'].includes(B.state)) return v.set(R.center.x + B.x, 0, R.center.z + B.z);
      return prev?.() || null;
    };
  }
  fightOn() { const B = this.B, g = this.game; return !!B && !['lump', 'stir', 'freed', 'gone'].includes(B.state) && g.state === 'play' && !g.trans; }
  // a world move of the tick through the room's physics (walls, crates, the water's edge), its feet on the floor
  move(dx, dz) {
    const g = this.game, B = this.B, c = this.game.room.center;
    const pr = (this._probe ??= { pos: new THREE.Vector3(), radius: T.body, onGround: true, vy: 0 });
    pr.pos.set(c.x + B.x, this.gy(B.x, B.z), c.z + B.z);
    const x0 = pr.pos.x, z0 = pr.pos.z;
    g.physics.move(pr, dx, dz);
    // (the lift's corner is never its ground: no walk goes deeper into it; a charge may cross it)
    const lx = pr.pos.x - c.x, lz = pr.pos.z - c.z, k1 = Math.hypot(lx - SAFE.x, lz - SAFE.z), k0 = Math.hypot(B.x - SAFE.x, B.z - SAFE.z);
    if (B.state !== 'charge' && k1 < KEEP && k1 < k0) { pr.pos.x = x0; pr.pos.z = z0; }
    B.x = pr.pos.x - c.x; B.z = pr.pos.z - c.z;
    return Math.hypot(pr.pos.x - x0, pr.pos.z - z0);
  }
  // its tell's length now (the difficulty's windup; a second charge's own, shorter)
  tellOf(B) { const D = this.game.combatDir?.diff || { windup: 1 }; return (B.second ? T.tell2 : T.plant * T.tell[B.phase - 1]) * D.windup; }
  // a charge stopped by the water's edge on the channel's side, north of the boat: into the current
  atChannel() { const B = this.B; return B.x > CX - T.body - 0.15 && B.z < DZ0 + 1.15 && B.z > -9.6 && Math.sin(B.aim) > 0.2; }
  // a walk that finds its way round a crate or a barrel: straight on if it can, else the nearest heading that goes
  walk(dir, step, dt) {
    const B = this.B;
    if (B.det && (B.detT -= dt) > 0) { const a = dir + B.det; if (this.move(Math.sin(a) * step, Math.cos(a) * step) > step * 0.5) return; }
    B.det = 0;
    for (const off of [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1]) {
      const a = dir + off;
      if (this.move(Math.sin(a) * step, Math.cos(a) * step) > step * 0.5) { if (off) { B.det = off; B.detT = 0.6; } return; }
    }
  }
  step(dt) {
    const g = this.game, B = this.B, h = g.hero, H = this.heroL(), P = this.P;
    if (!B || B.state === 'gone') return;
    const D = g.combatDir?.diff || { windup: 1, cool: 1 };
    B.t += dt; B.cool = Math.max(0, B.cool - dt); B.flinch = Math.max(0, B.flinch - dt);
    const dx = H.x - B.x, dz = H.z - B.z, d = Math.hypot(dx, dz), toHero = Math.atan2(dx, dz);
    const fromHome = Math.hypot(B.x - HOME.x, B.z - HOME.z), safe = this.inSafe(H.x, H.z);
    const turn = (want, rate) => { let q = want - B.a; q = Math.atan2(Math.sin(q), Math.cos(q)); B.a += Math.max(-rate * dt, Math.min(rate * dt, q)); };
    const ph = B.phase - 1;
    let sp = 0, anim = 'idle', dir = B.a;
    switch (B.state) {
      case 'lump':
        // (wedged in the grate, shifting now and then: the knocking. It comes out once he steps off the lift's corner)
        if (Math.random() < dt * 0.4) { const w = this.Wd(GRATE.x, GRATE.z); g.audio.play('pipeKnock', w); B.flinch = 0.2; }
        if (!safe && !h.dead && g.state === 'play') this.wake();
        break;
      case 'stir':
        if (B.t > 1.2) { B.state = 'rise'; B.t = 0; g.audio.play('growl', this.Wd(B.x, B.z)); g.camRig.shake(0.15); }
        break;
      case 'rise': {
        // out of the grate, along the basin and up onto the floor
        anim = 'walk';
        const k = Math.min(1, B.t / 2.4), a = Math.min(1, k / 0.7), b = Math.max(0, (k - 0.7) / 0.3);
        B.x = LUMP.x + (WADE.x - LUMP.x) * a + (OUT.x - WADE.x) * b; B.z = LUMP.z + (WADE.z - LUMP.z) * a + (OUT.z - WADE.z) * b;
        turn(b > 0 ? toHero : -Math.PI / 2, 3);
        if (B.t > 2.4) {
          B.state = 'guard'; B.t = 0; B.cool = 1.5;
          if (this._said !== this.visit && g.state === 'play') { this._said = this.visit; this.chain([['hero', 'l165d_tw_tick'], ['hero', 'l165d_tw_tick2']]); }
        }
        break; }
      case 'guard':
        anim = 'walk'; turn(toHero, 3.2);
        if (h.dead || g.state !== 'play') break;
        if (this.inKeep(B)) { B.state = 'home'; B.t = 0; }   // (out of the lift's corner first)
        else if (d < 9 && !safe && B.cool <= 0 && Math.abs(Math.atan2(Math.sin(toHero - B.a), Math.cos(toHero - B.a))) < 0.35) { B.state = 'plant'; B.t = 0; g.audio.play('grind', this.Wd(B.x, B.z)); }
        else if (fromHome > 1.2 && (d > SEE || safe)) { B.state = 'home'; B.t = 0; }
        else if (d > 4.5 && !safe) { sp = T.walk * 0.6; dir = B.a; }   // (it closes in, slowly)
        break;
      case 'plant': {
        // the tell: front legs planted, the rim dragged back over the stone (sparks), its aim held until aimLock
        anim = 'crouch';
        const tell = this.tellOf(B);
        const lockK = F1812 ? LOCK1812 : T.aimLock;
        if (B.t < tell * lockK) { turn(toHero, 4); B.aim = B.a; B.len = Math.min(11, d + 2.2); B.locked = false; }
        else if (F1812 && !B.locked) {
          // (locked: a flash at its feet and the grind again; aimed at him by the channel's edge, it runs on into the water)
          // (PLAY-1812b: at its feet the flash was hidden by its own shell: above the shell now, larger, with a gold ring)
          B.locked = true; const w = this.Wd(B.x, B.z), y0 = this.gy(B.x, B.z);
          g.particles.burst(w.x, y0 + 1.7, w.z, '#ffffff', 26, 3.6); g.particles.burst(w.x, y0 + 1.2, w.z, '#ffe27a', 14, 2.4); g.audio.play('grind', w);
          // (PLAY-1812b: it pinned only from the very edge: aimed east at him anywhere in the channel's band, it runs on in)
          if (Math.sin(B.aim) > 0.2 && CX - H.x < 5.0 && H.z < DZ0 + 1.15 && H.z > -9.6) B.len = 11;
        }
        if (Math.random() < dt * 9) { const w = this.Wd(B.x - Math.sin(B.a), B.z - Math.cos(B.a)); g.particles.burst(w.x, this.gy(B.x, B.z) + 0.15, w.z, '#ffd27a', 2, 2.2); }
        if (safe && B.t < tell * (F1812 ? LOCK1812 : T.aimLock)) { B.state = 'guard'; B.t = 0; B.cool = 0.6; break; }   // (he stepped back to the lift)
        if (B.t > tell) { B.state = 'charge'; B.t = 0; B.hit = false; B.run = 0; g.audio.play('swingHeavy', this.Wd(B.x, B.z)); }
        break; }
      case 'charge': {
        anim = 'lunge'; dir = B.aim; sp = T.speed;
        if (!B.hit && d < T.reach && !h.dead && !safe) { B.hit = true; const w = this.Wd(B.x, B.z); h.damage(T.dmg, new THREE.Vector3(w.x, h.pos.y, w.z), true); }
        if (B.run >= B.len || B.t > 2.2) {
          if (T.double[ph] && !B.second && !h.dead && !safe) { B.second = true; B.state = 'plant'; B.t = 0; g.audio.play('grind', this.Wd(B.x, B.z)); }
          else { B.second = false; B.state = 'recover'; B.t = 0; this.short1812(); }
        }
        break; }
      case 'recover': anim = 'idle'; if (B.t > T.recover || this.inKeep(B)) { B.state = fromHome > 1.5 && (d > 7 || safe || this.inKeep(B)) ? 'home' : 'guard'; B.t = 0; B.cool = T.cool * D.cool; } break;
      case 'home':
        anim = 'walk'; dir = Math.atan2(HOME.x - B.x, HOME.z - B.z); sp = T.walk; turn(dir, 4);
        if (fromHome < 0.5 || (!safe && !this.inKeep(B) && B.cool <= 0 && d < SEE - 2)) { B.state = 'guard'; B.t = 0; }
        break;
      case 'swept': {
        // into the running channel, and down it against the post
        anim = 'walk'; turn(Math.PI, 5);
        if (B.x < PIN.x) B.x = Math.min(PIN.x, B.x + 3.0 * dt);
        B.z += Math.sign(PIN.z - B.z) * Math.min(Math.abs(PIN.z - B.z), T.swept * dt);
        if (Math.random() < dt * 20) { const w = this.Wd(B.x, B.z); g.particles.burst(w.x, 0.3, w.z, '#d8f6ff', 2, 2.5); }
        if (B.x >= PIN.x - 0.01 && Math.abs(B.z - PIN.z) < 0.02) { B.state = 'pinned'; B.t = 0; B.pinT = 0; g.audio.play('clang', this.Wd(POST.x, POST.z)); g.camRig.shake(0.15); }
        break; }
      case 'pinned':
        // it pushes against the water: the clasp on its back is in the open
        anim = 'walk'; B.pinT += dt; turn(Math.PI, 5);
        if (Math.random() < dt * 12) { const w = this.Wd(B.x + 0.3, B.z - 0.6); g.particles.burst(w.x, 0.35, w.z, '#d8f6ff', 2, 2); }
        if (B.pinT > T.pin[ph]) { B.state = 'climb'; B.t = 0; g.audio.play('grind', this.Wd(B.x, B.z)); }
        break;
      case 'climb': case 'wrench': {
        // missed (or struck): it hauls itself off the post onto the landing south of it (away from the lift's corner)
        anim = B.state === 'wrench' ? 'windup' : 'walk';
        const tx = BANK.x, tz = BANK.z, k = Math.min(1, dt * 2.6);
        B.x += (tx - B.x) * k; B.z += (tz - B.z) * k; turn(B.state === 'wrench' ? toHero : -Math.PI / 2, 3);
        if (B.t > 1.3) { B.state = 'recover'; B.t = 0; B.second = false; }
        break; }
      case 'freed': {
        // its clasp open, the strainer off: it lets go of the post and the current takes it away down the channel
        anim = 'walk';
        if (B.t < 0.8) B.x = Math.min(6.7, B.x + 2.5 * dt); else { B.x += (6.7 - B.x) * Math.min(1, dt * 3); B.z += T.swept * dt; }
        P.rig.root.scale.setScalar(T.scale * Math.max(0.05, 1 - Math.max(0, B.t - 0.8) / 2.6));
        if (B.t > 3.4) { B.state = 'gone'; P.rig.root.visible = false; this.B = null; return; }
        break; }
    }
    // moving: through the room's physics; a charge counts the way it really went, and stops where it is stopped
    if (sp > 0 && B.state === 'charge') {
      const moved = this.move(Math.sin(dir) * sp * dt, Math.cos(dir) * sp * dt), w = this.Wd(B.x, B.z);
      B.run += moved;
      // (at the channel's edge, heading out over it: into the water, whether the edge stopped it or it slid along)
      if (this.atChannel()) { B.state = 'swept'; B.t = 0; B.second = false; g.audio.play('gurgle', w); g.particles.burst(w.x + 1, 0.4, w.z, '#d8f6ff', 14, 3); }
      else if (moved < sp * dt * 0.3 && B.t > 0.08) { B.state = 'recover'; B.t = 0; B.second = false; g.audio.play('thump', w); g.camRig.shake(0.2); this.short1812(); }
    } else if (sp > 0) this.walk(dir, sp * dt, dt);
    this.solid(dt);
    this.pose(dt, anim, sp);
  }
  // he cannot walk through it; pressed against it in a corner he shoves it aside, or squeezes past (well71's STUCK-SWEEP)
  solid(dt) {
    const g = this.game, B = this.B, h = g.hero, H = this.heroL();
    if (!B || h.dead || ['lump', 'stir', 'swept', 'pinned', 'freed', 'gone'].includes(B.state)) { this.pressT = 0; this.shoving = this.squeeze = false; return; }
    const R0 = T.body + 0.4, ex = H.x - B.x, ez = H.z - B.z, e = Math.hypot(ex, ez);
    const pressing = h.wantsMove && (h.speed ?? 0) < 0.6 && e < R0 + 0.06;
    this.pressT = pressing ? (this.pressT || 0) + dt : 0;
    if (this.pressT > 0.4) this.shoving = true;
    if (this.shoving && !(h.wantsMove && e < R0 + 0.15)) this.shoving = false;
    if (this.shoving && e > 1e-3) { const step = 2.0 * dt; if (this.move((-ex / e) * step, (-ez / e) * step) < step * 0.3) this.squeeze = true; }
    if (this.squeeze && e > R0 + 0.2) this.squeeze = false;
    if (e < R0 && e > 1e-3 && !this.squeeze && !this.shoving) {
      const want = Math.min(R0 - e, 6 * dt + 0.02), hx = h.pos.x, hz = h.pos.z;
      g.physics.move(h, (ex / e) * want, (ez / e) * want);
      const left = want - Math.hypot(h.pos.x - hx, h.pos.z - hz);
      if (left > 0.005) this.move((-ex / e) * left, (-ez / e) * left);   // (what the push could not do, the tick gives way)
    }
  }
  pose(dt, anim, sp) {
    const B = this.B, P = this.P, rig = P.rig, o = rig.root;
    rig.play(anim); rig.update(dt, B.state === 'pinned' ? 2.2 : sp > 0 ? Math.min(1.5, sp / 3) : B.state === 'guard' ? 0.25 : 0);
    const water = ['swept', 'pinned', 'freed'].includes(B.state) || (B.state === 'lump' || B.state === 'stir') || (B.state === 'rise' && B.t < 0.5);
    const y = water ? 0.05 - (B.state === 'freed' ? Math.max(0, B.t - 0.8) * 0.25 : 0) : this.gy(B.x, B.z);
    o.position.copy(P.loc(B.x, y + (B.state === 'pinned' ? Math.sin(B.t * 18) * 0.03 : 0), B.z));
    o.rotation.set(B.state === 'pinned' || B.state === 'swept' ? -0.35 : 0, B.a + (B.flinch > 0 ? Math.sin(B.flinch * 40) * 0.08 : 0) + (B.state === 'stir' ? Math.sin(B.t * 11) * 0.05 : 0), 0);
    const drag = B.state === 'plant' ? Math.min(1, B.t / (T.plant * 0.5)) : 0;
    P.st.position.z = -0.1 - 0.12 * drag;
    // the ball's targets follow it (world): the shell glances while it is loose; the clasp, while the post holds it
    const w = this.Wd(B.x, B.z), live = !['freed', 'gone'].includes(B.state);
    P.tBody.x = w.x; P.tBody.z = w.z; P.tBody.y = y + 0.9; P.tBody.done = !live || B.state === 'pinned' || B.state === 'swept';
    const c = P.st.userData.clasp; o.updateMatrixWorld(true); c.getWorldPosition(this._cw ??= new THREE.Vector3());
    P.tClasp.x = this._cw.x; P.tClasp.z = this._cw.z; P.tClasp.y = this._cw.y + 0.15; P.tClasp.done = B.state !== 'pinned';
    P.st.userData.glint.visible = B.state === 'pinned';
    if (B.state === 'pinned') { c.rotation.z = Math.sin(B.t * 7) * 0.08; P.st.userData.glint.material.opacity = 0.55 + 0.45 * Math.sin(B.t * 6); }
  }
  // a fist or a blow: on the clasp while the post holds it, it counts; anywhere else the shell turns it
  meleeHit(o) {
    const B = this.B;
    if (!this.on || !this.R() || !B || ['freed', 'gone', 'lump'].includes(B.state)) return false;
    const w = this.Wd(B.x, B.z);
    if (o.hitSet.has(B) || !o.inArc(w.x, w.z, T.body + (B.state === 'pinned' ? 0.55 : 0.3))) return false;
    o.hitSet.add(B);
    if (B.state === 'pinned') { this.clasp(); return true; }
    const g = this.game, h = g.hero;
    g.impact(w.x, this.gy(B.x, B.z) + 1.0, w.z, 'armor', 'blocked');
    const a = Math.atan2(h.pos.x - w.x, h.pos.z - w.z); h.kb?.set(Math.sin(a) * 5, Math.cos(a) * 5);
    B.flinch = 0.25;
    if (!this._toldShell) { this._toldShell = true; g.hud.toast('l165d_toast_shell'); }
    return true;
  }
  // FIGHT-1812: a charge that ended short of the channel: why (PLAY-1812b: once a fight was too little, he moved off the
  // spot after each pin; up to three times, 25 s apart, wherever it stopped)
  short1812() {
    const B = this.B, H = this._hint, now = this.game.time ?? performance.now() / 1000;
    if (!F1812 || !B || (H.shortN || 0) >= 3 || now - (H.shortAt ?? -1e9) < 25) return;
    H.shortN = (H.shortN || 0) + 1; H.shortAt = now; this.game.hud.toast('l165d_hint_short', null, 6000);
  }
  // the way told again while he struggles (well71's TICK-302): the water, then the clasp
  hints(dt) {
    const g = this.game, B = this.B, H = this._hint;
    if (!B || !this.fightOn() || g.hero.dead || g.state !== 'play') return;
    if (B.state === 'swept' || B.state === 'pinned') H.t = 0;
    else if ((H.t += dt) > (F1812 ? 20 : 30)) { H.t = -60; g.hud.toast(F1812 ? 'l165d_hint_water2' : 'l165d_hint_water', null, F1812 ? 9000 : 7000); }
    if (B.state !== 'pinned') H.pinTold = false;
    else if (!H.pinTold && B.pinT > 1.2 && B.hp === T.hp) { H.pinTold = true; g.hud.toast('l165d_hint_clasp', { ball: g.hud.kref?.('ball') ?? 'F' }, 5000); }
  }
  update(dt) {
    if (!this.on) return;
    const g = this.game;
    // the knocking under the men's bath's plate, once Tamsin has told of it (until the cistern runs)
    if (g.room?.id === 'hc_mbath' && this.f.l165_hc3 && !this.beaten() && this.open() && g.state === 'play' && !g.trans) {
      if ((this._knockT -= dt) <= 0) {
        this._knockT = 5 + Math.random() * 3;
        const c = g.room.center, w = { x: c.x - 0.34, z: c.z + 0.9 };
        g.audio.play('pipeKnock', w); g.particles.burst(w.x, 0.1, w.z, '#bfae95', 5, 1.0);
        if (this._knew !== this.visit && !this._knewOnce) { this._knew = this.visit; this._knewOnce = true; this.chain([['hero', 'l165d_tw_knock']]); }
      }
    }
    if (g.room?.id === 'hc_court' && this._fount?.visible && Math.random() < dt * 3) { const p = this._fount.userData.at; g.particles.burst(p.x, p.y, p.z, '#cfeefa', 1, 0.5); }
    if (!this.R() || !this.P) return;
    // the basin: warm and steaming while the tick holds the grate; running into the channel once it is gone
    if (Math.random() < dt * 4) {
      const w = this.Wd(this.beaten() ? GRATE.x + 0.3 : DX + 0.4 + Math.random() * (CX - DX - 0.8), GRATE.z + (Math.random() - 0.5) * 0.9);
      g.particles.burst(w.x, 0.2, w.z, this.beaten() ? '#cfeefa' : '#e8ece6', 1, this.beaten() ? 1.4 : 0.6);
    }
    if (!this.B) return;
    if (g.state === 'play' && !g.trans) { this.step(dt); this.mitesStep(dt); this.hints(dt); }
    this.bar(this.fightOn() ? Math.max(0, this.B?.hp ?? 0) / T.hp : null);
  }

  // ---------------------------------------------------------------- the courtyard fountain's trickle
  fountain() {
    const g = this.game, R = g.room;
    if (R?.id !== 'hc_court' || !R.group || !R.center) return;
    if (this._fount?.parent !== R.group) {
      const G = R.group, gp = G.position, FX = -0.21, FZ = 0.59;
      const o = new THREE.Group(); o.name = 'l165d_trickle';
      const wet = new THREE.MeshStandardMaterial({ color: '#9fd4e6', roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.6, depthWrite: false });
      const s = new THREE.Mesh(cyl(0.022, 0.03, 0.62, 8), wet); s.position.set(0, 1.93, 0); o.add(s);   // (from the spout to the bowl)
      const pool = new THREE.Mesh(cyl(0.5, 0.5, 0.02, 18), wet); pool.position.set(0, 1.58, 0); o.add(pool);
      o.position.set(R.center.x + FX - gp.x, -gp.y, R.center.z + FZ - gp.z);
      o.userData.at = { x: R.center.x + FX, y: 1.62, z: R.center.z + FZ };
      G.add(o); this._fount = o;
    }
    this._fount.visible = this.trickle();
  }
}


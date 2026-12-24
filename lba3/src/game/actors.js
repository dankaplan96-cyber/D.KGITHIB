// Actors: the hero, NPCs, Grey Sentinels (+ the Warden), the magic ball,
// projectiles, pickups and particles.
import * as THREE from 'three';
import { warmMaterial } from '../engine/warmup.js';
import { createHumanoid, createBlobShadow, placeBlobShadow, RUN186 } from '../engine/rig.js';
import { createCharacter, addSilhouette, writeBodyStencil, LOOKS, dressVariant } from './characters.js';
import { TrackRunner } from '../engine/scripts.js';
import { angleDiff, dampAngle, clamp } from '../engine/math.js';
import { HeroCombat, COMBAT } from './combat.js';
import { WATER_FLOOR, GRAVITY, STUCK282_OLD, STUCK288_OLD, STUCK301_OLD, FALL613 } from '../engine/physics.js';
import { SoftParticles } from '../engine/softfx.js';
import { PAD1412 } from '../engine/input.js';
import { PAD_LINE, PAD_FIXED, PAD_RETURN } from '../engine/padcam2312.js';
import { offScene } from './offscene.js';
import { SlashTrail } from './slashtrail.js';
import { coinGeo, heartGeo, flaskGeo, cloverGeo, crystalModel, bonusMat } from './bonuslook.js';
import { gemGeo, crystalShell, crystalCore } from './crystallook.js';
import { GEMS1812, gemsIdle, gemsSpawned, gemsTake } from './gems1812.js';   // (GEMS-1812: the pickups' idle and pickup moment)
import { workHands, heroHands } from './workhands.js';
import { STR } from './i18n.js';
import { USEACT, useOf, familyOf } from '../engine/useact.js';   // (USEACT-2312)
import { attachKit } from './npckit179.js';
import { ballGeo, ballMaterial, ballEmissive, ballGlowTexture, swordMeshes } from './equiplook.js';
import { DISCAIM, isDigDisc } from './discaim2012.js';   // (DISCAIM-2012: a throw at one of the dig's discs is answered by that disc)
import { GEARAIM, isPumpGear } from './gearaim2212.js';   // (?gearaim2212=old)
const PADSEARCH613 = typeof location === 'undefined' || !/[?&]padsearch613=old\b/.test(location.search);
// LASSE-1512 (a tester, 15.12: "I am a little annoyed with the aim-lines for ball throwing and the continues jumping
// ability"; the owner's choices). AIMLINE: the ball's guide (MagicBall.preview's dots and ring) thinner and fainter; it
// shows only while a throw charges, as before (not while locked on), and goes on leaving play (combat.js Targeting.hide).
// JUMPREP: one press, one jump — a take-off ends the coyote grace (a second press just after a standing take-off
// jumped again in the air: 1.53 m, not 1.14; a held key was already one jump: Input.pressed is an edge), and after a
// jump's landing the ground holds him JUMP_REST s before the next take-off (a press in the air or in that beat is kept and jumps when it
// ends). Height, length and speed unchanged; the hop-pack reads the key itself (jetpack.js). `?aimline=old`,
// `?jumprep=old`: as before.
export const AIMLINE = typeof location === 'undefined' || !/[?&]aimline=old\b/.test(location.search);
const JUMPREP = typeof location === 'undefined' || !/[?&]jumprep=old\b/.test(location.search);
const RET_BAND = (8 * Math.PI) / 180, RET_NEW = (10 * Math.PI) / 180, RET_FLICK = 7, RET_FLICK_S = 0.1, RET_REST = 0.12, RET_FADE = (120 * Math.PI) / 180;   // (PADCAM-2312: Hero._retLine)
const LINE_BACK = 0.5;   // (PADCAM-2312: Hero.inputYaw)
export const JUMP_REST = 0.2, JUMP_KEEP = 0.12;   // (JUMP_KEEP: a press kept past the rest's end, for a long frame)

export const BEHAVIOURS = ['normal', 'athletic', 'aggressive', 'discreet'];
// The jump (CONTROL-FEEL, WORKLIST #31; the user: "the jump is too high"). LBA2's jump (ANIM.HQR 71, the hero's File3D
// jump in every behaviour; docs/LBA2_MEASUREMENTS.md "Jump and dodges") rises 714 of Twinsen's 1238 units (0.577 H) and
// carries him 1919 units (1.55 H) forward. Here the same height and length, H = 2.065 m: 1.19 m up, 3.2 m along (it was
// 1.77 m up, 3.6 m at a run). The time in the air stays 0.72 s (LBA2 crouches 0.52 s first and floats 1.0 s; ours keeps
// its quick 0.09 s crouch), so the jump has its own gravity (`g`) until he is back down at his take-off height; a fall
// further, the ball, enemies and pickups keep GRAVITY. A run's speed is trimmed to `speed` at the take-off and in the
// air. The landing looks and sounds as before (`feel`: the take-off speed its squash and dust were tuned on).
export const JUMP = (() => {
  const H = 2.065, apex = (714 / 1238) * H, len = (1919 / 1238) * H, air = 0.72;
  return { apex, len, air, vy: (4 * apex) / air, g: (8 * apex) / (air * air), speed: len / air, feel: 9.6 };
})();
// How each behaviour moves, from LBA2 itself (CTRL-1; docs/COMBAT.md "Movement and camera"). Speeds are the root motion
// of the original walk / back-step anims (ANIM.HQR 1/2, 67/68, 83/84, 94/95: distance per loop ÷ loop time, in body
// heights H = 1238 units, here 2.065 m): Normal 0.97 / 0.86 H/s, Athletic 2.40 / 1.14, Aggressive 1.22 / 0.79,
// Discreet 0.32 / 0.32. Turning while moving is 90°/s in every behaviour (OBJECT.CPP ManualRealAngle: 1024 of 4096 a
// second, no ramp); standing, the turn-on-the-spot anims (3/4, 69/70, 85/86, 96/97: root rotation ÷ time) turn
// Normal 100°/s, Athletic 169°/s, Aggressive 116°/s, Discreet 90°/s. LBA2 starts its walk after the anim's blend
// (0.14–0.4 s standing still) and stops dead; ours starts at once and ramps up in a beat (`up`, m/s²: Athletic builds
// up over ~0.45 s as the run's first keys do) and stops in < 0.2 s (`down`), with no turn-before-move delay.
export const GAITS = {
  normal: { fwd: 2.0, back: 1.78, turn: 100, up: 18, down: 30 },
  athletic: { fwd: 4.96, back: 2.36, turn: 169, up: 11, down: 30 },
  aggressive: { fwd: 2.52, back: 1.64, turn: 116, up: 22, down: 30 },
  discreet: { fwd: 0.67, back: 0.67, turn: 90, up: 8, down: 16 },
};
const WALK_TURN = Math.PI / 2;   // 90°/s while walking (and while aiming the ball with the arrows)
const DEG = Math.PI / 180;
// Twinsen: blue tunic, light trousers, brown ponytail
export const HERO_LOOK = 'twinsen';

// The sword Yorna gives Twinsen (chapter 6): a short, slightly curved blade with a brass guard. Built along
// the hand's -y (the continuation of the forearm), so arm swings read as blade swings. Its look (EQUIP-1: a broader
// sabre blade with a bevelled edge, a curved guard, pommel and wrapped grip; three meshes, shared) is equiplook.js's.
export function buildSword() {
  const g = swordMeshes(new THREE.Group());
  g.rotation.x = -0.25; // a little forward of the forearm line
  // (EQUIP-1: the blade turned a quarter about its own line: its edge leads the backhand and the overhead blow (it led
  //  with the flat), and the camera behind him sees its flat in the guard and those two swings, not a 3 px edge)
  g.rotation.y = Math.PI / 2;
  g.position.y = -0.05;
  writeBodyStencil(g); // (the hero's silhouette doesn't show through his own sword)
  return g;
}

export class Actor {
  constructor(game, rig, x, z, radius = 0.45) {
    this.game = game;
    this.rig = rig;
    this.pos = new THREE.Vector3(x, game.physics.groundAt(x, z), z);
    this.angle = 0;
    this.targetAngle = null;
    this.vy = 0;
    this.onGround = true;
    this.radius = radius;
    this.kb = new THREE.Vector2();
    game.scene.add(rig.root);
    this.shadow = createBlobShadow(radius * 1.9);
    game.scene.add(this.shadow);
  }
  distTo(o) { return Math.hypot(o.pos.x - this.pos.x, o.pos.z - this.pos.z); }
  // (ANIM-POLISH-3) a character whose feet the rig plants in the world (plantLite) is put where it stands this frame before its
  // rig's update, as the hero is (otherwise the planted foot would be solved against last frame's place, and slip by a frame's move
  // whenever it starts, stops or turns); sync() after it puts the root in the same place
  placeRig() { if (this.rig.plantLite) { this.rig.root.position.copy(this.pos); this.rig.root.rotation.y = this.angle; this.rig.plantGround = this.onGround !== false; } }
  angleTo(o) { return Math.atan2(o.pos.x - this.pos.x, o.pos.z - this.pos.z); }
  sync() {
    this.rig.root.position.copy(this.pos);
    this.rig.root.rotation.y = this.angle;
    this.shadow.visible = this.rig.root.visible || this.isHero;
    placeBlobShadow(this.shadow, this.game.physics, this.rig.root.position.x, this.rig.root.position.y, this.rig.root.position.z);
  }
  applyKnockback(dt) {
    if (this.kb.lengthSq() > 0.001) {
      this.game.physics.move(this, this.kb.x * dt, this.kb.y * dt);
      this.kb.multiplyScalar(Math.exp(-dt * 8));
    }
  }
  // SOLID-ENEMY: the height a solid body takes up (absolute y, feet to top; a flyer's hull: Drone.bodyLo / bodyHi)
  bodySpan(out) { out[0] = this.pos.y + (this.bodyLo ?? 0); out[1] = this.pos.y + (this.bodyHi ?? this.hitH ?? 1.6); return out; }
  // SOLID-ENEMY: an enemy's own move (a chase, a lunge, a bash, a knock-back) never takes it into Twinsen's body: LBA2
  // sets every actor with CHECK_OBJ_COL back out of the box it walked into (OBJECT.CPP CheckObjCol). Called after the
  // enemy's moves each frame: one distance test, and nothing at all unless he is within reach of its body. Out to the
  // rim along the line between the centres, through physics (never into a wall); an overlap it did not make (a scene
  // put them there) eases out over a few frames instead of jumping.
  keepOffHero(dt) {
    const h = this.game.hero, R = h ? h.radius + (this.bodyR || 0) : 0;
    if (!h || !this.bodyR || h.dead || !this.alive) return;
    const dx = this.pos.x - h.pos.x, dz = this.pos.z - h.pos.z;
    if (Math.abs(dx) >= R || Math.abs(dz) >= R || !levelWithHero(this, h)) return;
    const d = Math.hypot(dx, dz);
    if (d >= R) return;
    let nx, nz;
    if (d > 1e-4) { nx = dx / d; nz = dz / d; } else { nx = Math.sin(this.angle + Math.PI); nz = Math.cos(this.angle + Math.PI); }
    const k = Math.min(R - d, Math.max(0.12, 8 * dt));
    this.game.physics.move(this, nx * k, nz * k);
  }
}
// SOLID-ENEMY: does a solid body overlap Twinsen's height (his feet + 0.1 to 1.95 m)? A drone hovering over his head, or
// anything on another level, is passed under or over (LBA2's CheckObjCol tests the boxes' y too).
const _spanE = [0, 0];
export function levelWithHero(e, h) {
  const s = e.bodySpan ? e.bodySpan(_spanE) : null;
  if (!s) return Math.abs(e.pos.y - h.pos.y) < 1.2;
  return s[0] < h.pos.y + 1.95 && s[1] > h.pos.y + 0.1;
}

// SOLID-NPC: how wide a person is to walk into (the circle Twinsen's own 0.4 m is kept out of: Hero.keepApart). By
// race, from the bodies' measured girth at the belly (a Grobo's and a Sphero's round bodies are wide, a Rabbibunny is
// narrow), times the model's scale (a child is smaller); a look may give its own (`radius`: Baldino). It is not the
// physics radius an NPC walks with (`radius`, 0.45: the residents' routes are planned for that).
const RACE_R = { grobo: 0.62, sphero: 0.6, bunny: 0.4, quetch: 0.45, esmer: 0.42, elf: 0.42, fclone: 0.5 };
export function contactRadius(char, scale = 1) {
  const L = LOOKS[char];
  return +((L?.radius ?? RACE_R[L?.race] ?? 0.45) * scale).toFixed(3);
}
// NOSE-613 (tester Peto, 9.12: "the nose clips through Twinsen's body", Bzizz at the Zeelich depot): a Mosquibee's
// proboscis reaches 0.99 m (× scale) in front of its centre, past its 0.45 m belly, and a person near him turns to
// face him (NPC.update), so in a talk the straw went through his chest. In front of such a race (within FRONT_A of its
// facing) he is kept REACH further off, and a talk that opens with him inside it eases him back (Game: the dialog
// state). The sides and back stay as they were. `?nose613=old`: as before.
// PINCH-1212: Hero.keepApart, never held inside a brick by a person (?pinch1212=old: as before)
const PINCH1212 = typeof location === 'undefined' || !/[?&]pinch1212=old\b/.test(location.search);
export const NOSE613 = typeof location === 'undefined' || !/[?&]nose613=old\b/.test(location.search);
// (TRUNK-1712, the owner 17.12: "Baldino's nose goes through Twinsen": a Grobo's trunk reaches out in front of the body as a
//  Mosquibee's straw does — Twinsen keeps out of it, walking and in a talk. ?trunk1712=old: the straw only, as before)
const TRUNK1712 = typeof location === 'undefined' || !/[?&]trunk1712=old\b/.test(location.search);
const STAIRS1712 = typeof location === 'undefined' || !/[?&]stairs1712=old\b/.test(location.search);   // (on since STAIRS-1712 b measured right: ?stairs1712=old as before)   // (STAIRS-1712: each of his feet on the tread under it, rig.js _plant)
const RACE_REACH = TRUNK1712 ? { bee: 0.38, grobo: 0.3 } : { bee: 0.38 };
const FRONT_A0 = Math.cos(0.9), FRONT_A1 = Math.cos(0.35);
export function frontReach(n, x, z) {
  if (!NOSE613) return 0;
  const L = LOOKS[n?.def?.char], r = RACE_REACH[L?.race];
  if (!r || n.angle == null) return 0;
  const dx = x - n.pos.x, dz = z - n.pos.z, d = Math.hypot(dx, dz) || 1;
  const c = (Math.sin(n.angle) * dx + Math.cos(n.angle) * dz) / d;
  const k = clamp((c - FRONT_A0) / (FRONT_A1 - FRONT_A0), 0, 1);
  return r * (n.rig?.root?.scale?.x || 1) * k * k * (3 - 2 * k);
}
const EASE = 1.2;          // m/s: out of an overlap he did not walk into (a scene put him there, or they stepped into him)
const PRESS_PASS = 1.2;    // s: pressing on a story person in a gap too narrow to go round before he squeezes past
const _bodies = [], _bodyPool = [];
const _footM = { x: 0, z: 0 };   // (Hero.footOfSlope's answer)
const SLIDE_POSE = 0.07;   // s of sliding before the fall pose shows (Hero.update)

// ------------------------------------------------------------------ hero
// CLOVER-BALANCE option A (the user's pick, 25.11; docs/lba-maturity/CLOVER-BALANCE.md): one clover rule for the whole
// game, read here and nowhere else. The cap is hero.cloverMax: CLOVER_BASE and one for each clover box found
// (story/keysclover.js keeps it). A reward that would give a leaf at the cap pays CLOVER_FULL_KASHES instead
// (hero.gainClover); a leaf lying on the ground stays there while he is full, as a heart does at full life
// (Game.canTake); the shops sell a leaf only while he holds fewer than SHOP_CLOVER_BELOW (hero.shopClover).
export const CLOVER_BASE = 9, CLOVER_FULL_KASHES = 10, SHOP_CLOVER_BELOW = 9;
// STEER-HOLD: how long (s) a move must be held to take over from the game's few steps (walkTo) to a use
const STEER_TAKE = 0.22;
// WADE-1412 (physics.js): Twinsen wades into clear shallows up to 0.75 m deep, outdoors on an island over the sea (not in
// a room, not over a cloud sea). `?wade=old`: stopped at 0.35 m, as before.
const WADE1412 = typeof location === 'undefined' || !/[?&]wade=old\b/.test(location.search);
export const WADE_FLOOR = -0.75;
// WADE-1912 (the owner, 19.12, a photo of Desert Island's shallows: "shallow water he can step into, in the whole game"):
// WADE-1412 asked for no room, so it waded only on Citadel: every other island is an outdoor area entered as a room
// (Desert Island, Zeelich, the Hamalayi...), and there the sea stopped him at 0.35 m. Now an outdoor area wades as Citadel
// does; an isle over the cloud sea (R.sky) and interiors keep the old floor. `?wade1912=old`: Citadel only, as before.
const WADE1912 = typeof location === 'undefined' || !/[?&]wade1912=old\b/.test(location.search);
// WADE-CHECK (FEEDBACK-REGISTRY row 370): wading let a slide down a sea bank go on into the shallows (to WADE_FLOOR), up
// to 0.4 m deeper than the old sea floor and further down the face, and SLIDE-RESCUE's hop up the bank (1.2 m, then 2.6 m)
// fell short from there: on banks he hopped up before he was put back on the last safe spot instead (a test's last safe
// spot 69 m off). Wading is a walk: a slide stops at the old sea floor again (WATER_FLOOR), and from under it (a slide
// begun in the shallows) the hop reaches up from WATER_FLOOR. `?wadecheck=old`: the slide into the shallows, the hop from
// his feet
const WADECHECK = typeof location === 'undefined' || !/[?&]wadecheck=old\b/.test(location.search);
export class Hero extends Actor {
  get wadeFloor() { const R = this.game.room; return WADE1412 && !this.slideMove && (!R || (WADE1912 && R.outdoor && !R.sky)) && (this.body == null || this.body === 'twinsen') ? WADE_FLOOR : undefined; }
  constructor(game, x, z) {
    super(game, createCharacter('twinsen'), x, z, 0.4);
    addSilhouette(this.rig);
    this.rig.footPlant = true;   // (ANIM-COMBAT: his feet stay planted while he stands, strikes and throws: Rig._plant)
    this.rig.run186 = RUN186.on;   // (RUN-186: his new run, ?run186=new; Twinsen's own body only — a borrowed body (swapBody) keeps the old run)
    this.isHero = true;
    this.behaviour = 'normal';
    this.maxHp = 10; this.hp = 10;
    this.magicLevel = 1; this.mp = 8;
    this.clovers = 2; this.coins = 0;
    this.cloverMax = CLOVER_BASE;   // (KEYS-CLOVER: 9 + the clover boxes found, flags kc_box_*: story/keysclover.js keeps it; every cap site asks cloverFull/gainClover)
    this.smallKeys = 0;   // (KEYS-CLOVER: the small keys held, from the kc_ flags: story/keysclover.js)
    this.hasKey = false;
    this.hasBall = false; // still in the cupboard at home
    this.shards = [false, false, false];
    this.invuln = 0; this.hurtT = 0; this.hiding = false; this.dead = false;
    // weapons: the ball (once found), the sword (chapter 6), Baldino's pulse tool (chapter 10), fists always
    this.hasSword = false; this.hasPulse = false; this.weapon = 'ball'; this.prevWeapon = 'fists';
    this.combat = new HeroCombat(this);
    this.speed = 0; this.stepAcc = 0;
    this.vel = new THREE.Vector2();
    this.heldBack = -1;   // (BACKDOOR-2312: Input.moveN of the Back held through the last scene change, -1: none)
    this.fwdSpeed = 0;   // Classic: the speed along the facing (signed; the tank moves only along it)
    // What the body really did this frame, for the animator, the camera and the sounds (CTRL-1): resolved speed
    // (m/s, the ground actually covered: zero against a wall), its forward / sideways parts relative to the facing,
    // the turn rate (rad/s, + = left), grounded, `landed` (the impact speed on the frame he lands, else 0), whether he
    // steps backward, and `blocked` (asked to move, got less than a quarter of it).
    this.motion = { speed: 0, fwd: 0, side: 0, turnRate: 0, grounded: true, landed: 0, backward: false, blocked: false, wanted: 0 };
    this.actT = 0;
    this.prevPos = this.pos.clone();
  }
  get mpMax() { return 6 + this.magicLevel * 2; }
  // the clover rule (CLOVER_BASE above): full at the cap; a reward's leaf, or its kashes at the cap (true: a leaf given)
  cloverFull() { return this.clovers >= this.cloverMax; }
  gainClover() {
    if (this.cloverFull()) { this.coins += CLOVER_FULL_KASHES; return false; }
    this.clovers++; return true;
  }
  shopClover() { return this.clovers < SHOP_CLOVER_BELOW && !this.cloverFull(); }
  // (ANIM-POLISH-2: the body drawn visY above where he stands while it catches up with a stair tread or a kerb: update)
  sync() {
    super.sync();
    if (this.visY) { this.rig.root.position.y += this.visY; }
  }

  // Play as someone else for a while (Zoe's segments): swap the body, keep the controller.
  swapBody(look) {
    const g = this.game;
    this.bodies ??= { twinsen: this.rig };
    if (!this.bodies[look]) { this.bodies[look] = createCharacter(look); addSilhouette(this.bodies[look]); this.bodies[look].footPlant = true; }
    if (this.rig === this.bodies[look]) return;
    g.scene.remove(this.rig.root);
    this.rig = this.bodies[look];
    g.scene.add(this.rig.root);
    this.body = look;
    this.sync();
  }

  visibility() {
    // a sandstorm (Desert Island) hides him too, and so does a borrowed technician's coat (chapter 9)
    const st = this.game.room?.storm?.level ?? 0, k = (1 - st * 0.6) * (this.disguised ? 0.45 : 1);
    if (this.hiding) return 0.12 * k;
    if (this.behaviour === 'discreet') return (this.speed > 0.2 ? 0.4 : 0.25) * k;
    if (this.behaviour === 'athletic' && this.speed > 4) return 1.25 * k;
    return k;
  }
  // BEHAVIOUR-MODES (P125, proposal 4): the part of his visibility that is his own doing, Discreet's alone (no storm, no
  // coat, no run): the creatures that notice by a fixed range (mites, sentries, crawlers: enemies.js) scale it by this,
  // as the guards, drones and dogs scale theirs by visibility(). 1 in Normal, Athletic and Aggressive
  sneak() {
    if (this.hiding) return 0.12;
    if (this.behaviour === 'discreet') return this.speed > 0.2 ? 0.4 : 0.25;
    return 1;
  }

  setBehaviour(b) {
    // (the user, 7.11: "in Zoé's part you can switch to running now": a story-held behaviour (Zoé's discreet search, the
    //  evacuation's run, chapter 2's escort) can't be changed from the Ctrl menu or the HUD's icons either, only by the story)
    if (this.noBehaviours) return;
    if (b === this.behaviour) return;
    this.behaviour = b;
    this.game.audio.play('mode');
    this.game.hud.behaviour(b);
    this.game.hud.modeCap?.(b);   // (BEHAVIOUR-MODES: the mode's name and what the action key does in it, for a moment)
  }

  update(dt, input) {
    const g = this.game;
    const P = g.physics;
    this.invuln = Math.max(0, this.invuln - dt);
    this.hurtT = Math.max(0, this.hurtT - dt);
    // (the user, 5.11: "the magic comes back by itself, it's too easy, do it as LBA2": no regeneration — as LBA2, magic
    //  comes back only from flasks (crates, beaten enemies, the shops) and from those who give it: the wizard, Bersimon,
    //  a magic-level moment. A throw without magic still works: the ball comes home at its first contact)
    this.coyote = this.onGround && !this.sliding ? 0.12 : Math.max(0, (this.coyote || 0) - dt);
    this.jumpBuf = Math.max(0, (this.jumpBuf || 0) - dt);
    if (JUMPREP) this.jumpRest = Math.max(0, (this.jumpRest || 0) - dt);

    if (this.dead) {
      this.rig.play('dead'); this.rig.update(dt, 0); P.fall(this, dt); this.sync();
      // the game-over screen after the fall (game time: a pause holds it)
      if (this.deathT > 0 && (this.deathT -= dt) <= 0) g.gameOver();
      return;
    }
    // the Esmer line reeling him to a cord ring (EQUIP-2b, tools.js): it moves and draws him until he lands
    if (g.gadgets?.tools?.zip && g.gadgets.tools.zipStep(this, dt)) return;
    // a machine's handle in his hands (THE SECOND SHIFT: Kell's lift, story/zeelift.js): the story reads the keys and
    // poses him until he lets go (once an action under way, such as the reach to the handle, has played out)
    if (g.heroHold && this.actT <= 0 && !this.steer && g.heroHold(dt, input)) return;

    // behaviour switching (1-4, Tab, gamepad bumpers, LBA-style Ctrl + left/right)
    const wheel = input.down('wheel');
    if (!this.noBehaviours) {
      for (let i = 0; i < 4; i++) if (input.pressed('b' + (i + 1))) this.setBehaviour(BEHAVIOURS[i]);
      const idx = BEHAVIOURS.indexOf(this.behaviour);
      if (input.pressed('cycle') || input.pressed('next') || (wheel && input.pressed('right'))) this.setBehaviour(BEHAVIOURS[(idx + 1) % 4]);
      if (input.pressed('prev') || (wheel && input.pressed('left'))) this.setBehaviour(BEHAVIOURS[(idx + 3) % 4]);
      g.hud.wheel(wheel);
    }

    const mv = wheel ? { x: 0, y: 0 } : input.move();
    const beh = this.behaviour;
    const gait = GAITS[beh] || GAITS.normal;
    const maxSpeed = gait.fwd * (this.speedK || 1);
    const angle0 = this.angle;
    let wanted = 0, classicGround = false;
    const wasHiding = this.hiding;
    this.hiding = beh === 'discreet' && input.down('action') && this.onGround && !wheel;
    if (this.hiding && !wasHiding) g.audio.play('hide');   // (ACTION-SOUND-2: cloth drawn in, once as he crouches)
    let wx = 0, wz = 0, turning = 0;
    // one-shot actions (use, pick up, open door, knockdown/get-up) own the body
    if (this.actT > 0) {
      this.actT -= dt;
      if (this.actCb && this.actT <= this.actFireT) { const cb = this.actCb; this.actCb = null; cb(); }
      if (this.actT <= 0 && this.actNext) { const n = this.actNext; this.actNext = null; this.act(...n); }
    }
    // combat: attacks, the dodge, the ball throw (camera-relative move direction for aiming and dodging)
    const mvDir = this.moveDir(mv, g);
    this.wantsMove = Math.hypot(mv.x, mv.y) > 0.3;
    // the pad has no separate interact button: A talks / opens whenever something is in reach, in every behaviour
    const jet = g.gadgets?.jet;   // Baldino's hop-pack (jetpack.js): in the air on it, A and E don't talk or use
    // (PAD-1412: the pad has its own interact button now, B ('interact', below, as E): A is the behaviour's only)
    const padTalk = !PAD1412 && !wheel && input.padAction && input.pressed('action') && this.actT <= 0 && !this.combat.busy && !jet?.air && !!g.findInteractable();
    // (PADSEARCH-613, the user, 6.12, a photo: "it says press ✕ to search, and Twinsen jumps": the prompt offers a
    //  container's Search — main.js, nothing else in reach and an unsearched container by him — but A only talked to
    //  findInteractable()'s things, so in Athletic it jumped and in Aggressive it struck. A on the pad now searches
    //  whenever that prompt is up, in every behaviour, as E does on the keyboard. `?padsearch613=old`: as before.)
    const padSearch = !PAD1412 && PADSEARCH613 && !padTalk && !wheel && input.padAction && input.pressed('action') && this.actT <= 0 && !this.combat.busy && !jet?.air && this.onGround && !g.findInteractable() && !!g.giverInReach();
    const cs = this.combat.update(dt, input, mvDir, {
      blocked: wheel || this.hiding || this.hurtT > 0.15 || this.actT > 0 || g.trans || !this.hasBall && this.noBehaviours,
      actionAttack: beh === 'aggressive' && !wheel && !padTalk && !padSearch && input.pressed('action'),
    });
    const locked = cs.lock || this.hiding || this.hurtT > 0.15 || this.actT > 0;
    const speedK = cs.speedK ?? 1;
    // a few steps the game asked for (walkTo): the player's own stick takes over; a hit cancels them
    // (STEER-HOLD, INSTALL-69 P115: a key tapped while he steps up to the garden tap — a turn to line up, a nudge — threw
    //  the use away with nothing said, and E "did nothing" for 40 s: a move held STEER_TAKE s (a deliberate walk away)
    //  takes over; a tap shorter than that is ignored while the game's few steps play)
    if (this.steer) {
      this.steerPush = Math.hypot(mv.x, mv.y) > 0.3 ? (this.steerPush || 0) + dt : 0;
      // (FIX-195 / P197: a guard the caller set for the few steps — "busy" — is undone by its cancel(): the lift's winch
      //  showed no prompt until a reload after a held key took over the walk to its crank)
      if (this.steerPush >= STEER_TAKE || this.hurtT > 0.15 || wheel) { const S = this.steer; this.steer = null; this.steerPush = 0; S.cancel?.(); }
    } else this.steerPush = 0;

    if (!locked && this.steer) {
      const s = this.steerStep(dt);
      wx = s.wx; wz = s.wz; turning = s.turning;
    } else if (!locked) {
      if (g.settings.controls === 'classic') {
        // LBA2's tank controls: left/right turn the body, up walks forward, down steps backward; no strafing. Holding
        // the ball to aim plants the feet: left/right turn the aim (90°/s, as LBA2 turns him while aiming), release
        // throws. The turn starts and stops on the frame of the key (a stick turns in proportion to its tilt); the
        // walk ramps up in a beat and stops short (GAITS). He moves only along his facing, so a turn never drifts.
        const ax = Math.abs(mv.x);
        let ky = Math.abs(mv.y) > 0.3 ? Math.sign(mv.y) : 0;
        // (BACKDOOR-2312: Back held since before the scene changed: nothing, until it is let go or another direction is pressed)
        if (this.heldBack >= 0) { if (g.input.moveN !== this.heldBack || g.input.moveY >= 0) this.heldBack = -1; else if (ky < 0) ky = 0; }
        const kx = mv.analog ? Math.sign(mv.x) * clamp((ax - 0.2) / 0.6, 0, 1) : (ax > 0.3 ? Math.sign(mv.x) : 0);
        const planted = cs.anim === 'charge';
        const walking = ky !== 0 && !planted;
        this.angle -= kx * (walking || planted ? WALK_TURN : gait.turn * DEG) * dt;
        turning = -Math.sign(kx);
        const target = planted ? 0 : (ky > 0 ? gait.fwd : ky < 0 ? -gait.back : 0) * (this.speedK || 1) * speedK;
        if (this.vel.lengthSq() < 1e-6) this.fwdSpeed = 0;   // (stopped by the game: a scene change, a dialogue, a placement)
        const f0 = this.fwdSpeed;
        const acc = target !== 0 && Math.sign(target) === Math.sign(f0 || target) && Math.abs(target) >= Math.abs(f0) ? gait.up : gait.down;
        this.fwdSpeed = f0 + clamp(target - f0, -acc * dt, acc * dt);
        wx = Math.sin(this.angle) * this.fwdSpeed;
        wz = Math.cos(this.angle) * this.fwdSpeed;
        wanted = Math.abs(target);
        classicGround = this.onGround;
        this.backward = this.fwdSpeed < -0.05;
      } else {
        const m = Math.hypot(mv.x, mv.y);
        if (m > 0.08) {
          const yaw = this.inputYaw(mv, g);
          const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
          const rx = Math.cos(yaw), rz = -Math.sin(yaw);
          const dx = rx * mv.x + fx * mv.y, dz = rz * mv.x + fz * mv.y;
          // while aiming or charging the body keeps facing the aim; the feet still move where asked
          const target = cs.face ?? Math.atan2(dx, dz);
          const diff = angleDiff(this.angle, target);
          // from a standstill a big turn is a turn-on-the-spot first, then the walk starts
          const still = Math.hypot(this.vel.x, this.vel.y) < 0.6;
          this.angle = dampAngle(this.angle, target, still ? 9 : 12, dt);
          turning = clamp(diff * 3, -1, 1);
          if (cs.face != null) {
            // aiming: walk (slower) in the stick's direction without turning the body away
            const sp = maxSpeed * Math.min(1, m) * speedK, d = Math.hypot(dx, dz) || 1;
            wx = (dx / d) * sp; wz = (dz / d) * sp; wanted = sp;
          } else {
            const sp = maxSpeed * Math.min(1, m) * speedK * (still && Math.abs(diff) > 1.2 ? 0.15 : Math.max(0.25, Math.cos(Math.min(Math.abs(diff), 1.5))));
            wx = Math.sin(this.angle) * sp;
            wz = Math.cos(this.angle) * sp;
            wanted = sp;
          }
        } else if (cs.face != null) this.angle = dampAngle(this.angle, cs.face, 12, dt);
      }
    }
    if (cs.drive) { wx = cs.drive.x; wz = cs.drive.z; }
    // (in a jump's air the run is held to the jump's own speed: JUMP)
    if (this.gravity && !this.onGround) { const w = Math.hypot(wx, wz); if (w > JUMP.speed) { wx *= JUMP.speed / w; wz *= JUMP.speed / w; } }
    // weight: accelerate and brake instead of snapping to speed (less grip in the air)
    const prevFwd = this.vel.x * Math.sin(this.angle) + this.vel.y * Math.cos(this.angle);
    // (classic on the ground: the ramp is already in fwdSpeed — LBA2 starts and stops almost at once, its motion
    // comes from the animation, not a push; in the air, in a dodge or while an action holds him: as before)
    const classic = g.settings.controls === 'classic';
    if (classicGround && !cs.drive) this.vel.set(wx, wz);
    else if (!classic && !locked && !cs.drive && this.onGround && !wx && !wz && !this.steer) {
      // (ACTION-FEEL) Modern, let go on the ground: he brakes at his gait's own rate (`down`, as Classic's tank stops),
      // not on an exponential tail: that took 15 frames to stop a walk (Classic 3) and slid the last 7 in the idle pose
      const sp = Math.hypot(this.vel.x, this.vel.y), ns = Math.max(0, sp - gait.down * dt);
      if (sp > 1e-6) this.vel.multiplyScalar(ns / sp);
    } else {
      const accel = cs.drive ? 40 : !this.onGround ? 3 : classic ? 26 : (wx || wz) ? (beh === 'athletic' ? 9 : 12) : 14;
      const k = 1 - Math.exp(-accel * dt);
      this.vel.x += (wx - this.vel.x) * k; this.vel.y += (wz - this.vel.y) * k;
    }
    const fwd = this.vel.x * Math.sin(this.angle) + this.vel.y * Math.cos(this.angle);
    if (!classicGround || cs.drive) this.fwdSpeed = fwd;   // (Classic picks up from what the body is really doing)
    // (ANIM-POLISH: the rig springs its lean and its braking dip from the acceleration along the facing; a dodge's or a strike's own
    // drive is not a start or a stop of walking)
    this.rig.accel = cs.drive ? 0 : clamp((fwd - prevFwd) / Math.max(dt, 1e-3), -45, 45);
    this.rig.roll = clamp(turning * Math.min(1, Math.hypot(this.vel.x, this.vel.y) / 4) * 0.12, -0.15, 0.15);
    this.rig.turn = turning;

    jet?.step(this, dt, input, wx, wz);   // (the pack's thrust and steering, before the move and the fall)
    this.prevPos.copy(this.pos);
    if (this.rescue) this.rescueStep(dt);   // (SLIDE-RESCUE: the hop off a slide that could not go on, below)
    else { const m = this.footOfSlope(this.vel.x * dt, this.vel.y * dt); P.move(this, m.x, m.z); }
    jet?.clearance(this);
    this.applyKnockback(dt);
    this.keepApart(dt);
    const wasAir = !this.onGround;
    // the jump's own gravity ends once he is back down at his take-off height, or the hop-pack has him (JUMP)
    if (this.gravity && (this.onGround || this.vy < -JUMP.vy || jet?.firing)) this.gravity = null;
    const landed = P.fall(this, dt);
    // (ANIM-POLISH: how far he came down, for the landing's depth; and how far the ground still is, for the legs to reach it)
    if (!wasAir) this.airPeak = this.pos.y; else this.airPeak = Math.max(this.airPeak ?? this.pos.y, this.pos.y);
    // (FALL-613: held to a face in a face slide (physics fall()) he is not falling: the landing's depth counts from the face)
    if (this._faceV && this.pos.y <= (this.groundY ?? -Infinity) + 1e-6) this.airPeak = this.pos.y;
    this.rig.groundGap = this.onGround ? 0 : Math.max(0, this.pos.y - (this.groundY ?? this.pos.y));
    {
      // (ANIM-POLISH-2) a stair tread or a kerb (up to STEP_UP, or a drop under 0.6 m, which the ground takes in one frame) no
      // longer jerks the whole body 13-55 cm in a frame: the drawn body keeps its height and follows in about a tenth of a second
      // (up a step quicker than down one), and a drop of more than 0.3 m is taken in the knees. Gameplay height, collisions and
      // the camera are unchanged: only the model is drawn `visY` above (or below) where he stands (Hero.sync)
      const dy = this.pos.y - this.prevPos.y, dh = Math.hypot(this.pos.x - this.prevPos.x, this.pos.z - this.prevPos.z);
      if (!wasAir && this.onGround && !landed && Math.abs(dy) > 0.04 + dh * 0.7 && Math.abs(dy) < 0.7 && dh < 0.5) {
        this.visY = clamp((this.visY || 0) - dy, -0.6, 0.6);
        if (dy < -0.3) this.rig.land(clamp(0.3 + 0.8 * (-dy - 0.3), 0.3, 0.6));
      }
      if (this.visY) { this.visY *= Math.exp(-dt * (this.visY < 0 || STAIRS1712 ? 24 : 13));   // (STAIRS-1712 b: down a stair as quickly as up: drawn 22 cm over the tread, the leg could not reach it)
      if (Math.abs(this.visY) < 0.002) this.visY = 0; }
      if (STAIRS1712) { const P2 = this.game.physics; this.rig.footGround = this._footG ||= (x, z) => { const b = P2._brick, w = P2._stairWall, g = P2.groundAt(x, z, this.pos.y + 0.45); P2._brick = b; P2._stairWall = w; return g; }; }   // (the physics' last-ground notes left as the move set them)   // (also on the frame a step down leaves the ground: the rig plants only on the ground)
    }
    // too steep to stand on: slide down (and no jumping from here)
    const steep = this.onGround && !this.rescue ? P.steepAt(this.pos.x, this.pos.z, this.pos.y) : null;
    this.sliding = !!steep;
    // (the slide's pose and loose feet only once it has gone on for more than a frame or two: a foot set on a face whose
    //  slide puts him straight back where he stood — a rock across its foot, the Hamalayi peak ring's — read as a 15 Hz
    //  swap of the walk and fall poses while the key was held; keyboard review, 11.11)
    this.slideT = steep ? (this.slideT || 0) + dt : 0;
    if (steep) this.slideStep(steep, dt);
    else if (FALL613 && !this.onGround && this.slideAnchor && this.vy <= 0 && !jet?.firing && !jet?.air) {
      // (FALL-613: off a face too steep to keep to, a slide goes on in short falls, face to face; its progress clock
      //  (slideStep: no lower for 0.8 s, SLIDE-RESCUE) runs on through them, or a slide held at a brink, to and fro
      //  and never lower, fell off the face every few frames and was never rescued. Only falling: rising, or on the
      //  hop-pack, it is no slide and the clock is dropped as before)
      const A = this.slideAnchor;
      if (this.pos.y < A.y - 0.3) this.slideAnchor = { y: this.pos.y, t: 0 }; else A.t += dt;
    } else { this.slideAnchor = null; this.slideSide = 0; }
    if (landed) {
      // (a jump's landing looks and sounds as it did before the jump was lowered: `feel` is that jump's own speed)
      const v = -landed, vf = this.gravity ? v * (JUMP.feel / JUMP.vy) : v;
      this.gravity = null;
      // (RELEASE-AUDIT-v96 A-1: at 0 life damage() has already started the clover's knockdown, whose get-up refills him,
      //  or his death: a second knockdown here replaced it and he got up at 0 life with a clover gone)
      // (SMALLFIX-27B: SLIDE-RESCUE's hop is the game's own move, never the player's fall: its landing — up to 3 m down at
      //  the least take-off, about 12.9 m/s and over the 13 m/s line after a frame's gravity — costs no life (the likely
      //  cause of the 2 life lost at Citadel (−22.54, −28.89) in the slide run; not confirmed by a run)
      const hop = this.hopFall; this.hopFall = false;
      if (v > 13 && !hop) { this.damage(2, null); if (this.hp > 0) this.act('knockdown', 0.45, null, 0, ['getup', 0.8]); }
      else {
        // the knees take the landing by how far he fell (a jump's apex 1.14 m ≈ 0.97, the 0.96 it always had; a step off a ledge 0.3 m, a light touch; a long
        // drop, the full bend); a hard one lifts a small puff of dust (the soft smoke of Particles, not sparks)
        // (the user, 5.11: a running jump's landing read as a stumble, the full bend at a run: a run carries on through
        //  it with a lighter dip)
        const fall = Math.max(0, (this.airPeak ?? this.pos.y) - this.pos.y), run = Math.hypot(this.vel.x, this.vel.y) > 2.2 ? 0.55 : 1;
        const s = clamp((0.3 + 0.8 * (fall - 0.3)) * run, 0.3, 1.2);
        if (fall > 0.2 || vf > 6) this.rig.land(s);
        if (vf > 6) { g.audio.play('land'); g.audio.play('step-' + (g.surfaceAt?.(this.pos) || 'stone')); }   // (ACTION-SOUND: the thud and the surface's grain)
        else if (fall > 0.25) g.audio.play('landSoft');   // (ACTION-SOUND-2: a step down off a ledge: a light double tap, not silence)
        if (fall > 0.9 || vf > 6) g.particles.burst(this.pos.x, this.pos.y + 0.05, this.pos.z, '#b8a888', 8 + Math.round(6 * s), 1.2);
      }
      // (JUMPREP: landing from a jump, the rest begins; a press kept from the air jumps when it ends, below)
      if (JUMPREP && this.fromJump) { this.fromJump = false; this.jumpRest = JUMP_REST; if (this.jumpBuf > 0) this.jumpBuf = JUMP_REST + JUMP_KEEP; }
      else if (this.jumpBuf > 0 && beh === 'athletic' && !this.sliding) this.jump();
    } else if (JUMPREP && this.onGround) this.fromJump = false;
    if (this.pos.y < -3) this.respawnFromFall();
    // STUCK-SWEEP (docs/lba-maturity/STUCK-SWEEP.md): the last net. Some hollows have no way out by walking or a
    // jump: three on the Zeelich isles' rims (a dip in the slope by the brink, steep all round), dropped into from above.
    // After 2 s of trying to walk (a turn on the spot does not count) without getting 0.8 m from where he was, he is checked
    // for a way out on foot (8 ways, 1.2 m, the walk's own rules); water a step away (a stepping stone) counts as one,
    // the way off being his jump. Boxed in, he hops out as SLIDE-RESCUE does (onto standable ground within 6 m, a scramble up to
    // 2.6 m, no wall or rock across the hop). With no such footing (a closed cell, a story's cage) nothing happens, and
    // nothing happens against a wall, a person or anything with a way out. The check runs once per 2 s held
    if (wanted > 0.3 && this.onGround && !this.rescue && !this.steer && this.actT <= 0 && g.state === 'play' && !g.cine) {
      const H = (this.stuckAt ??= { x: this.pos.x, z: this.pos.z, t: 0 });
      if (Math.hypot(this.pos.x - H.x, this.pos.z - H.z) > 0.8) { H.x = this.pos.x; H.z = this.pos.z; H.t = 0; }
      // (STUCK-282: wedged — he stands in what stops him, dropped into a slot narrower than him off a wall's or a crate's
      //  top, STUCK-SWEEP 4b — and no footing with a clear way: the hop may go over what is across its way up to 0.6 m
      //  higher than a step, onto ground within 3 m; never for a pocket he stands clear in, a cell or a cage)
      // (PIER-301, ORDER-111's pier pocket: inside a harbour lip guard — outside the pier's rail, only ever put there, as a
      //  probe does — the sea a step off reads as a way out, so boxedIn says no; game.unwedge takes him over the rail
      //  onto the deck, as a save loaded there does)
      else if ((H.t += dt) > 2) { H.t = 0; const P2 = g.physics, inLip = !STUCK301_OLD && P2.near(this.pos.x, this.pos.z).some((c) => c.lipGuard && P2.stops(c, this.pos.y) && P2._inside(c, this.pos.x, this.pos.z, 0)); if (inLip && g.unwedge?.()) { /* on the deck */ } else if (this.boxedIn()) { const f = this.findFooting() || this.findFooting(2.6, 4) || (!STUCK282_OLD && g.physics.overlapAt(this.pos.x, this.pos.z, this.pos.y, this.radius) > 0.05 ? this.findFooting(1.2, 3, 0.6) : null); if (f) this.hopTo(f); } }
    } else if (this.stuckAt) { this.stuckAt.x = this.pos.x; this.stuckAt.z = this.pos.z; this.stuckAt.t = 0; }
    this.speed = Math.hypot(this.pos.x - this.prevPos.x, this.pos.z - this.prevPos.z) / Math.max(dt, 1e-4);
    {
      // what really happened (resolved displacement, not the request): see `motion` in the constructor
      const M = this.motion, ddx = (this.pos.x - this.prevPos.x) / Math.max(dt, 1e-4), ddz = (this.pos.z - this.prevPos.z) / Math.max(dt, 1e-4);
      const sa = Math.sin(this.angle), ca = Math.cos(this.angle);
      M.speed = this.speed; M.fwd = ddx * sa + ddz * ca; M.side = ddx * ca - ddz * sa;
      M.turnRate = angleDiff(angle0, this.angle) / Math.max(dt, 1e-4);
      M.grounded = this.onGround; M.landed = landed ? -landed : 0; M.backward = M.fwd < -0.05;
      M.wanted = wanted; M.blocked = wanted > 0.3 && this.speed < wanted * 0.25;
    }

    // footsteps
    if (this.onGround && this.speed > 0.5) {
      this.stepAcc += this.speed * dt;
      const stride = beh === 'athletic' ? 1.4 : 0.9;
      // (ACTION-SOUND-2: Discreet tiptoes: a soft pat far under a step, so sneaking is heard as sneaking, not as silence)
      // (FPS30-SMOOTH: the distance past the stride carries into the next step — reset to 0 it was lost, a step per
      //  ~2 % more ground at 30 than at 144; a stall's long frame still sounds one step, not a burst)
      if (this.stepAcc > stride) { this.stepAcc = Math.min(this.stepAcc - stride, stride * 0.5); g.audio.play(beh === 'discreet' ? 'step-sneak' : 'step-' + (g.surfaceAt?.(this.pos) || 'stone')); }
    }

    // behaviour action (Space / A): jump (Athletic), talk (Normal); Aggressive attacks through the combat
    // controller above (the same moves as the attack button), Discreet hides (held)
    if (padTalk) g.tryInteract();
    else if (padSearch) this.hop();
    else if (!wheel && input.pressed('action') && this.actT <= 0 && !this.combat.busy) {
      if (beh === 'athletic') {
        if (!JUMPREP) { if ((this.onGround && !this.sliding) || this.coyote > 0) this.jump(); else this.jumpBuf = 0.15; }
        else {
          const can = (this.onGround && !this.sliding) || this.coyote > 0;
          if (can && this.jumpRest <= 0) this.jump(); else this.jumpBuf = can ? this.jumpRest + JUMP_KEEP : 0.15;
        }
      } else if (beh === 'normal') {
        // (PAD-1412: the pad's A in Normal is the hop alone, no talk and no search — B does those, in every behaviour)
        if (PAD1412 && input.padAction) { if (this.onGround) this.act('action', 0.58); }
        else if (!g.tryInteract('action') && this.onGround) this.hop();   // (SIGNREAD-1412: Space does not read a sign: main.js)
      }
    }
    // (JUMPREP: a press kept through the landing's rest jumps as it ends)
    if (JUMPREP && this.jumpBuf > 0 && this.jumpRest <= 0 && beh === 'athletic' && this.onGround && !this.sliding && !wheel && this.actT <= 0 && !this.combat.busy) this.jump();
    // (the interact key also searches a container in any behaviour, as LBA2's action key does: OBJECT.CPP ActionNormal)
    if (!wheel && input.pressed('interact') && this.actT <= 0 && !this.combat.busy && !jet?.air && !g.tryInteract() && (beh === 'normal' || g.giverInReach()) && this.onGround) this.hop();

    this.syncSword();
    // animation state
    let anim = 'idle';
    // a throw or a charge on the move: the legs keep walking and the arms throw on the rig's upper-body layer;
    // standing, the planted full-body throw
    const moving = this.onGround && this.speed > 0.3;
    if (cs.upper) this.rig.overlay(cs.upper.kind, cs.upper.t);
    this.rig.moveRel = moving && (cs.face != null || (classic && this.backward)) ? angleDiff(this.angle, Math.atan2(this.vel.x, this.vel.y)) : 0;
    if (this.actT > 0) anim = this.actAnim;
    else if (this.hurtT > 0) anim = 'hurt';
    else if (cs.upper && moving) anim = this.speed > 3.6 ? 'run' : 'walk';
    else if (cs.anim) anim = cs.anim;
    else if (!this.onGround || this.slideT > SLIDE_POSE) anim = jet?.firing ? 'jet' : this.vy > 0.5 ? 'jump' : 'fall';
    else if (this.hiding) anim = 'hide';
    else if (this.speed > 0.3) anim = beh === 'discreet' ? 'sneak' : this.speed > 3.6 ? 'run' : 'walk';
    else if (Math.abs(turning) > 0.5) anim = turning > 0 ? 'turnR' : 'turnL';
    this.rig.play(anim);
    // (the rig plants his feet in world space: it needs this frame's place and facing, and to know he stands on firm ground)
    this.rig.root.position.copy(this.pos); this.rig.root.position.y += this.visY || 0; this.rig.root.rotation.y = this.angle;
    this.rig.plantFrame = this.onGround && !(this.slideT > SLIDE_POSE);
    // engaged in a fight (a locked target, a move, a held charge or heavy blow, a hit taken, and 2.5 s after): his idle
    // is his combat stance for the weapon in hand; with a lock his head and chest turn to the target
    const C = this.combat, lock = g.targeting?.lock;
    this.engagedT = lock || C.busy || C.holding || this.hurtT > 0 ? 2.5 : Math.max(0, (this.engagedT || 0) - dt);
    // (ANIM-AGGR: in Aggressive he stands in his boxer's guard and struts with his fists up, as LBA2's anims 82/83)
    const aggro = beh === 'aggressive' && this.body !== 'zoe' && this.body !== 'worker';
    this.rig.aggro = aggro;
    this.rig.guard = (this.engagedT > 0 || aggro) && this.body !== 'zoe' && this.body !== 'worker';
    this.rig.guardKind = aggro && this.engagedT <= 0 && C.weapon !== 'sword' ? 'fists' : C.weapon;
    if (lock?.alive && lock.pos) (this._lookV ??= new THREE.Vector3()).set(lock.pos.x, lock.pos.y + (lock.aimY ?? 0.9), lock.pos.z);
    this.rig.combatLook = lock?.alive && lock.pos ? this._lookV : null;
    this.rig.update(dt, this.speed);
    // blink while invulnerable
    this.rig.root.visible = this.invuln <= 0.5 || Math.floor(this.invuln * 20) % 2 === 0;
    this.sync();
    // (I-28: the sword's slash trail, made on the first swing; nothing per frame before that or between swings)
    const sm = C.move, swinging = !!sm && C.weapon === 'sword' && !!this.swordMesh?.visible && sm.t >= sm.def.s * 0.5 && sm.t <= sm.def.s + sm.def.a + 0.05;
    if (swinging && !this.slashTrail) this.slashTrail = new SlashTrail(g, fxTextures().trail);
    if (this.slashTrail) this.slashTrail.update(dt, this.swordMesh, swinging, (this._shoulderV ??= new THREE.Vector3()).set(this.pos.x, this.pos.y + 1.15, this.pos.z));
  }

  // People are solid (VP-2, SOLID-NPC): Twinsen never walks into anyone's body. People and pets have no physics
  // collider (they are not bricks: the ball, the camera, sight lines and the NPCs' own paths ignore them as before);
  // instead, each frame, after his own move, his circle is kept out of the circle of everyone near him (his radius +
  // theirs: `bodyR`, the body's own girth, contactRadius) the way a cylinder brick stops him:
  //  - walking in, he is put back on the rim along the line between the centres: the part of his move along the rim
  //    is kept, so he slides round the circle smoothly; nothing is added, so he is never launched;
  //  - the correction runs through physics.move (never into a brick, the sea or up a cliff); pinned between a brick
  //    and someone, he stays where he was the frame before (no jitter);
  //  - head on (walking straight at the centre), he side-steps round them, on the side he leans to or the side that
  //    is free, instead of stopping dead (the way past is always open in the open);
  //  - already inside a circle when the frame starts (put there by a scene, a load, or someone stepped into him): never
  //    deeper, and out at EASE m/s — a scene that places him next to someone is not fought;
  //  - a walking resident he presses against gives way (walkers.js giveWay); a story person stays put. Only in a gap
  //    too narrow to go round (bricks on both sides of the person) does he squeeze past a story person after
  //    PRESS_PASS s of pressing, until clear of them, so a person in a doorway can never trap him;
  //  - not while the game walks him (walkTo steps, cut-scenes, dialogue: Hero.update does not run) and not for
  //    scripted people (`controlled`: watchers, escorts).
  //  - SOLID-ENEMY: living enemies too (their body per kind: enemies.js BODY_R; a flyer only at his height), as in LBA2.
  //    Head on he stops at them (no side-step round a foe, as with pets); off centre he slides. Their own moves stop at
  //    him (Actor.keepOffHero); a beaten one is not solid.
  keepApart(dt) {
    const g = this.game, P = g.physics, p = this.pos, q = this.prevPos;
    if (dt <= 0 || this.steer || this.dead) return;
    const list = this.contacts(_bodies);
    const pass = this.passing;
    if (pass && (!pass.present || Math.hypot(p.x - pass.pos.x, p.z - pass.pos.z) > this.radius + (pass.bodyR ?? pass.radius) + 0.1)) this.passing = null;
    if (!list.length) { this.pressT = 0; return; }
    // PINCH-1212 (the owner's play 12.12, Brosk's stall in Kesh: Twinsen stood inside the counter, its push sent him out
    // behind into Brosk and Brosk's body sent him back in, every frame; no key moved him): standing inside a brick that
    // stops him (over 5 cm in), he is never held in it by a person. The person the push would take him into is passed through
    // (as the squeeze past a person in a doorway), so the brick's push takes him out; once clear of them they are solid
    // again. Pets and enemies are not passed. ?pinch1212=old: as before
    // (where he stood as the frame began — his own move has pushed him out of it by now —, and the person within the depth
    //  of that push: the one it takes him into)
    if (PINCH1212 && !this.passing) {
      const deep = Math.max(P.overlapAt(q.x, q.z, q.y, this.radius), P.overlapAt(p.x, p.z, p.y, this.radius));
      if (deep > 0.05) for (const b of list) if ((b.solid === 'story' || b.solid === 'resident') && Math.hypot(q.x - b.x, q.z - b.z) < this.radius + b.r + deep + 0.1) { this.passing = b.ref; break; }
    }
    const vx = this.vel.x, vz = this.vel.y, v = Math.hypot(vx, vz);
    let pressing = null;
    for (let it = 0; it < 2; it++) {
      for (const b of list) {
        if (b.ref === this.passing) continue;
        const R = this.radius + b.r, dx = p.x - b.x, dz = p.z - b.z;
        if (Math.abs(dx) >= R || Math.abs(dz) >= R) continue;
        const d = Math.hypot(dx, dz);
        if (d >= R - 1e-4) continue;
        const d0 = Math.hypot(q.x - b.x, q.z - b.z);
        const clear = d0 >= R - 0.02;
        // was clear: back to the rim; was inside already: never deeper, out at EASE m/s
        const need = clear ? R : Math.min(R, Math.max(d, d0) + EASE * dt);
        if (d >= need - 1e-4) continue;
        // out along the line between the centres (where he came from when exactly on top; else straight back)
        let nx, nz;
        if (d > 1e-4) { nx = dx / d; nz = dz / d; } else if (d0 > 1e-4) { nx = (q.x - b.x) / d0; nz = (q.z - b.z) / d0; } else { nx = -Math.sin(this.angle); nz = -Math.cos(this.angle); }
        let tx = b.x + nx * need, tz = b.z + nz * need;
        const into = v > 0.3 ? -(vx * nx + vz * nz) / v : 0;   // 1 = walking straight at the centre
        if (into > 0.2 && this.wantsMove && it === 0) pressing = b;
        if (it === 0 && clear && into > 0.94 && this.wantsMove && b.solid !== 'pet' && b.solid !== 'enemy') {
          // head on: round them on the side he leans to (or the free side), along the rim, at a walk's pace
          // (kept while he stays on them: the side never flips back and forth as he crosses their centre line)
          const mem = this.rounding;
          let side = mem && mem.ref === b.ref && g.time - mem.t < 0.4 ? mem.side : 0;
          if (!side) {
            side = Math.sign(vx * nz - vz * nx) || 1;
            const free = (sd) => !P.blockedAt(b.x + nz * R * sd, b.z - nx * R * sd, p.y, 0.1);
            if (!free(side) && free(-side)) side = -side;
          }
          this.rounding = { ref: b.ref, side, t: g.time };
          const k = Math.min(v * 0.6 * dt, 0.5 * R), ang = (k / R) * side;
          const c = Math.cos(ang), s = Math.sin(ang), rx = nx * c + nz * s, rz = -nx * s + nz * c;
          tx = b.x + rx * need; tz = b.z + rz * need;
        }
        // (eased out of an overlap he did not walk into: never off a ledge)
        if (!clear && P.groundAt(tx, tz, p.y + 0.6) < p.y - 0.6) continue;
        P.move(this, tx - p.x, tz - p.z);
        // pinned (a brick on the far side): where he stood the frame before, if that was clear of this body
        const d1 = Math.hypot(p.x - b.x, p.z - b.z);
        if (d1 < need - 0.03 && clear) { p.x = q.x; p.z = q.z; }
      }
    }
    // pinched between two people (out of one, into the other): where he stood the frame before, so he stands still in
    // the gap instead of shuttling between them
    for (const b of list) {
      if (b.ref === this.passing) continue;
      const R = this.radius + b.r;
      if (Math.hypot(p.x - b.x, p.z - b.z) < R - 0.03 && Math.hypot(q.x - b.x, q.z - b.z) >= R - 0.02) { p.x = q.x; p.z = q.z; break; }
    }
    // a walking resident he presses on makes way for him (walkers.js); a story person in a gap too narrow to go round
    // (bricks on both sides of them) is squeezed past after PRESS_PASS s of pressing with less than 0.35 m gained
    if (pressing && this.wantsMove) {
      const n = pressing.ref;
      if (!this.pressT || this.pressNpc !== n) { this.pressT = 0; this.pressNpc = n; this.pressFrom = { x: p.x, z: p.z }; }
      this.pressT += dt;
      if (n.giveWay && this.pressT > 0.3) n.giveWay(p.x, p.z, vx, vz);
      if (this.pressT >= PRESS_PASS) {
        if (pressing.solid === 'story' && Math.hypot(p.x - this.pressFrom.x, p.z - this.pressFrom.z) < 0.35 && this.narrowAt(pressing)) this.passing = n;
        this.pressT = 0;
      }
    } else this.pressT = 0;
  }
  // is the person b standing in a gap he cannot go round (a brick within reach on both sides of the line he comes in on)?
  narrowAt(b) {
    const P = this.game.physics, p = this.pos, dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz) || 1;
    const sx = dz / d, sz = -dx / d, w = b.r + 2 * this.radius + 0.1;
    const hit = (k) => P.blockedAt(b.x + sx * w * k, b.z + sz * w * k, p.y, 0.05) || P.blockedAt(b.x + sx * w * k * 0.6, b.z + sz * w * k * 0.6, p.y, 0.05);
    return hit(1) && hit(-1);
  }
  // the bodies near him he can't walk into: present people (their girth: bodyR) and pets, within a few metres
  contacts(out) {
    const g = this.game, p = this.pos;
    out.length = 0;
    const near = (x, z, y) => Math.abs(x - p.x) < 3 && Math.abs(z - p.z) < 3 && Math.abs(y - p.y) < 1.2;
    let k = 0;
    const put = (x, z, r, ref, solid) => { const o = _bodyPool[k] || (_bodyPool[k] = {}); k++; o.x = x; o.z = z; o.r = r; o.ref = ref; o.solid = solid; out.push(o); };
    for (const n of g.npcs || []) {
      if (!n.present || n.controlled || n.away || !n.rig.root.visible) continue;
      if (!near(n.pos.x, n.pos.z, n.pos.y)) continue;
      put(n.pos.x, n.pos.z, (n.bodyR ?? n.radius) + frontReach(n, p.x, p.z), n, n.ambient ? 'resident' : 'story');   // (NOSE-613: a Mosquibee's straw in front)
    }
    for (const list of [g.world?.dogs, g.regions?.built?.('zeelich')?.dogs]) for (const d of list || []) {
      if (d.root && !d.root.visible) continue;
      if (!near(d.pos.x, d.pos.z, d.pos.y)) continue;
      if (d.circles) for (const [cx, cz, r] of d.circles()) put(cx, cz, r, d, 'pet');   // (P28: the poodle's long body, the head on its neck too)
      else put(d.pos.x, d.pos.z, d.bodyR ?? d.radius, d, 'pet');
    }
    // ORDER-106: the strider standing on Desert Island (ride106.js), his chest and his rump, as a pet's body
    { const rd = g.story?.ride106, cs = rd?.circles(); if (cs) for (const c of cs) if (near(c[0], c[1], c[3])) put(c[0], c[1], c[2], rd, 'pet'); }
    // SOLID-ENEMY: living enemies (their body: bodyR, per kind) at his height; a beaten one (alive is false from the
    // blow: death.js) is not solid
    for (const e of g.enemies || []) {
      if (!e.bodyR || !e.present || !e.alive || e.gone || !e.rig.root.visible) continue;
      if (Math.abs(e.pos.x - p.x) < 3 && Math.abs(e.pos.z - p.z) < 3 && levelWithHero(e, this)) put(e.pos.x, e.pos.z, e.bodyR, e, 'enemy');
    }
    return out;
  }

  // LBA2's action in Normal mode: a little hop on the spot (0.58 s). Next to a giver (a bin, a cupboard, a barrel)
  // it shakes a bonus out, once (Game.giverHop).
  hop() {
    this.act('action', 0.58);
    this.game.giverHop();
  }

  // stand still now (placed by the game: a scene change, a respawn, a test)
  resetMotion() { this.vel.set(0, 0); this.fwdSpeed = 0; this.kb.set(0, 0); this.visY = 0; }

  // anticipation: a quick crouch, then the take-off (in the air already? jump now)
  jump() {
    this.prevRunSpeed = Math.hypot(this.vel.x, this.vel.y);
    this.coyote = 0; this.jumpBuf = 0;
    if (!this.onGround) { this.takeOff(); return; }
    // (ACTION-FEEL: on the move he takes off on the frame of the press, from the same spot: the crouch held him dead still
    // for 0.09 s first, 4.96 → 0 → 4.24 m/s, a hitch in every running jump and 5 frames of lag. The jump itself, its
    // arc and length, is unchanged. Standing, the crouch stays: it carries no speed to lose)
    if (this.prevRunSpeed > 1.5) { this.takeOff(); return; }
    this.act('jumpPrep', 0.09, () => this.takeOff(), 0.001);
  }
  takeOff() {
    this.vy = JUMP.vy; this.gravity = JUMP.g; this.onGround = false; this.actT = 0;
    if (JUMPREP) { this.coyote = 0; this.jumpBuf = 0; this.fromJump = true; }
    const s = Math.min(JUMP.speed, Math.max(Math.hypot(this.vel.x, this.vel.y), this.prevRunSpeed || 0));
    this.vel.x = Math.sin(this.angle) * s;
    this.vel.y = Math.cos(this.angle) * s;
    this.game.audio.play('jump');
  }

  // play a one-shot body action that locks movement; cb fires when `at` seconds remain
  act(anim, dur, cb = null, at = 0, next = null) {
    // (FIX-195 / P197: a pending callback that this act replaces — a knockdown over a hand on a crank — never fires: its
    //  cancel(), when it has one (story/reach.js handTo), undoes the caller's guard)
    const lost = this.actCb; this.actCb = null;
    if (lost && lost !== cb) lost.cancel?.();
    this.actAnim = anim; this.actT = dur; this.actCb = cb; this.actFireT = at; this.actNext = next;
    this.rig.play(anim); this.rig.actionT = 0;
    if (USEACT) {   // (USEACT-2312: the movement that goes with the word he pressed: useact.js; his hands on the thing: workhands.js)
      const V = this.game.verbAt, fresh = V && this.game.time - V.t < 4;
      this.rig._use = anim === 'use' ? useOf(this.useFam || (fresh ? familyOf(STR.en[V.label] ?? V.label) : 'work'), dur, at) : null;
      if (this.rig._use) heroHands(this.game, this);
    }
    this.vel.set(0, 0);
  }
  // turn toward a point, then act (valves, levers, doors, pick-ups)
  actAt(x, z, anim, dur, cb, at = 0) {
    this.angle = Math.atan2(x - this.pos.x, z - this.pos.z);
    this.act(anim, dur, cb, at);
  }
  // A few steps the game asks for (up to a pump's handle, to his place at a bench): he walks there at walking pace
  // through the same physics as the player's own walk (so the feet keep pace and nothing is walked through),
  // along the given waypoints, then turns to face `a` and then() runs. Any stick input takes over at once (no
  // then()); if he can't get there (blocked for a moment, or too long) fail() runs instead.
  // cancel(): runs when the walk is dropped with neither (the player's own stick, a hit, the wheel, another walkTo), so a
  // guard the caller set for it is undone (FIX-195 / P197)
  walkTo(pts, { a = null, speed = 1.9, then = null, fail = null, cancel = null } = {}) {
    const old = this.steer;
    this.steer = { pts: pts.map((p) => ({ x: p.x, z: p.z })), a, speed, then, fail, cancel, t: 0, stuck: 0 };
    old?.cancel?.();
  }
  steerStep(dt) {
    const S = this.steer, out = { wx: 0, wz: 0, turning: 0 };
    S.t += dt;
    const end = () => { this.steer = null; };
    if (S.t > 3 + S.pts.length * 2) { end(); S.fail?.(); return out; }
    let p = S.pts[0], dx = p.x - this.pos.x, dz = p.z - this.pos.z, d = Math.hypot(dx, dz);
    while (S.pts.length > 1 && d < 0.2) { S.pts.shift(); p = S.pts[0]; dx = p.x - this.pos.x; dz = p.z - this.pos.z; d = Math.hypot(dx, dz); }
    const last = S.pts.length === 1;
    if (last && d < 0.04) {
      // there: settle on the spot (a few centimetres at most), stop, turn to face the work
      this.pos.x = p.x; this.pos.z = p.z; this.vel.set(0, 0);
      const diff = S.a == null ? 0 : angleDiff(this.angle, S.a);
      if (Math.abs(diff) < 0.04) { if (S.a != null) this.angle = S.a; end(); S.then?.(); return out; }
      this.angle += Math.sign(diff) * Math.min(Math.abs(diff), 6 * dt);   // (a turn on the spot at a steady pace)
      out.turning = clamp(diff * 3, -1, 1);
      return out;
    }
    const want = Math.atan2(dx, dz), diff = angleDiff(this.angle, want);
    this.angle = dampAngle(this.angle, want, 10, dt);
    out.turning = clamp(diff * 3, -1, 1);
    // a turn on the spot first if the way is behind him; slowing into the last spot
    const sp = Math.min(S.speed, last ? Math.max(0.4, d * 4) : S.speed) * (Math.abs(diff) > 1.2 ? 0.1 : Math.max(0.3, Math.cos(diff)));
    out.wx = (dx / d) * sp; out.wz = (dz / d) * sp;
    // blocked (pressing on and not getting anywhere) for a moment: give up
    S.stuck = this.speed < sp * 0.25 && Math.abs(diff) < 1.2 && S.t > 0.3 ? S.stuck + dt : 0;
    if (S.stuck > 0.6) { end(); S.fail?.(); }
    return out;
  }

  // back to the last safe spot: a real fall (out of the world, below the sea) costs a life; a slide the game could not
  // resolve (SLIDE-RESCUE found no footing) does not — that trap is the ground's fault, not the player's
  respawnFromFall(hurt = true) {
    const p = this.game.lastSafe;
    this.pos.set(p.x, this.game.physics.groundAt(p.x, p.z), p.z);
    this.vy = 0; this.onGround = true; this.resetMotion();
    this.rescue = null; this.slideAnchor = null; this.slideSide = 0; this.hopFall = false;
    if (hurt) this.damage(1, null);
  }

  // SLIDE-RESCUE (the user: Twinsen "loses his balance" and is put back with a life lost). On terrain too steep to stand
  // on he slides down it (and can't jump). A slide used to stop dead against whatever stood across it — a rock or a rope
  // post at the face's foot, a wall, the water's edge — and a second without moving counted as a fall: back to the last
  // safe spot, −1 life. Now the slide resolves itself:
  //  1. blocked straight down, he slides along the blocker: the way down turned 45° and then 90° (along the contour),
  //     to the side he took last (no zigzag), whichever really moves him; round a rock and on down the face;
  //  2. getting no lower for 0.8 s (a pocket between a rock and the face, to and fro along a wall), he hops off the
  //     face onto the nearest standable ground within 6 m that a hop can reach (up to 1.2 m higher; no wall or rock in
  //     between); held at the sea's edge under a bank with nothing like that, he scrambles up it (up to 2.6 m, 4 m out);
  //  3. only with no footing at all is he put back on the last safe spot, without losing a life.
  slideStep(steep, dt) {
    const P = this.game.physics, p = this.pos, step = 5 * dt, ox = p.x, oz = p.z;
    let dx = steep.dx, dz = steep.dz;
    this.slideMove = WADECHECK;   // (WADE-CHECK: the slide's moves keep the old sea floor, wadeFloor)
    P.move(this, dx * step, dz * step);
    if (Math.hypot(p.x - ox, p.z - oz) < step * 0.4) {
      const s0 = this.slideSide || 1;
      let bd = Math.hypot(p.x - ox, p.z - oz), bx = p.x, bz = p.z, best = 0;
      for (const a of [Math.PI / 4, Math.PI / 2]) for (const s of [s0, -s0]) {
        const c = Math.cos(a * s), sn = Math.sin(a * s), tx = steep.dx * c - steep.dz * sn, tz = steep.dx * sn + steep.dz * c;
        p.x = ox; p.z = oz;
        P.move(this, tx * step, tz * step);
        const d = Math.hypot(p.x - ox, p.z - oz) * (s === s0 ? 1.15 : 1);
        if (d > bd + 1e-4) { bd = d; bx = p.x; bz = p.z; best = s; dx = tx; dz = tz; }
      }
      p.x = bx; p.z = bz;
      if (best) this.slideSide = best;
    }
    this.slideMove = false;
    this.vel.set(dx * 2.5, dz * 2.5);
    // progress: a slide goes down. One that has come no lower than 0.3 m under its lowest point for 0.8 s is going
    // nowhere: pressed against a rock, held at the sea's edge, or to and fro along a wall between two blockers (a
    // distance from where it was misses that one: it swept 1.6 m each way, Citadel's east flight, −32.4, 13.9, −47.3)
    const A = this.slideAnchor;
    if (!A || p.y < A.y - 0.3) this.slideAnchor = { y: p.y, t: 0 };
    else if ((A.t += dt) > 0.8) {
      this.slideAnchor = null;
      const lift = WADECHECK && this.wadeFloor !== undefined && p.y < WATER_FLOOR && !P.groundInfo(p.x, p.z, p.y + 0.3).brick ? WATER_FLOOR - p.y : 0;   // (WADE-CHECK)
      const f = this.findFooting(1.2 + lift) || this.findFooting(2.6 + lift, 4);
      if (f) this.hopTo(f); else this.respawnFromFall(false);
    }
  }

  // SLIDE-RESCUE keyboard review (11.11): walked up into ground too steep to stand on, at its foot (where physics.move's
  // own cliff test, the rise over this frame's few centimetres, still lets him in), he stepped onto the face and slid
  // back off it on alternate frames for as long as the key was held: the walk and fall poses swapped at 15 Hz and the
  // slide's progress clock restarted every other frame. Standing on firm ground, a step up into a steep face now goes
  // along its foot (the uphill part taken out) or not at all, as at a wall. A step down onto a face, or a jump, is as
  // before: he slides
  footOfSlope(dx, dz) {
    const o = _footM; o.x = dx; o.z = dz;
    if (!this.onGround || this.sliding || (!dx && !dz)) return o;
    const P = this.game.physics, p = this.pos;
    const upFace = (x, z) => { const st = P.steepAt(x, z, p.y); return st && P.groundInfo(x, z, p.y).h > p.y + 0.01 ? st : null; };
    const st = upFace(p.x + dx, p.z + dz);
    if (!st) {
      // (SMALLFIX-27B, the lip: a step down onto a face whose way down ends against a brink — the invisible block at an
      //  isle's edge over the clouds, zislands.js `brink` — before any footing is not taken: that slide had nowhere to go
      //  and ended in SLIDE-RESCUE's last resort, put back on the last safe spot (the isles' rims: 400-odd such faces).
      //  As at the foot of a face: the part down it taken out, along the top; onto ground too steep to stand on even so
      //  (the top's edge bends, or rises: he would slide all the same), no step. Asked only when the step leaves
      //  standing ground for a face)
      const bf = this.brinkFace(p.x + dx, p.z + dz);
      if (!bf) return o;
      const kb = dx * bf.dx + dz * bf.dz;
      if (kb <= 0) return o;
      const bx = dx - kb * bf.dx, bz = dz - kb * bf.dz;
      if (P.steepAt(p.x + bx, p.z + bz, p.y)) { o.x = 0; o.z = 0; } else { o.x = bx; o.z = bz; }
      return o;
    }
    const k = dx * st.dx + dz * st.dz;   // (st.dx, st.dz: the way down the face; k < 0: up it)
    if (k >= 0) return o;
    const ax = dx - k * st.dx, az = dz - k * st.dz;
    if (upFace(p.x + ax, p.z + az)) { o.x = 0; o.z = 0; } else { o.x = ax; o.z = az; }
    return o;
  }

  // (SMALLFIX-27B) the face at (x, z) under his feet' height, when its way down (followed 0.25 m at a time, up to 14 m)
  // meets a brink collider, or the cloud sea's ground (an area over the clouds, R.sky: where the brink blocks leave a gap
  // a slide ends at the waterline all the same), before ground he can stand on: its way down {dx, dz}; else null (and at
  // once in a game that has built no brink: physics.brinks)
  brinkFace(x, z) {
    const P = this.game.physics, T = P.terrain, p = this.pos;
    if (!P.brinks) return null;
    const st = P.steepAt(x, z, p.y);
    if (!st || P.groundAt(x, z, p.y) > p.y + 0.01) return null;
    const sky = !!this.game.room?.sky;
    let cx = x, cz = z, d = st;
    for (let k = 0; k < 56; k++) {
      for (let ni = 0, NL = P.near(cx, cz); ni < NL.length; ni++) { const c = NL[ni]; if (c.brink && c.enabled && P._inside(c, cx, cz, this.radius)) return st; }
      if (sky && T.heightAt(cx, cz) < WATER_FLOOR) return st;
      if (k && !(d = P.steepAt(cx, cz, T.heightAt(cx, cz) + 0.3))) return null;   // (ground to stand on, or a floor, before it)
      cx += d.dx * 0.25; cz += d.dz * 0.25;
    }
    return null;
  }

  // (STUCK-SWEEP) no way out on foot from here: each of 8 ways, 1.2 m in 0.1 m steps through physics.move (a step up,
  // never up a face too steep to stand, nothing solid), ends steep or short of 1.2 m
  boxedIn() {
    const P = this.game.physics, p = this.pos, pr = (this._boxProbe ??= { pos: p.clone(), radius: this.radius, onGround: true, vy: 0 });
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4, sx = Math.sin(a), sz = Math.cos(a);
      pr.pos.copy(p); pr.radius = this.radius; pr.onGround = true;
      let ok = true;
      for (let i = 1; i <= 12 && ok; i++) {
        const tx = p.x + sx * 0.1 * i, tz = p.z + sz * 0.1 * i;
        P.move(pr, tx - pr.pos.x, tz - pr.pos.z);
        if (Math.hypot(pr.pos.x - tx, pr.pos.z - tz) > 0.04) ok = false;
        else pr.pos.y = P.groundAt(tx, tz, pr.pos.y);
      }
      if (ok && !P.steepAt(pr.pos.x, pr.pos.z, pr.pos.y)) return false;
      // (water a step away — a stepping stone, a rock in the sea, a raft: the way off is his jump, his to make. A jump up
      //  out of a hollow is not an exit: boxed in he has no run-up, and a standing jump goes straight up)
      // (STUCK-282: water beyond a wall is no way off: a room stands over the sea, and the well's back wall with the sea
      //  under it 0.9 m off read as one, so a slot by that wall was never boxed in and the hop never came)
      if (!this.game.room?.sky) for (const d of [0.5, 0.9]) {   // (not over the clouds: there it is the isle's edge)
        const wg = P.groundInfo(p.x + sx * d, p.z + sz * d, p.y + 0.6);
        if (!(wg.h < WATER_FLOOR && !wg.brick)) continue;
        let wall = false;
        if (!STUCK282_OLD) for (let t = 0.1; t < d && !wall; t += 0.1) wall = P.blockedAt(p.x + sx * t, p.z + sz * t, p.y);
        if (!wall) return false;
      }
    }
    return true;
  }

  // somewhere he can stand after a hop: not steep, not water, nothing solid there, and the ground round it (0.45 m)
  // level enough not to send him sliding again at once
  footingAt(x, z, g) {
    const P = this.game.physics;
    if (P.steepAt(x, z, g) || P.blockedAt(x, z, g, this.radius)) return false;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3, x2 = x + Math.sin(a) * 0.45, z2 = z + Math.cos(a) * 0.45, gi = P.groundInfo(x2, z2, g + 0.6);
      if (Math.abs(gi.h - g) > 0.5 || (gi.h < WATER_FLOOR && !gi.brick) || P.steepAt(x2, z2, gi.h)) return false;
    }
    return true;
  }

  findFooting(up = 1.2, maxR = 6, over = 0) {   // (over, STUCK-282: the hop goes this much higher over what is across its way)
    const P = this.game.physics, T = P.terrain, p = this.pos, r = this.radius;
    for (let R = 0.5; R <= maxR + 0.01; R += 0.5) {
      let best = null, bs = Infinity;
      const n = Math.max(12, Math.round(R * 8));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, x = p.x + Math.sin(a) * R, z = p.z + Math.cos(a) * R;
        const gi = P.groundInfo(x, z, p.y + up), g = gi.h;
        if ((g < WATER_FLOOR && !gi.brick) || g > p.y + up || g < p.y - 3) continue;
        // the hop's way: no rock, post or wall across it, no terrain rising over it (STUCK-288: the harbour's unseen lip
        // guards, island.js lipGuards, are not counted on the way, so a hop up the bank by the quay's corners may pass
        // where one stands; its landing still counts them, footingAt: never on a lip)
        const top = Math.max(p.y, g), m = Math.ceil(R / 0.25);
        let clear = true;
        for (let k = 1; k < m && clear; k++) {
          const t = k / m, sx = p.x + (x - p.x) * t, sz = p.z + (z - p.z) * t;
          if (T.heightAt(sx, sz) > top + 0.4 || P.blockedAt(sx, sz, top + over, r * 0.7, !STUCK288_OLD)) clear = false;
        }
        if (!clear || !this.footingAt(x, z, g)) continue;
        const s = Math.abs(g - p.y) * 0.3 + (g > p.y ? 0.2 : 0);
        if (s < bs) { bs = s; best = { x, z, g, over }; }
      }
      if (best) return best;
    }
    return null;
  }

  // a short hop from the face onto that footing (the jump's arc under the ordinary gravity; Hero.rescueStep carries him)
  hopTo(f) {
    const p = this.pos, dh = f.g - p.y, d = Math.hypot(f.x - p.x, f.z - p.z);
    const vy = Math.max(3.2, Math.sqrt(2 * GRAVITY * (Math.max(0, dh) + 0.35 + (f.over ? f.over + 0.2 : 0))));   // (f.over: higher, over what is across, STUCK-282)
    const T = (vy + Math.sqrt(Math.max(0, vy * vy - 2 * GRAVITY * dh))) / GRAVITY;
    this.rescue = { x: f.x, z: f.z, speed: clamp(d / Math.max(T, 0.1), 1.5, 7), t: 0 };
    this.hopFall = true;   // (its landing: no hard-landing damage, above)
    this.angle = Math.atan2(f.x - p.x, f.z - p.z);
    this.vy = vy; this.onGround = false; this.gravity = null; this.sliding = false;
  }

  rescueStep(dt) {
    const R = this.rescue, p = this.pos, dx = R.x - p.x, dz = R.z - p.z, d = Math.hypot(dx, dz);
    R.t += dt;
    if (R.t > 2 || d > 8 || (d < 1e-3 && this.onGround)) { this.rescue = null; if (d < 1e-3) this.vel.set(0, 0); return; }
    if (d < 1e-3) { this.vel.set(0, 0); return; }
    const s = Math.min(d, R.speed * dt);
    p.x += (dx / d) * s; p.z += (dz / d) * s;
    if (s >= d) this.vel.set(0, 0); else this.vel.set((dx / d) * R.speed, (dz / d) * R.speed);
  }

  // camera-relative world direction of the stick (classic controls: relative to the facing)
  moveDir(mv, g) {
    if (g.settings.controls === 'classic') { const a = this.angle; return { x: Math.sin(a) * mv.y - Math.cos(a) * mv.x, z: Math.cos(a) * mv.y + Math.sin(a) * mv.x }; }
    const yaw = this.inputYaw(mv, g), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    return { x: rx * mv.x + fx * mv.y, z: rz * mv.x + fz * mv.y };
  }
  // the view's heading the camera-relative (Modern) stick is read against. Under the Follow camera (CAM-FOLLOW) the
  // view turns round behind him as he turns: a direction held keeps the heading it was pushed under, so the view's
  // swing never turns his way and chases itself (a held side arrow runs him straight on while the view comes round);
  // a new direction (let go, or more than 20° another way: Up after Up-Right) reads the view as it is now, so Up goes
  // where the view looks
  // CAM-DOORS: after a scene change (a door, an exit: Game.enterRoom/exitRoom set `reanchor`) the direction still held
  // from the last scene is read as the way he came in, so he walks straight on and the Follow camera stays at his back
  // (it was read against the old view's heading: out of a room's iso view he turned off his way and the view swung
  // round after him; into a room he turned to the street's heading)
  // PADCAM-2312: and under Free, the pad's default: it starts a new scene behind him, so the stick still held toward
  // the old view's door turned him off his way by its own angle (at Desert's School straight back in). Only that line is
  // kept: let go, or turned more than 20°, the stick reads the view again. The view turned by hand steers him as always,
  // and brings the kept line back to the view on the way (LINE_BACK of what it turns)
  inputYaw(mv, g) {
    if (!PAD_RETURN) return this._inputYaw(mv, g);
    // (asked more than once in a frame: one answer, or the thumb would seem to rest in between)
    const k = this._iyK ??= { f: -1, x: 0, y: 0, v: 0 }, f = g.camRig._fid || 0;
    if (k.f !== f || k.x !== mv.x || k.y !== mv.y || this.reanchor) { k.v = this._inputYaw(mv, g); k.f = f; k.x = mv.x; k.y = mv.y; }
    return k.v;
  }
  _inputYaw(mv, g) {
    const rig = g.camRig, yaw = rig.stickYaw, free = PAD_LINE && rig.mode === 'free', back = rig.backN !== this.backN;
    this.backN = rig.backN;
    const ret = (rig.retYaw || 0) - (this.retYaw0 ?? (rig.retYaw || 0)), a0 = this.stick0;
    this.retYaw0 = rig.retYaw || 0; this.stick0 = null;
    if ((rig.mode !== 'follow' && !free && !(PAD_FIXED && rig.mode === 'lba')) || Math.hypot(mv.x, mv.y) <= 0.08) { this.refYaw = null; this.reanchor = false; return yaw; }
    const a = (this.stick0 = Math.atan2(mv.x, mv.y));
    if (free && ret && this.refYaw == null && !this.reanchor) { this.refStick = a0 ?? a; this.refYaw = yaw - ret; this.refHand = rig.handYaw || 0; this.refNew = this.flickT = 0; this.refRet = true; }
    if (this.reanchor) { this.reanchor = false; this.refStick = a; this.refYaw = this.angle - Math.PI + a; this.refHand = rig.handYaw || 0; }
    // (PADCAM-2312: R3 swings the view behind him: a direction held goes on the way it went)
    else if (back && this.refYaw == null) { this.refStick = a; this.refYaw = rig.yaw; this.refHand = rig.handYaw || 0; }
    if (free) {
      if (this.refYaw == null) { this.refRet = false; return yaw; }
      if (ret && !this.refRet) { this.refRet = true; this.refNew = this.flickT = 0; }
      // (the keys taken up with the line still kept: they read the view at once, as they always do)
      if (this.refRet && g.input && g.input.lastDevice !== 'pad' && Math.abs(angleDiff(this.refStick, a)) > Math.PI / 9) { this.refYaw = null; this.refRet = false; return yaw; }
      if (this.refRet) return this._retLine(a, a0 ?? a, rig);
      if (Math.abs(angleDiff(this.refStick, a)) > Math.PI / 9) { this.refYaw = null; return yaw; }
      const hand = rig.handYaw || 0, d = hand - this.refHand;
      this.refHand = hand;
      if (d && !rig.iso) {
        this.refYaw += d;
        const off = angleDiff(this.refYaw, yaw), k = LINE_BACK * Math.abs(d);
        if (Math.abs(off) <= k) { this.refYaw = null; return yaw; }
        this.refYaw += Math.sign(off) * k;
      }
      return this.refYaw;
    }
    if (this.refYaw == null || Math.abs(angleDiff(this.refStick, a)) > Math.PI / 9) { this.refYaw = yaw; this.refStick = a; }
    return this.refYaw;
  }
  // PADCAM-2312: the line kept while Free comes round behind him by itself. Held (within RET_BAND, a thumb's tremble) it stays. Rolled
  // on, it comes back to the view as much as the thumb goes: rolled along with the view he goes straight on, never against his thumb.
  // Come to rest RET_NEW from where it was held, it comes the rest of the way at RET_FADE. Flicked elsewhere: his way as it is until
  // the thumb arrives (RET_FLICK_S s at the most), then the view at once
  _retLine(a, a0, rig) {
    const dt = rig.freeDt || 1 / 60, yaw = rig.stickYaw, v = Math.abs(angleDiff(a0, a)) / dt, d = angleDiff(this.refStick, a), ex = Math.abs(d) - RET_BAND, hand = rig.handYaw || 0, dh = hand - this.refHand;
    if (v > RET_FLICK && (this.flickT || 0) < RET_FLICK_S) { this.flickT = (this.flickT || 0) + dt; this.refHand = hand; return (this.refYaw += angleDiff(a0, a)); }
    if (this.flickT) { this.flickT = 0; if (Math.abs(d) > Math.PI / 9) { this.refYaw = null; this.refRet = false; return yaw; } this.refStick = a; }
    let pull = 0;
    if (ex > 0) { this.refStick += Math.sign(d) * ex; this.refNew += ex; pull = ex; }
    this.stickRest = v < 0.6 ? (this.stickRest || 0) + dt : 0;
    if (this.refNew > RET_NEW && this.stickRest > RET_REST) pull += RET_FADE * dt;
    this.refHand = hand;
    if (dh) { this.refYaw += dh; pull += LINE_BACK * Math.abs(dh); }
    const off = angleDiff(this.refYaw, yaw);
    if (pull && Math.abs(off) <= pull) { this.refYaw = null; this.refRet = false; return yaw; }
    if (pull) this.refYaw += Math.sign(off) * pull;
    return this.refYaw;
  }
  // Sheathed (drawn nowhere) while he talks: a story or NPC conversation (game.say: state 'dialog') or a story
  // reveal camera beat before its hand-back. Only the drawn mesh is hidden; the equipped weapon and the wheel are
  // untouched, and the first play frame after the talk draws it again (SMALL-FIXES, FINDINGS row 17).
  get sheathed() { const g = this.game, r = g.reveal; return g.state === 'dialog' || (!!this.putAway && g.state !== 'play') || !!(r && r.on && !r.rel); }   // (putAway: the last dinner and its films, epilogue.js)
  syncSword() { if (this.hasSword || this.swordMesh) this.showSword(this.combat.weapon === 'sword'); }
  // the sword in the hand (only while it is the equipped weapon)
  showSword(on) {
    const hand = this.rig.j?.armR?.hand;
    if (!hand) return;
    if (!this.swordMesh) this.swordMesh = buildSword();
    if (on && this.swordMesh.parent !== hand) hand.add(this.swordMesh);
    this.swordMesh.visible = !!on && this.body !== 'zoe' && this.body !== 'worker' && !this.sheathed;
    if (!this.swordMesh.visible) this.slashTrail?.hide();   // (sheathed mid-swing: no trail left hanging)
  }

  damage(n, from, heavy = false) {
    if (this.invuln > 0 || this.dead) return;
    const g = this.game;
    // the dodge's window: a clean miss, shown and heard
    if (this.combat.iframes()) { if (!this.dodgedT || g.time - this.dodgedT > 0.3) { this.dodgedT = g.time; g.audio.play('dodged'); g.particles.burst(this.pos.x, this.pos.y + 1, this.pos.z, '#bfe8ff', 6, 2); } return; }
    n *= g.combatDir?.diff.dmg ?? 1;
    n *= g.gadgets?.damageK() ?? 1;   // (the protection spell: gadgets.js)
    this.combat.reset();
    const low = this.maxHp * 0.3, wasLow = this.hp <= low;
    this.hp -= n;
    // (ACTION-SOUND-2: two low heartbeats as his life falls under a third, once per fall: the hearts' HUD shows then too)
    if (!wasLow && this.hp <= low && this.hp > 0) g.audio.play('lowLife');
    this.invuln = 1.1;
    this.hurtT = 0.4;
    if (this.rig.anim === 'hurt') this.rig.actionT = 0;   // (a second blow restarts the reaction)
    g.audio.play('hurt');
    g.hud.hurt();
    g.camRig.shake(0.3);
    g.input?.rumble?.(heavy ? 260 : 160, heavy ? 0.9 : 0.6, heavy ? 0.5 : 0.35);   // (ORDER-90: with Vibration on, the pad in use shakes as the camera does)
    if (from) {
      const a = Math.atan2(this.pos.x - from.x, this.pos.z - from.z);
      this.kb.set(Math.sin(a) * 7, Math.cos(a) * 7);
      this.rig.hitDir = angleDiff(this.angle, a + Math.PI); // 0 = hit from the front
      if (heavy && this.hp > 0) { this.angle = a + Math.PI; this.act('knockdown', 0.5, null, 0, ['getup', 0.8]); }
    }
    // (COL-1: with all twelve singing crystals, Sendell catches him once in the core: story/depth.js catchFall)
    if (this.hp <= 0 && g.story?.depth?.catchFall?.(this)) return;
    if (this.hp <= 0) {
      if (this.clovers > 0) {
        // LBA2: a clover leaf revives you on the spot with full life
        this.clovers--;
        this.hp = 0;
        this.invuln = 3;
        this.act('knockdown', 0.9, null, 0, ['getup', 0.9, () => {
          this.hp = this.maxHp; this.mp = this.mpMax;
          g.hud.toast('toast_clover');
          g.audio.play('revive');   // (ACTION-SOUND: the clover's own motif, not a refill)
          g.particles.burst(this.pos.x, this.pos.y + 1, this.pos.z, '#6fe36f', 30, 4);
        }, 0.6]);
      } else if (g.story?.catchDeath?.(this)) {
        // (WELL-71: the story starts him again straight away before the encounter: story/well71.js catchDeath)
      } else {
        this.hp = 0;
        this.dead = true;
        g.audio.play('die');
        this.deathT = 2.2;
      }
    }
  }
}

// ------------------------------------------------------------------ NPC
export class NPC extends Actor {
  constructor(game, def) {
    // (the shared 0.45 m, or a look's own: Baldino's broad Grobo body, 0.6: SRC-2)
    // (NPCS-179: `colors`, a person's own clothes on the shared model, in place of DRESS-1's numbered dress; `kit`, the
    //  small pieces that tell them apart: npckit179.js)
    super(game, def.char ? createCharacter(def.char, def.colors || dressVariant(def.char, def.dress)) : createHumanoid(def.look), def.x, def.z, (def.char && LOOKS[def.char]?.radius) || 0.45);
    this.def = def;
    // (POLY-RETRY: a stand-in's kit is measured on the stand-in's body: kept apart from the model's, `#s`)
    if (def.kit) attachKit(this.rig, def.kit, def.char + (def.scale || '') + (this.rig.standIn ? '#s' : ''));
    this.name = def.name;
    this.bodyR = def.char ? contactRadius(def.char, this.rig.root.scale.x * (this.rig.girth512 || 1)) : 0.45;   // (SOLID-NPC: Hero.keepApart)
    this.track = def.track ? new TrackRunner(def.track) : null;
    this.angle = def.angle ?? 0;
    this.talking = false;
    this.listenTo = null;
    this.forceAnim = def.anim || null;
    this.present = true;
    this.rig.plantIfFits();   // (ANIM-POLISH-3: the stance foot held in the walk, two-step stops, stepping turns: Rig._plant)
    workHands(game, this);    // (NO-AIR: a working hand is put on what stands there: workhands.js)
  }
  // POLY-RETRY (row 356): built in the stand-in while its model was not loaded, built again in the model once it came
  // (Game.rebodyLate, in play only): the same look, colours and kit, in the same place, pose and facing; what it carries
  // taken up again; the old body taken out of the scene
  rebody() {
    const g = this.game, old = this.rig, d = this.def;
    if (!d.char) return false;
    const rig = createCharacter(d.char, d.colors || dressVariant(d.char, d.dress));
    if (rig.standIn) return false;   // (still not loaded)
    if (d.kit) attachKit(rig, d.kit, d.char + (d.scale || ''));
    // (a resident's own tint and size, as its constructor gives them: walkers.js Resident)
    if (this.ambient) { if (d.tint && rig.mesh?.material?.color) rig.mesh.material.color.set(d.tint); if (d.scale) rig.root.scale.multiplyScalar(d.scale); }
    const carry = this.carrying ?? null;
    if (carry && this.carrySet) this.carrySet(null);
    for (const k of ['handsFree', 'noFidget', 'lookAt', 'standFor']) if (k in old) rig[k] = old[k];
    rig.root.visible = old.root.visible;
    (old.root.parent || g.scene).add(rig.root); old.root.parent?.remove(old.root);
    this.rig = rig;
    this.bodyR = contactRadius(d.char, rig.root.scale.x * (rig.girth512 || 1));
    rig.plantIfFits();
    workHands(g, this);
    if (old.anim) rig.play(old.anim);
    if (carry && this.carrySet) this.carrySet(carry);
    this.sync();
    g._acWarm = true;
    return true;
  }
  setPresent(on) {
    this.present = on;
    this.rig.root.visible = on;
    if (this.shadow) this.shadow.visible = on;
    if (this.collider) this.collider.enabled = on;
  }
  // busy at something of his own (a placement's anim other than standing or listening): he does not turn to a passer-by
  busy() { return !!this.forceAnim && this.forceAnim !== 'idle' && this.forceAnim !== 'listen'; }
  // put the NPC somewhere (chapter placement): {x, z, a, anim, track, y?, pin?}. y: the floor to stand on where floors
  // lie over each other (a room of LBA1's levels); pin: held at y (sitting on a bench, asleep in a bunk: ASYLUM-2)
  placeAt(p) {
    this.pos.set(p.x, p.y != null ? this.game.physics.groundAt(p.x, p.z, p.y + 0.3) : this.game.physics.groundAt(p.x, p.z), p.z);
    this.pinY = p.pin && p.y != null ? p.y : null;
    if (this.pinY != null) this.pos.y = this.pinY;
    if (p.a != null) this.angle = this.targetAngle = p.a;
    this.forceAnim = p.anim ?? null; this.backTo = false;
    if ('track' in p) this.track = p.track ? new TrackRunner(p.track) : null;
    this.sync();
  }
  update(dt) {
    if (!this.present || this.controlled) return;
    // PACE-SIM: standing in another scene than the one on screen, with no walk of the story's to follow and in no
    // conversation: nothing of him changes and nobody sees him — he waits as he is (offscene.js)
    if (!this.talking && !this.listenTo && !(this.track && this.track.cmds[this.track.pc]) && offScene(this.game, this)) return;
    const hero = this.game.hero;
    // (SNEAKLOOK-1612, the user 16.12: Tim and Lulu looked at Twinsen as he crept up, then told their secret: a Twinsen
    //  in Discreet mode is not noticed — nobody turns to him for being near; spoken to, they still do. ?sneaklook=old)
    const near = this.distTo(hero) < 3.2 && !(SNEAKLOOK && hero.behaviour === 'discreet');
    let moving = false;
    const x0 = this.pos.x, z0 = this.pos.z;
    // (busy at his work and turned to a speaker: once the talk is over he turns back to his work before he takes it up
    //  again — Dallan at the test stand's wire stayed turned to where Twinsen had stood, his hands found nothing on that
    //  line and the work was stood down for good, workhands.js. No more work than the turn itself: done once faced)
    const back = !!this.backTo && this.busy() && this.targetAngle != null && !this.talking && !(this.listenTo && this.listenTo !== this);
    if (!back) this.backTo = false;
    if (this.forceAnim === 'doze' && !ZZZ_OLD) {
      // (the user, 2.12: "a sleeping person shouldn't turn to me": asleep, he keeps his facing even when spoken to; he
      //  snores, he doesn't listen. `?zzz=old`: as before, turned to a speaker)
    } else if (this.listenTo && this.listenTo !== this) {
      this.angle = dampAngle(this.angle, this.angleTo(this.listenTo), 6, dt);
      if (this.busy()) this.backTo = true;
    } else if (this.pinY != null || this.forceAnim === 'doze') {
      // (pinned, sitting or asleep: he keeps his place and his facing; dozing, he sleeps through the talk too)
    } else if (this.talking || (near && !this.busy())) {
      // (GAME-1, the user: a person busy at something — Arthur kneeling at his boat — keeps at it when Twinsen walks
      //  by, and turns to him only once Twinsen talks to him)
      this.angle = dampAngle(this.angle, this.angleTo(hero), 6, dt);
      if (this.talking && this.busy()) this.backTo = true;
    } else if (back && !(this.track && this.track.cmds[this.track.pc])) {
      this.angle = dampAngle(this.angle, this.targetAngle, 5, dt);
      if (Math.abs(angleDiff(this.angle, this.targetAngle)) < 0.03) { this.angle = this.targetAngle; this.backTo = false; }
    } else if (this.track) {
      const s = this.track.step(this, dt);
      if (s.speed > 0) {
        this.angle = dampAngle(this.angle, Math.atan2(s.dx, s.dz), 6, dt);
        this.game.physics.move(this, s.dx * s.speed * 1.3 * dt, s.dz * s.speed * 1.3 * dt);
        moving = true;
      } else if (this.targetAngle != null) this.angle = dampAngle(this.angle, this.targetAngle, 4, dt);
    }
    if (this.pinY != null) { this.pos.y = this.pinY; this.onGround = true; this.vy = 0; } else this.game.physics.fall(this, dt);
    // the gait follows the ground actually covered (after collisions), smoothed; a blocked walker stands
    const v = dt > 0 ? Math.hypot(this.pos.x - x0, this.pos.z - z0) / dt : 0;
    this.gait = (this.gait ?? 0) + (v - (this.gait ?? 0)) * Math.min(1, dt * 10);
    if (moving && this.gait < 0.15) moving = false;
    this.rig.play((this.pinY != null && this.forceAnim) || this.forceAnim === 'doze' ? this.forceAnim : this.game.time < (this.flinchUntil613 || 0) ? 'hurt' : this.talking ? 'talk' : moving ? 'walk' : this.listenTo ? 'listen' : (!this.backTo && this.forceAnim) || 'idle');
    this.placeRig();
    this.rig.update(dt, moving ? this.gait : 0);
    this.sync();
    if (!ZZZ_OLD && (this.forceAnim === 'doze' || this.forceAnim === 'sleep') && this.rig.root.visible !== false) (this.zzz ||= (ZZZ613.on ? new Zzz613(this.game.scene) : new Zzz(this.game.scene))).update(dt, this);
    else if (this.zzz) { this.zzz.dispose(); this.zzz = null; }
  }
}

// ------------------------------------------------------------------ asleep: the Zs (the user 2.12: "like the first game, a
// drawing of Zzz rising from his head to show he sleeps"). LBA1's sleepers breathe out a "Z" now and then that rises and
// fades. Three letters in turn, each a sprite: up from over the head, drifting a little aside, growing, fading in and out.
// One shared texture and material; three sprites per sleeper while he sleeps, removed when he wakes. `?zzz=old`: none.
const SNEAKLOOK = typeof location === 'undefined' || !/[?&]sneaklook=old\b/.test(location.search);   // (SNEAKLOOK-1612)
const ZZZ_OLD = typeof location !== 'undefined' && /[?&]zzz=old\b/.test(location.search);
let zTex = null, zMat = null;
function zTexture() {
  if (zTex) return zTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  x.font = 'bold 54px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 7; x.strokeStyle = 'rgba(30, 40, 90, 0.9)'; x.strokeText('Z', 32, 34);
  x.fillStyle = '#ffffff'; x.fillText('Z', 32, 34);
  zTex = new THREE.CanvasTexture(c); zTex.colorSpace = THREE.SRGBColorSpace;
  return zTex;
}
const _zh = new THREE.Vector3();
export class Zzz {
  constructor(scene) {
    zMat ||= new THREE.SpriteMaterial({ map: zTexture(), transparent: true, depthWrite: false, fog: false });
    this.scene = scene; this.t = 0;
    this.s = [0, 1, 2].map(() => { const m = new THREE.Sprite(zMat.clone()); m.renderOrder = 5; m.visible = false; scene.add(m); return m; });
  }
  update(dt, a) {
    this.t += dt;
    const head = a.rig.j?.head || a.rig.bones?.head;
    if (head) head.getWorldPosition(_zh); else _zh.set(a.pos.x, a.pos.y + 1.6, a.pos.z);
    const P = 2.7;   // (a letter's life, s; a new one every P / 3)
    this.s.forEach((m, i) => {
      const k = ((this.t + i * P / 3) % P) / P;
      m.visible = true;
      const side = Math.sin(k * Math.PI * 1.5 + i) * 0.12;
      m.position.set(_zh.x + 0.14 + side + k * 0.25, _zh.y + 0.38 + k * 1.0, _zh.z);
      const sz = 0.26 + k * 0.36; m.scale.set(sz, sz, 1);   // (read from the play camera: LBA1's are plain to see)
      m.material.opacity = Math.min(1, k * 6) * Math.min(1, (1 - k) * 2.5);
      m.material.rotation = -0.25 + Math.sin(k * 5 + i) * 0.12;
    });
  }
  dispose() { for (const m of this.s) { this.scene.remove(m); m.material.dispose(); } this.s = []; }
}

// PERF-RESEARCH-613 §15 (the integration session's lead, 10.12): a sleeper's three letters were three sprites, three
// materials, three draws. Now one mesh of three quads and one shared material: one draw. The picture is the same: the
// quad is placed and turned as three's sprite shader does (its centre in view space, its corners by the letter's size
// and turn, no perspective on the size), and the sprite's fragment (white, the letter's opacity, the shared texture, the
// output's tone mapping and colour space). Drawn back to front in the camera's own order (three sorts sprites by their
// centre's depth; the three letters share one mesh, so the index is ordered the same way before the draw).
// `?perf613zzz=old`: the three sprites as before. (`?zzz=old` is still: no letters at all.) ZZZ613.on: a test turns it.
export const ZZZ613 = { on: typeof location === 'undefined' || !/[?&]perf613zzz=old\b/.test(location.search) };
const Z613_VS = `
attribute vec3 aC;
attribute vec3 aP;
varying vec2 vUv;
varying float vA;
void main() {
  vUv = uv;
  vA = aP.z;
  vec4 mvPosition = modelViewMatrix * vec4( aC, 1.0 );
  vec2 alignedPosition = position.xy * aP.x;
  vec2 rotatedPosition;
  rotatedPosition.x = cos( aP.y ) * alignedPosition.x - sin( aP.y ) * alignedPosition.y;
  rotatedPosition.y = sin( aP.y ) * alignedPosition.x + cos( aP.y ) * alignedPosition.y;
  mvPosition.xy += rotatedPosition;
  gl_Position = projectionMatrix * mvPosition;
}`;
const Z613_FS = `
uniform sampler2D map;
varying vec2 vUv;
varying float vA;
void main() {
  vec4 diffuseColor = vec4( 1.0, 1.0, 1.0, vA );
  vec3 outgoingLight = vec3( 0.0 );
  diffuseColor *= texture2D( map, vUv );
  outgoingLight = diffuseColor.rgb;
  #include <opaque_fragment>
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
let zMat613 = null;
// (made at load when it is on and warmed with the scene's programs: no program compiled when the first sleeper shows)
function zmat613() {
  return (zMat613 ||= warmMaterial(new THREE.ShaderMaterial({
    name: 'zzz613', uniforms: { map: { value: zTexture() } }, vertexShader: Z613_VS, fragmentShader: Z613_FS,
    transparent: true, depthWrite: false, fog: false,
  })));
}
if (ZZZ613.on && typeof document !== 'undefined') zmat613();
const _zc = new THREE.Vector3(), _zpv = new THREE.Matrix4();
export class Zzz613 {
  constructor(scene) {
    this.scene = scene; this.t = 0; this.ord = '';
    const g = this.geo = new THREE.BufferGeometry();
    const corner = [-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5], cuv = [0, 0, 1, 0, 1, 1, 0, 1];
    const pos = new Float32Array(36), uv = new Float32Array(24);
    for (let l = 0; l < 3; l++) for (let c = 0; c < 4; c++) { pos[(l * 4 + c) * 3] = corner[c * 2]; pos[(l * 4 + c) * 3 + 1] = corner[c * 2 + 1]; uv[(l * 4 + c) * 2] = cuv[c * 2]; uv[(l * 4 + c) * 2 + 1] = cuv[c * 2 + 1]; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(36), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aP', new THREE.BufferAttribute(new Float32Array(36), 3).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(18), 1).setUsage(THREE.DynamicDrawUsage));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0.25, 0.9, 0), 1.3);   // (the letters' reach from the head: they rise 1 m, drift 0.5, grow to 0.6)
    const m = this.mesh = new THREE.Mesh(g, zmat613());
    m.name = 'zzz613'; m.renderOrder = 5; m.visible = false; m.castShadow = m.receiveShadow = false;
    m.userData.noShadow = true; m.userData.lsSkip = true;
    m.onBeforeRender = (r, sc, camera) => this.order(camera);
    scene.add(m);
  }
  update(dt, a) {
    this.t += dt;
    const head = a.rig.j?.head || a.rig.bones?.head;
    if (head) head.getWorldPosition(_zh); else _zh.set(a.pos.x, a.pos.y + 1.6, a.pos.z);
    const m = this.mesh, C = this.geo.attributes.aC, Pa = this.geo.attributes.aP, P = 2.7;   // (a letter's life, s; a new one every P / 3)
    m.position.copy(_zh); m.visible = true;
    for (let i = 0; i < 3; i++) {
      const k = ((this.t + i * P / 3) % P) / P;
      const side = Math.sin(k * Math.PI * 1.5 + i) * 0.12;
      const cx = 0.14 + side + k * 0.25, cy = 0.38 + k * 1.0, sz = 0.26 + k * 0.36;
      const op = Math.min(1, k * 6) * Math.min(1, (1 - k) * 2.5), rot = -0.25 + Math.sin(k * 5 + i) * 0.12;
      for (let c = 0; c < 4; c++) { C.setXYZ(i * 4 + c, cx, cy, 0); Pa.setXYZ(i * 4 + c, sz, rot, op); }
    }
    C.needsUpdate = Pa.needsUpdate = true;
  }
  // back to front, by the letters' centres' depth as the camera now sees them (three's own sort of transparent objects)
  order(camera) {
    const m = this.mesh, C = this.geo.attributes.aC;
    _zpv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const z = [0, 1, 2].map((i) => _zc.set(C.getX(i * 4), C.getY(i * 4), 0).applyMatrix4(m.matrixWorld).applyMatrix4(_zpv).z);
    const o = [0, 1, 2].sort((p, q) => z[q] - z[p] || p - q), key = o.join('');
    if (key === this.ord) return;
    this.ord = key;
    const I = this.geo.index;
    o.forEach((l, n) => { const b = l * 4, j = n * 6; I.array.set([b, b + 1, b + 2, b, b + 2, b + 3], j); });
    I.needsUpdate = true;
  }
  dispose() { this.scene.remove(this.mesh); this.geo.dispose(); this.mesh = null; }
}

// ------------------------------------------------------------------ enemies
function labelTexture(ch, color) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  x.font = 'bold 54px system-ui, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 8; x.strokeStyle = '#111';
  x.strokeText(ch, 32, 36);
  x.fillStyle = color; x.fillText(ch, 32, 36);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let TEX_Q, TEX_E;

export class Sentinel extends Actor {
  constructor(game, def) {
    const boss = !!def.boss;
    const rig = createHumanoid(boss
      ? { tunic: '#7a1f2a', pants: '#3b3f48', helmet: '#40444d', visor: '#ff3020', gun: true, pads: '#b8862b', boots: '#222', scale: 1.45, skin: '#9aa0a8' }
      : { tunic: '#6c737e', pants: '#4a505a', helmet: '#8b929c', visor: '#ff4a2a', gun: true, boots: '#2b2b2b', skin: '#9aa0a8' });
    super(game, rig, def.x, def.z, boss ? 0.75 : 0.45);
    this.id = def.id;
    this.boss = boss;
    this.group = def.group;
    this.maxHp = this.hp = boss ? 16 : 4;
    this.track = def.track ? new TrackRunner(def.track) : null;
    this.home = { x: def.x, z: def.z };
    this.angle = def.angle ?? 0;
    this.state = boss ? 'dormant' : 'patrol';
    this.suspicion = 0;
    this.shootT = 1.5;
    this.lostT = 0;
    this.lastSeen = new THREE.Vector3();
    this.deadT = 0;
    this.hurtT = 0;
    this.dashT = 0;
    this.speed = 0;
    TEX_Q ??= labelTexture('?', '#ffd23a');
    TEX_E ??= labelTexture('!', '#ff3a2a');
    this.icon = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_Q, depthTest: false, transparent: true }));
    this.icon.scale.setScalar(0.8);
    this.icon.visible = false;
    this.icon.renderOrder = 10;
    game.scene.add(this.icon);
  }

  get alive() { return this.state !== 'dead'; }

  canSee() {
    const hero = this.game.hero;
    if (hero.dead) return false;
    const d = this.distTo(hero);
    const vis = hero.visibility();
    const range = (this.boss ? 30 : 15) * vis;
    if (d > range) return false;
    const fov = this.state === 'chase' ? 2.6 : 1.9;
    if (d > 2.0 && Math.abs(angleDiff(this.angle, this.angleTo(hero))) > fov / 2) return false;
    return this.game.physics.lineOfSight(this.pos.x, this.pos.y + 1.6, this.pos.z, hero.pos.x, hero.pos.y + 1.0, hero.pos.z);
  }

  alert(pos) {
    if (!this.alive || this.state === 'dormant') return;
    if (this.state !== 'chase') { this.game.audio.play('alert', this.pos); }
    this.state = 'chase';
    this.suspicion = 1;
    this.lostT = 0;
    if (pos) this.lastSeen.copy(pos);
  }

  damage(n, from) {
    if (!this.alive) return;
    const g = this.game;
    this.hp -= n;
    this.rig.hitFlash();
    this.hurtT = 0.25;
    g.audio.play('hit');
    g.particles.burst(this.pos.x, this.pos.y + 1.2, this.pos.z, '#ffd27a', 12, 4);
    if (from) {
      const a = Math.atan2(this.pos.x - from.x, this.pos.z - from.z);
      const k = this.boss ? 3 : 8;
      this.kb.set(Math.sin(a) * k, Math.cos(a) * k);
    }
    if (this.state === 'dormant') return;
    if (this.state !== 'chase') g.alertGroup(this.group, g.hero.pos);
    this.alert(g.hero.pos);
    if (this.boss) g.hud.boss(this.hp / this.maxHp);
    if (this.hp <= 0) this.die();
  }

  die() {
    const g = this.game;
    this.state = 'dead';
    this.icon.visible = false;
    g.audio.play('break', this.pos);   // (ACTION-SOUND: 'die' is Twinsen's own)
    g.onEnemyKilled(this);
  }

  update(dt) {
    const g = this.game, hero = g.hero, P = g.physics;
    this.hurtT = Math.max(0, this.hurtT - dt);
    if (!this.alive) {
      this.deadT += dt;
      this.rig.play('dead');
      this.rig.update(dt, 0);
      if (this.deadT > 2.2) this.rig.root.position.y -= dt * 0.8;
      if (this.deadT > 4) this.rig.root.visible = false;
      else { this.rig.root.position.x = this.pos.x; this.rig.root.position.z = this.pos.z; if (this.deadT <= 2.2) this.rig.root.position.y = this.pos.y; }
      this.shadow.visible = this.deadT < 2.2;
      return;
    }
    if (this.state === 'dormant') {
      this.rig.play('idle'); this.rig.update(dt, 0);
      this.angle = dampAngle(this.angle, this.angleTo(hero), 2, dt);
      this.sync();
      return;
    }

    const sees = this.canSee();
    const d = this.distTo(hero);
    let mvx = 0, mvz = 0, sp = 0, anim = 'idle';

    if (this.state === 'patrol' || this.state === 'search') {
      if (sees) {
        const rate = (this.boss ? 3 : 1.4) * hero.visibility() * clamp(14 / Math.max(d, 1), 0.6, 4);
        this.suspicion += dt * rate;
        this.angle = dampAngle(this.angle, this.angleTo(hero), this.suspicion > 0.4 ? 4 : 1, dt);
        if (this.suspicion >= 1) { g.hud.toast('toast_alert'); g.alertGroup(this.group, hero.pos); this.alert(hero.pos); }
      } else {
        this.suspicion = Math.max(0, this.suspicion - dt * 0.25);
        // hearing: running nearby makes noise
        if (hero.speed > 4.5 && d < 7 && hero.onGround) this.suspicion += dt * 0.8;
      }
      if (this.state === 'patrol' && this.suspicion < 0.4 && this.track) {
        const s = this.track.step(this, dt);
        if (s.speed > 0) { mvx = s.dx; mvz = s.dz; sp = 1.7 * s.speed; }
        else if (this.targetAngle != null) this.angle = dampAngle(this.angle, this.targetAngle, 3, dt);
      } else if (this.state === 'search') {
        const dx = this.lastSeen.x - this.pos.x, dz = this.lastSeen.z - this.pos.z;
        const dl = Math.hypot(dx, dz);
        this.lostT += dt;
        if (dl > 1 && this.lostT < 6) { mvx = dx / dl; mvz = dz / dl; sp = 2.2; }
        else { this.angle += dt * 1.2; }
        if (this.lostT > 9) { this.state = 'patrol'; this.suspicion = 0.2; }
      }
    } else if (this.state === 'chase') {
      if (sees) { this.lastSeen.copy(hero.pos); this.lostT = 0; }
      else this.lostT += dt;
      if (this.lostT > (this.boss ? 99 : 5)) { this.state = 'search'; this.lostT = 0; }
      const ta = Math.atan2(this.lastSeen.x - this.pos.x, this.lastSeen.z - this.pos.z);
      this.angle = dampAngle(this.angle, ta, 7, dt);
      const ideal = this.boss ? 6 : 8;
      const dd = Math.hypot(this.lastSeen.x - this.pos.x, this.lastSeen.z - this.pos.z);
      if (!sees || dd > ideal + 2) { mvx = Math.sin(ta); mvz = Math.cos(ta); sp = this.boss ? 2.6 : 3.4; }
      else if (dd < ideal - 3) { mvx = -Math.sin(ta); mvz = -Math.cos(ta); sp = 1.8; }
      if (this.boss) this.bossLogic(dt, d, ta);
      this.shootT -= dt;
      if (sees && this.shootT <= 0 && this.hurtT <= 0) {
        this.shoot();
        const enraged = this.boss && this.hp < this.maxHp / 2;
        this.shootT = this.boss ? (enraged ? 0.9 : 1.4) : 1.5 + Math.random() * 0.6;
      }
      anim = this.shootT > (this.boss ? 0.7 : 1.2) ? 'shoot' : 'idle';
    }

    if (this.dashT > 0) { mvx = Math.sin(this.angle); mvz = Math.cos(this.angle); sp = 11; }
    if (sp > 0 && this.hurtT <= 0) {
      if (this.state !== 'chase') this.angle = dampAngle(this.angle, Math.atan2(mvx, mvz), 6, dt);
      P.move(this, mvx * sp * dt, mvz * sp * dt);
      if (this.boss) this.keepInArena();
      anim = sp > 3 ? 'run' : 'walk';
    }
    this.applyKnockback(dt);
    if (this.boss) this.keepInArena();
    P.fall(this, dt);
    if (this.hurtT > 0) anim = 'hurt';
    this.rig.play(anim);
    this.rig.update(dt, sp);
    this.sync();

    // ? / ! indicator
    const showQ = this.state !== 'chase' && this.suspicion > 0.12;
    this.icon.visible = showQ || (this.state === 'chase' && this.lostT < 1.5 && !this.boss);
    if (this.icon.visible) {
      this.icon.material.map = this.state === 'chase' ? TEX_E : TEX_Q;
      this.icon.material.opacity = this.state === 'chase' ? 1 : 0.4 + this.suspicion * 0.6;
      this.icon.position.set(this.pos.x, this.pos.y + 2.6 + Math.sin(performance.now() / 150) * 0.05, this.pos.z);
    }
  }

  bossLogic(dt, d, ta) {
    this.dashT = Math.max(0, this.dashT - dt);
    const enraged = this.hp < this.maxHp / 2;
    this.slamT = (this.slamT ?? 2) - dt;
    if (d < 2.4 && this.slamT <= 0) {
      this.slamT = 1.6;
      this.rig.play('kick'); this.rig.actionT = 0;
      this.game.camRig.shake(0.4);
      this.game.audio.play('rumble', this.pos);
      this.game.particles.burst(this.pos.x, this.pos.y + 0.2, this.pos.z, '#bbb', 20, 5);
      this.game.hero.damage(2, this.pos);
    }
    if (enraged && this.dashT <= 0 && Math.random() < dt * 0.35 && d > 5) {
      this.dashT = 0.45;
      this.angle = ta;
    }
  }

  keepInArena() {
    const A = this.game.world.arena;
    this.pos.x = clamp(this.pos.x, A.x - A.half + 1, A.x + A.half - 1);
    this.pos.z = clamp(this.pos.z, A.z - A.half + 1, A.z + A.half - 1);
  }

  shoot() {
    const g = this.game;
    const m = this.rig.root.userData.muzzle;
    const from = new THREE.Vector3();
    m.getWorldPosition(from);
    const to = g.hero.pos.clone(); to.y += 1.0;
    const dir = to.sub(from).normalize();
    const spread = this.boss ? [-0.22, 0, 0.22] : [0];
    for (const s of spread) {
      const d2 = dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), s);
      g.bolts.fire(from, d2, this.boss ? 15 : 13, this.boss ? 2 : 1);
    }
    g.audio.play('zap', this.pos);
  }
}

// ------------------------------------------------------------------ magic ball
// The magic ball's throw per behaviour, as LBA2 throws it (CTRL-1). Each behaviour's File3D (RESS.HQR entry 44) gives
// the LANCE anim an F_THROW_MAGIC on its 6th key (FICHE.CPP GereAnimAction → ThrowMagicBall): launch angle alpha (of
// 4096), speed (units per 1/50 s tick) and weight; EXTRA.CPP InitFly / the EXTRA_FLY step fly it as
// y = Vy·t − weight·t²/16 with Vy = speed·sin α and speed·cos α along the facing. Released 1200 units up.
//   Normal 120 / 100 / 16 · Athletic 80 / 105 / 14 · Aggressive 40 / 110 / 12 · Discreet 572 / 100 / 35
// In metres (1238 units = Twinsen's 2.065 m): forward / up m/s, gravity m/s² — Normal 8.20 / 1.53 / 8.3, Athletic
// 8.69 / 1.07 / 7.3, Aggressive 9.16 / 0.56 / 6.3, Discreet 5.33 / 6.42 / 18.2. On flat ground the first contact
// comes after ~0.9 s at about 2.4 H (Discreet: a high lob), 3.6 H (Normal), 3.8 H (Athletic) and 4.0 H (Aggressive:
// flat and fast); every bounce then starts the same Vy again (low skips; Discreet's tall hops). No input changes it in
// LBA2: the behaviour is the distance. Classic keeps exactly that; Modern aims at a point (MagicBall.plan).
const LBA_BALL = { normal: [120, 100, 16], athletic: [80, 105, 14], aggressive: [40, 110, 12], discreet: [572, 100, 35] };
const LBA_UNIT = 2.065 / 1238;   // metres per LBA2 unit (Twinsen's height)
export const BALL_THROW = Object.fromEntries(Object.entries(LBA_BALL).map(([b, [al, v, w]]) => {
  const a = (al / 4096) * Math.PI * 2, s = v * 50 * LBA_UNIT;
  return [b, { vx: s * Math.cos(a), vy: s * Math.sin(a), g: (w / 8) * 2500 * LBA_UNIT }];
}));
const BALL_RANGE_K = 1.6;        // Modern: the farthest aim, × the behaviour's own flat-ground throw
const BALL_CHARGE_K = 1.3;       // a charged throw: 1.3× the speed (Classic: further; aimed: the same point, faster)
// A throw at a target (the soft aim-assist target, an enemy or a switch in the cone, or the lock) keeps the flight it has
// always had — the user's call: "the ball aimed itself at the enemies… keep it": pace per behaviour (m/s), gravity
// 22 m/s², bounces from at least 2.5 m/s. The behaviour arcs and the aimed distance only apply when there is no target.
const BALL_TARGET_PACE = { normal: 13, athletic: 15, aggressive: 19, discreet: 9 }, BALL_TARGET_G = 22;
// Flight rules (kept deliberately simple, so puzzles never depend on luck):
//  - states: idle (ready, in the pocket) → inhand (wind-up / charge) → fly → impact (a beat at the hit) →
//    return (homing back to the hand, passes through scenery, never damages) → idle.
//  - movement is substepped (≤ BALL_STEP per step), so it can't tunnel through thin walls or small targets.
//  - as in LBA2: a throw costs 1 magic point; with magic it bounces 4 times and returns on the 5th contact,
//    without magic it returns at its first contact. Each ground bounce restarts the arc with the behaviour's own
//    Vy (LBA2's skips); walls reflect it; water swallows it (it returns). It returns at about 10 m/s, speeding up
//    (+22 m/s²). Gravity is the behaviour's (BALL_THROW).
//  - damage: the magic level (+1 charged). Its colour shows the level: yellow, green, red, fire.
//  - it brings back a bonus it touches (coins, hearts, flasks, clovers, keys, crystals).
//  - each target is hit at most once per throw. A quick throw returns after its first hit; a charged throw
//    with bounces left ricochets on to the nearest other visible enemy within 8 m (ours, not the original's).
//  - limits: 4.2 s of flight (Discreet's four tall hops take ~3.8 s), then it returns; a return that takes over
//    2.5 s (or a scene change) puts it straight back in the hand. The ball can't be lost.
const BALL_STEP = 0.12, BALL_R = 0.14;
// P93: the throw's clock (Rig.actionT for the planted throw, the upper-body layer's for a throw on the move) at which the
// ball leaves the hand as drawn: the release frame's pose at 60 fps — the controller lets go on its first 1/60 s step at
// or past COMBAT.throw.quickRelease (10/60 s) and the planted pose is drawn one frame ahead of that (11/60 s)
const REL_POSE = (Math.ceil(COMBAT.throw.quickRelease * 60 - 1e-6) + 1) / 60;
function poseClock(hero) { const R = hero?.rig; return !R ? null : R.anim === 'throwQuick' ? R.actionT : R.over?.kind === 'throw' ? R.over.t : null; }
const REL_OFF = { f: 0.9, s: -0.19, u: 1.45 };   // where the ball leaves the hand, standing (ahead, to his left (+), up): MagicBall.preview
// the ball's colour by magic level (1 yellow, 2 green, 3 red, 4 the fire ball)
const BALL_LEVEL = [null, ['#ffe68a', '#ffc400'], ['#9dff8a', '#30d020'], ['#ff8a7a', '#ff2a10'], ['#ffc070', '#ff6a00']];

// The ball's look in flight (WELL-POLISH). Drawn from time, not from frames, so 30 and 60 fps look the same:
//  - the trail is ONE camera-facing ribbon (a single draw call) laid along the last TRAIL_SPAN seconds of the ball's own
//    path, read from a ring of timed samples (a smooth curve whatever the frame time; when the ball is caught or stops
//    it drains into the ball instead of vanishing);
//  - a soft halo follows the ball; a hit or a bounce flashes (a glow and an expanding ring) and sprays sparks.
// All of it is basic additive materials, the same programs as the glow sprites elsewhere: no new shader.
const TRAIL_N = 20, TRAIL_SPAN = 0.4, SAMPLES = 128;
let _fxTex = null;
function fxTextures() {
  if (_fxTex) return _fxTex;
  const make = (w, h, f) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), im = x.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = Math.max(0, Math.min(1, f(i / (w - 1), j / (h - 1)))) * 255, k = (j * w + i) * 4;
      im.data[k] = 255; im.data[k + 1] = 255; im.data[k + 2] = 255; im.data[k + 3] = a;
    }
    x.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  // (u along the trail from the ball back, v across it)
  const trail = make(64, 16, (u, v) => Math.pow(1 - u, 1.5) * Math.pow(Math.max(0, 1 - Math.abs(v * 2 - 1)), 1.2));
  const halo = make(64, 64, (u, v) => { const d = Math.hypot(u - 0.5, v - 0.5) * 2; return d >= 1 ? 0 : Math.pow(1 - d, 2.2); });
  return (_fxTex = { trail, halo });
}
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3();

export class MagicBall {
  constructor(game) {
    this.game = game;
    this.state = 'idle';
    this.pos = new THREE.Vector3();
    this.vel = new THREE.Vector3();
    // (EQUIP-1: a marble in the level's colour, its shading painted on and turned to the camera (fx), a moderate glow:
    //  equiplook.js. `glow` is the old emissive scale, still what the halo and the charge are measured in)
    this.mat = ballMaterial();
    this.glow = 3;
    this.mesh = new THREE.Mesh(ballGeo(1), this.mat);
    writeBodyStencil(this.mesh);
    this.mesh.visible = false;
    game.scene.add(this.mesh);
    this.shadow = createBlobShadow(0.3);
    this.shadow.visible = false;
    game.scene.add(this.shadow);
    // the trail ribbon, the halo and the flashes (see TRAIL_N above)
    const T = fxTextures(), add = { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false };
    this.span = TRAIL_SPAN; this.clock = 0; this.sbuf = new Float64Array(SAMPLES * 4); this.sn = 0; this.sh = 0; this.track = false;
    this.tpos = new Float32Array(TRAIL_N * 2 * 3);
    const tuv = new Float32Array(TRAIL_N * 2 * 2), tidx = [];
    for (let i = 0; i < TRAIL_N; i++) {
      tuv.set([i / (TRAIL_N - 1), 0, i / (TRAIL_N - 1), 1], i * 4);
      if (i < TRAIL_N - 1) { const a = 2 * i; tidx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const tgeo = new THREE.BufferGeometry();
    tgeo.setAttribute('position', new THREE.BufferAttribute(this.tpos, 3).setUsage(THREE.DynamicDrawUsage));
    tgeo.setAttribute('uv', new THREE.BufferAttribute(tuv, 2));
    tgeo.setIndex(tidx);
    this.trailMat = new THREE.MeshBasicMaterial({ map: T.trail, color: '#ffd04a', ...add });
    this.ribbon = new THREE.Mesh(tgeo, this.trailMat);
    this.ribbon.frustumCulled = false; this.ribbon.visible = false; this.ribbon.renderOrder = 4;
    game.scene.add(this.ribbon);
    this.haloMat = new THREE.MeshBasicMaterial({ map: ballGlowTexture(), color: '#ffd04a', opacity: 0.6, ...add });
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.haloMat);
    this.halo.visible = false; this.halo.renderOrder = 4;
    game.scene.add(this.halo);
    // two flash slots (a hit, a bounce, a release): a soft white glow and a ring in the ball's colour
    this.flashes = []; this.fi = 0;
    const rg = new THREE.RingGeometry(0.8, 1.0, 32), pg = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < 2; i++) {
      const glow = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: T.halo, color: '#ffffff', ...add }));
      const ring = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: '#ffd04a', ...add }));
      for (const m of [glow, ring]) { m.visible = false; m.renderOrder = 5; game.scene.add(m); }
      this.flashes.push({ glow, ring, t: 1, dur: 0.3, s: 1 });
    }
    // the aiming preview while charging: a few faint dots along the first arc
    this.dots = [];
    const dg = new THREE.SphereGeometry(AIMLINE ? 0.038 : 0.05, 6, 4), dm = new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: AIMLINE ? 0.42 : 0.55, depthWrite: false });   // (LASSE-1512: thinner, fainter)
    for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(dg, dm); d.visible = false; game.scene.add(d); this.dots.push(d); }
    // ... ending in a small ring where it will first touch down (the dots and the ring follow the same plan as the throw)
    this.landMark = new THREE.Mesh(new THREE.RingGeometry(AIMLINE ? 0.175 : 0.16, AIMLINE ? 0.225 : 0.24, 20), new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: AIMLINE ? 0.5 : 0.7, depthWrite: false, side: THREE.DoubleSide }));
    this.landMark.rotation.x = -Math.PI / 2; this.landMark.visible = false; this.landMark.renderOrder = 5; game.scene.add(this.landMark);
    this.grav = BALL_THROW.normal.g;
    this.history = [];
    this.hits = new Set();
    this.charge = 0;
  }
  get ready() { return this.state === 'idle'; }

  // the ball sits in Twinsen's right hand during the wind-up
  holdIn(hero) {
    this.state = 'inhand';
    this.holder = hero;
    this.mesh.visible = true;
    this.charge = 0;
    this.paint(hero.magicLevel);   // (the level's colour in his hand too, not the last throw's)
    this.setGlow(0.6);
    this.mesh.scale.setScalar(1);
    this.followHand();
  }
  cancelHold() { if (this.state === 'inhand') this.toHand(true); }
  // (P93: the hand's place in the frame just drawn and the throw's clock for that pose, for the release: step)
  handWas() {
    const t = poseClock(this.holder);
    if (t == null) { this._handA = null; return; }
    const A = (this._handA ||= { p: new THREE.Vector3(), t: 0, anim: null });
    A.p.copy(this.mesh.position); A.t = t; A.anim = this.holder.rig.anim;
  }
  setCharge(k) { this.charge = k; this.setGlow(0.6 + k * 3.2); this.mesh.scale.setScalar(1 + k * 0.35 + (k >= 1 ? Math.sin(this.game.time * 30) * 0.05 : 0)); }
  // the look of a level (1 yellow, 2 green, 3 red, 4 the fire ball): the body's painted marble, its glow, the trail and halo
  paint(level) {
    const L = Math.max(1, Math.min(4, level | 0 || 1)), col = BALL_LEVEL[L];
    this.mesh.geometry = ballGeo(L);
    this.mat.emissive.set(col[1]);
    this.trailMat.color.set(col[1]); this.haloMat.color.set(col[1]);
  }
  setGlow(v) { this.glow = v; this.mat.emissiveIntensity = ballEmissive(v); }
  followHand() {
    const hand = this.holder?.rig.j?.armR?.hand;
    if (hand) { hand.updateWorldMatrix(true, false); hand.getWorldPosition(this.mesh.position); this.mesh.position.y -= 0.08; }
    else this.mesh.position.set(this.holder.pos.x, this.holder.pos.y + 1.4, this.holder.pos.z);
  }
  // POINT-BLANK (chapter 2's depot, 8.11.2026): the throw lets go 0.9 m ahead of him (the hand at the end of the whip,
  // 1.45 m up). Close to a wall, a fence or the valve's pipe loop that point was inside the collider (the ball stuck
  // there, its four bounces spent in 0.03 s, a lost throw) or past a thin one (thrown through the fence). The arm's way
  // out, from his body at the hand's height to the hand, is followed: the ball leaves from the last free point before
  // anything solid, and an enemy the arm reaches first is where the ball strikes (returns true; `p` is moved there).
  // LBA2 lets go from the hand too (key 6 of LANCE, 1200 units up: docs/COMBAT.md); its throws are not aimed, so a
  // close enemy is simply in the way of the ball.
  armReach(hero, p, enemies = false) {
    const g = this.game, P = g.physics, x0 = hero.pos.x, z0 = hero.pos.z, d = Math.hypot(p.x - x0, p.z - z0);
    if (d < 0.05 || P.solidAt(x0, z0, p.y, BALL_R)) return false;
    const n = Math.ceil(d / 0.05), tx = p.x, tz = p.z;
    for (let i = 1; i <= n; i++) {
      const x = x0 + (tx - x0) * (i / n), z = z0 + (tz - z0) * (i / n);
      if (enemies) for (const e of g.enemies) {
        if (!e.alive || !e.present || e === hero || Math.hypot(x - e.pos.x, z - e.pos.z) >= (e.hitR || 0.75) || p.y <= e.pos.y - 0.2 || p.y >= e.pos.y + (e.hitH || 2)) continue;
        p.x = x; p.z = z; return true;
      }
      if (P.solidAt(x, z, p.y, BALL_R)) { p.x = x0 + (tx - x0) * ((i - 1) / n); p.z = z0 + (tz - z0) * ((i - 1) / n); return false; }
    }
    return false;
  }
  canRecall() { return this.state === 'fly' && this.life > 0.2; }
  recall() { if (this.state === 'fly' || this.state === 'impact') { this.state = 'return'; this.retT = 0; this.homeSnd = true; this.game.audio.play('recall'); } }
  // back in the pocket, now. `silent` only mutes the catch; what it carries is settled by `carry`:
  //  'credit' (a catch, a scene change): the bonus is Twinsen's, exactly once;
  //  'drop' (a load, a reset of the world): the bonus is let go where the ball is, nobody gets it.
  toHand(silent = false, carry = 'credit') {
    const c = this.carry; this.carry = null;
    if (c) {
      const P = this.game.pickups, i = P.list.indexOf(c);
      c.carried = false;
      // (a heart or flask he can no longer take — full by now — is set down at his feet instead: CONTAINERS)
      if (i >= 0 && carry === 'credit' && this.game.canTake(c)) { P.list.splice(i, 1); this.game.scene.remove(c.mesh); this.game.collect(c); }
      else if (i >= 0) { c.baseY = this.game.physics.groundAt(c.pos.x, c.pos.z, c.pos.y + 0.5) + 0.45; c.pos.y = c.baseY; }
    }
    this.state = 'idle'; this.mesh.visible = false; this.shadow.visible = false; this.mesh.scale.setScalar(1);
    this.track = false; this.span = TRAIL_SPAN; this.halo.visible = false; if (silent) this.sn = 0; // (a catch lets the trail drain; a reset clears it)
    this.preview(null);
    // (ACTION-SOUND-2: one catch per throw, whatever brings it home and however often: `caught` is the throw's own,
    //  set again only by a new launch)
    if (!silent && !this.caught) this.game.audio.play('catch');
    this.caught = true;
  }
  // ACTION-SOUND-2: on its way home by itself (not called back, not carrying a bonus, which have their own sounds), once
  // per throw, and only from further off than a catch a moment later would cover
  homeCue() {
    if (this.homeSnd || this.carry) return;
    this.homeSnd = true;
    const h = this.game.hero;
    if (Math.hypot(this.pos.x - h.pos.x, this.pos.z - h.pos.z) > 3) this.game.audio.play('ballReturn', this.pos);
  }
  // ACTION-SOUND-2: what the ball struck, for its bounce: a wall's collider (a fence or railing is metal; a post, a trunk,
  // a planter box wood; a metal room's walls metal; any other wall stone) or the ground under it (the footsteps' surface)
  surface(kind, at) {
    const g = this.game;
    if (kind === 'wall') {
      const c = at && g.physics.solidCollider?.(at.x, at.z, at.y, BALL_R);
      this.wallHit = c || null;
      if (c?.mat) return c.mat;
      if (c?.seeThrough) return 'metal';
      if (c && (c.type === 'cyl' || c.block)) return 'wood';
      return g.surfaceAt?.(this.pos) === 'metal' && g.room ? 'metal' : 'stone';
    }
    return g.surfaceAt?.(this.pos) || 'grass';
  }
  // a scene change credits a carried bonus; a load or a world reset lets it go ('drop')
  reset(carry = 'credit') { this.toHand(true, carry); }

  // The throw, decided once for the launch and for the preview: its velocity, gravity, and the lift every bounce
  // restarts with.
  //  - at a target (the lock, an enemy or a switch in the aim cone; the chevron shows it): an arc onto it, exactly as
  //    before CTRL-1 (BALL_TARGET_PACE): the automatic aim always wins over the aimed distance;
  //  - Modern, aimed with the cursor (or an analog stick's tilt): an arc that first lands on the aimed ground point,
  //    within the behaviour's range (0.8 m … BALL_RANGE_K × its own throw), at the behaviour's pace (its forward speed
  //    × √(distance ÷ its own distance): near is a slower, softer lob, far a faster, flatter throw);
  //  - otherwise (Classic; Modern on the keyboard with no cursor): LBA2's own throw for the behaviour, along the aim.
  plan(hero, beh, aim, target, charged, from = this.pos) {
    const st = BALL_THROW[beh] || BALL_THROW.normal, g = this.game;
    const out = { grav: st.g, lift: st.vy, vel: new THREE.Vector3(), point: null };
    // the behaviour's own throw on flat ground: where it first lands from LBA2's release height (1200 units up), and
    // from this hand's height (lower: the forward speed is scaled so the landing on the flat is still LBA2's)
    const land = (hh) => st.vx * (st.vy + Math.sqrt(st.vy * st.vy + 2 * st.g * hh)) / st.g;
    const d0 = land(1200 * LBA_UNIT), dHand = land(Math.max(0.2, from.y - hero.pos.y));
    let to = null;
    if (target) {
      const tp = target.pos || target, f = (BALL_TARGET_PACE[beh] || BALL_TARGET_PACE.normal) * (charged ? BALL_CHARGE_K : 1);
      const ty = target.pos ? tp.y + (target.hover ?? 0) + (target.aimY ?? 0.5) : tp.y;
      // (POINT-BLANK: within 0.12 s of flight — under 1.6 m from the hand at Normal's pace — the flight takes 0.12 s, so
      // the ball must also cross the ground in it: it went at the full pace and passed over or beside a target closer
      // than that before it came down to its height, e.g. 13 m/s sideways over a dog at his feet. Farther: unchanged)
      const dx = tp.x - from.x, dz = tp.z - from.z, d = Math.hypot(dx, dz) || 1, tt = Math.max(0.12, d / f), fx = d / tt;
      out.vel.set((dx / d) * fx, (ty - from.y + 0.5 * BALL_TARGET_G * tt * tt) / tt, (dz / d) * fx);
      out.grav = BALL_TARGET_G; out.lift = Math.max(2.5, out.vel.y);
      return out;
    } else if (aim && g.settings?.controls !== 'classic') {
      to = out.point = this.aimPoint(hero, aim, d0 * BALL_RANGE_K);
    }
    if (to) {
      const dx = to.x - from.x, dz = to.z - from.z, d = Math.hypot(dx, dz) || 1e-3;
      const vx = st.vx * clamp(Math.sqrt(d / d0), 0.55, BALL_RANGE_K) * (charged ? BALL_CHARGE_K : 1);
      const tt = Math.max(0.12, d / vx);
      out.vel.set((dx / d) * vx, (to.y - from.y + 0.5 * st.g * tt * tt) / tt, (dz / d) * vx);
    } else {
      const k = charged ? BALL_CHARGE_K : 1, a = aim || { x: Math.sin(hero.angle), z: Math.cos(hero.angle) }, al = Math.hypot(a.x, a.z) || 1;
      const vx = st.vx * (d0 / dHand) * k;
      out.vel.set((a.x / al) * vx, st.vy * k, (a.z / al) * vx);
      out.lift = st.vy * k;
    }
    return out;
  }
  // Modern: the ground point a throw is aimed at, or null (then the behaviour's own throw). The cursor: where its ray
  // meets the ground (Game.mouseAim gives the ray's point at chest height; followed on down to the ground). An analog
  // stick: its tilt sets the distance (a light push near, full tilt the range). The point stays on the aim line.
  aimPoint(hero, aim, maxD) {
    const g = this.game, P = g.physics, h = hero.pos;
    let d = null;
    if (aim.src === 'mouse' && g.mouseAim) {
      const m = g.mouseAim();
      if (m) {
        const c = g.camera.position, py = h.y + 1.0;
        let dx = m.x - c.x, dy = py - c.y, dz = m.z - c.z;
        const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L;
        let px = m.x, pz = m.z;
        if (dy < -0.02) {
          // on down the ray to the ground (never far: the camera looks down on Twinsen)
          // (P94: to where the ray crosses the ground between the last two 0.25 m samples — it was the last sample above
          //  it, so as the cursor or the view moved the aimed point stood still, then hopped 0.15-0.2 m when the count of
          //  samples changed, and the aim's arc with it: the middle dot 0.47 m in one frame while strafing at the bell,
          //  tests/fps30-feel.mjs T3, docs/lba-maturity/FPS30.md §8)
          let a0 = py - P.groundAt(m.x, m.z, py + 0.5);
          for (let s = 0.25, n = 0; n < 160; n++, s += 0.25) {
            const x = m.x + dx * s, y = py + dy * s, z = m.z + dz * s, a1 = y - P.groundAt(x, z, y + 0.5);
            if (a1 <= 0) { if (a0 > 0) { const f = a0 / (a0 - a1); px += (x - px) * f; pz += (z - pz) * f; } break; }
            px = x; pz = z; a0 = a1;
          }
        }
        d = Math.hypot(px - h.x, pz - h.z);
      }
    } else if (aim.src === 'stick' && g.input && g.input.lastDevice !== 'kbd') {
      const mv = g.input.move(), m = Math.hypot(mv.x, mv.y);
      if (m > 0.25) d = 1.5 + (maxD - 1.5) * clamp((m - 0.25) / 0.7, 0, 1);
    }
    if (d == null) return null;
    d = clamp(d, 0.8, maxD);
    const al = Math.hypot(aim.x, aim.z) || 1, x = h.x + (aim.x / al) * d, z = h.z + (aim.z / al) * d;
    return { x, y: P.groundAt(x, z, h.y + 1.5) + 0.17, z };
  }

  launch(hero, beh, level, opts = {}) {
    const charged = !!opts.charged;
    this.level = level;
    this.charged = charged;
    this.damage = Math.max(1, level) + (charged ? 1 : 0);
    // LBA2: with magic (the point is spent here) 4 bounces, the 5th contact brings it back; without, the first
    this.magic = opts.magic ?? (hero.mp >= 1);
    if (opts.magic === undefined && this.magic) hero.mp -= 1;
    this.bounces = this.magic ? 4 : 0;
    this.carry = null;
    this.paint(level);
    this.sn = 0; // (a new throw, a new trail)
    this.fire = level >= 4;
    // released from the hand, at the hand's position (the release frame of the throw)
    // (the hand is the previous frame's pose here: the combat step runs before the rig is posed. update() re-seats the
    // throw on this frame's hand and re-plans it, so the release does not depend on the frame time: BALL-30FPS)
    this.reseat = null;
    if (this.state === 'inhand') { this.followHand(); this.pos.copy(this.mesh.position); this.pos.y = Math.max(this.pos.y, hero.pos.y + 1.2); this.reseat = { hero, beh, aim: opts.aim, target: opts.target, charged }; }
    else this.pos.set(hero.pos.x + Math.sin(hero.angle) * 0.5, hero.pos.y + 1.6, hero.pos.z + Math.cos(hero.angle) * 0.5);
    const aim = opts.aim || { x: Math.sin(hero.angle), z: Math.cos(hero.angle) };
    const pl = this.plan(hero, beh, aim, opts.target, charged);
    this.vel.copy(pl.vel);
    this.grav = pl.grav; this.lift = pl.lift;
    this.state = 'fly';
    this.life = 0; this.retT = 0;
    this.hits = new Set();
    this.history = [];
    this.caught = false; this.homeSnd = false;   // (ACTION-SOUND-2: this throw's catch and way home, each heard once)
    // (BANK-1812: thrown at a plate the aim offers for a bank shot — life165c.js — the flight's assist bends it to that
    //  plate alone, not onto an enemy standing near the line, until its first contact: MagicBall.assist)
    this.bankT = opts.target?.bank ? opts.target : null;
    // (DISCAIM-2012: what the game aimed this throw at, read by the dig's discs while it flies — story/dig.js ballHit; a
    //  throw at one of them is bent to that disc alone, for the whole flight: assist below)
    this.aimT = opts.target || null;
    this.discT = (DISCAIM && isDigDisc(opts.target)) || (GEARAIM && isPumpGear(opts.target)) ? opts.target : null;   // (GEARAIM-2212: nor onto a pump gear beside the one aimed at)
    this.contacts = [];   // (U-3: what this throw has struck so far, in order — {kind: 'wall'|'ground', c: the wall's collider} — for a game that asks: story/offwall.js)
    this.mesh.visible = true;
    this.mesh.scale.setScalar(charged ? 1.3 : 1);
    this.setGlow(charged ? 4 : 2.2);
    this.preview(null);
  }

  // while charging: dots along the first arc to where it will touch down, and a ring there (the same plan as the throw)
  preview(hero, aim, full) {
    if (!hero) { this.dots.forEach((d) => (d.visible = false)); this.landMark.visible = false; return; }
    const g = this.game, P = g.physics;
    const tgt = g.targeting?.throwTarget(aim);
    // (AIM-MATCH, 8.11.2026: from where the ball will leave his hand at the release, not from the hand cocked behind his
    // head while he charges: the ring fell 1.3–1.4 m short of the throw's own touch-down in every behaviour. The release
    // point is the last throw's, relative to him: 0.9 m ahead, 0.19 m to the right, 1.45 m up when standing)
    const o = this.relOff || REL_OFF, fx = Math.sin(hero.angle), fz = Math.cos(hero.angle);
    const p = new THREE.Vector3(hero.pos.x + fx * o.f + fz * o.s, hero.pos.y + Math.max(1.2, o.u), hero.pos.z + fz * o.f - fx * o.s);
    this.armReach(hero, p);   // (where it will leave from: short of a wall in front of him)
    const pl = this.plan(hero, hero.behaviour, aim, tgt, !!full, p);
    // follow the arc in small steps to its first contact: the ground, a wall, or the target
    // (SMOOTH-1, applied and measured in P94 — FPS30.md §8: the touch-down is where the arc crosses the ground between the
    //  last two 10 ms samples, and the dots stand at even shares of the flight to it on the arc the samples trace (exact at
    //  each sample, continuous between). They used to sit on the samples themselves: as he strafed, the ring hopped by up
    //  to a sample's 10 ms of flight and each dot jumped to the next sample whenever the count changed — spikes of 0.3 m in
    //  one frame against 0.02 m in the frames around it, at a perfectly even frame time: tests/smooth-routes.mjs combat,
    //  docs/lba3-performance/SMOOTH-1.md)
    const v = pl.vel, G = pl.grav, tp = tgt ? (tgt.pos || tgt) : null, h = 0.01;
    let x = p.x, y = p.y, z = p.z, vy = v.y, land = null, sc = 400;
    for (let i = 0; i < 400 && !land; i++) {
      const x0 = x, y0 = y, z0 = z;
      x += v.x * h; z += v.z * h; vy -= G * h; y += vy * h;
      const gy = P.groundAt(x, z, y + 0.3) + 0.17;
      if (y <= gy) {
        const g0 = i ? P.groundAt(x0, z0, y0 + 0.3) + 0.17 : gy, a0 = y0 - g0, a1 = y - gy, f = i && a0 > 0 && a0 - a1 > 1e-9 ? a0 / (a0 - a1) : 1;
        sc = i + f; land = [x0 + (x - x0) * f, g0 + (gy - g0) * f, z0 + (z - z0) * f];
      } else if (P.solidAt(x, z, y, 0.1)) { sc = i + 1; land = [x, y, z, 'wall']; }
      else if (tp && Math.hypot(tp.x - x, tp.z - z) < 0.35) { sc = i + 1; land = [x, y, z, 'target']; }
    }
    // (the arc after s steps of h, as the steps above integrate it: y = y0 + vy0·h·s − G·h²·s(s+1)/2)
    const n = this.dots.length;
    this.dots.forEach((d, i) => {
      const s = 1 + ((i + 1) / (n + 1)) * Math.max(0, sc - 1);
      d.visible = true; d.position.set(p.x + v.x * h * s, p.y + v.y * h * s - G * h * h * s * (s + 1) / 2, p.z + v.z * h * s);
    });
    this.landMark.visible = !!land && !land[3];
    if (this.landMark.visible) this.landMark.position.set(land[0], land[1] - 0.15, land[2]);
  }

  update(dt) { this.step(dt); this.fx(dt); }
  step(dt) {
    const g = this.game, P = g.physics;
    this.shadow.visible = this.state === 'fly' || this.state === 'return' || this.state === 'impact';
    if (this.state === 'inhand') { this.followHand(); this.handWas(); return; }
    if (this.state === 'idle' || this.state === 'held') return;
    const was = this.state;
    if (this.reseat) {
      // the release frame: the ball leaves the hand as it is posed NOW (this frame's rig update has run) and has not
      // flown yet (it was released at the pose, not a frame earlier and then flown a whole frame on)
      // (P93 DEPOT: … unless this frame's pose has gone past the release. A planted throw is drawn one frame ahead of the
      //  controller's clock (the rig adds the frame to it), so at 30 fps the release frame showed the whip 0.2 s in —
      //  the hand 1.13 m up, coming down — against 0.18 s and 1.54 m at 60 fps, and the ball, raised to 1.2 m, left
      //  beside the hand rather than from it. The ball now leaves from the hand where it was at the release as 60 fps
      //  draws it (REL_POSE), read between the last two poses, and flies the time since then in this frame: the same
      //  origin and the same flight at 30 and 60 fps. 60 fps itself is unchanged: its release frame is that pose)
      const r = this.reseat; this.reseat = null;
      if (this.state === 'fly' && this.holder) {
        this.followHand(); this.pos.copy(this.mesh.position);
        const A = this._handA, tB = poseClock(this.holder);
        if (A && tB != null && A.anim === this.holder.rig.anim && tB > REL_POSE && tB > A.t) {
          const k = clamp((REL_POSE - A.t) / (tB - A.t), 0, 1);
          this.pos.lerpVectors(A.p, this.pos, k);
          r.since = tB - Math.max(A.t, REL_POSE);
        }
        this._handA = null;
        this.pos.y = Math.max(this.pos.y, r.hero.pos.y + 1.2);
        { const H = r.hero, fx = Math.sin(H.angle), fz = Math.cos(H.angle), dx = this.pos.x - H.pos.x, dz = this.pos.z - H.pos.z;
          this.relOff = { f: dx * fx + dz * fz, s: dx * fz - dz * fx, u: this.pos.y - H.pos.y }; }   // (for the next preview)
        const struck = this.armReach(r.hero, this.pos, true);
        const aim = r.aim || { x: Math.sin(r.hero.angle), z: Math.cos(r.hero.angle) };
        const pl = this.plan(r.hero, r.beh, aim, r.target, r.charged);
        this.vel.copy(pl.vel); this.grav = pl.grav; this.lift = pl.lift;
        this.flash(this.pos.x, this.pos.y, this.pos.z, r.charged ? 0.5 : 0.3, false); // (a small pop where the ball leaves the hand)
        dt = r.since || 0;
        // (POINT-BLANK: the hand came down on or through an enemy before it let go: the ball strikes it there)
        if (struck) { const hit = g.ballHitTest(this.pos, this); if (hit) this.onHit(hit); }
      }
    }
    this.life += dt;
    if (this.state === 'impact') {
      // a beat at the point of impact, then home
      this.impactT -= dt;
      if (this.impactT <= 0) { this.state = 'return'; this.retT = 0; }
    } else if (this.state === 'fly') {
      const sp = this.vel.length();
      const n = Math.max(1, Math.ceil((sp * dt) / BALL_STEP));
      const h = dt / n;
      for (let i = 0; i < n && this.state === 'fly'; i++) this.substep(h, i === 0 ? dt : 0);
      if (this.state === 'fly' && this.life > 4.2) { this.state = 'return'; this.retT = 0; }
      if (this.fire && Math.random() < dt * 30) g.particles.burst(this.pos.x, this.pos.y, this.pos.z, Math.random() < 0.5 ? '#ffb040' : '#ff5a10', 1, 0.6);
    } else if (this.state === 'return') {
      this.retT += dt;
      const hero = g.hero;
      const tx = hero.pos.x, ty = hero.pos.y + 1.4, tz = hero.pos.z;
      const d = new THREE.Vector3(tx - this.pos.x, ty - this.pos.y, tz - this.pos.z);
      const len = d.length();
      if (len < 0.7) { this.toHand(); return; }
      if (len > 60 || this.retT > 2.5) { this.toHand(); return; } // never lost
      // home at ~10 m/s like the original's, speeding up so a far miss doesn't keep Twinsen waiting
      this.pos.addScaledVector(d.normalize(), Math.min(len, (10 + this.retT * 22) * dt));
    }
    if (was !== 'return' && this.state === 'return') this.homeCue();
    this.mesh.position.copy(this.pos);
    placeBlobShadow(this.shadow, P, this.pos.x, this.pos.y, this.pos.z);
  }

  // ---- the look (see TRAIL_N): the trail ribbon from timed samples, the halo, the flashes
  flash(x, y, z, scale = 1, sparks = true) {
    const g = this.game, f = this.flashes[(this.fi = (this.fi + 1) % this.flashes.length)];
    f.t = 0; f.s = scale; f.dur = 0.22 + 0.12 * scale;
    f.glow.position.set(x, y, z); f.ring.position.set(x, y, z);
    f.ring.material.color.copy(this.mat.emissive);
    f.glow.visible = f.ring.visible = true;
    if (sparks && !g.renderer.retro) {
      g.particles.burst(x, y, z, '#ffffff', Math.round(8 * scale), 5.5);
      g.particles.burst(x, y, z, '#' + this.mat.emissive.getHexString(), Math.round(14 * scale), 3.4);
    }
  }
  fx(dt) {
    const g = this.game, cam = g.camera, retro = !!g.renderer?.retro;
    this.clock += dt;
    const live = this.state === 'fly' || this.state === 'return' || this.state === 'impact' || this.track;
    if (live && this.mesh.visible) {
      const last = this.sn ? ((this.sh + SAMPLES - 1) % SAMPLES) * 4 : -1;
      if (last < 0 || this.clock > this.sbuf[last + 3] + 1e-4) {
        const i = this.sh * 4, p = this.mesh.position;
        this.sbuf[i] = p.x; this.sbuf[i + 1] = p.y; this.sbuf[i + 2] = p.z; this.sbuf[i + 3] = this.clock;
        this.sh = (this.sh + 1) % SAMPLES; this.sn = Math.min(SAMPLES, this.sn + 1);
      }
    }
    // the ribbon: TRAIL_N points at even times back along the path (the newest sample first)
    const newest = this.sn ? this.sbuf[((this.sh + SAMPLES - 1) % SAMPLES) * 4 + 3] : -9;
    const drawTrail = !retro && this.sn > 1 && this.clock - newest < this.span;
    this.ribbon.visible = drawTrail;
    if (drawTrail) {
      const B = this.sbuf, at = (k) => ((this.sh - 1 - k + SAMPLES * 2) % SAMPLES) * 4;
      const cp = cam.position, pts = this._pts ??= Array.from({ length: TRAIL_N }, () => new THREE.Vector3());
      let k = 0;
      for (let i = 0; i < TRAIL_N; i++) {
        const tt = this.clock - (i / (TRAIL_N - 1)) * this.span;
        while (k < this.sn - 1 && B[at(k + 1) + 3] > tt) k++;
        const a = at(k);
        if (tt >= B[a + 3] || k >= this.sn - 1) pts[i].set(B[a], B[a + 1], B[a + 2]);
        else { const b = at(k + 1), f = (tt - B[b + 3]) / Math.max(1e-6, B[a + 3] - B[b + 3]); pts[i].set(B[b] + (B[a] - B[b]) * f, B[b + 1] + (B[a + 1] - B[b + 1]) * f, B[b + 2] + (B[a + 2] - B[b + 2]) * f); }
      }
      const sc = this.mesh.scale.x;
      for (let i = 0; i < TRAIL_N; i++) {
        const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(TRAIL_N - 1, i + 1)];
        _v1.subVectors(p1, p0); // tangent
        _v2.subVectors(pts[i], cp); // view
        _v3.crossVectors(_v2, _v1);
        const l = _v3.length();
        if (l < 1e-6) _v3.set(0, 0, 0); else _v3.multiplyScalar((0.075 * sc * Math.pow(1 - i / (TRAIL_N - 1), 0.8) + 0.01) / l);
        this.tpos[i * 6] = pts[i].x - _v3.x; this.tpos[i * 6 + 1] = pts[i].y - _v3.y; this.tpos[i * 6 + 2] = pts[i].z - _v3.z;
        this.tpos[i * 6 + 3] = pts[i].x + _v3.x; this.tpos[i * 6 + 4] = pts[i].y + _v3.y; this.tpos[i * 6 + 5] = pts[i].z + _v3.z;
      }
      this.ribbon.geometry.attributes.position.needsUpdate = true;
    }
    // (EQUIP-1: the ball turned to the camera, so its painted glint and rim read from any side)
    if (this.mesh.visible) this.mesh.quaternion.copy(cam.quaternion);
    // the halo
    const showHalo = !retro && this.mesh.visible && this.state !== 'idle';
    this.halo.visible = showHalo;
    if (showHalo) {
      this.halo.position.copy(this.mesh.position); this.halo.quaternion.copy(cam.quaternion);
      // (the fire ball's glow flickers)
      const e = this.glow, s = (0.5 + Math.min(e, 6) * 0.07) * this.mesh.scale.x * (1 + Math.sin(this.clock * 22) * 0.05 + (this.fire ? Math.sin(this.clock * 41) * 0.06 : 0));
      this.halo.scale.set(s, s, 1);
      this.haloMat.opacity = Math.min(0.8, 0.3 + e * 0.09);
    }
    // the flashes: a glow that swells and fades, a ring that runs out (both face the camera)
    for (const f of this.flashes) {
      if (!f.glow.visible) continue;
      f.t += dt;
      const k = f.t / f.dur;
      if (k >= 1) { f.glow.visible = f.ring.visible = false; continue; }
      const out = 1 - (1 - k) * (1 - k);
      f.glow.quaternion.copy(cam.quaternion); f.ring.quaternion.copy(cam.quaternion);
      f.glow.scale.setScalar((0.4 + 1.5 * out) * f.s); f.glow.material.opacity = (1 - k) * (1 - k) * 0.95;
      f.ring.scale.setScalar((0.15 + 0.8 * out) * f.s); f.ring.material.opacity = (1 - k) * 0.7;
    }
  }

  substep(h, frameDt) {
    const g = this.game, P = g.physics;
    this.vel.y -= this.grav * h;
    if (frameDt) this.assist(frameDt);
    // targets first, so things mounted on posts register before the post deflects the ball
    const hit = g.ballHitTest(this.pos, this);
    if (hit) { this.onHit(hit); return; }
    // a bonus within reach rides back with it
    if (!this.carry) for (const p of g.pickups?.list || []) {
      if (p.fly || p.carried || p.type === 'shard' || p.delay > 0 || (p.where && p.where !== g.where()) || !g.canTake(p)) continue;
      if (Math.hypot(p.pos.x - this.pos.x, p.pos.y - this.pos.y, p.pos.z - this.pos.z) < 0.7) { p.carried = true; this.carry = p; g.audio.play('ballGrab', this.pos); this.state = 'return'; this.retT = 0; return; }
    }
    const nx = this.pos.x + this.vel.x * h, nz = this.pos.z + this.vel.z * h;
    const y = this.pos.y;
    const mir = P.solidAt(nx, nz, y, BALL_R) ? this.mirrorStep(P, nx, nz, y) : 'free';
    if (mir === 'free') { this.pos.x = nx; this.pos.z = nz; }
    else if (mir === 'bounced') this.bounce('wall', { x: nx, z: nz, y });
    else {
      // reflect off the face it struck: test each axis on its own
      const bx = P.solidAt(nx, this.pos.z, y, BALL_R), bz = P.solidAt(this.pos.x, nz, y, BALL_R);
      if (bx || !bz) this.vel.x *= -1;
      if (bz || !bx) this.vel.z *= -1;
      this.bounce('wall', { x: nx, z: nz, y });
    }
    this.pos.y += this.vel.y * h;
    const gi = P.groundInfo(this.pos.x, this.pos.z, this.pos.y + 0.3), gy = gi.h + 0.17;
    if (this.pos.y < gy) {
      // into the sea (open terrain at sea level; a room's floor at height 0 is a floor)
      if (gy < 0.2 && !gi.brick && !this.game.room) { this.state = 'return'; this.retT = 0; g.audio.play('ballSplash', this.pos); g.particles.burst(this.pos.x, gy, this.pos.z, '#cfe8ff', 6, 1.6); return; }
      this.pos.y = gy;
      this.vel.y = this.lift; // (the arc starts again from the behaviour's own Vy, as LBA2's BounceExtra does)
      this.bounce('ground');
    }
  }

  // BANK-1812: a collider with a `mirror` ({nx, nz}: its face's normal; d: the face's plane, metres in front of its middle;
  // rooms161d.js, the practice room's brass plates) throws the ball off its flat face like a mirror, angle in = angle out.
  // In front of the face the ball flies on to the plane (the post's round collider stands proud of it) and turns there;
  // from beside or behind, or with anything else solid in the way, it is any wall ('wall'). Returns 'free', 'bounced' or
  // 'wall'.
  mirrorStep(P, nx, nz, y) {
    const c = P.solidCollider(nx, nz, y, BALL_R), M = c?.mirror;
    if (!M || (this.pos.x - c.x) * M.nx + (this.pos.z - c.z) * M.nz < M.d + BALL_R - 0.01) return 'wall';
    c.enabled = false; const other = P.solidAt(nx, nz, y, BALL_R); c.enabled = true;
    if (other) return 'wall';
    const vn = this.vel.x * M.nx + this.vel.z * M.nz;
    if (vn >= 0 || (nx - c.x) * M.nx + (nz - c.z) * M.nz >= M.d + BALL_R) return 'free';
    this.vel.x -= 2 * vn * M.nx; this.vel.z -= 2 * vn * M.nz;
    return 'bounced';
  }

  onHit(hit) {
    const g = this.game;
    if (hit.enemy) this.hits.add(hit.enemy);
    // (SPELLS-UNIQUE-2112: off a crystal shell, enemies.js Mite: the ball bounces away off its curve and flies on)
    if (hit.result === 'blocked' && this.bounceOff) {
      const e = this.bounceOff; this.bounceOff = null;
      let nx = this.pos.x - e.pos.x, nz = this.pos.z - e.pos.z; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
      const vn = this.vel.x * nx + this.vel.z * nz;
      if (vn < 0) { this.vel.x -= 2 * vn * nx; this.vel.z -= 2 * vn * nz; }
      this.vel.x *= 0.55; this.vel.z *= 0.55; this.vel.y = Math.max(this.vel.y, 3.2);
      this.pos.x += nx * 0.25; this.pos.z += nz * 0.25;
      this.flash(this.pos.x, this.pos.y, this.pos.z, 0.6, false);
      this.bounces--; if (this.bounces < 0) { this.state = 'return'; this.retT = 0; }
      return;
    }
    // (ACTION-SOUND: the ball's own 'pling' on an enemy or a switch, over the material's sound: a hit, never a bounce)
    if (hit.enemy || hit.result === 'switch') g.audio.play('ballHit', this.pos);
    g.impact(this.pos.x, this.pos.y, this.pos.z, hit.material || 'magic', hit.result || 'hit', 0.6);
    this.flash(this.pos.x, this.pos.y, this.pos.z, this.charged ? 1.35 : 1.05); // (the hit flash, the ring and the sparks)
    // a charged throw with bounces left goes on to the next enemy
    if (this.charged && this.bounces > 0 && hit.enemy) {
      const next = this.nextTarget(hit.enemy);
      if (next) {
        this.bounces--;
        const sp = Math.max(12, Math.hypot(this.vel.x, this.vel.z));
        const ty = next.pos.y + (next.hover ?? 0) + (next.aimY ?? 0.5);
        const dx = next.pos.x - this.pos.x, dz = next.pos.z - this.pos.z, d = Math.hypot(dx, dz) || 1, tt = Math.max(0.1, d / sp);
        this.vel.set(dx / tt, (ty - this.pos.y + 0.5 * this.grav * tt * tt) / tt, dz / tt);   // (POINT-BLANK: as MagicBall.plan)
        g.audio.play('ballChain', this.pos);
        return;
      }
    }
    this.state = 'impact'; this.impactT = 0.07;
  }
  nextTarget(from) {
    const g = this.game; let best = null, bd = 8;
    for (const e of g.enemies) {
      if (!e.alive || !e.present || this.hits.has(e) || e === from) continue;
      const d = Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z);
      if (d < bd && g.physics.lineOfSight(this.pos.x, this.pos.y, this.pos.z, e.pos.x, e.pos.y + 0.6, e.pos.z)) { bd = d; best = e; }
    }
    return best;
  }

  // gentle mid-flight help during the first half second, toward a target roughly ahead and in sight
  assist(dt) {
    if (this.life > 0.5) return;
    const g = this.game;
    const cone = g.targeting?.cone?.() ?? 0.42;
    if (cone <= 0) return;
    const sp = Math.hypot(this.vel.x, this.vel.z);
    if (sp < 1) return;
    const hx = this.vel.x / sp, hz = this.vel.z / sp;
    const cosMax = Math.cos(cone * 0.7);
    let best = null, bd = 9;
    for (const t of g.ballAimTargets()) {
      if (t.enemy && this.hits.has(t.enemy)) continue;
      if ((this.bankT || t.bank) && t !== this.bankT) continue;   // (BANK-1812: a plate only for a throw aimed at it)
      if (this.discT && t !== this.discT) continue;   // (DISCAIM-2012: thrown at a disc, only that disc)
      const dx = t.x - this.pos.x, dz = t.z - this.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.3 || d > bd) continue;
      if ((dx * hx + dz * hz) / d < cosMax) continue;
      if (!g.physics.clearTo(this.pos.x, this.pos.y, this.pos.z, t.x, t.y, t.z, 0.8)) continue;
      // (nor toward an enemy behind a chain-link fence: seen through, but it stops the ball — Targeting.ballReaches)
      if (t.enemy && g.physics.ballFenceBetween?.(this.pos.x, this.pos.y, this.pos.z, t.x, t.y, t.z, t.enemy.hitR || 0.75, BALL_R)) continue;
      best = t; bd = d;
    }
    if (!best) return;
    const dx = best.x - this.pos.x, dz = best.z - this.pos.z, d = Math.hypot(dx, dz);
    const k = Math.min(1, dt * 4);
    const nx = hx + (dx / d - hx) * k, nz = hz + (dz / d - hz) * k, nl = Math.hypot(nx, nz);
    this.vel.x = (nx / nl) * sp; this.vel.z = (nz / nl) * sp;
    const tFly = d / sp;
    const wantVy = (best.y - this.pos.y) / Math.max(tFly, 0.12) + 0.5 * this.grav * tFly;
    this.vel.y += (wantVy - this.vel.y) * Math.min(1, dt * 5);
  }

  bounce(kind, at = null) {
    this.bounces--;
    this.bankT = null;
    const g = this.game;
    // (one per bounce: two contacts in one step merge. ACTION-SOUND-2: the surface's knock under the ball's chirp; with no
    //  magic the one contact is a dull knock with no chirp: it comes straight back)
    const S = this.surface(kind, at);
    this.lastSurface = S;
    this.contacts?.push({ kind, c: kind === 'wall' ? this.wallHit : null, x: this.pos.x, y: this.pos.y, z: this.pos.z });   // (MAGIC-2: where, for toys613.js)
    const snd = !this.magic ? 'ballDud' : S === 'metal' ? 'bounceMetal' : S === 'wood' ? 'bounceWood' : kind === 'wall' ? 'bounceWall' : S === 'stone' ? 'bounceStone' : 'bounceGround';
    g.audio.play(snd, this.pos);
    g.particles.burst(this.pos.x, this.pos.y, this.pos.z, '#ffe9a0', 5, 2);
    this.flash(this.pos.x, this.pos.y, this.pos.z, 0.35, false);
    g.townReact?.ball(this.pos);   // (MAGIC-1: a resident close by flinches and says so: townreact613.js)
    if (this.bounces < 0) { this.state = 'return'; this.retT = 0; }
    void kind;
  }
}

// ------------------------------------------------------------------ enemy bolts
export class Bolts {
  constructor(game) {
    this.game = game;
    this.list = [];
    this.geo = new THREE.SphereGeometry(0.16, 10, 8);
    this.mat = warmMaterial(new THREE.MeshStandardMaterial({ color: '#ff8a7a', emissive: '#ff2a10', emissiveIntensity: 4 }));   // (PERF-167 A: its program made with the scene's, not on the first bolt)
  }
  fire(from, dir, speed, dmg) {
    const m = new THREE.Mesh(this.geo, this.mat);
    m.position.copy(from);
    m.scale.set(1, 1, 2.2);
    m.lookAt(from.clone().add(dir));
    this.game.scene.add(m);
    this.list.push({ m, v: dir.clone().multiplyScalar(speed), life: 2.2, dmg });
  }
  clear() { for (const b of this.list) this.game.scene.remove(b.m); this.list = []; }
  update(dt) {
    const g = this.game, hero = g.hero, P = g.physics;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i];
      b.life -= dt;
      const p = b.m.position;
      let dead = b.life <= 0;
      // (COMBAT-2: in steps of at most 0.1 m, as the ball moves: at 9 m/s a frame's 0.3 m stepped over a chain-link fence's
      // 0.24 m, so the depot's drones shot Twinsen through the fence his ball can't pass)
      const n = Math.max(1, Math.ceil(Math.hypot(b.v.x, b.v.y, b.v.z) * dt / 0.1));
      for (let k = 0; k < n && !dead; k++) {
        p.addScaledVector(b.v, dt / n);
        if (Math.hypot(p.x - hero.pos.x, p.z - hero.pos.z) < 0.55 && p.y > hero.pos.y && p.y < hero.pos.y + (hero.hiding ? 0.9 : 1.8)) {
          hero.damage(b.dmg, p);
          dead = true;
        } else if (g.terrain.heightAt(p.x, p.z) > p.y || P.blockedAt(p.x, p.z, p.y - 0.6, 0)) dead = true;
      }
      if (dead) {
        g.particles.burst(p.x, p.y, p.z, '#ff6a4a', 8, 3);
        g.scene.remove(b.m);
        this.list.splice(i, 1);
      }
    }
  }
}

// ------------------------------------------------------------------ pickups
let SHARD = null;   // (the shard's parts, made on its first use)
// ITEMS-1: the bonuses' shapes and materials are made once (bonuslook.js) and shared: each bonus is one mesh, one draw
// call. Sizes as before (the user found the pickups too big: the coin was a 0.73 m octahedron, the others scaled down).
const PICK = {
  // a Kash: a gold coin standing on its edge (it spins about its upright axis), a raised rim, a K stamped on both faces
  coin: () => new THREE.Mesh(coinGeo(), bonusMat('coin')),
  // a heart: one smooth red cushion
  heart: () => new THREE.Mesh(heartGeo(), bonusMat('heart')),
  // a magic flask: a round blue flask with a neck, a flared lip and a stopper
  flask: () => new THREE.Mesh(flaskGeo(), bonusMat('flask')),
  // a clover leaf (the extra life): four heart-shaped leaflets on a stem
  clover: () => new THREE.Mesh(cloverGeo(), bonusMat('clover')),
  // a singing crystal: three blue spikes from one root, like the well's crystals in miniature
  crystal: () => crystalModel(),   // (its three spikes one shell mesh + one core mesh: ITEMS-1, CRYSTALS-ONE-LOOK)
  // a Sendell shard: a bright crystal in a ring of light (its parts made once and shared: ITEMS-1)
  shard: () => {
    const S = (SHARD ??= {
      // (CRYSTALS-ONE-LOOK: the well's faceted crystal, shell + core; Sendell's gold kept: crystallook.js)
      gem: gemGeo(0, 0.45, 0.27), gemMat: crystalShell('#fff0a0', '#ffb000', 1.6, 0.82), core: gemGeo(0, 0.45, 0.27, true), coreMat: crystalCore('#fff6c8'),
      ring: new THREE.TorusGeometry(0.75, 0.03, 6, 32), ringMat: new THREE.MeshBasicMaterial({ color: '#ffe080', transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending }),
    });
    const g = new THREE.Group();
    const m = new THREE.Mesh(S.gem, S.gemMat); m.scale.set(0.7, 1.4, 0.7); m.add(new THREE.Mesh(S.core, S.coreMat)); g.add(m);
    const ring = new THREE.Mesh(S.ring, S.ringMat); ring.rotation.x = Math.PI / 2; g.add(ring);
    return g;
  },
};

export const PICK_TYPES = new Set(Object.keys(PICK));
// a bonus's model, apart from the world (the item previews: itemlook.js)
export const pickupModel = (type) => PICK[type]?.();

export class Pickups {
  constructor(game) { this.game = game; this.list = []; }
  spawn(type, x, y, z, opts = {}) {
    const mesh = PICK[type]();
    mesh.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    mesh.position.set(x, y, z);
    this.game.scene.add(mesh);
    const p = { type, mesh, pos: mesh.position, vel: new THREE.Vector3(), t: Math.random() * 6, delay: 0, life: Infinity, ...opts };
    if (opts.pop) { p.vel.set((Math.random() - 0.5) * 4, 6 + Math.random() * 2, (Math.random() - 0.5) * 4); p.delay = 0.4; }
    if (opts.fly) p.vel.set(opts.fly.vx, opts.fly.vy, opts.fly.vz);
    p.baseY = y;
    this.list.push(p);
    if (GEMS1812) gemsSpawned(p);   // (GEMS-1812: its points that may glint)
    return p;
  }
  clear() { for (const p of this.list) this.game.scene.remove(p.mesh); this.list = []; }
  // a giver's (or a beaten enemy's) bonus: one arc (LBA2's gravity, 7.8 m/s²), it stops where it lands; not takeable
  // in flight. (A wall in the way stops its drift: it drops at the wall's foot instead of landing inside it.)
  flyStep(p, dt) {
    const g = this.game;
    p.vel.y -= 7.84 * dt;
    const inside = p.from && Math.hypot(p.pos.x - p.from.x, p.pos.z - p.from.z) < p.from.r + 0.2;   // (still over the container it came out of)
    if ((p.vel.x || p.vel.z) && !inside && g.physics.solidAt(p.pos.x + p.vel.x * dt, p.pos.z + p.vel.z * dt, p.pos.y, 0.12)) { p.vel.x = 0; p.vel.z = 0; }
    // (nor over the sea or a drop: a container's bonus must stay where he can walk to it — CONTAINERS)
    if ((p.vel.x || p.vel.z) && p.loot) {
      const nx = p.pos.x + p.vel.x * dt * 6, nz = p.pos.z + p.vel.z * dt * 6, gy = g.physics.groundAt(nx, nz, p.pos.y), here = g.physics.groundAt(p.pos.x, p.pos.z, p.pos.y);
      if (gy < WATER_FLOOR || gy < here - 0.8) { p.vel.x = 0; p.vel.z = 0; }
    }
    p.pos.addScaledVector(p.vel, dt);
    const gy = g.physics.groundAt(p.pos.x, p.pos.z, p.pos.y + 0.3) + 0.3;
    if (p.vel.y < 0 && p.pos.y <= gy) { p.pos.y = gy; p.vel.set(0, 0, 0); p.fly = null; }
    p.baseY = p.pos.y;
    p.mesh.rotation.y += dt * 2.5;
  }
  // flyDt: a beaten enemy's bonus still in the air keeps flying while the rest of the world waits (a dialogue)
  update(dt, flyDt = 0) {
    const g = this.game, hero = g.hero;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      // (another area's bonus — a room's, a region's — waits there, unseen: CONTAINERS)
      if (p.where && p.where !== g.where()) { p.mesh.visible = false; continue; }
      if (!dt && flyDt && p.fly && (p.koDrop || p.loot)) { this.flyStep(p, flyDt); continue; }
      p.t += dt;
      p.delay -= dt;
      // a bonus that nobody takes goes after 20 s, blinking for the last 3 (LBA2: 8 ticks on, 8 off)
      p.life -= dt;
      if (p.carried) { p.pos.copy(g.ball.pos); p.mesh.visible = true; p.mesh.rotation.y += dt * 6; continue; } // riding back on the ball
      if (p.life <= 0) { g.scene.remove(p.mesh); this.list.splice(i, 1); continue; }
      p.mesh.visible = p.life > 3 || Math.floor(p.life / 0.16) % 2 === 0;
      if (p.fly) { this.flyStep(p, dt); continue; }
      if (p.vel.lengthSq() > 0.01) {
        p.vel.y -= 20 * dt;
        // (a popped bonus doesn't drift through a wall: it drops at the wall's foot, as a giver's does in flyStep)
        if ((p.vel.x || p.vel.z) && g.physics.solidAt(p.pos.x + p.vel.x * dt, p.pos.z + p.vel.z * dt, p.pos.y, 0.12)) { p.vel.x = 0; p.vel.z = 0; }
        // (nor over the sea or a drop, as a container's bonus in flyStep: Ferro's kashes, popped on the lift's quay, fell
        //  5 m into the chamber's water one time in eight, where no walk reaches them — FULL-TEST-22-11)
        if (p.vel.x || p.vel.z) {
          const nx = p.pos.x + p.vel.x * dt * 6, nz = p.pos.z + p.vel.z * dt * 6, gy = g.physics.groundAt(nx, nz, p.pos.y), here = g.physics.groundAt(p.pos.x, p.pos.z, p.pos.y);
          if (gy < WATER_FLOOR || gy < here - 0.8) { p.vel.x = 0; p.vel.z = 0; }
        }
        p.pos.addScaledVector(p.vel, dt);
        const gy = g.physics.groundAt(p.pos.x, p.pos.z, p.pos.y) + 0.45;
        if (p.pos.y < gy) { p.pos.y = gy; p.vel.y = Math.abs(p.vel.y) * 0.35; p.vel.x *= 0.6; p.vel.z *= 0.6; if (Math.abs(p.vel.y) < 1) p.vel.set(0, 0, 0); }
        p.baseY = p.pos.y;
      } else if (!GEMS1812) {
        p.pos.y = p.baseY + Math.sin(p.t * 2.5) * 0.12;
      }
      if (GEMS1812) gemsIdle(p, dt, p.vel.lengthSq() <= 0.01);   // (GEMS-1812: a gentler bob and turn, the heart's beat)
      else p.mesh.rotation.y += dt * (p.type === 'shard' || p.type === 'crystal' ? 1.2 : 2.5);
      if (p.delay > 0 || hero.dead) continue;
      const dx = hero.pos.x - p.pos.x, dz = hero.pos.z - p.pos.z;
      const d = Math.hypot(dx, dz);
      const dy = Math.abs(hero.pos.y + 0.8 - p.pos.y);
      if (p.type === 'coin' && d < 3.2 && dy < 2.5) { p.pos.x += (dx / d) * dt * 9; p.pos.z += (dz / d) * dt * 9; p.baseY += (hero.pos.y + 0.8 - p.baseY) * dt * 6; }
      const big = p.type === 'shard' || p.type === 'crystal';
      if (d < (big ? 1.4 : 1.0) && dy < (big ? 2.6 : 1.6)) {
        // a heart with his life full, a flask with his magic full: not taken; it hops aside once in a while (LBA2:
        // InitFly, the bonus sound) and stays where it lands
        if (!g.canTake(p)) {
          p.refuse = (p.refuse || 0) - dt;
          if (p.refuse <= 0) {
            p.refuse = 1.4;
            const a = Math.atan2(-dx, -dz) + (Math.random() - 0.5) * 0.8;
            const tx = p.pos.x + Math.sin(a) * 0.9, tz = p.pos.z + Math.cos(a) * 0.9, ty = g.physics.groundAt(tx, tz, p.pos.y);
            const ok = ty > WATER_FLOOR && Math.abs(ty - g.physics.groundAt(p.pos.x, p.pos.z, p.pos.y)) < 0.6 && !g.physics.solidAt(tx, tz, p.pos.y, 0.15);
            p.fly = true; p.vel.set(ok ? Math.sin(a) * 1.1 : 0, 2.6, ok ? Math.cos(a) * 1.1 : 0);
            g.audio.play('bonus');
          }
          continue;
        }
        g.collect(p);
        if (!(GEMS1812 && gemsTake(g, p))) g.scene.remove(p.mesh);   // (GEMS-1812: it pops up and shrinks into him, then goes)
        this.list.splice(i, 1);
      }
    }
  }
}

// ------------------------------------------------------------------ particles
// Every hit, pickup, pylon and coil burst, and the geysers and vents: soft round sprites with their own size, fade
// and drift, one draw call (engine/softfx.js). burst(x, y, z, color, count, speed) is the call everyone makes: unchanged.
export class Particles extends SoftParticles {}

// ------------------------------------------------------------------ crystal mites (the well)
// Small creatures grown from the new crystals: they skitter, lunge and bite.
function createMiteRig() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const shell = new THREE.MeshStandardMaterial({ color: '#7fe8ff', emissive: '#1aa0d0', emissiveIntensity: 1.2, roughness: 0.2 });
  const dark = new THREE.MeshStandardMaterial({ color: '#2a3340', roughness: 0.6 });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), dark);
  core.position.y = 0.4; core.scale.set(1.2, 0.8, 1.4); body.add(core);
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), shell);
    c.position.set((i % 2 ? 1 : -1) * 0.12, 0.62, -0.15 + Math.floor(i / 2) * 0.2); c.scale.y = 2; c.rotation.z = (i % 2 ? -1 : 1) * 0.4;
    body.add(c);
  }
  const eye = new THREE.MeshStandardMaterial({ color: '#ff5a3a', emissive: '#ff3a1a', emissiveIntensity: 2 });
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), eye); e.position.set(sx * 0.1, 0.45, 0.42); body.add(e); }
  const legs = [];
  for (let i = 0; i < 6; i++) {
    const side = i < 3 ? -1 : 1;
    const g = new THREE.Group();
    g.position.set(side * 0.25, 0.4, -0.2 + (i % 3) * 0.2);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.5, 4), dark);
    l.position.set(side * 0.2, -0.15, 0); l.rotation.z = side * 0.9;
    g.add(l); body.add(g); legs.push(g);
  }
  const rig = { root, anim: 'idle', t: 0, flash: 0, mats: [shell],
    play(a) { this.anim = a; }, hitFlash() { this.flash = 1; },
    update(dt, speed = 0) {
      this.t += dt * (2 + speed * 4);
      legs.forEach((g, i) => { g.rotation.x = Math.sin(this.t * 3 + i * 1.7) * 0.5 * Math.min(1, speed + 0.1); });
      body.position.y = Math.abs(Math.sin(this.t * 3)) * 0.04;
      if (this.anim === 'dead') { body.rotation.z = Math.min(Math.PI, body.rotation.z + dt * 8); }
      this.flash = Math.max(0, this.flash - dt * 4);
      shell.emissiveIntensity = 1.2 + this.flash * 3;
    } };
  rig.j = {};
  return rig;
}

export class Mite extends Actor {
  constructor(game, def) {
    super(game, createMiteRig(), def.x, def.z, 0.4);
    this.id = def.id;
    this.group = 'well';
    this.boss = false;
    this.hp = this.maxHp = 2;
    this.state = 'idle';
    this.home = { x: def.x, z: def.z };
    this.biteT = 0; this.wanderT = Math.random() * 3; this.deadT = 0; this.hurtT = 0;
    this.angle = Math.random() * 6;
  }
  get alive() { return this.state !== 'dead'; }
  alert() { if (this.alive) this.state = 'chase'; }
  damage(n, from) {
    if (!this.alive) return;
    const g = this.game;
    this.hp -= n; this.rig.hitFlash(); this.hurtT = 0.3;
    g.audio.play('hit');
    g.particles.burst(this.pos.x, this.pos.y + 0.5, this.pos.z, '#9ff4ff', 14, 4);
    if (from) { const a = Math.atan2(this.pos.x - from.x, this.pos.z - from.z); this.kb.set(Math.sin(a) * 9, Math.cos(a) * 9); }
    this.state = 'chase';
    if (this.hp <= 0) { this.state = 'dead'; g.audio.play('break'); g.particles.burst(this.pos.x, this.pos.y + 0.4, this.pos.z, '#bff8ff', 30, 5); g.onEnemyKilled(this); }
  }
  update(dt) {
    const g = this.game, hero = g.hero;
    this.hurtT = Math.max(0, this.hurtT - dt);
    if (!this.alive) {
      this.deadT += dt; this.rig.play('dead'); this.rig.update(dt, 0);
      if (this.deadT > 1.2) this.rig.root.visible = false;
      this.sync(); return;
    }
    const d = this.distTo(hero);
    let sp = 0, dir = this.angle;
    if (this.state === 'idle') {
      this.wanderT -= dt;
      if (this.wanderT < 0) { this.wanderT = 1.5 + Math.random() * 2; this.angle = Math.atan2(this.home.x - this.pos.x + (Math.random() - 0.5) * 4, this.home.z - this.pos.z + (Math.random() - 0.5) * 4); }
      sp = this.wanderT > 1 ? 1.2 : 0;
      if (d < 6 && !hero.dead) { this.state = 'chase'; g.audio.play('alert'); }
    } else if (this.state === 'chase') {
      dir = this.angleTo(hero);
      this.angle = dampAngle(this.angle, dir, 8, dt);
      sp = d > 1.0 ? 3.4 : 0;
      this.biteT -= dt;
      if (d < 1.1 && this.biteT <= 0 && this.hurtT <= 0) { this.biteT = 1.2; hero.damage(1, this.pos); }
      if (d > 14) this.state = 'idle';
    }
    if (sp > 0 && this.hurtT <= 0) g.physics.move(this, Math.sin(this.angle) * sp * dt, Math.cos(this.angle) * sp * dt);
    this.applyKnockback(dt);
    g.physics.fall(this, dt);
    this.rig.update(dt, sp);
    this.sync();
  }
}

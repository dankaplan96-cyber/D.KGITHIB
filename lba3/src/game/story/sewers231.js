// SEWERS-231 (docs/lba-maturity/SEWERS-231.md; src/game/sewers231.js): Fosse's job, the sluice. On by default (the user,
// 1.12: "enable and extend"); `?sewers231=old`: never made. Played by story/sewers.js's SewerLife (its hooks call this).
//
//   1. Fosse (after the Project's valve, sw_valve): the water is a hand too high, the old sluice lets it out; its wheel is
//      on the island's platform; its crank went to "two little pirates" years ago; and the wheel is chained (Works' rule):
//      its key is in the key box on his office wall up the street lift; he gives Twinsen the box's key (s231_job,
//      s231_bkey). The wheel's own tag says the same to anyone who looks first: "KEY AT THE OFFICE" (s231_seen).
//   2. Up the street lift (his padlock comes off in the same talk): the key box on the pink house's south wall. Inside,
//      the sluice key and Ruddle's drawing of the sluice: the latch on the culvert ringed twice, and a tiny pencilled R by
//      the west walkway with an arrow pointing down (s231_key: two items, the key until used, the drawing until its secret
//      is found)
//   3. the crank in the treasure room, under Arthur's chalk (s231_crank: an item until fitted)
//   4. the wheel: unlocked (s231_unlock), the crank fitted (s231_fit); turned, it jams: the latch on the culvert across
//      the water holds the plate (s231_tried; with the drawing read, Twinsen knows it on the spot)
//   5. the magic ball knocks the latch off (s231_latch)
//   6. the wheel again: the sluice opens, the water drops to the old mark (s231_low)
//   7. Fosse pays his share of the Water Works' back pay (s231_paid, 25 kashes, once) and offers his tea: from then on a
//      talk with him when hurt fills Twinsen's life (s231_tea: the offer said once)
//   8. the secret (Ruddle's R): the old footing under the west walkway, past the Project's hot spurt, the flood locker
//      rusted shut; a blow opens it: Ruddle's flood money (s231_cup, 20 kashes, once); told, Fosse laughs (s231_told)
// Any order that the rooms allow works: the crank before the job, the latch before the crank, the box before the crank,
// the locker before Fosse is paid. Items come from flags only (nothing to lose). A save from before the chain and the
// key box (a wheel already fitted, tried or wound) counts the wheel as unlocked; one past the job without the box key
// gets it from Fosse's next talk. Nothing is saved while he stands on the footing (a save there, loaded with
// ?sewers231=old, would put him over the water: SewerLife.update moves the fall's way back to the hall's entry).
import { SEWER } from '../sewers.js';
import '../text/sewers231.js';

export const PAY = { fosse: 25, locker: 20 };
const PLAT = 1.15;
// the wheel's chain is off: unlocked by the key, or a save from before the chain (its wheel already fitted, tried, wound)
export const unlocked = (f) => !!(f.s231_unlock || f.s231_fit || f.s231_tried || f.s231_low);

export class Sewers231 {
  constructor(life) { this.life = life; this.game = life.game; }
  get f() { return this.game.flags; }
  get H() { return SEWER.s231; }
  get V() { return SEWER.s231v; }
  get T() { return SEWER.s231s; }   // (the street: the key box on Fosse's office)
  say(keys, done) { this.life.chain(keys.map((k) => (Array.isArray(k) ? k : ['hero', k])), done); return true; }
  // a save, unless he stands below the walkways (the footing, the lower water stair)
  save() { const g = this.game; if (g.room?.id !== 'sewer' || g.hero.pos.y > -0.3) g.save(false); }

  // ---------------------------------------------------------------- state
  applyRooms() {
    const f = this.f, H = this.H, V = this.V;
    if (H) {
      H.setFit(!!f.s231_fit); H.setChained(!unlocked(f)); H.setLatch(!f.s231_latch, true); H.setLow(!!f.s231_low, true); H.setLocker(!!f.s231_cup, true);
      H.onLatch = () => this.latchHit();
      H.onLocker = () => this.lockerOpen();
      // (the ball opens it too, but only thrown from the footing: never from across the hall)
      H.lockerReach = () => { const h = this.game.hero; return Math.abs(h.pos.y - H.foot.y) < 0.5 && Math.hypot(h.pos.x - H.locker.x, h.pos.z - H.locker.z) < 2.6; };
    }
    V?.setCrank(!f.s231_crank && !f.s231_fit);
    this.T?.setBox(false, !f.s231_key, true);
  }
  items() {
    const f = this.f, out = [];
    if (f.s231_bkey && !f.s231_key) out.push({ id: 's231_bkey', icon: 'key' });
    if (f.s231_key && !unlocked(f)) out.push({ id: 's231_skey', icon: 'key' });
    if (f.s231_key && !f.s231_cup) out.push({ id: 's231_draw', icon: 'map' });
    if (f.s231_crank && !f.s231_fit) out.push({ id: 's231_crank', icon: 'part' });
    return out;
  }
  journal() {
    const f = this.f, un = unlocked(f);
    return [
      { key: 's231_j_job', done: !!f.s231_low, show: f.s231_job || f.s231_low },
      { key: 's231_j_key', done: !!(f.s231_key || un), show: (f.s231_job || f.s231_seen) && !un && !f.s231_low },
      { key: 's231_j_crank', done: !!(f.s231_crank || f.s231_fit), show: (f.s231_job || f.s231_seen) && !f.s231_low },
      { key: 's231_j_latch', done: !!f.s231_latch, show: f.s231_tried && !f.s231_low },
      { key: 's231_j_fosse', done: !!f.s231_paid, show: f.s231_low },
    ].filter((l) => l.show).map(({ key, done }) => ({ key, done }));
  }

  // ---------------------------------------------------------------- every frame
  update(dt) {
    const g = this.game, h = g.hero, H = this.H;
    this.T?.update(dt);
    if (g.room?.id !== 'sewer' || !H) return;
    if (!H.low) return;
    const F = H.foot, onFoot = h.pos.y < -0.3 && h.pos.y > F.y - 0.5 && h.pos.x > F.x0 - 0.3 && h.pos.x < F.x1 + 0.3 && h.pos.z > F.z0 - 0.3 && h.pos.z < F.z1 + 0.3;
    // a fall off the footing comes back to the top of the water stair, not the far lift
    if (onFoot && h.onGround) g.lastSafe = { x: H.stairTop.x, z: H.stairTop.z };
    if (g.state !== 'play' || !onFoot) return;
    // the Project's hot spurt across the footing: 1 life, pushed back along the footing (never off it)
    const J = H.jet, ph = H.jetPhase(g.time);
    if (ph === 'warn' && !this.f.s231_hot && Math.abs(h.pos.z - J.z) < 2.2) { this.f.s231_hot = true; this.say(['s231_hot']); return; }
    if (ph === 'spurt' && Math.abs(h.pos.z - J.z) < J.half && h.pos.x < J.x1) {
      const s = h.pos.z >= J.z ? 1 : -1;
      const hp = h.hp;
      h.damage(1, { x: h.pos.x, z: J.z - s * 2 });
      if (h.hp < hp) h.kb?.set?.(0, s * 9);   // (straight along the footing, a little harder: out of the spurt)
    }
  }

  // ---------------------------------------------------------------- what he can use
  interactables(consider, dist) {
    const g = this.game, f = this.f, R = g.room, h = g.hero, y = h.pos.y;
    if (!R && this.T) {
      // the key box on Fosse's office wall (the street, by the hatch)
      const B = this.T.box;
      if (Math.abs(y - B.y) < 0.8) consider(dist(B.x, B.z), 1.0, { kind: 's231box', label: !f.s231_key && f.s231_bkey ? 'p_open' : 'p_look' });
    }
    if (R?.id === 'sewer' && this.H) {
      const H = this.H, un = unlocked(f);
      const label = f.s231_low ? 'p_look' : !un ? (f.s231_key ? 'p_sw_unlock' : 'p_look') : f.s231_fit ? 'p_s231_turn' : f.s231_crank ? 'p_s231_fit' : 'p_look';
      if (Math.abs(y - PLAT) < 0.5) consider(dist(H.wheel.x, H.wheel.z), 1.2, { kind: 's231wheel', label });
      if (H.low && Math.abs(y - H.foot.y) < 0.4) {
        const kick = !f.s231_cup && h.behaviour === 'aggressive';
        consider(dist(H.locker.x, H.locker.z), 1.3, { kind: 's231locker', label: kick ? 'p_kick' : 'p_look', kick });
      }
    }
    if (R?.id === 'sewervault' && this.V && !f.s231_crank && !f.s231_fit) consider(dist(this.V.crank.x, this.V.crank.z), 1.2, { kind: 's231crank', label: 'p_s231_take' });
  }
  interact(it) {
    const g = this.game, f = this.f, h = g.hero, H = this.H;
    switch (it.kind) {
      case 's231box': {
        if (f.s231_key) return this.say(['s231_box_after']);
        if (!f.s231_bkey) { g.audio.play('doorLocked'); return this.say([f.s231_job || f.sw_fosse ? 's231_box_shut2' : 's231_box_shut']); }
        const T = this.T;
        h.act('use', 0.7, () => {
          f.s231_key = true; T?.setBox(true, true); g.audio.play('clunk');
          this.say(['s231_box1'], () => {
            T?.setBox(true, false);
            g.found('s231_skey', 'it_s231_skey', () => g.found('s231_draw', 'it_s231_draw', () => {
              T?.setBox(false, false);
              this.say(['s231_box2'], () => this.save());
            }, { icon: 'map' }), { icon: 'key' });
          });
        }, 0.3);
        return true;
      }
      case 's231crank':
        h.act('pickup', 0.6, () => {
          f.s231_crank = true; this.V?.setCrank(false); g.audio.play('clang');
          this.say(['s231_crank1', f.s231_job ? 's231_crank2j' : 's231_crank2'], () => g.found('s231_crank', 'it_s231_crank', () => this.save(), { icon: 'part' }));
        }, 0.3);
        return true;
      case 's231wheel': {
        if (f.s231_low) return this.say(['s231_wheel_after']);
        if (!unlocked(f)) {
          if (!f.s231_key) { f.s231_seen = true; return this.say(['s231_wheel_chained', ...(f.s231_crank ? [] : ['s231_wheel_bare'])], () => this.save()); }
          // the sluice key: the chain off; with the crank in hand it goes on and is turned in the same go
          h.act('use', 0.9, () => {
            f.s231_unlock = true; H.setChained(false); g.audio.play('clunk');
            if (f.s231_crank) { f.s231_fit = true; H.setFit(true); this.turn(['s231_unlock', 's231_fit']); return; }
            this.say(['s231_unlock', 's231_wheel_bare'], () => this.save());
          }, 0.3);
          return true;
        }
        if (!f.s231_fit && !f.s231_crank) { f.s231_seen = true; return this.say(['s231_wheel_bare'], () => this.save()); }
        if (!f.s231_fit) {
          h.act('use', 0.9, () => { f.s231_fit = true; H.setFit(true); g.audio.play('clunk'); this.turn(['s231_fit']); }, 0.3);
          return true;
        }
        h.act('use', 0.9, () => this.turn(), 0.3);
        return true;
      }
      case 's231locker':
        if (f.s231_cup) return this.say(['s231_locker_after']);
        if (it.kick) { h.actAt(H.locker.x - 0.6, H.locker.z, 'kick', 0.55, () => this.lockerOpen(), 0.2); return true; }
        f.s231_lseen = true;
        // (as wave8's arch: the look says it wants a blow, and once how: any blow, or Aggressive's kick)
        return this.say([f.s231_key ? 's231_locker_look_r' : 's231_locker_look'], () => { if (!f.s231_tip) { f.s231_tip = true; g.hud.toast('p190_break_blow', { k: g.hud.kref('attack'), b: g.hud.kref('b3'), e: g.hud.kref('interact') }, 4200); } });
    }
    return false;
  }
  // the wheel: jammed while the latch holds the plate; free, it winds the sluice open and the water goes down.
  // `pre`: lines said first (the chain just off, the crank just fitted: one action, one talk, the turn straight after it)
  turn(pre = []) {
    const g = this.game, f = this.f, h = g.hero, H = this.H;
    if (!H || f.s231_low) return;
    if (H.latched) {
      H.jolt(); g.audio.play('grind'); g.audio.play('clang');
      const again = f.s231_tried && !pre.length;
      f.s231_tried = true;
      // (the drawing read: Twinsen knows the latch at once; without it he finds it by the chain)
      const why = f.s231_key ? (h.hasBall ? 's231_jam2d' : 's231_jam2bd') : (h.hasBall ? 's231_jam2' : 's231_jam2b');
      this.say([...pre, ...(again ? ['s231_jam_again'] : ['s231_jam1', why])], () => this.save());
      return;
    }
    f.s231_low = true; f.s231_tried = true;
    H.setLow(true);
    g.audio.play('grind'); g.audio.play('waterRun'); g.audio.play('rumble'); g.camRig?.shake?.(0.25);
    this.say([...pre, 's231_drain1', 's231_drain2'], () => this.save());
  }
  // the ball on the latch (from anywhere it reaches): it swings down off the plate
  latchHit() {
    const g = this.game, f = this.f, H = this.H;
    if (f.s231_latch || !H) return;
    f.s231_latch = true; H.setLatch(false);
    g.audio.play('clang'); g.particles?.burst?.(H.latch.x, H.latch.y, H.latch.z, '#d8a070', 10, 3);
    if (g.state === 'play') this.say(['s231_latch'], () => this.save()); else this.save();
  }
  // the locker: a blow (or the kick) opens it once; Ruddle's flood money
  lockerOpen() {
    const g = this.game, f = this.f, h = g.hero, H = this.H;
    if (f.s231_cup || !H) return;
    f.s231_cup = true; H.setLocker(true); g.audio.play('slam'); g.audio.play('chest');
    h.coins += PAY.locker; g.audio.play('coin'); g.hud.toast('s231_toast_locker', { n: PAY.locker }); g.hud.stats?.(h);
    this.say(['s231_locker1', 's231_locker2']);   // (no save here: he stands on the footing; the next save keeps it)
  }

  // ---------------------------------------------------------------- Fosse (asked first by SewerLife; false: its own lines)
  talk(npc) {
    const g = this.game, f = this.f, h = g.hero;
    if (npc.def.id !== 'fosse' || !f.sw_valve) return false;
    const L = (k) => ['fosse', k], T = (k) => ['hero', k];
    const un = unlocked(f);
    const job = [L('s231_fo_job1'), L('s231_fo_job2'), T('s231_tw_job'), L('s231_fo_job3'), T('s231_tw_pirates'), ...(un ? [] : [L('s231_fo_job4')])];
    const pay = [L('s231_fo_paid1'), L('s231_fo_paid2'), L('s231_fo_tea1')];
    const cup = [T('s231_tw_cup'), L('s231_fo_cup1'), L('s231_fo_cup2')];
    const quiet = !f.sw_works ? [L('sw_fo_quiet1'), L('sw_fo_quiet2')] : [];
    const works = () => { if (!f.sw_works) { f.sw_fosse = true; f.sw_works = true; SEWER.hall?.setDoor('works', true); g.audio.play('clunk'); } };
    // the box key: given with the job (or the first talk after it, for a save from before the key box)
    const boxKey = (then) => { if (f.s231_bkey || un || f.s231_key) { then?.(); return; } f.s231_bkey = true; g.found('s231_bkey', 'it_s231_bkey', then, { icon: 'key' }); };
    // his tea (the reward that stays): a talk when hurt fills Twinsen's life
    const tea = () => { if (h.hp < h.maxHp) { h.hp = h.maxHp; g.audio.play('heal'); g.hud.toast('s231_toast_tea'); g.hud.stats?.(h); return true; } return false; };
    let lines, done;
    if (f.s231_low && !f.s231_paid) {
      lines = [...quiet, ...pay, ...(f.s231_cup ? cup : [])];
      done = () => {
        works();
        if (!f.s231_paid) { f.s231_paid = true; f.s231_job = true; f.s231_tea = true; h.coins += PAY.fosse; g.audio.play('coin'); g.hud.toast('s231_toast_pay', { n: PAY.fosse }); g.hud.stats?.(h); }
        if (f.s231_cup) f.s231_told = true;
        tea();
        this.save();
      };
    } else if (f.s231_low && f.s231_cup && !f.s231_told) {
      lines = cup; done = () => { f.s231_told = true; tea(); this.save(); };
    } else if (f.s231_low) {
      // (a save from before the tea, paid already: he offers it now, once)
      const offer = !f.s231_tea;
      const hurt = h.hp < h.maxHp;
      lines = offer ? [L('s231_fo_tea1')] : [L(hurt ? 's231_fo_tea' : 's231_fo_after')];
      done = () => { if (offer) { f.s231_tea = true; this.save(); } tea(); };
    } else if (!f.s231_job) {
      lines = [...quiet, ...job]; done = () => { works(); f.s231_job = true; boxKey(() => this.save()); };
    } else if (!un && !f.s231_key && !f.s231_bkey) {
      // (past the job in a save from before the key box: the chain and the box key now)
      lines = [L('s231_fo_job4')]; done = () => boxKey(() => this.save());
    } else {
      // reminders, by how far he has got
      lines = [L(!un && !f.s231_key ? 's231_fo_box' : !f.s231_crank && !f.s231_fit ? 's231_fo_crank' : f.s231_tried && !f.s231_latch ? 's231_fo_latch' : 's231_fo_wheel')];
    }
    this.life.chain(lines, done);
    return true;
  }
}

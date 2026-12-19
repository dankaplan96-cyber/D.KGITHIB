// LIFE-165 phase B, the Hacienda (src/game/story/life165d.js): the quest "Who Rides the Plate" and mini-boss B1, the
// cistern tick. Short, by the game's own movement (the player harness steers with the keys; the ball thrown with F, the
// side hop with X and an arrow):
//   - chapter 4 (dig): Tomas and the owner (l165_hc1), Old Fennet (l165_hc2), Tamsin (l165_hc3), Doval (l165_hc4); the
//     knocking under the men's bath's plate;
//   - under the baths: the tick wedged in the outflow; it stays out of the lift's corner and never charges him there; a
//     ball on its shell glances; walked out mid-fight and back: the tick back in the grate at full strength, no mites
//     left; a lost fight is the game's Game Over → Retry (the page reloaded), the tick back in the grate; three charges
//     into the channel, pinned at the post, the clasp struck: beaten (l165_b_tick, l165_hc5 = 1), the basin runs, the
//     strainer on the post;
//   - the payoff: the owner's 10 kashes (l165_hc5 = 2), a cold drink once per visit, the after-lines; the save holds only
//     l165_hc1..5 and l165_b_tick; in Kesh's "after" the courtyard fountain trickles;
// then ?life165d=old: no quest lines, no tick, and a save made under the baths loads and the lift takes him up;
// and ?life165=old: the quest off too.
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { fileURLToPath } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const PRO = () => { game.step(0.2); P.settle(); const s = game.room?.searches?.[0]; if (s) P.use(s.x, s.z); const e = game.room?.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); game.flags.prologueDone = true; return { chapter: game.story.cur?.key }; };
// (people162's way to chapter 4, as tests/life165.mjs)
const CH1 = () => { const G = game; P.settle(); if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_radio: true, c1_task: true, c1_water: true, c1_veskGone: true, c1_plan: true });
  if (G.story.cur?.key !== 'project') { G.story.nextChapter(); P.settle(); }
  return { chapter: G.story.cur?.key }; };
const CH = () => { const G = game; P.settle();
  if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
  Object.assign(G.flags, { c1_done: true });
  G.hero.hasBall = true; for (let i = 0; i < 3 && !G.story.cur?.toShell; i++) { G.story.nextChapter(); P.settle(); }
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  return { chapter: G.story.cur?.key }; };
const HELP = () => {
  const G = game, L = G.story.l165d, r2 = (v) => +v.toFixed(2);
  window.SAID = [];
  const f0 = L.chain.bind(L); L.chain = (a, ...r) => { window.SAID.push(...a.map((q) => q[1])); return f0(a, ...r); };
  const onFloor = () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }); };
  const loc = () => { const c = G.room.center; return [r2(G.hero.pos.x - c.x), r2(G.hero.pos.z - c.z)]; };
  window.TOLOG = [];
  window.LD = {
    enter: (rid, region) => {
      if (G.room?.id === rid) return { room: rid };
      if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
      G.regions?.ensure?.(region, 'test');
      const d = G.story.doors().find((q) => q.room === rid && (q.region || 'citadel') === region);
      if (!d) return { r: 'no door' };
      const free = (x, z) => { const y = G.physics.groundAt(x, z, 50); return !G.physics.blockedAt?.(x, z, y + 0.3, 0.4); };
      let at = null;
      for (const r of [2.6, 3.4, 2.0]) for (let i = 0; i < 8 && !at; i++) { const a = i * Math.PI / 4, x = d.x + Math.sin(a) * r, z = d.z + Math.cos(a) * r; if (free(x, z)) at = { x, z, a: a + Math.PI }; }
      G.enterRoom(region, at, true); G.step(0.5); P.settle();
      const e = P.enter(rid); return { r: e.r, room: G.room?.id, on: onFloor() };
    },
    // (a dialogue still open, or him stood where he came in, reads the dialogue out and tries the way again, twice at most;
    //  each failed try is noted in window.TOLOG)
    to: (id) => { let r = null;
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < 300 && (G.state !== 'play' || G.trans); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
        const e = G.room?.exits.find((x) => x.room === id); if (!e) return { r: 'no exit to ' + id, room: G.room?.id };
        r = P.through(e.x, e.z); P.settle(); if (G.room?.id === id) break;
        window.TOLOG.push({ to: id, k, r: r.r, room: G.room?.id, state: G.state, hero: loc(), exit: [r2(e.x - G.room.center.x), r2(e.z - G.room.center.z)], trans: G.trans ? { t: G.trans.t, called: G.trans.called, held: G.trans.held, failed: G.trans.failed } : null, trace: P.trace.slice(-6) });
        const c = G.room.center; P.go(c.x + (G.hero.pos.x - c.x) * 0.5, c.z + (G.hero.pos.z - c.z) * 0.5, { tol: 0.5, fight: false }); P.settle(); }
      return { r: r.r, room: G.room?.id, on: onFloor() }; },
    talk: (id) => { window.SAID.length = 0; const c0 = G.hero.coins; const t = P.talk(id); P.settle(); for (let i = 0; i < 300 && G.state === 'dialog'; i++) { G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); return { r: t.r, keys: window.SAID.slice(), coins: G.hero.coins - c0 }; },
    flags: () => Object.fromEntries(['l165_hc1', 'l165_hc2', 'l165_hc3', 'l165_hc4', 'l165_hc5', 'l165_b_tick'].map((k) => [k, G.flags[k] ?? null])),
    tick: () => { const B = L.B, P0 = L.P; return { B: !!B, state: B?.state ?? null, hp: B?.hp ?? null, at: B ? [r2(B.x), r2(B.z)] : null, shown: !!P0?.rig.root.visible,
      mites: G.enemies.filter((e) => /^l165d_mite/.test(e.def?.id || '')).length, basin: P0?.warm.visible ?? null, strainer: P0?.left.visible ?? null, room: G.room?.id, hero: G.room?.center ? loc() : null }; },
    // waits t s in play, his life topped up, and notes the tick's states and its nearest to the lift's plate
    // (rests: frames it stands, guards or plants in the lift's corner; hurt: his life lost while he is in it)
    watch: (t) => { const seen = new Set(); let minLift = 99, safeCharge = 0, rests = 0, hurt = 0, jump = 0; const far = { hero: [0, 0], tick: [0, 0] }; const F = G.camRig, f0 = new THREE.Vector3(); for (let s = 0; s < t; s += 1 / 30) { G.hero.hp = G.hero.maxHp; if (G.state === 'dialog') G.input.taps.add('KeyE'); if (F.isoFocus) f0.copy(F.isoFocus); G.step(1 / 30); if (F.isoFocus && s > 0) jump = Math.max(jump, F.isoFocus.distanceTo(f0)); window.JUMP = Math.max(window.JUMP || 0, jump); const B = L.B; if (!B) continue; seen.add(B.state); if (B.state !== 'lump') { const f = LD.frame(); for (const [k, q] of [['hero', f.hero], ['tick', f.tick]]) if (q) far[k] = [Math.max(far[k][0], Math.abs(q[0])), Math.max(far[k][1], Math.abs(q[1]))]; }
        const inS = L.inSafe(L.heroL().x, L.heroL().z); if (inS && G.hero.hp < G.hero.maxHp) hurt++;
        if (['guard', 'plant'].includes(B.state)) { minLift = Math.min(minLift, Math.hypot(B.x - 0.9, B.z + 3.9)); if (L.inKeep(B)) rests++; } if (s > 1.5 && B.state === 'plant' && inS) safeCharge++; }
      P.settle(); return { seen: [...seen], minLift: r2(minLift), safeCharge, rests, hurt, jump: r2(jump), far }; },
    go: (x, z) => { const w = L.Wd(x, z); const r = P.go(w.x, w.z, { tol: 0.35, fight: false }); P.settle(); return { r: r.r, at: loc() }; },
    // a ball at its shell (not pinned): it glances, its strength unchanged
    glance: () => { const B = L.B, hp0 = B.hp, w = L.Wd(B.x, B.z); P.throwAt(w.x, w.z); P.settle(); return { hp0, hp: L.B?.hp, state: L.B?.state }; },
    // one round of the fight as a player plays it: by the channel north of the boat, facing it; at the end of its tell
    // (its aim held), a side hop; pinned, the ball at the clasp. Returns what became of the charge
    round: (spot = [3.05, -6.6], hopK = 0.8) => {
      const h = G.hero, out = { st: [], far: { hero: [0, 0], tick: [0, 0] } };
      LD.go(...spot);
      let hopped = false, aimAt = null;
      for (let s = 0; s < 25; s += 1 / 30) {
        h.hp = h.maxHp; if (G.state === 'dialog') { G.input.taps.add('KeyE'); G.step(1 / 30); continue; }
        const B = L.B; if (!B) break;
        if (out.st[out.st.length - 1] !== B.state) out.st.push(B.state);
        { const f = LD.frame(); for (const k of ['hero', 'tick']) if (f[k]) out.far[k] = [Math.max(out.far[k][0], Math.abs(f[k][0])), Math.max(out.far[k][1], Math.abs(f[k][1]))]; }   // (FIGHT-1812c)
        if (B.state === 'guard' || B.state === 'home' || B.state === 'recover') { if (!hopped) { const w = L.Wd(B.x, B.z); const d = Math.atan2(w.x - h.pos.x, w.z - h.pos.z); if (Math.abs(Math.atan2(Math.sin(d - h.angle), Math.cos(d - h.angle))) > 0.4) { P.face(w.x, w.z, 0.6); continue; } } }
        if (B.state === 'plant' && !hopped && B.t >= L.tellOf(B) * hopK + 0.03) {
          const side = Math.sin(h.angle) < 0 ? 'ArrowRight' : 'ArrowLeft';   // (his right: -cos, sin of his facing: to the north, off the lift's corner)
          G.input.keys.add(side); G.input.keys.add('KeyX'); G.input.taps.add('KeyX'); G.step(1 / 30); G.input.keys.delete('KeyX'); G.input.keys.delete(side);
          hopped = true; aimAt = L.heroL(); continue;
        }
        if (B.state === 'pinned') {
          out.frame = LD.frame();   // (FIGHT-1812c: where he and the pinned tick stand in the picture as it is pinned)
          const c = L.P.tClasp, hp0 = B.hp; P.throwAt(c.x, c.z); P.settle();
          out.hit = { hp0, hp: L.B?.hp ?? 0, state: L.B?.state ?? 'gone' }; out.how = 'pinned'; break;
        }
        if (hopped && (B.state === 'recover' || B.state === 'guard')) { out.how = 'missed'; break; }
        G.step(1 / 30);
      }
      out.hopped = hopped; out.aimAt = aimAt; out.hp = L.B?.hp ?? 0; out.f = LD.flags();
      return out;
    },
    // FIGHT-1812c: him (his chest) and the tick (its back) on the screen, -1…1 across and up; and the room view's focus
    frame: () => { const v = new THREE.Vector3(), cam = G.camera, B = L.B, c = G.room.center, h = G.hero.pos;
      cam.updateMatrixWorld();
      const p = (x, y, z) => { v.set(x, y, z).project(cam); return [r2(v.x), r2(v.y)]; };
      return { hero: p(h.x, h.y + 1.0, h.z), tick: B ? p(c.x + B.x, 0.7, c.z + B.z) : null }; },
    coins: () => G.hero.coins,
    prop: (n) => { const o = G.room?.group?.getObjectByName(n); return o ? o.visible : null; },
    // a save made inside a room (as an old save may be), loaded: on its floor, and its way up still works
    loadInside: (room) => {
      G.regions.ensure(room, 'test'); const c = G.regions.centreOf(room);
      G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = c.x + 0.9; s.hero.z = c.z - 2.45; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s));
      G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
      const r = { room: G.room?.id, on: onFloor(), tick: !!G.room?.group?.getObjectByName('l165d_tick') };
      const e = G.room?.exits?.[0]; if (e) P.through(e.x, e.z); P.settle();
      return { ...r, out: G.room?.id };
    },
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); const c = await ev(PRO); await ev(async () => { window.THREE = await import('three'); }); await ev(HELP); return c; };
const reboot = async () => {
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing && window.game.state !== 'gameover', null, { timeout: 300000 });
  // (the Retry reloads the page: the tests' fixed stepping on again, as boot.mjs's open() sets it, or the next door's
  //  fade waits for a frame the page never draws)
  await ev(() => { game.testFreeze = true; });
  await page.addScriptTag({ path: HARNESS });
  await ev(() => { game.step(0.3); P.settle(); });
  await ev(async () => { window.THREE = await import('three'); });
  await ev(HELP);
};

// ---------------------------------------------------------------- on
let r = await boot('');
check('chapter 1, out of the house', r.chapter === 'well', r);
await ev(CH1);
r = await ev(CH);
check('chapter 4 (dig)', r.chapter === 'dig', r);

// the quest's talks
r = await ev(() => LD.enter('ih_hacienda', 'desert'));
check('in the Hacienda bar', r.room === 'ih_hacienda', r);
r = await ev(() => LD.talk('ih_hacowner'));
check('the owner, before: nothing of the quest yet', r.r === 'talked' && !r.keys.some((k) => /^l165d_/.test(k)), r);
r = await ev(() => ({ t: LD.talk('ih_hctomas'), f: LD.flags() }));
check('step 1: Tomas (warm drink, cold-drink price), the owner ("the cold room\'s shut") (l165_hc1)', r.t.keys[0] === 'l165d_tomas_warm' && r.t.keys.includes('l165d_owner_shut') && r.f.l165_hc1 === true, r);
r = await ev(() => { const a = LD.talk('ih_hcsabi'), b = LD.talk('ih_hcsabi'); return [a.keys, b.keys]; });
check('Sabi, every other talk: "Ask Tamsin."', r.flat().includes('l165d_sabi_down'), r);
r = await ev(() => LD.to('hc_court'));
check('the courtyard', r.room === 'hc_court', r);
r = await ev(() => ({ t: LD.talk('ih_hcfenn'), f: LD.flags(), trickle: LD.prop('l165d_trickle') }));
check('step 2: Old Fennet (the owner went down for ice; nobody but Tamsin now) (l165_hc2)', r.t.keys.includes('l165d_fenn_ice') && r.t.keys.includes('l165d_fenn_tamsin') && r.f.l165_hc2 === true, r);
check('chapter 4 (Kesh dry): no trickle in the fountain', r.trickle !== true, r);
r = await ev(() => { LD.to('hc_wbath'); return { room: game.room?.id, t: LD.talk('ih_hcmirra'), f: LD.flags() }; });
check('step 3: Tamsin rides the plate; something knocks; the water came up warm (l165_hc3)', r.room === 'hc_wbath' && r.t.keys.includes('l165d_tamsin_plate') && r.t.keys.includes('l165d_tamsin_knock') && r.f.l165_hc3 === true, r);
r = await ev(() => { LD.to('hc_court'); LD.to('hc_mbath'); return { room: game.room?.id, t: LD.talk('ih_hcdov'), f: LD.flags() }; });
check('step 4: Doval (it goes down, it comes up) (l165_hc4)', r.room === 'hc_mbath' && r.t.keys.includes('l165d_dov_plate') && r.f.l165_hc4 === true, r);
r = await ev(() => { window.SAID.length = 0; for (let i = 0; i < 300 && !window.SAID.includes('l165d_tw_knock'); i++) game.step(1 / 30); P.settle(); return window.SAID.slice(); });
check('the knocking under the plate (heard, and remarked once)', r.includes('l165d_tw_knock'), r);

// under the baths
const FARS = [];   // (FIGHT-1812c: how far from the picture's centre he and the tick went, per watch and per round)
r = await ev(() => { LD.to('hc_secret'); return LD.tick(); });
check('down the lift: under the baths, the tick wedged in the outflow, the basin warm', r.room === 'hc_secret' && r.B && r.state === 'lump' && r.shown && r.basin === true && r.strainer === false, r);
r = await ev(() => LD.watch(8));
check('standing by the lift\'s plate: it stays in its grate (it wakes only once he steps off the lift\'s corner)', r.seen.join() === 'lump' && r.hurt === 0, r);
r = await ev(() => { LD.go(-1.5, -6.0); return LD.watch(4); });
check('off the lift\'s corner: it comes out of the grate, and never stands in the lift\'s corner', r.seen.some((s) => ['guard', 'plant', 'charge', 'recover', 'home'].includes(s)) && r.rests === 0, r);
// FIGHT-1812c: as it comes out the room's view turns to frame the two of them: eased, never a cut (its focus moves under
// 0.45 m in a 1/30 s frame)
FARS.push(['out', r.far]);
check('as it comes out, the room\'s view eases to frame him and the tick (no cut: its focus under 0.45 m a frame)', r.jump < 0.45, r);
r = await ev(() => { for (let i = 0; i < 300 && game.story.l165d.B?.state !== 'guard'; i++) { game.hero.hp = game.hero.maxHp; game.step(1 / 30); } return LD.glance(); });
check('a ball on its shell glances: its strength unchanged', r.hp0 === 3 && r.hp === 3, r);
r = await ev(() => { LD.go(0.9, -2.5); return LD.watch(8); });
FARS.push(['foot', r.far]);
check('awake, and he back at the lift\'s foot: it never plants at him or hurts him there, and never stands in the corner', r.safeCharge === 0 && r.hurt === 0 && r.rests === 0 && r.seen.some((q) => q !== 'lump'), r);

// a round: pinned at the post, the clasp struck
let rounds = [], hit1 = null;
// (FIGHT-1812: the side hop as a player does it, a little early: just after its flash, well before the charge)
const OLD1812 = /fight1812=old/.test((process.env.QUERY || '') + (process.env.Q || '')), PIC = [0.8, 0.75];
const HOPK = OLD1812 ? 0.8 : 0.6;
for (let i = 0; i < 8 && !hit1; i++) { const q = await ev((k) => LD.round(undefined, k), HOPK); rounds.push({ how: q.how, st: q.st, hit: q.hit, aimAt: q.aimAt, frame: q.frame }); FARS.push(['round', q.far]); if (q.hit && q.hit.hp < q.hit.hp0) hit1 = q; }
check('a charge sidestepped at the channel: the current pins it at the post, and the ball on the clasp costs it a third', !!hit1 && hit1.hit.hp === 2, rounds);
const pins = rounds.map((q) => q.frame).filter(Boolean);
// (FIGHT-1812c, PLAY-1812b: "the channel and the pinned tick sit at the frame's bottom edge while Twinsen is top right")
const inPic = (f) => !!f?.tick && [f.hero, f.tick].every(([x, y]) => Math.abs(x) <= PIC[0] && Math.abs(y) <= PIC[1]);
r = await ev(() => { for (let i = 0; i < 90; i++) { game.hero.hp = game.hero.maxHp; game.step(1 / 30); } return LD.tick(); });
check('phase 2: two mites out of the outflow', r.mites === 2 && r.hp === 2, r);
// walked out mid-fight, and back
r = await ev(() => { LD.go(0.9, -2.6); const u = LD.to('hc_mbath'); return { u, t: LD.tick(), killed: game.killed.filter((k) => /^l165d/.test(k)) }; });
check('walked out mid-fight (the lift up): no tick, no mites left behind', r.u.room === 'hc_mbath' && !r.t.B && r.t.mites === 0 && r.killed.length === 0, r);
r = await ev(() => { LD.to('hc_secret'); return LD.tick(); });
check('back down: the tick in the grate again at full strength (nothing of the fight kept)', r.state === 'lump' && r.hp === 3 && r.mites === 0, r);

// a lost fight: the game's Game Over → Retry
r = await ev(() => { const h = game.hero; LD.go(-1.5, 2.0); h.clovers = 0; h.invuln = 0;
  for (let i = 0; i < 900 && game.state !== 'gameover'; i++) { if (game.state === 'play' && !h.dead) h.hp = Math.min(h.hp, 1); if (game.state === 'dialog') game.input.taps.add('KeyE'); game.step(1 / 30); }
  return { state: game.state, t: LD.tick() }; });
check('a lost fight: Game Over', r.state === 'gameover', r);
{ const reloaded = page.waitForEvent('load', { timeout: 300000 }); await page.click('#gameover [data-act="retry"]', { timeout: 60000 }); await reloaded; }
await reboot();
r = await ev(() => ({ t: LD.tick(), f: LD.flags(), hp: game.hero.hp, max: game.hero.maxHp }));
check('Retry: under the baths, the tick back in the grate at full strength, his life full, nothing beaten', r.t.room === 'hc_secret' && r.t.state === 'lump' && r.t.hp === 3 && r.hp === r.max && !r.f.l165_b_tick, r);

// the fight to its end
rounds = [];
let won = null;
for (let i = 0; i < 16 && !won; i++) { const q = await ev(() => LD.round()); rounds.push({ how: q.how, hit: q.hit, hp: q.hp, frame: q.frame }); FARS.push(['round', q.far]); pins.push(q.frame); if (q.f.l165_b_tick) won = q; }
check('three charges into the channel, three blows on the clasp: beaten (l165_b_tick, l165_hc5 = 1)', !!won && won.f.l165_hc5 === 1, rounds);
if (!OLD1812) check('FIGHT-1812c: at every pin he and the pinned tick are both well inside the picture (the room\'s view frames the two)', pins.filter(Boolean).length >= 4 && pins.filter(Boolean).every(inPic), pins.filter(Boolean));
else console.log('(?fight1812=old: the pins in the picture, for the record)', JSON.stringify(pins));
// FIGHT-1812c (PLAY-1812b: the tick off the frame's edge while it rose and walked home, him at the channel): through
// every watch and round, from its waking on, the tick never past 0.95 of the half-frame and he never past 0.9
const inFrame = ([, f]) => !!f && f.tick[0] <= 0.95 && f.tick[1] <= 0.95 && f.hero[0] <= 0.9 && f.hero[1] <= 0.9;
if (!OLD1812) check('FIGHT-1812c: from its waking to the last round the tick and he stay in the picture (the tick within 0.95 of the half-frame, he within 0.9)', FARS.length >= 6 && FARS.every(inFrame), FARS.filter((q) => !inFrame(q)).concat([['n', FARS.length]]));
else console.log('(?fight1812=old: the farthest from the centre per watch and round, for the record)', JSON.stringify(FARS), 'out of frame:', FARS.filter((q) => !inFrame(q)).length);
r = await ev(() => { for (let i = 0; i < 150; i++) { if (game.state === 'dialog') game.input.taps.add('KeyE'); game.step(1 / 30); } P.settle(); return { t: LD.tick(), killed: game.killed.filter((k) => /^l165d/.test(k)), bar: game.story.l165d._bar ?? null }; });
check('after: the tick gone down the channel, no mites, the basin running (its warm tint gone), the strainer on the post, no boss bar', !r.t.B && !r.t.shown && r.t.mites === 0 && r.t.basin === false && r.t.strainer === true && r.killed.length === 0 && r.bar === null, r);
r = await ev(() => { LD.to('hc_mbath'); LD.to('hc_secret'); return LD.tick(); });
check('under the baths again: no tick, the basin still running', r.room === 'hc_secret' && !r.B && !r.shown && r.basin === false && r.strainer === true, r);

// the payoff
r = await ev(() => { LD.to('hc_mbath'); const d = LD.talk('ih_hcdov'); const d2 = LD.talk('ih_hcdov'); LD.to('hc_court'); LD.to('hc_wbath'); const t1 = LD.talk('ih_hcmirra'), t2 = LD.talk('ih_hcmirra'); return { d: [...d.keys, ...d2.keys], t: [...t1.keys, ...t2.keys] }; });
check('after: Doval hears himself oil things; Tamsin\'s bucket comes up cold', r.d.includes('l165d_dov_quiet') && r.t.some((k) => /^l165d_tamsin_(cold|teeth)$/.test(k)), r);
r = await ev(() => { LD.to('hc_court'); LD.to('ih_hacienda'); const a = LD.talk('ih_hacowner'); return { room: game.room?.id, a, f: LD.flags() }; });
check('the owner: "The cistern\'s running", 10 kashes for the repair (l165_hc5 = 2)', r.room === 'ih_hacienda' && r.a.keys.includes('l165d_owner_down') && r.a.coins === 10 && r.f.l165_hc5 === 2, r);
r = await ev(() => { const h = game.hero; h.hp = Math.max(1, h.maxHp - 6); const hp0 = h.hp; const a = LD.talk('ih_hacowner'); const hp1 = h.hp; h.hp = Math.max(1, h.maxHp - 6); const hp2 = h.hp; const b = LD.talk('ih_hacowner'); return { a: a.keys, b: b.keys, gain1: hp1 - hp0, gain2: h.hp - hp2, paid: a.coins + b.coins }; });
check('a cold drink at the counter gives a little life back, once per visit', r.a.includes('l165d_owner_drink') && r.gain1 > 0 && !r.b.includes('l165d_owner_drink') && r.gain2 === 0 && r.paid === 0, r);
r = await ev(() => { game.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); return { f: Object.fromEntries(Object.entries(s.flags).filter(([k]) => /^l165_(hc|b_tick)/.test(k))), killed: (s.killed || []).filter((k) => /l165d/.test(k)) }; });
check('the save holds only l165_hc1..5 and l165_b_tick of it (no mite in its beaten list)', Object.keys(r.f).sort().join() === 'l165_b_tick,l165_hc1,l165_hc2,l165_hc3,l165_hc4,l165_hc5' && r.killed.length === 0, r);
// Kesh's "after": the fountain trickles
r = await ev(() => { game.flags.c5_vent = true; game.story.applyFlags?.(); LD.to('hc_court'); return { k: game.story.kesh.phase(), trickle: LD.prop('l165d_trickle'), f: LD.talk('ih_hcfenn'), f2: LD.talk('ih_hcfenn') }; });
check('Kesh\'s "after": the courtyard fountain trickles, and Fennet sweeps round it', r.k === 'after' && r.trickle === true && [...r.f.keys, ...r.f2.keys].includes('l165d_fenn_trickle'), r);
const tolog = await ev(() => window.TOLOG); if (tolog.length) console.log('ways tried twice:', JSON.stringify(tolog));
await browser.close();

// ---------------------------------------------------------------- ?life165d=old
({ browser, page } = await launch());
await boot('&life165d=old');
await ev(CH1);
r = await ev(CH);
r = await ev(() => ({ chapter: game.story.cur?.key, on: game.story.l165d.on, a: game.story.l165.on }));
check('?life165d=old: chapter 4, the Hacienda quest off (phase A on)', r.chapter === 'dig' && !r.on && r.a, r);
r = await ev(() => { LD.enter('ih_hacienda', 'desert'); return LD.talk('ih_hctomas'); });
check('?life165d=old: Tomas has only his own lines', r.r === 'talked' && !r.keys.some((k) => /^l165d_/.test(k)), r);
r = await ev(() => LD.loadInside('hc_secret'));
check('?life165d=old: a save made under the baths loads on its floor, no tick, and the lift takes him up', r.room === 'hc_secret' && r.on && !r.tick && r.out === 'hc_mbath', r);
await browser.close();

// ---------------------------------------------------------------- ?life165=old (all of LIFE-165 off: this too)
({ browser, page } = await launch());
await boot('&life165=old');
await ev(CH1);
await ev(CH);
r = await ev(() => { LD.enter('ih_hacienda', 'desert'); return { chapter: game.story.cur?.key, on: game.story.l165d.on, t: LD.talk('ih_hctomas') }; });
check('?life165=old: chapter 4, the Hacienda quest off too; Tomas has only his own lines', r.chapter === 'dig' && !r.on && !r.t.keys.some((k) => /^l165d_/.test(k)), r);
await browser.close();
done();

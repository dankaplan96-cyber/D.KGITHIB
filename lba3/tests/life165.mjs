// LIFE-165 phase A (src/game/story/life165.js, life165data.js): the enlarged rooms' people and their one thing to do.
// Short, by the game's own movement (the player harness steers with the keys). After chapter 2 (people162's way there):
//   - the new people (Pava in the Hacienda's courtyard, Marit in the Water Office, Orla in Hanna's lodging) and the
//     indoor selves (Tim and Lulu in Bersimon's tent) are there, on the room's floor, clear of its ways, and answer
//     with their own lines;
//   - a sample of the things: the Hacienda's notice and boot handed to Old Fennet (3 kashes, once), the tavern's
//     cabinet (6 kashes, once), the Water Office's model, Hanna's lodging's boots, a thin island home's look;
//   - the four Knartas homes are shut (no way in), and the flags are saved;
// then ?life165=old: none of it (no people, no things, the Knartas doors open as before).
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
// (people162's way to chapter 4, in two steps: the Water Office is Citadel's in the first, chapter 1's)
const CH1 = () => { const G = game; P.settle(); if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  if (G.story.cur?.key !== 'project') { G.story.nextChapter(); P.settle(); }
  return { chapter: G.story.cur?.key }; };
const CH = () => { const G = game; P.settle();
  if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
  Object.assign(G.flags, { c1_done: true });
  G.hero.hasBall = true; for (let i = 0; i < 3 && !G.story.cur?.toShell; i++) { G.story.nextChapter(); P.settle(); }
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  return { chapter: G.story.cur?.key, index: G.story.index }; };
const HELP = () => {
  const G = game, L = G.story.l165, r2 = (v) => +v.toFixed(2);
  // (the line keys our module speaks, whichever way: a conversation, one line, a read or a look)
  window.SAID = [];
  for (const k of ['chain', 'read', 'look']) { const f = L[k].bind(L); L[k] = (a, ...rest) => { window.SAID.push(...(k === 'chain' ? a.map((q) => q[1]) : a)); return f(a, ...rest); }; }
  const s1 = L.say1.bind(L); L.say1 = (n, key, d) => { window.SAID.push(key); return s1(n, key, d); };
  const onFloor = () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }); };
  window.LC = {
    outside: (rid, region) => {
      if (region !== 'citadel') G.regions?.ensure?.(region, 'test');
      const d = G.story.doors().find((q) => q.room === rid && (q.region || 'citadel') === region);
      if (!d) return { r: 'no door' };
      const free = (x, z) => { const y = G.physics.groundAt(x, z, 50); return !G.physics.blockedAt?.(x, z, y + 0.3, 0.4); };
      let at = null;
      for (const r of [2.6, 3.4, 2.0]) for (let i = 0; i < 8 && !at; i++) { const a = i * Math.PI / 4, x = d.x + Math.sin(a) * r, z = d.z + Math.cos(a) * r; if (free(x, z)) at = { x, z, a: a + Math.PI }; }
      if (!at) at = { x: d.x + 2.6, z: d.z, a: -Math.PI / 2 };
      if (region === 'citadel') { if (G.room) G.exitRoom(at, true, true); else P.go(at.x, at.z, { tol: 0.4 }); } else G.enterRoom(region, at, true);
      G.step(0.5); P.settle();
      return { r: 'out' };
    },
    enter: (rid, region) => { const o = LC.outside(rid, region); const e = P.enter(rid); return { o: o.r, r: e.r, room: G.room?.id, on: onFloor() }; },
    to: (id) => { const e = G.room.exits.find((x) => x.room === id); if (!e) return { r: 'no exit to ' + id }; const r = P.through(e.x, e.z); return { r: r.r, room: G.room?.id }; },
    // one of ours: present, in this room, on its floor, not in a piece, clear of its ways
    person: (id) => {
      const n = P.npc(id), R = G.room;
      if (!n) return { id, r: 'no such person' };
      const x = n.pos.x, z = n.pos.z, y = n.pos.y, ph = G.physics;
      const inside = (R.colliders || []).filter((c) => c.enabled !== false && c.top > y + 0.3 && (c.bottom ?? -Infinity) < y + 1.6 && ph._inside(c, x, z, 0.2)).length;
      const near = R.exits.filter((e) => Math.hypot(e.x - x, e.z - z) < 1.4).map((e) => e.room || e.to);
      return { id, present: !!n.present, room: P.sceneOf(x, z), here: R.id, at: [r2(x - R.center.x), r2(z - R.center.z)], floor: G.onRoomFloor(R, { x, z }), inside, near };
    },
    talk: (id) => { window.SAID.length = 0; const t = P.talk(id); P.settle(); return { r: t.r, keys: window.SAID.slice() }; },
    // (what the game offers here: our module's prompts, as the director asks for them)
    things: () => { const out = []; L.interactables((d, r, it) => out.push(it.id), () => 0); return out; },
    use: (id) => {
      const T = (L.thingsHere() || []).find((q) => q.id === id); if (!T) return { r: 'no thing ' + id };
      window.SAID.length = 0; const c0 = G.hero.coins; const u = P.use(T.x, T.z, { kind: 'l165' }); P.settle();
      return { r: u.r, kind: u.target?.kind, keys: window.SAID.slice(), coins: G.hero.coins - c0 };
    },
    flags: (ks) => Object.fromEntries(ks.map((k) => [k, G.flags[k] ?? null])),
    coins: (n) => { G.hero.coins = n; return n; },
    prop: (name) => { const o = G.room?.group?.getObjectByName('l165_' + name); return o ? o.visible : null; },
    // the cast's originals of the indoor selves: present (somewhere in the world) or not, and where
    originals: () => ['tim', 'lulu', 'arthur', 'ilka', 'fosse'].map((id) => { const n = P.npc(id); return { id, def: !!n, present: !!n?.present, where: n?.present ? P.sceneOf(n.pos.x, n.pos.z) : null }; }),
    // an old save made inside a room: it loads on the room's floor, and the room's door still lets him out
    load: (room) => {
      G.regions.ensure(room, 'test'); const c = G.regions.centreOf(room);
      G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = room; s.hero.x = c.x; s.hero.z = c.z; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s));
      G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
      const inRoom = G.room?.id, on = onFloor(), e = G.room?.exits?.[0];
      if (e) P.through(e.x, e.z);
      return { room: inRoom, on, out: G.room?.id ?? 'citadel' };
    },
  };
};
// (chapter 1 first, out of the house, the prologue done: the Water Office is Citadel's then; then on, people162's way)
const PRO = () => { game.step(0.2); P.settle(); const s = game.room?.searches?.[0]; if (s) P.use(s.x, s.z); const e = game.room?.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); game.flags.prologueDone = true; return { chapter: game.story.cur?.key }; };
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); const c = await ev(PRO); await ev(HELP); return c; };
const ok = (p, room) => p.present && p.room === room && p.here === room && p.floor && !p.inside && !p.near.length;

// ---------------------------------------------------------------- on
let r = await boot('');
check('chapter 1, out of the house', r.chapter === 'well', r);
r = await ev(CH1);
check('chapter 2 (project): the Water Office is Citadel\'s', r.chapter === 'project', r);
// the Water Office: Marit in the queue; the tower model's gauge
r = await ev(() => LC.enter('office', 'citadel'));
check('office: in by its door', r.room === 'office', r);
if (r.room === 'office') {
  r = await ev(() => LC.person('l165_marit'));
  check('office: Marit there, on the floor, clear of the ways', ok(r, 'office'), r);
  r = await ev(() => LC.talk('l165_marit'));
  check('office: Marit answers with her own line (before the water: dry)', r.r === 'talked' && r.keys[0] === 'l165_marit_dry', r);
  r = await ev(() => LC.use('model'));
  check('office: the model reads', r.r === 'used' && /^l165_model/.test(r.keys[0] || ''), r);
}

r = await ev(CH);
check('the chapter after the setup (project … observatory: the twins\' window)', ['zeelich', 'dig', 'steam', 'pass', 'observatory'].includes(r.chapter), r);
await ev(() => LC.coins(20));

// Bersimon's tent: Tim and Lulu at the rain-maker, a pair; the primer's page on the long table
r = await ev(() => LC.enter('wtent', 'citadel'));
check('wtent: in by its door', r.room === 'wtent', r);
if (r.room === 'wtent') {
  r = await ev(() => [LC.person('l165_tim'), LC.person('l165_lulu')]);
  check('wtent: Tim and Lulu (indoor selves) there, on the floor, clear of the ways', r.every((p) => ok(p, 'wtent')), r);
  r = await ev(() => LC.talk('l165_tim'));
  check('wtent: Tim answers, Lulu answers him', r.r === 'talked' && r.keys[0] === 'l165_tim_0' && r.keys[1] === 'l165_lulu_0', r);
  r = await ev(() => LC.talk('l165_lulu'));
  check('wtent: talked to Lulu first, Tim still sets it up', r.r === 'talked' && r.keys[0] === 'l165_tim_1' && r.keys[1] === 'l165_lulu_1', r);
  r = await ev(() => LC.use('page'));
  check('wtent: the primer page reads', r.r === 'used' && r.kind === 'l165' && /^l165_page/.test(r.keys[0] || ''), r);
  r = await ev(() => { const e = game.room.exits.find((x) => !x.room); P.through(e.x, e.z); P.settle(); return { room: game.room?.id ?? 'citadel', tim: !!P.npc('tim')?.present, lulu: !!P.npc('lulu')?.present, twins: !!(P.npc('l165_tim')?.present || P.npc('l165_lulu')?.present) }; });
  check('wtent: out again, Tim and Lulu are back in the street (one person, one place)', r.room === 'citadel' && r.tim && r.lulu && !r.twins, r);
  // (and out the other way: the trapdoor to the sewers, room to room)
  r = await ev(() => { LC.enter('wtent', 'citadel'); const R = game.room, t0 = !!P.npc('l165_tim')?.present; R.trap.setOpen(true); const e = R.exits.find((x) => x.room === 'sewer'); if (e) P.through(e.x, e.z); P.settle(); return { t0, room: game.room?.id ?? 'citadel', tim: !!P.npc('tim')?.present, lulu: !!P.npc('lulu')?.present, twins: !!(P.npc('l165_tim')?.present || P.npc('l165_lulu')?.present) }; });
  check('wtent: down the trapdoor instead, Tim and Lulu are given back too', r.t0 && r.room === 'sewer' && r.tim && r.lulu && !r.twins, r);
}

// Chez Luc: the bottle cabinet pays 6 kashes once
r = await ev(() => LC.enter('tavern', 'citadel'));
check('tavern: in by its door', r.room === 'tavern', r);
if (r.room === 'tavern') {
  const a = await ev(() => LC.use('cabinet')), b = await ev(() => LC.use('cabinet'));
  check('tavern: the cabinet kicked: 6 kashes, then nothing more', a.coins === 6 && b.coins === 0 && b.keys[0] === 'l165_cabinet_done', { a, b });
}

// the Hacienda: the notice, the boot, Old Fennet pays for it once; Pava in the courtyard
r = await ev(() => LC.enter('ih_hacienda', 'desert'));
check('ih_hacienda: in by its door', r.room === 'ih_hacienda', r);
if (r.room === 'ih_hacienda') {
  const p0 = await ev(() => LC.prop('boot'));
  r = await ev(() => [LC.use('notice'), LC.use('boot'), LC.flags(['l165_notice', 'l165_boot']), LC.prop('boot')]);
  check('ih_hacienda: the notice reads, the boot is taken (its prop shown, then gone)', p0 === true && r[0].keys[0] === 'l165_notice' && r[1].keys[0] === 'l165_boot_take' && r[2].l165_boot && r[3] === false, { p0, r });
  r = await ev(() => LC.to('hc_court'));
  check('hc_court: in from the bar', r.room === 'hc_court', r);
  if (r.room === 'hc_court') {
    r = await ev(() => LC.person('l165_pava'));
    check('hc_court: Pava there, on the floor, clear of the ways', ok(r, 'hc_court'), r);
    r = await ev(() => LC.talk('l165_pava'));
    check('hc_court: Pava answers with her own line', r.r === 'talked' && /^l165_pava_/.test(r.keys[0] || ''), r);
    const c0 = await ev(() => game.hero.coins);
    const a = await ev(() => LC.talk('ih_hcfenn')), c1 = await ev(() => game.hero.coins), b = await ev(() => LC.talk('ih_hcfenn')), c2 = await ev(() => game.hero.coins);
    check('hc_court: the boot to Old Fennet: 3 kashes, once', a.keys.includes('l165_fennet_boot1') && c1 - c0 === 3 && c2 === c1 && !b.keys.includes('l165_fennet_boot1'), { a, b, c0, c1, c2 });
  }
}

// Hanna's lodging: Orla on the second mat; Hesk's boots
r = await ev(() => LC.enter('ih_kesh_house4', 'desert'));
check('ih_kesh_house4: in by its door', r.room === 'ih_kesh_house4', r);
if (r.room === 'ih_kesh_house4') {
  r = await ev(() => LC.person('l165_orla'));
  check('ih_kesh_house4: Orla there, on the floor, clear of the ways', ok(r, 'ih_kesh_house4'), r);
  r = await ev(() => LC.talk('l165_orla'));
  check('ih_kesh_house4: Orla answers with her own line', r.r === 'talked' && /^l165_orla_/.test(r.keys[0] || ''), r);
  r = await ev(() => LC.use('boots'));
  check("ih_kesh_house4: Hesk's boots answer", r.r === 'used' && /^l165_boots/.test(r.keys[0] || ''), r);
}

// a thin room: Lumi's weaving room, the loom's spare screen
r = await ev(() => LC.enter('ih_kesh_house1', 'desert'));
check('ih_kesh_house1: in by its door', r.room === 'ih_kesh_house1', r);
if (r.room === 'ih_kesh_house1') {
  r = await ev(() => LC.use('thin'));
  check('ih_kesh_house1: its small meaning (the loom) answers', r.r === 'used' && /^l165_t_loom/.test(r.keys[0] || ''), r);
}

// the four Knartas homes: shut, with their signs; the flags saved
const KN = ['ih_knartas_25_m20', 'ih_knartas_36_m20', 'ih_knartas_16_24', 'ih_knartas_38_36'];
const knDoors = () => ev((ids) => { game.regions?.ensure?.('isle_knartas', 'test'); const ds = game.story.doors(); return { knartas: ds.filter((d) => d.region === 'isle_knartas').length, shut: ids.filter((id) => !ds.some((d) => d.room === id)) }; }, KN);
r = await knDoors();
check('Knartas: the four empty homes are shut (no way in), the others open', r.knartas > 0 && r.shut.length === 4, r);
// (the indoor selves' originals: where the cast has them in this chapter, for the report)
r = await ev(() => LC.originals());
console.log('  info  the indoor selves\' originals:', JSON.stringify(r));
r = await ev(() => LC.load('ih_knartas_25_m20'));
check('an old save made inside a now-shut Knartas home loads on its floor, and its door lets him out', r.room === 'ih_knartas_25_m20' && r.on && r.out === 'isle_knartas', r);
r = await ev(() => { game.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); return { boot: s.flags?.l165_bootDone, cabinet: s.flags?.l165_cabinet }; });
check('the flags are in the save', r.boot === true && r.cabinet === true, r);
await browser.close();

// ---------------------------------------------------------------- ?life165=old
({ browser, page } = await launch());
await boot('&life165=old');
await ev(CH1);
await ev(CH);
r = await ev(() => ({ on: game.story.l165.on, ours: game.npcs.filter((n) => /^l165_/.test(n.def.id)).map((n) => n.def.id) }));
check('?life165=old: the module is off and none of our people exist', r.on === false && !r.ours.length, r);
r = await ev(() => LC.enter('ih_hacienda', 'desert'));
r = await ev(() => ({ room: game.room?.id, things: LC.things().length }));
check('?life165=old: the Hacienda bar has no thing of ours', r.room === 'ih_hacienda' && r.things === 0, r);
r = await knDoors();
check('?life165=old: the Knartas homes open as before', r.knartas > 0 && r.shut.length === 0, r);
await browser.close();
done();

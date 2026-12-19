// FLASK-313 (PLAY-101 item 3; the user's decision 3.12): one heal pickup on the way from Irsa's bench and Baldino's
// workshop to Zeelich's depot, outside the fight (src/game/flask313.js). The game's "flask" restores magic; the heal
// pickup is the heart (+3 life), so a heart lies there. Automated runtime only (headless Chromium, SwiftShader,
// game.step): no human player.
//   1. chapter 3 on Zeelich: the heart is there once, on the street's ground, clear of every collider, 10+ m from the gate
//   2. standing on it 25 s in Normal: the depot's watch (two drones, the Grobo guard, the dog) stays calm
//   3. walked to by input from the workshop's door at full life: not taken (it waits); hurt, walked onto: +3 life, the id
//      kept in the save's `collected`
//   4. Save & quit → Continue: still taken (not there again), life as saved
//   5. an old save without the id, past the depot fight (the cylinder taken, the watch beaten): loads, the heart is there
//   6. `?flask313=old`: an old save standing at the depot's gate before the fight loads, and no heart lies there
// SHOTS=dir: flask.jpg (the heart on the street, the depot's gate behind), labelled on the picture.
// Run: SERVE=1 node tests/flask313.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const { check, done } = checker({ info: 'always' });
const SHOTS = process.env.SHOTS || null;
const { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const iso = (s) => console.log('ISO  ' + s);
const ID = 'zl-depot-heart', SAVE = 'lba3_save_v1';

const setup = () => ev((id) => {
  const G = game, CALM = new Set(['patrol', 'guard', 'home', 'search']);
  window.FQ = {
    heart: () => G.pickups.list.find((p) => p.id === id) || null,
    near: (x, z, r = 2) => G.pickups.list.filter((p) => p.type === 'heart' && Math.hypot(p.pos.x - x, p.pos.z - z) < r).length,
    hostile: () => G.enemies.filter((e) => e.def?.group === 'zdepot' && e.alive && e.present && !CALM.has(e.state)).map((e) => e.id + ':' + e.state),
    st: () => ({ room: G.room?.id, ch: G.flags.chapterKey, hp: G.hero.hp, max: G.hero.maxHp, at: [G.hero.pos.x, G.hero.pos.z].map((u) => +u.toFixed(2)), taken: G.collected.includes(id), heart: !!FQ.heart() }),
  };
}, ID);
const quitContinue = async (query = '?nocine') => {
  await ev(() => { P.release(); P.settle(); P.tap('Escape', 0.1); });
  const reloaded = page.waitForEvent('load', { timeout: 300000 });
  await page.click('#pause [data-act="quit"]', { timeout: 60000 });
  await reloaded;
  await open(page, query); await menu(page, 'continue'); await setup();
};

await open(page, '?nocine'); await menu(page, 'new');
iso('chapter 2 finished by flags (as tests/depot-corner.mjs): story.nextChapter() starts chapter 3 on Zeelich');
await ev(() => { P.settle(); Object.assign(game.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true }); game.hero.hasBall = true; game.story.nextChapter(); P.settle(); });
await setup();

// ---- 1. there, once, on the ground, clear
const s1 = await ev(() => {
  const G = game, p = FQ.heart(), PH = G.physics, D = G.rooms.zeelich.depot;
  if (!p) return { st: FQ.st() };
  const gy = PH.groundAt(p.pos.x, p.pos.z, 8), gate = { x: 2412, z: 9 };
  return { st: FQ.st(), type: p.type, where: p.where, at: [p.pos.x, p.pos.y, p.pos.z].map((u) => +u.toFixed(2)), gy: +gy.toFixed(2), count: G.pickups.list.filter((q) => q.id === p.id).length,
    overlap: +PH.overlapAt(p.pos.x, p.pos.z, gy, G.hero.radius + 0.1).toFixed(3), toGate: +Math.hypot(p.pos.x - gate.x, p.pos.z - gate.z).toFixed(1),
    inYard: p.pos.x > 2404 && p.pos.x < 2424 && p.pos.z > 9 && p.pos.z < 25.2, depot: [D.x, D.z] };
});
check('1. chapter 3 on Zeelich: one heart (id zl-depot-heart) on the street\'s ground, clear of colliders, outside the depot, 10+ m from its gate',
  s1.st.room === 'zeelich' && s1.type === 'heart' && s1.where === 'zeelich' && s1.count === 1 && Math.abs(s1.gy - 6) < 0.3 && s1.overlap === 0 && !s1.inYard && s1.toGate >= 10, s1);

// ---- 2. the watch does not see him there
const s2 = await ev(() => {
  const G = game, h = G.hero, p = FQ.heart(), seen = new Set();
  h.pos.set(p.pos.x, G.physics.groundAt(p.pos.x, p.pos.z, 8), p.pos.z - 1.2); h.angle = 0; h.vy = 0; h.onGround = true; h.setBehaviour?.('normal'); G.step(0.2);
  for (let t = 0; t < 25; t += 0.5) { G.step(0.5); for (const x of FQ.hostile()) seen.add(x); }
  return { hostile: [...seen], hp: h.hp, max: h.maxHp };
});
check('2. standing by it 25 s in Normal: the depot\'s watch stays calm (patrol/guard/home/search)', s2.hostile.length === 0 && s2.hp === s2.max, s2);

// ---- 3. walked to from the workshop's door: at full life it waits; hurt, it heals 3
const s3 = await ev(() => {
  const G = game, h = G.hero, Z = G.rooms.zeelich, d = Z.workshopDoor, p0 = FQ.heart();
  // (the doorstep: 2.5 m out from the door on its clear side, toward the street)
  const PH = G.physics, clear = (z) => PH.overlapAt(d.x, z, PH.groundAt(d.x, z, 8), h.radius + 0.05) === 0 && Math.abs(PH.groundAt(d.x, z, 8) - 6) < 0.3;
  const sz = [d.z - 2.5, d.z + 2.5].sort((a, b) => Math.abs(a) - Math.abs(b)).find(clear) ?? d.z - 2.5;
  h.pos.set(d.x, PH.groundAt(d.x, sz, 8), sz); h.angle = Math.PI / 2; h.vy = 0; h.onGround = true; G.step(0.3);
  const full = P.go(p0.pos.x, p0.pos.z, { tol: 0.3, fight: false, maxT: 60 });
  G.step(1);
  const afterFull = { r: full.r, hp: h.hp, heart: !!FQ.heart(), taken: G.collected.includes(p0.id), door: [d.x, d.z].map((u) => +u.toFixed(1)), from: [d.x, sz].map((u) => +u.toFixed(1)), room: G.room?.id };
  h.pos.x -= 3; G.step(0.3);
  h.hp = h.maxHp - 5; const hp0 = h.hp;
  const p = FQ.heart(), hurt = p && P.go(p.pos.x, p.pos.z, { tol: 0.3, fight: false, maxT: 30 });
  G.step(0.5);
  return { afterFull, hurt: hurt?.r, hp0, hp: h.hp, heart: !!FQ.heart(), taken: G.collected.includes('zl-depot-heart'), hostile: FQ.hostile() };
});
check('3a. walked to by input from the workshop\'s door at full life: he gets there, the heart is not taken and stays', s3.afterFull.r === 'arrived' && s3.afterFull.heart && !s3.afterFull.taken, s3.afterFull);
check('3b. hurt (5 under the full bar) and walked onto it: +3 life, gone, its id in collected', s3.hp === s3.hp0 + 3 && !s3.heart && s3.taken, s3);
const hpSaved = await ev(() => { game.save(false); return game.hero.hp; });

// ---- 4. Save & quit → Continue
await quitContinue();
const s4 = await ev(() => { P.settle(); return { ...FQ.st(), near: FQ.near(2401.5, 3.3) }; });
check('4. Save & quit → Continue: on Zeelich, the heart not there again, its id kept, life as saved', s4.room === 'zeelich' && s4.taken && !s4.heart && s4.near === 0 && s4.hp === hpSaved, { hpSaved, ...s4 });

// ---- 5. an old save without the id, past the depot fight
iso('an old save: this game\'s snapshot without the id, the cylinder and the plan taken (c2_cyl, c2_planBack), the depot\'s watch in killed, Twinsen at the gate (2414.95, 9.52); written into storage');
await ev(({ ID, SAVE }) => {
  const s = game.snapshot(); s.room = 'zeelich'; s.hero.x = 2414.95; s.hero.z = 9.52;
  s.collected = s.collected.filter((c) => c !== ID); Object.assign(s.flags, { c2_cyl: true, c2_planBack: true });
  s.killed = [...new Set([...(s.killed || []), 'zdrone1', 'zdrone2', 'zguard1', 'zgdog1'])];
  localStorage.setItem(SAVE, JSON.stringify(s));
}, { ID, SAVE });
await open(page, '?nocine'); await menu(page, 'continue'); await setup();
const s5 = await ev(() => { P.settle(); const G = game; return { ...FQ.st(), cyl: !!G.flags.c2_cyl, watch: G.enemies.filter((e) => e.def?.group === 'zdepot' && e.alive && e.present).length, obj: G.hud?.objText?.() ?? null }; });
check('5. an old save without the id, past the depot fight: Continue on Zeelich by the gate, the cylinder kept, the heart there to take later', s5.room === 'zeelich' && s5.cyl && !s5.taken && s5.heart && Math.hypot(s5.at[0] - 2414.95, s5.at[1] - 9.52) < 3, s5);

// ---- SHOTS: the heart in place (before the old switch's run)
if (SHOTS) {
  fs.mkdirSync(SHOTS, { recursive: true });
  // (Twinsen 2.4 m past the heart toward the spur, facing it: the heart nearer the camera than he is and to one side)
  const sv = await ev(() => {
    const G = game, h = G.hero, p = FQ.heart(), sx = p.pos.x + 2.4, sz = p.pos.z;
    h.pos.set(sx, G.physics.groundAt(sx, sz, 8), sz); h.angle = Math.PI / 3; h.vy = 0; G.step(0.2);
    G.camRig.snap?.(); G.step(1.5);
    const ndc = (v) => { const q = v.clone().project(G.camera); return [+q.x.toFixed(2), +q.y.toFixed(2)]; };
    const a = ndc(p.pos), b = ndc(h.pos.clone().setY(h.pos.y + 1));
    const el = document.createElement('div'); el.id = 'flask313-label';
    el.textContent = 'FLASK-313: the heart on the way to the depot (2401.5, 3.3) - automated runtime only (SwiftShader)';
    Object.assign(el.style, { position: 'fixed', left: '8px', bottom: '8px', zIndex: 99999, font: '14px sans-serif', color: '#fff', background: 'rgba(0,0,0,0.6)', padding: '4px 8px' });
    document.body.appendChild(el); G.renderer.render?.();
    return { heart: a, hero: b, apart: +Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(2) };
  });
  console.log('SHOT flask.jpg: the heart and Twinsen on screen (NDC)', JSON.stringify(sv));
  await page.screenshot({ path: path.join(SHOTS, 'flask.jpg'), type: 'jpeg', quality: 85, timeout: 300000 });
  await ev(() => document.getElementById('flask313-label')?.remove());
}

// ---- 6. ?flask313=old: an old save at the gate before the fight
iso('an old save: this game\'s snapshot without the id and before the depot (no c2_cyl, the watch alive), Twinsen at the gate; loaded with ?flask313=old');
await ev(({ ID, SAVE }) => {
  const s = game.snapshot(); s.room = 'zeelich'; s.hero.x = 2414.95; s.hero.z = 9.52;
  s.collected = s.collected.filter((c) => c !== ID); delete s.flags.c2_cyl; delete s.flags.c2_planBack;
  s.killed = (s.killed || []).filter((k) => !['zdrone1', 'zdrone2', 'zguard1', 'zgdog1'].includes(k));
  localStorage.setItem(SAVE, JSON.stringify(s));
}, { ID, SAVE });
await open(page, '?nocine&flask313=old'); await menu(page, 'continue'); await setup();
const s6 = await ev(() => { P.settle(); const G = game; G.step(2); return { ...FQ.st(), near: FQ.near(2401.5, 3.3, 3), watch: G.enemies.filter((e) => e.def?.group === 'zdepot' && e.alive && e.present).length }; });
check('6. ?flask313=old: an old save at the depot\'s gate before the fight loads on Zeelich with the watch there, and no heart lies on the way', s6.room === 'zeelich' && !s6.heart && s6.near === 0 && s6.watch >= 3, s6);

done();
await browser.close();

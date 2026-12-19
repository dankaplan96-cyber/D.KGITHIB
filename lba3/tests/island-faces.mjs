// ISLAND-FACES (registry row 353; after row 349 ONDINE-FACE, the owner: the same fix wherever else it applies): Principal
// Island's three other people of their own whose models predated CHARS-175's rows, staged where they stand in chapter 17
// (the staged fixture staged-c17-mid, loaded by Continue):
//   Merrow (p68_merrow, look p68Merrow, a Rabbibunny)  the Library (p68_library), his spot
//   Corvel (p68_corvel, look p68Corvel, a Rabbibunny)  the ferry pier's head, his first stop (principal68s3.js cv_pier)
//   Pember (p68_pember, look p68Pember, a Grobo)       behind the tavern's counter (p68_tavern, the keeper's spot)
// Checks: the save loads to play; each wears his own model (the island's, not the sculpted stand-in) and, by default, the
// reworked one (<name>.json; the look's head, eyes, neck and height of row 353), with ?islandfaces=old the model before
// (<name>_f0.json) and the old look; the talk opens with each as the speaker. Pictures for the before/after sheet
// (tools/island-faces-sheet.py), no story change:
//   <TAG>-<who>-play.png  the game's own follow camera, Twinsen 3-4 m before him
//   <TAG>-<who>-talk.png  the game's talk camera, Twinsen before him, E pressed (his line on screen)
// QUERY=islandfaces=old TAG=old for the before pictures. OUT=<dir> (default /dev/shm/island-faces/: the pictures are not
// committed, only the sheet). Automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.OUT || '/dev/shm/island-faces/';
fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'new';
const { check, done } = checker({ info: 'always' });
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 960, height: 540, scale: 1 });
page.setDefaultTimeout(1800000);
const ev = (f, a) => page.evaluate(f, a);
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
await open(page, '?nocine');
await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(process.env.SAVE || 'staged-c17-mid'));
await open(page, '?nocine');
await page.click('[data-act="continue"]', { timeout: 60000 });
await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
await ev(() => { const G = game; G.testFreeze = true; P.settle(); G.step(0.5); P.settle(); });
// (the island's residents, Corvel and Pember among them, join once their models are in: principal68s3.js people())
await page.waitForFunction(() => { for (let i = 0; i < 4; i++) game.step(0.1); return ['p68_corvel', 'p68_pember', 'p68_merrow'].every((id) => game.npcs.some((n) => n.def.id === id)); }, null, { timeout: 300000, polling: 500 }).catch(() => {});

const WHO = [['merrow', 'p68_merrow', 'p68Merrow', 'p68_library'], ['corvel', 'p68_corvel', 'p68Corvel', 'p68'], ['pember', 'p68_pember', 'p68Pember', 'p68_tavern']];
const old = await ev(() => /islandfaces=old/.test(location.search));
// (which model each wears: the largest of his rig's meshes against the island's two files, by its vertex count and its
//  highest bind-pose point; the look's values and his scale as the game holds them)
const ident = async (id, look) => ev(async ({ id, look }) => {
  const G = game, n = G.npcs.find((x) => x.def.id === id), CH = await import('/src/game/characters.js');
  const f = async (s) => { const r = await fetch(`/assets/poly/${look}${s}.json`); const d = await r.json(); let y = -1e9; for (let i = 1; i < d.pos.length; i += 3) y = Math.max(y, d.pos[i]); return { n: d.pos.length / 3, top: +y.toFixed(4), tris: d.tris }; };
  const now = await f(''), was = await f('_f0');
  let big = null; n?.rig?.root.traverse((o) => { if (o.isMesh && (!big || o.geometry.attributes.position.count > big.geometry.attributes.position.count)) big = o; });
  let top = null, cnt = null;
  if (big) { const a = big.geometry.attributes.position; cnt = a.count; top = -1e9; for (let i = 0; i < a.count; i++) top = Math.max(top, a.getY(i)); top = +top.toFixed(4); }
  const L = CH.LOOKS[look];
  return { present: !!n?.present, face: n?.rig?.faceKind || (n ? 'sculpt' : 'absent'), scale: n ? +n.rig.root.scale.y.toFixed(3) : null, cnt, top, now, was,
    look: { headS: L.headS ?? 1, neckS: L.neckS ?? 1, eyeScale: L.eyeScale ?? 1, eyeS: L.eyeS ?? 1, legLen: L.legLen ?? null, height: L.height, bulk: L.bulk ?? 1, limbS: L.limbS ?? 1, girth: L.girth ?? 1 },
    room: G.room?.id ?? 'world', at: n ? [+n.pos.x.toFixed(2), +n.pos.y.toFixed(2), +n.pos.z.toFixed(2)] : null };
}, { id, look });
const NEW = { p68Merrow: { headS: 1.7, neckS: 1.45, eyeScale: 0.75, height: 0.84 }, p68Corvel: { headS: 1.7, neckS: 1.45, eyeScale: 0.75, height: 0.96 }, p68Pember: { eyeS: 1.5, legLen: 1, height: 1.15 } };
const OLD = { p68Merrow: { headS: 1, neckS: 1, eyeScale: 1, height: 0.84 }, p68Corvel: { headS: 1, neckS: 1, eyeScale: 1, height: 0.92 }, p68Pember: { eyeS: 1, legLen: null, height: 1 } };
const BODY = { p68Merrow: { bulk: 1, limbS: 1, girth: 1 }, p68Corvel: { bulk: 1.1, limbS: 1, girth: 1 }, p68Pember: { bulk: 1, limbS: 1, girth: 1 } };

const META = {};
const shoot = async (name, id) => {
  META[name] = await ev((id) => { document.querySelectorAll('#toast .toast').forEach((e) => e.remove());
    const G = game, n = G.npcs.find((x) => x.def.id === id), C = G.camera, V = C.position.constructor, W = innerWidth, H = innerHeight; if (!n?.rig) return null;
    C.updateMatrixWorld(); const hd = n.rig.j.head.getWorldPosition(new V()), s = n.rig.root.scale.y || 1, top = hd.clone().add(new V(0, 0.36 * s, 0)), chin = hd.clone().add(new V(0, -0.04 * s, 0));
    const px = (p) => { const q = p.clone().project(C); return [Math.round((q.x + 1) / 2 * W), Math.round((1 - q.y) / 2 * H)]; };
    const a = px(top), b = px(chin);
    return { head: [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)], headPx: Math.abs(b[1] - a[1]), scale: +s.toFixed(3), W, H }; }, id);
  await page.screenshot({ path: path.join(OUT, `${TAG}-${name}.png`) });
};
// (into his room, as the game does it; Corvel kept at his first stop on the pier while he is pictured)
const goTo = (room, id) => ev(({ room, id }) => {
  const G = game;
  if ((G.room?.id ?? 'p68') !== room) { G.regions.ensure(room, 'test'); if (room === 'p68') G.enterRoom('p68', null, true, true); else G.enterRoom(room, null, true, true); }
  G.story.refreshCast?.(); for (let i = 0; i < 30; i++) G.step(0.1);
  const n = G.npcs.find((x) => x.def.id === id);
  if (n && id === 'p68_corvel') { const s = n.def.rounds?.ord?.[0]; if (s) { n.pos.set(s.x, G.physics.groundAt(s.x, s.z, n.pos.y + 3), s.z); n.angle = s.a; } n.walkFrozen = true; for (let i = 0; i < 10; i++) G.step(0.1); }
  return { room: G.room?.id ?? 'p68', present: !!n?.present };
}, { room, id });
// (a place before him he can be talked to from: on the ground, the Talk prompt his; nearest first along his facing)
const spotBefore = (id) => ev((id) => {
  const G = game, h = G.hero, n = G.npcs.find((x) => x.def.id === id); if (!n) return null;
  const a0 = n.angle ?? 0;
  for (const d of [1.25, 1.5, 1.8, 2.1]) for (const da of [0, 0.35, -0.35, 0.7, -0.7]) {
    const a = a0 + da, x = n.pos.x + Math.sin(a) * d, z = n.pos.z + Math.cos(a) * d, y = G.physics.groundAt(x, z, n.pos.y + 1.5);
    if (!Number.isFinite(y) || Math.abs(y - n.pos.y) > 0.6 || G.physics.blockedAt?.(x, z, y + 0.3, 0.3)) continue;
    h.pos.set(x, y, z); h.angle = Math.atan2(n.pos.x - x, n.pos.z - z); h.vy = 0; h.onGround = true; G.step(0.05);
    const it = G.findInteractable(); if (it?.npc?.def?.id === id) return { x, z, d, da };
  }
  return null;
}, id);
const results = {};
for (const [who, id, look, room] of WHO) {
  const g = await goTo(room, id);
  const I = await ident(id, look);
  console.log('IDENT', who, JSON.stringify({ g, ...I }));
  results[who] = I;
  const want = old ? OLD[look] : NEW[look];
  const lookOk = Object.entries(want).every(([k, v]) => I.look[k] === v) && Object.entries(BODY[look]).every(([k, v]) => I.look[k] === v);
  const file = old ? I.was : I.now, other = old ? I.now : I.was;
  const modelOk = I.face === look && I.cnt === file.n && Math.abs(I.top - file.top) < 1e-3 && (other.n !== file.n || Math.abs(other.top - file.top) > 5e-3);
  check(`${who}: present in ${room} and wearing his own model, ${old ? 'the one before row 353 (' + look + '_f0.json)' : 'the reworked one (' + look + '.json)'}`, g.present && modelOk, { g, face: I.face, cnt: I.cnt, top: I.top, file, other });
  check(`${who}: ${old ? 'the old look (?islandfaces=old)' : 'the head, eyes, neck and height of row 353'}, the body's fullness unchanged (bulk, limbS, girth), his scale the look's height`, lookOk && I.scale === want.height, { look: I.look, scale: I.scale, want });
  // the play view: the game's follow camera, Twinsen a few metres before him, facing him
  await ev((id) => { const G = game, h = G.hero, n = G.npcs.find((x) => x.def.id === id), a0 = n.angle ?? 0;
    for (const d of [3.6, 3.0, 2.5, 4.2]) for (const da of [0, 0.4, -0.4, 0.8, -0.8]) {
      const a = a0 + da, x = n.pos.x + Math.sin(a) * d, z = n.pos.z + Math.cos(a) * d, y = G.physics.groundAt(x, z, n.pos.y + 1.5);
      if (!Number.isFinite(y) || Math.abs(y - n.pos.y) > 0.8 || G.physics.blockedAt?.(x, z, y + 0.3, 0.3)) continue;
      h.pos.set(x, y, z); h.angle = Math.atan2(n.pos.x - x, n.pos.z - z); h.vy = 0; h.onGround = true; h.resetMotion?.(); G.camRig.snap?.();
      for (let i = 0; i < 12; i++) G.step(0.25); for (let i = 0; i < 20; i++) G.frame(1 / 30, false); G.frame(1 / 30, true); return;
    } }, id);
  await shoot(`${who}-play`, id);
  // the talk
  const sp = await spotBefore(id);
  const t = await ev((id) => { const G = game, n = G.npcs.find((x) => x.def.id === id); G.camRig.snap?.(); for (let i = 0; i < 6; i++) G.step(0.05);
    const it = G.findInteractable(); P.tap('KeyE', 0.1); for (let i = 0; i < 45; i++) G.step(1 / 30); for (let i = 0; i < 8; i++) G.frame(1 / 30, false); G.frame(1 / 30, true);
    return { it: it ? { kind: it.kind, id: it.npc?.def?.id } : null, state: G.state, speaker: G.speaker?.def?.id ?? null, near: n ? +Math.hypot(G.hero.pos.x - n.pos.x, G.hero.pos.z - n.pos.z).toFixed(2) : null }; }, id);
  console.log('TALK', who, JSON.stringify({ sp, ...t }));
  await shoot(`${who}-talk`, id);
  check(`${who}: the talk opens with him (E before him, the dialogue on)`, !!sp && t.state === 'dialog' && t.it?.id === id, { sp, t });
  await ev((id) => { for (let i = 0; i < 40 && game.state !== 'play'; i++) { P.tap('KeyE', 0.1); for (let k = 0; k < 6; k++) game.step(0.05); } for (let i = 0; i < 20; i++) game.step(0.05);
    const n = game.npcs.find((x) => x.def.id === id); if (n) n.walkFrozen = false; }, id);
}
check('no page error', errs.length === 0, errs.slice(0, 3));
console.log('META', JSON.stringify(META));
fs.writeFileSync(path.join(OUT, `${TAG}-meta.json`), JSON.stringify(META, null, 1));
await browser.close();
done();

// ONDINE-FACE (registry row 349; the owner on the chapter-17 stall picture: "the girl's face is scary"): Ondine (p68_hessa,
// look p68Hessa) behind the built stall with Old Grumm, as the owner saw her, and talked to. One story state: the staged
// fixture staged-c17-mid (tests/ch1718-fixtures.mjs) loaded by Continue, the stall's after-state staged over it (built, stripes;
// no end yet). Pictures for the
// before/after sheet (tools/ondine-face-sheet.py), no story change:
//   <TAG>-play.png    the placed camera of tests/ch17restore.mjs's stall shot (high, from the front, at play distance)
//   <TAG>-follow.png  the game's own camera, Twinsen 3.4 m before the counter
//   <TAG>-talk.png    the game's talk camera, Twinsen before her at the counter, E pressed (her line on screen)
//   <TAG>-lio.png     her son Lio talked to the same way (the other p68 Quetch faces: the lookdev sheet)
// Checks: the save loads to play on the island, her model is the island's own (not the fallback look), the talk opens with
// her as the speaker; with ?ondineface=old her old model. QUERY=ondineface=old TAG=old for the before pictures.
// OUT=<dir> (default /dev/shm/ondine-face/: the pictures are not committed, only the sheet). Automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.OUT || '/dev/shm/ondine-face/';
fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'new';
const { check, done } = checker({ info: 'always' });
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 960, height: 540, scale: 1 });
page.setDefaultTimeout(1800000);
const ev = (f, a) => page.evaluate(f, a);
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
await open(page, Q);
await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(process.env.SAVE || 'staged-c17-mid'));
await open(page, Q);
await page.click('[data-act="continue"]', { timeout: 60000 });
await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
// (the stall's after-state as ch17restore leaves it once it is built: the list written, the stall by choice a, no survey
//  file yet and no end: Ondine and Grumm behind the counter; staged over the save's flags)
await ev((F) => { const G = game, S = G.story; G.testFreeze = true; P.settle(); G.step(0.5); P.settle(); Object.assign(G.flags, F); S.applyFlags(); if (G.room) G.enterRoom('p68', null, true, true); for (let i = 0; i < 20; i++) G.step(0.05); S.refreshCast?.(); },
  { c17_wl_t: 13, c17_wl_done: true, c17_wl_by: 'isolt', c17_st_heard: true, c17_st_pick: 'a', c17_st_done: true });
await page.waitForFunction(() => game.npcs.some((n) => n.def.id === 'p68_hessa' && n.present) && game.scene.getObjectByName('rs17stallA'), null, { timeout: 300000 }).catch(() => {});
await ev(() => { for (let i = 0; i < 4; i++) { game.story.refreshCast?.(); P.settle(); for (let k = 0; k < 20; k++) game.step(0.25); } P.settle(); });
const st = await ev(async () => {
  const G = game, n = G.npcs.find((x) => x.def.id === 'p68_hessa'), S = G.regions.built('p68')?.p68?.stall17;
  const CH = await import('/src/game/characters.js');
  // (which body each of the island's people wears: a model's (its name) or the sculpted stand-in (none))
  const bodies = Object.fromEntries(['p68_guard', 'p68_lock', 'p68_merrow', 'p68_hessa', 'p68_lio', 'p68_edrin', 'p68_corvel', 'p68_pember'].map((id) => { const m = G.npcs.find((x) => x.def.id === id); return [id, m ? (m.rig?.faceKind || 'sculpt') : 'absent']; }));
  return { state: G.state, room: G.room?.id ?? 'world', face: n?.rig?.faceKind || 'sculpt', fresh: CH.createCharacter('p68Hessa').faceKind || 'sculpt', bodies, present: !!n?.present, at: n ? [+n.pos.x.toFixed(2), +n.pos.z.toFixed(2)] : null, height: n ? +n.rig.root.scale.y.toFixed(3) : null,
    site: S ? { x: S.site.x, y: S.site.y, z: S.site.z } : null, stall: S?.state, dSite: n && S ? +Math.hypot(n.pos.x - S.site.x, n.pos.z - S.site.z).toFixed(2) : null, old: /ondineface=old/.test(location.search) };
});
console.log('STATE', JSON.stringify(st));
check('the save loads to play on Principal Island, the stall built (after); Ondine behind it (within 2 m of it)', st.state === 'play' && st.site && st.stall?.a && st.dSite != null && st.dSite < 2, st);
if (st.old) check('?ondineface=old: she wears the sculpted stand-in, as before', st.face === 'sculpt', st);
else check('Ondine, Brannoc, Merrow and Lio wear their own models (p68*), not the sculpted stand-in', st.face === 'p68Hessa' && ['p68_lock', 'p68_merrow', 'p68_lio'].every((id) => /^p68/.test(st.bodies[id])), st);
const S = st.site;
// (each picture's record: where her head is on screen and how tall it is, px, for the sheet's crops; the frame's size)
const META = {};
const shoot = async (name, id = 'p68_hessa') => {
  META[name] = await ev((id) => { document.querySelectorAll('#toast .toast').forEach((e) => e.remove());
    const G = game, n = G.npcs.find((x) => x.def.id === id), C = G.camera, V = C.position.constructor, W = innerWidth, H = innerHeight; if (!n?.rig) return null;
    C.updateMatrixWorld(); const hd = n.rig.j.head.getWorldPosition(new V()), s = n.rig.root.scale.y || 1, top = hd.clone().add(new V(0, 0.32 * s, 0)), chin = hd.clone();
    const px = (p) => { const q = p.clone().project(C); return [Math.round((q.x + 1) / 2 * W), Math.round((1 - q.y) / 2 * H)]; };
    const a = px(top), b = px(chin), e = n.rig.j.eyes?.[0] ? px(n.rig.j.eyes[0].getWorldPosition(new V())) : null;
    return { head: [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)], headPx: Math.abs(b[1] - a[1]), eye: e, scale: +s.toFixed(3), W, H }; }, id);
  await page.screenshot({ path: path.join(OUT, `${TAG}-${name}.png`) });
};
// 1. the placed camera of ch17restore's stall shot (Twinsen to the side, out of the line of sight)
await ev((S) => { const G = game, h = G.hero; const y = G.physics.groundAt(S.x - 2.6, S.z - 2.6, S.y + 2.5); h.pos.set(S.x - 2.6, y, S.z - 2.6); h.angle = Math.atan2(2.6, 2.6); h.vy = 0; h.onGround = true; G.camRig.snap?.(); for (let i = 0; i < 8; i++) G.step(0.05);
  const C = G.camera; C.position.set(S.x + 2.2, S.y + 2.3, S.z - 6.2); C.lookAt(S.x, S.y + 0.8, S.z); C.fov = 55; C.updateProjectionMatrix(); C.updateMatrixWorld(); G.renderer.render(); }, S);
await shoot('play');
// 2. the game's follow camera, Twinsen before the counter facing it
await ev((S) => { const G = game, h = G.hero; const x = S.x - 0.3, z = S.z - 3.4; const y = G.physics.groundAt(x, z, S.y + 2.5); h.pos.set(x, y, z); h.angle = 0; h.vy = 0; h.onGround = true; h.resetMotion?.(); G.camRig.snap?.();
  for (let i = 0; i < 12; i++) G.step(0.25); for (let i = 0; i < 20; i++) G.frame(1 / 30, false); G.frame(1 / 30, true); }, S);
await shoot('follow');
// 3. the talk: Twinsen before her at the counter, E; the talk camera eased in
const talk = async (id, name, at = null) => {
  const r = await ev(({ id, at }) => { const G = game, h = G.hero, n = G.npcs.find((x) => x.def.id === id); const a = n.angle ?? 0; const x = at ? at.x : n.pos.x + Math.sin(a) * 1.25, z = at ? at.z : n.pos.z + Math.cos(a) * 1.25;
    const y = G.physics.groundAt(x, z, n.pos.y + 2); h.pos.set(x, y, z); h.angle = Math.atan2(n.pos.x - x, n.pos.z - z); h.vy = 0; h.onGround = true; G.camRig.snap?.(); for (let i = 0; i < 6; i++) G.step(0.05);
    const it = G.findInteractable(); P.tap('KeyE', 0.1); for (let i = 0; i < 45; i++) G.step(1 / 30); for (let i = 0; i < 8; i++) G.frame(1 / 30, false); G.frame(1 / 30, true);
    return { it: it ? { kind: it.kind, id: it.npc?.def?.id } : null, state: G.state, speaker: G.speaker?.def?.id ?? null }; }, { id, at });
  console.log('TALK', id, JSON.stringify(r));
  await shoot(name, id);
  await ev(() => { for (let i = 0; i < 30 && game.state === 'dialog'; i++) { P.tap('KeyE', 0.1); for (let k = 0; k < 6; k++) game.step(0.05); } for (let i = 0; i < 20; i++) game.step(0.05); });
  return r;
};
// (behind the counter: Twinsen pressed against its front, before her: CH17-COUNTER keeps the prompt there)
const t1 = await talk('p68_hessa', 'talk', { x: st.at[0], z: S.z - 0.85 });
check('the talk with Ondine opens with her as the speaker', t1.state === 'dialog' && t1.it?.id === 'p68_hessa', t1);
const lio = await ev(() => { const n = game.npcs.find((x) => x.def.id === 'p68_lio'); return n?.present ? { at: [+n.pos.x.toFixed(1), +n.pos.z.toFixed(1)], face: n.rig?.faceKind } : null; });
console.log('LIO', JSON.stringify(lio));
if (lio) await talk('p68_lio', 'lio');
console.log('META', JSON.stringify(META));
fs.writeFileSync(path.join(OUT, `${TAG}-meta.json`), JSON.stringify(META, null, 1));
await browser.close();
done();

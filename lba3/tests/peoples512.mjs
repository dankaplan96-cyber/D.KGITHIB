// PEOPLES-512 (src/game/peoples512.js): a few residents of the other planet's peoples on Twinsun and on Zeelich.
//   A  every other person's look and dress is the same as with ?peoples512=old (DRESS-1 numbered from the cast as it was)
//   B  each recast resident is built in its new look (the rig's look name), and speaks with its new people's voice
//   C  the same number of people, the same ids
// SHOTS=<dir>: each recast resident pictured where it stands (chapter 5's save: Zeelich's street lived in)
// Evidence wording: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const { check, done } = checker();
const FX = JSON.parse(fs.readFileSync('tests/fixtures/campaign/base-07.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
async function cast(q) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  await page.addInitScript((v) => localStorage.setItem('lba3_save_v1', v), FX);
  await open(page, '?nocine' + (q ? '&' + q : ''));
  const out = await page.evaluate(async () => {
    const G = game, P5 = await import('/src/game/peoples512.js'), V = await import('/src/engine/voice.js');
    G.testFreeze = false; G.startContinue();
    const t0 = performance.now(); while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) await new Promise((r) => setTimeout(r, 200));
    G.testFreeze = true;
    const defs = G.story.npcDefs().map((d) => ({ id: d.id, char: d.char, dress: d.dress }));
    const ids = P5.recastIds(), voice = Object.fromEntries(ids.map((id) => [id, V.voiceFor('n_' + id)?.race]));
    return { defs, ids, voice };
  });
  return { browser, page, ...out };
}
const A = await cast('peoples512=old'); await A.browser.close();
const B = await cast('');
const old = new Map(A.defs.map((d) => [d.id, d])), ids = new Set(B.ids);
const changed = B.defs.filter((d) => !ids.has(d.id) && old.has(d.id) && (old.get(d.id).char !== d.char || old.get(d.id).dress !== d.dress)).map((d) => `${d.id} ${old.get(d.id).char}/${old.get(d.id).dress} -> ${d.char}/${d.dress}`);
check('A every other person keeps their look and dress', !changed.length, changed.slice(0, 8));
const rec = B.defs.filter((d) => ids.has(d.id)).map((d) => ({ id: d.id, from: old.get(d.id)?.char, to: d.char, voice: B.voice[d.id] }));
const raceOf = { zbee1: 'bee', zbee2: 'bee', zmole1_h: 'mole', zmole2_h: 'mole', ztri1: 'tri', ztri2: 'tri', sphero1: 'sphero', sphero2: 'sphero', farmerB_b: 'bunny', ilka: 'bunny', farmerC_b: 'grobo', arch1: 'arch', arch2: 'arch', arch3: 'arch', reed1: 'reed', reed2: 'reed', reed3: 'reed' };
const bad = rec.filter((r) => r.from === r.to || raceOf[r.to] !== r.voice);
check('B each recast resident in its new look, with its people\'s voice', rec.length === ids.size && !bad.length, { rec, bad });
check('C the same people (ids and number)', A.defs.length === B.defs.length && A.defs.every((d) => B.defs.some((x) => x.id === d.id)), { old: A.defs.length, now: B.defs.length });
console.log(JSON.stringify(rec));
if (process.env.SHOTS) {
  fs.mkdirSync(process.env.SHOTS, { recursive: true });
  for (const id of B.ids) {
    const r = await B.page.evaluate(async ({ id, at0 }) => {
      const G = game, d = G.story.npcDefs().find((x) => x.id === id);
      const area = G.regions.sceneOf(d.x, d.z);
      if (area !== 'citadel' && area !== G.room?.id) { G.regions.ensure(area, 'peoples512'); G.enterRoom(area, null, true, true); }
      else if (area === 'citadel' && G.room) G.exitRoom({ x: d.x, z: d.z + 3, a: Math.PI }, true, true);
      for (let k = 0; k < 20; k++) G.step(1 / 30);
      const n = G.npcs.find((x) => x.def.id === id);
      if (!n) return { id, err: 'not built' };
      const was = n.present;
      if (!n.present || at0.includes(id)) { n.placeAt({ x: d.x, z: d.z, a: d.angle ?? 0 }); n.setPresent(true); }   // (out of this chapter's round: shown at its own place for the picture)
      n.track = null; n.talking = true;
      const p = n.pos, a = n.angle;
      G.hero.pos.set(p.x + Math.sin(a) * 1.4, G.physics.groundAt(p.x + Math.sin(a) * 1.4, p.z + Math.cos(a) * 1.4, p.y + 1), p.z + Math.cos(a) * 1.4); G.hero.angle = a + Math.PI;
      G.talkers = new Set([n]); G.speaker = n; G.setState('dialog');
      for (let k = 0; k < 45; k++) G.step(1 / 30);
      document.querySelectorAll('#dialog, .dialog, #hud').forEach((e) => { e.style.visibility = 'hidden'; });
      G.renderer.render(); return { id, area, present: was, look: n.def.char };
    }, { id, at0: (process.env.AT0 || '').split(',') });
    await B.page.screenshot({ path: path.join(process.env.SHOTS, id + '.png') });
    await B.page.evaluate(() => { const G = game; G.talkers = new Set(); G.speaker = null; G.setState('play'); document.querySelectorAll('#dialog, .dialog, #hud').forEach((e) => { e.style.visibility = ''; }); });
    console.log('SHOT ' + JSON.stringify(r));
  }
}
await B.browser.close();
done();

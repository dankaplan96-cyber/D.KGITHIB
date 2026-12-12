// DESERT-POLISH-3 (from DESERT-POLISH-2's): same-spot captures over the whole of Desert Island (the open ground, ridges,
// shores and the coast items) at the play camera (Follow, the default), 1280×720. OUT=<dir under captures/desert-polish3>
// (default 'after'); QUERY=desertpolish3=old for the old build; CH=5: chapter 5 (the dig done). Captures for review; no verdict on looks.
// The hero is placed at each spot (a placement for a picture, not a route check: tests/desert-polish2.mjs walks).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../captures/desert-polish3/' + (process.env.OUT || 'after') + '/', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const { check } = checker();
const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
if (process.env.CH === '5') {
  // chapter 5 (steam): the campaign fixture base-07 (the dig behind us), by the title's Continue
  const v = JSON.parse(fs.readFileSync(fileURLToPath(new URL('./fixtures/campaign/base-07.save.json', import.meta.url)), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  await open(page, Q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, Q); await menu(page, 'continue');
  await ev(() => { P.settle(); game.camRig.setMode('follow'); });
} else {
  await open(page, Q); await menu(page, 'new');
  await ev(() => { const G = game; P.settle();
    Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
    G.hero.hasBall = true; G.story.nextChapter(); P.settle();
    Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
    G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle(); G.camRig.setMode('follow'); });
}
const spots = JSON.parse(fs.readFileSync(fileURLToPath(new URL('./' + (process.env.SPOTS || 'desert-polish3-spots.json'), import.meta.url)), 'utf8'));
const want = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
let n = 0;
for (const s of spots) {
  if (want && !want.has(s.name)) continue;
  const r = await ev(async (s) => { const G = game, h = G.hero;
    if (s.room) {
      if (G.room?.id !== s.room) P.enter(s.room); if (G.room?.id !== s.room) { G.regions?.ensure?.(s.room, 'shots'); G.enterRoom(s.room, null, true); for (let i = 0; i < 40 && G.trans; i++) G.step(0.05); }
      const R = G.room; const ox = s.rel === 'spawn' ? R.spawn.x : (R.origin?.x ?? 0), oz = s.rel === 'spawn' ? R.spawn.z : (R.origin?.z ?? 0);
      const x = s.abs ? s.x : ox + (s.x || 0), z = s.abs ? s.z : oz + (s.z || 0);
      h.pos.set(x, G.physics.groundAt(x, z, (h.pos.y || 0) + 6), z);
    } else {
      if (G.room?.id !== 'desert') { G.enterRoom('desert', { x: 3400 + s.x, z: s.z, a: s.a }, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); G.step(2.5); }
      const x = 3400 + s.x; h.pos.set(x, G.physics.groundAt(x, s.z, s.y ?? 40), s.z);
    }
    h.angle = s.a ?? 0; h.onGround = true; h.vy = 0; G.camRig.lba.init = false; if (G.camRig.ch) G.camRig.ch.init = false;
    G.step(1.4); G.renderer.render();
    return { room: G.room?.id, at: [+(h.pos.x - (s.room ? 0 : 3400)).toFixed(1), +h.pos.y.toFixed(2), +h.pos.z.toFixed(1)] };
  }, s);
  await page.screenshot({ path: path.join(OUT, s.name + '.png'), timeout: 180000 });
  console.log('SHOT', s.name, JSON.stringify(r)); n++;
}
check('captures written', n > 0, { n });
await browser.close();
done();

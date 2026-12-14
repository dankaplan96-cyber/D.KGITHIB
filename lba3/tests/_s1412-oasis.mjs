// SMALL-1412 probe (not committed): the oasis's water with and without the shadow read, under noon / golden / night / overcast
// skies: pictures of the same view each, and the water's pixels compared (new against old)
import { launch, open, menu } from './lib/boot.mjs';
import fs from 'node:fs';
const OUT = '/tmp/claude-0/s/888425856832/scratchpad/s1412/oasis/'; fs.mkdirSync(OUT, { recursive: true });
const SKIES = (process.env.SKIES || 'noon,golden,sunset,night').split(',');
for (const [tag, q] of [['new', ''], ['old', '&small1412=old']]) {
  const { browser, context, page } = await launch({ width: 960, height: 540 });
  await context.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, camera: 'follow' })); } catch {} });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await menu(page, 'new');
  await ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } Object.assign(G.flags, { prologueDone: true, intro: true }); P.settle(); });
  for (const sky of SKIES) for (const level of [1]) {
    const r = await ev(async ({ sky, level }) => {
      const G = game, h = G.hero, PH = G.physics;
      if (G.room?.id !== 'desert') { G.regions?.ensure?.('desert', 'oldwater'); G.enterRoom('desert', null, true, true); for (let i = 0; i < 60 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(0.1); } }
      G.room.oasis.setLevel(level);
      window.__ls.sky.pin(sky);
      const x = 3400 - 44.0, z = -5.5; h.pos.set(x, PH.groundAt(x, z, 40), z); h.angle = 2.74; h.vy = 0; h.onGround = true;
      G.state = 'play'; G.camRig.override = null; G.camRig.snap(); if (G.camRig.ch) G.camRig.ch.init = false;
      for (let i = 0; i < 12; i++) G.step(0.25); for (let i = 0; i < 20; i++) G.frame(1 / 30, false);
      // a held wide view over the water (old-water's 'wide': offset from the spot, looking at an offset)
      let pond = null; G.room.group.traverse((o) => { if (o.name === 'oasis pond') pond = o; });
      const c = G.camera, cx = pond.position.x + G.room.group.position.x, cz = pond.position.z + G.room.group.position.z;
      G.camRig.override = { pos: new c.position.constructor(h.pos.x - 3.0, h.pos.y + 8.0, h.pos.z + 7.0), look: new c.position.constructor(h.pos.x + 4, h.pos.y - 2.5, h.pos.z - 9.5) }; G.camRig.snap();
      for (let i = 0; i < 6; i++) G.frame(1 / 30, false); G.frame(1 / 30, true);
      const m = pond.material;
      return { sky, level, mat: m.type, lights: !!m.lights, defines: m.defines || null, recv: pond.receiveShadow, sun: +G.env?.sun?.intensity?.toFixed?.(2), pondAt: [+cx.toFixed(1), +cz.toFixed(1)] };
    }, { sky, level });
    await page.screenshot({ path: `${OUT}${tag}-${sky}.png` });
    console.log('OASIS', tag, JSON.stringify(r));
  }
  await browser.close();
}

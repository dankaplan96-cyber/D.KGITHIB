// POLY-RETRY (row 356; VISUAL-SPREAD.md item 5): a failed model request is asked for again, and what was built in the
// stand-in while it was missing is built again once it comes. Requests are failed on purpose by the browser's routing:
//   1. startup (preloadCharacters): Mira's model answers 503 twice → new: her model is loaded (createCharacter('mira')
//      wears it; every person in her look wears it); old: the stand-in
//   2. the Dino-Fly's harness and the ship's cabin (fetched with their modules): the first request fails → new: a flight's
//      Dino-Fly wears the harness, a journey's cabin is the round one; old: LBA2's tack, the square cabin
//   3. Zeelich's isles: every request fails until Zeelich is built (the old lathes stand), then the file is served →
//      new: the isles are built again in the new shapes, the old group gone; old: the lathes stay
//   4. Ballastra's on-demand cast (loadPolys): every request for docker1's model fails until the cast is built (Quill
//      and Hobb in the stand-in), then served → new: each is built again in the model (one body each in the scene, the
//      old one gone, same place); old: the stand-in stays
// SIDE=old|new|both (default both); old: ?polyretry=old. Automated runtime only (SwiftShader). SERVE=1 serves this checkout.
import { launch, open, menu, checker, optional } from './lib/boot.mjs';
import { BASE, ALL_STATES } from './lib/bpolish-states.mjs';

const { check, done } = checker({ info: 'always' });
const SIDES = process.env.SIDE === 'old' ? ['old'] : process.env.SIDE === 'new' ? ['new'] : ['old', 'new'];
optional(/assets\/poly\/(mira|zeelich_isles|dinofly_harness|shipcabin|docker1)\.json/, 'failed on purpose (POLY-RETRY): a flaky connection');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function run(side) {
  const L = await launch({ width: 960, height: 540 });
  const { browser, page, context } = L;
  page.setDefaultTimeout(1800000);
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  const gate = { isles: false, docker: false }, seen = {};
  const failN = { mira: 2, dinofly_harness: 1, shipcabin: 1 };
  await context.route(/assets\/poly\/(mira|zeelich_isles|dinofly_harness|shipcabin|docker1)\.json(\?.*)?$/, (route) => {
    const f = new URL(route.request().url()).pathname.split('/').pop().replace('.json', '');
    seen[f] = (seen[f] || 0) + 1;
    if (f in failN && seen[f] <= failN[f]) return f === 'mira' ? route.fulfill({ status: 503, body: '' }) : route.abort('failed');
    if (f === 'zeelich_isles' && !gate.isles) return route.abort('failed');
    if (f === 'docker1' && !gate.docker) return route.abort('failed');
    return route.fallback();
  });
  await context.addInitScript(() => { window.LBA_EN_ONLY = true; });
  await open(page, '?nocine' + (side === 'old' ? '&polyretry=old' : ''));
  await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 300000 });
  await page.evaluate(() => { game.testFreeze = true; P.settle(); });
  const tag = `[${side}]`;

  // 1. Mira's model at startup
  const m = await page.evaluate(async () => {
    const C = await import('/src/game/characters.js'), r = C.createCharacter('mira');
    const wearers = game.npcs.filter((n) => n.def.char === 'mira');
    return { kind: r.faceKind ?? null, standIn: r.standIn ?? null, wearers: wearers.map((n) => ({ id: n.def.id, kind: n.rig.faceKind ?? null })) };
  });
  console.log(`INFO ${tag} 1 mira:`, JSON.stringify(m), 'requests', seen.mira);
  if (side === 'new') check(`1 ${tag} Mira's model answered 503 twice at startup: asked again, loaded; every person in her look wears it`, m.kind === 'mira' && m.wearers.every((w) => w.kind === 'mira') && seen.mira >= 3, { m, req: seen.mira });
  else check(`1 ${tag} reproduces: Mira's model failed once at startup: the stand-in for the session`, !m.kind && seen.mira === 1, { m, req: seen.mira });

  // 2. the harness and the cabin, fetched with their modules (the first request failed)
  await wait(2500);
  const hc = await page.evaluate(async () => {
    const D = await import('/src/game/dinofly206.js'), S = await import('/src/game/shipcabin.js');
    const fl = D.FLYER.build(), cab = S.buildShipCabin(), shell = !!cab.group.getObjectByName('cabinShell'); cab.dispose?.();
    return { harness: !!fl?.userData?.M?.harness, round: shell };
  });
  console.log(`INFO ${tag} 2:`, JSON.stringify(hc), 'requests', seen.dinofly_harness, seen.shipcabin);
  if (side === 'new') check(`2 ${tag} the harness's and the cabin's first request failed: asked again; a flight wears the harness, a journey's cabin is the round one`, hc.harness && hc.round, { hc, req: [seen.dinofly_harness, seen.shipcabin] });
  else check(`2 ${tag} reproduces: one failed request: LBA2's tack and the square cabin`, !hc.harness && !hc.round, hc);

  // 3. Zeelich's isles: built while the file is not there, then the file served
  const z0 = await page.evaluate(async () => {
    const G = game; G.regions.ensure('zeelich', 'polyretry');
    for (let i = 0; i < 600 && !G.regions.built('zeelich'); i++) await new Promise((r) => setTimeout(r, 200));
    const g = G.regions.built('zeelich').group;
    return { isles: g.userData.isles ?? null, late: !!g.getObjectByName('isletsLate') };
  });
  gate.isles = true;
  let z1 = z0;
  for (let t = 0; t < 200 && (side === 'new' ? z1.isles !== 'new' : t < 25); t++) { await wait(1000); z1 = await page.evaluate(() => { const g = game.regions.built('zeelich').group; return { isles: g.userData.isles ?? null, late: !!g.getObjectByName('isletsLate') }; }); }
  console.log(`INFO ${tag} 3 isles:`, JSON.stringify({ z0, z1 }), 'requests', seen.zeelich_isles);
  check(`3 ${tag} Zeelich built while the isles' file failed: the old lathes`, z0.isles === 'old', z0);
  if (side === 'new') check(`3 ${tag} the file served later: the isles built again in the new shapes, the old ones gone`, z1.isles === 'new' && !z1.late, { z1, req: seen.zeelich_isles });
  else check(`3 ${tag} reproduces: the old lathes stay (no request again)`, z1.isles === 'old' && seen.zeelich_isles === 1, { z1, req: seen.zeelich_isles });

  // 4. Ballastra's cast: docker1 failing until they are built, then served (the story at its first step's end, as
  //    tests/lib/bpolish-states.mjs 'n1': the cast stands)
  await page.evaluate((F) => { const G = game, f = G.flags; Object.assign(f, F, { chapterKey: 'ballastra' }); delete f.exp_base; G.story.applyFlags(); G.step(0.2); P.settle(); }, { ...BASE, ...ALL_STATES.find(([n]) => n === 'n1')[2] });
  const b0 = await page.evaluate(async () => {
    const G = game; G.regions.ensure('ballastra', 'polyretry');
    for (let i = 0; i < 600 && !G.regions.built('ballastra'); i++) await new Promise((r) => setTimeout(r, 200));
    G.enterRoom('ballastra', null, true, true); G.story.refreshCast(); for (let i = 0; i < 20; i++) G.step(0.05);
    const t0 = performance.now();
    while (!G.npcs.some((n) => n.def.id === 'bl_quill') && performance.now() - t0 < 120000) { await new Promise((r) => setTimeout(r, 300)); G.step(0.05); }
    const q = G.npcs.filter((n) => n.def.char === 'docker1');
    window.__old = q.map((n) => n.rig.root);
    return q.map((n) => ({ id: n.def.id, kind: n.rig.faceKind ?? null, standIn: n.rig.standIn ?? null, p: [+n.pos.x.toFixed(2), +n.pos.z.toFixed(2)] }));
  });
  gate.docker = true;
  let b1 = null;
  for (let t = 0; t < 80; t++) {
    await wait(1000);
    b1 = await page.evaluate(() => {
      const G = game; G.step(0.1);
      const q = G.npcs.filter((n) => n.def.char === 'docker1');
      let roots = 0; G.scene.traverse((o) => { if (q.some((n) => o === n.rig.root) || (window.__old || []).includes(o)) roots++; });
      return { q: q.map((n) => ({ id: n.def.id, kind: n.rig.faceKind ?? null, standIn: n.rig.standIn ?? null, p: [+n.pos.x.toFixed(2), +n.pos.z.toFixed(2)], vis: n.rig.root.visible, present: n.present })), roots, oldGone: (window.__old || []).every((r) => !r.parent) };
    });
    if (side === 'new' ? b1.q.every((n) => n.kind === 'docker1') : t >= 25) break;
  }
  console.log(`INFO ${tag} 4 cast:`, JSON.stringify({ b0, b1 }), 'requests', seen.docker1);
  check(`4 ${tag} Ballastra's cast built while docker1's model failed: Quill and the others in it wear the stand-in`, b0.length > 0 && b0.every((n) => !n.kind), b0);
  if (side === 'new') check(`4 ${tag} the model served later: each built again in it, in the same place, one body each in the scene, the old one gone`, b1.q.length === b0.length && b1.q.every((n) => n.kind === 'docker1' && !n.standIn) && b1.oldGone && b1.roots === b1.q.length && b1.q.every((n, i) => Math.hypot(n.p[0] - b0[i].p[0], n.p[1] - b0[i].p[1]) < 1.0), { b1, req: seen.docker1 });
  else check(`4 ${tag} reproduces: the stand-in stays (one request)`, b1.q.every((n) => !n.kind) && seen.docker1 === 1, { b1, req: seen.docker1 });
  await browser.close();
}
for (const side of SIDES) await run(side);
done();

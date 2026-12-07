// CRAWL-322 (the user, 3.12: the Citadel's paving and coping joints crawl with every camera move; src/engine/crawl322.js):
// the parts' behaviour, each under its switch (QUERY=crawl322=old: v218's behaviour, checked the same way).
//   1. hold: adapt() fed frames over budget while the camera turns: the step it decides waits (the picture keeps its
//      factor) and is taken once the camera has been still for HOLD.settle; a camera that never stops gets it at
//      HOLD.max; a still camera gets it at once (as before). A held step is dropped by a preset change and never lands
//      under the preset's floor. Old: taken at once while turning.
//   2. sharp: the output pass's sharpening at 90 % and 85 % (SHARP_K of v218's; old: v218's 0.35 / 0.4)
//   3. calm / bias: the terrain's paving texture and Citadel's dressed stone have their own full mip chain (level 0 the
//      shared canvas itself), apart from the shared textures (which keep the driver's mips and fold into the texture arrays
//      as before); old: the shared textures themselves
//   4. the frame's draws, triangles and programs at the user's spot (Balanced, 85 %), printed for the old/new comparison
// Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const { browser, page, errs } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine'); await menu(page, 'new');
// (SHARP-613: Balanced no longer lowers its resolution, its floor is its base: the automatic resolution's hold and the
//  sharpening of a drop are checked on High, whose floor is 85 % too; QUERY=sharp613=old on Balanced, as before)
const SHARP613 = !/sharp613=old/.test(process.env.QUERY || '');
const r = await ev(async ([Q, Q2]) => {
  const G = game, R = G.renderer, C = window.__crawl322;
  if (G.settings.qualityAuto) G.settings.qualityAuto = false;
  G.settings.quality = Q; G.applySettings();
  G.exitRoom({ x: -45, z: 44, a: 0 }, true, true); G.state = 'play'; G.step(0.5);
  const { HOLD, sharpenFor } = await import(location.origin + '/src/engine/renderer.js');
  const cam = G.camera;
  let now = 500000;
  const feed = (ms, n, turn = 0) => { for (let i = 0; i < n; i++) { now += ms; if (turn) { cam.rotation.y += turn * ms / 1000; cam.updateMatrixWorld(true); } R.adapt(ms, now); } return R.dyn; };
  const out = { parts: C.parts, hold: HOLD, budgetWas: R.budgetMs };
  R.budgetMs = 1000 / 60;   // (the 60 Hz budget: the game's pace may have settled on 30 on a slow software renderer; no frame is run here to reset it)
  // (a) turning at 0.4 rad/s while the frames run at 30: the window's step is decided at frame 90
  R.setAutoRes(true); feed(33.3, 2);
  out.a90 = feed(33.3, 90, 0.4);               // the step decided while turning
  out.aTurn = feed(33.3, 30, 0.4);             // still turning, 1 s later
  out.aStill = feed(33.3, 3, 0);               // stopped, 0.1 s
  out.aSettled = feed(33.3, 12, 0);            // stopped, 0.5 s
  // (b) a camera that never stops: the step at HOLD.max
  R.setAutoRes(true); feed(33.3, 2, 0.4);
  out.b90 = feed(33.3, 90, 0.4); const t0 = now; let tTaken = null;
  for (let i = 0; i < 150 && tTaken === null; i++) { feed(33.3, 1, 0.4); if (R.dyn < 0.999) tTaken = now - t0; }
  out.bTakenAfterMs = tTaken === null ? null : Math.round(tTaken);
  // (c) a still camera: at once, as before
  R.setAutoRes(true); feed(33.3, 20, 0); out.c90 = feed(33.3, 90, 0);
  // (d) a held step, then a preset change: dropped; and a held step never under the floor
  R.setAutoRes(true); feed(33.3, 2, 0.4); feed(33.3, 90, 0.4); out.dPend = !!R._pend;
  G.settings.quality = Q2; G.applySettings(); out.dAfterPreset = { pend: !!R._pend, dyn: R.dyn };
  G.settings.quality = Q; G.applySettings();
  R.setAutoRes(true); R._pend = { dyn: 0.6, up: false, at: now }; feed(33.3, 12, 0); out.dFloor = { dyn: R.dyn, lo: R.minDyn() };
  // (2) the sharpening
  R.setAutoRes(true); R.setDyn(0.9); out.sharp90 = +R.output.uniforms.sharpen.value.toFixed(4); R.setDyn(0.85); out.sharp85 = +R.output.uniforms.sharpen.value.toFixed(4);
  R.setDyn(1); out.sharp100 = R.output.uniforms.sharpen.value;
  // (3) the far textures
  const { textures } = await import(location.origin + '/src/engine/textures.js');
  const T = textures();
  // (the terrain material's cobble: its uniforms live in its onBeforeCompile closure; the program's uniform cache has them)
  const props = R.renderer.properties; let tc = null;
  G.scene.traverse((o) => { if (tc) return; const m = o.material; if (!m || Array.isArray(m)) return; const u = props.get(m)?.uniforms; if (u?.tCobble) tc = u.tCobble.value; });
  out.cobble = tc ? { shared: tc === T.cobble, sameCanvas: tc.source === T.cobble.source, mips: tc.mipmaps?.length ?? 0, gen: tc.generateMipmaps, sharedGen: T.cobble.generateMipmaps, sharedMips: T.cobble.mipmaps?.length ?? 0, w: tc.image?.width } : null;
  // (the copings of Citadel's flat town: island.js tm('stone') — its mesh 'flat-town'; other builders' stone, with their
  //  own materials, keep the shared texture)
  let st = null; G.scene.traverse((o) => { if (st || (o.name || o.parent?.name) !== 'flat-town') return; const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) if (m?.map && m.map.source === T.stone.source && m.normalMap) st = m.map; });
  out.stone = st ? { shared: st === T.stone, mips: st.mipmaps?.length ?? 0, gen: st.generateMipmaps } : null;
  out.made = C.made;
  // (4) the frame's cost at the user's spot
  const H = G.hero; H.pos.set(-45, G.physics.groundAt(-45, 44, 60), 44); H.prevPos.copy(H.pos); H.angle = Math.PI / 2; H.resetMotion?.(); G.camRig?.snap?.();
  for (let t = 0; t < 2.5; t += 0.05) G.step(0.05);
  for (const n of G.npcs) if (n.rig?.root) n.rig.root.visible = false;
  R.setDyn(0.85); const I = R.renderer.info; I.reset(); R.render();
  out.cost = { calls: I.render.calls, tris: I.render.triangles, programs: I.programs.length, textures: I.memory.textures, passes: R.composer.passes.filter((p) => p.enabled).length };
  return out;
}, SHARP613 ? ['high', 'balanced'] : ['balanced', 'high']);
console.log(JSON.stringify(r));
const on = (p) => r.parts.includes(p);
if (on('hold')) {
  check('hold: a step decided while the camera turns waits (the factor stays 1)', r.a90 === 1 && r.aTurn === 1, r);
  check('hold: taken once the camera has been still for HOLD.settle (0.9)', r.aStill === 1 && Math.abs(r.aSettled - 0.9) < 1e-6, r);
  check('hold: a camera that never stops gets the step at HOLD.max', r.b90 === 1 && r.bTakenAfterMs !== null && r.bTakenAfterMs >= r.hold.max - 40 && r.bTakenAfterMs <= r.hold.max + 100, r);
  check('hold: a still camera gets the step at once (as before)', Math.abs(r.c90 - 0.9) < 1e-6, r);
  check('hold: a held step is dropped by a preset change, and never lands under the floor', r.dPend && !r.dAfterPreset.pend && r.dFloor.dyn >= r.dFloor.lo - 1e-6, r);
} else {
  check('old: the step is taken at once while the camera turns (v218)', Math.abs(r.a90 - 0.9) < 1e-6 && Math.abs(r.c90 - 0.9) < 1e-6, r);
}
const k = on('sharp') ? 0.4 : 1;
check(`sharpening at 90 % / 85 %: ${on('sharp') ? 'SHARP_K (0.4) of v218\'s' : 'v218\'s'} (${(0.35 * k).toFixed(2)} / ${(0.4 * k).toFixed(2)}), none at 100 %`, Math.abs(r.sharp90 - 0.35 * k) < 1e-3 && Math.abs(r.sharp85 - 0.4 * k) < 1e-3 && r.sharp100 === 0, r);
if (on('calm') || on('bias')) {
  check('the terrain\'s paving: its own texture over the same canvas, a full mip chain (10 levels for 512 px), the shared texture untouched', r.cobble && !r.cobble.shared && r.cobble.sameCanvas && r.cobble.mips === Math.log2(r.cobble.w) + 1 && r.cobble.gen === false && r.cobble.sharedGen === true && r.cobble.sharedMips === 0, r.cobble);
  check('Citadel\'s flat-town copings (island.js dressed stone, normal-mapped): their own far-mip texture', r.stone && !r.stone.shared && r.stone.mips > 1 && r.stone.gen === false, r.stone);
} else {
  check('old: the paving and the dressed stone sample the shared textures', r.cobble?.shared && r.stone?.shared && r.made === 0, { cobble: r.cobble, stone: r.stone, made: r.made });
}
check('the frame at the user\'s spot was drawn (its cost printed above for the old/new comparison)', r.cost.calls > 0 && r.cost.programs > 0, r.cost);
const fails = done(errs);
await browser.close();
process.exit(fails ? 1 : 0);

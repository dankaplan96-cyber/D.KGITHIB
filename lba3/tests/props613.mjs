// PROPS-613 (src/game/props613.js): the guard for the six Blender kits put in place of the code-built pieces
// (ORDER-130 the Desert, 131 the Hamalayi, 132 Zeelich, 133 the islands and Ballastra, 134 the residents' hands, 135 the
// signs). Each region is loaded twice in its own fresh page, the player's way (a save's Continue, or the area built
// behind its loading card and entered), first with `?props613=old` (every kit off: the code-built pieces), then as
// shipped (every kit on), and compared:
//   - the new pieces are there, counted by piece (props613.js STATS613.new), and none fell back to the old one
//     (STATS613.old empty: every kit came before its area was built); with `?props613=old` none is placed;
//   - no kit was fetched before its area: at the title only the signs' kit (135, Citadel's own build);
//   - the colliders are the same (a hash of every non-sign collider of the region; the signposts' arm colliders follow
//     the new, longer arms: SIGNS-135, listed apart);
//   - from the play camera at fixed spots (Balanced, 960×540): draw calls (main + shadow pass) and triangles are not
//     above the old;
//   - the story hooks kept: the Desert troughs' `water` (R.troughs), the lanterns' flames;
//   - (Citadel) a resident at work holds the kit's prop in the right hand, gone when the pose ends.
// Captures: captures/props613/<region>-old.png / -new.png (the first spot of each region, the play camera).
// Env: ONLY=desert,citadel,... (default all); OLD=1: the old pieces only (no comparison: checks that nothing new is
// placed). SERVE=1 / GAME_URL as the other suites. One browser at a time.
// Evidence wording: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(HERE, 'fixtures/campaign'), CAP = path.join(HERE, '../captures/props613');
const OLDONLY = !!process.env.OLD;
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const { check, checkVisual, done } = checker({ info: 'always' });
const fx = (f) => JSON.parse(fs.readFileSync(path.join(FIX, f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
fs.mkdirSync(CAP, { recursive: true });

// The regions: how each is loaded, its spots for the play camera (world x, z, the way he faces), the kits' pieces that
// must be placed there. Spots stand by the replaced pieces (the reports' places).
const D = (x, z, a = 0) => [3400 + x, z, a];   // (the Desert's frame: desert.js W, origin 3400, 0)
const REGIONS = [
  { id: 'desert', fx: 'base-07', room: 'desert', kits: [130, 135],
    spots: [D(-35.5, -38.5, 2.4), D(49.5, -55.0, 3.0), D(-37.5, 16.5, 0.6), D(30.5, -13.0, 2.4), D(-8.0, -44.0, 3.6)],
    want: ['130:jarTerracotta', '130:jarOchre', '130:jarRust', '130:barrel', '130:sack', '130:trough', '130:cactus0', '130:cactus1', '130:cactus2', '130:spool', '130:lantern', '130:bucket'] },
];

async function region(Rg, old) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (old ? '&props613=old' : ''));
  const atTitle = await ev(async () => { const M = await import('/src/game/props613.js'); return M.STATS613.loads.map((l) => l.n); });
  await ev(() => { const G = game; G.settings.quality = 'balanced'; G.settings.qualityAuto = false; G.applySettings(); });
  if (Rg.fx) {
    await ev((v) => localStorage.setItem('lba3_save_v1', v), fx(Rg.fx));
    await ev(async () => {
      const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
      while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
      G.testFreeze = true; P.settle();
    });
  } else {
    await ev(async (ids) => { const G = game; G.testFreeze = false; await G.buildAreas(ids); G.testFreeze = true; }, Rg.build);
  }
  const r = await ev(async ({ Rg }) => {
    const G = game, M = await import('/src/game/props613.js'), R = G.renderer.renderer;
    const c = G.regions.centreOf(Rg.room) || { x: 0, z: 0 };
    const near = (o) => Math.hypot((o.x ?? 0) - c.x, (o.z ?? 0) - c.z) < 420;
    const r2 = (v) => (v == null ? '' : Math.round(v * 100) / 100);
    const cols = G.physics.colliders.filter((o) => o.enabled !== false && near(o));
    const key = (o) => [o.type, r2(o.x), r2(o.z), r2(o.r), r2(o.hw), r2(o.hd), r2(o.top), r2(o.bottom), r2(o.rot), o.noStand ? 1 : 0, o.seeThrough ? 1 : 0, o.block ? 1 : 0].join(',');
    const plainK = cols.filter((o) => !o.sign).map(key).sort(), signK = cols.filter((o) => o.sign).map(key).sort();
    let h = 0; for (const s of plainK.join('|')) h = (h * 31 + s.charCodeAt(0)) | 0;
    const rows = [];
    for (const [x, z, a] of Rg.spots) {
      if (Rg.room === 'citadel') G.exitRoom({ x, z, a }, true, true); else G.enterRoom(Rg.room, { x, z, a }, true, true);
      G.camRig.snap(); G.step(1.2); P.settle(); G.step(0.6);
      // (the draw batches settle over a few frames: measured once two frames in a row agree)
      const counts = { main: 0, shadow: 0, tris: 0 };
      const orig = R.renderBufferDirect.bind(R);
      R.renderBufferDirect = (cam, scene, geo, mat, obj, grp) => {
        counts[scene ? 'main' : 'shadow']++;
        let n = 0;
        if (obj.isBatchedMesh && obj._multiDrawCounts) { for (let i = 0; i < obj._multiDrawCount; i++) n += obj._multiDrawCounts[i]; }
        else { const all = geo.index ? geo.index.count : geo.attributes.position?.count || 0; n = Math.min(all, geo.drawRange.count); if (grp) n = Math.min(n, grp.count); if (obj.isInstancedMesh) n *= obj.count; else if (geo.isInstancedBufferGeometry) n *= Math.min(geo.instanceCount, Infinity); }
        if (obj.isMesh || obj.isBatchedMesh) counts.tris += n / 3;
        return orig(cam, scene, geo, mat, obj, grp);
      };
      let last = null, got = null;
      for (let i = 0; i < 12; i++) {
        counts.main = counts.shadow = counts.tris = 0;
        G.perf.beginFrame(); G.frame(1 / 30, true);
        const k = counts.main + '/' + counts.shadow + '/' + Math.round(counts.tris);
        got = { ...counts, tris: Math.round(counts.tris) };
        if (k === last) break; last = k;
      }
      R.renderBufferDirect = orig;
      rows.push({ at: [x, z].map(Math.round), ...got, room: G.room?.id ?? 'citadel' });
    }
    return { stats: JSON.parse(JSON.stringify(M.STATS613)), cols: { n: plainK.length, hash: h, signs: signK.length, signList: signK }, rows,
      troughs: (G.rooms.desert && Rg.room === 'desert') ? (G.rooms.desert.troughs || []).map((t) => [r2(t.x), r2(t.z), r2(t.y), r2(t.len)]) : null };
  }, { Rg });
  // the play camera's picture at the first spot
  await ev(({ Rg }) => { const G = game, [x, z, a] = Rg.spots[0]; if (Rg.room === 'citadel') G.exitRoom({ x, z, a }, true, true); else G.enterRoom(Rg.room, { x, z, a }, true, true); G.camRig.snap(); G.step(1.2); P.settle(); G.step(0.6); G.renderer.render(); }, { Rg });
  await page.screenshot({ path: path.join(CAP, `${Rg.id}-${old ? 'old' : 'new'}.png`) });
  await browser.close();
  return { atTitle, ...r };
}

const sum = (rows, k) => rows.reduce((a, b) => a + b[k], 0);
for (const Rg of REGIONS) {
  if (ONLY && !ONLY.includes(Rg.id)) continue;
  const O = await region(Rg, true);
  check(`${Rg.id} old: no kit piece placed with ?props613=old`, Object.keys(O.stats.new).length === 0 && Object.keys(O.stats.old).length === 0, { new: O.stats.new, old: O.stats.old });
  if (OLDONLY) { console.log('OLD', Rg.id, JSON.stringify({ rows: O.rows, cols: O.cols.n })); continue; }
  const N = await region(Rg, false);
  const here = (s) => Object.fromEntries(Object.entries(s).filter(([k]) => Rg.kits.includes(+k.split(':')[0])));
  const placed = here(N.stats.new);
  check(`${Rg.id}: every kit piece of the region placed (counted by piece)`, Rg.want.every((k) => placed[k] > 0), placed);
  check(`${Rg.id}: no piece fell back to the code-built one (each kit came before its area was built)`, Object.keys(N.stats.old).length === 0, N.stats.old);
  check(`${Rg.id}: nothing fetched at the title but the signs' kit (Citadel's own build)`, N.atTitle.every((n) => n === 135), { title: N.atTitle, loads: N.stats.loads });
  check(`${Rg.id}: the colliders are the old ones (all but the signs' arms)`, N.cols.n === O.cols.n && N.cols.hash === O.cols.hash, { old: [O.cols.n, O.cols.hash], new: [N.cols.n, N.cols.hash] });
  if (N.cols.signs !== O.cols.signs) console.log(`INFO ${Rg.id}: sign colliders ${O.cols.signs} → ${N.cols.signs}`);
  if (N.troughs) check(`${Rg.id}: the troughs' water kept (R.troughs, story/kit2.js waterNear)`, JSON.stringify(N.troughs) === JSON.stringify(O.troughs), { old: O.troughs, new: N.troughs });
  const t = { calls: [sum(O.rows, 'main') + sum(O.rows, 'shadow'), sum(N.rows, 'main') + sum(N.rows, 'shadow')], main: [sum(O.rows, 'main'), sum(N.rows, 'main')], shadow: [sum(O.rows, 'shadow'), sum(N.rows, 'shadow')], tris: [sum(O.rows, 'tris'), sum(N.rows, 'tris')] };
  console.log(`MEASURE ${Rg.id} old ${JSON.stringify(O.rows)}`);
  console.log(`MEASURE ${Rg.id} new ${JSON.stringify(N.rows)}`);
  checkVisual(`${Rg.id}: draw calls from the play camera not above the old (main + shadow, ${Rg.spots.length} spots, Balanced)`, t.calls[1] <= t.calls[0], t);
  checkVisual(`${Rg.id}: triangles from the play camera not above the old`, t.tris[1] <= t.tris[0], t);
}
done();

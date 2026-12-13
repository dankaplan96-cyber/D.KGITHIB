// STALL-SPREAD (row 355; VISUAL-SPREAD.md, Brosk's stall row and item 3): Brosk's fixes (STALL-1212, AWNING-1212) at
// the other stalls and awnings with the same layout. Per place (tests/lib/stallprobe.js):
//   a) running jumps at the counter (from in front at three offsets and from each end): does he land inside it?
//   b) walked straight up to the counter's front: the cover's lowest point over his head against his height's tip
//   c) walked up to 12 points round it, then standing: does the canvas stand between the play camera and him?
//   d) each keeper, walked up to from in front until the prompt is theirs, E: the talk opens; the canvas during it
// Places: the chapter 17 stall on Principal Island (staged-c17-done, Ondine and Grumm behind it), Principal Island's
// market stalls (bread, greens, pots: their keepers held on their marks) and the stage 2 stall, Ballastra's harbour
// hatch (the customs keeper's stand), Kesh's porch awning (base-06). Citadel is not touched (row 108, VP-10).
// SIDE=old|new|both (default both); old: ?stallspread=old. PLACES=p68,bl,kesh (default all).
// Captures: captures/stall-spread/<place>-<side>.png (the play camera, Twinsen beside the counter).
// Automated runtime only (SwiftShader). SERVE=1 serves this checkout.
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { check, checkVisual, done } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const CAP = path.join(HERE, '../captures/stall-spread');
fs.mkdirSync(CAP, { recursive: true });
const SIDES = process.env.SIDE === 'old' ? ['old'] : process.env.SIDE === 'new' ? ['new'] : ['old', 'new'];
const PLACES = (process.env.PLACES || 'p68,bl,kesh').split(',');
const fxAll = (f) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage);
const RAW = !!process.env.RAW;

async function boot(q, fixture) {
  const L = await launch({ width: 1280, height: 720 });
  const { page, context } = L;
  page.setDefaultTimeout(1800000);
  await context.addInitScript(() => { window.LBA_EN_ONLY = true; });
  await open(page, q);
  if (fixture) {
    const kv = fxAll(fixture);
    await page.evaluate((kv) => { for (const { name, value } of kv) if (/^lba3_save_v1$|^sunshard_settings_v1$/.test(name)) localStorage.setItem(name, value); }, kv);
    await page.evaluate(async () => {
      const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
      while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) { await new Promise((r) => setTimeout(r, 150)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
      G.testFreeze = true; P.settle();
    });
  } else {
    await menu(page, 'new');
    await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 300000 });
    await page.evaluate(() => { game.testFreeze = true; P.settle(); });
  }
  await page.addScriptTag({ path: path.join(HERE, 'lib/stallprobe.js') });
  return L;
}
const shot = async (page, name) => { await page.evaluate(() => { game.frame?.(1 / 60, true); game.renderer.render(); }); await page.screenshot({ path: path.join(CAP, name + '.png') }); };
// Twinsen beside the counter's front-left corner, the play camera settled behind him (as a player comes up to it)
const pose = (page, spec, side) => page.evaluate(({ spec, side }) => {
  const G = game, h = G.hero, [cx, cz] = spec.c, [fx, fz] = spec.f, lx = fz, lz = -fx, W = (l, a) => [cx + lx * l + fx * a, cz + lz * l + fz * a];
  const C = spec.counter || { x0: -1, x1: 1, a0: -0.3, a1: 0.3 }, [x, z] = W(C.x0 - 0.3, C.a1 + 3.5), [tx, tz] = W(C.x0 + 0.35, C.a1 + 0.45);
  const y = G.physics.groundAt(x, z, (spec.y ?? h.pos.y) + 2.5); h.pos.set(x, y, z); h.prevPos?.set?.(x, y, z); h.onGround = true; h.vy = 0; h.setBehaviour('normal');
  G.camRig?.lba && (G.camRig.lba.init = false); G.step(0.3);
  for (let i = 0; i < 80 && Math.hypot(h.pos.x - tx, h.pos.z - tz) > 0.3; i++) { h.angle = Math.atan2(tx - h.pos.x, tz - h.pos.z); P.holdFor(['ArrowUp'], 1 / 20); }
  h.angle = Math.atan2(cx - h.pos.x, cz - h.pos.z) + (side === 'x' ? 0 : 0); G.step(1.0);
}, { spec, side });

const results = {};
async function run(side, place) {
  const q = '?nocine' + (side === 'old' ? '&stallspread=old' : '');
  const fixture = place === 'p68' ? 'staged-c17-done' : place === 'kesh' ? 'base-06' : null;
  const { browser, page } = await boot(q, fixture);
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  if (place === 'bl') {
    await page.evaluate(async () => {
      const G = game; G.regions.ensure('ballastra', 'stallspread');
      for (let i = 0; i < 600 && !G.regions.built('ballastra'); i++) await new Promise((r) => setTimeout(r, 200));
      G.enterRoom('ballastra', null, true, true); for (let i = 0; i < 40; i++) G.step(0.05); P.settle();
    });
    await page.waitForFunction(() => game.npcs.some((n) => n.def.id === 'bl_quill' && n.present), null, { timeout: 180000 }).catch(() => console.log('INFO bl_quill never present'));
    await page.evaluate(() => { for (let i = 0; i < 20; i++) game.step(0.1); P.settle(); });
  }
  if (place === 'p68') {
    await page.waitForFunction(() => game.scene.getObjectByName('p68kits') && game.regions.built('p68')?.p68s7, null, { timeout: 240000 }).catch(() => {});
    await page.waitForFunction(() => ['p68_hessa', 'zmole1'].every((id) => game.npcs.some((n) => n.def.id === id && n.present)), null, { timeout: 180000 }).catch(() => {});
    await page.evaluate(() => { for (let i = 0; i < 3; i++) { P.settle(); for (let k = 0; k < 20; k++) game.step(0.25); } P.settle(); });
  }
  // the places' geometry, from the built regions (world metres)
  const specs = await page.evaluate(async (place) => {
    const G = game, out = [];
    if (place === 'p68') {
      const R = G.regions.built('p68'), ox = R.center.x, oz = R.center.z, S = R.p68.stall17;
      if (S) out.push({ name: 'ch17 stall', c: [S.site.x, S.site.z], y: S.site.y, f: [0, -1], counter: { x0: -1.37, x1: 1.37, a0: -0.42, a1: 0.42 },
        aw: { x0: -1.42, x1: 1.42, a0: -0.65, a1: 0.62, y0: 1.75, y1: 3.0 }, stand: 0.42,
        keepers: Object.entries(S.spots.after).map(([id, s]) => ({ id, ...s })) });
      const sp = R.p68s7?.spots || {};
      for (const [key, id, hw] of [['mk_bread', 'p68_baker', 1.5], ['mk_greens', 'p68_grocer', 1.5], ['mk_pots', 'p68_potter', 1.0]]) {
        const k = sp[key + '_keep']; if (!k) continue;
        const [kx, kz, a] = k, fx = Math.sin(a), fz = Math.cos(a), x = kx + 0.85 * fx + ox, z = kz + 0.85 * fz + oz;
        out.push({ name: 'market ' + key.slice(3), c: [x, z], f: [fx, fz], counter: { x0: -hw - 0.02, x1: hw + 0.02, a0: -0.25, a1: 0.49 },
          aw: { x0: -hw - 0.12, x1: hw + 0.12, a0: -0.66, a1: 0.82, y0: 1.8, y1: 2.8 }, stand: 0.49,
          keepers: [{ id, x: kx + ox, z: kz + oz, a }] });
      }
      // (stage 2's stall: an awning on four posts over a trestle; the trestle's box (x − 0.3, z − 0.3) ±(1.7, 0.6); no keeper)
      out.push({ name: 'stage 2 stall', c: [54 + ox, 15 + oz], f: [0, -1], counter: { x0: -2.0, x1: 1.4, a0: -0.3, a1: 0.9 },
        aw: { x0: -1.95, x1: 1.95, a0: -1.3, a1: 1.3, y0: 1.8, y1: 2.8 }, stand: -1.0, keepers: [] });
    }
    if (place === 'bl') {
      const R = G.regions.built('ballastra'), cu = R.stands?.customs || R.ballastra?.stands?.customs;
      const st = cu || Object.values(R).find((v) => v?.stands?.customs)?.stands.customs;
      if (st) {
        const c = [st.x + 2.4, st.z + 0.2];   // (the hut's middle: the stand is 0.9 m before its west wall, 0.2 m south)
        // (local to the hut, f = west: its wall at a = 1.5, the shelf 1.45 … 1.95, the canvas 1.4 … 2.3; lateral: world −z)
        const keeper = G.npcs.find((n) => n.present && Math.hypot(n.pos.x - st.x, n.pos.z - st.z) < 1.5);
        out.push({ name: 'Ballastra hatch', c, f: [-1, 0], counter: { x0: -1.15, x1: 0.55, a0: 1.45, a1: 1.95 },
          aw: { x0: -1.4, x1: 0.8, a0: 1.35, a1: 2.35, y0: 1.6, y1: 2.6 }, stand: 1.5, ring: { l: 2.2, a0: 1.9, a1: 3.6 },
          keepers: keeper ? [{ id: keeper.def.id, x: st.x, z: st.z, a: st.a }] : [], jumps: true });
      }
    }
    if (place === 'kesh') {
      const { DESERT } = await import('/src/game/desert.js'), ox = DESERT.x, oz = DESERT.z;
      // (keshlife.js: COOL (−70, −6) 6 × 4.6, its south face Z1 = −3.7; the porch's canvas at (COOL.x + 0.3, Z1 + 0.72))
      out.push({ name: 'Kesh porch', c: [-69.7 + ox, -2.98 + oz], f: [0, 1], counter: null,
        aw: { x0: -2.4, x1: 2.4, a0: -0.8, a1: 0.8, y0: 1.8, y1: 3.0 }, stand: -0.3, ring: { l: 3.0, a0: -0.4, a1: 1.6 }, keepers: [] });
    }
    return out;
  }, place);
  for (const spec of specs) {
    const r = await page.evaluate((s) => window.__stallProbe(s), { ...spec, dense: !!process.env.DENSE });
    (results[spec.name] ||= {})[side] = r;
    console.log(`INFO [${side}] ${spec.name}: ${JSON.stringify(r)}`);
    if (/ch17|bread|hatch/.test(spec.name) || place === 'kesh') { await pose(page, spec, side); await shot(page, `${spec.name.replace(/[^a-z0-9]+/gi, '-')}-${side}`); }
  }
  await browser.close();
}

for (const place of PLACES) for (const side of SIDES) await run(side, place);

// ---------------------------------------------------------------- the verdicts
if (!RAW) {
  const R = (n, s) => results[n]?.[s];
  for (const side of SIDES) {
    const tag = `[${side}]`;
    // a) the counters with a keeper behind: a running jump never lands inside
    for (const n of ['ch17 stall', 'market bread', 'market greens', 'market pots', 'stage 2 stall']) {
      const r = R(n, side); if (!r) continue;
      const inside = r.jumps.filter((j) => j.landedIn), stuck = r.jumps.filter((j) => j.moved.every((d) => d < 0.5));
      if (side === 'new') check(`a ${tag} ${n}: a running jump at the counter never lands inside it, and he walks off after each`, !inside.length && !stuck.length, r.jumps);
      else console.log(`INFO a ${tag} ${n}: landed inside ${inside.length}/${r.jumps.length}, stuck after ${stuck.length}`);
    }
    // b) the cover over his head where he stands at the counter: >= 5 cm
    for (const n of ['ch17 stall']) {
      const r = R(n, side); if (!r) continue;
      if (side === 'new') check(`b ${tag} ${n}: walked up to the counter, the cover clears his head by 5 cm or more`, r.head.clear == null || r.head.clear >= 0.05, r.head);
      else console.log(`INFO b ${tag} ${n}: head clearance ${r.head.clear}`);
    }
    // c, d) the canvas never between the play camera and him (or the keeper he talks to); every keeper talked to by E
    for (const n of Object.keys(results)) {
      const r = R(n, side); if (!r) continue;
      const ringCuts = r.ring.filter((p) => p.cuts?.length), talkCuts = r.talks.filter((t) => t.cuts.length);
      const fades = !/stage 2/.test(n);
      if (side === 'new' && fades) checkVisual(`c ${tag} ${n}: walked up round it and standing, the canvas never between the play camera and him`, !ringCuts.length, r.ring);
      else console.log(`INFO c ${tag} ${n}: ring points cut ${ringCuts.length}/${r.ring.filter((p) => !p.skip).length}`);
      if (r.talks.length) {
        check(`d ${tag} ${n}: each keeper answers E from in front of the counter (${r.keepers.join(', ')})`, r.talks.every((t) => t.talked && t.tg === t.id && !t.inCounter), r.talks);
        if (side === 'new' && fades) checkVisual(`d ${tag} ${n}: during each talk the canvas never hides Twinsen or the keeper`, !talkCuts.length, r.talks);
      }
    }
  }
}
done();

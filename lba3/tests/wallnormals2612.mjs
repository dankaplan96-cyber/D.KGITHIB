// Row 548 (TEX-2612): the five wall textures (fortStone, rubbleHouse, rubble, stone, zrib) are never drawn without their
// relief: their normal map and their joints' shade (engine/textures.js withWallNormal, the owner's picks of 23. to 25.11).
// It was lost four times by a builder's own `new MeshStandardMaterial({ map: textures().stone })`. This builds every area
// (Citadel and its rooms, then each group of game/regions.js) and reads every material as it is drawn: alone, and the
// layers of the texture arrays' twins. What fails is said with the area, the texture and the piece's name or its builder.
// A builder that needs one of the five: kit.js tm(name), or wrap the material in withWallNormal(m).
// SERVE=1 answers this checkout. Two to three minutes. ONLY=citadel,zeelich: these groups alone.
// Q='&tex2612=old': as before the mend, to see that it finds the four.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' }), ONLY = process.env.ONLY?.split(',');
const { browser, page } = await launch({ width: 640, height: 360 });
// (who made a mesh: the first line of its builder, so a failure names its place in the code)
await page.route(/\/src\/main\.js(\?.*)?$/, async (r) => { await r.fulfill({ status: 200, contentType: 'text/javascript', body: `import * as __T from 'three';
{ Object.defineProperty(__T.MeshStandardMaterial.prototype, 'map', { configurable: true, get() { return this.__map; }, set(v) { this.__map = v; if (v && !this.__by) { const l = Error.stackTraceLimit; Error.stackTraceLimit = 12; this.__by = (new Error().stack.match(/\\/src\\/(?!engine\\/textures)[\\w\\/.-]+\\.js[^:]*:\\d+/g) || []).slice(0, 2).map((s) => s.replace(/\\?[^:]*/, '')).join(' < '); Error.stackTraceLimit = l; } } }); }
` + fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8') }); });
const t0 = Date.now();
await open(page, '?nocine' + (process.env.Q || '')); await menu(page, 'new');
const r = await page.evaluate(async (ONLY) => {
  const G = game, TX = await import('./src/engine/textures.js'), ARR = await import('./src/engine/texarray.js'), out = {}, errs = [], notHere = [];
  G.drawBatch.enabled = false; G.drawBatch.reset();
  const FIVE = [...TX.WALLNORM.names], col = new Map(); for (const n of FIVE) { const t = TX.textures()[n]; if (t) col.set(t.source.data, n); }
  const read = (id, root) => {
    const o = (out[id] ||= { worn: 0, twins: 0, bad: {} }), no = (n, m, why) => { const k = `${n} ${why} · ${m.name || m.__by || '?'}`; o.bad[k] = (o.bad[k] || 0) + 1; };
    root.traverse((x) => { if (!x.isMesh && !x.isInstancedMesh) return; const g = x.geometry;
      for (const m of [x.material].flat()) {
        if (!m) continue;
        if (m.userData.arr) {   // (a twin: which layers its corners wear, and with which relief)
          o.twins++; const L = g.attributes.layer, na = m.userData.na ? g.attributes.na : null, cv = ARR.arrays().find((a) => a.key === m.userData.arr)?.canvases || [], seen = new Set(); if (!L) continue;
          for (let i = 0; i < L.count; i++) { const l = L.getX(i), k = l * 4 + (na?.getX(i) ? 1 : 0) + (na?.getY(i) ? 2 : 0); if (!l || seen.has(k)) continue; seen.add(k); const n = col.get(cv[l - 1]); if (!n) continue; o.worn++; if (!na?.getX(i)) no(n, m, 'in an array without its normal map'); else if (!na.getY(i)) no(n, m, 'in an array without its joints\' shade'); }
          continue;
        }
        const n = TX.wallNormalFor(m.map) && ([...FIVE].find((f) => TX.textures()[f]?.source === m.map.source) || 'zrib'); if (!n) continue;
        if (n === 'zrib') col.set(m.map.source.data, n);
        o.worn++; if (!m.normalMap) no(n, m, 'without its normal map'); else if (!m.aoMap) no(n, m, 'without its joints\' shade');
      } });
  };
  const want = (g) => !ONLY || ONLY.includes(g);
  if (want('citadel')) read('citadel', G.world.root);
  for (const [gid, g] of G.regions.groups) {
    if (!want(gid)) continue;
    try { await G.regions.buildAsync(g.rooms, 'test'); } catch (e) { (/no layout yet/.test(e.message) ? notHere : errs).push(gid + ' ' + e.message); continue; }
    for (const id of g.rooms) { const R = G.regions.built(id); if (R?.group) read(gid, R.group); }
  }
  for (const [id, R] of Object.entries(G.regions.rooms_)) if (R?.group && !G.regions.of.has(id) && want('citadel')) read('citadel', R.group);
  read('the rest of the scene', G.scene);   // (what stands in no area's own group)
  return { out, errs, notHere };
}, ONLY);
await browser.close(); console.log('seconds', Math.round((Date.now() - t0) / 1000));
const all = Object.entries(r.out), bad = all.filter(([, o]) => Object.keys(o.bad).length);
check('1 every area was built and read', r.errs.length === 0 && all.length >= (ONLY ? 1 : 10), { areas: all.length, errors: r.errs, noLayoutInThisCheckout: r.notHere });
check('2 the five are worn, alone and in the arrays', all.reduce((s, [, o]) => s + o.worn, 0) > (ONLY ? 3 : 100), Object.fromEntries(all.filter(([, o]) => o.worn).map(([k, o]) => [k, o.worn])));
check('3 none of the five is drawn without its relief', bad.length === 0, Object.fromEntries(bad.map(([k, o]) => [k, o.bad])));
done();

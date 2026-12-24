// DESERTLEFT-2112 (src/game/desertleft2112.js; docs/lba-maturity/DESERTLEFT-2112.md): the three faults DESERTWALK-2112
// left on Desert Island. Short, chapter 4 (base-07-dig), the island built as in play (regions.buildAsync):
//   1  kerb  since KESHBEACH-2412 there is none (LBA2 has neither street nor kerb there): no paving, no tint, no read on its
//            line, the sand walked over it up to the lane's end and back. With ?keshbeach=old (the ?desertleft2112=old-mud
//            boot plays it, the kerb as this order left it) the arch's red kerb lies on the quay street's paving's end (paved just west of it, sand just east of it,
//            across the paving's width there); its stones 2–6 cm proud at every point across them (a ray down onto
//            each); the warm tint ends at it; its read says the same words; by the keys from the paving over it up the
//            way and back
//   2  mud   the oasis's dry bed: its own material, the island's dirt texture on world-metre UVs, a vertex shading
//            (no flat colour, no busy pattern: a spread of 10–35 %); its shader compiled; the story's colours as before
//            (dry #9a7a52 at 0.15, wet #6a5a3a at 1), the water drawn at both (its low puddle, then full)
//   3  well  the Hacienda's well on the yard's ground (its base within 1 cm of it)
//   4  ?desertleft2112=old: each back (the kerb under the arch, in the sand; the flat shared mud; the well 7 cm up);
//            ?desertleft2112=old-mud: only the mud back
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

async function session(q, { walk = true } = {}) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine&deserthac2112=old' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save('base-07-dig.save.json')); await open(page, '?nocine&deserthac2112=old' + q); await menu(page, 'continue');
  const r = await ev(async (walk) => {
    P.settle(); await game.regions.buildAsync(['desert'], 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, Tr = G.physics.terrain, H = (x, z) => Tr.heightAt(o.x + x, o.z + z);
    const THREE = await import('three'), kit = await import('./src/game/kit.js'), TX = (await import('./src/engine/textures.js')).textures();
    const K = await import('./src/game/desert1812/kesh.js'), dm = await import('./src/game/desert.js'), dp4 = await import('./src/game/desertpolish4.js'), { DL2112 } = await import('./src/game/desertleft2112.js');
    const said = []; const say0 = G.say.bind(G); G.say = (who, lines, ...a) => { said.push([].concat(lines || []).join(' ')); return say0(who, lines, ...a); };
    const put = (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); const h = G.hero; h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 40), o.z + z); h.angle = a; h.vy = 0; h.onGround = true; G.step(0.3); P.settle(); };
    const here = () => ({ x: +(G.hero.pos.x - o.x).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - o.z).toFixed(2) });
    const go = (pts) => { for (const [x, z] of pts) { const w = P.go(o.x + x, o.z + z, { tol: 0.5, maxT: 40 }); if (w.r !== 'arrived') return { r: w.r, at: here(), to: [x, z] }; } P.settle(); return { r: 'arrived', at: here() }; };
    const meshes = []; D.group.traverse((m) => { if (m.isMesh && m.visible !== false) meshes.push(m); });
    const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
    const out = { dl: DL2112 };
    // 1 the kerb
    { const k = K.KERB, zm = (k.z0 + k.z1) / 2;
      const F21 = await import('./src/game/finish2112.js');   // (FINISH-2112: the paving ends at the quay flight's foot, the kerb with it)
      out.kerb = { x: k.x, z0: k.z0, z1: k.z1, arch: K.ARCH.x, f2112: F21.FINISH2112 ? F21.QUAY2112.x0 : null,
        paveW: +dm.paveW(k.x - 0.35, zm).toFixed(2), paveE: +dm.paveW(k.x + 0.35, zm).toFixed(2),
        endsIn: [dm.paveW(k.x - 0.35, k.z0 + 0.3), dm.paveW(k.x - 0.35, k.z1 - 0.3)].map((v) => +v.toFixed(2)),
        endsOut: [dm.paveW(k.x - 0.35, k.z0 - 0.4), dm.paveW(k.x - 0.35, k.z1 + 0.4)].map((v) => +v.toFixed(2)),
        warmW: +dp4.dp4Warm(k.x - 0.5, zm).toFixed(2), warmE: +dp4.dp4Warm(k.x + 0.3, zm).toFixed(2) };
      // its drawn top over the ground: a ray down at three points across each of its eight stones
      const pr = []; for (let i = 0; i < 8; i++) { const z = k.z0 + (i + 0.5) * (k.z1 - k.z0) / 8;
        for (const u of [-0.11, 0, 0.11]) { const x = k.x + u, g = H(x, z); ray.set(new THREE.Vector3(o.x + x, g + 0.5, o.z + z), down); ray.far = 0.75; const h = ray.intersectObjects(meshes, false)[0]; pr.push(h ? +(h.point.y - g).toFixed(3) : null); } }
      out.kerb.proud = [Math.min(...pr.map((v) => v ?? -1)), Math.max(...pr.map((v) => v ?? 9))];
      const rd = D.reads.find((q) => q.id === 'kerb'); out.kerb.read = rd ? [+(rd.x - o.x).toFixed(2), +(rd.z - o.z).toFixed(2)] : null;
      if (walk) {
        if (rd) { put(k.x - 3.0, zm, Math.PI / 2);
          const n = said.length, u = P.use(rd.x, rd.z, { near: 0.8, match: 2.0 }); P.settle(); out.kerb.use = { r: u.r, said: said.slice(n).join(' | ') }; }
        put(k.x - 3.0, zm, Math.PI / 2); out.kerb.over = go([[rd ? k.x + 2.4 : -60.2, zm]]); out.kerb.back = go([[k.x - 3.0, zm]]);
      }
    }
    // 2 the mud
    { const mud = D.group.children.find((m) => m.isMesh && (m.name === 'oasis mud' || m.material === kit.pm('#8a6a48', 1)));
      const g = mud?.geometry, c = g?.attributes.color, uv = g?.attributes.uv;
      let lo = 9, hi = 0; if (c) for (let i = 0; i < c.count; i++) { lo = Math.min(lo, c.getY(i)); hi = Math.max(hi, c.getY(i)); }
      let ulo = 9, uhi = -9; if (uv) for (let i = 0; i < uv.count; i++) { ulo = Math.min(ulo, uv.getX(i)); uhi = Math.max(uhi, uv.getX(i)); }
      const pond = D.group.getObjectByName('oasis pond');
      out.mud = { found: !!mud, name: mud?.name, shared: mud?.material === kit.pm('#8a6a48', 1), map: mud?.material.map === TX.dirt, vc: !!mud?.material.vertexColors, colour: c ? [+lo.toFixed(3), +hi.toFixed(3)] : null, uvSpan: uv ? +(uhi - ulo).toFixed(2) : null, shadow: !!mud?.receiveShadow };
      const lv0 = D.oasis.level;
      D.oasis.setLevel(0.15); out.mud.dry = { col: mud?.material.color.getHexString(), pond: pond?.visible };
      put(-63.5, 50.5, -Math.PI / 2 - 0.5); for (let i = 0; i < 10; i++) G.step(0.1); G.renderer.render();
      D.oasis.setLevel(1); out.mud.wet = { col: mud?.material.color.getHexString(), pond: pond?.visible };
      for (let i = 0; i < 5; i++) G.step(0.1); G.renderer.render();
      D.oasis.setLevel(lv0);
      const progs = G.renderer.renderer.info.programs || [];
      out.mud.program = progs.some((p) => /mud2112/.test(p.cacheKey || ''));
    }
    // 3 the well (its collider's top is its base + 0.9, desertold.js)
    { const wc = G.physics.near(o.x + 45.9, o.z - 119.0).find((c) => c.type === 'cyl' && Math.abs(c.r - 1.1) < 1e-6 && Math.hypot(c.x - o.x - 45.9, c.z - o.z + 119.0) < 0.05);
      out.well = wc ? { base: +(wc.top - 0.9).toFixed(3), ground: +H(45.9, -119.0).toFixed(3), off: +(wc.top - 0.9 - H(45.9, -119.0)).toFixed(3) } : null;
      // the drawn base's foot: a ray down just inside its bottom edge lands on the stone at its foot, not the sand under it
      if (wc) { const x = 45.9 + 1.07, g = H(x, -119.0); ray.set(new THREE.Vector3(o.x + x, g + 0.3, o.z - 119.0), down); ray.far = 0.6; const h = ray.intersectObjects(meshes, false)[0]; out.well.foot = h ? +(h.point.y - g).toFixed(3) : null; }
    }
    return out;
  }, walk);
  await browser.close();
  return r;
}

const now = await session('');
console.log('INFO now', JSON.stringify(now));
{ const k = now.kerb;
  check('1 kerb: none on its line since KESHBEACH-2412: plain sand on both sides, no warm tint, no read', now.dl.kerb && k.paveW < 0.05 && k.paveE < 0.05 && k.warmW === 0 && k.warmE === 0 && !k.read && Math.abs(k.proud[0]) < 0.03 && Math.abs(k.proud[1]) < 0.03, k);
  check('1 kerb: by the keys from the beach over its line up to the lane\'s end and back', k.over?.r === 'arrived' && Math.abs(k.over.at.y - 2.4) < 0.1 && k.back?.r === 'arrived', { over: k.over, back: k.back }); }
const om = await session('&desertleft2112=old-mud&keshbeach=old');
console.log('INFO old-mud', JSON.stringify(om));
const k = om.kerb;
check('1 kerb: on the street\'s paving\'s end: paved just west of it, sand just east of it', om.dl.kerb && k.paveW > 0.9 && k.paveE < 0.05, k);
check('1 kerb: across the paving\'s width there (paved 0.3 m in from each of its ends, unpaved 0.4 m past them)', k.endsIn.every((v) => v > 0.5) && k.endsOut.every((v) => v < 0.5), { endsIn: k.endsIn, endsOut: k.endsOut });
if (k.f2112 != null) check('1 kerb: at the quay flight\'s foot, where FINISH-2112 ends the level paving (its east edge on it)', Math.abs(k.x + 0.15 - k.f2112) < 0.02, { kerb: k.x, flightFoot: k.f2112, arch: k.arch });
else check('1 kerb: 2.5 m short of the arch, on LBA2\'s line between the beach and the town', k.arch - k.x > 2 && k.arch - k.x < 3, { kerb: k.x, arch: k.arch });
check('1 kerb: the warm old paving\'s tint ends at it (west > 0.5, east 0)', k.warmW > 0.5 && k.warmE === 0, { warmW: k.warmW, warmE: k.warmE });
check('1 kerb: every stone 2–6 cm proud at each point across it (laid in the ramp\'s slope)', k.proud[0] >= 0.02 && k.proud[1] <= 0.06, k.proud);
check('1 kerb: its read beside it says the same words', /Port Ludo's paving ends here; Kesh's grey begins\./.test(k.use?.said || ''), { read: k.read, use: k.use });
check('1 kerb: by the keys from the paving over the kerb up the way and back', k.over?.r === 'arrived' && k.back?.r === 'arrived', { over: k.over, back: k.back });
const m = now.mud;
check('2 mud: its own material (not the shared flat brown), the island\'s dirt texture on world-metre UVs', now.dl.mud && m.found && m.name === 'oasis mud' && !m.shared && m.map && m.uvSpan > 3, m);
check('2 mud: a calm vertex shading (spread 10–35 %, no flat colour)', m.vc && m.colour && m.colour[1] - m.colour[0] >= 0.1 && m.colour[1] - m.colour[0] <= 0.35 && m.colour[0] > 0.7, m.colour);
check('2 mud: the story\'s colours as before (dry 9a7a52 at level 0.15 with its low puddle, wet 6a5a3a at 1 with the full water); its shader compiled', m.dry.col === '9a7a52' && m.dry.pond === true && m.wet.col === '6a5a3a' && m.wet.pond === true && m.program, { dry: m.dry, wet: m.wet, program: m.program });
check('3 well: its base on the yard\'s ground (within 1 cm), its foot drawn there', now.dl.well && now.well && Math.abs(now.well.off) < 0.01 && now.well.foot != null && now.well.foot < 0.05, now.well);

const old = await session('&desertleft2112=old&keshbeach=old', { walk: false });
console.log('INFO old', JSON.stringify(old));
check('4 ?desertleft2112=old: the kerb under the arch in the sand (no paving either side), its stones level on the slope; the flat shared mud; the well 7 cm up',
  !old.dl.kerb && !old.dl.mud && !old.dl.well && old.kerb.x === old.kerb.arch && old.kerb.paveW === 0 && old.kerb.proud[1] - old.kerb.proud[0] > 0.04
  && old.mud.shared && !old.mud.colour && Math.abs(old.well.off - 0.07) < 0.01,
  { kerb: old.kerb, mud: old.mud, well: old.well });
check('4 ?desertleft2112=old-mud: only the mud back (the kerb and the well as now)', om.dl.kerb && !om.dl.mud && om.dl.well && om.mud.shared && om.kerb.x === now.kerb.x && Math.abs(om.well.off) < 0.01, { dl: om.dl, mud: om.mud.shared, kerb: om.kerb.x, well: om.well });
done();

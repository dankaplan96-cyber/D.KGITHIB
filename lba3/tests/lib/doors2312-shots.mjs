// DOORS-2312: one picture of every passage from the play camera, Twinsen standing before it (a capture tool, no verdict).
//   SERVE=1 node tests/lib/doors2312-shots.mjs <outdir> rooms <room,room,…>     every exit of these rooms, from inside
//   SERVE=1 node tests/lib/doors2312-shots.mjs <outdir> doors <region> [from,to] the outdoor doors of a region (citadel, desert, …)
//   SERVE=1 node tests/lib/doors2312-shots.mjs <outdir> spots <file.json>        [{ room, name, cell: [i, j], from: [i, j], shut?, mid? }]: chosen spots (mid: that many tenths of a second after the steel doors are told to open)
// QS='&doors=old': the other side of a before/after pair. CH=<chapter key> (default: evacuation for rooms, dig for spots).
// Writes <outdir>/<n>-<name>.jpg and adds to <outdir>/cells.jsonl: what it is, where it leads, its place on the screen.
// He is put on walkable floor 1.3-3.5 m before the passage (a survey of the look, not a walk). Automated runtime (SwiftShader).
import { launch, open, menu } from './boot.mjs';
import fs from 'node:fs';
const [OUT, MODE, ARG, RANGE] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a), t0 = Date.now();
await open(page, '?nocine' + (process.env.QS || '')); await menu(page, 'new');
const CH = process.env.CH || (MODE === 'rooms' ? 'evacuation' : 'dig');
await ev((ch) => {
  P.settle(); const G = game, S = G.story; G.testFreeze = true;
  window.setCh = (key) => { const ci = S.chapters.findIndex((c) => c.key === key); Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: key }); S.index = ci; G.hero.hasBall = true; S.refreshCast?.(); };
  setCh(ch); G.settings.controls = 'classic'; P.settle();
  // ways a story step opens are shown open: this survey is of the passage he goes through
  window.openAll = (R, b = true) => { for (const o of [R.down, R.up, R.steel, R.t163?.service, R.t163?.hatch, R.t163?.ladder, R.t163b?.door, R.t163b?.hatch]) { try { o?.setOpen ? o.setOpen(b) : o?.set?.(b); } catch { /* not that kind */ } } };
  // floor he can stand on 1.3-3.5 m from the way, the side its arrival is on first, then the open side
  window.standBy = (x, z, y, want) => {
    const PH = G.physics; let best = null;
    for (let d = 1.3; d <= 3.5; d += 0.2) for (let n = 0; n < 24; n++) {
      const a = n * Math.PI / 12, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d, gy = PH.groundAt(px, pz, y + 1.2);
      if (!Number.isFinite(gy) || Math.abs(gy - y) > 1.4 || PH.blockedAt(px, pz, gy + 0.3, 0.38)) continue;
      let free = 0; for (let q = 0.4; q < 3; q += 0.4) { const fx = x + Math.sin(a) * (d + q), fz = z + Math.cos(a) * (d + q); if (PH.blockedAt(fx, fz, gy + 0.3, 0.3) || Math.abs(PH.groundAt(fx, fz, gy + 0.8) - gy) > 0.7) break; free += 0.4; }
      let clear = 1; for (let q = 0.5; q < d; q += 0.3) if (PH.blockedAt(x + Math.sin(a) * q, z + Math.cos(a) * q, gy + 0.3, 0.2)) clear = 0;
      const w = want ? Math.hypot(px - want.x, pz - want.z) : 0;
      const s = Math.abs(d - 1.7) * 0.8 + w * 0.7 - free * 0.5 - clear * 1.5; if (!best || s < best.s) best = { s, x: px, z: pz, y: gy };
    }
    return best;
  };
  window.stand = (x, z, y, want) => {
    let b = null; if (want) { const gy = G.physics.groundAt(want.x, want.z, want.free ? 99 : y + 1.4); if (Number.isFinite(gy) && Math.hypot(want.x - x, want.z - z) > 1 && (want.free || (Math.abs(gy - y) < 1.4 && !G.physics.blockedAt(want.x, want.z, gy + 0.3, 0.3)))) b = { x: want.x, z: want.z, y: gy }; }
    const h = G.hero; b ||= standBy(x, z, y, want); const p = b || { x, z, y };
    h.pos.set(p.x, p.y, p.z); h.vy = 0; h.onGround = true; h.angle = Math.atan2(x - p.x, z - p.z); G.doorCool = 1e9; G.time += 5;
    G.camRig.snap(); G.room?.resetCut?.(); for (let k = 0; k < 50; k++) { G.doorCool = 1e9; G.frame(1 / 20, false); if (G.state === 'dialog') P.settle(); }
    const here = Math.hypot(h.pos.x - p.x, h.pos.z - p.z) < 1.2;
    G.renderer.render();
    const v = h.pos.clone().set(x, y + 1.1, z).project(G.camera);
    const inf = G.renderer.info || G.renderer.renderer?.info || G.renderer.gl?.info; const ri = inf ? { calls: inf.render.calls, tris: inf.render.triangles } : {};
    return { ok: !!b, here, ...ri, room: G.room?.id || 'citadel', state: G.state, hero: [+(h.pos.x).toFixed(2), +(h.pos.z).toFixed(2)], sx: +((v.x + 1) / 2).toFixed(3), sy: +((1 - v.y) / 2).toFixed(3) };
  };
}, CH);
let n = fs.existsSync(OUT + '/cells.jsonl') ? fs.readFileSync(OUT + '/cells.jsonl', 'utf8').trim().split('\n').length : 0;
const take = async (row, res) => {
  const file = `${String(++n).padStart(3, '0')}-${row.name.replace(/[^\w.-]+/g, '_')}.jpg`;
  await page.screenshot({ path: `${OUT}/${file}`, type: 'jpeg', quality: 82 });
  fs.appendFileSync(OUT + '/cells.jsonl', JSON.stringify({ file, ...row, ...res }) + '\n');
  console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', file, JSON.stringify(res));
};
const go = (room, at) => ev(([room, at]) => {
  const G = game; if (room === 'citadel') { if (G.room) G.exitRoom(at || { x: G.world.well.x + 5, z: G.world.well.z + 5 }, true, true); }
  else { const R = G.regions.ensure(room, 'doors2312'); openAll(R); if (G.room !== R) G.enterRoom(room, null, true, true); }
  G.step(0.1); if (G.state === 'dialog') P.settle(); return G.room?.id || 'citadel';
}, [room, at]);
// (rooms all <from,to>: a slice of the registry, the temple's own rooms and the citadel's open air left out)
let ROOMS = ARG.split(',');
if (MODE === 'rooms' && ARG === 'all') { const [a, b] = (RANGE || '0,999').split(',').map(Number); ROOMS = (await ev(() => [...game.regions.of.keys()])).slice(a, b); console.log('rooms', a, b, ROOMS.join(' ')); }
if (MODE === 'rooms') for (const id of ROOMS) {
  try {
    await go(id);
    const ex = await ev(() => { const R = game.room, y0 = R.spawn ? game.physics.groundAt(R.spawn.x, R.spawn.z, 99) : 0; return R.exits.map((e) => ({ x: e.x, z: e.z, y: Number.isFinite(e.y) ? e.y : null, to: e.room || e.to, y0 })); });
    for (const e of ex) {
      const res = await ev(([e]) => { const G = game, R = G.room, y = e.y ?? G.physics.groundAt(e.x, e.z, (R.spawn?.y ?? 0) + 2.5); let w = null; for (const s of [R.entries?.[e.to], R.spawn]) if (s && Math.hypot(s.x - e.x, s.z - e.z) < 5) { w = s; break; } return stand(e.x, e.z, y, w); }, [e]);
      await take({ name: `${id}_to_${e.to}`, place: id, to: e.to, side: 'inside', at: [+e.x.toFixed(1), +e.z.toFixed(1)] }, res);
      if (res.room !== id) await go(id);
    }
  } catch (e) { console.log('FAILED', id, String(e.message).split('\n')[0]); }
}
if (MODE === 'spots') for (const s of ARG.endsWith('.js') ? await ev(fs.readFileSync(ARG, 'utf8')) : JSON.parse(fs.readFileSync(ARG, 'utf8'))) {   // (a .js file: an expression the page answers with such a list)
  try {
    await go(s.room);
    const res = await ev(async ([s]) => { const G = game; if (s.cell) { const m = await import('/src/game/temple161plan.js'); Object.assign(s, m.cellWorld(s.room, ...s.cell)); if (s.from) s.want = { ...m.cellWorld(s.room, ...s.from), free: true }; } if (G.room) openAll(G.room, !s.shut); const f = s.want || s, y = s.y ?? G.physics.groundAt(f.x, f.z, 99); const out = stand(s.x, s.z, y, s.want); if (s.mid) { G.room.steel.setOpen(true); for (let q = 0; q < s.mid; q++) G.frame(0.1, false); G.renderer.render(); } return { ...out, at: [+s.x.toFixed(1), +s.z.toFixed(1)] }; }, [s]);
    await take({ name: s.name, place: s.room, to: s.to || '', side: s.side || 'inside' }, res);
  } catch (e) { console.log('FAILED', s.name, String(e.message).split('\n')[0]); }
}
if (MODE === 'doors') {
  const list = await ev((region) => { const G = game, S = G.story, seen = new Map(), i0 = S.index;
    if (region !== 'citadel') G.regions.ensure(region, 'doors2312');
    S.chapters.forEach((c, i) => { S.index = i; let ds = []; const f0 = { ...G.flags }; Object.assign(G.flags, { c4_seals3: true }); try { ds = S.doors() || []; } catch { /* read elsewhere */ } for (const k of ['c4_seals3']) if (!(k in f0)) delete G.flags[k];
      for (const d of ds) { if (!Number.isFinite(d.x) || (d.region || 'citadel') !== region) continue; const k = [d.x.toFixed(1), d.z.toFixed(1), d.room].join(); if (!seen.has(k)) seen.set(k, { x: d.x, z: d.z, y: d.y ?? null, to: d.room || d.to, ch: c.key }); } }); S.index = i0; return [...seen.values()]; }, ARG);
  const [a, b] = (RANGE || '0,999').split(',').map(Number); console.log('doors', ARG, list.length);
  for (const d of list.slice(a, b)) {
    try {
      await ev((c) => setCh(c), d.ch); await go(ARG, { x: d.x + 1.5, z: d.z + 1.5 });
      const res = await ev(([d]) => { const G = game, PH = G.physics, y = d.y ?? PH.groundAt(d.x, d.z, 99); let L = null, want = null;
        // (the door's front: the side its way out lands on)
        try { for (const e of G.regions.ensure(d.to, 'doors2312')?.exits || []) { const q = e.to && G.story.exitTo(e.to); if (!q || !Number.isFinite(q.x)) continue; const m = Math.hypot(q.x - d.x, q.z - d.z); if (m > 0.2 && m < 8 && (!L || m < L.m)) L = { m, dx: (q.x - d.x) / m, dz: (q.z - d.z) / m }; } } catch { /* no way back read */ }
        if (L) for (const [q, s] of [[2.6, 0.5], [2.6, -0.5], [2.2, 0], [3.2, 0], [1.7, 0], [1.3, 0]]) { const x = d.x + L.dx * q - L.dz * s, z = d.z + L.dz * q + L.dx * s, gy = PH.groundAt(x, z, y + 1.6); if (Number.isFinite(gy) && Math.abs(gy - y) < 1.4 && !PH.blockedAt(x, z, gy + 0.3, 0.35)) { want = { x, z }; break; } }
        return { ...stand(d.x, d.z, y, want), front: !!want }; }, [d]);
      await take({ name: `${ARG}_to_${d.to}`, place: ARG, to: d.to, side: 'outside', at: [+d.x.toFixed(1), +d.z.toFixed(1)], ch: d.ch }, res);
    } catch (e) { console.log('FAILED', d.to, String(e.message).split('\n')[0]); }
  }
}
await browser.close(); console.log('done', ((Date.now() - t0) / 1000).toFixed(0) + 's');

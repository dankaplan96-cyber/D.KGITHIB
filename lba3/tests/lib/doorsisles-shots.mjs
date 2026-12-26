// DOORS-ISLES-2612: one picture of every outside door of an island from the play camera, Twinsen standing before it, and the same
// view drawn larger round the door (a capture tool, no verdict). After doors2312-shots.mjs; it also takes the shut doors.
//   SERVE=1 PORT=8461 node tests/lib/doorsisles-shots.mjs <outdir> <region[,region]> [from,to]      LIST=1: the list only
// ONLY=a,b: only doors whose id is one of these. FRONT=1: beside the play view, a look from 4.5 m before the door (<file>-f.jpg).
// AT=<cells.jsonl[,…]>: he stands where that run stood him (the same view before and after a repair).
// CH=<chapter key> (evacuation). FLAGS=a,b: story flags set true. EXTRA=<file.json>: [{region,id,x,z,ry?,y?}] more spots.
// QS='&x=old'. Writes <outdir>/<region>-<nn>-<id>.jpg (play view, 640x400), …-z.jpg (enlarged) and <outdir>/cells.jsonl. SwiftShader.
import { launch, open, menu } from './boot.mjs';
import fs from 'node:fs';
const [OUT, REGS, RANGE] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 640, height: 400 });
const ev = (f, a) => page.evaluate(f, a), t0 = Date.now(), sec = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
page.on('crash', () => { console.log('CRASHED'); process.exit(3); });
await open(page, '?nocine' + (process.env.QS || '')); await menu(page, 'new'); console.log(sec(), 'open');
await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)) { visibility: hidden !important; }' });
await ev(([ch, flags]) => {
  P.settle(); const G = game, S = G.story; G.testFreeze = true;
  const ci = S.chapters.findIndex((c) => c.key === ch); if (ci < 0) throw new Error('chapters: ' + S.chapters.map((c) => c.key));
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: ch }); for (const f of flags) G.flags[f] = true;
  S.index = ci; G.hero.hasBall = true; S.refreshCast?.(); G.settings.controls = 'classic'; P.settle();
  window.frontOf = (d) => {   // where he stands: before the door, a little to one side, on walkable floor
    const PH = G.physics, y = d.y ?? PH.groundAt(d.x, d.z, 99), out = [];
    const tryAt = (x, z, w) => { const gy = PH.groundAt(x, z, y + 1.4); if (Number.isFinite(gy) && Math.abs(gy - y) < 1.5 && !PH.blockedAt(x, z, gy + 0.3, 0.34)) out.push({ x, z, y: gy, w, a: tryAt.a }); };
    const angs = d.ry != null ? [d.ry] : [...Array(16).keys()].map((k) => k * Math.PI / 8);
    for (const a of angs) {
      tryAt.a = a; const dx = Math.sin(a), dz = Math.cos(a); let free = 0; if (d.ry == null) for (let q = 0.8; q < 4; q += 0.4) { if (PH.blockedAt(d.x + dx * q, d.z + dz * q, y + 0.3, 0.3)) break; free += 0.4; }
      if (d.ry == null) for (const q of [-0.4, -0.8, -1.2]) if (PH.blockedAt(d.x + dx * q, d.z + dz * q, y + 0.5, 0.2)) { free += 4; break; }
      for (const [q, s] of [[1.7, 1.3], [1.7, -1.3], [2.2, 1.3], [2.2, -1.3], [1.3, 1.2], [1.3, -1.2], [2.6, 1.1], [2.6, -1.1], [2.0, 0.8], [2.0, -0.8], [2.4, 0.4], [2.4, -0.4], [1.6, 0], [1.0, 0], [3.2, 0]]) { tryAt(d.x + dx * q - dz * s, d.z + dz * q + dx * s, free - 0.001 * out.length); }
    }
    out.sort((a, b) => b.w - a.w); return out;
  };
  window.shotAt = (d) => {
    const h = G.hero, C0 = d.stand ? [{ x: d.stand[0], y: d.stand[1], z: d.stand[2], a: d.ry ?? d.stand[3] ?? Math.atan2(d.stand[0] - d.x, d.stand[2] - d.z) }] : frontOf(d); let p = null; if (!C0.length) return { ok: false };
    for (const c of C0.slice(0, 12)) { p = c; h.pos.set(p.x, p.y, p.z); h.vy = 0; h.onGround = true; h.angle = p.a + Math.PI; G.doorCool = 1e9; for (let k = 0; k < 6; k++) G.frame(1 / 20, false); if (Math.hypot(h.pos.x - p.x, h.pos.z - p.z) < 0.4 && Math.abs(h.pos.y - p.y) < 0.3) break; }
    h.pos.set(p.x, p.y, p.z); h.vy = 0; h.onGround = true; h.angle = p.a + Math.PI; G.doorCool = 1e9; G.time += 5;
    G.camRig.snap(); G.room?.resetCut?.(); for (let k = 0; k < 40; k++) { G.doorCool = 1e9; G.frame(1 / 20, false); if (G.state === 'dialog') P.settle(); }
    if (G.state !== 'play') P.settle();
    G.renderer.render(); const C = G.camera, V = (y) => { const v = h.pos.clone().set(d.x, (d.y ?? p.y) + y, d.z).project(C); return [+((v.x + 1) / 2).toFixed(3), +((1 - v.y) / 2).toFixed(3)]; };
    return { ok: true, room: G.room?.id, state: G.state, hero: [+h.pos.x.toFixed(2), +h.pos.y.toFixed(2), +h.pos.z.toFixed(2)], moved: +Math.hypot(h.pos.x - p.x, h.pos.z - p.z).toFixed(2), dist: +Math.hypot(C.position.x - d.x, C.position.z - d.z).toFixed(1), at: V(1.35), foot: V(0), head: V(1.94), cam: [C.position.x, C.position.y, C.position.z].map((q) => +q.toFixed(1)) };
  };
  // the look from before the door: the first of a few free spots, nearest straight on; Twinsen stays in the picture
  window.frontCam = (d) => { const G = game, C = G.camera, h = G.hero, a = d.ry ?? h.angle + Math.PI, y = (d.y ?? h.pos.y), p0 = C.position.clone(), q0 = C.quaternion.clone();
    const o = d.front || [0, 4.5, 2.4]; C.position.set(d.x + Math.sin(a + o[0]) * o[1], y + o[2], d.z + Math.cos(a + o[0]) * o[1]); C.lookAt(d.x, y + 1.1, d.z); C.updateMatrixWorld(true); G.renderer.render(); C.position.copy(p0); C.quaternion.copy(q0); };
  window.zoomTo = (at, k) => { const C = G.camera, W = 640, H = 400; if (!at) C.clearViewOffset(); else { const w = W / k, h = H / k; C.setViewOffset(W, H, Math.max(0, Math.min(W - w, at[0] * W - w / 2)), Math.max(0, Math.min(H - h, at[1] * H - h / 2)), w, h); } C.updateProjectionMatrix(); G.renderer.render(); };
}, [process.env.CH || 'evacuation', (process.env.FLAGS || '').split(',').filter(Boolean)]);
const stood = {}; for (const f of (process.env.AT || '').split(',').filter(Boolean)) for (const l of fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)) { const e = JSON.parse(l); if (e.ok) stood[`${e.reg}|${e.id}|${Math.round(e.x)}|${Math.round(e.z)}`] = [...e.hero, e.cam ? Math.atan2(e.cam[0] - e.hero[0], e.cam[2] - e.hero[2]) : null]; }   // (and the way he faced: from the camera behind him)
const extra = process.env.EXTRA ? JSON.parse(fs.readFileSync(process.env.EXTRA, 'utf8')) : [];
for (const reg of REGS.split(',')) {
  const list = await ev(async ([reg, extra]) => {
    const G = game, S = G.story, R = G.regions.ensure(reg, 'doors2612'); if (G.room !== R) G.enterRoom(reg, null, true, true); for (let k = 0; k < 30; k++) { G.frame(0.1, false); if (G.state === 'dialog') P.settle(); }
    for (let k = 0; k < 20; k++) await new Promise((r) => setTimeout(r, 100));
    const out = [], put = (e) => { if (!Number.isFinite(e.x)) return; const o = out.find((q) => Math.hypot(q.x - e.x, q.z - e.z) < 1.7 && !(q.src === 'shut' && e.src === 'shut') && !(q.id === 'zport' && e.id === 'zport-gate')); if (o) { for (const k of ['room', 'ry', 'y', 'sillx', 'sillz']) o[k] ??= e[k]; o.also = (o.also ? o.also + '+' : '') + e.src + (e.id !== o.id ? ':' + e.id : ''); return; } out.push(e); };
    for (const d of R.shutDoors || []) put({ src: 'shut', id: d.id, x: d.sill?.x ?? d.x, z: d.sill?.z ?? d.z, y: d.y, ry: d.ry ?? null, own: !!d.own });
    const i0 = S.index; S.chapters.forEach((c, i) => { S.index = i; let ds = []; try { ds = S.doors() || []; } catch { /* elsewhere */ } for (const d of ds) if (d.region === reg) put({ src: 'door', id: d.house || d.room, x: d.x, z: d.z, y: d.y ?? null, room: d.room, ch: c.key }); }); S.index = i0;
    const ex = Array.isArray(R.exits) ? R.exits : []; for (const e of ex) if (e.room) put({ src: 'exit', id: e.room, x: e.x, z: e.z, y: e.y ?? null, room: e.room });
    for (const d of R.closedDoors || []) put({ src: 'closed', id: d.id, x: d.x, z: d.z, y: d.y });
    for (const d of R.quiet613 || []) put({ src: 'quiet', id: d.id, x: d.x, z: d.z, y: d.y ?? null });
    for (const d of extra) if (d.region === reg) put({ src: 'extra', ...d });
    { const a = reg === 'isle_undergas' && S.arsenal?.adit; const w = reg === 'zeelich' && R.lift?.works?.door; if (w) put({ src: 'extra', id: 'pump-works', x: w.x, z: w.z }); if (a) put({ src: 'extra', id: 'adit', x: a.x, z: a.z, y: a.y }); }
    // the way it faces: where its way out lands
    for (const d of out) { if (d.ry != null || !d.room) continue; { const q = R.entries?.[d.room]; if (q && Math.hypot(q.x - d.x, q.z - d.z) < 6 && Math.hypot(q.x - d.x, q.z - d.z) > 0.3) { d.ry = Math.atan2(q.x - d.x, q.z - d.z); continue; } } try { for (const e of G.regions.ensure(d.room, 'doors2612')?.exits || []) { const q = e.to && S.exitTo(e.to); if (!q || !Number.isFinite(q.x)) continue; const m = Math.hypot(q.x - d.x, q.z - d.z); if (m > 0.3 && m < 8) { d.ry = Math.atan2(q.x - d.x, q.z - d.z); break; } } } catch { /* none read */ } }
    return out;
  }, [reg, extra]);
  if (process.env.PRE) { console.log('pre', await ev((c) => { const r = eval(c); for (let k = 0; k < 20; k++) game.frame(0.1, false); return String(r); }, process.env.PRE)); }
  console.log(sec(), reg, list.length, 'doors'); const f = `${OUT}/${reg}-list.json`; fs.writeFileSync(f, JSON.stringify(list, null, 1));
  if (process.env.LIST) { for (const d of list) console.log(JSON.stringify(d)); continue; }
  await ev(() => { const G = game, s = G.room.spawn; if (s) { G.hero.pos.set(s.x, G.physics.groundAt(s.x, s.z, 99), s.z); G.hero.angle = s.a || 0; } G.camRig.snap(); for (let k = 0; k < 20; k++) G.frame(0.05, false); G.renderer.render(); }); await page.screenshot({ path: `${OUT}/${reg}-00-arrival.jpg`, type: 'jpeg', quality: 80 });
  const [a, b] = (RANGE || '0,999').split(',').map(Number);
  for (let i = a; i < Math.min(b, list.length); i++) {
    const d = list[i]; if (process.env.ONLY && !process.env.ONLY.split(',').includes(d.id)) continue; d.stand = stood[`${reg}|${d.id}|${Math.round(d.x)}|${Math.round(d.z)}`]; const file = `${reg}-${String(i + 1).padStart(2, '0')}-${d.id.replace(/[^\w.-]+/g, '_')}`;
    try {
      const res = await ev((d) => shotAt(d), d); if (!res.ok) { console.log('NOWHERE TO STAND', file, JSON.stringify(d)); fs.appendFileSync(OUT + '/cells.jsonl', JSON.stringify({ file, reg, i: i + 1, ...d, ...res }) + '\n'); continue; }
      await page.screenshot({ path: `${OUT}/${file}.jpg`, type: 'jpeg', quality: 85 });
      await ev(([at, k]) => zoomTo(at, k), [res.at, Math.max(1.5, Math.min(3, res.dist / 4.6))]); await page.screenshot({ path: `${OUT}/${file}-z.jpg`, type: 'jpeg', quality: 85 }); await ev(() => zoomTo(null));
      if (process.env.FRONT) { await ev((d) => frontCam(d), d); await page.screenshot({ path: `${OUT}/${file}-f.jpg`, type: 'jpeg', quality: 85 }); }
      fs.appendFileSync(OUT + '/cells.jsonl', JSON.stringify({ file, reg, i: i + 1, ...d, ...res }) + '\n'); console.log(sec(), file, JSON.stringify(res));
    } catch (e) { console.log('FAILED', file, String(e.message).split('\n')[0]); }
  }
}
await browser.close(); console.log('done', sec()); process.exit(0);

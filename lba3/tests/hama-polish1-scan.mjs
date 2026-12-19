// HAMA-POLISH-1 (docs/world-polish.md "Hamalayi"; docs/world-polish/HAMALAYI-AUDIT.he.md): an inventory of the Hamalayi
// as each story state of chapters 6 and 7 has it: the doors the story offers there (with each one's room), the people
// out (each one's feet against the support under him, sampled from his own height: a step, a deck, a ramp count, not
// the lowest terrain), the blockers with nothing drawn on them (a ray down onto each collider's top and four in at its
// sides, over the visible meshes), the dressing's own intrusion log, and overhead renders (a debug view for the audit
// sheet; not a play camera).
// STATES=a,b (default all, below); OUT=<dir under captures/hama-polish1> (default 'scan'); QUERY=hamapolish1=old;
// VIEWS='name:cx,cz,span;...' (overheads, local Hamalayi metres; taken in the first state only); NOVIEWS=1.
// Lists only; judges nothing. Automated runtime only (SwiftShader).
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = fileURLToPath(new URL('../captures/hama-polish1/' + (process.env.OUT || 'scan') + '/', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const { check } = checker();
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const DONE7 = { c7_started: true, c7_keeper: true, c7_ice: true, c7_mirrors: true, c7_lit: true, c7_sendell: true, c7_scope: true, c7_droneDown: true, c7_vent: true };   // (not c7_done: that moves the game on to chapter 8)
// [name, fixture, flags over it]
const ALL = [
  ['c6-land', 'base-09', null], ['c6-trip1', 'base-09-trip1', null], ['c6-up', 'new-09-top', null],
  ['c7-start', 'base-10', null], ['c7-lit', 'new-10-lit', null], ['c7-done', 'base-10', DONE7],
];
const WANT = (process.env.STATES || ALL.map((s) => s[0]).join(',')).split(',');
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 1400, height: 1400 });
const ev = (f, a) => page.evaluate(f, a);
async function load(fx, flags) {
  await open(page, Q);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(fx));
  await open(page, Q);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
  await ev((flags) => { const G = game; P.settle();
    if (flags) { Object.assign(G.flags, flags); G.story.applyFlags(); G.step(0.3); P.settle(); }
    G.testFreeze = true;
    if (G.room?.id !== 'hamalayi') { G.regions.ensure('hamalayi', 'scan'); G.enterRoom('hamalayi', { x: 4334, z: -38, a: 0 }, true, true); }
    G.step(0.5); P.settle(); G.step(0.5); P.settle(); }, flags);
}
let first = true;
for (const [name, fx, flags] of ALL.filter((s) => WANT.includes(s[0]))) {
  await load(fx, flags);
  const inv = await ev(async () => { const G = game, PH = G.physics, R = G.rooms.hamalayi, r1 = (v) => +(+v).toFixed(2), THREE = await import('three');
    const O = { x: 4300, z: 0 }, inPatch = (x, z) => Math.abs(x - O.x) < 118 && Math.abs(z - O.z) < 118, L = (x, z) => [r1(x - O.x), r1(z - O.z)];
    const sup = (x, z, y) => PH.groundAt(x, z, y + 1.2);
    const out = { chapter: G.flags.chapterKey, room: G.room?.id, hero: L(G.hero.pos.x, G.hero.pos.z), objective: G.hud?.objectiveText ?? document.querySelector('#objective')?.textContent ?? null };
    out.flags = Object.keys(G.flags).filter((k) => /^(c6_|c7_|ob_|ps_|oh_)/.test(k) && G.flags[k]).sort();
    out.doors = G.story.doors().filter((d) => d.region === 'hamalayi').map((d) => ({ room: d.room, house: d.house ?? null, at: L(d.x, d.z), r: d.r, prompt: !!d.prompt, y: r1(PH.groundAt(d.x, d.z, 60)) }));
    out.people = [];
    const seen = new Set();
    const add = (p, kind) => { if (!p?.pos || seen.has(p)) return; seen.add(p); if (!inPatch(p.pos.x, p.pos.z)) return; const vis = p.group ? p.group.visible : p.mesh ? p.mesh.visible : true;
      if (p.present === false || !vis) return; const g = sup(p.pos.x, p.pos.z, p.pos.y);
      out.people.push({ id: p.def?.id ?? p.name ?? p.id, kind, at: L(p.pos.x, p.pos.z), y: r1(p.pos.y), off: r1(p.pos.y - g), a: r1(p.angle ?? 0), st: p.st ?? null, seated: !!(p.seated || p.stop?.seat) }); };
    for (const p of G.npcs || []) add(p, 'npc');
    for (const p of G.walkers?.res || []) add(p, 'res');
    for (const e of G.enemies?.list || G.enemies || []) if (e?.pos) add(e, 'enemy');
    // blockers with nothing drawn (as tests/bpolish-ghosts.mjs)
    const vis = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; const m = Array.isArray(o.material) ? o.material[0] : o.material; return !(m && (m.visible === false || (m.transparent && m.opacity < 0.05) || m.colorWrite === false)); };
    const meshes = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && vis(o) && o.geometry) meshes.push(o); });
    const rc = new THREE.Raycaster(); const ghosts = []; let n = 0;
    for (const c of PH.colliders) {
      if (c.enabled === false || c.stair || !inPatch(c.x, c.z)) continue;
      const ext = c.type === 'cyl' ? c.r : Math.max(c.hw, c.hd);
      if (!(ext > 0)) continue;
      const ox = c.x + (ext + 0.5), floor = PH.groundAt(ox, c.z, c.top + 0.5);
      const fl = Number.isFinite(floor) ? Math.min(floor, c.top) : c.top - 1;
      if (!PH.stops(c, fl) && !PH.stops(c, fl - 0.5)) continue;
      n++;
      const cs = c.cos ?? 1, sn = c.sin ?? 0;
      const pts = c.type === 'cyl' ? [[0, 0], [c.r * 0.6, 0], [-c.r * 0.6, 0], [0, c.r * 0.6], [0, -c.r * 0.6]]
        : [[0, 0], [c.hw * 0.7, c.hd * 0.7], [-c.hw * 0.7, c.hd * 0.7], [c.hw * 0.7, -c.hd * 0.7], [-c.hw * 0.7, -c.hd * 0.7]].map(([lx, lz]) => [lx * cs + lz * sn, -lx * sn + lz * cs]);
      let seenTop = false;
      for (const [dx, dz] of pts) { rc.set(new THREE.Vector3(c.x + dx, c.top + 0.3, c.z + dz), new THREE.Vector3(0, -1, 0)); rc.far = 0.7; if (rc.intersectObjects(meshes, false).length) { seenTop = true; break; } }
      let seen = seenTop;
      if (!seen) {
        const y = Math.max(c.bottom, fl) + Math.min(1.0, (c.top - Math.max(c.bottom, fl)) / 2);
        const sides = c.type === 'cyl' ? [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [a, b, c.r]) : [[1, 0, c.hw], [-1, 0, c.hw], [0, 1, c.hd], [0, -1, c.hd]].map(([a, b, e]) => [a * cs + b * sn, -a * sn + b * cs, e]);
        for (const [ux, uz, e] of sides) { rc.set(new THREE.Vector3(c.x + ux * (e + 1), y, c.z + uz * (e + 1)), new THREE.Vector3(-ux, 0, -uz)); rc.far = 1.0 + 2 * e + 0.15; if (rc.intersectObjects(meshes, false).some((h) => h.distance >= 0.85)) { seen = true; break; } }
      }
      if (!seen) ghosts.push({ type: c.type, at: L(c.x, c.z), size: c.type === 'cyl' ? [r1(c.r)] : [r1(c.hw), r1(c.hd)], rot: r1(c.rot || 0), top: r1(c.top), bottom: r1(c.bottom), floor: r1(fl), block: !!c.block, noStand: !!c.noStand, name: c.name || c.id || c.tag || null });
    }
    out.blockers = n; out.ghosts = ghosts;
    out.dressLog = (R?.dress?.log || []).slice(0, 80);
    out.keys = Object.keys(R || {}).sort();
    return out; });
  fs.writeFileSync(path.join(OUT, `inventory-${name}.json`), JSON.stringify(inv, null, 1));
  const low = inv.people.filter((p) => p.off < -0.06), high = inv.people.filter((p) => p.off > 0.06 && !p.seated);
  console.log(`INV ${name} chapter ${inv.chapter} room ${inv.room} hero ${inv.hero} doors ${inv.doors.length} people ${inv.people.length} blockers ${inv.blockers} ghosts ${inv.ghosts.length}`);
  console.log(`  doors: ${inv.doors.map((d) => `${d.room}@${d.at}`).join(' ')}`);
  console.log(`  sunk >6cm: ${JSON.stringify(low.map((p) => [p.id, p.at, p.off]))}`);
  console.log(`  over >6cm: ${JSON.stringify(high.map((p) => [p.id, p.at, p.off, p.st]))}`);
  for (const g of inv.ghosts) console.log(`  GHOST ${g.type} at ${g.at} size ${g.size} rot ${g.rot} top ${g.top} bottom ${g.bottom} floor ${g.floor}${g.noStand ? ' noStand' : ''}${g.name ? ' ' + g.name : ''}`);
  if (inv.dressLog.length) console.log(`  dress log: ${JSON.stringify(inv.dressLog).slice(0, 1500)}`);
  check(`${name}: inventory taken in the Hamalayi`, inv.room === 'hamalayi', { room: inv.room });
  if (first && !process.env.NOVIEWS) {
    const views = (process.env.VIEWS || 'all:0,8,236;landing:-2,72,56;lhar:-6,10,64;lift:28,-22,44;monastery:36,-40,44;peak:-12,-64,44;basin:-46,-48,48').split(';').filter(Boolean).map((v) => { const [nm, s] = v.split(':'); const [cx, cz, span] = s.split(',').map(Number); return { n: nm, cx: cx + 4300, cz, span }; });
    for (const v of views) {
      await ev(({ cx, cz, span }) => { const G = game, cam = G.camera, h = G.hero;
        G.scene.fog && (G.scene.fog.near = 1e5, G.scene.fog.far = 2e5);
        const H = 900; cam.fov = 2 * Math.atan(span / 2 / H) * 180 / Math.PI; cam.aspect = 1; cam.near = 700; cam.far = 1200;
        cam.position.set(cx, H, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, cz); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
        G.camRig.update = () => {}; G.farCull && (G.farCull.update = () => {});
        G.scene.traverse((o) => { if (o.userData?.farHidden) o.visible = true; });
        G.renderer.render(); }, v);
      await page.screenshot({ path: path.join(OUT, `over-${v.n}.png`), timeout: 240000 });
      fs.writeFileSync(path.join(OUT, `over-${v.n}.json`), JSON.stringify(v));
    }
  }
  first = false;
}
await browser.close();
done();

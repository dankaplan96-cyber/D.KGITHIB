// DESERTHAC-2112 pictures (docs/lba-maturity/DESERTHAC-2112.md): the Hacienda from outside, chapter 4 (base-07-dig), the
// island built as in play. The play camera stands behind him; `top` and `ob-*` are review cameras.
// node tests/lib/deserthac2112-shots.mjs <outdir> [query] [names] (SERVE=1 answers this checkout)
import fs from 'node:fs';
import path from 'node:path';
import { launch, open, menu } from './boot.mjs';
const OUT = process.argv[2], Q = process.argv[3] || '', ONLY = process.argv[4]?.split(','); fs.mkdirSync(OUT, { recursive: true });
const save = JSON.parse(fs.readFileSync(new URL('../fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + Q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine' + Q); await menu(page, 'continue');
await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test'); });
if (process.env.PROBE) {
  const r = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position, T = G.physics.terrain, IN = (x, z) => x > 32 && x < 67 && z > -135 && z < -104, r2 = (v) => Math.round(v * 100) / 100;
    const rows = []; for (let z = -130; z <= -108; z++) { const q = []; for (let x = 32; x <= 64; x++) q.push(r2(T.heightAt(o.x + x, o.z + z)).toFixed(2)); rows.push(z + ': ' + q.join(' ')); }
    const cols = G.physics.colliders.filter((c) => typeof c.x === 'number' && IN(c.x - o.x, c.z - o.z)).map((c) => `${c.type} ${r2(c.x - o.x)},${r2(c.z - o.z)} ${c.type === 'cyl' ? 'r' + r2(c.r) : r2(c.hw) + 'x' + r2(c.hd)} top ${r2(c.top ?? 0)}${c.id ? ' ' + c.id : ''}`);
    const seen = new Set(), pts = []; const walk = (v, p, d) => { if (!v || typeof v !== 'object' || d > 5 || seen.has(v) || v.isObject3D || v.isMaterial || v.isBufferGeometry || ArrayBuffer.isView(v)) return; seen.add(v); if (typeof v.x === 'number' && typeof v.z === 'number' && (IN(v.x - o.x, v.z - o.z) || IN(v.x, v.z))) pts.push(p + ` ${r2(v.x - (v.x > 1000 ? o.x : 0))},${r2(v.z - (v.x > 1000 ? o.z : 0))} ${v.id || ''} r${v.r ?? ''}`); for (const k in v) walk(v[k], p + '.' + k, d + 1); }; walk(D, 'D', 0);
    const npcs = Object.values(G.npcs || {}).concat(G.actors || []).filter((n) => n?.pos && IN(n.pos.x - o.x, n.pos.z - o.z)).map((n) => (n.id || n.name) + ' ' + r2(n.pos.x - o.x) + ',' + r2(n.pos.y) + ',' + r2(n.pos.z - o.z));
    return { rows, cols, pts, npcs, all: G.story.doors().filter((d) => d.region === 'desert' && IN(d.x - o.x, d.z - o.z)).map((d) => JSON.stringify(d)) }; });
  fs.writeFileSync(path.join(OUT, 'probe.txt'), Object.entries(r).map(([k, v]) => k + '\n' + v.join('\n')).join('\n\n'));
}
// [name, x, z, facing]: the play camera; [name, null, top | [tx, ty, tz, yaw, pitch, dist]]
const SHOTS = [
  ['front', 48.5, -107.6, Math.PI], ['gate', 45.5, -112.2, Math.PI], ['courtyard', 47.9, -116.6, -2.3], ['court-east', 44.7, -120.6, 1.1], ['apron', 58.2, -112.6, -2.3], ['north', 46.5, -125.6, 0.5], ['west', 34.6, -124.0, 0.9], ['door', 59.2, -118.4, -1.5],
  ['top', null, 'top'], ['ob-south', null, [48, 2, -118, 0, 38, 30]], ['ob-east', null, [48, 2, -118, 50, 30, 28]], ['ob-north', null, [48, 2, -118, 180, 35, 28]], ['ob-court', null, [46.5, 2, -119, 20, 55, 14]],
  ['roofs', null, [46.5, 4, -118.5, 25, 42, 17]], ['cope', null, [47, 4.6, -115.2, 0, 60, 4]], ['front2', 48.4, -111.4, Math.PI], ['apron2', 56.2, -111.0, -2.75], ['ao-window', null, [46.85, 3.1, -122, 25, 12, 3.6]], ['ao-fountain', null, [46.05, 2.0, -119, 35, 28, 4.6]], ['ao-gate', null, [46.6, 2.9, -115, -20, 14, 7]], ['ao-west', null, [36.9, 4.2, -119.3, -62, 14, 6]],   // (DESERTAO-2212: close, over the shade)
].filter(([n]) => !ONLY || ONLY.includes(n));
for (const [name, x, z, a] of SHOTS) {
  await ev(([x, z, a]) => { const G = game, D = G.rooms.desert, o = D.group.position, h = G.hero, cam = G.camera;
    if (G.room !== D) G.enterRoom('desert', D.spawn, true); window.__u ||= G.camRig.update; h.hp = h.maxHp;
    if (x != null) { G.camRig.update = window.__u; (h.group || h.root || h.mesh || {}).visible = true;
      h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 3.2), o.z + z); h.angle = a; h.vy = 0; G.camRig.setMode?.('follow'); if (G.camRig.lba) G.camRig.lba.init = false; if (G.camRig.ch) G.camRig.ch.init = false;
      for (let i = 0; i < 40; i++) G.step(0.05); G.renderer.render(); return; }
    h.pos.set(o.x + 60, G.physics.groundAt(o.x + 60, o.z - 108, 40), o.z - 108); for (let i = 0; i < 10; i++) G.step(0.1);
    G.camRig.update = () => {}; const top = z === 'top', S = top ? [47, 2, -118, 0, 89.9, 44] : z, y = S[3] * Math.PI / 180, p = S[4] * Math.PI / 180, d = S[5], t = [o.x + S[0], S[1], o.z + S[2]];
    const set = () => { cam.fov = 42; cam.far = 1500; cam.up.set(0, top ? 0 : 1, top ? -1 : 0); cam.position.set(t[0] + Math.sin(y) * Math.cos(p) * d, t[1] + Math.sin(p) * d, t[2] + Math.cos(y) * Math.cos(p) * d); cam.lookAt(...t); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); };
    for (let i = 0; i < 6; i++) { G.step(0.05); set(); } G.renderer.render(); set(); G.renderer.render(); cam.up.set(0, 1, 0); }, [x, z, a]);
  await ev(() => { for (const e of document.querySelectorAll('div')) if (/^Learned along the way/.test(e.textContent || '') && e.children.length === 0) e.style.visibility = 'hidden'; });
  if (process.env.NOHUD) await page.addStyleTag({ content: 'body *{visibility:hidden!important} body canvas{visibility:visible!important}' });
  await page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 88, timeout: 180000 }); console.log('shot', name);
}
await browser.close();

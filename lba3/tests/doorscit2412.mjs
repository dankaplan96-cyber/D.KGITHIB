// DOORS-2412, the Citadel's doors outside (src/game/doorscit2412.js). No browser: the island is built in node as it is and
// with ?doorscit=old, and the two are compared: colliders, doors and houses the same but for the tavern's awning (its one
// pole and what is placed by it), and the cost in meshes and triangles. The rooms: OLD=doorscit node tests/fardoors2312.mjs
// node tests/doorscit2412.mjs
import { registerHooks } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
const ROOT = new URL('../', import.meta.url).href;
if (process.env.DC_SIDE) await one(process.env.DC_SIDE, process.env.DC_OUT); else main();

function main() {
  const T = fs.mkdtempSync((process.env.TMPDIR || '/tmp') + '/dc-'), R = {};
  for (const side of ['new', 'old']) {
    const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, DC_SIDE: side, DC_OUT: `${T}/${side}.json` }, encoding: 'utf8', maxBuffer: 1 << 28 });
    if (!fs.existsSync(`${T}/${side}.json`)) { console.log(r.stdout.slice(-1500), r.stderr.slice(-1500)); throw new Error('the build failed: ' + side); }
    R[side] = JSON.parse(fs.readFileSync(`${T}/${side}.json`, 'utf8'));
  }
  fs.rmSync(T, { recursive: true });
  const { new: N, old: O } = R; let fail = 0; const say = (ok, what, more = '') => { if (!ok) fail++; console.log(ok ? 'PASS' : 'FAIL', what, more); };
  const count = (a) => a.reduce((m, q) => m.set(q, (m.get(q) || 0) + 1), new Map()), A = count(N.cols), B = count(O.cols), gone = [], more = [];
  for (const [q, n] of A) if (n > (B.get(q) || 0)) more.push(q); for (const [q, n] of B) if (n > (A.get(q) || 0)) gone.push(q);
  // (a piece whose height is drawn by dice, a centimetre either way each time the island is built, is the same piece)
  for (const q of [...gone]) { const c = JSON.parse(q), i = more.findIndex((m) => { const d = JSON.parse(m); return d.x === c.x && d.z === c.z && d.hw === c.hw && d.r === c.r && Math.abs(d.top - c.top) < 0.02; }); if (i >= 0) { more.splice(i, 1); gone.splice(gone.indexOf(q), 1); } }
  const near = (q) => { const c = JSON.parse(q); return Math.abs(c.x + 48.2) < 6 && c.z > 24 && c.z < 30; };
  say([...gone, ...more].every(near), `1 ${N.cols.length} colliders: the same but for ${gone.length} gone and ${more.length} new before the tavern`, '\n     gone ' + gone.join(' ') + '\n     new ' + more.join(' '));
  say(N.doors === O.doors, '2 the ways in: where each stood');
  say(N.meshes - O.meshes <= 12, `3 the island: ${N.meshes - O.meshes} meshes and ${N.tris - O.tris} triangles more`);
  console.log(fail ? `VERDICT: FAIL (${fail})` : 'VERDICT: PASS'); process.exit(fail ? 1 : 0);
}

async function one(side, OUT) {
  const src = fs.readFileSync(new URL('./fardoors2312.mjs', import.meta.url), 'utf8'), a = src.indexOf('  registerHooks('), b = src.indexOf("  const THREE = await import('three')");
  const pre = src.slice(a, b).replace(/globalThis\.location = \{ search: .*?, href/, `globalThis.location = { search: '${side === 'old' ? '?doorscit=old' : ''}', href`);   // (the same browser stand-ins)
  await new (Object.getPrototypeOf(async function () {}).constructor)('registerHooks', 'ROOT', 'side', pre)(registerHooks, ROOT, side);
  const THREE = await import('three'), WD = await import(ROOT + 'src/game/world.js'), WZ = await import(ROOT + 'src/game/wizards.js'), LP = await import(ROOT + 'src/game/lba1places.js'), PK = await import(ROOT + 'src/game/pumproom.js');
  // (the hostel's door waits for its rooms' layouts, which the game fetches)
  const lay = async () => { globalThis.fetch = async (u) => ({ ok: true, json: async () => JSON.parse(fs.readFileSync(new URL(String(u).startsWith('file:') ? u : ROOT + String(u).replace(/^.*?assets\//, 'assets/').replace(/\?.*$/, '')), 'utf8')) }); await (await import(ROOT + 'src/game/lba1room.js')).preloadLba1Rooms(); };
  const scene = new THREE.Scene(), W = WD.buildWorld(scene), ph = W.physics; (await import(ROOT + 'src/game/spaceport.js')).buildSpaceport(W.root || scene, ph, W); WZ.buildWizardTent(W.root || scene, ph, W); await lay(); LP.buildLba1Door(W.root || scene, ph);
  const K = PK.buildPumpKiosk({ world: { ...W, root: W.root || scene, pumpKiosk: null }, physics: ph });
  let meshes = 0, tris = 0; scene.traverse((o) => { if (o.isMesh && o.geometry?.attributes?.position) { meshes++; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } });
  const cols = ph.colliders.map((q) => JSON.stringify(Object.fromEntries(Object.entries(q).filter(([, v]) => ['number', 'string', 'boolean'].includes(typeof v)).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(3) : v]))));
  const s = W.houses.find((h) => h.id === 'south'), named = []; scene.traverse((o) => { if (/tentdoor2412|wayin2312/.test(o.name)) named.push(o.name); });
  if (process.env.DC_LOG) fs.appendFileSync(process.env.DC_LOG, JSON.stringify({ side, named, heat: s.heat, poles: W.awningPoles?.filter((p) => p.house === 'south'), door: s.door, plate: (await import(ROOT + 'src/game/citadelpolish1.js')).plateSpot(s), front: s.front, groups: scene.children[0]?.children?.map((o) => o.name).filter(Boolean).slice(0, 60) }) + '\n');
  const doors = JSON.stringify([(W.houses || []).map((h) => [h.id, h.door]), K?.door]);
  fs.writeFileSync(OUT, JSON.stringify({ meshes, tris: Math.round(tris), cols, doors })); process.exit(0);
}

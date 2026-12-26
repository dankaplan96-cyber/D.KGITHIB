// DOORS-2312, the doorways in the rooms' far walls (src/game/fardoors2312.js). No browser: every room is built in node,
// once as it is and once with ?doors=old, and the two are compared.
//   1 the same rooms: exits, spawn, entries, colliders, lights, and the floor under a 0.5 m grid of each room
//   2 the cost: draws and triangles a room, new less old (at most 2 draws, 800 triangles)
//   3 every plain doorway leads somewhere the table knows, or is on the list of those left as they were
//   6 Desert Island is built: six ways in outside have their passage (the monster cave's is made in play), its colliders and ground are as before
//   5 (near walls) the same: where each leads is known, or it is on the list
//   4 no face shows outside its doorway: each corner's sight line passes the wall behind the frame, within its ends, under its top
// node tests/fardoors2312.mjs [out.json]      OLD=doorscit: against ?doorscit=old instead (DOORS-2412, the Citadel's rooms)
import { registerHooks } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
const ROOT = new URL('../', import.meta.url).href;
if (process.env.FD_SIDE) await one(process.env.FD_SIDE, process.env.FD_OUT);
else main();

function main() {
  const T = fs.mkdtempSync((process.env.TMPDIR || '/tmp') + '/fd-'), R = {};
  for (const side of ['new', 'old']) {
    const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, FD_SIDE: side, FD_OUT: `${T}/${side}.json` }, encoding: 'utf8', maxBuffer: 1 << 28 });
    if (!fs.existsSync(`${T}/${side}.json`)) { console.log(r.stdout.slice(-2000), r.stderr.slice(-2000)); throw new Error('the build failed: ' + side); }
    R[side] = JSON.parse(fs.readFileSync(`${T}/${side}.json`, 'utf8'));
  }
  fs.rmSync(T, { recursive: true });
  const N = R.new, O = R.old; let fail = 0; const say = (ok, what, more = '') => { if (!ok) fail++; console.log(ok ? 'PASS' : 'FAIL', what, more); };
  const ids = Object.keys(N.rooms).filter((id) => !/^bu/.test(id)), diff = [];
  for (const id of ids) for (const k of ['exits', 'spawn', 'entries', 'cols', 'lights', 'floor']) if (N.rooms[id][k] !== O.rooms[id]?.[k]) diff.push(id + '.' + k);
  say(!diff.length && Object.keys(N.rooms).length === Object.keys(O.rooms).length, `1 ${ids.length} rooms: exits, arrivals, colliders, lights and floor as with ?doors=old (the temple's are tests/doors2312.mjs's)`, diff.join(' '));
  const cost = ids.map((id) => ({ id, d: N.rooms[id].meshes - O.rooms[id].meshes, t: N.rooms[id].tris - O.rooms[id].tris })).filter((c) => c.d || c.t);
  const md = Math.max(...cost.map((c) => c.d)), mt = Math.max(...cost.map((c) => c.t));
  say(md <= 2 && mt <= 800, `2 ${cost.length} rooms changed: ${cost.filter((c) => c.d === 1).length} with 1 draw more, ${cost.filter((c) => c.d === 2).length} with 2; triangles at most +${mt}`, cost.filter((c) => c.d > 2 || c.t > 700).map((c) => `${c.id} +${c.d} +${c.t}`).join(' '));
  const drawn = N.doors.filter((d) => d.kind), left = N.doors.filter((d) => !d.kind), KNOWN = N.known;
  say(left.every((d) => KNOWN[d.id + '>' + d.to]), `3 ${N.doors.length} plain doorways: ${drawn.filter((d) => d.kind === 'out').length} to the open air, ${drawn.filter((d) => d.kind === 'in').length} to another room, ${left.length} left as they were`, '\n     ' + left.map((d) => `${d.id}>${d.to}: ${KNOWN[d.id + '>' + d.to] || 'NOT KNOWN'}`).join('\n     '));
  say(!N.leaks.length, '4 no face shows outside its doorway', N.leaks.slice(0, 12).join(' | '));
  { const n = N.near, un = n.filter((d) => !d.kind); say(un.every((d) => KNOWN[d.id + '>' + d.to]), `5 ${n.length} near doorways: ${n.filter((d) => d.kind === 'out').length} to the open air, ${n.filter((d) => d.kind === 'in').length} to another room, ${un.length} left as they were`, un.map((d) => '\n     ' + d.id + '>' + d.to + ': ' + (KNOWN[d.id + '>' + d.to] || 'NOT KNOWN')).join('')); }
  if (process.env.OLD) console.log('     changed:', cost.map((c) => `${c.id} +${c.d} draws +${c.t} tris`).join(', ')); else
  say(N.ways?.length === 6 && !O.ways?.length && N.desert.cols === O.desert?.cols && N.desert.ground === O.desert.ground, `6 Desert Island: ${N.ways?.length} ways in with a passage behind; its colliders and its ground as with ?doors=old`, JSON.stringify(N.ways));
  if (N.failed.length) console.log('     areas not built here:', N.failed.join('; '));
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({ cost, doors: N.doors }, null, 1));
  console.log(fail ? `VERDICT: FAIL (${fail})` : 'VERDICT: PASS'); process.exit(fail ? 1 : 0);
}

async function one(side, OUT) {
  registerHooks({ resolve(s, c, n) { if (s === 'three') return { url: ROOT + 'vendor/three/build/three.module.min.js', shortCircuit: true }; if (s.startsWith('three/addons/')) return { url: ROOT + 'vendor/three/examples/jsm/' + s.slice(13), shortCircuit: true }; return n(s, c); } });
  const any = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' || k === 'height' ? 64 : k === 'data' ? new Uint8ClampedArray(64 * 64 * 4) : any()), apply: () => any(), set: () => true });
  const canvas = () => ({ width: 64, height: 64, style: {}, getContext: () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'getImageData' || k === 'createImageData' ? (a, b, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, (w || a || 1) * (h || b || 1) * 4)), width: w || a, height: h || b }) : k === 'measureText' ? () => ({ width: 10 }) : () => any()), set: (t, k, v) => { t[k] = v; return true; } }), toDataURL: () => '', addEventListener() {} });
  globalThis.document = { createElement: () => canvas(), createElementNS: () => canvas(), addEventListener() {}, body: {}, documentElement: {}, querySelector: () => null, getElementById: () => null };
  globalThis.location = { search: side === 'old' ? (process.env.OLD ? `?${process.env.OLD}=old` : '?doors=old') : '', href: 'http://x/', hash: '' }; globalThis.window = globalThis; globalThis.addEventListener ??= () => {}; globalThis.localStorage = { getItem: () => null, setItem() {} };
  globalThis.ImageData = class { constructor(a, b, c) { if (typeof a === 'number') { this.width = a; this.height = b; this.data = new Uint8ClampedArray(a * b * 4); } else { this.data = a; this.width = b; this.height = c; } } };
  let s0 = 7; Math.random = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;   // (both sides the same dice)
  console.warn = console.info = () => {};
  const THREE = await import('three'), IN = await import(ROOT + 'src/game/interiors.js'), RG = await import(ROOT + 'src/game/regions.js'), PH = await import(ROOT + 'src/engine/physics.js'), FD = await import(ROOT + 'src/game/fardoors2312.js');
  const P0 = PH.Physics || Object.values(PH).find((c) => typeof c === 'function' && c.prototype?.groundAt), mk = () => new P0({ heightAt: () => -50, addPatch() {}, patches: [] });
  const scene = new THREE.Scene(), pr = IN.RoomBuilder.prototype, fi = pr.finish, BUILDERS = [];
  pr.finish = function () { BUILDERS.push(this); return fi.call(this); };
  const R = new RG.Regions(scene, mk(), () => {}), rooms = {}, failed = []; let ways = null, desert = null;
  // (the open islands have no rooms of this kind; an area built in node on its own dice, so one more draw of them earlier changes nothing here)
  for (const [gid, g] of R.groups) {
    if (['zeelich', 'hamalayi', 'ballastra', 'p68'].includes(gid) || gid.startsWith('isle_')) continue;
    s0 = 7; const ph = mk(); let r; try { r = g.build(scene, ph); } catch (e) { failed.push(gid + ' (' + String(e.message).slice(0, 60) + ')'); continue; }
    if (gid === 'desert') {   // (the island itself: its ways in outside, its colliders, its ground)
      const X = r.desert; ways = []; X.group.updateMatrixWorld(true); X.group.traverse((o) => { if (o.name === 'wayin2312') { const v = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); ways.push([+v.x.toFixed(1), +v.z.toFixed(1)]); } });
      const h = []; for (let x = 3340; x < 3560; x += 1) for (let z = -140; z < 90; z += 1) h.push(+ph.groundAt(x, z, 60).toFixed(3));
      desert = { cols: JSON.stringify(ph.colliders.map((q) => Object.entries(q).filter(([, v]) => typeof v !== 'object' && typeof v !== 'function').sort((a, b) => (a[0] < b[0] ? -1 : 1)))), ground: JSON.stringify(h) }; continue;
    }
    for (const [id, X] of Object.entries(r || {})) if (X?.group) rooms[id] = [X, ph];
  }
  const f3 = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? +v.toFixed(4) : typeof v === 'object' && v && (v.isObject3D || v.isMaterial) ? null : typeof v === 'function' ? 'fn' : v)), out = { rooms: {}, doors: [], near: [], ways, desert, leaks: [], failed, known: FD.LEFT || {} };
  for (const [id, [X, ph]] of Object.entries(rooms)) {
    let meshes = 0, tris = 0; X.group.traverse((o) => { if (o.isMesh) { meshes++; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
    const c = X.center || X.group.position, H = []; for (let x = -14; x <= 14; x += 0.5) for (let z = -14; z <= 14; z += 0.5) for (const y of [0.4, 3, 9]) H.push(+ph.groundAt(c.x + x, c.z + z, (c.y || 0) + y).toFixed(3));
    out.rooms[id] = { meshes, tris: Math.round(tris), exits: f3((X.exits || []).map((e) => ({ x: e.x, z: e.z, r: e.r, to: e.to, room: e.room }))), spawn: f3(X.spawn), entries: f3(X.entries), lights: f3((X.lights || []).map((l) => [l.position?.x, l.position?.y, l.position?.z, l.userData?.base])), cols: f3(ph.colliders.map((q) => Object.entries(q).filter(([, v]) => ['number', 'boolean', 'string'].includes(typeof v)).sort((a, b) => (a[0] < b[0] ? -1 : 1)))), floor: f3(H) };
  }
  if (side === 'new') for (const B of BUILDERS) for (const d of B.farDoors || []) {
    const e = FD.exitAt(B, d), to = e && FD.leadsTo(e); out.doors.push({ id: B.room.id, to: e ? (e.room ? 'R:' + e.room : e.to) : 'no exit', kind: to?.[0], place: to?.[1], w: d.p.w, h: d.p.h, y0: d.p.y0 });
  }
  if (side === 'new') for (const B of BUILDERS) for (const d of B.nearDoors || []) { const e = d.exit, to = e && FD.leadsTo(e); out.near.push({ id: B.room.id, to: e ? (e.room ? 'R:' + e.room : e.to) : 'no exit', kind: to?.[0], place: to?.[1], w: +d.w.toFixed(2), x: +d.x.toFixed(2), z: +d.z.toFixed(2) }); }
  const K = Math.tan(0.58) / Math.SQRT1_2;
  if (side === 'new') for (const B of BUILDERS) for (const d of B.farDoors || []) for (const S of d.sheets || []) for (let i = 0; i < S.length; i += 3) {
    const D = -S[i + 2], x = S[i] - d.side * D, y = S[i + 1] + K * D, { p } = d;   // (where its sight line crosses the wall's inner face)
    if (D < d.t - 0.05 || Math.abs(x - p.at) > p.w / 2 + 0.14 + 0.1 * D + 0.01 || x < 0.02 || x > d.L - 0.02 || y > p.y0 + p.h + 0.2) out.leaks.push(`${B.room.id} x${(x - p.at).toFixed(2)} y${(y - p.y0).toFixed(2)} d${D.toFixed(2)}`);
  }
  fs.writeFileSync(OUT, JSON.stringify(out)); process.exit(0);
}

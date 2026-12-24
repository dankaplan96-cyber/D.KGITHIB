// CHARROUND-2312 with LOADLIMIT-2312 (rows 453 and 462): a look-alike whose shape comes late still gets the look made for that person.
// In node, no browser; about 40 s: a line that answers late is made up, and 462's 8 s of nothing are waited for.
//   L1  the shapes, the bodies their hats are taken from, Leone's and Tamu's come after the start went on without them: until then the
//       stand-in; then each is the same, to the byte, as one that came in time, clothes, cloth and kit included
//   L2  only the two bodies the hats are taken from (Odo's, the clerk's) are late: the shape stands without a hat, and gets it when they come
//   L3  a model that comes at a later try, while the start still waits for Twinsen's own: its steps are done once, not twice.
//       ?loadlimit=old, told: what it was
//   node tests/latelook2312.mjs
import { existsSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as mod from 'node:module';
const ME = fileURLToPath(import.meta.url), ROOT = fileURLToPath(new URL('../', import.meta.url)).replace(/\\/g, '/');
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const HATTED = ['farmerA', 'archivist_b'];
if (process.argv[2] === 'run') {
  const [, , , q, kind] = process.argv, V3 = new URL('../vendor/three/', import.meta.url).href;
  mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
  globalThis.location = { search: q === '-' ? '' : q, hostname: 'localhost', href: 'http://localhost/' };
  let s0 = 7; Math.random = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
  const HELD = new Set(), tries = {}, open = {}, gate = {}; let twin = 0;
  globalThis.fetch = async (u) => {
    const f = ROOT + String(u).replace(/^\.\//, '').split('?')[0], n = (/poly\/(.+)\.json$/.exec(f) || [])[1];
    if (HELD.has(n)) { if (kind === 'tries') { if ((tries[n] = (tries[n] || 0) + 1) <= 4) return { ok: false, status: 503 }; } else await (gate[n] ??= new Promise((r) => { open[n] = r; })); }
    if (twin && n === 'twinsen') await new Promise((r) => setTimeout(r, twin));
    if (!existsSync(f)) return { ok: false, status: 404, json: async () => null, text: async () => '' };
    const b = readFileSync(f, 'utf8'); return { ok: true, status: 200, json: async () => JSON.parse(b), text: async () => b };
  };
  console.warn = () => {};
  const CH = await import('../src/game/characters.js'), KIT = await import('../src/game/npckit179.js'), { TWIN_POLYS, twinCast } = await import('../src/game/twins2312.js'), { clothCast } = await import('../src/game/cloth2312.js');
  const od = { tunic: '#b8603a', tunicTrim: '#f2d8a0', pants: '#6a5a4a', belt: '#4a3020', hat: '#e8cf7a' };
  const list = clothCast(twinCast([{ id: 'gurt', char: 'hesk_g', dress: 1 }, { id: 'tilde', char: 'ilka', dress: 1 }, { id: 'zp_tosk', char: 'xil', dress: 0, colors: { tunic: '#c8783a', tunicTrim: '#5a3a2a', belt: '#5a3a2a' } },
    { id: 'zr_yarra', char: 'nara_b', dress: 0, colors: { tunic: '#3f8a66', tunicTrim: '#f2c45a', belt: '#7a4a2a' } }, { id: 'zr_tuppa', char: 'zmole2_h', dress: 1 },
    { id: 'wiseman', char: 'lharElder', dress: 0, colors: { tunic: '#e2d4b4', tunicTrim: '#a8763a', belt: '#7a4a2a', pants: '#8a7a5a' }, kit: ['stick'] }, { id: 'sc_pupb', char: 'tim', dress: 2 }, { id: 'ow_tali', char: 'lulu_b', dress: 1 }, { id: 'bibi', char: 'pim', dress: 3 },
    { id: 'gleb', char: 'sphero2', dress: 0, colors: { tunic: '#4a6a8a', tunicTrim: '#c8a868', shoes: '#3a2a1a' }, kit: ['roundSpecs', 'notebook', 'satchel'] }, { id: 'zr_brask', char: 'oku_b', dress: 0, colors: { tunic: '#e8dcc4', tunicTrim: '#3a6a80', pants: '#5a6a8a' } },
    { id: 'bu_dunya', char: 'lharWoman', dress: 0, colors: { tunic: '#c86a3a', tunicTrim: '#f2e2b0', belt: '#6a3a1a', pants: '#c86a3a' }, kit: ['strawHat'] }, { id: 'kesa', char: 'lharWoman', dress: 3 }, { id: 'dg_clerk', char: 'archivist_b', dress: 1 }, { id: 'bu_odo', char: 'farmerA', dress: 0, colors: od, kit: [] },
    { id: 'leone', char: 'sphero2', dress: 1 }, { id: 'tamu', char: 'tim', dress: 1 }], CH.dressVariant), CH.dressVariant);
  const FEW = ['hesk_g_c', 'tim_c', 'sphero2_c', 'farmerA_d', 'xil_c', 'lulu_d', 'sphero2', 'tim'];   // (L3: a hatted one, one with eyes of its own, two of today's)
  for (const n of { late: [...TWIN_POLYS, ...HATTED, 'sphero2', 'tim'], hats: HATTED, tries: FEW }[kind] || []) HELD.add(n);
  if (kind === 'tries') twin = 16000;
  // a person as Npc builds one: the clothes, then the kit, whose fit is kept by its key (actors.js: a stand-in's own)
  const make = (d) => { const r = CH.createCharacter(d.char, d.colors || CH.dressVariant(d.char, d.dress)); if (d.kit?.length) KIT.attachKit(r, d.kit, d.char + (r.standIn ? '#s' : '')); return r; };
  const read = () => Object.fromEntries(list.map((d) => {
    const r = make(d), H = createHash('md5'); let t = 0;
    r.root.traverse((o) => { H.update([o.type, ...o.position.toArray(), ...o.scale.toArray()].map((x) => (typeof x === 'number' ? x.toFixed(6) : x)).join()); if (!o.isMesh) return; const G = o.geometry; t += (G.index ? G.index.count : G.attributes.position.count) / 3; for (const k of Object.keys(G.attributes).sort()) { const a = G.attributes[k].array; H.update(k); H.update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); } });
    return [d.id, { char: d.char, sha: H.digest('hex').slice(0, 10), tris: Math.round(t), standIn: r.standIn || null }];
  }));
  const t0 = performance.now(), out = {};
  try { await CH.preloadCharacters(); } catch (e) { out.fell = String(e.message || e).slice(0, 120); }
  out.start = Math.round((performance.now() - t0) / 100) / 10;
  if (!out.fell) {
    // (a sculpted stand-in takes seconds to make: only who is one is asked, of the hatted ones the body too)
    if (kind === 'late') { const P = CH.LATE_POLYS.length, one = make(list.find((d) => d.id === 'sc_pupb')); out.before = { standIn: one.standIn || null, late: P }; }
    if (kind === 'hats') out.before = read();
    for (const n of [...HELD].filter((n) => !HATTED.includes(n)).concat(HATTED)) { open[n]?.(); await new Promise((r) => setTimeout(r, 30)); }   // (the shapes before the bodies their hats come from)
    await new Promise((r) => setTimeout(r, 600));
    out.late = CH.LATE_POLYS.slice(); out.now = read();
  }
  process.stdout.write('RUN ' + JSON.stringify(out) + '\n'); process.exit(0);
}
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
const run = (...a) => new Promise((r) => { const p = spawn(process.execPath, [ME, 'run', ...a]); let o = '', e = ''; p.stdout.on('data', (d) => { o += d; }); p.stderr.on('data', (d) => { e += d; }); p.on('close', () => { const m = /^RUN (.*)$/m.exec(o); r(m ? JSON.parse(m[1]) : { fell: 'no answer: ' + e.slice(-300) }); }); });
const [here, late, hats] = await Promise.all(['here', 'late', 'hats'].map((k) => run('-', k))), [tries, triesOld] = await Promise.all(['-', '?loadlimit=old'].map((q) => run(q, 'tries')));
const ids = Object.keys(here.now || {}), off = (x) => (x.now ? ids.filter((id) => x.now[id]?.sha !== here.now[id].sha || x.now[id].standIn) : ['the start fell: ' + x.fell]);
check('L0  in time: nobody a stand-in', ids.length === 17 && ids.every((id) => !here.now[id].standIn) && !here.late.length, `${ids.length} people, the start ${here.start} s`);
check('L1  come after the start went on: the same as in time', late.before?.standIn === 'tim_c' && late.before.late === 0 && !off(late).length && late.start > 7.5 && late.start < 14, `the start ${late.start} s; ${off(late).join(', ') || 'all the same'}`);
{ const H = ['bu_odo', 'dg_clerk'], b = hats.before || {}; check('L2  without the hat\'s body: the shape, no hat; then with it', H.every((id) => b[id]?.standIn === b[id]?.char && b[id].tris > 1500 && b[id].tris < 4500 && b[id].sha !== here.now[id].sha) && !off(hats).length && H.every((id) => hats.late.includes(here.now[id].char)) && ids.every((id) => H.includes(id) || b[id]?.sha === here.now[id].sha),
  H.map((id) => `${id} ${b[id]?.tris} -> ${hats.now?.[id]?.tris} (in time ${here.now[id].tris})`).join(', ') + (off(hats).length ? '; not: ' + off(hats).join(', ') : '')); }
check('L3  at a later try, the start still waiting: its steps once', !off(tries).length && tries.start > 12, `the start ${tries.start} s; ${off(tries).join(', ') || 'all the same'}`);
console.log(`      L3  as it was (?loadlimit=old): ${off(triesOld).join(', ') || 'all the same'}`);
console.log(`latelook2312: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);

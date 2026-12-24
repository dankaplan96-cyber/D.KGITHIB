// CHARROUND-2312, clothes that shone like brass (src/game/cloth2312.js, ?charround2312=old-brass; the owner's yes of 23.12: people of chapters
// 1 to 4, Leone included, only the shine; his yes of 24.12: the people first met after chapter 4 as well, ?charround2312=old-laterbrass).
// In node, no browser. The clothes below are what story.npcDefs gives them on 23. and 24.12.
//   B1  each of the people named is cloth, skin, hair and metal exactly where their undyed body is, corner for corner
//   B2  before (the old switch) part of their cloth was read as brass (so B1 can fail)
//   B3  nobody else changes: whoever wears the same dye, whichever of the two is built first; a dyed miner's helmet keeps its shine
//   B4  only that changes: the same corners, colours, bones, meshes and materials; the step is where the people's list is made
//   B5  ?charround2312=old-laterbrass: only the later people as before; the lists here and in cloth2312.js are the same people
//   B6  the driver of the travel film's town cart (travelfilm.js, from chapter 2 on), under the same old-laterbrass
//   B7  the six Mosquibees, under ?charround2312=old-beebrass
//   node tests/brass2312.mjs
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as mod from 'node:module';
const ME = fileURLToPath(import.meta.url), ROOT = fileURLToPath(new URL('../', import.meta.url)).replace(/\\/g, '/');
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const NAMED = () => [
  { id: 'leone', char: 'sphero2', colors: { tunic: '#b87a9a', tunicTrim: '#f2e8d8' } }, { id: 'zr_rezz', char: 'sphero2', dress: 1 },
  { id: 'felix', char: 'ilka', colors: { tunic: '#e8c030', tunicTrim: '#a8861a', belt: '#3a3a44', pants: '#2a3a5a' } }, { id: 'pharmacist', char: 'ilka', dress: 1 },
  { id: 'pema', char: 'worker_b', dress: 2 }, { id: 'dg_surv', char: 'worker_b', dress: 1 }, { id: 'dg_porter', char: 'worker', dress: 1 }, { id: 'ih_brann', char: 'worker', dress: 1 },
  { id: 'dg_cook', char: 'farmerB', dress: 2 }, { id: 'pl_cafe', char: 'farmerB', colors: { tunic: '#b8463a', tunicTrim: '#f2e2c0', belt: '#6a3a1a', pants: '#5a4434' } },
  { id: 'l165_marit', char: 'farmerB', colors: { tunic: '#3a6a8a', tunicTrim: '#e8d8b0', belt: '#4a3a2a', pants: '#4a4a5a' } },
  { id: 'tamu', char: 'tim', dress: 1 }, { id: 'sc_in2', char: 'tim', dress: 1 }, { id: 'l165_teb', char: 'tim', dress: 1 }, { id: 'l165_teb2', char: 'tim', dress: 1 }, { id: 'cs_pim', char: 'tim', colors: { tunic: '#3a8a5a', tunicTrim: '#2a5a3a' } },
  { id: 'tobb', char: 'zbee1', dress: 5 }, { id: 'il_zuzz', char: 'zbee1', dress: 2 },
];
const LATER = () => [   // (Gideon, p68_docker2, wears dress 4 today, a clean one; the numbers move with the cast: one that shone is tried here)
  { id: 'lh_mira', char: 'farmerB', dress: 3 }, { id: 'hl_lhamo', char: 'farmerB', dress: 3, dressOf: 'lh_mira' }, { id: 'zc_petit', char: 'ilka', dress: 3 },
  { id: 'qc_matto', char: 'worker_b', dress: 5 }, { id: 'dp_tolli', char: 'worker_b', dress: 2 }, { id: 'p68_docker2', char: 'worker_b', dress: 1 },
  { id: 'bl_wenna', char: 'reed1', dress: 1 }, { id: 'bl_jory', char: 'reed1', dress: 2 }, { id: 'bl_corvin', char: 'reed2', dress: 1 }, { id: 'bl_sorrel', char: 'reed2', dress: 2 }, { id: 'bl_nuna', char: 'tessa', dress: 4 },
  { id: 'p68_milo', char: 'sphero2', dress: 1 }, { id: 'p68_fiddler', char: 'sphero2', dress: 2 }, { id: 'p68_swing', char: 'bunnyKid2', dress: 1 }, { id: 'p68_walker', char: 'spheroW2', dress: 1 },
  { id: 'p68_millhand', char: 'farmerB', dress: 2 }, { id: 'p68_haymaker', char: 'worker', dress: 1 },
];
const BEES = () => [
  { id: 'hs_worker1', char: 'zbee1', dress: 1 }, { id: 'mb_tend2', char: 'zbee1', dress: 1 }, { id: 'ld_load2', char: 'zbee1_b', dress: 1 }, { id: 'lf_queue', char: 'zbee1_b', dress: 1 },
  ...['mq_guard1', 'mq_guard2'].map((id) => ({ id, char: 'zbee1', colors: { tunic: '#8a2a2a', tunicTrim: '#e8c060' } })),
];
const OTHERS = () => [   // (chapters 1 to 4, a small part of them shining, not asked about by name: Marda; a Mosquibee in Zizi's dye; three in a miner's helmet; one in Tolli's dye; people without the fault, and undyed ones)
  { id: 'no_bee', char: 'zbee1', dress: 1 }, { id: 'marda', char: 'yorna', dress: 1 },
  { id: 'zo_marl', char: 'zmole2_b', dress: 1 }, { id: 'ug_gauge', char: 'zmole2_b', dress: 2 }, { id: 'zo_tull', char: 'zmole1_b', dress: 1 }, { id: 'nobody_named', char: 'worker_b', dress: 2 },
  { id: 'kip', char: 'archivist', dress: 1 }, { id: 'osk', char: 'dallan', dress: 1 }, { id: 'worker', char: 'worker', dress: 0 }, { id: 'vesk', char: 'vesk', dress: 0 }, { id: 'zoe', char: 'zoe', dress: 0 }, { id: 'arthur', char: 'arthur', dress: 0 }, { id: 'twinsen', char: 'twinsen', dress: 0 },
];
if (process.argv[2] === 'list') {   // (a process for each state of the switch: it is read once, when the modules load)
  const V3 = new URL('../vendor/three/', import.meta.url).href;
  mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
  globalThis.location = { search: process.argv[3] || '', hostname: 'localhost', href: 'http://localhost/' + (process.argv[3] || '') };
  globalThis.fetch = async (u) => { const f = ROOT + String(u).replace(/^\.\//, '').split('?')[0]; if (!existsSync(f)) return { ok: false, status: 404, json: async () => null, text: async () => '' }; const b = readFileSync(f, 'utf8'); return { ok: true, status: 200, json: async () => JSON.parse(b), text: async () => b }; };
  console.warn = () => {};
  const CH = await import('../src/game/characters.js'), { clothCast, CLOTH2312 } = await import('../src/game/cloth2312.js'); await CH.preloadCharacters(); await CH.loadPolys(['tessa', 'reed1', 'reed2', 'bunnyKid2', 'spheroW2']);
  const sha = (a) => createHash('sha1').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex').slice(0, 12);
  const read = (r) => { const kinds = [], rest = []; let all = 0, brass = 0; r.root.traverse((o) => { if (!o.isMesh) return; const g = o.geometry, m = g.attributes.lbaMat; rest.push(o.name, [o.material].flat().map((x) => x.type).join(), o.skeleton?.bones.length ?? 0); for (const k of Object.keys(g.attributes).sort()) (k === 'lbaMat' ? kinds : rest).push(k + ' ' + sha(g.attributes[k].array)); if (g.index) rest.push('index ' + sha(g.index.array)); if (m && o.isSkinnedMesh) for (const v of m.array) { all++; if (v === 0) brass++; } }); return { kinds: kinds.join(' '), rest: createHash('sha1').update(rest.join('\n')).digest('hex').slice(0, 12), brass: Math.round(brass / all * 100) }; };
  const both = [...NAMED(), ...LATER(), ...BEES(), ...OTHERS()]; if (process.argv[4] === 'back') both.reverse();
  const out = {}; for (const d of clothCast(both, CH.dressVariant)) out[d.id] = { ...read(CH.createCharacter(d.char, d.colors || CH.dressVariant(d.char, d.dress))), bare: read(CH.createCharacter(d.char)).kinds };
  { const src = readFileSync(ROOT + 'src/game/travelfilm.js', 'utf8'), film = Object.fromEntries([.../CART_DRIVER = \{(.*?)\}/.exec(src)[1].matchAll(/(\w+): '(#\w+)'/g)].map((m) => [m[1], m[2]]));
    if (/^if \(CLOTH2312\.on && CLOTH2312\.later\) CLOTH2312\.worn\.add\(CART_DRIVER\);/m.test(src) && CLOTH2312.on && CLOTH2312.later) CLOTH2312.worn.add(film);
    out.film_driver = { ...read(CH.createCharacter('worker', film)), bare: read(CH.createCharacter('worker')).kinds }; }
  process.stdout.write('LIST ' + JSON.stringify(out) + '\n'); process.exit(0);
}
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
const list = (...a) => { const o = spawnSync(process.execPath, [ME, 'list', ...a], { encoding: 'utf8', maxBuffer: 1 << 28 }), m = /^LIST (.*)$/m.exec(o.stdout || ''); if (!m) console.log((o.stderr || '').slice(0, 800)); return m ? JSON.parse(m[1]) : {}; };
const now = list(''), back = list('', 'back'), old = list('?charround2312=old-brass'), off = list('?charround2312=old'), later = LATER().map((d) => d.id), early = NAMED().map((d) => d.id), bees = BEES().map((d) => d.id), named = [...early, ...later, ...bees], half = list('?charround2312=old-laterbrass'), others = OTHERS().map((d) => d.id), say = (L) => L.join(' ');
{ const no = named.filter((id) => now[id]?.kinds !== now[id]?.bare); check('B1  cloth and metal exactly where the undyed body has them', Object.keys(now).length === named.length + others.length + 1 && !no.length, no.length ? 'not ' + say(no) : named.map((id) => `${id} ${old[id]?.brass}→${now[id].brass}%`).join(', ')); }
{ const no = named.filter((id) => !(old[id]?.brass > now[id]?.brass + 1));   // (of all corners: Sorrel of the hills has a few yellow pieces only)
   check('B2  before, part of their cloth was brass', !no.length, no.length ? 'not ' + say(no) : ''); }
{ const no = others.filter((id) => now[id]?.kinds !== old[id]?.kinds || back[id]?.kinds !== old[id]?.kinds), n2 = named.filter((id) => back[id]?.kinds !== now[id]?.kinds); check('B3  nobody else changes, in either order', !no.length && !n2.length, say([...no, ...n2]) || `${others.length} others`); }
{ // (with every step of the row off, some bodies are also back in their old hair or beard: compared where the body is the same)
  const no = [...named, ...others].filter((id) => now[id]?.rest !== old[id]?.rest), o2 = [...named, ...others].filter((id) => !off[id] || (off[id].rest === old[id]?.rest && off[id].kinds !== old[id].kinds) || (named.includes(id) && !(off[id].brass > now[id].brass + 1))), src = readFileSync(ROOT + 'src/game/peoples512.js', 'utf8'); check('B4  only that, and in the people\'s list', !no.length && /return clothCast\(twinCast\(/.test(src) && !o2.length, say([...no, ...o2])); }
{ const src = await import('../src/game/cloth2312.js'), no = [...later.filter((id) => half[id]?.kinds !== old[id]?.kinds), ...[...early, ...bees, ...others].filter((id) => half[id]?.kinds !== now[id]?.kinds)], miss = [...src.CLOTH, ...src.LATER, ...src.BEES].filter((id) => !named.includes(id)), more = named.filter((id) => ![...src.CLOTH, ...src.LATER, ...src.BEES].includes(id));
  check('B5  the later people have a switch of their own', !no.length && !miss.length && !more.length, say([...no, ...miss, ...more]) || `${later.length} later, ${early.length} early`); }
{ const d = now.film_driver, o = old.film_driver, h = half.film_driver; check('B6  the film cart\'s driver', d.kinds === d.bare && o.brass > d.brass + 1 && h.kinds === o.kinds && d.rest === o.rest, `${o.brass}→${d.brass}%`); }
{ const q = list('?charround2312=old-beebrass'), no = [...bees.filter((id) => q[id]?.kinds !== old[id]?.kinds), ...[...early, ...later, ...others].filter((id) => q[id]?.kinds !== now[id]?.kinds)]; check('B7  the Mosquibees have a switch of their own', !no.length, say(no) || bees.map((id) => `${id} ${old[id].brass}→${now[id].brass}%`).join(', ')); }
console.log(`VERDICT: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);

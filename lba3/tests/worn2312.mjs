// CHARROUND-2312, Dusa's figure (characters.js WORN_EARLY; the owner, 23.12, sent back Dusa's picture: "problem"). The mill's
// Dusa wore the old smooth stand-in (85,988 triangles): nothing fetched the finished one (3,220) for the place they were given.
//   D1  nobody is given a figure that nothing fetches in time: every on-demand look worn in the source is in a file whose
//       people wait for their models, or in WORN_EARLY
//   D2  after the start's own loading Dusa's is the finished figure; with ?charround2312=old-dusa the stand-in, as before
//   node tests/worn2312.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as mod from 'node:module';
const ME = fileURLToPath(import.meta.url), ROOT = fileURLToPath(new URL('../', import.meta.url)).replace(/\\/g, '/'), DIR = ROOT + 'assets/poly/';
if (process.argv[2] === 'dusa') {   // (a process of its own for each state of the switch, read once when the module loads)
  const V = new URL('../vendor/three/', import.meta.url).href;
  mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
  globalThis.fetch = async (u) => { const f = ROOT + String(u).split('?')[0]; return { ok: true, status: 200, json: async () => JSON.parse(readFileSync(f, 'utf8')) }; };
  if (process.argv[3]) globalThis.location = { search: process.argv[3], hostname: 'localhost', href: 'http://localhost/' + process.argv[3] };
  const CH = await import('../src/game/characters.js'); await CH.preloadCharacters();
  const r = CH.createCharacter('ztri4'); let t = 0; r.root.traverse((o) => { if (o.isMesh) t += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
  console.log('DUSA ' + JSON.stringify({ standIn: r.standIn || null, tris: Math.round(t) })); process.exit(0);
}
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: new URL('../vendor/three/build/three.module.min.js', import.meta.url).href, shortCircuit: true } : next(s, c)) });
const { TWIN_POLYS } = await import('../src/game/twins2312.js');   // (here only: the child above sets the address first, and the switches are read once)
let bad = 0;
const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
const few = (l) => (l.length ? l.slice(0, 6).join('; ') + (l.length > 6 ? ` … ${l.length}` : '') : '');
// D1: the looks with a finished figure that the start does not fetch, and who wears them
{
  const start = new Set(JSON.parse(readFileSync(DIR + 'index.json', 'utf8'))), src = readFileSync(ROOT + 'src/game/characters.js', 'utf8');
  const early = [...(/export const WORN_EARLY = \[([^\]]*)\]/.exec(src)?.[1] || '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
  if (/WORN_EARLY = \[[^\]]*\.\.\.TWIN_POLYS/.test(src)) early.push(...TWIN_POLYS);   // (the look-alikes' shapes, twins2312.js)
  const late = readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).filter((n) => !start.has(n) && !early.includes(n) && new RegExp(`^\\s+${n}: [[{]`, 'm').test(src));
  // (these hold their people back until loadPolys has brought the figures: ballastra.js READY, p68.js, ch17entry.js, principal68s3.js `ready`; contpeople2312.js only fetches, under the loading picture)
  const WAIT = /story\/(ballastra|balances|p68|ch17entry|ch18trial)\.js$|principal68s[357]\.js$|(peoples512|contpeople2312)\.js$|(characters|hands292|caps2312|sleeve2312|fit2312|childeyes2412)\.js$|engine\/rig\.js$|\/text\/|he-text/;
  const trap = [], walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = d + '/' + e.name; if (e.isDirectory()) walk(p); else if (e.name.endsWith('.js') && !WAIT.test(p)) readFileSync(p, 'utf8').split('\n').forEach((l, i) => { for (const m of l.replace(/^\s*\/\/.*/, '').matchAll(/['"](\w+)['"]/g)) if (late.includes(m[1])) trap.push(`${m[1]} in ${p.slice(ROOT.length)}:${i + 1}`); }); } };
  walk(ROOT + 'src');
  check('D1  nobody wears a figure that nothing fetches in time', late.length > 60 && early.includes('ztri4') && !trap.length, `${late.length} on-demand looks; early: ${early.join(' ')}${trap.length ? '; ' + few(trap) : ''}`);
}
// D2
if (mod.registerHooks) {
  const run = (q) => { const o = spawnSync(process.execPath, [ME, 'dusa', q], { encoding: 'utf8' }).stdout || '', m = /^DUSA (.*)$/m.exec(o); return m ? JSON.parse(m[1]) : null; };
  const a = run(''), b = run('?charround2312=old-dusa');
  check('D2  Dusa stands finished after the start; the old switch gives the stand-in', !!a && !a.standIn && a.tris < 4000 && !!b && b.standIn === 'ztri4' && b.tris > 50000, JSON.stringify({ now: a, old: b }));
} else console.log('SKIP  D2 (this node has no module hooks)');
console.log(bad ? `worn2312: ${bad} FAIL` : 'worn2312: PASS'); process.exit(bad ? 1 : 0);

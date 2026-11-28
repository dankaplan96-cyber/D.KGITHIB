// CHARS-175: the before/after pictures for the user's pick (docs/lba-maturity/CHARS-175.md), each row of the sheet before
// (the game as shipped) and after (?chars175=<row>), on lookdev.html: the game's own characters.js, rig.js and materials,
// the same light for before and after, the frozen idle (t = 0.5 s), Twinsen beside them for scale.
//   node tools/chars175-shots.mjs [rows]     → captures/chars-175/<row>-<shot>-<before|after>.png and shots.json (the rows'
//                                               captions, the tris of every look before and after); tools/chars175-sheet.py
//                                               lays them out as captures/chars-175/sheet.png
// game: LBA2's exterior camera (43.6°, 13.4 m, 38° down: lookdev cam=game) at 1280×720, cropped round the people;
// talk: a talk close-up on the first look's head (three-quarter); face: Nara's face as the user zoomed it (front and ¾,
// concerned, talking). Automated runtime only (SwiftShader, headless Chromium).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { serveLocal } from '../tests/lib/serve.mjs';
const OUT = fileURLToPath(new URL('../captures/chars-175/', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const g = (looks, extra = '') => ({ kind: 'game', looks, q: `c=twinsen,${looks.join(',')}&cam=game&light=outdoor&labels=0&props=0&gap=1.0&t=0.5${extra}` });
const talk = (look, fy, extra = '', fd = 1.25) => ({ kind: 'talk', looks: [look], q: `c=${look}&views=0.5&focus=head&fd=${fd}&fy=${fy}&cpitch=0.08&light=neutral&labels=0&props=0&grid=0&t=0.5&mouth=0.3${extra}` });
// the rows: id, caption, the switch for "after", the shots (each [before, after] where the two differ)
const ROWS = [
  { id: 'quetch', title: '1  Quetch adults', note: 'head ×1.3, body ×1.16, limbs ×1.25, shoulders ×1.08; women 0.90–0.92 → 0.95, men 0.97–0.98 → 1.0 (the Quetch guard, last, unchanged)', on: 'quetch',
    shots: [g(['zoe', 'gilbert', 'lharWoman', 'dallan', 'nell', 'farmerA', 'vguard']), talk('lharWoman', 0.02)] },
  { id: 'bunny', title: '2  Rabbibunnies', note: 'head ×1.7 (ears ×0.72 of it), body ×1.42, limbs ×1.55, legs 0.9; wizards stay taller than Twinsen (shown with row 9\'s clothes: the two rows share six models)', on: 'bunny',
    shots: [g(['mira', 'pippa', 'ilka', 'odile', 'magus']), talk('pippa', 0.0)] },
  { id: 'heads', title: '3  Heads (Quetch, Rabbibunny)', note: 'the tester\'s top item: talk close-ups, front', on: 'quetch,bunny',
    shots: [{ kind: 'heads', looks: ['farmerA', 'tarra', 'mira'], q: 'c=farmerA,tarra,mira&views=0&labels=0&props=0&grid=0&cy=1.9&ly=1.82&dist=3.1&gap=0.7&fov=30&light=neutral&t=0.5' }] },
  { id: 'grobo', title: '4  Grobos', note: 'legs 0.8 → 1.0, height ×1.07, eyes ×1.5, lighter brows, the lips 1.25× taller; Baldino and the Grobo guard (last two) unchanged', on: 'grobo',
    shots: [g(['doran', 'hesk', 'bram', 'yorna', 'baldino', 'vguardG']), { ...talk('doran', 0.15, '&mouth=0.6', 2.3), q: talk('doran', 0.15, '&mouth=0.6', 2.3).q.replace('views=0.5', 'views=0.15') }, { ...talk('hesk', 0.15, '&mouth=0.6', 2.3), q: talk('hesk', 0.15, '&mouth=0.6', 2.3).q.replace('views=0.5', 'views=0') }] },
  { id: 'joe', title: '5  Joe the Elf', note: 'height 0.74 → 0.66 (the same model)', on: 'joe', shots: [g(['joe'])] },
  { id: 'arthur', title: '6  Arthur: three options', note: 'A Skipper (life vest), B Tinkerer (goggles, apron), C Twinsen\'s heir (ponytail, red scarf)', on: 'arthur',
    shots: [{ ...g(['arthur']), after: g(['arthur_a', 'arthur_b', 'arthur_c']) }, { kind: 'talk3', looks: ['arthur'], q: 'c=arthur&views=0.5&labels=0&props=0&grid=0&cy=1.62&ly=1.55&dist=3.4&fov=30&light=neutral&t=0.5', after: { kind: 'talk3', looks: ['arthur_a', 'arthur_b', 'arthur_c'], q: 'c=arthur_a,arthur_b,arthur_c&views=0.5&labels=0&props=0&grid=0&cy=1.62&ly=1.55&dist=3.4&gap=0.75&fov=30&light=neutral&t=0.5' } }] },
  { id: 'wannie', title: '7  Wannies', note: 'height 0.95 → 1.06, 0.74 → 0.9; orange-brown fur; dark hoods outdoors on Zeelich (the street\'s Old Grumm and Mother Snuff)', on: 'wannie',
    shots: [{ ...g(['zmole1', 'zmole2', 'zmole1_b']), after: g(['zmole1', 'zmole2', 'zmole1_b', 'zmole1_h', 'zmole2_h']) }, { ...talk('zmole1', 0.05, '', 2.2), after: talk('zmole1_h', 0.05, '', 2.2) }] },
  { id: 'franco', title: '8  Francos', note: 'orange skin, big long eyes, a bigger mouth; the face rigid on the head (pivot under the face)', on: 'franco',
    shots: [g(['nara', 'oku', 'clerk', 'keeper_b']), { ...talk('nara', -0.1), after: talk('nara', 0.23) }] },
  { id: 'nara', title: '8b Nara\'s face (the user\'s zoom)', note: 'front and ¾, concerned and talking: before ~1 % of the eyes and 13 % of the mouth sank; after 0 %', on: 'franco',
    shots: [0, 0.7].map((v) => ({ kind: 'talk', looks: ['nara'], q: `c=nara&views=${v}&focus=head&fd=0.95&fy=-0.13&cpitch=0.05&labels=0&props=0&grid=0&t=0.5&light=neutral&face=concerned&mouth=0.8`, fyAfter: 0.1 })) },
  { id: 'citadel', title: '9  Citadel\'s clothes', note: 'shirts and jackets to the hips over trousers, a knee dress, aprons, bright colours (Ilka, the desert scientist, keeps hers)', on: 'bunny,citadel',
    shots: [g(['mira', 'pippa', 'farmerB', 'farmerB_b', 'weaver', 'odile'])] },
  { id: 'keraooc', title: '10 Ker\'aooc a Sphero', note: 'blue robe, tall blue hat with the white pompom, long white beard', on: 'keraooc',
    shots: [g(['keraooc', 'sphero1']), { kind: 'talk', looks: ['keraooc'], q: 'c=keraooc&views=0.45&labels=0&props=0&grid=0&cy=1.35&ly=1.05&dist=3.0&fov=30&light=neutral&t=0.5&mouth=0.3' }] },
  { id: 'clips', title: '11 Clips: walk, talk, sit', note: 'the riskiest new bodies in motion (frozen frames): a Quetch, a Rabbibunny, a Grobo, a hooded Wannie, Nara (pivots moved), Ker\'aooc (new rig), Arthur B', on: 'new',
    shots: [['walk', 0.4, ''], ['talk', 0.9, '&mouth=0.7'], ['sit', 1.2, '']].map(([a, t, x]) => {
      const q = (L) => `c=${L}&views=0.9&anim=${a}&t=${t}&labels=0&props=0&grid=0&cy=1.5&ly=0.95&dist=10.8&gap=0.9&fov=30&light=neutral${x}`;
      return { kind: 'clips', looks: [], q: q('lharWoman,pippa,doran,zmole1,nara,keraooc,arthur'), after: { kind: 'clips', looks: [], q: q('lharWoman,pippa,doran,zmole1_h,nara,keraooc,arthur_b') } };
    }) },
];
const only = process.argv[2] ? process.argv[2].split(',') : null;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const tris = {};
async function shoot(spec, on, file) {
  const big = spec.kind === 'game', W = big ? 1280 : spec.kind === 'clips' ? 820 : spec.kind === 'heads' || spec.kind === 'talk3' ? 1200 : 560, H = big ? 720 : 560;
  const p = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: big ? 2 : 1 });
  await serveLocal(p);
  p.on('pageerror', (e) => console.error('pageerror', e.message));
  let q = spec.q + (on ? '&chars175=' + on : '');
  if (on && spec.fyAfter != null) q = q.replace(/fy=[-0-9.]+/, 'fy=' + spec.fyAfter);
  await p.goto('http://localhost:8123/lookdev.html?' + q, { timeout: 300000 });
  await p.waitForFunction(() => window.lookdev, null, { timeout: 300000 });
  await p.evaluate(() => window.lookdev.render());
  const info = await p.evaluate(() => window.lookdev.rigs.map((r) => { let t = 0; r.root.traverse((o) => { if (o.isMesh && o.geometry) t += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); return { t: Math.round(t), h: +(r.height * r.root.scale.y).toFixed(2) }; }));
  const names = q.match(/c=([^&]*)/)[1].split(',');
  names.forEach((n, i) => { (tris[n] ||= {})[on ? 'after' : 'before'] = info[i]; });
  let clip;
  if (big) {   // (round the people: 67 px a metre at the target's distance; the row centred on x = 0, the floor ~1 m under the centre)
    const n = names.length, wm = n * 1.0 + 1.4, cx = 640, cy = 360;
    clip = { x: Math.max(0, cx - wm * 34), y: cy - 150, width: Math.min(1280, wm * 68), height: 245 };
  }
  await p.screenshot({ path: file, clip });
  await p.close();
}
const meta = [];
for (const row of ROWS) {
  if (only && !only.includes(row.id)) continue;
  row.shots.forEach((s, i) => meta.push({ row: row.id, i, kind: s.kind }));
  for (const [i, s] of row.shots.entries()) {
    await shoot(s, '', path.join(OUT, `${row.id}-${i}-before.png`));
    await shoot(s.after || s, row.on, path.join(OUT, `${row.id}-${i}-after.png`));
    console.log('row', row.id, 'shot', i);
  }
}
const file = path.join(OUT, 'shots.json');
const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { tris: {} };
fs.writeFileSync(file, JSON.stringify({ rows: ROWS.map(({ id, title, note, shots }) => ({ id, title, note, n: shots.length })), tris: { ...prev.tris, ...tris } }, null, 1));
await browser.close();

// PLACE-324 (the user, 3.12: "Things stand in odd places. For example, the tap at the entrance to Twinsen's house is in
// a strange spot. Is there a way to know where the logical place of each thing is? Scan the whole game."): every
// outdoor area and every room, each placed piece checked against a small rule for its purpose (a tap on a wall by a
// door, a bench's back to a wall, a lamp at a path's edge, goods against a building, a sign facing its approach, a pot
// by a wall or door, nothing before a door or in a narrow way). The rules and their measures: tests/lib/placelogic.mjs.
// The collection is tests/place-scan.mjs's (tests/lib/placerec.js, placecollect.js, placeout.js), new game state.
// REPORT ONLY: no finding fails; it ranks them, worst first, for the user to choose which to fix.
//   FROM=<dump.json>   judge a saved collection (place-scan's or this script's DUMP=), no browser
//   DUMP=<file.json>   save the raw collection
//   OUT=<dir>          findings.json, ranked.md, the thumbnails and the contact sheets (default captures/place-324)
//   DOC=<file.md>      write the ranked tables between the file's <!-- place-logic:begin/end --> markers
//                      (default docs/lba-maturity/PLACE-324.md, if it has them)
//   SHOTS=0            no thumbnails; SHOTS_TOP=n (default 90) the first n rows, plus SHOTS_AREA=k (default 3) per area
// Run: SERVE=1 BOOT_TIMEOUT=900000 node tests/place-logic.mjs   (~5 min with thumbnails). Automated runtime only.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runAll } from './lib/placelogic.mjs';

const here = (f) => fileURLToPath(new URL(f, import.meta.url));
const lib = (f) => here('./lib/' + f);
const OUT = process.env.OUT || here('../captures/place-324');
fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;

// place-scan's LEFT list (measured and left by design): read from its source, so a row it already explains is marked
function leftList() {
  try {
    const src = fs.readFileSync(here('./place-scan.mjs'), 'utf8');
    const i = src.indexOf('const LEFT = ['), j = src.indexOf('\n];', i);
    return Function('return ' + src.slice(i + 'const LEFT = '.length, j + 2))();
  } catch { return []; }
}

let page = null, browser = null, data;
if (process.env.FROM) data = JSON.parse(fs.readFileSync(process.env.FROM));
else {
  const { launch, open, menu } = await import('./lib/boot.mjs');
  ({ browser, page } = await launch({ width: 960, height: 540 }));
  page.setDefaultTimeout(1800000);
  await page.addInitScript({ path: lib('placerec.js') });
  const THREE_SRC = fs.readFileSync(here('../vendor/three/build/three.module.min.js'), 'utf8');
  await page.route('**/vendor/three/build/three.module.min.js', (route) => route.fulfill({ status: 200, headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' },
    body: THREE_SRC + "\nimport * as __PLACE_T from './three.module.min.js'; globalThis.__PLACE_REC?.three?.(__PLACE_T);\n" }));
  await open(page, '?nocine');
  await menu(page, 'new');
  await page.addScriptTag({ path: lib('placecollect.js') });
  await page.addScriptTag({ path: lib('placeout.js') });
  data = await page.evaluate(async (ONLY) => {
    const G = game; await PLACE.init();
    for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    G.regions.ensureAll('test'); G.step(0.1);
    const ids = ['citadel', ...Object.keys(G.rooms)].filter((id) => (id === 'citadel' || G.regions.centreOf(id)) && (!ONLY || ONLY.includes(id)));
    const D = PLACE.collect(ids);
    const outIds = ids.filter((id) => D[id]?.outdoor);
    const O = await PLACE.collectOut(outIds);
    for (const id of outIds) D[id].out = O[id];
    return D;
  }, ONLY);
  if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(data));
}

const { res, fixtures, missing, paths } = runAll(data, { only: ONLY });
const LEFT = leftList();
// (only where place-scan's finding is the same complaint: its path/walk for ours, its door for ours)
const SAME = { path: ['path', 'walk'], narrow: ['walk'], door: ['door'] };
const leftOf = (f) => LEFT.find(([r, k, it, why, near, rad = 0.6]) => r === f.area && (SAME[f.rule] || []).includes(k) && (it === '*' || it === f.item) && near && Math.hypot(f.at[0] - near[0], f.at[1] - near[1]) < rad);
// one row per piece: its worst rule first, the others after it
const rows = new Map();
for (const r of res) for (const f of r.find) {
  const k = f.area + '#' + f.frame; const L = leftOf(f);
  if (L) { f.left = L[3]; f.sev *= 0.1; }
  const row = rows.get(k); if (!row) rows.set(k, { ...f, also: [] }); else if (f.sev > row.sev) { row.also.push(row.rule); Object.assign(row, { left: null, ...f, also: row.also }); } else row.also.push(f.rule);
}
const ranked = [...rows.values()].sort((a, b) => b.sev - a.sev);
ranked.forEach((f, n) => { f.n = n + 1; });
const byRule = {}, byArea = {}, rowsArea = {};
for (const r of res) for (const f of r.find) { byRule[f.rule] = (byRule[f.rule] || 0) + 1; byArea[f.area] = (byArea[f.area] || 0) + 1; }
for (const f of ranked) rowsArea[f.area] = (rowsArea[f.area] || 0) + 1;
const coverage = res.map((r) => ({ area: r.id, pieces: r.pieces, kinds: r.kinds, doors: r.doors, doorsFacing: r.doorsFacing, walks: r.walks, paths: r.paths, unjudged: r.unjudged, lampNote: r.lampNote, findings: byArea[r.id] || 0 }));
fs.writeFileSync(path.join(OUT, 'findings.json'), JSON.stringify({ rows: ranked.map(({ hull, y0, y1, ...f }) => f), byRule, byArea, coverage, fixtures, missing }, null, 1));

// --- the tables (markdown)
const esc = (s) => String(s ?? '').replace(/\|/g, '/');
const line = (f) => `| ${f.n} | ${f.area} | ${esc(f.item)}${f.kind ? ' (' + f.kind + ')' : ''} | ${f.at.join(', ')} | **${f.rule}**${f.also.length ? ' +' + [...new Set(f.also)].join(', +') : ''}: ${esc(f.what)}. ${esc(f.measure)} | ${esc(f.spot)}${f.left ? ' — *by design (place-scan LEFT): ' + esc(f.left) + '*' : ''}${f.moves ? ' — *moves with it: ' + esc(f.moves) + '*' : ''} |`;
const head = '| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |\n|---|---|---|---|---|---|';
let md = `Generated by \`tests/place-logic.mjs\` (new game state; automated runtime only). ${ranked.length} pieces flagged (${Object.values(byRule).reduce((a, b) => a + b, 0)} findings) in ${Object.keys(rowsArea).length} of ${res.length} areas and rooms. Numbers match the thumbnails in \`captures/place-324/\`.\n\n`;
md += '### Counts per rule\n\n| rule | findings |\n|---|---|\n' + Object.entries(byRule).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`).join('\n') + '\n\n';
md += '### Counts per area (flagged pieces / findings / pieces judged)\n\n| area | flagged | findings | pieces | doors (facing known) | walkways | path data |\n|---|---|---|---|---|---|---|\n' + coverage.filter((c) => c.findings || /^(citadel|zeelich|desert|hamalayi|ballastra|bl_|p68|isle_)/.test(c.area)).sort((a, b) => b.findings - a.findings).map((c) => `| ${c.area} | ${rowsArea[c.area] || 0} | ${c.findings} | ${c.pieces} | ${c.doors} (${c.doorsFacing}) | ${c.walks} | ${c.paths ? 'yes' : 'no'} |`).join('\n') + `\n\nRooms with no finding: ${coverage.filter((c) => !c.findings).length} (every room listed in \`captures/place-324/findings.json\` coverage).\n\n`;
md += '### Top 30 across the game\n\n' + head + '\n' + ranked.slice(0, 30).map(line).join('\n') + '\n\n';
md += '### Per area, worst first\n\n';
for (const a of [...new Set(ranked.map((f) => f.area))]) md += `#### ${a}\n\n${head}\n${ranked.filter((f) => f.area === a).map(line).join('\n')}\n\n`;
fs.writeFileSync(path.join(OUT, 'ranked.md'), md);
const DOC = process.env.DOC || here('../docs/lba-maturity/PLACE-324.md');
if (fs.existsSync(DOC)) {
  const t = fs.readFileSync(DOC, 'utf8'), a = t.indexOf('<!-- place-logic:begin -->'), b = t.indexOf('<!-- place-logic:end -->');
  if (a >= 0 && b > a) fs.writeFileSync(DOC, t.slice(0, a) + '<!-- place-logic:begin -->\n' + md + t.slice(b));
}

console.log(`PLACE-LOGIC ${res.length} areas and rooms, ${res.reduce((a, r) => a + r.pieces, 0)} pieces; Citadel path data ${paths ? 'read' : 'MISSING'}; ${ranked.length} flagged, ${Object.values(byRule).reduce((a, b) => a + b, 0)} findings`);
console.log('PLACE-LOGIC by rule ' + JSON.stringify(byRule));
console.log('PLACE-LOGIC by area ' + JSON.stringify(byArea));
for (const f of fixtures) { const r = ranked.find((x) => x.fixture === f.label); console.log(`PLACE-LOGIC fixture ${f.label}: ${r ? `row #${r.n} (${r.rule})` : 'not flagged'}`); }
if (missing.length) console.log('PLACE-LOGIC fixtures not found among the pieces: ' + missing.map((f) => f.label).join('; '));
for (const f of ranked.slice(0, 15)) console.log(`  #${f.n} ${f.area} ${f.item} at ${f.at.join(', ')}: ${f.rule} — ${f.what}`);

// --- thumbnails (a nearer look from the game camera's side, the piece outlined red) and contact sheets
if (page && process.env.SHOTS !== '0') {
  const TOP = +(process.env.SHOTS_TOP || 90), PER = +(process.env.SHOTS_AREA || 3);
  const pick = new Set(ranked.slice(0, TOP).map((f) => f.n));
  for (const a of new Set(ranked.map((f) => f.area))) ranked.filter((f) => f.area === a).slice(0, PER).forEach((f) => pick.add(f.n));
  const shots = ranked.filter((f) => pick.has(f.n)).sort((a, b) => (a.area === b.area ? a.n - b.n : a.area < b.area ? -1 : 1));
  // (the single thumbnails are kept outside the checkout: the sheets are what is kept; THUMBS=<dir> keeps them)
  const tdir = process.env.THUMBS || fs.mkdtempSync(path.join(os.tmpdir(), 'place-324-')); fs.mkdirSync(tdir, { recursive: true });
  for (const f of shots) {
    try {
      const stood = await page.evaluate(([id, w]) => PLACE.stage(id, w), [f.area, f.world]);
      const xs = f.hull.map((p) => p[0]), zs = f.hull.map((p) => p[1]);
      const box = { hull: [[Math.min(...xs), Math.min(...zs)], [Math.max(...xs), Math.min(...zs)], [Math.max(...xs), Math.max(...zs)], [Math.min(...xs), Math.max(...zs)]], y0: f.y0, y1: f.y1, color: 0xff2020 };
      const url = await page.evaluate(([w, o]) => PLACE.close(w, o, 5.5), [f.world, [box]]);
      fs.writeFileSync(path.join(tdir, String(f.n).padStart(3, '0') + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
      f.shot = true; f.stood = !!stood;
    } catch (e) { console.log(`  shot #${f.n} failed: ${String(e).slice(0, 120)}`); }
  }
  await browser.close(); browser = null;
  const items = ranked.filter((f) => f.shot).map((f) => ({ n: f.n, cap: `#${f.n} ${f.area} ${f.item} (${f.at.join(', ')})`, rule: f.rule }));
  const py = `
import json, sys, os
from PIL import Image, ImageDraw, ImageFont
items, tdir, out = json.loads(sys.argv[1]), sys.argv[2], sys.argv[3]
W, H, COLS, ROWS, CAP = 320, 180, 6, 5, 34
try: font = ImageFont.load_default(size=13); big = ImageFont.load_default(size=18)
except Exception: font = big = ImageFont.load_default()
per = COLS * ROWS
for s in range(0, len(items), per):
    chunk = items[s:s + per]
    sheet = Image.new('RGB', (COLS * W, ROWS * (H + CAP) + 40), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    d.text((8, 10), 'PLACE-324 sheet %d: #%d to #%d. Automated runtime only (SwiftShader). Nearer look along the game camera bearing, the piece outlined red.' % (s // per + 1, chunk[0]['n'], chunk[-1]['n']), fill=(240, 240, 240), font=big)
    for k, it in enumerate(chunk):
        x, y = (k % COLS) * W, 40 + (k // COLS) * (H + CAP)
        im = Image.open(os.path.join(tdir, '%03d.jpg' % it['n'])).convert('RGB').resize((W - 4, H - 4))
        sheet.paste(im, (x + 2, y + 2))
        d.text((x + 4, y + H), it['cap'][:48], fill=(255, 230, 120), font=font)
        d.text((x + 4, y + H + 15), it['rule'], fill=(200, 200, 200), font=font)
    sheet.save(os.path.join(out, 'sheet-%02d.jpg' % (s // per + 1)), quality=82)
`;
  execFileSync('python3', ['-I', '-c', py, JSON.stringify(items), tdir, OUT]);
  if (!process.env.THUMBS) fs.rmSync(tdir, { recursive: true, force: true });
  console.log(`PLACE-LOGIC ${items.length} thumbnails, ${Math.ceil(items.length / 30)} contact sheets in ${OUT}`);
}
if (browser) await browser.close();
console.log('VERDICT: REPORT ONLY (no FAIL)');

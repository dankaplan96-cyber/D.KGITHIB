// CLUTTER-613 (the user, 8.12, after a picture of two signs side by side: "did you go over the whole game for the odd
// duplicates, things standing in odd places, double signs, things standing next to each other, visual overload?";
// docs/lba-maturity/CLUTTER-613.md): the inventory of what stands in each area and the spots to look at, with pictures.
// Sign against sign is SIGNS-613's; everything else is here.
//   SERVE=1 ONLY=<area,…> node tests/clutter613.mjs
// Areas as tests/stuck-sweep.mjs lists them (Citadel and every room and region of game.regions), each built as the game
// builds it on the way there (regions.buildAsync: its Blender kits in). Per area:
//   captures/clutter613/<area>.json          every prop (kind, x, z, size, where it comes from) and the findings
//                                            (tests/lib/clutter613-judge.mjs lists the rules) grouped into numbered spots
//   captures/clutter613/<area>/tiles/        the area from above with the spots numbered (ov.jpg), and per spot the play
//                                            camera's view (sN-play.jpg) and a nearer look with the pieces outlined
//                                            (sN-close.jpg: red the finding's own piece, yellow the others)
//   then: python3 tools/clutter613-sheet.py <area>   → captures/clutter613/<area>/sheet.jpg (one contact sheet)
// NOSHOTS=1 the inventory only; MAXSPOTS=<n> pictures of the worst n spots (default 18; the JSON keeps every spot);
// Q='clutter613=old' the world before the fixes; KIND=rooms|outdoor; PART=i/n; SAVE=<fixture> a campaign fixture's state
// (tests/fixtures/campaign/<fixture>.save.json) instead of a new game's (part 2: what a later chapter builds differently).
// FIXES=<file.json> TAG=before|after: the listed spots only ([{ area, n, x, z, span?, at?, dir? }]; `at`, where Twinsen
// stood, is written back on the first run so the second is taken from the same place) → tiles/fixN-<TAG>-play/close.jpg.
// Report only: nothing here fails on a finding (a picture is judged by eye); it fails on an error or an area not built.
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { inventory, findings, spots, leftList } from './lib/clutter613-judge.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker();
const lib = (f) => fileURLToPath(new URL('./lib/' + f, import.meta.url));
const OUT = process.env.OUT || 'captures/clutter613';
const t0 = Date.now(), log = (s) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`);
const MAXSPOTS = +(process.env.MAXSPOTS || 18);
const FIXES = process.env.FIXES ? JSON.parse(fs.readFileSync(process.env.FIXES, 'utf8')) : null, TAG = process.env.TAG || 'after';
const save = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };

const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(1800000);
await page.addInitScript({ path: lib('placerec.js') });
// (three's module hands itself to the recorder as it loads, as tests/world-sense.mjs; read from this checkout)
const THREE_SRC = fs.readFileSync(fileURLToPath(new URL('../vendor/three/build/three.module.min.js', import.meta.url)), 'utf8');
await page.route('**/vendor/three/build/three.module.min.js', (route) => route.fulfill({ status: 200, headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' },
  body: THREE_SRC + "\nimport * as __PLACE_T from './three.module.min.js'; globalThis.__PLACE_REC?.three?.(__PLACE_T);\n" }));
await open(page, '?nocine' + (process.env.Q ? '&' + process.env.Q : ''));
if (process.env.SAVE) {   // (part 2: SAVE=<fixture> a campaign fixture's state, tests/fixtures/campaign/<fixture>.save.json, as tests/stuck-sweep.mjs)
  const v = JSON.parse(fs.readFileSync(`tests/fixtures/campaign/${process.env.SAVE}.save.json`, 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), v);
  await open(page, '?nocine' + (process.env.Q ? '&' + process.env.Q : ''));
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans, null, { timeout: 600000 });
  await page.evaluate(() => { game.testFreeze = true; game.step(0.2); });
} else await menu(page, 'new');
for (const f of ['placecollect.js', 'placeout.js', 'clutter613.js']) await page.addScriptTag({ path: lib(f) });
const ev = (f, a) => page.evaluate(f, a);
await ev(async () => { await CL.init(); for (let i = 0; i < 200 && game.state !== 'play'; i++) { game.input.taps.add('KeyE'); game.step(0.05); } });

let areas = await ev(() => CL.areas());
if (FIXES) { const want = new Set(FIXES.map((s) => s.area)); areas = areas.filter((a) => want.has(a.id)); }
if (process.env.ONLY) { const o = process.env.ONLY.split(','); areas = areas.filter((a) => o.includes(a.id) || o.includes(a.group)); }
if (process.env.KIND) areas = areas.filter((a) => (process.env.KIND === 'outdoor') === a.outdoor);
if (process.env.PART) { const [i, n] = process.env.PART.split('/').map(Number); areas = areas.filter((_, k) => k % n === i - 1); }
log(`${areas.length} areas: ${areas.map((a) => a.id).join(' ')}`);

// every area built first (the recorder stops at the first collection: tests/lib/placeout.js)
const errs = [];
for (const a of areas) { const ok = await ev((id) => CL.build(id), a.id).catch((e) => { errs.push(`${a.id}: build ${e.message.slice(0, 160)}`); return false; }); if (!ok) errs.push(`${a.id}: not built`); }
await ev(() => game.step(0.1));

if (FIXES) {
  for (const s of FIXES) {
    try {
      const r = await ev(([id, s]) => { CL.enter(id); return CL.shot(id, s); }, [s.area, s]);
      if (!s.at && r.at) s.at = r.at;
      if (!s.dir && r.dir) s.dir = r.dir;
      const dir = `${OUT}/${s.area}/tiles`;
      save(`${dir}/fix${s.n}-${TAG}-play.jpg`, r.play); save(`${dir}/fix${s.n}-${TAG}-close.jpg`, r.close);
      log(`fix ${s.area} #${s.n} ${TAG} at ${JSON.stringify(r.at)}`);
    } catch (e) { errs.push(`fix ${s.area} #${s.n}: ${e.message.slice(0, 200)}`); }
  }
  fs.writeFileSync(process.env.FIXES, JSON.stringify(FIXES, null, 1));
  await browser.close();
  check('every listed spot pictured', errs.length === 0, errs);
  done();
} else {
  const LEFT = leftList();
  const summary = [];
  for (const a of areas) {
    const id = a.id;
    try {
      const A = await ev((id) => CL.collect(id), id);
      if (A.err) { errs.push(`${id}: ${A.err}`); continue; }
      const where = await ev((id) => CL.enter(id), id);
      const people = await ev((id) => CL.people(id), id);
      const props = inventory(id, A);
      const find = findings(id, A, props, { people, left: LEFT });
      const S = spots(find, props, { join: A.outdoor ? 3 : 2 });
      const bySrc = {}, byType = {};
      for (const P of props) bySrc[P.src] = (bySrc[P.src] || 0) + 1;
      for (const f of find) byType[f.type] = (byType[f.type] || 0) + 1;
      const rep = { area: id, outdoor: A.outdoor, entered: where, when: new Date().toISOString(), query: process.env.Q || '', evidence: 'Automated runtime only (SwiftShader)',
        centre: A.c, box: A.box, dressed: A.dressed, counts: { props: props.length, bySrc, findings: find.length, byType, spots: S.length, leftByPlaceScan: find.leftN || 0, colliders: (A.allCols || A.cols || []).length, people: people.length },
        spots: S.map((s) => ({ n: s.n, x: s.x, z: s.z, sev: s.sev, span: +s.span.toFixed(1), pictured: s.n <= MAXSPOTS, findings: s.f.map((f) => ({ type: f.type, what: f.what, measure: f.measure })) })),
        props: props.map((P) => ({ kind: P.kind, src: P.src, x: P.x, z: P.z, size: P.size, y0: +(+P.y0).toFixed(2), g: P.g == null ? null : +(+P.g).toFixed(2), ...(P.veg ? { veg: 1 } : {}), ...(P.giver ? { giver: 1 } : {}), ...(P.tags ? { tags: P.tags } : {}), ...(P.stands ? {} : { off: P.flat ? 'flat' : P.hung ? 'hung' : 'none' }) })),
        colliders: A.outdoor ? A.allCols : A.cols, people };
      fs.mkdirSync(OUT, { recursive: true });
      const dir = `${OUT}/${id}/tiles`;
      if (!process.env.NOSHOTS) {
        const box = A.box && A.box.every(Number.isFinite) ? A.box : [A.c[0] - 8, A.c[1] - 8, A.c[0] + 8, A.c[1] + 8];
        const shown = S.filter((s) => s.n <= MAXSPOTS);
        // from above: a room whole; outdoors a tour, one high oblique view of each 24 m square that holds props
        const views = [];
        if (!A.outdoor) views.push({ box, tilt: 0 });
        else {
          // (each 12 m square holding four props or more, seen from 14 m up its south side, the fullest first: the eye's pass)
          const T = 12, cells = new Map();
          for (const P of props) { if (!P.stands || P.veg && !P.listed || P.arch && !P.listed || P.generic && P.src === 'out' && !P.listed) continue; const key = Math.floor(P.x / T) + ',' + Math.floor(P.z / T); if (!cells.has(key)) cells.set(key, []); cells.get(key).push(P); }
          const full = [...cells.values()].filter((c) => c.length >= 4 || c.some((P) => shown.some((s) => s.ks.includes(P.k)))).sort((a, b) => b.length - a.length).slice(0, +(process.env.LOOKS || 48));
          for (const c of full) { const cx = c.reduce((t, P) => t + P.x, 0) / c.length, cz = c.reduce((t, P) => t + P.z, 0) / c.length; views.push({ box: [cx - 7, cz - 7, cx + 7, cz + 7, c[0].g], tilt: 0.9, n: c.length }); }
        }
        rep.overviews = [];
        for (let i = 0; i < views.length; i++) {
          const v = views[i], b = v.box, mine = shown.filter((s) => !A.outdoor || (s.x >= b[0] - 3 && s.x < b[2] + 3 && s.z >= b[1] - 3 && s.z < b[3] + 3));
          const ov = await ev(([id, box, pts, tilt, zoom]) => CL.overview(id, box, pts, tilt, zoom), [id, b, mine.map((s) => [s.x, s.z, s.y]), v.tilt, A.outdoor ? 0.62 : 1]);
          save(`${dir}/ov${i + 1}.jpg`, ov.url); rep.overviews.push({ box: b, tilt: v.tilt, px: ov.px, ns: mine.map((s) => s.n), size: ov.size, props: v.n });
        }
        for (const s of shown) {
          try {
            const r = await ev(([id, s]) => CL.shot(id, s), [id, { x: s.x, z: s.z, y: s.y, span: s.span, outlines: s.outlines }]);
            save(`${dir}/s${s.n}-play.jpg`, r.play); save(`${dir}/s${s.n}-close.jpg`, r.close);
            rep.spots[s.n - 1].at = r.at; rep.spots[s.n - 1].dir = r.dir;
          } catch (e) { errs.push(`${id} spot ${s.n}: ${e.message.slice(0, 160)}`); }
        }
      }
      fs.writeFileSync(`${OUT}/${id}.json`, JSON.stringify(rep));
      summary.push({ id, props: props.length, findings: find.length, spots: S.length, byType });
      log(`${id}: ${props.length} props ${JSON.stringify(bySrc)}, ${find.length} findings ${JSON.stringify(byType)} in ${S.length} spots (${find.leftN || 0} left by place-scan)`);
    } catch (e) { errs.push(`${id}: ${e.message.slice(0, 300)}`); log(`${id}: ERR ${e.message.slice(0, 300)}`); }
  }
  await browser.close();
  check(`every area inventoried (${areas.length})`, errs.length === 0, errs);
  done();
}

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
// (tests/fixtures/campaign/<fixture>.save.json) instead of a new game's (part 2: what a later chapter builds differently);
// STAGE=throttle|ballastra|balances|survey the expanded campaign's chapters 10-13, which have no fixture (part 4: staged by
// flags from base-12 as tests/feedback-guard.mjs does, saved, loaded by Continue; the loaded chapter is checked). Part 4:
// each report names its state (`state`), and after entering the area reads what it shows: a recorded piece whose group is
// hidden is `hid: 1` (and a spot holding one `hid: 1`), the area's colliders switched off are `colsOff`.
// FIXES=<file.json> TAG=before|after: the listed spots only ([{ area, n, x, z, span?, at?, dir? }]; `at`, where Twinsen
// stood, is written back on the first run so the second is taken from the same place) → tiles/fixN-<TAG>-play/close.jpg.
// Part 6 (Principal Island, ONLY=p68): FLAGS='{"p68_met":true,…}' sets flags on SAVE's fixture before it loads (the island's
// own story state); LOOKGRID=<m> views from above of every square of that side holding a standing piece (not only the
// fullest); the island's kit pieces are named by their placer (principal68s2.js served with the recorder's tag set),
// merged parts are put back where their group stands (tests/lib/placerec.js R.merged), and clutter613-judge.mjs skips
// the island's one-thing-in-parts pairs (SET68) and its flowers (docs/lba-maturity/CLUTTER-613.md, Part 6).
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
// (part 6, Principal Island: the kits' pieces are merged by cell, each drawn by kitpack.js's piece(), so the recorder named
//  every one "piece" and joined touching ones. principal68s2.js's placer is served here with each piece's own name set
//  as the recorder's tag while it is made (placetag.js's way); the game's file is not changed)
const P68S2_SRC = fs.readFileSync(fileURLToPath(new URL('../src/game/principal68s2.js', import.meta.url)), 'utf8');
const P68_PF = 'const m = pf(p.name); if (!m) continue;';
if (!P68S2_SRC.includes(P68_PF)) throw new Error('principal68s2.js: the placer\'s piece line changed; update tests/clutter613.mjs');
await page.route('**/src/game/principal68s2.js', (route) => route.fulfill({ status: 200, headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' },
  body: P68S2_SRC.replace(P68_PF, 'const __R = globalThis.__PLACE_REC; if (__R) { __R.tag = p.name; __R.tagN++; __R.tagFn = null; } const m = pf(p.name); if (__R) __R.tag = null; if (!m) continue;') }));
await open(page, '?nocine' + (process.env.Q ? '&' + process.env.Q : ''));
const cont = async () => {
  await open(page, '?nocine' + (process.env.Q ? '&' + process.env.Q : ''));
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans, null, { timeout: 600000 });
  await page.evaluate(() => { game.testFreeze = true; game.step(0.2); });
};
// (part 4: STAGE=throttle|ballastra|balances|survey, the expanded campaign's chapters 10-13, which have no fixture: staged
//  by flags from base-12 as tests/feedback-guard.mjs stages them, saved, then loaded by Continue like a fixture)
const STAGES = (() => {
  if (!process.env.STAGE) return null;
  const src = fs.readFileSync(fileURLToPath(new URL('./exp-survey.mjs', import.meta.url)), 'utf8');
  const a = src.indexOf('const BASE = {'), b = src.indexOf('\nconst helpers');
  const { BASE, TH, BL, BH } = new Function(src.slice(a, b) + '\nreturn { BASE, TH, BL, BH };')();
  return { throttle: { flags: { ...BASE }, room: null }, ballastra: { flags: { ...BASE, ...TH }, room: null },
    balances: { flags: { ...BASE, ...TH, ...BL, bh_started: true, bh_go: true }, room: 'bl_arches' },
    survey: { flags: { ...BASE, ...TH, ...BL, ...BH, wk_started: true }, room: 'bl_gardens' } };
})();
const fixture = (n) => JSON.parse(fs.readFileSync(`tests/fixtures/campaign/${n}.save.json`, 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
if (process.env.SAVE || STAGES) {   // (part 2: SAVE=<fixture> a campaign fixture's state, tests/fixtures/campaign/<fixture>.save.json, as tests/stuck-sweep.mjs)
  // (part 6: FLAGS='{"p68_met":true,…}' set on the fixture's save before it loads: Principal Island's own story state)
  const fx0 = fixture(process.env.SAVE || 'base-12'), fx1 = process.env.FLAGS ? (() => { const v = JSON.parse(fx0); Object.assign(v.flags, JSON.parse(process.env.FLAGS)); return JSON.stringify(v); })() : fx0;
  await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), fx1);
  await cont();
  if (STAGES) {
    const st = STAGES[process.env.STAGE]; if (!st) throw new Error('STAGE: one of ' + Object.keys(STAGES).join(' '));
    await page.evaluate(async ({ key, flags, room }) => {
      const G = game;
      if (room) await (await import('/src/game/props613.js')).kits613For(G.regions.groupOf?.(room) || room);
      G.scene323?.reset();
      const i = G.story.chapters.findIndex((x) => x.key === key);
      for (const k of Object.keys(G.flags)) delete G.flags[k];
      Object.assign(G.flags, flags, { exp: 1, chapter: i, chapterKey: key });
      G.hero.hasBall = true; G.hero.hasSword = true;
      G.story.applyFlags();
      if (room) { G.regions.ensure?.(room, 'clutter613'); G.enterRoom(room, null, true, true); } else if (G.room) G.exitRoom({ x: -36, z: -10, a: 0 }, true, true);
      G.step(0.5); globalThis.P?.settle?.(); G.save(false);
    }, { key: process.env.STAGE, ...st });
    await cont();
    const ck = await page.evaluate(() => game.flags.chapterKey);
    if (ck !== process.env.STAGE) throw new Error(`STAGE ${process.env.STAGE}: the loaded save is at ${ck}`);
  }
} else await menu(page, 'new');
// (part 4: which state each report is of)
const STATE = await page.evaluate(() => ({ chapterKey: game.flags.chapterKey ?? null, chapter: game.flags.chapter ?? null, room: game.room?.id ?? null }));
Object.assign(STATE, { save: process.env.SAVE || (STAGES ? 'base-12' : 'new game'), stage: process.env.STAGE || null, ...(process.env.FLAGS ? { flags: JSON.parse(process.env.FLAGS) } : {}) });
log(`state ${JSON.stringify(STATE)}`);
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
// (part 6: Principal Island's residents are fetched once the island is entered: in, and waited for, as tests/p68-s7b.mjs)
if (areas.some((a) => /^p68/.test(a.id))) await ev(async () => {
  const G = game; if (G.room?.id !== 'p68') G.enterRoom('p68', null, true, true);
  for (let i = 0; i < 40; i++) G.step(0.05);
  const R = G.rooms.p68; for (let k = 0; k < 120 && !(R?.p68s3?.ready?.()); k++) { await new Promise((r) => setTimeout(r, 1000)); G.step(0.1); }
  for (let i = 0; i < 30; i++) G.step(0.05);
});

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
      const vis = await ev((id) => CL.vis(id), id), hidI = new Set(vis.hid);   // (part 4: hidden in this state, read after entering)
      for (const f of A.frames || []) if (hidI.has(f.i)) f.hid = 1;
      const props = inventory(id, A);
      const find = findings(id, A, props, { people, left: LEFT });
      const S = spots(find, props, { join: A.outdoor ? 3 : 2 });
      const bySrc = {}, byType = {};
      for (const P of props) bySrc[P.src] = (bySrc[P.src] || 0) + 1;
      for (const f of find) byType[f.type] = (byType[f.type] || 0) + 1;
      const rep = { area: id, outdoor: A.outdoor, entered: where, state: STATE, colsOff: vis.colsOff, when: new Date().toISOString(), query: process.env.Q || '', evidence: 'Automated runtime only (SwiftShader)',
        centre: A.c, box: A.box, dressed: A.dressed, counts: { props: props.length, bySrc, findings: find.length, byType, spots: S.length, leftByPlaceScan: find.leftN || 0, colliders: (A.allCols || A.cols || []).length, people: people.length, hidden: props.filter((P) => P.hid).length, hiddenOut: A.out?.skipped || null },
        spots: S.map((s) => ({ n: s.n, x: s.x, z: s.z, sev: s.sev, span: +s.span.toFixed(1), pictured: s.n <= MAXSPOTS, findings: s.f.map((f) => ({ type: f.type, what: f.what, measure: f.measure })), ...(s.f.some((f) => (f.ks || []).some((k) => props[k]?.hid)) ? { hid: 1 } : {}) })),
        props: props.map((P) => ({ kind: P.kind, src: P.src, x: P.x, z: P.z, size: P.size, y0: +(+P.y0).toFixed(2), g: P.g == null ? null : +(+P.g).toFixed(2), ...(P.veg ? { veg: 1 } : {}), ...(P.giver ? { giver: 1 } : {}), ...(P.tags ? { tags: P.tags } : {}), ...(P.hid ? { hid: 1 } : {}), ...(P.stands ? {} : { off: P.flat ? 'flat' : P.hung ? 'hung' : 'none' }) })),
        colliders: A.outdoor ? A.allCols : A.cols, people };
      fs.mkdirSync(OUT, { recursive: true });
      const dir = `${OUT}/${id}/tiles`;
      if (!process.env.NOSHOTS) {
        const box = A.box && A.box.every(Number.isFinite) ? A.box : [A.c[0] - 8, A.c[1] - 8, A.c[0] + 8, A.c[1] + 8];
        const shown = S.filter((s) => s.n <= MAXSPOTS);
        // from above: a room whole; outdoors a tour, one high oblique view of each 24 m square that holds props
        const views = [];
        if (!A.outdoor) views.push({ box, tilt: 0 });
        else if (process.env.LOOKGRID) {
          // (part 6: LOOKGRID=<m> every square of that side over the area that holds a standing piece, in rows: the whole
          //  ground seen, not only the fullest squares; Principal Island's pieces are mostly a builder's unnamed parts)
          const T = +process.env.LOOKGRID, cells = new Map();
          for (const P of props) { if (!P.stands) continue; const key = Math.floor(P.x / T) + ',' + Math.floor(P.z / T); if (!cells.has(key)) cells.set(key, []); cells.get(key).push(P); }
          for (const [key, c] of [...cells].sort((a, b) => { const [ax, az] = a[0].split(',').map(Number), [bx, bz] = b[0].split(',').map(Number); return az - bz || ax - bx; })) {
            const [gx, gz] = key.split(',').map(Number), cx = (gx + 0.5) * T, cz = (gz + 0.5) * T, g = c.map((P) => P.g).sort((a, b) => a - b)[c.length >> 1];
            views.push({ box: [cx - T / 2, cz - T / 2, cx + T / 2, cz + T / 2, g], tilt: 0.9, n: c.length });
          }
        } else {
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

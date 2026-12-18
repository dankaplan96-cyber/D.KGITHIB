// STUCK-SWEEP (the user, 30.11, after a new player was wedged at the well's bottom: "make sure nobody gets stuck in places
// like this in the WHOLE game"; docs/lba-maturity/STUCK-SWEEP.md): every outdoor area and every room the game builds
// (regions.js, and Citadel), swept for trapped pockets: places a player can get to (walking, dropping down, an Athletic
// jump onto something) from where he comes in, and cannot walk or jump out of. tests/lib/stucksweep.js does the work in
// the page (the flood fill, the fast walk-out with the hero's own Hero.update, the confirmation by held keys).
//   FAIL  a trapped spot not on KNOWN below (each with why it is left)
//   ONLY=id,id  those areas; KIND=rooms|outdoor; PART=i/n  the i-th of n slices of the list (run in pieces)
//   KITS=1  each area built with its Blender kits before it is swept (see the loop below)
//   SAVE=<fixture>  a campaign fixture's state (tests/fixtures/campaign/<fixture>.save.json) instead of a new game's
//   STAGE=10  with SAVE=base-12: chapter 10 (throttle) staged by its flags (it has no save out on Citadel)
//   REPORT=<file.json>  every area's numbers and spots (default captures/stuck-sweep/<tag>.json); TAG=before|after
//   MAXMS=<ms per area> (default 60000); SAMPLESMAX=<n> samples tried per area (default 6000, the rest skipped evenly;
//   STUCK-285: Citadel has ~12,700, so a full Citadel sweep needs SAMPLESMAX=20000)
// Evidence: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker();
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));
const TAG = process.env.TAG || 'run';
const REPORT = process.env.REPORT || `captures/stuck-sweep/${TAG}.json`;
fs.mkdirSync(path.dirname(REPORT), { recursive: true });
const MAXMS = +process.env.MAXMS || 60000;
// AT=x,z[,y] MAXR=m: Citadel (or the one area ONLY names) from one spot only (a patch); V182=1: v182's Dino-Fly shape and boulder put back (the A/B that
// shows the sweep catches the tester's case: SERVE=1 V182=1 ONLY=citadel AT=-53.7,70.6 MAXR=9)
const AT = process.env.AT ? (([x, z, y]) => ({ x, z, ...(Number.isFinite(y) ? { y } : {}) }))(process.env.AT.split(',').map(Number)) : null;   // (AT=x,z[,y]: y the ground's height to start from, for a raised floor or an isle)
const MAXR = +process.env.MAXR || 60;
// ATS='id:x,z,y;id:x,z,y' (HEAD-613 part 2): several patches in one run, each its area from that spot (MAXR each); an area may
// be named more than once. ONLY is then the areas named
const ATS = process.env.ATS ? process.env.ATS.split(';').filter(Boolean).map((e) => { const [id, v] = e.split(':'); const [x, z, y] = v.split(',').map(Number); return { id, at: { x, z, ...(Number.isFinite(y) ? { y } : {}) } }; }) : null;

// Measured and left, each with why (tests/fixtures/stuck-sweep-known.json: { trapped: [[area, x, z, why]], notch: [...] },
// ±0.6 m). BASELINE=1 adds this run's new findings to it as "open" (the work list in docs/lba-maturity/STUCK-SWEEP.md):
// a guard against new ones, not an acceptance of the old
const KFILE = 'tests/fixtures/stuck-sweep-known.json';
const KN = fs.existsSync(KFILE) ? JSON.parse(fs.readFileSync(KFILE, 'utf8')) : { trapped: [], notch: [] };
const KNOWN = KN.trapped, KNOWN_NOTCH = KN.notch;
const known = (id, t) => KNOWN.find(([a, x, z]) => a === id && Math.hypot(t.x - x, t.z - z) < 0.6);
const knownN = (id, t) => KNOWN_NOTCH.find(([a, x, z]) => a === id && Math.hypot(t.x - x, t.z - z) < 0.6);
// the notches judged: a gap narrower than him with floor beyond (through), or an inner corner sharper than 60° that a
// 30° turn does not free him from (v182's Dino-Fly pocket: 51°); the rest (60-75°, or freed by a turn) only listed
// (NOTCHES-275, the user: "leave the LBA1 maze's corridors as designed": bumaze's corridors are 0.74 m, narrower than him
//  (0.8 m); a stop between two of its walls under 25° apart is in a corridor, listed, not judged — most are HELD, so a
//  player who gets into one is held there (how he gets in is not checked; LBA1 may mean them walked on top). Its corners
//  stay judged)
const designed = (id, n) => id === 'bumaze' && n.angle < 25;
const judged = (n, id) => !designed(id, n) && (n.through || (n.held && n.angle < 60));

const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
// NOFILLS=1 (NOTCHES-275): the areas built without their chamfers (physics.js smoothNotches), for the A/B
if (process.env.NOFILLS) await page.addInitScript(() => { globalThis.__noFills = true; });
// QS=<query> (STUCK-285): appended to the page's address, e.g. QS='&stuck285=old' for the A/B of an escape
const QS = process.env.QS || '';
await open(page, '?nocine' + QS);
if (process.env.SAVE) {
  const v = JSON.parse(fs.readFileSync(`tests/fixtures/campaign/${process.env.SAVE}.save.json`, 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  await ev((v) => localStorage.setItem('lba3_save_v1', v), v);
  await open(page, '?nocine' + QS);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans, null, { timeout: 600000 });
} else {
  await page.click('[data-act="new"]');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
}
// STAGE=10 (CITPOLISH-4): chapter 10 (throttle) has no campaign save out on Citadel; with SAVE=base-12 its flags are
// staged as tests/citadel-polish1.mjs and tests/feedback-guard.mjs do (exp-survey's BASE, chapter 'throttle')
if (process.env.STAGE === '10') {
  const src = fs.readFileSync(new URL('./exp-survey.mjs', import.meta.url), 'utf8'), a = src.indexOf('const BASE = {'), b = src.indexOf('\nconst helpers');
  const BASE = new Function(src.slice(a, b) + '\nreturn BASE;')();
  const k = await ev((flags) => { const G = game; P.settle(); G.scene323?.reset(); const i = G.story.chapters.findIndex((x) => x.key === 'throttle');
    for (const n of Object.keys(G.flags)) delete G.flags[n]; Object.assign(G.flags, flags, { exp: 1, chapter: i, chapterKey: 'throttle' });
    G.hero.hasBall = true; G.hero.hasSword = true; G.story.applyFlags(); G.step(0.5); P.settle(); return G.flags.chapterKey; }, BASE);
  log(`staged chapter ${k}`);
}
await ev(() => { game.testFreeze = true; game.settings.controls = 'classic'; game.step(0.5); P.settle(); P.yardFirst = false; });
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/stucksweep.js', import.meta.url)) });
if (process.env.V182) await ev(() => SW.v182());

let areas = await ev(() => SW.areas());
if (process.env.ONLY) { const o = process.env.ONLY.split(','); areas = areas.filter((a) => o.includes(a.id)); }
if (ATS) areas = ATS.map((j) => ({ ...areas.find((a) => a.id === j.id), at: j.at })).filter((a) => a.id);
if (process.env.KIND) areas = areas.filter((a) => (process.env.KIND === 'outdoor') === a.outdoor);
if (process.env.PART) { const [i, n] = process.env.PART.split('/').map(Number); areas = areas.filter((_, k) => k % n === i - 1); }
log(`${areas.length} areas`, areas.map((a) => a.id));
// PROBE=1 (NOTCHES-275): the known list's notches only, each walked at from round it, with the chamfers off (as they
// were) and on; seconds per area. A known entry 'gone' with the chamfers on and found with them off is fixed by them
if (process.env.PROBE) {
  const out = [];
  for (const a of areas) {
    const pts = (process.env.PROBEPTS ? JSON.parse(process.env.PROBEPTS) : KNOWN_NOTCH).filter(([id]) => id === a.id).map(([, x, z]) => [x, z]);   // (PROBEPTS='[[area, x, z], …]': these spots instead)
    if (!pts.length) continue;
    const off = await ev(([id, pts]) => SW.probe(id, pts, { off: true }), [a.id, pts]);
    const on = await ev(([id, pts]) => SW.probe(id, pts), [a.id, pts]);
    if (off.err || on.err) { log(`${a.id}: ERR ${off.err || on.err}`); out.push({ id: a.id, err: off.err || on.err }); continue; }
    const rows = on.pts.map((p, i) => ({ ...p, before: off.pts[i].n, beforeAngle: off.pts[i].angle, beforePair: off.pts[i].pair }));
    const gone = rows.filter((r) => r.before && !r.n).length, still = rows.filter((r) => r.n).length, unseen = rows.filter((r) => !r.before && !r.n).length;
    log(`${a.id}: ${pts.length} known, fills ${on.fills}: found with them off ${pts.length - unseen}, still with them on ${still}, gone ${gone}, not reproduced ${unseen}`);
    for (const r of rows) if (r.n || r.before) log(`  ${r.n ? 'STILL' : 'gone '} ${a.id} (${r.x}, ${r.z}) ${r.before ? r.beforeAngle + '°' : '-'} -> ${r.n ? r.angle + '°' + (r.held ? ' HELD' : '') : '-'} fills near ${r.fills}${r.at ? ' at ' + r.at.join(', ') : ''}: ${(r.pair || r.beforePair || []).join(' | ')}`);
    out.push({ id: a.id, rows });
  }
  fs.writeFileSync(REPORT, JSON.stringify({ tag: TAG, probe: true, areas: out }, null, 1));
  await browser.close();
  process.exit(0);
}

const res = [];
for (const a of areas) {
  let r;
  // (NATURE-142) KITS=1: an area is built as the game builds it on the way there, with its Blender kits (regions.js buildAsync
  // awaits them). Without it SW.enter builds the area on the spot and sweeps it in the same task: a kit fetched with the area
  // has not come by then, so the area is swept with the old code-built pieces and without what is placed from a kit
  // (DRESS-139, NATURE-142: the log's "dressed" counts are read after the sweep and do not show this). Off by default only
  // because KITS=1 finds wedges at kit pieces that are not on the known list yet (docs/lba-maturity/NATURE-142.md)
  if (process.env.KITS && a.id !== 'citadel') await ev((id) => game.regions.buildAsync([id], 'stuck-sweep'), a.id).catch((e) => log(`${a.id}: build ${e.message.slice(0, 120)}`));
  try { r = await ev(({ id, maxMs, at, maxR, samplesMax }) => SW.area(id, { maxMs, at, maxR, samplesMax }), { id: a.id, maxMs: MAXMS, at: a.at || (a.id === 'citadel' || process.env.ONLY === a.id ? AT : null), maxR: MAXR, samplesMax: +process.env.SAMPLESMAX || 6000 }); }
  catch (e) { r = { id: a.id, err: e.message.slice(0, 200) }; await ev(() => { try { P.settle(); } catch { /* */ } }).catch(() => {}); }
  if (a.at) r.at = a.at;
  res.push(r);
  // (what the area's late dressing had placed when it was swept: none where there should be some means it was swept bare)
  r.dressed = await ev((id) => { const R = game.regions.built(id); return R ? { dress139: R.dress139?.placed?.length ?? null, nature142: R.nature142?.placed?.length ?? null } : null; }, a.id).catch(() => null);
  const tr = r.trapped || [];
  log(`${r.id}${r.at ? ` @${r.at.x},${r.at.z}${r.at.y != null ? ',' + r.at.y : ''}` : ''}: ${r.err ? 'ERR ' + r.err : `${r.cells} cells, ${r.samples} samples (${r.tried} tried), ${r.candidates} not out fast, ${tr.length} trapped, ${(r.notches || []).length} notches${r.capped ? ' (capped)' : ''} ${r.ms?.all} ms`}${r.dressed && (r.dressed.dress139 != null || r.dressed.nature142 != null) ? ` (dressed: ${JSON.stringify(r.dressed)})` : ''}`);
  for (const n of r.notches || []) log(`  NOTCH ${r.id} (${n.x}, ${n.z}) y ${n.y} local ${JSON.stringify(n.local)} ${n.angle}° x${n.hits}${n.held ? ' HELD' : ''}${n.through ? ' THROUGH-GAP' : ''} esc ${n.esc}${knownN(r.id, n) ? ' [known]' : ''}: ${n.pair.join(' | ')}`);
  for (const t of tr) log(`  TRAPPED ${r.id} (${t.x}, ${t.z}) y ${t.y} local ${JSON.stringify(t.local)} by ${t.how}${known(r.id, t) ? ' [known]' : ''}: ${t.touch.join(' | ')}`);
  fs.writeFileSync(REPORT, JSON.stringify({ tag: TAG, save: process.env.SAVE || 'new game', when: new Date().toISOString(), areas: res }, null, 1));
}
await browser.close();
const errs = res.filter((r) => r.err), news = res.flatMap((r) => (r.trapped || []).filter((t) => !known(r.id, t)).map((t) => ({ id: r.id, x: t.x, z: t.z, how: t.how })));
const newN = res.flatMap((r) => (r.notches || []).filter((n) => judged(n, r.id) && !knownN(r.id, n)).map((n) => ({ id: r.id, x: n.x, z: n.z, angle: n.angle })));
const total = res.reduce((s, r) => s + (r.trapped?.length || 0), 0);
log(`areas ${res.length}, trapped ${total}, new ${news.length}, notches ${res.reduce((s, r) => s + (r.notches?.length || 0), 0)} (new ${newN.length}), errors ${errs.length}; report ${REPORT}`);
check(`every area swept (${res.length}): built, entered and filled`, errs.length === 0, errs.map((r) => ({ id: r.id, err: r.err })));
check('no wedge outside the known list: a gap narrower than him with floor reached beyond it, or an inner corner sharper than 60° that a 30° turn does not free him from (v182\'s Dino-Fly pocket, 51°); corners of 60-75° are listed, not judged', newN.length === 0, newN.slice(0, 40));
check('no trapped pocket a player can reach (walk, drop, Athletic jump) and not walk or jump out of, outside KNOWN', news.length === 0, news.slice(0, 40));
if (process.env.BASELINE) {
  const why = 'open (STUCK-SWEEP 30.11): measured, not yet fixed; docs/lba-maturity/STUCK-SWEEP.md';
  for (const n of newN) KN.notch.push([n.id, n.x, n.z, why]);
  for (const t of news) KN.trapped.push([t.id, t.x, t.z, why]);
  fs.writeFileSync(KFILE, JSON.stringify(KN, null, 0).replace(/\],\[/g, '],\n['));
  log(`BASELINE: ${newN.length} notches and ${news.length} trapped spots added to ${KFILE}`);
}
done();

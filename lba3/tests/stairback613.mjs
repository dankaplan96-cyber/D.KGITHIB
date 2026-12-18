// STAIRBACK-613 (a player on itch, 10.12: "the character is able to climb up behind the stairs"; the frame of the video:
// Zeelich's Cistern Rise, the stone terrace with the cistern by the shuttle pad and the short pier). Every flight of steps
// every area builds (outdoor areas, rooms and Citadel; found from the colliders by tests/lib/stairback.js, not a list),
// the hero walked into it from behind (3 points across its back, 3 headings each, at 30 and 60 fps) and from both sides
// (at each step, every other on a long flight), on foot and with an Athletic running jump, and up its front from the foot
// to the head and back down.
//   FAIL  from behind or a side, on foot or with a jump: (inside) his middle in the steps' solid, in a flight brick
//         standing more than a step over his feet (under or behind the treads); (mount) onto the flight by more than a
//         step (0.58 m) over the ground he stood on beside it, on foot, or more than a jump reaches (1.45 m: it rises
//         1.19 m and lands on what is 0.25 m over that); (in place) 0.6 m or more up the flight within 0.3 m across
//   LISTED, not judged: he ends on the flight more than 0.6 m over his start by steps each within reach of the ground
//         beside it (an open side: a platform, a hillside or a lower flight at the steps' own level)
//   FAIL  a flight whose front climbs (up to the head and back down) with ?stairback613=old and not now
//         (walking, and again at an Athletic run with 1/30 s frames: no move spans two treads)
//   LISTED  stair-flagged bricks in no flight found (rings, LBA1 slope cells, plank walks), the rule applies to them too
//   FAIL  the Cistern Rise: from behind he walks up it with ?stairback613=old (the report reproduced) and not now
//   ONLY=id,id  those areas; OLD=0 skip the ?stairback613=old pass (no before/after); REPORT=<json>
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';   // (STAIR-1812b: new URL().pathname gave C:\C:\... on Windows)
const { check, done } = checker();
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));
const REPORT = process.env.REPORT || 'captures/stairback613/report.json';
fs.mkdirSync('captures/stairback613', { recursive: true });
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const WALK = 0.6, JUMPREACH = 1.45;

const bad1 = (w, mountLim) => !!w && (w.inside > 0 || w.mount > mountLim || w.inPlace >= WALK);
const isClimb = (x) => !x.skip && (bad1(x.walk, 0.58) || bad1(x.walk60, 0.58) || bad1(x.jump, JUMPREACH));
const why = (x) => ['walk', 'walk60', 'jump'].filter((k) => x[k]).map((k) => `${k} up ${x[k].up} inside ${x[k].inside} mount ${x[k].mount} inPlace ${x[k].inPlace}`).join('; ');
const pass = async (q) => {
  const { browser, page } = await launch({ width: 640, height: 360 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
  await ev(() => { const G = game; G.testFreeze = true; G.settings.controls = 'classic'; P.settle(); Object.assign(G.flags, { prologueDone: true, intro: true }); G.step(0.3); P.settle(); });
  await page.addScriptTag({ path: fileURLToPath(new URL('./lib/stairback.js', import.meta.url)) });
  const areas = await ev(() => ['citadel', ...[...game.regions.of.keys()]]);
  // the bricks each area's build adds (Citadel and what was built at the start: the first set)
  const own = await ev((areas) => {
    const G = game, PH = G.physics, out = {};
    window.__sbOwn = {}; window.__sbOwn.citadel = PH.colliders.slice();
    for (const id of areas) { if (id === 'citadel') continue; const n0 = PH.colliders.length; try { G.regions.ensure(id, 'stairback613'); } catch (e) { out[id] = 'ERR ' + e.message; continue; } window.__sbOwn[id] = PH.colliders.slice(n0); out[id] = window.__sbOwn[id].length; }
    // rooms built at the start sit in the first set: each brick to the room whose bounds hold it
    const rooms = Object.entries(G.rooms || {}).filter(([id, R]) => R && !R.outdoor && R.bounds?.length && window.__sbOwn[id] && !window.__sbOwn[id].length);
    const first = [];
    for (const c of window.__sbOwn.citadel) { const r = rooms.find(([, R]) => R.bounds.some((b) => c.x >= b.x0 - 1 && c.x <= b.x1 + 1 && c.z >= b.z0 - 1 && c.z <= b.z1 + 1)); if (r) window.__sbOwn[r[0]].push(c); else first.push(c); }
    window.__sbOwn.citadel = first;
    out.citadel = first.length;
    return out;
  }, areas);
  const ctrl = await ev(() => SB.controlJump());
  const res = [];
  for (const id of areas) {
    if (ONLY && !ONLY.includes(id)) continue;
    const r = await ev((id) => {
      const where = SB.enter(id);
      if (where !== id) return { id, err: 'not entered: ' + where };
      const fl = SB.flights(window.__sbOwn[id] || []);
      return { id, flights: fl.map((f) => ({ at: f.at, n: f.n, rise: +f.rise.toFixed(2), stair: f.stairFlag })), loose: SB.loose(window.__sbOwn[id] || [], fl) };
    }, id).catch((e) => ({ id, err: e.message.slice(0, 200) }));
    if (r.loose?.length) log(`${q || 'new'} ${id}: ${r.loose.length} stair bricks in no flight`, r.loose);
    if (r.err || !r.flights.length) { res.push(r); if (r.err) log(`${id}: ${r.err}`); continue; }
    const rows = [];
    for (let i = 0; i < r.flights.length; i++) {
      const row = await ev(([id, i]) => {
        const G = game; if ((G.room?.id ?? 'citadel') !== id || G.state !== 'play') { P.settle(); SB.enter(id); }
        const f = SB.flights(window.__sbOwn[id] || [])[i];
        const front = SB.front(f), frontRun = SB.front(f, 'athletic');
        const ways = SB.probe(f);
        return { at: f.at, n: f.n, rise: +f.rise.toFixed(2), stair: f.stairFlag, front, frontRun, ways };
      }, [id, i]).catch((e) => ({ at: r.flights[i].at, err: e.message.slice(0, 200) }));
      rows.push(row);
    }
    r.rows = rows; delete r.flights;
    res.push(r);
    const bad = rows.flatMap((w) => (w.ways || []).filter(isClimb).map((x) => `${w.at} ${x.way}${x.k ?? ''}`));
    log(`${q || 'new'} ${id}: ${rows.length} flights, ${rows.reduce((s, w) => s + (w.ways || []).filter((x) => !x.skip).length, 0)} ways tried, climbed from behind/side ${bad.length}${bad.length ? ': ' + bad.slice(0, 8).join('; ') : ''}`);
  }
  await browser.close();
  return { q, own, ctrl, res };
};

const NEW = await pass('');
const OLD = process.env.OLD === '0' ? null : await pass('&stairback613=old');
fs.writeFileSync(REPORT, JSON.stringify({ when: new Date().toISOString(), new: NEW, old: OLD }, null, 1));
const flights = (R) => R.res.flatMap((a) => (a.rows || []).map((w) => ({ id: a.id, ...w })));
const fN = flights(NEW), fO = OLD ? flights(OLD) : [];
const climbs = (f) => (f.ways || []).filter(isClimb);
const opens = (f) => (f.ways || []).filter((x) => !x.skip && !isClimb(x) && (x.walk?.up > WALK || x.jump?.up > WALK));
const tried = fN.reduce((s, f) => s + (f.ways || []).filter((x) => !x.skip).length, 0);
log(`flights ${fN.length} in ${NEW.res.filter((a) => a.rows?.length).length} areas (${NEW.res.filter((a) => a.rows?.length).map((a) => a.id + ' ' + a.rows.length).join(', ')}); ways tried ${tried}; report ${REPORT}`);
if (OLD) { const cO = fO.filter((f) => climbs(f).length); log(`?stairback613=old: ${cO.length} flights climbed from behind or a side`, cO.map((f) => ({ id: f.id, at: f.at, n: f.n, rise: f.rise, ways: climbs(f).map((x) => `${x.way}${x.k ?? ''} ${why(x)}`).slice(0, 6) }))); }
check(`every area entered (${NEW.res.length}), no error`, NEW.res.every((a) => !a.err) && fN.every((f) => !f.err), NEW.res.filter((a) => a.err).concat(fN.filter((f) => f.err)));
check(`flights found from the colliders: ${fN.length} (the Cistern Rise among them)`, (ONLY || fN.length >= 20) && fN.some((f) => f.id === 'zeelich' && f.n === 12 && f.stair), fN.length);
check(`a control Athletic jump leaves the ground (the jump half is real): ${NEW.ctrl} m`, NEW.ctrl > 0.8, NEW.ctrl);
const cist = (R) => flights(R).find((f) => f.id === 'zeelich' && f.n === 12 && f.stair);
if (OLD) check('the report reproduced: ?stairback613=old, the Cistern Rise is walked up from behind', climbs(cist(OLD) || {}).some((x) => x.way === 'behind'), cist(OLD)?.ways?.filter((x) => x.way === 'behind'));
check('the Cistern Rise: not climbed from behind or a side now (on foot, 30 and 60 fps, or a jump)', cist(NEW) && !climbs(cist(NEW)).length, cist(NEW)?.ways);
const cN = fN.filter((f) => climbs(f).length);
check(`no flight climbed from behind or a side (inside the steps' solid, a mount over a step or a jump's reach, ${WALK} m up in place): ${fN.length} flights, ${tried} ways`, cN.length === 0, cN.map((f) => ({ id: f.id, at: f.at, ways: climbs(f).map((x) => `${x.way}${x.k ?? ''} (${x.x}, ${x.z}) ${why(x)}`) })));
const lg = fN.filter((f) => opens(f).length);
log(`open sides (on the flight over ${WALK} m above the start by steps each within reach, or a ledge jump; listed, not judged): ${lg.length} flights`, lg.map((f) => ({ id: f.id, at: f.at, ways: opens(f).map((x) => `${x.way}${x.k ?? ''} (${x.x}, ${x.z}, y ${x.y}) ${why(x)}`).slice(0, 4) })));
const frontOk = (f) => f?.front && !f.front.skip && f.front.top && f.front.down;
const tested = fN.filter((f) => f.front && !f.front.skip);
log(`fronts: ${tested.filter(frontOk).length} of ${tested.length} up to the head and back down (${tested.filter((f) => f.front.from !== 'foot').length} from the first step; ${fN.length - tested.length} skipped: no clear foot or first step)`, tested.filter((f) => !frontOk(f)).map((f) => ({ id: f.id, at: f.at, front: f.front })));
const runOk = (f) => f?.frontRun && !f.frontRun.skip && f.frontRun.top && f.frontRun.down;
log(`fronts at an Athletic run: ${tested.filter(runOk).length} of ${tested.length}`, tested.filter((f) => !runOk(f)).map((f) => ({ id: f.id, at: f.at, frontRun: f.frontRun })));
const loose = NEW.res.flatMap((a) => (a.loose || []).map((l) => ({ id: a.id, ...l })));
log(`stair bricks in no flight: ${loose.length}, ${loose.filter((l) => l.face > 0.55).length} with a face over a step (a wall to him now)`, loose.filter((l) => l.face > 0.55));
if (OLD) {
  const same = (f) => fO.find((o) => o.id === f.id && o.at[0] === f.at[0] && o.at[1] === f.at[1]);
  const lost = fN.filter((f) => !frontOk(f) && frontOk(same(f)));
  check('every front that climbs with ?stairback613=old still climbs (up to the head, back down to the foot)', lost.length === 0, lost.map((f) => ({ id: f.id, at: f.at, front: f.front })));
  const lostRun = fN.filter((f) => !runOk(f) && runOk(same(f)));
  check('... and at an Athletic run, a frame of 1/30 s (no move spans two treads)', lostRun.length === 0, lostRun.map((f) => ({ id: f.id, at: f.at, frontRun: f.frontRun })));
}
done();

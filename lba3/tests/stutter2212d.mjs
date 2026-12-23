// STUTTER-2212 (docs/lba-maturity/STUTTER-2212.md): a load of a save (Continue, Load Game, the Retry after a reload).
//   1  the loading picture is on its way in when the save begins to be applied (over the title: css .whole), and leaves only
//      once a frame of play is drawn
//   2  a second press while it is up does not load twice
//   3  no area is built because the cast's definitions were read (chapter 7's save in the desert built ten)
//   4  the cast is the old way's: those of the save's areas at once, the others hidden until their area is built, then on
//      the same spots (every area the old way built, built here one by one)
//   5  Life165's indoor people exist after the first room of a load
//   6  ?stutter2212=old-loadpic and old-cast: as before
// SERVE=1 answers this checkout. Automated runtime only: no timing here is judged.
import fs from 'node:fs';
import { launch, open, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
async function session(q, how = 'continue') {
  const { browser, page, context } = await launch({ width: 960, height: 540 });
  await context.addInitScript(([v, h]) => { try { localStorage.setItem('lba3_save_v1', v); if (h === 'retry') { sessionStorage.setItem('lba3_boot', 'continue'); sessionStorage.setItem('lba3_retry', '1'); }
    // (the boot's own load: watched from the class, before any instance exists)
  } catch { /* */ } }, [save, how]);
  await open(page, '?nocine' + q, { freeze: false });
  const r = await page.evaluate(async (h) => {
    const g = game, G = g.regions, n0 = G.log.length, out = { applied: 0 }, L = document.querySelector('#loading'), wait = async (f, ms = 60000) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await new Promise((r) => setTimeout(r, 50)); };
    if (h !== 'retry') {
      const apply = g.applySave; g.applySave = function (s) { out.applied++; out.picture = !L.classList.contains('hidden') && L.classList.contains('whole'); return apply.call(this, s); };
      if (h === 'slot') { localStorage.setItem('lba3_slot_3', localStorage.getItem('lba3_save_v1')); g.startContinue('lba3_slot_3'); } else { g.startContinue(); g.startContinue(); }
    }
    // (each moment the picture starts to leave: was a frame of play drawn by then)
    out.left = []; new MutationObserver(() => { const go = L.classList.contains('leave') || L.classList.contains('hidden'); if (go && !out.left.length) out.left.push(g.state !== 'title' && g.state !== 'loading' && g._draws > 0); }).observe(L, { attributes: true, attributeFilter: ['class'] });
    await wait(() => g.state === 'play' || g.state === 'dialog'); await wait(() => !g._loadingAreas);
    await wait(() => L.classList.contains('hidden'));
    out.after = L.classList.contains('hidden'); out.room = g.room?.id; out.hp = [g.hero.hp, g.hero.maxHp];
    out.access = G.log.slice(n0).filter((x) => x.why === 'access').map((x) => x.group);
    g.testFreeze = true;
    out.indoor = ['pava', 'marit', 'orla'].map((k) => g.npcs.some((n) => n.def.id.includes(k)));
    out.waiting = g.npcs.filter((n) => n.def.pending && n.present).length;
    for (const id of ['wtent', 'school', 'sewer', 'zeelich', 'hamalayi', 'obsv', 'upper', 'asylum', 'condA', 'c3shaft']) G.ensure(id, 'test');
    g.story.refreshCast();
    out.cast = {}; for (const n of g.npcs) out.cast['n:' + n.def.id] = [n.present, n.def.char || '', n.def.dress ?? 0, ...(n.placed ? [+n.placed.x.toFixed(2), +n.placed.z.toFixed(2)] : [])];
    for (const e of g.enemies) out.cast['e:' + (e.def?.id ?? e.id)] = [!!e.present, +(e.home?.x ?? e.def?.x ?? 0).toFixed(1), +(e.home?.z ?? e.def?.z ?? 0).toFixed(1)];
    return out;
  }, how);
  await browser.close();
  return r;
}
const N = await session(''), O = await session('&stutter2212=old-loadpic,old-cast'), S = await session('', 'slot'), T = await session('', 'retry');
check('1 the picture is up when the save is applied, and leaves once play is drawn', N.picture && N.after && S.picture && S.after && T.after && N.left[0] === true && S.left[0] === true, JSON.stringify({ cont: [N.picture, N.after, N.left], slot: [S.picture, S.after, S.left], retry: [T.after, T.left] }));
check('2 two presses, one load', N.applied === 1, N.applied);
check('3 nothing built by a read: Continue, Load Game, Retry', !N.access.length && !S.access.length && !T.access.length, JSON.stringify([N.access, S.access, T.access]));
// (a resident on his rounds at the title is a little further on or back at the next load, with either way: Gurt 6-7 cm, Zed 14: 0.3 m allowed)
const same = (a, b) => !!a && !!b && a.length === b.length && a.every((v, i) => (typeof v === 'number' && typeof b[i] === 'number' ? Math.abs(v - b[i]) <= 0.3 : v === b[i]));
const keys = new Set([...Object.keys(N.cast), ...Object.keys(O.cast)]), diff = [...keys].filter((k) => !same(N.cast[k], O.cast[k]));
check('4 the same cast on the same spots once the areas are built', keys.size > 250 && !diff.length && !N.waiting, JSON.stringify({ of: keys.size, waitingSeen: N.waiting, diff: diff.slice(0, 6).map((k) => [k, O.cast[k], N.cast[k]]) }));
check('5 the indoor people exist', N.indoor.every(Boolean) && O.indoor.every(Boolean), JSON.stringify([N.indoor, O.indoor]));
check('6 the old way: no picture for areas already built, and ten built by a read', !O.picture && O.access.length >= 8, JSON.stringify([O.picture, O.access]));
check('7 the Retry has his life full, in the same room', T.hp[0] === T.hp[1] && T.room === N.room, JSON.stringify([T.hp, T.room]));
process.exit(done() ? 1 : 0);

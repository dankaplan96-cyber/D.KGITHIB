// PLACES-164 §7 (the owner's brief, 16.12): the West Pier, "the first passenger".
//  - once the line runs (dx_lf_first) and the Patience lies at the West Pier: a passenger waits at the sailings board
//    (lf_queue): "Is this the queue?" Ossel: "It is now." Then: "First in line. I'm not moving."
//  - not before the first sailing, not while she is at Mill Lane; ?places164=old: nobody
// No pictures: Zeelich is chapter 3 (the Acer's).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.addScriptTag({ path: HARNESS });
  await page.evaluate(() => { P.settle(); Object.assign(game.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true }); game.hero.hasBall = true; game.story.nextChapter(); P.settle(); });
  const r = await page.evaluate(() => {
    const G = game, f = G.flags, Fy = G.story.ferry;
    G.__said = []; const say = G.say.bind(G); G.say = (n, lines, ...x) => { for (const l of [].concat(lines)) G.__said.push(String(l)); return say(n, lines, ...x); };
    const q = () => { G.story.refreshCast(); G.step(0.3); const n = G.npcs.find((x) => x.def.id === 'lf_queue'); return n ? (n.present ? 'present' : 'hidden') : 'none'; };
    const out = { room: G.room?.id ?? 'outdoor', before: q() };
    Object.assign(f, { dx_lf_board: true, dx_lf_ask: true, dx_lf_bridge: true, dx_lf_free: true, dx_lf_first: true, dx_lf_at: 'west' });
    out.west = q();
    const n = G.npcs.find((x) => x.def.id === 'lf_queue');
    if (n) { const B = G.rooms.zeelich.group.position; out.at = [+(n.pos.x - B.x).toFixed(2), +(n.pos.z - B.z).toFixed(2)]; }
    const talk = () => { G.__said.length = 0; G.story.talk(n); for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.3); } return G.__said.slice(); };
    if (n) { out.t1 = talk(); out.t2 = talk(); }
    f.dx_lf_at = 'mill'; out.mill = q();
    return out;
  });
  await browser.close(); return r;
};
const a = await run('');
check('before the first sailing: nobody at the board; after it, at the West Pier: the passenger waits there', a.before !== 'present' && a.west === 'present' && a.at && Math.hypot(a.at[0] + 52.6, a.at[1] + 1.72) < 2, a);
check('"Is this the queue?" "It is now."; then "First in line..."', a.t1?.some((s) => /Is this the queue\?/.test(s)) && a.t1?.some((s) => /It is now\./.test(s)) && a.t2?.some((s) => /First in line/.test(s)), a);
check('she lies at Mill Lane: nobody at the West Pier\'s board', a.mill !== 'present', a);
const o = await run('&places164=old');
check('?places164=old: no passenger', o.west === 'none', o);
done();

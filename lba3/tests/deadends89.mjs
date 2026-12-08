// DEADENDS-613 C8 and C9, in the game (released in v228, until now checked only as text):
// C8 (WATER613): the water office's locked door on Citadel says a line for its period, by input (walk to it, E):
//   chapter 1 before the water is back: the dry note; after: "out reading meters"; from the council on: "reopening
//   soon". In the evacuation the office is open (Mira's office, chapter 8): a way in, so its line stays unsaid. ?water613=old: "Closed for now." in every one.
// C9 (TUNNELS613): the council's TUNNELS cabinet speaks of Citadel's tunnels only (c9_cab_tunnels2), by input;
//   ?tunnels613=old: "on every island". Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });

const run = async (q) => {
  const { browser, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(900000);
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play', null, { timeout: 180000 });
  await page.evaluate(() => {
    const G = game; P.settle();
    window.BASE = JSON.parse(JSON.stringify(G.flags));
    window.said = []; const sv = G.say; G.say = function (n, lines, ...a) { window.said.push({ n, lines: [...lines] }); return sv.call(this, n, lines, ...a); };
    window.setChapter = (key, extra = {}) => {
      const f = G.flags; P.settle();
      for (const k of Object.keys(f)) delete f[k];
      Object.assign(f, JSON.parse(JSON.stringify(BASE)), { prologueDone: true, intro: true, chapterKey: key }, extra);
      f.chapter = G.story.chapters.findIndex((c) => c.key === key); G.hero.hasBall = true;
      G.story.applyFlags(); G.step(0.2); P.settle();
    };
    window.waterDoor = () => {
      const h = G.world.houses.find((x) => x.id === 'water');
      window.said.length = 0;
      const r = P.use(h.door.x, h.door.z, { kind: 'locked', near: 1.2 });
      P.settle();
      return { r: r.r, kind: r.target?.kind, id: r.target?.id, heard: window.said.map((s) => s.lines.join(' ')) };
    };
  });
  const keys = await page.evaluate(() => game.story.chapters.map((c) => c.key));
  const res = {};
  const at = async (name, key, extra) => { if (!keys.includes(key)) { res[name] = { skip: 'no chapter ' + key }; return; }
    res[name] = await page.evaluate(([key, extra]) => { setChapter(key, extra); return waterDoor(); }, [key, extra]); };
  await at('dry', 'well', { c1_water: false });
  await at('back', 'well', { c1_water: true, c1_done: true });
  // (the evacuation: the office is open, Mira's, a way in, not a locked door: w_door_water_evac stays unsaid)
  res.evac = await page.evaluate(() => { setChapter('evacuation', { c1_water: true, c1_done: true }); const h = game.world.houses.find((x) => x.id === 'water');
    return { door: game.story.doors().concat(game.story.cur.doors?.() || []).some((d) => d.house === 'water'), mira: !game.flags.c8_mira }; });
  await at('late', 'council', { c1_water: true, c1_done: true });
  // the council's TUNNELS cabinet (by input: walk to it, E; his line)
  let cab = { skip: 'no council' };
  if (keys.includes('council')) cab = await page.evaluate(() => {
    const G = game; setChapter('council', { c1_water: true, c1_done: true });
    const A = G.story.cur.A || G.story.cur.council?.A || G.story.cur;
    const c = (A.cabinets || []).find((x) => x.label === 'TUNNELS');
    if (!c) return { err: 'no TUNNELS cabinet', keys: Object.keys(A).slice(0, 30) };
    // (the archive is reached by sneaking past the watch: staged, put inside the archive by its cabinet; the E by input)
    G.enterRoom(P.sceneOf(c.x, c.z), null, true, true); G.story.refreshCast(); G.step(0.3); P.settle();
    const H = G.hero; H.pos.set(c.x, G.physics.groundAt(c.x, c.z + 1.0, H.pos.y + 3), c.z + 1.0); H.onGround = true; H.vy = 0; G.step(0.2);
    window.said.length = 0; const r = P.use(c.x, c.z, { kind: 'c9cab', near: 1.0 }); P.settle();
    return { r: r.r, kind: r.target?.kind, heard: window.said.map((s) => s.lines.join(' ')), room: G.room?.id ?? 'outdoors' };
  });
  await browser.close();
  return { keys, res, cab };
};

const n = await run('');
check('C8: in the evacuation the water office is open (Mira\'s office), a way in rather than a locked line', n.res.evac.door, n.res.evac);
for (const [name, re] of Object.entries({ dry: /Everyone's at the well/, back: /Out reading meters/, late: /Reopening soon/ })) {
  const r = n.res[name];
  check(`C8 (WATER613): the water office's door, ${name} (INPUT: walk, E)`, !!r && !r.skip && r.id === 'water' && r.heard.some((l) => re.test(l)), r);
}
check('C9 (TUNNELS613): the TUNNELS cabinet speaks of Citadel\'s tunnels only (INPUT: walk, E)', !n.cab.err && !n.cab.skip && n.cab.heard.some((l) => /under Citadel/.test(l)) && !n.cab.heard.some((l) => /every island/.test(l)), n.cab);
const o = await run('&water613=old&tunnels613=old');
check('?water613=old: "Closed for now." in every period', ['dry', 'back', 'late'].every((k) => o.res[k]?.heard?.some((l) => /Closed for now\./.test(l))), o.res);
check('?tunnels613=old: "on every island", as before', o.cab.heard?.some((l) => /every island/.test(l)), o.cab);
process.exit(done() ? 1 : 0);

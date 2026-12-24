// OBJ-HEAD-613: thirteen objective headlines say what to do next (DEADENDS-613.md O1-O13), and a star stands on Brel
// and on the doors of the shaft's rooms; `?objhead613=old` gives the old lines and no new star. Each case sets the
// chapter and the flags of the state, lets the game write its panel, and reads the panel (the headline, the "Next:"
// step) and the stars. Run: SERVE=1 node tests/objhead613.mjs   (QS='&objhead613=old': the old lines)
// Automated runtime only (SwiftShader): the lines are read off the page, nobody has played these states.
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const OLD = /objhead613=old/.test(process.env.QS || '');
// FLOW-613 (QUEST-GUIDANCE.he.md examples 2 and 3): the rope only once it is needed (the harbour, not Xil, until met);
// the five stations in any order (no station picked, no "Next:"). QS='&flow613=old': OBJ-HEAD-613's lines as merged
const F613 = !/flow613=old/.test(process.env.QS || '');
// (LIFTGUIDE-613, the coordinator's: the lift's step lines say where each thing is; ?liftguide=old the lines before)
const LG = !/liftguide=old/.test(process.env.QS || '');
const { browser, page } = await launch({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
await open(page, '?nocine' + (process.env.QS || '') + (OLD ? '&goalless=old' : ''));   // (GOALLESS-2412: the lines before it too)
await page.click('[data-act="new"]');
if (await page.evaluate(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
const ev = (f, a) => page.evaluate(f, a);
const ORDER = ['well', 'project', 'zeelich', 'dig', 'steam', 'pass', 'observatory', 'evacuation', 'council', 'throttle', 'ballastra', 'balances', 'survey', 'network', 'shell', 'core', 'home'];

// out of the house with the ball, as tests/obj613.mjs does: the well's own states are read where they are played
await ev(() => { const G = game; G.testFreeze = true; Object.assign(G.flags, { hasBall: true, wellSeen: true }); G.hero.hasBall = true; G.exitRoom?.(G.world.houses[0].door, true); for (let i = 0; i < 20; i++) G.step(0.05); G.updateObjective(); G.step(0.1);
  window.F0 = { ...G.flags }; window.ROOM0 = G.room; });

// a state: the chapter, its flags over the first frame's, the room he stands in (built if it is a room of the game)
const state = (key, flags, room, build) => ev(({ key, flags, room, build, i }) => {
  const G = game, f = G.flags;
  for (const k of Object.keys(f)) delete f[k];
  Object.assign(f, window.F0, key === 'well' ? { pr_yardOk: true } : { prologueDone: true, intro: true, chapterKey: key, chapter: i }, flags);
  if (build) G.regions.ensure(build, 'test');
  G.room = room ? (G.rooms?.[room] || G.regions.built(room) || { id: room }) : window.ROOM0;
  if (G.room && G.room.id == null) G.room = { id: room };
  let stars = [], err = null;
  try { G.updateObjective(); stars = G.story.cur.markers().filter((m) => m.kind === 'star').map((m) => [+m.x.toFixed(2), +m.z.toFixed(2)]); } catch (e) { err = String(e.stack || e).slice(0, 400); }
  const el = document.querySelector('#objective'), b = el.querySelector('b'), n = el.querySelector('.s.next');
  return { head: b ? b.textContent : el.textContent, next: n ? n.textContent : '', pause: document.querySelector('#pause-objective').textContent, stars, err, cur: G.story.cur.key };
}, { key, flags, room, build, i: ORDER.indexOf(key) });

// [row, what, chapter, flags, room, the new headline (text or pattern), the old headline, { next, build }]
const C4 = { c4_started: true, c4_pumpTask: true, c4_pump: true, c4_trust: true, c4_ilka: true };
const CN = { c9_started: true, c9_form: true, c9_clerk: true, c9_heard: true, cn_v: 1, cn_closed: true, cn_kellAsk: true, cn_kell: true };
const BL = { bl_started: true, bl_arrived: true, bl_tessa1: true, bl_n1: true, bl_tessa2: true };
const C6 = { c6_started: true, c6_bridge: true, c6_lhar: true, c6_yorna: true, c6_heat: true, c6_thawed: true, c6_liftReady: true, ps_v: 1 };
const CASES = [
  ['O10', 'the well seen, no key, no rope', 'well', {}, null, F613 ? 'Get the lid key from Mira at the water office' : 'Get the lid key from Mira and a rope from Xil', 'Climb down the well', { next: /Lid key \(water office\)/ }],
  ...(F613 ? [['O10', '(FLOW-613) the rope needed (looked down), no key, Xil not met', 'well', { pr_deep: true }, null, 'Get the lid key from Mira, and find a rope at the harbour', 'Climb down the well', { next: /Lid key \(water office\)/ }]] : []),
  ['O10', 'the rope, no key', 'well', { rope: true }, null, 'Get the lid key from Mira at the water office', 'Climb down the well'],
  ['O10', 'the key, no rope', 'well', { key: true }, null, F613 ? 'Climb down the well' : 'Get a rope from Xil at the harbour', 'Climb down the well'],
  ...(F613 ? [['O10', '(FLOW-613) the key, looked down: the rope at the harbour', 'well', { key: true, pr_lidOpen: true, pr_deep: true }, null, 'Find a rope at the harbour', 'Climb down the well', { next: /A rope \(harbour\)/ }],
    ['O10', '(FLOW-613) the key, looked down, Xil met', 'well', { key: true, pr_lidOpen: true, pr_deep: true, metXil: true }, null, 'Get a rope from Xil at the harbour', 'Climb down the well']] : []),
  ['O10', 'the key in, the lid rusted', 'well', { key: true, rope: true, pr_lidStuck: true }, null, /^Kick the lid open: Aggressive \(.+\), then .+ by the lid/, 'Climb down the well', { next: OLD ? /Open the rusted lid/ : /^Optional: what did Tim/ }],   // (the lid's own row is the headline now: the next open row is Tim's)
  ['O1', 'home, Gilbert not asked', 'evacuation', { c8_started: true, c8_home: true }, null, 'Open the shelters: start by asking Gilbert about the tunnels', 'Get the town to safety'],
  ['O1', 'Gilbert asked', 'evacuation', { c8_started: true, c8_home: true, c8_gilbert: true }, null, 'Get the town to safety: shelters, water, supplies', 'Get the town to safety', { next: /Open the fortress shelter/ }],
  ['O2', 'landed with the strip, Brel not asked', 'zeelich', { c2_started: true, zt_v: 1 }, null, "Ask Brel the docker at the bridge where Irsa's pump works are", "Find Irsa's pump works (ask at the dock)"],
  ['O2', 'Brel has given the way', 'zeelich', { c2_started: true, zt_v: 1, zt_brel: true }, null, "Find Irsa's pump works: left at the mill, under the brass wheel on a mast", "Find Irsa's pump works (ask at the dock)"],
  ['O3', 'Kell met, the chain not hooked', 'zeelich', { c2_started: true, zt_v: 1, zt_brel: true, zt_kell: true }, null, OLD ? "Free the water cart: hook its chain from the lift's upper landing" : 'Get the water cart up on the cistern lift', 'The water cart is stuck on the cistern lift', { next: OLD ? (LG ? (OLD ? /hook the chain onto the cart/ : /Ring the bell on the landing's post/) : OLD ? /Hook the cart's chain/ : /Ring the landing bell for Kell/) : /^$/ }],
  ['O3', 'the chain hooked', 'zeelich', { c2_started: true, zt_v: 1, zt_brel: true, zt_kell: true, zt_hook: true }, null, OLD ? 'Free the water cart on the cistern lift' : 'Get the water cart up on the cistern lift', 'The water cart is stuck on the cistern lift', { next: OLD ? (LG ? /Ring the bell on the landing's post/ : /Ring the landing bell for Kell/) : /^$/ }],
  ['O3', 'ridden up (the ride takes the hook off again)', 'zeelich', { c2_started: true, zt_v: 1, zt_brel: true, zt_kell: true, zt_bell: true, zt_feed: true, zt_ride: true }, null, OLD ? 'Free the water cart on the cistern lift' : 'Get the water cart up on the cistern lift', 'The water cart is stuck on the cistern lift', { next: OLD ? (LG ? /push the cart along its rails/ : OLD ? /Hook the cart's chain/ : /Unload the cart at the cistern/) : /^$/ }],
  ['O7', "Baldino's plan, the guard has Twinsen's", 'zeelich', { c2_started: true, c2_plan: true, c2_planTaken: true }, null, 'Get the code cylinder (and your plan) from the depot locker, then show Oku the plan', 'Collect the parts for the override key'],
  ['O7', 'the cylinder and the plan back', 'zeelich', { c2_started: true, c2_plan: true, c2_planTaken: true, c2_planBack: true, c2_cyl: true }, null, 'Show Oku the plan, then take the cog from the top of his old mill', 'Collect the parts for the override key'],
  ['O7', 'Oku has agreed', 'zeelich', { c2_started: true, c2_plan: true, c2_planTaken: true, c2_planBack: true, c2_cyl: true, c2_okuOK: true }, null, "Take the cog from the top of Oku's old mill", 'Collect the parts for the override key'],
  ['O4', 'landed on Desert Island', 'dig', { c4_started: true }, null, 'Ask Mother Tarra in Kesh about the sacked professor', 'Find the professor who found the crystals'],
  ['O11', 'Ilka has asked for her notebook', 'dig', C4, null, "Slip into the research post during a sandstorm for Ilka's notebook", "Get Ilka's notebook from the research post", { next: OLD ? /Go in during a sandstorm/ : /^$/ }],
  ['O5', 'the mites seen, no pearl', 'dig', { ...C4, c4_notebook: true, sp_c4ask: true }, null, 'Get a pearl from Rector Hougo at the School of Magic on Desert Island', "Get Bersimon's lightning for the dig's mites", { next: OLD ? /A pearl from Rector Hougo/ : /Bersimon's tent \(Citadel's north plateau\)/, pause: OLD ? /by the ferry/ : /north plateau/ }],
  ['O5', 'the pearl in hand', 'dig', { ...C4, c4_notebook: true, sp_c4ask: true, a_pearl: true }, null, "Bring the pearl to Bersimon's tent on Citadel's north plateau", "Get Bersimon's lightning for the dig's mites"],
  ['O12', 'the winch thawed, the first trip', 'pass', C6, null, 'Winch Tashi and Dawa up', 'Winch Tashi and Dawa up between the kicks', { next: /^$/ }],
  ['O9', 'Kell took him up: on the terrace', 'council', CN, 'zeelich', 'Go through the service door', 'Find the master plans in the Project archive'],
  ['O9', 'in the archive by the gallery, the cabinet found locked', 'council', { ...CN, c9_locked: true }, 'archive', 'Search the BORE cabinet', 'Find the master plans in the Project archive', { next: /The BORE cabinet's key/ }],
  ['O8', 'the bypass wheel tried by hand', 'ballastra', { ...BL, bl_bypassSeen: true }, null, /^The bypass wheel is rusted solid\. Switch to Aggressive \(.+\) and kick it\.$/, 'Find out why the Water Gardens are dry'],
  ['O8', 'the wheel not yet found (the old line still)', 'ballastra', BL, null, 'Find out why the Water Gardens are dry', 'Find out why the Water Gardens are dry'],
  ...(F613 ? [
    ['O6', '(FLOW-613) no relay set, on Citadel: any order, no station picked (none in Next)', 'network', { c10_started: true }, null, "Set Baldino's relays at the five stations (0/5)", "Set Baldino's relays at the five stations (0/5)", { next: /^(?![\s\S]*(mill|valve|lighthouse|bore|dome))/, pause: /old mill \(Oku\).*valve room \(Mira\).*lighthouse.*bore.*dome/ }],
    ['O6', "(FLOW-613) Citadel's two set: the count, the list shows which are left", 'network', { c10_started: true, c10_valves: true, c10_light: true }, null, "Set Baldino's relays at the five stations (2/5)", "Set Baldino's relays at the five stations (2/5)", { next: /^(?![\s\S]*(mill|valve|lighthouse|bore|dome))/ }],   // (an optional line, the Dino-Fly's harness, may be "Next:": never a station)
  ] : [
    ['O6', 'no relay set, on Citadel', 'network', { c10_started: true }, null, /^Set Baldino's relays \(0\/5\)\. Nearest left: the (valve room|lighthouse) on Citadel$/, "Set Baldino's relays at the five stations (0/5)", { next: OLD ? /Zeelich: the old mill/ : /^Citadel: the (valve room|lighthouse)/ }],
    ['O6', "Citadel's two set", 'network', { c10_started: true, c10_valves: true, c10_light: true }, null, "Set Baldino's relays (2/5). Nearest left: the bore on Desert Island", "Set Baldino's relays at the five stations (2/5)", { next: OLD ? /Zeelich: the old mill/ : /^Desert Island: the bore/ }],
  ]),
  ['O13', "the shaft's foot", 'shell', { c3_started: true }, 'c3shaft', "Take the tunnel from the shaft's foot to the bore's machinery", "Find the bore's machinery", { build: 'c3shaft', star: 'c3-deep' }],
  ['O13', 'the deep installation, the diagram unread', 'shell', { c3_started: true }, 'c3deep', 'Open the jammed shutter', 'Open the jammed shutter', { build: 'c3shaft', star: 'diagram' }],
  ['O13', 'the shutter open', 'shell', { c3_started: true, c3_diagram: true, c3_cooled: true, sh_held: true }, 'c3deep', 'Go through the open shutter to the crystal galleries', 'Go deeper', { build: 'c3shaft', star: 'c3-gallery' }],
  ['O13', 'the galleries', 'shell', { c3_started: true, c3_cooled: true, sh_held: true }, 'c3gallery', 'Cross the crystal galleries to the far door', 'Cross the crystal galleries', { build: 'c3shaft', star: 'c3-sendell' }],
  ['O13', "Sendell's words done", 'shell', { c3_started: true, c3_cooled: true, sh_held: true, c3_sendell: true }, 'c3sendell', "Go through the far door of Sendell's chamber to the core", 'Reach the core', { build: 'c3shaft', star: 'c3-core' }],
];
const same = (got, want) => (want instanceof RegExp ? want.test(got) : got === want);
for (const [row, what, key, flags, room, neu, old, o = {}] of CASES) {
  const r = await state(key, flags, room, o.build);
  console.log(row, '|', what, '|', JSON.stringify(r).slice(0, 420));
  check(`${row} ${what}: ${OLD ? 'the old line' : 'the line says what to do'}`, !r.err && r.cur === key && same(r.head, OLD ? old : neu), { head: r.head, err: r.err, cur: r.cur });
  if (o.next) check(`${row} ${what}: the step under it`, same(r.next.replace(/^Next:\s*/, ''), o.next) || (o.next.source === '^$' && r.next === ''), r.next);
  if (o.pause) check(`${row} ${what}: the full list`, o.pause.test(r.pause), r.pause);
  if (o.star) {
    const want = await ev(({ room, star }) => { const R = game.rooms[room]; const p = star === 'diagram' ? R.diagram : R.exits.find((e) => e.to === star); return p ? [+p.x.toFixed(2), +p.z.toFixed(2)] : null; }, { room, star: o.star });
    check(`${row} ${what}: ${OLD ? 'old: no star' : 'a star on the way on (' + o.star + ')'}`, OLD ? r.stars.length === 0 : !!want && r.stars.length === 1 && r.stars[0][0] === want[0] && r.stars[0][1] === want[1], { stars: r.stars, want });
  }
}

// O2: the star on Brel, on Mill Lane itself (Zeelich built, its people placed by the story)
{
  const r = await ev(() => {
    const G = game, f = G.flags;
    for (const k of Object.keys(f)) delete f[k];
    Object.assign(f, window.F0, { prologueDone: true, intro: true, chapterKey: 'zeelich', chapter: 2, c2_started: true, zt_v: 1 });
    let err = null, out = {};
    try {
      const Z = G.regions.ensure('zeelich', 'test'); G.room = Z?.id ? Z : { id: 'zeelich' };
      G.story.refreshCast();
      const n = G.npcs.find((x) => x.def.id === 'zl_brel');
      const stars = () => G.story.cur.markers().filter((m) => m.kind === 'star').map((m) => [+m.x.toFixed(2), +m.z.toFixed(2)]);
      out = { present: !!n?.present, at: n ? [+n.pos.x.toFixed(2), +n.pos.z.toFixed(2)] : null, stars: stars() };
      f.zt_brel = true; out.after = stars();
    } catch (e) { err = String(e.stack || e).slice(0, 400); }
    return { ...out, err };
  });
  console.log('O2 star |', JSON.stringify(r));
  check('O2: Brel is on Mill Lane in this state (the test stands where it means to)', !r.err && r.present, r);
  check(OLD ? 'O2 old: no star on Mill Lane' : 'O2: one star, on Brel, until he has been asked', OLD ? r.stars?.length === 0 : r.stars?.length === 1 && r.stars[0][0] === r.at[0] && r.stars[0][1] === r.at[1] && r.after.length === 0, r);
}

// O5: where the tent stands (the text follows the world): up on the north plateau, not down at the ferry's pier
{
  const r = await ev(async () => {
    const G = game; const { WIZ } = await import(new URL('src/game/wizards.js', location.href).href); const { SHIFT } = await import(new URL('src/game/island.js', location.href).href);
    const y = (p) => +G.physics.groundAt(p.x, p.z, 60).toFixed(2);
    const ferry = Object.values(G.travel?.points || {}).filter((p) => p.region === 'citadel' && /ferry/i.test(p.id)).map((p) => ({ id: p.id, x: +p.x.toFixed(1), z: +p.z.toFixed(1), y: y(p), d: Math.round(Math.hypot(p.x - WIZ.tent.x, p.z - WIZ.tent.z)) }));
    const door = { x: WIZ.tent.x + 5.5, z: WIZ.tent.z }, town = G.world.well;   // (in front of the tent's door, clear of its canvas; the town's level at the well)
    return { tent: { ...door, y: y(door) }, depot: { ...SHIFT.depot, d: Math.round(Math.hypot(SHIFT.depot.x - door.x, SHIFT.depot.z - door.z)) }, town: { x: +town.x.toFixed(1), z: +town.z.toFixed(1), y: y({ x: town.x + 4, z: town.z }) }, ferry };
  });
  console.log('O5 tent |', JSON.stringify(r));
  check("O5: Bersimon's tent stands on the north plateau (north of the town and above it, by the depot), far from the ferry", r.ferry.length > 0 && r.tent.z < r.town.z - 40 && r.tent.y - r.town.y > 5 && r.depot.d < 70 && r.ferry.every((p) => p.d > 40 && r.tent.y - p.y > 5), r);
}
check('no page error', errs.length === 0, errs.slice(0, 3));
await browser.close();
done();

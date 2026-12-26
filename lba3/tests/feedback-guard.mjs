// FEEDBACK-GUARD (GUARD-319, the user 3.12: "every note we received fixed, in all 16 chapters, and kept fixed"). One
// suite that walks chapters 1-16 and, in each, runs the cheap checks of every tester / beta-player / user note that can
// be checked automatically. The notes, their fixes and which check guards each: docs/lba-maturity/FEEDBACK-REGISTRY.md.
// It reuses the existing harness and probes (tests/lib/boot.mjs, tests/lib/stucksweep.js, interact-pick E's ring,
// tools/lamps315-probe.mjs's lamp census, walk298's shake count); it does not replace those suites.
//
// Chapters (the expanded campaign's numbers, story/index.js NUMBER) and where each starts here:
//   1 well, 2 project, 3 zeelich, 4 dig, 5 steam, 6 pass, 7 observatory, 8 evacuation, 9 council, 14 network,
//   15 shell, 16 core: the campaign fixtures (tests/fixtures/campaign/base-*.save.json; base-15 is chapter 16);
//   17, 18 (the epilogue's chapter 'home', Principal Island): the staged fixtures staged-c17-mid, staged-c18-morning;
//   10 throttle, 11 ballastra, 12 balances, 13 survey: no fixture exists; STAGED by flags as tests/exp-*.mjs stage them
//   (their BASE/TH/BL/BH flag sets are read from tests/exp-survey.mjs), saved, then loaded like a fixture.
// Each chapter's save is loaded into ONE running page (the title's Continue path, game.startContinue, areas built
// first); FRESH=1 boots a new browser per chapter instead (the player's own path, ~2.5 min more per chapter).
//
// Checks per chapter (PASS / FAIL / N/A with the reason; N/A is never counted as a pass):
//   MENU     TESTER-FIXES 2, P172, MAREK-303, P213: Esc opens the pause menu in play; its buttons are the player's
//            (Resume, Journal, Save, Load, Settings, Controls, Save & Quit; no Benchmark row); Settings shows its
//            rows (not empty); Esc goes back; Resume returns to play
//   EN       en-only (the itch build is English only): with LBA_EN_ONLY and a saved Hebrew, no Hebrew letter in any
//            text shown (HUD, objective, pause menu, settings)
//   TALKSIL  TESTER-FIXES 6: the see-through silhouette is off in a talk / scene / shop shot and back in play, on
//            the body he plays in this chapter
//   EPICK    TESTER-FIXES 1, P115, P257 (FACE-PICK, INTERACT-PICK): at every objective star near him, a ring of spots
//            facing it (1.0/1.6/2.2 m, 16 ways): where the star's thing is in reach and faced, E goes to it (not to a
//            person or another thing beside it); "before" counts what the ranking alone gave (interact-pick E)
//   LAMPS    P252/LAMPDAY-289/LAMPS-315 (the user's "a lamp lit in the morning"): outdoors, the sky pinned at noon,
//            an open census (not the rule's own tags): no light of the light pool lit except DAYLIT's (each with why);
//            no glow the lamp scan found (e289) whose colour as made is a lamp's (warm, amber, pink, a globe's blue)
//            still glowing; no halos / pools / far pools; and at night lights and lamp glass lit. Cyan, red and green
//            glows are listed, not judged. N/A in a room
//   WALK     WALK-298 (Peto, "the elephant started shaking fast"): 20 s of free play; residents near another
//            resident never swing back and forth quickly (the walk298 town rule: no quick back-and-forth of 8° or more)
//   TALKS    P152 (a talk with an absent speaker): no "[talk]" absent-speaker line logged while the chapter is checked
//   TROUGH   HARBOUR-304 (Marek, "an invisible wall in the harbour; a jump gets me over"), generalised as a detector:
//            the edges of every standable brick in the area where the land just outside stands 0.05-0.55 m higher (a
//            step he should take, level beyond, nothing standing on the edge) and his own move refuses it
//   BANK     BANK-512 (row 100, "a black band under the platform", generalised: GEN-323 plan P-D): in the outdoor area
//            he stands in, as this chapter has it, no textured upright face hidden by a thin, steep skin of drawn ground
//            in front of it (a bank), no surface lying in the drawn ground, no terrain triangle taken out with nothing
//            in its place (tests/lib/bankface.js, as tests/bank-face.mjs runs it over every area). N/A in a room
//   SHADE    DESERTAO-2212 (row 432): the soft shade baked for Desert Island's pieces is laid in every area it was baked for.
//            An area whose geometry changed is built without it, unseen but for a flatter look; here it fails, by name,
//            with the reason. N/A until Desert Island is built (tests/aoalive2212.mjs asks this alone)
//   STUCK    P224/P234/P241/P242/P254, STUCK-282..288, PIER-301, STUCK-111 ("make sure nobody gets stuck anywhere"):
//            the stuck sweep's flood fill and walk-out (tests/lib/stucksweep.js) on a patch round him and each
//            objective star (outdoors 7 m round each; a room whole): no trapped spot outside
//            tests/fixtures/stuck-sweep-known.json; wedges listed, judged as tests/stuck-sweep.mjs judges them
//   TALKVIEW GEN-323 / P-C (row 77): every person out here who can be talked to, the game's own talk shot on them:
//            no prop over 3 of 5 points of the speaker's face (independent rays), the face in the frame (cTalkView)
//   SCENE    GEN-323 / P-A (rows 46, 56, 84: STUCK-218's plan, STUCK-237, CH1-291: "a save before Sendell's call lost the
//            chapter"): a scene cut short by a save and a load replays or keeps its consequences, in every chapter.
//            (a) a trigger in play: a flag set and a talk opened in one frame, its end setting a second flag; the
//            save made during it holds neither, the autosave at its end both. (b) the chapter's opening: from the
//            chapter before it (the position moved back on the loaded flags), Story.nextChapter as a chapter's end
//            calls it; the autosave taken while the opening is under way (as Save & Quit or the chapter's own save
//            would) must hold the chapter before, marked (gen323_open); loaded (startContinue) and played on, the
//            opening's lines come again and play ends in this chapter. No opening scene: (b) is not asked.
//            Same page (no reload): memory a reload would clear can replay lines by itself (seen under
//            ?gen323=old in chapters 2 and 14), so the save's content decides; the replay after a real page reload is
//            tests/stuck218.mjs's (chapter 14). Run last in each chapter; the chapter is loaded again after it.
//            GUARD16-613: the scene under way in memory (a card's per-frame function, an open talk, a fade) is put
//            away before each load here, as a reload does (__fgFresh below); (b) starts from play and judges the
//            opening by what nextChapter itself started (docs/lba-maturity/GUARD16-613.md)
//
// Isolation: EPICK and STUCK put him about with the story kept still; after every check the game must be in play, in
// the same room and chapter, with no fade under way, and he is put back where he stood; otherwise the check is noted
// as having disturbed the game and the chapter is loaded again in a fresh page. A load that does not finish is LOAD FAIL.
//
// Env: CHAPTERS=1,3,16 (default all), ONLY=MENU,EPICK,... (default all), FRESH=1, QUERY=guard319=old (or any fix's
//      own =old: the boot's QUERY), STUCKMS (per patch, default 12000), WALKS (seconds, default 20), TVREC=<id> (TALKVIEW: all
//      that is before that person's face, passed or failed), JSON=<file> (the
//      table as JSON). SERVE=1 serves this checkout (no http.server needed). One browser at a time.
// Evidence wording: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { check, done } = checker();
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(HERE, 'fixtures/campaign');
const KN = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/stuck-sweep-known.json'), 'utf8'));
const ONLY = (process.env.ONLY || 'MENU,EN,TALKSIL,EPICK,LAMPS,WALK,TALKS,TROUGH,BANK,SHADE,STUCK,TALKVIEW,SCENE,PEOPLES').split(',');
const on = (k) => ONLY.includes(k);
const FRESH = !!process.env.FRESH;
const STUCKMS = +(process.env.STUCKMS || 12000);
const WALKS = +(process.env.WALKS || 20);
const T0 = Date.now();
const secs = () => Math.round((Date.now() - T0) / 1000);

// the expanded campaign's staging flags, read (not copied) from tests/exp-survey.mjs: the chapters 1-12 done set
const stageFlags = (() => {
  const src = fs.readFileSync(path.join(HERE, 'exp-survey.mjs'), 'utf8');
  const a = src.indexOf('const BASE = {'), b = src.indexOf('\nconst helpers');
  if (a < 0 || b < 0) throw new Error('feedback-guard: the staging flags in tests/exp-survey.mjs moved');
  return new Function(src.slice(a, b) + '\nreturn { BASE, TH, BL, BH };')();
})();
const { BASE, TH, BL, BH } = stageFlags;

const CH = [
  { n: 1, key: 'well', fx: 'base-01' }, { n: 2, key: 'project', fx: 'base-03' }, { n: 3, key: 'zeelich', fx: 'base-05' },
  { n: 4, key: 'dig', fx: 'base-06' }, { n: 5, key: 'steam', fx: 'base-07' }, { n: 6, key: 'pass', fx: 'base-09' },
  { n: 7, key: 'observatory', fx: 'base-10' }, { n: 8, key: 'evacuation', fx: 'base-11' }, { n: 9, key: 'council', fx: 'base-12' },
  { n: 10, key: 'throttle', stage: { flags: { ...BASE }, room: null } },
  // (11: its start, at Citadel before the trip out, as a save there loads; 12: a save after Tessa's opening lines, as
  //  exp-balances' Continue at chapter 12's start: bh_started/bh_go, else her lines replay with her not yet placed)
  { n: 11, key: 'ballastra', stage: { flags: { ...BASE, ...TH }, room: null } },
  { n: 12, key: 'balances', stage: { flags: { ...BASE, ...TH, ...BL, bh_started: true, bh_go: true }, room: 'bl_arches' } },
  { n: 13, key: 'survey', stage: { flags: { ...BASE, ...TH, ...BL, ...BH, wk_started: true }, room: 'bl_gardens' } },
  { n: 14, key: 'network', fx: 'base-13' }, { n: 15, key: 'shell', fx: 'base-14' }, { n: 16, key: 'core', fx: 'base-15' },
  // (CH1718-POLISH: chapters 17 and 18 play inside the epilogue's chapter ('home') on Principal Island; no campaign save
  //  reaches them: the staged fixtures of tests/ch1718-fixtures.mjs, flags over new-15-last, Twinsen at the ferry landing.
  //  17: the council open, the harbour row warm, the water list under way; 18: the hearing's morning)
  //  SCENE (b): 'home' is opened by chapter 16's end: its lines, then the game's end card (state 'ending'), which waits for
  //  the player; chapters 17 and 18 start inside it by their own flags, with no nextChapter of their own)
  { n: 17, key: 'home', fx: 'staged-c17-mid', rest: 'ending' }, { n: 18, key: 'home', fx: 'staged-c18-morning', rest: 'ending' },
];
const WANT = process.env.CHAPTERS ? process.env.CHAPTERS.split(',').map(Number) : CH.map((c) => c.n);
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(FIX, name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

let browser = null, page = null, talkLog = [];
const ev = (f, a) => page.evaluate(f, a);
async function boot() {
  if (browser) await browser.close();
  const L = await launch({ width: 960, height: 540 });
  browser = L.browser; page = L.page;
  // the itch build's English-only switch and a saved Hebrew (en-only): every check below runs as the published game
  await L.context.addInitScript(() => { window.LBA_EN_ONLY = true; try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ lang: 'he' })); } catch { /* */ } });
  page.on('console', (m) => { if (/^\[talk\]/.test(m.text())) talkLog.push(m.text()); });
  page.on('console', (m) => { if (/^\[props613\]/.test(m.text())) console.log('INFO ' + m.text()); });   // (PROPS-613: the kits' pieces in each chapter's areas)
  await open(page, '?nocine' + (process.env.FG_QUERY || ''));
  await page.addScriptTag({ path: path.join(HERE, 'lib/stucksweep.js') });
  await page.addScriptTag({ path: path.join(HERE, 'lib/bankface.js') });
  await kits613();
}
// PROPS-613: every Blender kit fetched up front. The game fetches each with its area (regions.js buildAsync, before the
// build); here the chapters' scene changes and staged areas are built on the spot under testFreeze (main.js
// startTransition / buildAreas), which cannot wait for a fetch, and would draw the code-built pieces instead
const kits613 = () => ev(async () => { const M = await import('/src/game/props613.js'); await Promise.all([130, 131, 132, 133, 134, 135].map(M.load613)); });

// load a chapter's save in the running page by the title's Continue path (areas built first), or stage it by flags
let loadedAny = false;
async function loadChapter(c) {
  if (FRESH || !browser) { await boot(); loadedAny = false; }
  // (a staged chapter needs a game in play to set its flags on: the council fixture first, the chapter before them)
  if (c.stage && !loadedAny) await loadChapter(CH.find((x) => x.key === 'council'));
  if (c.stage) {
    // a staged chapter: from the save in hand (any chapter), its flags as the exp-* suites set them, saved, loaded
    await ev(async ({ key, flags, room }) => {
      const G = game; P.settle();
      // (PROPS-613: the kits an area draws from, fetched as the game's own loading does before it builds the area: the
      //  build on the spot below cannot wait for them, and would draw the code-built pieces)
      if (room) await (await import('/src/game/props613.js')).kits613For(G.regions.groupOf?.(room) || room);
      G.scene323?.reset();   // (GEN-323: flags set by hand are no scene: the save below is the staged state)
      const i = G.story.chapters.findIndex((x) => x.key === key);
      for (const k of Object.keys(G.flags)) delete G.flags[k];
      Object.assign(G.flags, flags, { exp: 1, chapter: i, chapterKey: key });
      G.hero.hasBall = true; G.hero.hasSword = true;
      G.story.applyFlags();
      if (room) { G.regions.ensure?.(room, 'feedback-guard'); G.enterRoom(room, null, true, true); } else if (G.room) G.exitRoom({ x: -36, z: -10, a: 0 }, true, true);
      G.step(0.5); P.settle(); G.save(false);
    }, { key: c.key, ...c.stage });
  } else {
    const v = fixtureSave(c.fx);
    await ev((v) => localStorage.setItem('lba3_save_v1', v), v);
  }
  if (FRESH) { await open(page, '?nocine' + (process.env.FG_QUERY || '')); await page.addScriptTag({ path: path.join(HERE, 'lib/stucksweep.js') }); await page.addScriptTag({ path: path.join(HERE, 'lib/bankface.js') }); await kits613(); }
  loadedAny = true;
  await ev(() => {
    // GUARD16-613: what a page reload clears and a load in the same page keeps. Every load in the game is behind a
    // reload (main.js reloadInto: Load in the pause menu, Save & Quit, Retry, a lost context; the title is only ever a
    // fresh page), so the game puts none of this away in startContinue; this suite loads in ONE page, and puts it away
    // itself before each load: the per-frame function of a scene under way (a chapter card's hold, story/index.js
    // holdForCard), a talk left open with its ending, a fade and what its middle would do, and the scene's state. Left
    // in place, chapter 11's card function (saved and loaded over in (b) below, the fade of chapter 10's own end still
    // in flight: its middle began chapter 11 a second time, which took the card's function for a scene of its own and
    // never ran it again) stood in game.cutscene through every later load, and chapter 16's (b) read it as an opening
    window.__fgFresh = () => {
      const G = game, D = G.hud?.dialog, f = document.querySelector('#fade');
      // (and the scene tracker first, as applySave does: a load that builds its areas runs frames before it, and the
      //  tracker, seeing its scene's state gone, would end it with the autosave it deferred, over the save to be loaded)
      G.scene323?.reset();
      G.cutscene = null; G.cutLive = null;
      if (G.trans) { G.trans = null; if (f) { f.style.opacity = ''; f.style.transition = ''; } }
      if (D?.el && !D.el.classList.contains('hidden')) { D.done = null; D.el.classList.add('hidden'); G.audio?.babble?.stop?.(); G.speaker = null; G.audio?.duck?.(false); }
      if (G.state === 'cutscene' || G.state === 'dialog') G.state = 'loading';   // (as the page stands when its boot loads a save)
    };
  });
  return ev(async () => {
    const G = game;
    if (G.state !== 'title' && G.screen !== 'title') { /* in play: the save is loaded over it, as Continue does at the title */ }
    window.__fgFresh();
    G.testFreeze = false; G.startContinue();
    const t0 = performance.now();
    let areasMs = null;
    // (a line the story says once play is under way after a load, as Baldino's radio in the shell for a save from before
    //  the relays (story/relays.js), is play: it is read through as a player would, its lines counted)
    let readThrough = 0;
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) {
      await new Promise((r) => setTimeout(r, 200)); if (areasMs == null && !G._loadingAreas) areasMs = Math.round(performance.now() - t0);
      if (G.state === 'dialog' && !G._loadingAreas && !G.trans && readThrough < 40) { G.input.taps.add('KeyE'); readThrough++; }
    }
    const held = [G._loadingAreas && 'areas', G.state !== 'play' && 'state:' + G.state, G.trans && 'trans'].filter(Boolean).join(',');
    G.testFreeze = true; G.step(0.2); P.settle(); G.step(0.3); P.settle();
    window.__fgLoaded = true;
    import('/src/game/props613.js').then((M) => console.log('[props613] ' + G.flags.chapterKey + ' kit pieces placed: ' + Object.values(M.STATS613.new).reduce((x, y) => x + y, 0) + ', code-built in their place (kit not there yet): ' + JSON.stringify(M.STATS613.old)));
    window.__fgSnap = { room: G.room?.id ?? 'citadel', key: G.flags.chapterKey, x: G.hero.pos.x, y: G.hero.pos.y, z: G.hero.pos.z, a: G.hero.angle, flags: Object.keys(G.flags).length };
    return { key: G.flags.chapterKey, n: G.story.number(G.flags.chapterKey) ?? null, room: G.room?.id ?? 'citadel', outdoor: !G.room || !!G.room.outdoor, state: G.state, ms: Math.round(performance.now() - t0), areasMs, held, ...(readThrough ? { read: readThrough } : {}) };
  });
}

// ------------------------------------------------------------------------------------------------ the checks
const vis = (sel) => ev((sel) => [...document.querySelectorAll(sel)].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden'; }).map((b) => b.dataset.act || b.dataset.hint || b.textContent.trim().slice(0, 20)), sel);
async function cMenu() {
  const forced = [];
  await ev(() => { P.release(); P.tap('Escape', 0.1); game.step(0.1); });
  const st = await ev(() => game.state);
  const btns = await vis('#pause .menu button, #pause button');
  let rows = [], back = null;
  if (btns.includes('settings')) {
    // (a click as a player's; seen once to wait 20 s on "stable" with the button plainly there and not covered, so a
    //  second try forces it and says so)
    try { await page.click('#pause [data-act="settings"]', { timeout: 20000 }); } catch { forced.push('settings'); await page.click('#pause [data-act="settings"]', { timeout: 20000, force: true }); }
    await ev(() => game.step(0.1));
    rows = await vis('#settings .set-row');
    await ev(() => { P.tap('Escape', 0.1); game.step(0.1); });
    back = await ev(() => (game.state === 'pause' && game.screen === 'pause' && document.querySelector('#settings')?.classList.contains('hidden') ? 'pause' : `settings still up / ${game.state} / ${game.screen}`));
  }
  const en = on('EN') ? await ev(() => { const txt = [...document.querySelectorAll('#hud, #pause, #objective, #pause-objective, #prompt, #tip, .set-row')].filter((e) => e.offsetParent).map((e) => e.innerText).join(' '); return { he: (txt.match(/[֐-׿]+/g) || []).slice(0, 5), lang: game.settings.lang, n: txt.length }; }) : null;
  if (btns.includes('resume')) { try { await page.click('#pause [data-act="resume"]', { timeout: 20000 }); } catch { forced.push('resume'); await page.click('#pause [data-act="resume"]', { timeout: 20000, force: true }); } } else await ev(() => { P.tap('Escape', 0.1); });
  await ev(() => { game.step(0.2); P.settle(); });
  const after = await ev(() => game.state);
  const want = ['resume', 'journal', 'savegame', 'loadgame', 'settings', 'controls', 'quit'];
  return { st, btns, missing: want.filter((w) => !btns.includes(w)), bench: btns.filter((b) => /^bench/.test(b)), rows: rows.length, back, after, en, forced };
}
const cTalkSil = () => ev(() => {
  const G = game, sm = G.hero?.rig?.silhouette?.material;
  if (!sm) return { na: 'no silhouette on his body here (' + (G.hero.body || 'twinsen') + ')' };
  const was = G.state, r = { body: G.hero.body || 'twinsen', play0: sm.visible };
  for (const s of ['dialog', 'cutscene', 'shop']) { G.setState(s); r[s] = sm.visible; }
  G.setState(was === 'play' ? 'play' : was); r.play1 = sm.visible;
  return r;
});
const cEPick = () => ev(() => {
  const G = game, h = G.hero, C = () => G._pick;
  G.__fgSU ??= G.story.update; G.story.update = () => {};   // (the story kept still while he is put round the stars)
  try {
  const here = { x: h.pos.x, z: h.pos.z, y: h.pos.y, a: h.angle };
  const stars = G.story.markers().filter((m) => m.kind === 'star' && Math.hypot(m.x - here.x, m.z - here.z) < 260);
  const res = { stars: stars.length, edges: stars.filter((m) => m.edge).length, spots: 0, before: 0, after: 0, cases: [] };
  for (const m of stars) for (const r of [1.0, 1.6, 2.2]) for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2, x = m.x + Math.sin(a) * r, z = m.z + Math.cos(a) * r;
    h.pos.set(x, G.physics.groundAt(x, z, here.y + 1), z); h.angle = Math.atan2(m.x - x, m.z - z); h.onGround = true;
    const it = G.findInteractable(), c = C();
    if (!c) continue;
    let goal = null;
    for (let i = 0; i < c.n; i++) {
      const d = Math.hypot(c.x[i] - m.x, c.z[i] - m.z); if (!(d < (c.o[i].kind === 'npc' ? 0.4 : 1.0))) continue;
      const gd = Math.hypot(c.x[i] - h.pos.x, c.z[i] - h.pos.z), ga = gd < 0.5 ? 0 : ((c.x[i] - h.pos.x) * Math.sin(h.angle) + (c.z[i] - h.pos.z) * Math.cos(h.angle)) / gd;
      if (ga > 0.25 || gd < 0.8) { goal = c.o[i]; break; }
    }
    if (!goal) continue;
    res.spots++;
    const base = c.n >= 2 || (c.n === 1 && !c.base) ? c.base : it;
    if (base !== goal) res.before++;
    if (it !== goal) { res.after++; if (res.cases.length < 4) res.cases.push(`${m.label || ''}@${r}/${k * 22.5}:${it?.kind}${it?.npc ? ':' + it.npc.def.id : ''}`); }
  }
  h.pos.set(here.x, here.y, here.z); h.angle = here.a; h.onGround = true; G.step(0.1);
  return res;
  } finally { G.story.update = G.__fgSU; }
});
// lights the open air keeps lit by day on purpose, by where they stand (as the stuck sweep's known list): each with why
const DAYLIT = [
  [-107.5, 90.5, 'the lighthouse: its own night logic (LAMPS-315 leaves it)'],
  [-127.1, 51.0, "the harbour boat's deck glow (island.js, '#5ae0ff' 2.5; LAMPS-315 leaves it)"],
  [-24.5, -70.0, "the station's crystal core light (island.js, '#5ae8ff' 6): a machine's glow, not a lamp"],
];
const cLamps = () => ev((DAYLIT) => {
  const G = game, root = G.room ? G.room.group : G.world.root, LS = window.__ls;
  if (G.room && !G.room.outdoor) return { na: 'a room (the lamp-by-day rule is the open air\'s)' };
  if (!LS?.sky?.pin) return { na: 'no sky control (window.__ls)' };
  const inRoot = (o) => { for (let p = o; p; p = p.parent) if (p === root) return true; return false; };
  const v = new root.position.constructor();
  // sRGB of a linear colour, as three.js converts it
  const s8 = (x) => (x < 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 0.41666) - 0.055);
  // a lamp's colour, judged here on its own (not by the rule's tags): warm white, amber to yellow, a paper lantern's
  // pink, or a street globe's faint blue; the cyan tech glows, red and green indicators and beacons are listed, not judged
  const lampish = (e, k) => {
    if (e.b > 0.8 && e.b - e.g > 0.3 && e.b - e.r > 0.5 && (e.r + e.g + e.b) * k < 1) return true;
    const c = { r: s8(e.r), g: s8(e.g), b: s8(e.b) }, mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b);
    if (!((mx + mn) / 2 > 0.4)) return false;
    if (mx - mn < 0.15) return true;
    const d = mx - mn, h = (mx === c.r ? ((c.g - c.b) / d + 6) % 6 : mx === c.g ? (c.b - c.r) / d + 2 : (c.r - c.g) / d + 4) / 6;
    return (h >= 0.05 && h <= 0.2) || h >= 0.8;
  };
  const read = (sky) => {
    LS.sky.pin(sky); for (let i = 0; i < 40; i++) G.step(1 / 30);
    const lit = [], kept = [];
    // every light of the light pool in this area that gives light now (a lamp's marker, a builder's light, a fire's)
    for (const s of G.lightPool.sources) {
      if (!inRoot(s) || !(s.intensity > 0) || !((s.userData.lk ?? 1) > 0) || s.userData.off315) continue;
      s.getWorldPosition(v);
      const tag = `${s.name || (s.userData.lamp252 ? 'marker' : 'light')}:${+(s.intensity * (s.userData.lk ?? 1)).toFixed(2)}@${v.x.toFixed(1)},${v.z.toFixed(1)}`;
      (DAYLIT.some(([x, z]) => Math.hypot(v.x - x, v.z - z) < 3) ? kept : lit).push(tag);
    }
    // every glow the lamp scan found at a lamp's height (e289: the scan's census, whatever the hour rule then did with
    // it), except what a builder marks as no lamp (keep315, lsNoDay); judged when its colour as made is a lamp's
    const glass = new Set(), other = new Set(), seen = new Set();
    let halos = null, pools = null, far = null;
    root.traverse((o) => {
      if (o.name === 'lampHalos') halos = o; if (o.name === 'lampPools') pools = o; if (o.material?.name === 'lamps272-far') far = o;
      if (!o.isMesh) return; for (let p = o; p; p = p.parent) if (!p.visible) return;
      for (const m of [o.material].flat()) {
        if (!m?.emissive || seen.has(m)) continue; seen.add(m);
        const u = m.userData; if (u.e289 == null || u.keep315 || u.lsNoDay) continue;
        const e = (m.emissive.r + m.emissive.g + m.emissive.b) / 3 * (m.emissiveIntensity ?? 1);
        if (!(e > 0.004)) continue;
        const made = u.ec315 || m.emissive, tag = `${m.name || o.name || o.parent?.name || '?'}#${made.getHexString?.() || ''}:${e.toFixed(3)}`;
        (lampish(made, u.e289 ?? 1) ? glass : other).add(tag);
      }
    });
    return { lit, kept, glass: [...glass], other: [...other], shown: [halos?.visible && 'halos', pools?.visible && 'pools', far?.visible && 'far'].filter(Boolean), lampGlass: seen.size };
  };
  const noon = read('noon'), night = read('night');
  LS.sky.pin(null); for (let i = 0; i < 10; i++) G.step(1 / 30);
  return { area: G.room?.id ?? 'citadel', noon, night: { lit: night.lit.length + night.kept.length, glass: night.glass.length } };
}, DAYLIT);
// TALKVIEW (GEN-323 / P-C, row 77: "Vesk's harbour speech shot cluttered"): every person out here who can be talked to
// (present, drawn, outdoors within 60 m of him), Twinsen put 1.4 m in front of them facing them, the game's own talk
// camera run as a talk with them runs (talkers, the speaker, the dialog state, 1.5 s of frames). Then, independent of the
// shot search's own colliders and prop boxes, rays from the lens to five points of the speaker's face against every
// drawn opaque mesh that is no character's: FAIL where 3 of the 5 are cut by a prop, or the face is out of the frame.
// Nothing is said and no story runs (story.update kept still); the state, the talkers and his place are put back.
// PEOPLES (the user, 5.12: "Zeelich and Twinsun should have all the peoples, to show peace and friendship between the two
// planets; Ballastra only the peoples built for it, at least 2-3 kinds"): every person the story has in this chapter
// (story.npcDefs(), built or not), its place's planet (regions.sceneOf, travel.js regionOf), its look's race
const PEOPLES8 = ['quetch', 'grobo', 'bunny', 'sphero', 'esmer', 'bee', 'mole', 'tri'], BALLASTRA_OWN = ['canal', 'arch', 'reed'];   // (BLPEOPLE-121: the canal people and ORDER-121's arch dwellers and reed people)
const cPeoples = (full = false) => ev(async (full) => {
  const G = game, { LOOKS } = await import('/src/game/characters.js'), T = await import('/src/game/travel.js'), IL = await import('/src/game/islandlife.js'), P5 = await import('/src/game/peoples512.js');
  const raceOf = (c) => LOOKS[c]?.race || LOOKS[c.replace(/_[a-z]$/, '')]?.race || '?';
  const OUT = new Set([...T.PLANETS.twinsun, ...T.PLANETS.zeelich, ...T.PLANETS.ballastra]);
  const per = {}, add = (area, d) => { const pl = T.planetOf(area); const r = raceOf(d.char); ((per[pl] ||= {})[r] ||= []).push(full ? { id: d.id, area, char: d.char, own: !!(d.colors || d.kit) } : d.id + '@' + area); };
  // (the people who live out in the open air of each planet's areas: an indoor room's are left out, as are the shell's
  //  rooms (c3*), which are Twinsun's underground)
  for (const d of G.story.npcDefs()) {
    if (!d.char || d.pending || d.x == null) continue;
    const id = G.regions.sceneOf(d.x, d.z);
    if (OUT.has(id)) add(id, d);
  }
  // (the islands' residents are defined once their island is built: counted from their table, in the chapter's state)
  const ph = IL.islePhase(G.story);
  if (ph) for (const [name, I] of Object.entries(IL.ISLE_PEOPLE)) for (const d of I.people || []) if (d.rounds?.[ph]?.length) add('isle_' + name, { ...d, char: P5.recastChar(d.id, d.char) });
  return Object.fromEntries(Object.entries(per).map(([pl, r]) => [pl, Object.fromEntries(Object.entries(r).map(([k, v]) => [k, full ? v : { n: v.length, ex: v.slice(0, 3) }]))]));
}, full);
const cTalkView = (only = null) => ev(async (only) => {
  const THREE = await import('three');
  const G = game, h = G.hero, cam = G.camera;
  if (G.room && !G.room.outdoor) return { na: 'in a room (the talk shot search is the outdoor one; rooms keep their fixed views)' };
  G.__fgSU ??= G.story.update; G.story.update = () => {};
  const here = { x: h.pos.x, y: h.pos.y, z: h.pos.z, a: h.angle }, tk0 = G.talkers, sp0 = G.speaker;
  // (no door takes him in while he is put in front of each person: a spot on a doorstep had walked him into Oku's house
  //  in chapter 9, and every face after it was judged from that room's camera)
  const dc0 = G.doorCool; G.doorCool = 1e9;
  const chars = new Set(); for (const a of [h, ...G.npcs]) if (a?.rig?.root) chars.add(a.rig.root);
  const isChar = (o) => { for (let q = o; q; q = q.parent) if (chars.has(q)) return true; return false; };
  const ray = new THREE.Raycaster(), V = THREE.Vector3;
  const vis = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const meshes = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh || o.isBatchedMesh) && !isChar(o) && !o.isSprite) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !m.transparent && m.opacity !== 0 && m.colorWrite !== false && vis(o)) meshes.push(o); } });
  const res = { clock: +G.time.toFixed(1), people: 0, judged: 0, hid: [], out: [], none: [] };
  // (TVPIN=id:x,z — a walker held where an earlier run found its face hidden, to see it again)
  if (window.__tvPin) for (const n of G.npcs) if (n.def?.id === window.__tvPin.id) { n.pos.x = window.__tvPin.x; n.pos.z = window.__tvPin.z; n.pos.y = G.physics.groundAt(n.pos.x, n.pos.z, n.pos.y + 1); n.walkFrozen = true; n.__fgHold = true; }
  try {
    // (DESERT-POLISH-4: who can be talked to: not a person the game never talks with, def.noTalk, main.js; their places are read)
    const ppl = G.npcs.filter((n) => n.present !== false && n.pos && n.rig?.root?.visible && n.rig?.j?.head && !n.def?.noTalk && Math.hypot(n.pos.x - here.x, n.pos.z - here.z) < 60 && (!only || n.def?.id === only));
    res.people = ppl.length;
    for (const n of ppl) {
      const id = n.def?.id || '?';
      // (a spot 1.4 m in front of them where he can stand: their facing first, then round)
      let spot = null;
      const a0 = n.def?.angle ?? n.angle ?? 0;
      for (let k = 0; k < 12 && !spot; k++) {
        const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 6), x = n.pos.x + Math.sin(a) * 1.4, z = n.pos.z + Math.cos(a) * 1.4;
        const g = G.physics.groundAt(x, z, n.pos.y + 1);
        if (!Number.isFinite(g) || Math.abs(g - n.pos.y) > 0.6 || G.physics.blockedAt(x, z, g + 0.3, 0.3)) continue;
        spot = { x, y: g, z };
      }
      if (!spot) { res.none.push(id); continue; }
      h.pos.set(spot.x, spot.y, spot.z); h.angle = Math.atan2(n.pos.x - spot.x, n.pos.z - spot.z); h.onGround = true; h.vy = 0;
      G.step(0.05);
      // (SUITE-SWEEP-612b: a resident talked to is engaged, as the game's talk does — story/citizens.js — and stands; left
      //  walking, its round went on through the shot and could carry its face out of the frame)
      const eng = !!n.engage && !n.engaged; if (eng) n.engage();
      // (TVREC=<id>: what the talk camera asked and what stands before that person's face, hidden or not, to compare runs)
      const R = G.camRig, REC = window.__tvRec === id ? { lists: [], t0: G.time, w0: performance.now() } : null, bl0 = R._bl, kept0 = R._blM ? performance.now() - R._blM.t : null;
      if (REC) R._bl = function () { const m0 = this._blM, l = bl0.call(this); REC.lists.push({ held: +(this.tk?.held ?? 0).toFixed(2), game: +(G.time - REC.t0).toFixed(2), kept: this._blM === m0, age: Math.round(performance.now() - this._blM.t), list: l }); return l; };
      const p0 = [n.pos.x, n.pos.z], st0 = { stop: n.stop?.id ?? n.stopId ?? null, state: n.wstate ?? n.state ?? null };
      G.talkers = new Set([n]); G.speaker = n; G.setState('dialog');
      for (let i = 0; i < 45; i++) G.step(1 / 30);
      if (REC) delete R._bl;
      cam.updateMatrixWorld();
      const hd = n.rig.j.head.getWorldPosition(new V()), s = n.rig.root.scale.y || 1;
      const right = new V().subVectors(cam.position, hd).setY(0).normalize().cross(new V(0, 1, 0));
      const pts = [[0, 0.05], [0.09, 0.05], [-0.09, 0.05], [0, 0.17], [0, -0.07]].map(([r, u]) => hd.clone().addScaledVector(right, r * s).add(new V(0, u * s, 0)));
      const c = hd.clone().project(cam);
      if (window.__tvLog) (res.seq ||= []).push([id, +cam.position.distanceTo(hd).toFixed(1), G.state, G.camRig.mode || G.camRig.talkMode || '']);
      if (Math.abs(c.x) > 0.98 || Math.abs(c.y) > 0.98 || c.z > 1) { res.out.push({ id, at: [+n.pos.x.toFixed(1), +n.pos.z.toFixed(1)] }); }
      else {
        res.judged++;
        let cut = 0, by = '';
        for (const p of pts) {
          const d = p.clone().sub(cam.position), L = d.length();
          ray.set(cam.position, d.normalize()); ray.near = Math.max(0.12, cam.near); ray.far = L - 0.12 * s;
          const hit = ray.intersectObjects(meshes, false)[0];
          if (hit) { cut++; by ||= (hit.object.name || hit.object.parent?.name || hit.object.type) + '@' + hit.distance.toFixed(1); }
        }
        if (REC) {
          const S = R.tk || {}, fresh = R.batches(), r2 = (v) => +v.toFixed(2), rays = [], fi = R.faceOf(n.pos);
          const cellOf = (o) => { for (const A of G.drawBatch?.areas?.values?.() || []) for (const m of [A.cells, A.farCells]) if (m) for (const C of m.values()) if (C.mesh === o) return C; return null; };
          for (const p of pts) {
            const d = p.clone().sub(cam.position), L = d.length(); ray.set(cam.position, d.normalize()); ray.near = Math.max(0.12, cam.near); ray.far = L - 0.12 * s;
            const q = { L: r2(L), hits: [] };
            for (const x of ray.intersectObjects(meshes, false).slice(0, 3)) {
              const o = x.object, C = cellOf(o), pieces = [];
              for (const M of C?.list || []) { const out = []; M.o.raycast(ray, out); for (const y of out) if (Math.abs(y.distance - x.distance) < 0.02) { const nm = []; for (let k = M.o; k && nm.length < 5; k = k.parent) nm.push(k.name || k.type); const bb = new THREE.Box3().setFromObject(M.o); pieces.push({ of: nm.join('<'), box: [bb.min, bb.max].map((v) => v.toArray().map(r2)), mat: M.o.material?.name || M.o.material?.type }); break; } }
              q.hits.push({ d: r2(x.distance), at: x.point.toArray().map(r2), name: o.name, cell: C?.key?.slice(-60) ?? null, n: C?.list?.length, inScene: (() => { let k = o; while (k.parent) k = k.parent; return k === G.scene; })(), vis: vis(o), inFresh: fresh.includes(o), inAsked: REC.lists.map((l) => l.list.includes(o)), pieces: pieces.slice(0, 3) });
            }
            rays.push(q);
          }
          res.rec = { id, order: ppl.indexOf(n), prev: ppl[ppl.indexOf(n) - 1]?.def?.id, time: r2(G.time), took: Math.round(performance.now() - REC.w0), at: [n.pos.x, n.pos.y, n.pos.z].map(r2), was: p0.map(r2), angle: r2(n.angle), anim: n.forceAnim || n.anim || n.rig?.anim || null, ...st0, face: hd.toArray().map(r2), scale: s, hero: h.pos.toArray().map(r2), cam: cam.position.toArray().map(r2), dir: cam.getWorldDirection(new V()).toArray().map(r2), keptAge0: kept0 == null ? null : Math.round(kept0), lists: REC.lists.map(({ list, ...l }) => ({ ...l, n: list.length })), freshN: fresh.length, camSaysHid: { fresh: !!fi && R._batchOver(cam.position, fi, fresh), asked: REC.lists.map((l) => !!fi && R._batchOver(cam.position, fi, l.list)) }, shot: { fav: S.fav === n.pos ? 'her' : S.fav === h.pos ? 'him' : S.fav ? 'other' : null, why: S.shot?.why, hidBatch: S.shot?.hidBatch, checked: S.checked, held: r2(S.held || 0) }, cut, rays };
        }
        if (only) { window.__tvHold = { tk0, sp0, here, n: eng ? n : null }; res.held = true; return res; }   // (TVSHOT: left in the shot for a picture; cTalkRelease puts it back)
        if (cut >= 3) res.hid.push({ id, cut, by, at: [+n.pos.x.toFixed(1), +n.pos.z.toFixed(1)], cam: [+cam.position.x.toFixed(1), +cam.position.y.toFixed(1), +cam.position.z.toFixed(1)] });
      }
      G.setState('play'); G.talkers = tk0; G.speaker = sp0; if (eng) n.release();
      G.step(0.05);
    }
  } finally {
    if (!res.held) {
    if (G.state === 'dialog') G.setState('play');
    G.doorCool = dc0; G.talkers = tk0; G.speaker = sp0; G.story.update = G.__fgSU;
    h.pos.set(here.x, here.y, here.z); h.angle = here.a; h.onGround = true; G.step(0.1);
    }
  }
  return res;
}, only);
const cTalkRelease = () => ev(() => { const G = game, H = window.__tvHold; if (!H) return; window.__tvHold = null; H.n?.release(); G.setState('play'); G.talkers = H.tk0; G.speaker = H.sp0; G.story.update = G.__fgSU; G.hero.pos.set(H.here.x, H.here.y, H.here.z); G.hero.angle = H.here.a; G.hero.onGround = true; G.step(0.1); });
const cWalk = (secs) => ev((secs) => {
  const G = game, W = G.walkers, H = G.hero;
  if (!W?.res?.length) return { na: 'no residents' };
  const near0 = W.res.filter((r) => r.present && !r.away && !r.inside && Math.hypot(r.pos.x - H.pos.x, r.pos.z - H.pos.z) < 90);
  if (near0.length < 2) return { na: `${near0.length} resident(s) here` };
  const q = new Map(near0.map((r) => [r, { a: r.angle, w: 0, wt: -9, u: 0, e: 0, eP: 0, shake: 0, big: 0, near: 0, at: [] }]));
  const dt = 1 / 60;
  for (let i = 0, t = 0; i < secs * 60; i++, t += dt) {
    G.step(dt);
    for (const [r, s] of q) {
      const da = Math.atan2(Math.sin(r.angle - s.a), Math.cos(r.angle - s.a)), w = da / dt;
      const near = q.size > 1 && [...q.keys()].some((o) => o !== r && o.present && !o.inside && Math.hypot(o.pos.x - r.pos.x, o.pos.z - r.pos.z) < 3.5);
      s.u += da; const rv = Math.abs(w) > 0.15 && Math.abs(s.w) > 0.15 && Math.sign(w) !== Math.sign(s.w), sw = Math.abs(s.e - s.eP) * 180 / Math.PI;
      if (rv) { s.eP = s.e; s.e = s.u; } else if (s.w > 0 ? s.u > s.e : s.u < s.e) s.e = s.u;
      if (near && r.present && !r.inside) { s.near += dt; if (rv) { if (t - s.wt < 0.3) { s.shake++; if (sw >= 8) { s.big++; if (s.at.length < 3) s.at.push([r.def?.id, +t.toFixed(1), +sw.toFixed(0)]); } } s.wt = t; } }
      if (Math.abs(w) > 0.15) s.w = w; s.a = r.angle;
    }
  }
  const all = [...q.values()];
  return { clock: +G.time.toFixed(1), n: q.size, near: +all.reduce((a, s) => a + s.near, 0).toFixed(1), shake: all.reduce((a, s) => a + s.shake, 0), big: all.reduce((a, s) => a + s.big, 0), at: all.flatMap((s) => s.at).slice(0, 4) };
}, secs);
const cTrough = () => ev(() => {
  const G = game, PH = G.physics, H = G.hero, STEP = 0.55;
  if (G.room && !G.room.outdoor) return { na: 'a room' };
  const probe = { pos: new (H.pos.constructor)(), radius: H.radius, onGround: true, vy: 0 };
  const walk = (x, y, z, nx, nz) => {   // (the stuck sweep's walk: his own physics.move in 0.1 m steps)
    probe.radius = H.radius; probe.pos.set(x, y, z); probe.onGround = true;
    const n = Math.max(1, Math.ceil(Math.hypot(nx - x, nz - z) / 0.1));
    for (let i = 1; i <= n; i++) { const px = x + (nx - x) * i / n, pz = z + (nz - z) * i / n; PH.move(probe, px - probe.pos.x, pz - probe.pos.z); if (Math.hypot(probe.pos.x - px, probe.pos.z - pz) > 0.04) return null; probe.pos.y = PH.groundAt(px, pz, probe.pos.y); }
    return PH.steepAt(nx, nz, probe.pos.y) ? null : probe.pos.y;
  };
  const cx = H.pos.x, cz = H.pos.z, R = 260, out = [];
  let boxes = 0, edges = 0;
  for (const c of PH.colliders) {
    if (c.type !== 'box' || c.noStand || c.enabled === false || !(c.top > -5) || Math.hypot(c.x - cx, c.z - cz) > R || c.hw < 0.2 || c.hd < 0.2) continue;   // (a wall top's lip is 0.48 m wide: HARBOUR-304's)
    boxes++;
    // the box's four edges, every ~1 m: a spot 0.3 m in on its top, one 0.45 m out
    for (const [ex, ez, len, nx, nz] of [[c.hw, 0, c.hd, 1, 0], [-c.hw, 0, c.hd, -1, 0], [0, c.hd, c.hw, 0, 1], [0, -c.hd, c.hw, 0, -1]]) {
      const n = Math.max(1, Math.round(2 * len));
      for (let k = 0; k < n; k++) {
        const u = -len + (2 * len) * (k + 0.5) / n, lx = ex + (nx ? 0 : u), lz = ez + (nz ? 0 : u);
        const toW = (ax, az) => ({ x: c.x + ax * c.cos + az * c.sin, z: c.z - ax * c.sin + az * c.cos });
        const din = Math.min(0.3, 2 * (nx ? c.hw : c.hd) - 0.1), a = toW(lx - nx * din, lz - nz * din), b = toW(lx + nx * 0.45, lz + nz * 0.45);
        const ya = PH.groundAt(a.x, a.z, c.top + 0.3); if (!(Math.abs(ya - c.top) < 0.03)) continue;   // (he stands on this box there)
        const yb = PH.groundAt(b.x, b.z, c.top + STEP + 0.2), gi = PH.groundInfo?.(b.x, b.z, c.top + STEP + 0.2);
        if (gi?.brick) continue;   // (another brick: not the land)
        const dy = yb - c.top; if (!(dy > 0.05 && dy < STEP - 0.05)) continue;
        // (a wall there: not a step. Not "steep" at the edge itself: HARBOUR-304's land edge 0.16 m over a brick read as
        //  a cliff, steep, which is the fault looked for; a real slope shows in the level test next)
        const e0 = toW(lx, lz);
        if (PH.blockedAt(b.x, b.z, yb, H.radius) || PH.blockedAt(e0.x, e0.z, yb, H.radius)) continue;   // (a wall, a rail on the edge)
        // (and level land beyond, as the harbour's paving: a bank rising on within the next half metre is a slope he
        //  is held by, not a step refused)
        const b2 = toW(lx + nx * 0.9, lz + nz * 0.9), yb2 = PH.groundAt(b2.x, b2.z, yb + STEP);
        if (!(Math.abs(yb2 - yb) < 0.15) || PH.steepAt(b2.x, b2.z, yb2)) continue;
        edges++;
        const outW = walk(a.x, ya, a.z, b.x, b.z), inW = walk(b.x, yb, b.z, a.x, a.z);
        // (the way in need not be this edge: HARBOUR-304's trough was entered from the coping's side, and the land's edge
        //  refused him both ways)
        if (outW == null) out.push({ at: [+b.x.toFixed(2), +b.z.toFixed(2)], top: +c.top.toFixed(2), land: +yb.toFixed(2), inOk: inW != null });
      }
    }
  }
  // (one finding per metre)
  const uniq = []; for (const o of out) if (!uniq.some((u) => Math.hypot(u.at[0] - o.at[0], u.at[1] - o.at[1]) < 1)) uniq.push(o);
  return { area: G.room?.id ?? 'citadel', boxes, edges, found: uniq.length, list: uniq.slice(0, 8) };
});
const cBank = () => ev(async () => {
  const G = game;
  if (G.room && !G.room.outdoor) return { na: 'a room' };
  const r = await BF.scan({ still: true });   // (no play stepped: the chapter's story stays where it is)
  return { area: G.room?.id ?? 'citadel', terrains: r.census.terrains, faces: r.census.faces || 0, banks: r.hits.length, fights: r.fights.length, holes: r.holes.length, at: r.hits.slice(0, 4).map((h) => [h.at, h.band, h.path]).concat(r.fights.slice(0, 2).map((f) => ['fight', f.at]), r.holes.slice(0, 2).map((h) => ['hole', h.at])) };
});
const cStuck = (maxMs) => ev(({ maxMs }) => {
  const G = game, H = G.hero, id = G.room?.id ?? 'citadel', outdoor = !G.room || !!G.room.outdoor;
  const seeds = [{ x: H.pos.x, z: H.pos.z, y: H.pos.y }];   // (his own height: an isle's ground is not the terrain's)
  // (a star stands on its object, so the patch starts on free ground beside it: the first free spot of rings 1.2-2.4 m)
  const PH = G.physics, freeBy = (m) => { for (const r of [1.2, 1.8, 2.4]) for (let k = 0; k < 8; k++) { const x = m.x + Math.sin(k * Math.PI / 4) * r, z = m.z + Math.cos(k * Math.PI / 4) * r, y = PH.groundAt(x, z, (Number.isFinite(m.y) ? m.y : H.pos.y) + 1.5); if (Number.isFinite(y) && !PH.blockedAt(x, z, y, H.radius) && !PH.steepAt(x, z, y)) return { x, z, y: y - 0.05 }; } return null; };
  for (const m of G.story.markers().filter((m) => m.kind === 'star' && Math.hypot(m.x - H.pos.x, m.z - H.pos.z) < 200).slice(0, 3)) { const f = freeBy(m); if (f) seeds.push(f); }
  const runs = [];
  // (the story kept still while the sweep puts him about and steps the game: a watch's warning, a zone's scene, are not
  //  the question here, and must not carry into the next check)
  G.__fgSU ??= G.story.update; G.story.update = () => {};
  const ctl0 = G.settings.controls; G.settings.controls = 'classic';   // (the sweep's walk-out is the Classic stick, as tests/stuck-sweep.mjs sets)
  try {
  if (!outdoor) runs.push(SW.area(id, { maxMs: maxMs * 2, confirm: 6, samplesMax: 1500 }));
  else for (const s of seeds) runs.push(SW.area(id, { at: s, maxR: 7, maxMs, confirm: 6, samplesMax: 800 }));
  } finally { G.story.update = G.__fgSU; G.settings.controls = ctl0; }
  return { id, runs: runs.map((r) => ({ err: r.err, cells: r.cells, tried: r.tried, trapped: r.trapped || [], notches: (r.notches || []).map((n) => ({ x: n.x, z: n.z, angle: n.angle, held: n.held, through: n.through })), capped: r.capped, ms: r.ms?.all })) };
}, { maxMs });
// GEN-323 (a): the chapter's opening, from the chapter before it: Story.nextChapter as a chapter's end calls it, the
// autosave taken while the opening is under way (its lines held for the chapter's card), that save loaded and the game
// played on. Returns what the save holds (its chapter, the mark), the lines said after the load, where it ended.
const cOpen = () => ev(async () => {
  const G = game, S = G.story, i = S.index;
  let j = i - 1; while (j >= 0 && S.nextIndex(j) !== i) j--;
  if (j < 0) return { na: 'the first chapter: it opens with the new game, not from a chapter before it' };
  const said = [], own = Object.prototype.hasOwnProperty.call(G, 'say') ? G.say : null, s0 = G.say.bind(G);
  G.say = (n, t, ...r) => { said.push(Array.isArray(t) ? t.join(' ') : String(t)); return s0(n, t, ...r); };
  try {
    P.settle();
    // (a scene the loaded chapter starts a frame later (chapter 16's fixture resumes its fight on the first frame of play,
    //  chapter3.js resumeFight) is played out first: whether that frame came before this check or inside it depended on
    //  the chapters run before on the page, and inside it the fight's lines were taken for the opening, unmarked)
    // (GUARD16-613: by the state: a per-frame function a story leaves on in play (a guide walking beside him) runs only
    //  in the cutscene state and is play, scene323.js over(); waited for, this loop played 10 s of chapter 16's fight)
    for (let k = 0; k < 200; k++) { G.step(0.05); if (G.state === 'dialog') P.settle(); if (G.state === 'play' && !G.trans && !G.cine && !G.scene323?.live && !S.cur?.resumeFight && k > 10) break; }
    const trans0 = G.trans;
    G.flags.chapter = j; G.flags.chapterKey = S.chapters[j].key;
    G.step(0.05);
    // (GUARD16-613: the chapter before, its flags all done, starts its own end in that frame (chapter 10's update: a fade
    //  with nextChapter at its middle). nextChapter is called here in its place: that fade is put away, or its middle,
    //  0.35 s on, starts the chapter a second time, at the edge of the 0.3 s stepped below)
    if (G.trans && G.trans !== trans0) { G.trans = null; const f = document.querySelector('#fade'); if (f) { f.style.opacity = ''; f.style.transition = ''; } }
    const cut0 = G.cutscene, cine0 = G.cine;
    const pre = { live: !!G.scene323?.live, why: G.scene323?.why || '', state: G.state, trans: !!G.trans, cutscene: !!G.cutscene, cine: !!G.cine, log: (G.scene323?.log || []).slice(-3) };
    // (the check starts from play: anything else is this suite's own leftover, said as such, not judged as an opening)
    if (G.state !== 'play') return { notPlay: pre, prev: S.chapters[j].key };
    // (an opening: what nextChapter leaves under way as it returns: its lines held for the card, a cutscene or a film
    //  begin() started; a scene a later frame starts (chapter 16's fixture resumes its fight there) is (a)'s case)
    // (GUARD16-613: what nextChapter ITSELF started: a function or a film that stood there before it is not its opening)
    S.nextChapter();
    const opening = G.state !== 'play' || (!!G.cutscene && G.cutscene !== cut0) || (!!G.cine && G.cine !== cine0);
    G.step(0.3);
    if (!opening) return { opening, prev: S.chapters[j].key };
    G.save(false);
    const raw = JSON.parse(localStorage.getItem('lba3_save_v1'));
    const saved = { key: raw.flags.chapterKey, mark: !!raw.flags.gen323_open };
    said.length = 0;
    window.__fgFresh();   // (GUARD16-613: as a reload leaves the page: the opening under way is in the save, not in memory)
    G.testFreeze = false; G.startContinue();
    const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play') && performance.now() - t0 < 300000) await new Promise((r) => setTimeout(r, 200));
    G.testFreeze = true; G.step(0.3);
    for (let k = 0; k < 1500 && (G.state !== 'play' || G.trans || G.cutscene || G.cine || G.scene323?.live); k++) { if (G.state === 'dialog') { G.input.taps.add('KeyE'); G.step(0.05); } else G.step(0.1); if (k % 20 === 0) await new Promise((r) => setTimeout(r, 0)); }
    return { pre, opening, prev: S.chapters[j].key, saved, said: said.length, first: String(said[0] || '').slice(0, 50), key: G.flags.chapterKey, state: G.state, live: !!G.scene323?.live, ...(G.scene323?.live ? { held: { trans: !!G.trans, cine: !!G.cine, cutscene: !!G.cutscene, why: G.scene323.why } } : {}) };
  } finally { if (own) G.say = own; else delete G.say; }
});
// GEN-323 (b): a trigger in play: its flag and its talk in one frame, its end setting the consequence
const cTrigger = () => ev(() => {
  const G = game, f = G.flags;
  P.settle(); G.step(0.1);
  f.gen323_t = 1;
  G.story.cur.chain([['hero', 'pr_cave_2']], () => { f.gen323_d = 1; G.save(false); });
  G.step(0.1);
  const r0 = G.save(false), mid = JSON.parse(localStorage.getItem('lba3_save_v1')).flags;
  for (let k = 0; k < 200 && (G.state !== 'play' || G.scene323?.live); k++) { G.input.taps.add('KeyE'); G.step(0.05); }
  G.step(0.1);
  const end = JSON.parse(localStorage.getItem('lba3_save_v1')).flags;
  const r = { r0, state: G.state, mid: [mid.gen323_t ?? null, mid.gen323_d ?? null], end: [end.gen323_t ?? null, end.gen323_d ?? null] };
  delete f.gen323_t; delete f.gen323_d;
  return r;
});

// ------------------------------------------------------------------------------------------------ the walk
const table = [];
const knownT = (id, t) => KN.trapped.find(([a, x, z]) => a === id && Math.hypot(t.x - x, t.z - z) < 0.6);
const knownN = (id, t) => KN.notch.find(([a, x, z]) => a === id && Math.hypot(t.x - x, t.z - z) < 0.6);
const judged = (n, id) => !(id === 'bumaze' && n.angle < 25) && (n.through || (n.held && n.angle < 60));
const row = (c, note, verdict, info) => {
  const tag = `ch${String(c.n).padStart(2, '0')} ${note}`;
  table.push({ ch: c.n, key: c.key, note, verdict, info });
  if (verdict === 'N/A') console.log(`N/A  ${tag}: ${typeof info === 'string' ? info : JSON.stringify(info)}`);
  else { check(tag, verdict === 'PASS', info); if (verdict === 'PASS' && info && typeof info === 'object') console.log(`      ${JSON.stringify(info).slice(0, 260)}`); }
};
// after each check: the chapter as it was loaded (in play, no fade, the same room and chapter), and him back where he
// stood; otherwise the check disturbed it (noted) and the chapter is loaded again in a fresh page, so nothing carries over
const disturbs = [];
const settleBack = () => ev(() => {
  const G = game, S = window.__fgSnap, why = [];
  if (G.state !== 'play') why.push('state ' + G.state);
  if (G.trans) why.push('a transition under way');
  if ((G.room?.id ?? 'citadel') !== S.room) why.push('room ' + (G.room?.id ?? 'citadel'));
  if (G.flags.chapterKey !== S.key) why.push('chapter ' + G.flags.chapterKey);
  if (!why.length) { P.release(); G.hero.pos.set(S.x, S.y, S.z); G.hero.angle = S.a; G.hero.onGround = true; G.hero.vy = 0; G.step(0.05); }
  return why.join(', ');
});
const guard = async (c, note, fn) => {
  if (!on(note)) return;
  try { await fn(); } catch (e) { row(c, note, 'FAIL', 'error: ' + String(e.message || e).slice(0, 300)); }
  let why = ''; try { why = await settleBack(); } catch (e) { why = 'page: ' + String(e.message || e).slice(0, 120); }
  if (why) { disturbs.push({ ch: c.n, note, why }); console.log(`NOTE ch${String(c.n).padStart(2, '0')} ${note} left the game disturbed (${why}): the chapter is loaded again in a fresh page`); await boot(); loadedAny = false; await loadChapter(c); }
};

for (const c of CH.filter((c) => WANT.includes(c.n))) {
  console.log(`\n=== chapter ${c.n} (${c.key}) ${c.fx ? 'fixture ' + c.fx : 'STAGED by flags (no fixture)'} — t+${secs()} s`);
  talkLog = [];
  let L;
  try { L = await loadChapter(c); } catch (e) { row(c, 'LOAD', 'FAIL', 'error: ' + String(e.message || e).slice(0, 300)); continue; }
  console.log(`loaded: ${JSON.stringify(L)}`);
  if (L.key !== c.key || L.state !== 'play' || L.held) { row(c, 'LOAD', 'FAIL', L); await boot(); loadedAny = false; continue; }
  await guard(c, 'MENU', async () => {
    const m = await cMenu();
    row(c, 'MENU', m.st === 'pause' && !m.missing.length && !m.bench.length && m.rows >= 7 && m.back === 'pause' && m.after === 'play' ? 'PASS' : 'FAIL', { st: m.st, missing: m.missing, bench: m.bench, rows: m.rows, back: m.back, after: m.after, ...(m.forced.length ? { forced: m.forced } : {}) });
    if (on('EN')) row(c, 'EN', m.en && !m.en.he.length && m.en.lang === 'en' && m.en.n > 0 ? 'PASS' : 'FAIL', m.en);
  });
  await guard(c, 'TALKSIL', async () => { const r = await cTalkSil(); if (r.na) row(c, 'TALKSIL', 'N/A', r.na); else row(c, 'TALKSIL', r.play0 && !r.dialog && !r.cutscene && !r.shop && r.play1 ? 'PASS' : 'FAIL', r); });
  await guard(c, 'EPICK', async () => { const r = await cEPick(); if (!r.spots) row(c, 'EPICK', 'N/A', `no objective star's thing in reach here (${r.stars} star(s) within 260 m${r.edges ? `, ${r.edges} of them marking a way out of the area, nothing to press E on` : ''})`); else row(c, 'EPICK', r.after === 0 ? 'PASS' : 'FAIL', r); });
  await guard(c, 'LAMPS', async () => {
    const r = await cLamps();
    if (r.na) row(c, 'LAMPS', 'N/A', r.na);
    // (and lit at night: a rule that put every lamp out would pass at noon)
    else row(c, 'LAMPS', !r.noon.lit.length && !r.noon.glass.length && !r.noon.shown.length && r.night.lit > 0 && r.night.glass > 0 ? 'PASS' : 'FAIL', { area: r.area, noonLit: r.noon.lit.slice(0, 6), noonGlass: r.noon.glass.slice(0, 6), noonShown: r.noon.shown, keptByDay: r.noon.kept, otherGlows: r.noon.other.slice(0, 4), lampGlass: r.noon.lampGlass, night: r.night });
  });
  await guard(c, 'WALK', async () => { const r = await cWalk(WALKS); if (r.na) row(c, 'WALK', 'N/A', r.na); else row(c, 'WALK', r.big === 0 ? 'PASS' : 'FAIL', r); });
  await guard(c, 'TROUGH', async () => { const r = await cTrough(); if (r.na) row(c, 'TROUGH', 'N/A', r.na); else if (!r.edges) row(c, 'TROUGH', 'N/A', `no brick edge with land a step up beyond it here (${r.boxes} boxes)`); else row(c, 'TROUGH', r.found === 0 ? 'PASS' : 'FAIL', r); });
  await guard(c, 'BANK', async () => { const r = await cBank(); if (r.na) row(c, 'BANK', 'N/A', r.na); else if (!r.terrains || !r.faces) row(c, 'BANK', 'N/A', `${r.area}: ${r.terrains ? 'no face over the terrain' : 'no terrain'}`); else row(c, 'BANK', !r.banks && !r.fights && !r.holes ? 'PASS' : 'FAIL', r); });
  await guard(c, 'SHADE', async () => {
    const r = await ev(async () => (await import('./src/game/aobake.js')).shadeState());
    if (r.every((a) => a.why === 'never built')) row(c, 'SHADE', 'N/A', 'Desert Island is not built here'); else row(c, 'SHADE', r.length > 2 && r.every((a) => a.on || a.low) ? 'PASS' : 'FAIL', r.filter((a) => !a.on && !a.low).length ? { off: r.filter((a) => !a.on && !a.low) } : r.map((a) => (a.low ? `${a.id} plain on Low` : `${a.id} ${a.laid}/${a.baked}`)));
  });
  await guard(c, 'STUCK', async () => {
    const r = await cStuck(STUCKMS);
    const errs = r.runs.filter((x) => x.err).map((x) => x.err);
    const trapped = r.runs.flatMap((x) => x.trapped).filter((t) => !knownT(r.id, t));
    const wedges = r.runs.flatMap((x) => x.notches).filter((n) => judged(n, r.id) && !knownN(r.id, n));
    row(c, 'STUCK', !errs.length && !trapped.length && !wedges.length ? 'PASS' : 'FAIL', { area: r.id, patches: r.runs.length, cells: r.runs.map((x) => x.cells), errs, trapped: trapped.slice(0, 6).map((t) => [t.x, t.z, t.how]), wedges: wedges.slice(0, 6).map((n) => [n.x, n.z, n.angle]), listed: r.runs.reduce((a, x) => a + x.notches.length, 0), capped: r.runs.filter((x) => x.capped).length });
  });
  await guard(c, 'TALKVIEW', async () => {
    if (process.env.TVLOG) await ev(() => { window.__tvLog = true; });
    if (process.env.TVPIN) { const [id, xz] = process.env.TVPIN.split(':'), [x, z] = xz.split(',').map(Number); await ev((a) => { window.__tvPin = a; }, { id, x, z }); }
    if (process.env.TVREC) await ev((a) => { window.__tvRec = a; }, process.env.TVREC);
    const r = await cTalkView();
    if (r.rec) { console.log('TVREC ' + JSON.stringify(r.rec)); delete r.rec; }
    // (TVSHOT=<dir>: a picture of each hidden face's shot)
    if (process.env.TVSHOT) for (const x of r.hid || []) { await cTalkView(x.id); fs.mkdirSync(process.env.TVSHOT, { recursive: true }); await page.screenshot({ path: path.join(process.env.TVSHOT, `ch${c.n}-${x.id}.png`) }); await cTalkRelease(); } if (r.na) row(c, 'TALKVIEW', 'N/A', r.na); else if (!r.judged) row(c, 'TALKVIEW', 'N/A', `nobody to talk to in the frame out here (${r.people} people, ${r.none.length} with no spot)`); else row(c, 'TALKVIEW', !r.hid.length && !r.out.length ? 'PASS' : 'FAIL', { people: r.people, judged: r.judged, ...(r.hid.length || r.out.length ? {} : { ok: 'faces clear' }), judged: r.judged, hid: r.hid.slice(0, 6), out: r.out.slice(0, 6), none: r.none.length, ...(r.seq ? { seq: r.seq } : {}) }); });
  if (on('PEOPLES')) await guard(c, 'PEOPLES', async () => { const r = await cPeoples(!!process.env.PFULL); if (process.env.PFULL) fs.writeFileSync(process.env.PFULL + '-ch' + c.n + '.json', JSON.stringify(r, null, 1));
    // (both planets: at least 2 of each of the eight peoples out in the open air; Ballastra: its own people only)
    const n = (pl, k) => (Array.isArray(r[pl]?.[k]) ? r[pl][k].length : r[pl]?.[k]?.n || 0);
    const short = ['twinsun', 'zeelich'].flatMap((pl) => PEOPLES8.filter((k) => n(pl, k) < 2).map((k) => `${pl}:${k} ${n(pl, k)}`));
    const strangers = Object.keys(r.ballastra || {}).filter((k) => !BALLASTRA_OWN.includes(k));
    // (BLPEOPLE-121, the user: "a diversity of at least 2-3": where Ballastra's people are out, its three peoples among them)
    const blKinds = Object.keys(r.ballastra || {}).length, blWant = /(blpeople121|peoples512)=old/.test(process.env.QUERY || '') ? 1 : 3;
    if (blKinds && blKinds < blWant) strangers.push(`ballastra: ${blKinds} of its ${blWant} peoples`);
    const sum = Object.fromEntries(Object.entries(r).map(([pl, rs]) => [pl, Object.fromEntries(Object.keys(rs).map((k) => [k, n(pl, k)]))]));
    row(c, 'PEOPLES', !short.length && !strangers.length ? 'PASS' : 'FAIL', { short, strangers, ...sum }); });
  if (on('TALKS')) row(c, 'TALKS', talkLog.length ? 'FAIL' : 'PASS', talkLog.slice(0, 4));
  // (last: it plays the chapter's start again and loads saves; the chapter is loaded again after it)
  if (on('SCENE')) {
    try {
      const t = await cTrigger();
      const trig = t.mid[0] == null && t.mid[1] == null && t.end[0] === 1 && t.end[1] === 1;
      const o = await cOpen();
      // (the save holds the chapter before, marked: a load starts the chapter again, whatever memory a reload clears;
      //  then, in this page, the opening played again and play back in this chapter)
      const replay = !o.notPlay && (o.na || !o.opening || (o.saved.key === o.prev && o.saved.mark && o.said > 0 && o.key === c.key && o.state === (c.rest || 'play') && !o.live));   // (c.rest: where this chapter's opening comes to rest when it is not play; 17/18's chapter 'home' opens with the game's end card)
      const info = { trigger: t, opening: o.na || (o.notPlay ? { 'not in play before the chapter start (the suite\'s own leftover)': o.notPlay } : !o.opening ? 'no opening scene (prev ' + o.prev + ')' : o) };
      row(c, 'SCENE', trig && replay ? 'PASS' : 'FAIL', info);
    } catch (e) { row(c, 'SCENE', 'FAIL', 'error: ' + String(e.message || e).slice(0, 300)); }
    try { await loadChapter(c); } catch { await boot(); loadedAny = false; }
  }
}
if (browser) await browser.close();

// ------------------------------------------------------------------------------------------------ the table
const notes = ['LOAD', ...ONLY];
console.log(`\n--- FEEDBACK-GUARD per chapter (automated runtime only, SwiftShader; ${process.env.QUERY ? 'QUERY=' + process.env.QUERY : 'the defaults'}; ${secs()} s) ---`);
console.log('ch  key          ' + ONLY.map((n) => n.padEnd(8)).join(''));
for (const c of CH.filter((c) => WANT.includes(c.n))) {
  const v = (n) => table.find((r) => r.ch === c.n && r.note === n)?.verdict;
  const load = v('LOAD');
  console.log(`${String(c.n).padStart(2)}  ${c.key.padEnd(12)} ` + (load === 'FAIL' ? 'LOAD FAIL' : ONLY.map((n) => (v(n) || '-').padEnd(8)).join('')));
}
if (disturbs.length) console.log('checks that left the game disturbed (the chapter reloaded after each): ' + JSON.stringify(disturbs));
if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify({ query: process.env.QUERY || '', secs: secs(), notes, table, disturbs }, null, 1));
done();

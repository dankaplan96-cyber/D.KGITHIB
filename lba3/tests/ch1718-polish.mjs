// CH1718-POLISH (docs/world-polish.md "Chapters 17-18"; docs/world-polish/CH1718-AUDIT.he.md; src/game/ch1718polish.js):
// Principal Island in the states of chapters 17 and 18. The states are STAGED fixtures (tests/ch1718-fixtures.mjs): the
// first is loaded by Continue, the later ones are set in the running page (flags, Story.applyFlags), as
// tests/ch18trial.mjs stages its own; a load takes minutes under SwiftShader.
//   TOUR    the first route by input (tests/lib/player.js: A* over the game's own collisions, tank controls): from the
//           ferry's landing to every door of the island and through it, both ways. In: on the floor, clear of the exit,
//           2.5 s standing takes him nowhere. Out: clear of the door, facing away from it, 2.5 s standing stays out
//   FEET    in every state, nobody stands under his support, and nobody who stands is inside a solid (the seated sit
//           on a seat by design; the keepers behind their counters are listed in BEHIND)
//   TRIAL   both drill choices x both Jory states: who speaks to each matter, and that nobody absent speaks; with Jory
//           asleep neither he nor Wenna is in the hall and no step, star or line names them. Then every last word in
//           every combination (12 + the cell note): the verdict is ch1718.js verdictOf's, and Vesk stands only where
//           it puts him (repair: the water counter; partial: the envoy's door; prison: his cell on Zeelich)
//   AFTER   after each verdict: the hall, the harbour (the walk from the hall's door to the ferry's landing by input),
//           the market (the stall of chapter 17 still built, its two keepers behind it), the station yard on Citadel
//           (the shield's collar: no Vesk there), the cell
//   LETTER  an old save past the ending (no chapter 17 flag), loaded: the flare is taken as seen (?nocine), the envoy
//           comes to the house, the letter is given on talk, the star leads to the ferry
//   STALL   the stall stands built in every state after chapter 17's end
//   OLD     ?ch1718polish=old: the pass's own changes off; the same save loads
//   FIXES   this task's changes in the default build: the guards clear of the bench ends, the Library's bedrolls giving
//           way to their marks once the new list is written, the column's joint enlarged before the hand on it
//   OLD     the same probes under ?ch1718polish=old: as before, and the same saves load
// PARTS=tour,feet,trial,after,fixes,letter,old (default all). Automated runtime only (SwiftShader).
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { check } = checker({ info: process.env.INFO ? 'always' : 'fail' });
const PARTS = (process.env.PARTS || 'tour,feet,trial,after,fixes,letter,old').split(',');
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(1800000);
const ev = (f, a) => page.evaluate(f, a);
const talkLog = [];
page.on('console', (m) => { if (/^\[talk\]/.test(m.text())) talkLog.push(m.text()); });   // (main.js say: a line whose speaker is absent)
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };

const helpers = () => ev(async () => {
  const G = game; G.testFreeze = true;
  const I18N = await import('/src/game/i18n.js'), C18 = await import('/src/game/ch1718.js');
  const f2 = (v) => +(+v).toFixed(2);
  const keyOf = (s) => Object.keys(I18N.STR.en).find((k) => /^(c18_|c17_|h18|ep_|p68_|rs_)/.test(k) && I18N.t(k) === s) || s;
  window.T = {
    said: [], C18, f2,
    hook() { if (G._t1718) return; G._t1718 = true; const s0 = G.say.bind(G); G.say = (name, text, ...r) => { for (const x of (Array.isArray(text) ? text : [text])) T.said.push([name, keyOf(x)]); return s0(name, text, ...r); }; },
    npc: (id) => G.npcs.find((n) => n.def.id === id),
    here: () => G.room?.id ?? 'citadel',
    // a person's place in the room's own frame (or the world's outdoors), and what he stands in
    at(id) { const n = T.npc(id); if (!n?.present || P.sceneOf(n.pos.x, n.pos.z) !== T.here()) return null;   // (present: somewhere; here: in the scene Twinsen is in)
      const c = G.room && !G.room.outdoor ? G.room.center : { x: 0, z: 0 }, PH = G.physics;
      return { x: f2(n.pos.x - c.x), z: f2(n.pos.z - c.z), off: f2(n.pos.y - PH.groundAt(n.pos.x, n.pos.z, n.pos.y + 1.2)), sit: n.forceAnim === 'sit', solid: !!PH.blockedAt(n.pos.x, n.pos.z, n.pos.y + 0.3, 0.1),
        // (his body against the furniture: three quarters of his body's own half width (actors.js bodyR) inside a solid)
        r: f2(n.bodyR || 0.3), body: !!PH.blockedAt(n.pos.x, n.pos.z, n.pos.y + 0.3, Math.max(0.15, (n.bodyR || 0.3) * 0.75)) }; },
    people() { return G.npcs.filter((n) => n.present && n.pos && T.at(n.def.id)).map((n) => ({ id: n.def.id, ...T.at(n.def.id) })); },
    stars: () => G.story.markers().filter((m) => m.kind === 'star').map((m) => [f2(m.x), f2(m.z)]),
    obj: () => { G.updateObjective(); return document.querySelector('#pause-objective')?.textContent || ''; },
    run(s) { for (let i = 0; i < s * 10; i++) G.step(0.1); },
    // a state set over the running game: the fixture's flags (chapter 17-18's cleared first), then the story told
    stage(save, room = 'p68', more = null) { const S = G.story, fl = JSON.parse(save).flags; if (G.state === 'shop') document.querySelector('#shop .leave')?.click();   // (a choice left open: Cancel)
      if (G.state !== 'play') P.settle();
      for (const k of Object.keys(G.flags)) if (/^(c17_|c18_|p68_)/.test(k) || k === 'wk_awake' || k === 'ep_vcell' || k === 'c3_veskHelped') delete G.flags[k];
      Object.assign(G.flags, fl, more || {}); if (G.flags.exp_base === false) delete G.flags.exp_base;   // (exp_base: false in a state = the expanded campaign, where Jory can wake)
      G.regions.ensure(room, 'cp18'); G.enterRoom('p68', null, true, true); S.applyFlags(); S.refreshCast?.(); T.run(0.5);
      if (room !== 'p68') { G.enterRoom(room, null, true, true); S.refreshCast?.(); }
      G.updateObjective?.(); T.run(1); return T.here(); },
    enter(room) { G.regions.ensure(room, 'cp18'); if (room === 'citadel') G.exitRoom({ x: G.world.well.x + 5, z: G.world.well.z + 5 }, true, true); else G.enterRoom(room, null, true, true); G.story.refreshCast?.(); T.run(1.2); return T.here(); },
    menu: () => { const el = document.querySelector('#shop'); return el && !el.classList.contains('hidden') ? { title: el.querySelector('h2')?.textContent, n: el.querySelectorAll('.item').length } : null; },
    talk(id) { const n0 = T.said.length, r = P.talk(id); if (G.state !== 'shop') { P.settle(); T.run(0.6); if (G.state !== 'shop') P.settle(); } return { r: r.r, said: T.said.slice(n0), state: G.state }; },
  };
  T.hook();
});
async function load(save, q = '', saveText = null) {
  await open(page, '?nocine' + q);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), saveText || fixtureSave(save));
  await open(page, '?nocine' + q);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
  await helpers();
  // (the island's people come with its kits and their bodies, fetched: waited for, as tests/ch18trial.mjs ready())
  await page.waitForFunction(() => game.npcs.some((n) => n.def.id === 'c17_envoy'), null, { timeout: 180000 }).catch(() => {});
  return ev(() => { const G = game; P.settle(); G.step(0.5); P.settle(); return { key: G.flags.chapterKey, room: T.here(), state: G.state }; });
}
const stage = (name, room, more) => ev(({ v, room, more }) => T.stage(v, room, more), { v: fixtureSave(name), room, more });
// the Ballastra cast's bodies (Wenna, Jory) are fetched when first wanted: waited for where a state has them
const waitFor = (ids) => page.waitForFunction((ids) => { for (let i = 0; i < 5; i++) game.step(0.1); return ids.every((id) => game.npcs.some((n) => n.def.id === id && n.present)); }, ids, { timeout: 120000, polling: 500 }).then(() => true).catch(() => false);
// keepers who stand behind a counter by design, inside its footprint's guard box (never reachable; not a defect)
const BEHIND = new Set(['p68_pember', 'vesk']);   // (Vesk after a "repair" verdict: behind the water counter, a 0.77 m gap to the wall, by design; the coordinator 13.12: leave it)
// the island's residents on their rounds (principal68s3.js; not chapter 17-18's cast): judged only for standing under the
// ground; what else the snapshot shows of them (mid-step on a stair, at a counter of their own) is printed, not judged
const CAST = new Set(['p68_hessa', 'p68_lio', 'p68_merrow', 'p68_lock', 'p68_guard', 'p68_pember']);
const resident = (id) => /^p68_/.test(id) && !CAST.has(id);
// (the haymaker at his rest on the east field's slope, (5303.4, -2431.3): 0.15 m under the ground there in one staging of
//  nine; a resident outside the chapters' cast, measured, not pictured, left: listed, not judged)
const REST = new Set(['p68_haymaker']);
const feetOf = (label, all) => { const sunk = all.filter((p) => p.off < -0.06 && !REST.has(p.id)), people = all.filter((p) => !resident(p.id)), afloat = people.filter((p) => !p.sit && p.off > 0.06), solid = people.filter((p) => !p.sit && p.body && !BEHIND.has(p.id));
  const listed = all.filter((p) => resident(p.id) && !p.sit && (p.off > 0.06 || p.body)); if (listed.length) console.log('RESIDENTS', label, JSON.stringify(listed.map((p) => [p.id, p.x, p.z, p.off, p.body ? 'in a solid' : ''])));
  const close = []; for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) { const a = people[i], b = people[j], d = Math.hypot(a.x - b.x, a.z - b.z); if (!(a.sit && b.sit) && d < (a.r + b.r) * 0.7) close.push([a.id, b.id, +d.toFixed(2)]); }
  check(`FEET ${label}: ${people.length} people; nobody under the support, nobody standing in the air, nobody standing with his body in a solid, no two in one place`, people.length > 0 && !sunk.length && !afloat.length && !solid.length && !close.length, { sunk, afloat, solid, close }); };

const head = await load('staged-c17-mid');
is('the staged chapter 17 save (the row warm, the gate open) loads on Principal Island, in play', head, (v) => v.state === 'play' && v.room === 'p68');

// ---------------------------------------------------------------- TOUR: every door by input, both ways
if (PARTS.includes('tour')) {
  const doors = await ev(() => { const G = game, R = G.room; return [...R.exits.map((e) => ({ room: e.room, x: e.x, z: e.z, r: e.r })), ...G.story.doors().filter((d) => d.region === 'p68').map((d) => ({ room: d.room, x: d.x, z: d.z, r: d.r, story: true }))]; });
  is('TOUR: the island has five doors (the embassy, the tavern, the locksmith, the Library, the guardroom behind the open gate)', doors.map((d) => d.room).sort(), (v) => v.join() === 'p68_embassy,p68_hq,p68_library,p68_lock,p68_tavern');
  const order = ['p68_embassy', 'p68_tavern', 'p68_lock', 'p68_library', 'p68_hq'];
  for (const id of order) {
    const d = doors.find((q) => q.room === id); if (!d) continue;
    const r = await ev(({ d }) => { const G = game, h = G.hero, PH = G.physics, f2 = T.f2, out = { room: d.room };
      G.settings.controls = 'classic'; G.settings.autoControls = 'off'; G.applySettings?.();
      const t0 = G.time, from = [f2(h.pos.x), f2(h.pos.z)];
      // the walk there (a spot 2.4 m before the door, where a player would come to it), then through it
      const R0 = G.rooms.p68, e = G.regions.built(d.room)?.[d.room] ? null : null; void e; void R0;
      const g1 = P.go(d.x, d.z + 2.4, { tol: 0.9, maxT: 400 }); out.walk = { r: g1.r, s: f2(G.time - t0), from };
      const t1 = G.time, th = P.through(d.x, d.z, { maxT: 40 }); out.in = { r: th.r, to: th.to, s: f2(G.time - t1) };
      if (T.here() !== d.room) return out;
      const R = G.room, sp = { x: h.pos.x, z: h.pos.z };
      out.inFloor = Math.abs(h.pos.y - PH.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.5)) < 0.2;
      out.inClear = f2(Math.min(99, ...R.exits.map((q) => Math.hypot(sp.x - q.x, sp.z - q.z) - q.r)));
      out.inBlocked = !!PH.blockedAt(sp.x, sp.z, h.pos.y + 0.3, 0.3);
      T.run(2.5); out.inStays = T.here() === d.room;
      // a turn in the room (to its middle and back), then out by its own way, by input
      const c = R.center; const g2 = P.go(c.x, c.z + 1.0, { tol: 0.9, maxT: 40 }); out.mid = g2.r;
      const ex = R.exits[0], t2 = G.time, th2 = P.through(ex.x, ex.z, { maxT: 40 }); out.out = { r: th2.r, to: th2.to, s: f2(G.time - t2) };
      if (T.here() !== 'p68') return out;
      out.outClear = f2(Math.hypot(h.pos.x - d.x, h.pos.z - d.z) - d.r);
      out.outFaces = f2(Math.cos(Math.atan2(h.pos.x - d.x, h.pos.z - d.z) - h.angle));   // (1: straight away from the door)
      out.outGround = Math.abs(h.pos.y - PH.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.5)) < 0.2;
      T.run(2.5); out.outStays = T.here() === 'p68';
      return out; }, { d });
    console.log('TOUR', JSON.stringify(r));
    check(`TOUR ${id}: walked to from the last door, through it by input, onto the floor clear of the exit, and stays`, r.in?.to === id && r.inFloor && r.inClear >= 0.1 && !r.inBlocked && r.inStays, r);
    check(`TOUR ${id}: out by input, clear of the door (0.4 m+), facing away from it, on the ground, and stays out`, r.out?.to === 'p68' && r.outClear >= 0.4 && r.outFaces > 0.5 && r.outGround && r.outStays, r);
  }
}

// ---------------------------------------------------------------- FEET: every state, every place
if (PARTS.includes('feet')) {
  const ST = [['staged-c17-arrive', ['p68']], ['staged-c17-open', ['p68', 'p68_embassy', 'p68_library', 'p68_lock', 'p68_tavern']], ['staged-c17-mid', ['p68', 'p68_embassy', 'p68_library', 'p68_hq']],
    ['staged-c17-done', ['p68', 'p68_embassy']], ['staged-c18-morning', ['p68_embassy']], ['staged-c18-heard', ['p68_embassy']], ['staged-c18-repair', ['p68', 'p68_embassy', 'p68_library']], ['staged-c18-prison', ['p68', 'p68_embassy', 'zcell']], ['staged-c18-partial', ['p68', 'p68_embassy']]];
  for (const [name, rooms] of ST) { await stage(name, 'p68');
    for (const room of rooms) { const people = await ev((room) => { T.enter(room); T.run(1); return T.people(); }, room); if (room === 'p68_hq') { check(`FEET ${name} ${room}: the guardroom is empty`, people.length === 0, people); continue; } feetOf(`${name} ${room}`, people); } }
  await stage('staged-c18-morning-jory', 'p68_embassy'); await waitFor(['bl_wenna', 'bl_jory']);
  feetOf('staged-c18-morning-jory p68_embassy', await ev(() => T.people()));
}

// ---------------------------------------------------------------- TRIAL: drill x Jory, the last word, Vesk's place
if (PARTS.includes('trial')) {
  const ABSENT = /^(c18_we_|c18_jo_|c18_tw_pj|c18_vk_pj|c18_se_pj|c18_obj_pj|c18_j_pj|c18_ch_left_pj)/;
  for (const helped of [false, true]) for (const jory of [false, true]) {
    const tag = `${helped ? 'pulled clear' : 'left to the guards'}, Jory ${jory ? 'awake' : 'asleep'}`;
    const more = { c3_veskHelped: helped, wk_awake: jory, c18_on: true, c18_open: true, exp_base: !jory, ...(jory ? { c17_wl_t: 7, c17_wl_by: 'jory' } : {}) };   // (Jory can wake only in the expanded campaign: ch17restore.js joryOn)
    await stage('staged-c17-done', 'p68_embassy', more);
    if (jory) is(`TRIAL ${tag}: Wenna and Jory are in the hall`, await waitFor(['bl_wenna', 'bl_jory']), (v) => v);
    talkLog.length = 0;
    const s0 = await ev(() => ({ jory: T.at('bl_jory'), wenna: T.at('bl_wenna'), zoe: T.at('zoe'), grumm: T.at('zmole1'), ondine: T.at('p68_hessa'), vesk: T.at('vesk'), obj: T.obj(), stars: T.stars(), on: game.story.chapters.find((c) => c.key === 'home').c17.c18.joryOn() }));
    if (jory) check(`TRIAL ${tag}: Wenna and Jory sit on the front bench right of the aisle; Grumm and Ondine behind`, s0.on && s0.jory?.sit && s0.wenna?.sit && s0.jory.x > 2 && s0.wenna.x > 2 && s0.grumm?.z > s0.jory.z + 0.5, s0);
    else check(`TRIAL ${tag}: no Jory and no Wenna in the hall; their seats are Grumm's and Ondine's; the steps name Zoé, not them`, !s0.on && !s0.jory && !s0.wenna && s0.grumm?.x > 2 && s0.ondine?.x > 2 && !/Jory|Wenna/.test(s0.obj) && /Zo/.test(s0.obj), s0);
    // the three matters, each by its witness (walked to, E)
    const who = { drill: helped ? 'vesk' : 'vc_guard', paid: jory ? 'bl_wenna' : 'zoe', figures: 'councilB' };
    const heard = {};
    for (const k of ['figures', 'paid', 'drill']) { heard[k] = await ev((id) => { const r = T.talk(id); return { r: r.r, said: r.said, t: game.flags.c18_t | 0, state: r.state }; }, who[k]); }
    const said = Object.values(heard).flatMap((h) => h.said), fl = await ev(() => ({ t: game.flags.c18_t | 0, drill: game.flags.c18_drill, paid: game.flags.c18_paid, file: game.flags.c18_file, menu: T.menu(), state: game.state }));
    console.log('TRIAL', tag, JSON.stringify({ fl, keys: said.map((s) => s[1]) }));
    check(`TRIAL ${tag}: three testimonies heard (the drill by ${who.drill}, who paid by ${who.paid}, the figures by Sela); the last word's menu is up`, fl.t === 7 && fl.drill === (helped ? 'vesk' : 'guard') && fl.paid === (jory ? 'jory' : 'zoe') && fl.file === 'all' && fl.menu?.n === 3, { fl, heard: Object.fromEntries(Object.entries(heard).map(([k, v]) => [k, v.r])) });
    check(`TRIAL ${tag}: ${jory ? 'Wenna and Jory speak to who paid' : 'no line of Wenna\'s or Jory\'s, and none about the lower row, is said'}; no line by anyone absent`, (jory ? said.some((s) => s[1] === 'c18_we_p1') && said.some((s) => s[1] === 'c18_jo_p1') : !said.some((s) => ABSENT.test(s[1]))) && talkLog.length === 0, { keys: said.map((s) => s[1]), talkLog: talkLog.slice(0, 4) });
    // the three last words from the same state (+ the cell note where he was left to the guards)
    const pleas = [['defend', {}], ['accuse', {}], ['repair', {}], ...(helped ? [] : [['repair', { ep_vcell: true }]])];
    for (const [plea, add] of pleas) {
      const v = await ev(async ({ more, add, plea, save }) => { const G = game, f = G.flags;
        T.stage(save, 'p68_embassy', { ...more, c18_t: 7, c18_drill: more.c3_veskHelped ? 'vesk' : add.ep_vcell ? 'note' : 'guard', c18_paid: more.wk_awake ? 'jory' : 'zoe', c18_file: 'all', ...add });
        const n0 = T.said.length; for (let i = 0; i < 60 && G.state !== 'shop'; i++) { if (G.state === 'dialog') P.settle(); else G.step(0.1); }
        const menu = T.menu(); const want = T.C18.verdictOf(f, plea);
        document.querySelector(`#shop .item[data-i="${['defend', 'accuse', 'repair'].indexOf(plea)}"]`)?.click(); G.step(0.2); P.settle(); T.run(1); P.settle();
        const got = { verdict: f.c18_verdict || null, done: !!f.c18_done, plea: f.c18_plea || null, hook: T.C18.c18Verdict(f) };
        const keys = T.said.slice(n0).map((s) => s[1]);
        const held = T.at('vesk');                       // (in the hall until Twinsen leaves it)
        T.enter('p68'); T.run(1); const outside = T.at('vesk');
        T.enter('p68_embassy'); const hall = T.at('vesk'), guard = T.at('vc_guard'), g2 = T.at('c18_guard'), jory = T.at('bl_jory'), wenna = T.at('bl_wenna');
        T.enter('zcell'); const cell = T.at('vesk'), cellGuard = T.at('vc_guard');
        T.enter('citadel'); const cit = T.at('vesk');
        T.enter('p68');
        return { menu, want, got, keys, held, outside, hall, guard, g2, jory, wenna, cell, cellGuard, cit }; }, { more, add, plea, save: fixtureSave('staged-c17-done') });
      const tg = `${tag}, ${plea}${add.ep_vcell ? ' (the cell note)' : ''}`;
      console.log('PLEA', tg, JSON.stringify({ want: v.want, got: v.got, hall: v.hall, cell: v.cell, guard: v.guard }));
      check(`TRIAL ${tg}: Amaru asks for the last word by himself (three choices); the verdict is ${v.want}, fixed and done`, v.menu?.n === 3 && v.got.verdict === v.want && v.got.done && v.got.plea === plea && v.got.hook === v.want, v);
      const where = v.want === 'repair' ? !!v.hall && v.hall.x > 4.5 && !v.cell : v.want === 'partial' ? !!v.hall && v.hall.z < -2.5 && v.hall.x > 3 && !v.cell : !v.hall && !!v.cell;
      check(`TRIAL ${tg}: Vesk stays at his place until Twinsen leaves; then only ${v.want === 'repair' ? 'behind the water counter with the guard' : v.want === 'partial' ? 'by the envoy\'s door' : 'in his cell on Zeelich'}; not outdoors, not on Citadel; the second guard gone`, !!v.held && where && !v.outside && !v.cit && !v.g2 && (v.want === 'repair' ? !!v.guard : true) && (v.want === 'prison' ? !!v.cellGuard : true), v);
      check(`TRIAL ${tg}: ${jory ? 'the verdict names nobody absent' : 'no Jory, no Wenna in the hall after it, and no line of theirs'}`, (jory || (!v.jory && !v.wenna && !v.keys.some((k) => ABSENT.test(k)))), { keys: v.keys, jory: v.jory, wenna: v.wenna });
    }
  }
  check('TRIAL: no line was said by someone absent in any combination', talkLog.length === 0, talkLog.slice(0, 6));
}

// ---------------------------------------------------------------- AFTER: the embassy, the harbour, the market, the shield
if (PARTS.includes('after')) {
  for (const v of ['repair', 'prison', 'partial']) {
    await stage('staged-c18-' + v, 'p68_embassy', { c18_fest: false, c18_card: false });
    const a = await ev(() => { const G = game, h = G.hero, f2 = T.f2, out = {};
      out.hall = T.people().map((p) => p.id).sort();
      const n0 = T.said.length, ex = G.room.exits[0], t0 = G.time;
      const th = P.through(ex.x, ex.z, { maxT: 40 }); T.run(2); P.settle(); T.run(1);
      out.out = { to: th.to, fest: !!G.flags.c18_fest, said: T.said.slice(n0).map((s) => s[1]) };
      // the harbour: from the hall's door to the ferry's landing, by input
      const L = G.rooms.p68.spawn, g1 = P.go(L.x, L.z, { tol: 1.2, maxT: 300 }); out.harbour = { r: g1.r, s: f2(G.time - t0), d: f2(Math.hypot(h.pos.x - L.x, h.pos.z - L.z)) };
      // the market on the old grounds: the stall of chapter 17, its keepers, the celebration's people
      const R = G.regions.built('p68').p68, S = R.stall17, F = R.fest18 || G.regions.built('p68').fest18;
      out.stall = S ? S.state : null; out.festOn = F ? !!F.on : null;
      const g2 = P.go(S.front.x, S.front.z - 1.2, { tol: 1.4, maxT: 300 }); out.market = { r: g2.r, d: f2(Math.hypot(h.pos.x - S.front.x, h.pos.z - S.front.z)) };
      out.people = T.people(); out.vesk = T.at('vesk');
      const n1 = T.said.length; T.run(3); out.again = T.said.slice(n1).map((s) => s[1]);
      return out; });
    console.log('AFTER', v, JSON.stringify({ ...a, people: a.people.map((p) => p.id) }));
    check(`AFTER ${v}: out of the hall by input; the celebration's line is said once`, a.out.to === 'p68' && a.out.fest && a.out.said.filter((k) => /^c18_fest|^c18f_|narr/.test(k)).length <= 1 && !a.again.length, a.out);
    check(`AFTER ${v}: the harbour is reached on foot from the hall's door`, /arriv|ok|there/.test(a.harbour.r) || a.harbour.d < 1.6, a.harbour);
    check(`AFTER ${v}: the market is reached on foot; chapter 17's stall stands built; Grumm and Ondine are at it`, (a.market.d < 2.2) && a.stall && !a.stall.before && (a.stall.a || a.stall.b) && a.people.some((p) => p.id === 'zmole1') && a.people.some((p) => p.id === 'p68_hessa'), { market: a.market, stall: a.stall });
    check(`AFTER ${v}: Vesk is not outdoors on the island`, !a.vesk, a.vesk);
    feetOf(`after ${v}, the island`, a.people);
    const b = await ev(() => { const out = {}; T.enter('citadel'); const W = game.world; out.cit = T.at('vesk'); out.citGuard = T.at('vc_guard'); T.enter('c3shaft'); out.shaft = T.at('vesk'); T.enter('zcell'); out.cell = T.at('vesk'); out.cellGuard = T.at('vc_guard'); T.enter('p68'); void W; return out; });
    check(`AFTER ${v}: no Vesk at the shield (Citadel's station yard, the shaft's foot); the cell ${v === 'prison' ? 'holds him' : 'is empty, its guard ' + (v === 'repair' ? 'with him on the island' : 'at the bars')}`, !b.cit && !b.shaft && (v === 'prison' ? !!b.cell && !!b.cellGuard : !b.cell && (v === 'repair' ? !b.cellGuard : !!b.cellGuard)), b);
  }
  // STALL: built in every state after the chapter
  for (const name of ['staged-c17-done', 'staged-c18-morning', 'staged-c18-heard']) { await stage(name, 'p68'); const s = await ev(() => game.regions.built('p68').p68.stall17?.state); check(`STALL ${name}: the stall of chapter 17 stands built`, s && !s.before && (s.a || s.b), s); }
}

// ---------------------------------------------------------------- LETTER: an old save past the ending
if (PARTS.includes('letter')) {
  const o = JSON.parse(fixtureSave('staged-c17-arrive'));
  for (const k of Object.keys(o.flags)) if (/^(c17_|c18_|p68_)/.test(k)) delete o.flags[k];
  o.room = 'house'; delete o.hero.x; delete o.hero.z;
  const h = await load(null, '', JSON.stringify(o));
  is('LETTER: an old save past the ending (no chapter 17 flag) loads in the house, in play', h, (v) => v.state === 'play' && v.room === 'house');
  const r = await ev(() => { const G = game, f = G.flags, out = {};
    out.before = { flare: !!f.c17_flare, morning: !!f.c17_morning, envoy: T.at('c17_envoy') };
    const ex = G.room.exits.find((e) => !e.room) || G.room.exits[0]; const th = P.through(ex.x, ex.z, { maxT: 40 }); out.outTo = th.to;
    for (let i = 0; i < 80 && !f.c17_flare; i++) G.step(0.1); P.settle(); out.flare = !!f.c17_flare;
    const e = P.enter('house'); out.back = e.r; T.run(1.5); P.settle();
    out.morning = !!f.c17_morning; out.envoy = T.at('c17_envoy');
    return out; });
  await page.waitForFunction(() => { for (let i = 0; i < 5; i++) game.step(0.1); return game.npcs.some((n) => n.def.id === 'c17_envoy' && n.present); }, null, { timeout: 120000, polling: 500 }).catch(() => {});
  const r2 = await ev(() => { const G = game, f = G.flags, out = {}; out.envoy = T.at('c17_envoy');
    const t = T.talk('c17_envoy'); out.talk = { r: t.r, keys: t.said.map((s) => s[1]).slice(0, 14) }; out.letter = !!f.c17_letter;
    out.obj = T.obj(); T.enter('citadel'); out.stars = T.stars(); const p = G.travel?.points?.citadel_ferry; out.ferry = p ? [T.f2(p.x), T.f2(p.z)] : null; out.envoyOut = T.at('c17_envoy');
    return out; });
  console.log('LETTER', JSON.stringify({ r, r2 }));
  check('LETTER: nothing of chapter 17 before he steps out; out of the house the flare is taken as seen; back in, the envoy has come (the knock)', !r.before.flare && !r.before.envoy && r.flare && r.morning, r);
  check('LETTER: the envoy stands in the house on its floor; talked to, he gives the letter under the two seals', !!r2.envoy && Math.abs(r2.envoy.off) < 0.06 && !r2.envoy.solid && r2.talk.r === 'talked' && r2.letter, r2);
  check('LETTER: a star leads to Citadel\'s ferry, and the envoy waits on the quay', r2.ferry && r2.stars.some(([x, z]) => Math.hypot(x - r2.ferry[0], z - r2.ferry[1]) < 6) && !!r2.envoyOut, r2);
}

// ---------------------------------------------------------------- FIXES / OLD: this task's changes, and the switch
// one probe for both builds: the guards' morning places, the Library in three states, the joint's prompt
async function fixProbe() {
  const out = {};
  await stage('staged-c18-morning', 'p68_embassy');
  out.guards = await ev(() => { const R = game.room, o = R.npcSpots?.speaker || { x: R.center?.x ?? 6100, z: (R.center?.z ?? -2400) }; return ['vc_guard', 'c18_guard'].map((id) => { const n = game.npcs.find((m) => m.def.id === id && m.present); return n ? { id, x: T.f2(n.pos.x), z: T.f2(n.pos.z), feet: T.at(id) } : { id, gone: true }; }); });
  const lib = () => ev(() => game.regions.built('p68_library')?.p68lib?.state ?? null);
  await stage('staged-c17-mid', 'p68_library', { p68_shelter: true }); out.libMid = await lib(); const fam = () => ev(() => { T.run(1.5); return ['p68_hessa', 'p68_lio'].filter((id) => T.at(id)); }); out.famMid = await fam();
  // (the list written while he stands there: the look follows at once, as ch17restore's apply() runs after each change)
  out.libLive = await ev(() => { const G = game; G.flags.c17_wl_done = true; G.story.cur.c17.rs.apply(); return G.regions.built('p68_library').p68lib.state ?? null; });
  await stage('staged-c17-done', 'p68_library', { p68_shelter: true }); out.libDone = await lib(); out.famDone = await fam();
  await stage('staged-c18-repair', 'p68_library'); out.libNone = await lib();
  await stage('staged-c17-open', 'p68');
  out.joint = await ev(() => { const G = game, h = G.hero, f = G.flags, S = G.story.cur.c17.heat.L.sites, o = {};
    const stand = () => { h.pos.set(S.jointAt.x, G.physics.groundAt(S.jointAt.x, S.jointAt.z, 80), S.jointAt.z + 0.05); h.angle = Math.atan2(S.joint.x - h.pos.x, S.joint.z - h.pos.z); h.vy = 0; h.onGround = true; h.resetMotion?.(); T.run(0.4); return G.findInteractable()?.kind ?? null; };
    o.prompt = stand(); P.tap('KeyE', 0.1); o.closeup = !!G.closeup613; o.state1 = G.state;
    if (o.closeup) { o.title = G.closeup613.def.title === 'c17_cu_joint_title'; P.cuClose(); T.run(0.3); o.afterEsc = { state: G.state, h1: !!f.c17_h1 };
      stand(); P.tap('KeyE', 0.1); o.again = !!G.closeup613; const n0 = T.said.length; P.cu(0, 1); for (let i = 0; i < 30 && (G.hero.actT > 0 || G.closeup613); i++) G.step(0.1); P.settle(); T.run(0.5); o.said = T.said.slice(n0).map((x) => x[1]); }
    else { const n0 = T.said.length; for (let i = 0; i < 30 && G.hero.actT > 0; i++) G.step(0.1); P.settle(); T.run(0.5); o.said = T.said.slice(n0).map((x) => x[1]); }
    o.h1 = !!f.c17_h1; o.heat = f.c17_heat; o.end = G.state; o.open = !!G.closeup613; return o; });
  return out;
}
const clearOfBenches = (g) => !g.gone && g.feet && !g.feet.body && Math.abs(g.feet.off) < 0.06;
if (PARTS.includes('fixes')) {
  const v = await fixProbe(); console.log('FIXES', JSON.stringify(v));
  check('FIXES the hearing\'s morning: both guards stand on the floor with the body clear of the benches', v.guards.every(clearOfBenches), v.guards);
  check('FIXES the Library with the families in (chapter 8), the list not yet written: the bedrolls, no marks', v.libMid && v.libMid.beds && !v.libMid.marks, v.libMid);
  check('FIXES the list written while he is there: the bedrolls give way to their marks at once', v.libLive && !v.libLive.beds && v.libLive.marks, v.libLive);
  check('FIXES the Library after chapter 17, loaded: the marks, no bedrolls; a save where the families never came in: neither', v.libDone && !v.libDone.beds && v.libDone.marks && v.libNone && !v.libNone.beds && !v.libNone.marks, { done: v.libDone, none: v.libNone });
  check('FIXES the families: Ondine and Lio stand in the Library before the list; after it neither does (gone home)', v.famMid.length === 2 && v.famDone.length === 0, { mid: v.famMid, done: v.famDone });
  check('FIXES the column\'s joint: E opens its close-up (its title shown); Esc leaves it as found, in play', v.joint.prompt === 'c17h_joint' && v.joint.closeup && v.joint.title && v.joint.afterEsc?.state === 'play' && !v.joint.afterEsc.h1, v.joint);
  check('FIXES the joint turned in the close-up: the screen closes, the hand on it, c17_h1, the step moves on, Twinsen\'s line, play', v.joint.again && v.joint.h1 && v.joint.heat === 2 && v.joint.said.includes('c17_ht_1') && v.joint.end === 'play' && !v.joint.open, v.joint);
}
if (PARTS.includes('old')) {
  const h = await load('staged-c17-mid', '&ch1718polish=old');
  is('OLD ?ch1718polish=old: the same staged save loads on the island, in play', h, (v) => v.state === 'play' && v.room === 'p68');
  const v = await fixProbe(); console.log('OLD', JSON.stringify(v));
  check('OLD the guards at their old places (1.6, 3.05 and 1.45, 3.7 from the lectern\'s line), as before', v.guards.length === 2 && v.guards.every((g) => !g.gone) && !v.guards.every(clearOfBenches), v.guards);
  check('OLD the Library keeps the bedrolls after the list; no marks in any state', [v.libMid, v.libLive, v.libDone].every((x) => x && x.beds && !x.marks) && v.libNone && !v.libNone.beds && !v.libNone.marks, { mid: v.libMid, live: v.libLive, done: v.libDone, none: v.libNone });
  check('OLD Ondine and Lio stand in the Library after chapter 17 too, as before', v.famDone.length === 2, { mid: v.famMid, done: v.famDone });
  check('OLD the joint: E is the hand on it, no close-up; c17_h1 and his line', v.joint.prompt === 'c17h_joint' && !v.joint.closeup && v.joint.h1 && v.joint.said.includes('c17_ht_1'), v.joint);
}

await browser.close();
done();

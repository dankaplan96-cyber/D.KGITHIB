// P152 (the user, pilot, 27.11): "At the start of chapter 2, Twinsen by the well: characters vanish, and he talks with
// Gilbert, but Gilbert is not there." Chapter 1's last beat played by the game's own flow — down in the well with the
// strainer tick gone (WELL-71), he readies the ball in the recess: Sendell's scene, its lines, endPrologue, the fade, chapter 2's card, the
// morning lines — then checked:
//  - every line's speaker (an NPC) is present, shown, in Twinsen's scene and within talking distance of him;
//  - the people who stood about the well when he went down are still there for the morning (or walk off in sight:
//    none of them is hidden or moved away under the card);
//  - every present resident around the well is shown and stands on the ground (not at the origin, not under it);
//  - the game-wide guard (Game.say): no line was said with an absent speaker (game.absentTalks).
// Then the morning's chain ends and they go about their day: Gilbert to the quay (Vesk's ferry), Mira to the office.
// SERVE=1 node tests/p152-well-morning.mjs
import { launch, checker } from './lib/boot.mjs';
const { browser, page } = await launch({ width: 960, height: 540, locale: process.argv[2] || 'en-US' });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine', { waitUntil: 'load', timeout: 180000 });
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 300000 });
await page.click('[data-act="new"]', { timeout: 120000 });
await ev(() => {
  const G = window.game; G.testFreeze = true;
  window.T = {
    tap(c) { G.input.taps.add(c); G.step(1 / 60); },
    talkAll(max = 60) { for (let i = 0; i < max && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.3); },
    npc(id) { return G.npcs.find((n) => n.def.id === id); },
    // the residents around the well (outdoors), with how they stand
    around(r = 22) {
      const w = G.world.well, R = G.regions, out = {};
      for (const n of G.npcs) {
        if (!n.present) continue;
        const d = Math.hypot(n.pos.x - w.x, n.pos.z - w.z);
        if (d > r || R?.sceneOf(n.pos.x, n.pos.z) !== R?.sceneOf(w.x, w.z)) continue;
        const gy = G.physics.groundAt(n.pos.x, n.pos.z);
        out[n.def.id] = { d: +d.toFixed(1), shown: !!n.rig.root.visible, ground: Math.abs(n.pos.y - gy) < 0.6 && Math.hypot(n.pos.x, n.pos.z) > 1 };
      }
      return out;
    },
  };
  // every line said: who, and whether the speaker is there
  window.__lines = [];
  const say0 = G.say.bind(G);
  G.say = (name, lines, done, sp, color) => {
    const h = G.hero, R = G.regions;
    const rec = { name, text: String([].concat(lines)[0]).slice(0, 50), npc: !!(sp && sp !== h && sp.def) };
    if (rec.npc) Object.assign(rec, { id: sp.def.id, present: !!sp.present, shown: !!sp.rig?.root?.visible, scene: R?.sceneOf(sp.pos.x, sp.pos.z) === R?.sceneOf(h.pos.x, h.pos.z), d: +Math.hypot(sp.pos.x - h.pos.x, sp.pos.z - h.pos.z).toFixed(1) });
    window.__lines.push(rec);
    return say0(name, lines, done, sp, color);
  };
});
await ev(() => T.talkAll(60));   // (the intro)
// chapter 1 up to the cave's last chamber: the steps on the square done (their flags), the ball, the morning residents
// placed around the well by the game's own cast; then down the well by its prompt's own action (enterRoom)
const before = await ev(() => {
  const G = game, f = G.flags;
  Object.assign(f, { intro: true, opening: true, pr_tap: true, pr_yard: true, pr_lane: true, pr_kettle: true, pr_row: true, pr_miraNo: true, wellSeen: true, key: true, pr_lidStuck: true, pr_lidOpen: true, pr_bell: true, stamp: true, rope: true });
  G.hero.hasBall = true;
  G.story.refreshCast(); G.step(1);
  const w = G.world.well; const h = G.hero; h.pos.set(w.x - 2.2, G.physics.groundAt(w.x - 2.2, w.z), w.z); h.onGround = true; G.camRig.lba.init = false; G.step(2);
  const around = T.around();
  G.enterRoom('well'); f.inWell = true; G.step(1);
  return { around, room: G.room?.id };
});
is('before: Gilbert stood by the well when Twinsen went down, then in the well', before, (v) => v.room === 'well' && v.around.gilbert?.shown);
// (WELL-71: the well's bottom done — its flags, set: tests/well-71.mjs plays it — he stands in the recess and readies the
//  ball: it pulls to the wall, Sendell's scene)
await ev(() => { const G = game, R = G.rooms.well, W = G.story.chapters[0].well; Object.assign(G.flags, { w71_v: 1, w71_seen: true, w71_gate: true, w71_bucket: true, w71_bridge: true, w71_met: true, w71_boss: true, w71_recess: true, w71_lean: true }); W.applyFlags();
  const h = G.hero; h.pos.set(R.center.x + 7.4, 0, R.center.z - 4.4); h.onGround = true; G.step(0.2); [0, 1, 2].forEach((i) => W.wakeNode(i)); for (let i = 0; i < 30 && G.state !== 'cutscene'; i++) G.step(0.1); for (let i = 0; i < 80 && G.state === 'cutscene'; i++) G.step(0.1); });
const said = await ev(() => { for (let i = 0; i < 30 && !game.flags.prologueDone; i++) { T.talkAll(4); game.step(0.2); } return [game.flags.sendellHeard, game.flags.prologueDone]; });
is("Sendell's scene played and chapter 1 ended", said, (v) => v[0] === true && v[1] === true);
// the fade, chapter 2's card (held for its time), the morning's first line: stop at each line to look
// (stops once on Gilbert's line, 1.5 s into it, for a picture: is he in the camera's view, facing Twinsen?)
const run = (stopAtGilbert) => ev((stop) => {
  const G = game, seen = (window.__seen ??= []);
  for (let i = 0; i < 400 && !(G.flags.c1_started); i++) {
    G.step(0.1);
    if (G.state === 'dialog') {
      window.__underCard ??= localStorage.getItem('lba3_save_v1');   // (the save chapter 2's card made, before its lines)
      const L = window.__lines[window.__lines.length - 1];
      if (!seen.length || seen[seen.length - 1].text !== L.text) {
        if (stop && L.id === 'gilbert') { G.step(1.5); const n = T.npc('gilbert'), h = G.hero, a = Math.atan2(h.pos.x - n.pos.x, h.pos.z - n.pos.z), df = Math.abs(Math.atan2(Math.sin(a - n.angle), Math.cos(a - n.angle)));
          seen.push({ ...L, inView: G.story.seen(n.pos), facing: +df.toFixed(2), around: Object.keys(T.around()).sort().join(' ') }); G.renderer.render(); return null; }
        seen.push({ ...L, around: Object.keys(T.around()).sort().join(' ') });
      }
      G.input.taps.add('KeyE'); G.step(0.05);
    }
  }
  return { key: G.flags.chapterKey, started: !!G.flags.c1_started, room: G.room?.id ?? 'outdoor', seen };
}, stopAtGilbert);
await run(true);
await page.screenshot({ path: 'captures/p152-morning-gilbert.png', timeout: 180000 });
await ev(() => { game.input.taps.add('KeyE'); game.step(0.05); });
const morning = await run(false);
console.log('MORNING', JSON.stringify(morning));
is('chapter 2 (project) started, outdoors by the well', morning, (v) => v.key === 'project' && v.started && v.room === 'outdoor');
const gl = morning.seen.find((s) => s.id === 'gilbert');
is("Gilbert's morning line: Gilbert there, shown, in Twinsen's scene, within talking distance, in the camera's view", gl, (v) => v && v.present && v.shown && v.scene && v.d < 6 && v.inView);
is('every line with a person speaking: the speaker there and near (no talk with someone absent)', morning.seen.filter((s) => s.npc && !(s.present && s.shown && s.scene && s.d < 12)), (v) => v.length === 0);
const after = await ev(() => T.around());
// (the story's cast only: the residents' rounds — WORLD-LIFE's citizens — come and go about the square on their own)
const cast = await ev(() => game.story.chapters.slice(0, 2).flatMap((c) => c.npcDefs().map((d) => d.id)));
const gone = Object.keys(before.around).filter((id) => cast.includes(id) && !morning.seen[0]?.around.split(' ').includes(id));
is('the story\'s people about the well when he went down are about it at the morning\'s first line (none hidden or moved away under the card)', { before: Object.keys(before.around).filter((id) => cast.includes(id)), firstLine: morning.seen[0]?.around, gone }, (v) => v.before.includes('gilbert') && v.before.includes('mira') && v.gone.length === 0);
is('every resident about the well in the morning is shown and on the ground', after, (v) => Object.values(v).every((r) => r.shown && r.ground));
// they go about their day once the talk is done, in sight (walks, not cuts): Gilbert down to the quay to meet the
// project's ferry (his own line: "the chief engineer lands today"), Mira to the water office
// (the vanish lead, 14.12: a walker put on his place by Story.stepMoves while he is still inside the camera's plain view
//  frustum is someone vanishing in front of the player: every such put of anyone, logged from here on)
await ev(() => { const G = game, S = G.story; window.__jumps = [];
  const fr = () => { const c = G.camera; c.updateMatrixWorld(); const m = c.projectionMatrix.clone().multiply(c.matrixWorldInverse); return m; };
  for (const n of G.npcs) { const pa = n.placeAt.bind(n); n.placeAt = (p, ...a) => { const M = S.moving?.get(n); if (M && p === M.p) { const v = n.pos.clone(); v.y += 0.9; v.applyMatrix4(fr()); const inView = Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && Math.abs(v.z) < 1; const d = Math.hypot(p.x - n.pos.x, p.z - n.pos.z); if (d > 1) window.__jumps.push({ id: n.def.id, inView, d: +d.toFixed(1), from: [+n.pos.x.toFixed(1), +n.pos.z.toFixed(1)] }); } return pa(p, ...a); }; } });
const walk = await ev(() => { const G = game, ns = ['gilbert', 'mira'].map(T.npc), p0 = ns.map((n) => n.pos.clone()), mv = ns.map((n) => !!G.story.moving?.get(n)); G.step(3); const r = ns.map((n, i) => ({ moving: mv[i], walked: +n.pos.distanceTo(p0[i]).toFixed(1) }));
  for (let i = 0; i < 600 && G.story.moving?.size; i++) G.step(0.1); const ps = G.world.pierStart, gl = ns[0];
  return [...r, ns.map((n) => G.regions.sceneOf(n.pos.x, n.pos.z)), +Math.hypot(gl.pos.x - ps.x, gl.pos.z - ps.z).toFixed(1), G.physics.blockedAt(gl.pos.x, gl.pos.z, 0, 0.3),
    // (diagnostics: where each stands, his place, still on a walk / stuck there)
    ns.map((n) => { const M = G.story.moving?.get(n), p = n.placed; return { id: n.def.id, at: [+n.pos.x.toFixed(1), +n.pos.z.toFixed(1)], place: p ? [+(+p.x).toFixed(1), +(+p.z).toFixed(1), !!p.via] : null, walking: !!M, stuck: !!M?.stuck, to: M ? [+M.to.x.toFixed(1), +M.to.z.toFixed(1)] : null }; }), [+ps.x.toFixed(1), +ps.z.toFixed(1)]]; });
is('after the talk Gilbert walks to the quay and Mira to the water office, both in sight (walks, not cuts)', walk, (v) => v[0].moving && v[0].walked > 0.5 && v[1].moving && v[1].walked > 0.5 && v[2][0] === 'citadel' && v[2][1] === 'office' && v[3] < 6 && !v[4]);
is('no walker is put on his place (a jump of over 1 m) while he is in the camera\'s view (the vanish)', await ev(() => window.__jumps), (v) => v.every((j) => !j.inView));
is('the game-wide guard: no line said with an absent speaker in all this', await ev(() => game.absentTalks || []), (v) => v.length === 0);
// the guard itself: a line said by someone hidden is heard as a voice off (no body named as the speaker) and noted
const guard = await ev(() => { const G = game, n = T.npc('pippa'); n.setPresent(false); G.say('n_pippa', ['(test)'], null, n); const r = [G.speaker, (G.absentTalks || []).map((a) => a.id + ':' + a.why)]; T.talkAll(4); n.setPresent(true); G.absentTalks.length = 0; return [r[0] === null, r[1]]; });
is('the guard: a hidden speaker\'s line is said with no body and noted', guard, (v) => v[0] === true && v[1].includes('pippa:hidden'));
// a save from under the card (nextChapter saves before the morning's lines): it goes on from the morning's end — an
// objective, the chapter running, Gilbert on the quay — instead of a chapter that never started
// (GEN-323, scene323.js, since 9.12: a save made during a chapter's opening holds the game as it stood before the
//  chapter changed, marked gen323_open, and its load plays the chapter's change again: stepped through here, card and lines)
const load = await ev(() => { const G = game, raw = window.__underCard, s0 = JSON.parse(raw); localStorage.setItem('lba3_save_v1', raw); G.startContinue('lba3_save_v1'); G.step(1);
  for (let i = 0; i < 400 && !(G.flags.chapterKey === 'project' && G.flags.c1_started && G.state === 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(0.1); }
  const n = T.npc('gilbert');
  return { savedStarted: !!s0.flags.c1_started, key: G.flags.chapterKey, started: !!G.flags.c1_started, obj: G.story.objective().replace(/<[^>]+>/g, '').slice(0, 60), gilbert: G.regions.sceneOf(n.pos.x, n.pos.z), state: G.state }; });
is('a save from under the card loads on from the morning: an objective, Gilbert on the quay', load, (v) => v.savedStarted === false && v.key === 'project' && v.started && v.obj.length > 0 && v.gilbert === 'citadel');   // (GEN-323: the save under the card may be chapter 1's, marked; the load reaches chapter 2's morning)
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);

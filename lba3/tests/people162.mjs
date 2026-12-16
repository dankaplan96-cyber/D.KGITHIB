// PEOPLE-162 (ORDER-162; ihomes.js KEEPERS ih_hc*, rooms161.js npcSpots, story/ihomes.js): the Hacienda's five people.
// Short:
//   1  each one is there, in their room (Tomas and Sabi in the bar, Old Fenn in the courtyard, Mirra in the women's bath,
//      Dov in the men's bath), on their spot; nobody stands in a piece of furniture (the room's colliders round their body;
//      Tomas leans on his high table, whose round collider takes in its stools) or in a doorway (clear of every way in
//      and out); each talks, by the game's own walk and E: first their line for Kesh's state, then their `_2`, both in
//      English and Hebrew; the room under the baths stays empty
//   2  ?rooms161=old: none of the five exists, not even with a save loaded inside the courtyard
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const FIVE = ['ih_hctomas', 'ih_hcsabi', 'ih_hcfenn', 'ih_hcmirra', 'ih_hcdov'];
const CH4 = () => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle(); };
const HELP = async () => {
  const G = game, { STR } = await import(location.origin + '/src/game/i18n.js');
  // (the lines the keepers' talk picks: story/ihomes.js talkFirst → chain)
  const I = G.story.ihomes, chain = I.chain.bind(I); window.SAID = []; I.chain = (c) => { window.SAID.push(...c.map((q) => q[1])); return chain(c); };
  const r2 = (v) => +v.toFixed(2);
  window.HC = {
    to: (id) => { const e = G.room.exits.find((x) => x.room === id); if (!e) return { r: 'no exit to ' + id, room: G.room?.id }; const r = P.through(e.x, e.z); return { r: r.r, room: G.room?.id }; },
    // one person: in the room, on their spot; the room's colliders round them (body 0.2 m; not the floor, the bath's
    // step or anything under the knee); the room's ways in and out
    person: (id) => {
      const n = P.npc(id), R = G.room, S = G.story.ihomes.place(id);
      if (!n) return { id, r: 'no such person' };
      const x = n.pos.x, z = n.pos.z, y = n.pos.y, ph = G.physics;
      const inside = (R.colliders || []).filter((c) => c.enabled !== false && c.top > y + 0.3 && (c.bottom ?? -Infinity) < y + 1.6 && ph._inside(c, x, z, 0.2))
        // (Tomas's own high table: its round collider (0.9 m) takes in its three stools; he stands between two of them)
        .filter((c) => !(id === 'ih_hctomas' && c.type === 'cyl' && Math.abs(c.r - 0.9) < 0.01 && Math.hypot(c.x - x, c.z - z) < 1.0))
        .map((c) => ({ type: c.type, at: [r2(c.x - R.center.x), r2(c.z - R.center.z)], top: r2(c.top) }));
      const ways = [...R.exits.map((e) => ({ w: 'exit:' + (e.room || e.to), x: e.x, z: e.z, need: (e.r || 0.8) + 1.2 })),
        ...Object.entries(R.entries || {}).map(([k, e]) => ({ w: 'entry:' + k, x: e.x, z: e.z, need: 1.2 })), { w: 'spawn', x: R.spawn.x, z: R.spawn.z, need: 1.2 }];
      const near = ways.map((w) => ({ w: w.w, d: r2(Math.hypot(w.x - x, w.z - z)), need: w.need })).filter((w) => w.d < w.need);
      const ground = ph.groundAt(x, z, y + 0.5);
      return { id, present: !!n.present, visible: !!n.rig?.root?.visible, room: P.sceneOf(x, z), here: R.id, at: [r2(x - R.center.x), r2(y), r2(z - R.center.z)],
        onSpot: !!S && Math.hypot(S.x - x, S.z - z) < 0.3, grounded: Math.abs(ground - y) < 0.12, inside, near, char: n.def.char, kit: n.def.kit || null };
    },
    // talk twice, as a player: walk up, E; the line keys picked, their English and Hebrew
    talk2: (id) => {
      const out = [];
      for (let i = 0; i < 2; i++) {
        // (a moment between the two, as a player: a short line goes over their head and stays a few seconds)
        if (i) for (let s = 0; s < 100 && (G.remarks?.cur || G.state !== 'play'); s++) G.step(0.1);
        window.SAID.length = 0; const t = P.talk(id); P.settle();
        const k = window.SAID.slice();
        out.push({ r: t.r, ...(t.remark ? { remark: true } : {}), keys: k, en: k.every((q) => STR.en[q]), he: k.every((q) => STR.he[q]) });
      }
      return { phase: G.story.kesh?.lifePhase?.() ?? null, out };
    },
    here: () => G.npcs.filter((n) => n.present && P.sceneOf(n.pos.x, n.pos.z) === G.room?.id).map((n) => n.def.id),
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); await ev(CH4); await ev(HELP); };
const toBar = () => ev(() => { const G = game, d = G.story.doors().find((q) => q.room === 'ih_hacienda' && q.region === 'desert'); G.enterRoom('desert', { x: d.x + 3, z: d.z, a: -Math.PI / 2 }, true); G.step(0.5); P.settle(); const r = P.enter('ih_hacienda'); return { r: r.r, room: G.room?.id }; });
// the line the first talk says: their state's own, or `_after` for a state with none
const okTalk = (id, t) => {
  const st = t.phase, first = t.out[0]?.keys?.[0], second = t.out[1]?.keys?.[0];
  const want1 = [`${id}_${st}`, `${id}_after`];
  return t.out.every((o) => o.r === 'talked' && o.keys.length === 1 && o.en && o.he) && want1.includes(first) && second === `${id}_2`;
};
const okPerson = (p, room) => p.present && p.visible && p.room === room && p.here === room && p.onSpot && p.grounded && !p.inside.length && !p.near.length;

// ---------------------------------------------------------------- 1 the five
await boot('');
let r = await toBar();
check('the bar: in from the desert', r.room === 'ih_hacienda', r);
for (const [id, room, go] of [['ih_hctomas', 'ih_hacienda'], ['ih_hcsabi', 'ih_hacienda'], ['ih_hcfenn', 'hc_court', 'hc_court'], ['ih_hcmirra', 'hc_wbath', 'hc_wbath'], ['ih_hcdov', 'hc_mbath', 'hc_mbath']]) {
  if (go) {
    // (the baths from the courtyard)
    r = await ev((go) => { if (game.room.id !== 'hc_court' && go !== 'hc_court') HC.to('hc_court'); return HC.to(go); }, go);
    if (r.room !== go) { check(`${id}: reached ${go}`, false, r); continue; }
  }
  const p = await ev((id) => HC.person(id), id);
  check(`${id} in ${room}: there, on their spot, on the floor, clear of the furniture and the doorways`, okPerson(p, room), p);
  const t = await ev((id) => HC.talk2(id), id);
  check(`${id} talks: their line for Kesh's state (${t.phase}), then their _2; English and Hebrew`, okTalk(id, t), t);
}
r = await ev(() => { const a = HC.to('hc_secret'); return { room: game.room?.id, people: HC.here() }; });
check('the room under the baths stays empty', r.room === 'hc_secret' && r.people.length === 0, r);
await browser.close();

// ---------------------------------------------------------------- 2 ?rooms161=old
({ browser, page } = await launch());
await boot('&rooms161=old');
r = await ev(async () => {
  const G = game, { KEEPERS } = await import(location.origin + '/src/game/ihomes.js');
  const five = ['ih_hctomas', 'ih_hcsabi', 'ih_hcfenn', 'ih_hcmirra', 'ih_hcdov'];
  G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = 'hc_court'; s.hero.x = 11003; s.hero.z = 1403; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
  const inCourt = G.room?.id;
  const bar = HC.to('ih_hacienda');
  return { keepers: five.filter((id) => KEEPERS[id]), npcs: G.npcs.filter((n) => five.includes(n.def.id)).map((n) => n.def.id), inCourt, bar: bar.room, owner: !!P.npc('ih_hacowner')?.present };
});
check('?rooms161=old: none of the five exists (not in KEEPERS, no person), with a save loaded in the courtyard and in the old bar; the owner stays', !r.keepers.length && !r.npcs.length && r.inCourt === 'hc_court' && r.bar === 'ih_hacienda' && r.owner, r);
await browser.close();
done();

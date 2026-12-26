// TEXT-613 (the owner's text audit, docs/lba-maturity/TEXT-AUDIT.he.md; docs/lba-maturity/TEXT-613.md): the edited
// scenes played in the game and read back as said (game.say), each set up by flags as the chapter suites do.
//   1. the yard: Zoé's kettle, Mira not met (her lines as before); the card of the crystals opens with what they are and
//      who should see them; the journal line says what they are for
//   2. Zoé asked again before Mira has seen them: where Mira is, not the argument again
//   3. the well: Mira sees the crystals; Twinsen shows, Mira concludes once ("pipes don't grow those"), then the key
//   4. the inventory: a wheel weapon's card opens with what it does, the one how-to (the keys in use) at its end; a
//      gadget's card (the conch) has none; the line's card for PUZZLES-182
//   5. chapter 10's workshop: Baldino's plan names the five stations once, then the pulse tool, and Twinsen's question
//      "How do I reach all five?" right before "The way is already here. Listen."
//   6. (wave 2) the journal: a chapter's "What we know" line under its one label, drawn by the journal
//   7. (wave 2) Arthur's count on the radio after the valve room: Twinsen says the needle agreed, not "they'll know"
// QUERY=text613=old: the same scenes with the old lines and the old order.
// Automated runtime only (SwiftShader, headless Chromium). Run: SERVE=1 GAME_URL=http://localhost:8199/ node tests/text613.mjs
import { launch, checker } from './lib/boot.mjs';
const OLD = /text613=old/.test(process.env.QUERY || '');
const { browser, page, errs } = await launch({ width: 960, height: 540 });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const boot = async (mode) => {
  await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine&items=old' + (process.env.QUERY ? '&' + process.env.QUERY : ''), { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: +process.env.BOOT_TIMEOUT || 300000 });
  await page.click(`[data-act="${mode}"]`, { timeout: 120000 });
  await ev(() => {
    const G = window.game; G.testFreeze = true;
    window.__said = [];
    const say0 = G.say.bind(G);
    G.say = (name, lines, ...rest) => { for (const l of [].concat(lines)) window.__said.push([name, String(l)]); return say0(name, lines, ...rest); };
    window.T = {
      talkAll(max = 200) { for (let i = 0; i < max && G.state !== 'play'; i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.5); },
      tp(x, z, a = 0) { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = a; h.onGround = true; h.vy = 0; if (G.camRig.lba) G.camRig.lba.init = false; G.step(0.1); },
      npc(id) { return G.npcs.find((n) => n.def.id === id); },
      near(id, d = 1.5) { const n = T.npc(id), h = G.hero, a = n.angle; h.pos.set(n.pos.x + Math.sin(a) * d, n.pos.y, n.pos.z + Math.cos(a) * d); h.onGround = true; h.angle = Math.atan2(n.pos.x - h.pos.x, n.pos.z - h.pos.z); G.step(0.05); },
      talk(id) { window.__said = []; for (let k = 0; k < 4 && G.state !== 'dialog'; k++) { T.near(id); G.step(0.3); T.near(id); G.input.taps.add('KeyE'); G.step(0.05); G.step(0.05); } T.talkAll(); return T.said(); },
      said() { return window.__said.map(([n, t]) => `${n || 'narrator'}: ${t}`); },
      // the inventory's card for an item: its lead, the rest (More) and whether the how-to line is in it
      card(id) {
        const I = G.inventory; I.show(true); const i = I.items().findIndex((x) => x.id === id); if (i < 0) { I.show(false); return { none: id }; }
        I.sel = i; I.more = true; I.render();
        const lead = I.el.querySelector('.inv-desc .lead')?.textContent || '', rest = I.el.querySelector('.inv-desc .rest')?.textContent?.trim() || '';
        I.show(false); return { lead, rest };
      },
    };
  });
};
const seq = (label, lines, want) => check(label, want.every((re, k) => re.test(lines[k] || '')) && lines.length === want.length, lines);

// ---------------------------------------------------------------- chapter 1, the yard and the well
await boot('new');
await ev(() => { const G = game; T.talkAll(60); G.hero.hasBall = true; Object.assign(G.flags, { pr_arTrick: true, pr_tap: true }); G.step(0.2);
  const e = G.room.exits[0]; T.tp(e.x, e.z + 1.6, Math.PI); G.step(1.6); T.tp(e.x, e.z, Math.PI); G.step(1.2); T.talkAll(); });
{
  const a = await ev(() => T.talk('zoe'));
  seq('1. the yard: Zoé brings the kettle crystals, Mira not met (her lines unchanged)', a, [/n_zoe: Same next door/, /n_zoe: And look at their kettle/, /n_hero: \(Tiny crystals/, /n_zoe: Mira's got the well padlocked/]);
  const c = await ev(() => { const G = game; Object.assign(G.flags, { pr_yardOk: true }); G.step(0.2); return T.card('kettle'); });
  check(OLD ? '1. the crystals\' card: the old text' : '1. the crystals\' card opens with what they are; who should see them follows',
    OLD ? /^From next door's kettle, furred since breakfast\./.test(c.lead) : /^Warm crystals from next door's kettle\.$/.test(c.lead) && /Mira/.test(c.rest), c);
  const j = await ev(() => { const { t } = window.__i18n || {}; return game.story.journal?.().flatMap((s) => s.lines || []).map((l) => l.key); });
  check('1. the journal holds the kettle line', (j || []).includes('pr_j_kettle'), j);
  const b = await ev(() => T.talk('zoe'));
  seq(OLD ? '2. Zoé asked again: the argument again (old)' : '2. Zoé asked again: where Mira is, not the argument again', b, [OLD ? /n_zoe: Show Mira the crystals\. Pipes don't grow those\./ : /n_zoe: Mira's by the well\. Show her the crystals\./]);
  const m = await ev(() => { const G = game; G.flags.wellSeen = true; return T.talk('mira'); });
  seq(OLD ? '3. Mira sees the crystals (old: Twinsen, then Mira, then "All right, it\'s the well")' : '3. Mira sees the crystals: Twinsen shows, Mira concludes once, then the key',
    m, [/n_gilbert: I paid my water bill/, /n_mira: Mr Gilbert/, /n_gilbert: So I'm paying/, OLD ? /n_hero: .*Pipes don't do that\./ : /n_hero: Next door's kettle\. Furred up with these since breakfast\.$/,
      /n_mira: Crystals\? No, pipes don't grow those/, OLD ? /n_mira: All right, it's the well\./ : /n_mira: Here's the key to the lid\./, /n_gilbert: And last month too/]);
  const k = await ev(() => [!!game.flags.key, game.inventory.items().some((x) => x.id === 'kettle')]);
  check('3. the key given; the crystals leave the inventory (their card never stale)', k[0] && !k[1], k);
  // (wave 2: the chapter's "What we know" line under its one label, drawn by the journal; the line itself starts with the fact)
  const w = await ev(() => { const G = game, I = G.inventory; G.flags.sendellHeard = true; I.show(true, { tab: 'journal' }); const li = [...I.el.querySelectorAll('.inv-lines li')].map((x) => x.innerHTML); I.show(false); return li; });
  check(OLD ? '6. the journal\'s "What we know" (old): the label in the line\'s own words' : '6. the journal\'s "What we know": one bold label, the line starts with the fact',
    OLD ? /^What we know: something deep/.test(w[0] || '') : /^<b>What we know:<\/b> Something deep under Citadel/.test(w[0] || '') && w.filter((x) => /What we know/.test(x)).length === 1, w);
}

// ---------------------------------------------------------------- the inventory's weapon cards
{
  const v = await ev(() => { const a = (game.hero.arms ||= {}); Object.assign(a, { laser: true, charge: 5, line: true, conch: true, heatflask: true, heat: 0 });
    return { laser: T.card('laser'), line: T.card('line'), conch: T.card('conch'), flask: T.card('heatflask') }; });
  const how = /weapon wheel \(.+\), then attack \(.+\)\.$/;
  if (OLD) check('4. the old cards: each opens with its own "Use it here (or pick it on the weapon wheel)"', /^Use it here \(or pick it on the weapon wheel\)/.test(v.laser.lead) && !how.test(v.laser.rest), v);
  else {
    check('4. the laser\'s card opens with what it does; its cost stays; the one how-to at its end, in the keys in use', /^An Esmer pistol, accurate at range and hardest on machines\.$/.test(v.laser.lead) && /2 magic/.test(v.laser.rest) && how.test(v.laser.rest), v.laser);
    check('4. the line\'s card opens with the cord ring; the how-to at its end', /^Cast it at a cord ring and it reels you/.test(v.line.lead) && how.test(v.line.rest), v.line);
    check('4. the heat flask keeps its own way of filling ({e} filled in); the how-to at its end', /heat post/.test(v.flask.lead) && !/\{e\}/.test(v.flask.lead) && how.test(v.flask.rest), v.flask);
    check('4. the conch (a gadget, not on the wheel): what it does first, no wheel how-to', /^A deep call/.test(v.conch.lead) && !how.test(v.conch.rest), v.conch);
  }
}

// ---------------------------------------------------------------- chapter 10, Baldino's workshop: the plan
await ev(() => { const G = game; T.talkAll(); window.__said = []; Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 8, chapterKey: 'council', c1_water: true, c1_done: true, c1_plan: true, c2_shield: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true,
  c5_dallanOK: true, c5_relief: true, c5_vent: true, c6_up: true, c6_trip2: true, c6_thawed: true, c7_vent: true, c8_mira: true, c8_fort: true, c8_depot: true, c8_zoeDone: true, c9_started: true, c9_vote: true,
  cn_v: 1, cn_closed: true, cn_kell: true, cn_log: true, cn_stop: true, cn_isoGot: true, cn_isoA: true, cn_isoB: true, cn_iso: true, cn_lane: true, exp_base: 1 }); delete G.flags.exp;
  G.hero.hasBall = true; G.story.chapters.find((c) => c.key === 'council')?.thread?.applyFlags?.(); G.story.nextChapter(); G.step(0.5);
  for (let k = 0; k < 900 && (G.trans || G.state !== 'play' || G.scene323?.live); k++) { if (G.state === 'dialog') { G.input.taps.add('KeyE'); G.step(0.05); } else G.step(0.1); } T.talkAll(); });
{
  const p = await ev(() => T.said());
  const i1 = p.findIndex((l) => /n_baldino: Five stations/.test(l)), iq = p.findIndex((l) => /n_hero: (How do I reach all five\?|Then we need friends at five stations)/.test(l)), ip = p.findIndex((l) => /n_baldino: And take this: my pulse tool/.test(l)), iw = p.findIndex((l) => /n_baldino: The way is already here/.test(l));
  const friends = p.filter((l) => /friend/i.test(l) && /n_baldino/.test(l)).length;
  check(OLD ? '5. the plan (old): five stations, Twinsen\'s summary, then the pulse tool' : '5. the plan: the five stations named once, the pulse tool, then Twinsen\'s question right before "The way is already here"',
    i1 >= 0 && iq > i1 && ip > i1 && iw > 0 && (OLD ? iq < ip : iq === iw - 1 && /How do I reach all five\?/.test(p[iq]) && friends === 1 && /the mains under Citadel/.test(p[i1])), { i1, iq, ip, iw, friends, p });
}
// ---------------------------------------------------------------- chapter 10, Arthur's count on the radio (wave 2)
{
  const r = await ev(() => { const G = game, N = G.story._nw, f = G.flags; const run = (gauge) => { T.talkAll(); window.__said = []; delete f.nw_arthur; f.nw_gauge = gauge; N.heardArthur(); T.talkAll(); return T.said().filter((l) => /n_hero/.test(l)).pop() || ''; };
    const a = run(true), b = run(false); return { a, b, nw: !!N }; });
  check(OLD ? '7. Arthur\'s count after the valve room (old): "They\'ll know" as before' : '7. Arthur\'s count after Mira already read four: Twinsen answers Baldino ("He counted right"), not "They\'ll know"',
    OLD ? /They'll know\./.test(r.a) : /He counted right\./.test(r.a), r);
  check('7. Arthur\'s count before the valve room: "Mira\'s gauges ... They\'ll know" unchanged', /Mira's gauges sit on the old mains\. They'll know\./.test(r.b), r);
}
check('no page errors', errs.length === 0, errs.slice(0, 5));
await browser.close();
done();

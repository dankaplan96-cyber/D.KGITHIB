// VESK-CELL (status P259): after the ending, Vesk can be visited in the council house's holding room on Zeelich, and the
// talk follows VESK-CHOICE (c3_veskHelped). Played through the game's own code from a finished save, as an old one is
// (written before this change: no ep_vcell, the player on Citadel in free roam), loaded with Continue:
//   0. before the ending (a new game): no door to the cell, the cell's guard not in the world
//   H. pulled clear: the journal points to the council house; Zeelich by the travel network's own move; in by the council
//      house's street door; Vesk behind the bars, the guard, the readings pinned up; the guard's line; Vesk's talk in
//      order; the journal after it; the repeat line; every line said has its English dub file; a save in the cell →
//      Continue → still there, the repeat line; out by the door onto the street before the council house
//   L. left for the guards, the save without c3_veskHelped at all: the bitter talk and its crack (the pencil, the
//      second loop); no readings; the repeat line; Tolli of the shield crew has Vesk's note after the visit
// Run: SERVE=1 node tests/vesk-cell.mjs   (or GAME_URL=http://localhost:<port>/)
import { launch, open, menu, checker } from './lib/boot.mjs';
const { browser, page } = await launch({ width: 960, height: 540 });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };

const boot = async (act) => {
  await open(page, '?nocine');
  await menu(page, act);
  await ev(async () => {
    const G = window.game; G.testFreeze = true;
    // every conversation line, by speaker and key, in the order said (as tests/vesk.mjs)
    const { ChapterBase } = await import('./src/game/story/base.js');
    window.SAID = [];
    if (!ChapterBase.prototype._vc) {
      const c0 = ChapterBase.prototype.chain;
      ChapterBase.prototype._vc = true;
      ChapterBase.prototype.chain = function (lines, d, on) { return c0.call(this, lines, d, (i, id, key) => { window.SAID.push(id + ':' + key); on?.(i, id, key); }); };
    }
    // (the shield crew speak through game.say, not a chain: their words, matched back to the key)
    const { STR } = await import('./src/game/i18n.js');
    window.TEXTS = [];
    const os = G.say.bind(G);
    G.say = (name, text, ...r) => { window.TEXTS.push([].concat(text).join(' ')); return os(name, text, ...r); };
    window.T = {
      // Tolli's line as the shield crew's own talk picks it (deeplife.js talkFirst; he is down at the deep installation,
      // spoken to from here: the game notes an absent speaker, a '[talk]' line, which is the test's doing)
      tolli() { const n = T.npc('dp_tolli'), f0 = window.TEXTS.length; G.story.ulife.talkFirst(n); T.talkAll(); const w = window.TEXTS[f0]; return Object.keys(STR.en).find((k) => /^dp_tolli_home/.test(k) && STR.en[k] === w) || w || null; },
      tap(c) { G.input.taps.add(c); G.step(1 / 60); },
      talkAll(max = 120) { for (let i = 0; i < max && G.state !== 'play' && G.state !== 'ending'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.3); },
      npc(id) { return G.npcs.find((n) => n.def.id === id); },
      // stand 1.4 m from the NPC where the prompt is theirs (tests/epilogue-home.mjs), E, every line read out; what was said
      talk(id) {
        const n = T.npc(id), h = G.hero, P = G.physics;
        if (!n?.present) return { present: false };
        let spot = null;
        for (let k = 0; k < 12 && !spot; k++) {
          const a = n.angle + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 6, x = n.pos.x + Math.sin(a) * 1.4, z = n.pos.z + Math.cos(a) * 1.4;
          if (P.blockedAt(x, z, n.pos.y, 0.3)) continue;
          h.pos.set(x, n.pos.y, z); h.onGround = true; h.vy = 0; h.angle = Math.atan2(n.pos.x - x, n.pos.z - z);
          if (G.findInteractable()?.npc === n) spot = [x, z];
        }
        if (!spot) return { present: true, prompt: false };
        const f0 = window.SAID.length; G.step(0.3); T.tap('KeyE'); G.step(0.05); T.talkAll();
        return { present: true, prompt: true, said: window.SAID.slice(f0) };
      },
      journal() { return G.story.journal().flatMap((s) => s.lines || []); },
      // a finished save as the game wrote one before VESK-CELL: the epilogue's free roam, on Citadel
      finished(extra) {
        const s = G.snapshot(); s.room = null; s.respawn = true; s.at = Date.now();
        s.flags = { ...s.flags, prologueDone: true, intro: true, c1_water: true, c1_done: true, c3_started: true, c3_turned: true, c3_done: true, co_lock: true, co_signal: true,
          chapterKey: 'home', chapter: G.story.chapters.findIndex((c) => c.key === 'home'), ep_dinner: true, ep_free: true, ...extra };
        delete s.flags.ep_vcell;
        s.hero.hasBall = true; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); return s.flags.chapter;
      },
      // Zeelich by the network's own move, then in by the council house's street door (as a player walks in)
      toCell() {
        G.story.isles.go('zeelich'); for (let i = 0; i < 40 && (G.trans || G.state !== 'play'); i++) { G.step(0.2); T.talkAll(); }
        const street = G.room?.id, h = G.hero, d = G.rooms.zeelich.councilDoor, s = G.rooms.zeelich.street, l = Math.hypot(s.x - d.x, s.z - d.z);
        h.pos.set(d.x + ((s.x - d.x) / l) * 2.2, h.pos.y, d.z + ((s.z - d.z) / l) * 2.2); h.onGround = true; G.step(1.2);
        h.pos.set(d.x, h.pos.y, d.z); for (let i = 0; i < 20 && G.room?.id !== 'zcell'; i++) G.step(0.2);
        for (let i = 0; i < 20 && (G.trans || G.state !== 'play'); i++) G.step(0.2);
        T.talkAll();
        return street;
      },
      at() { const R = G.rooms.zcell, v = T.npc('vesk'), gd = T.npc('vc_guard'), S = R?.npcSpots;
        return { room: G.room?.id, vesk: !!v?.present && Math.hypot(v.pos.x - S.vesk.x, v.pos.z - S.vesk.z) < 0.5, guard: !!gd?.present && Math.hypot(gd.pos.x - S.guard.x, gd.pos.z - S.guard.z) < 0.5, readings: R?.readingsShown }; },
      // each line said has its English dub: the manifest's entry for this speaker's voice and these exact words, its file served
      async dubbed(said) {
        const V = await import('./src/engine/voice.js'), { STR } = await import('./src/game/i18n.js');
        const M = await (await fetch('assets/voice-el/manifest.json')).json(), out = [];
        for (const s of said) {
          const [id, key] = s.split(':'), v = V.voiceFor('n_' + id), words = STR.en[key];
          const e = Object.values(M.lines).find((x) => x.speaker === v?.id && x.words === words);
          const r = e ? await fetch('assets/voice-el/' + e.file) : null;
          out.push({ key, file: e?.file ?? null, ok: !!r?.ok && (+r.headers.get('content-length') || (await r.arrayBuffer()).byteLength) > 1000 });
        }
        return out;
      },
    };
  });
};

// ---------------------------------------------------------------- 0. before the ending
await boot('new');
is('0 before the ending: no door to the cell, nobody at its bars, Vesk not there', await ev(() => {
  const G = game; T.talkAll();
  return { cur: G.story.cur.key, doors: G.story.doors().filter((d) => d.room === 'zcell').length, guard: !!T.npc('vc_guard')?.present, guardDef: !!T.npc('vc_guard') };
}), (v) => v.cur !== 'home' && v.doors === 0 && !v.guard && v.guardDef);

// ---------------------------------------------------------------- H. pulled clear
await ev(() => T.finished({ c3_veskHelped: true }));
await boot('continue');
const h0 = await ev(() => { T.talkAll(); const j = T.journal(); return { key: game.flags.chapterKey, state: game.state, j: j.filter((l) => /^ep_j/.test(l.key)) }; });
is('H0 an old finished save loads into free roam; the journal names the council house, not visited yet', h0,
  (v) => v.key === 'home' && v.state === 'play' && v.j.some((l) => l.key === 'ep_j_vcell' && !l.done) && v.j.some((l) => l.key === 'ep_j_home' && l.done));
const h1 = await ev(() => { const street = T.toCell(); return { street, ...T.at() }; });
is('H1 Zeelich, then in by the council house\'s door: the holding room; Vesk behind the bars, the guard at their end, the readings pinned up', h1,
  (v) => v.street === 'zeelich' && v.room === 'zcell' && v.vesk && v.guard && v.readings === true);
const hg = await ev(() => T.talk('vc_guard'));
is('H2 the guard: five minutes, and the soup', hg, (v) => v.prompt && JSON.stringify(v.said) === JSON.stringify(['vc_guard:ep_vc_guard']));
const ht = await ev(() => { const r = T.talk('vesk'); return { ...r, flag: game.flags.ep_vcell, j: T.journal().filter((l) => /^ep_j_vcell/.test(l.key)) }; });
is('H3 Vesk, pulled clear: the readings ten minutes late, what they say, the thanks, the respect; the journal after it', ht,
  (v) => v.prompt && JSON.stringify(v.said) === JSON.stringify(['vesk:ep_vc_h1', 'hero:ep_vc_tw_h', 'vesk:ep_vc_h2', 'vesk:ep_vc_h3', 'vesk:ep_vc_h4']) && v.flag === true
    && v.j.length === 1 && v.j[0].key === 'ep_j_vcell_h' && v.j[0].done);
const hr = await ev(() => T.talk('vesk'));
is('H4 again: one short line', hr, (v) => JSON.stringify(v.said) === JSON.stringify(['vesk:ep_vc_h_again']));
const hd = await ev((s) => T.dubbed(s), ['vc_guard:ep_vc_guard', ...ht.said, ...hr.said]);
is('H5 every line said in the cell (pulled clear) has its English dub file', hd, (v) => v.every((x) => x.ok));
await ev(() => game.save(false));
await boot('continue');
const hs = await ev(() => { T.talkAll(); game.step(0.5); const a = T.at(); const r = T.talk('vesk'); return { ...a, said: r.said }; });
is('H6 a save in the cell → Continue: still in the cell, Vesk and the guard there, the readings up, the repeat line', hs,
  (v) => v.room === 'zcell' && v.vesk && v.guard && v.readings === true && JSON.stringify(v.said) === JSON.stringify(['vesk:ep_vc_h_again']));
const hx = await ev(() => {
  const G = game, e = G.room.exits.find((x) => x.to === 'zcell-out'), h = G.hero; h.pos.set(e.x, h.pos.y, e.z);
  for (let i = 0; i < 30 && (G.room?.id === 'zcell' || G.trans || G.state !== 'play'); i++) G.step(0.2);
  const d = G.rooms.zeelich.councilDoor; return { room: G.room?.id, fromDoor: +Math.hypot(h.pos.x - d.x, h.pos.z - d.z).toFixed(2) };
});
is('H7 out by the door: Zeelich\'s street, before the council house', hx, (v) => v.room === 'zeelich' && v.fromDoor > 1.0 && v.fromDoor < 2.6);

// ---------------------------------------------------------------- L. left for the guards (the flag not in the save at all)
await ev(() => { const k = T.finished({}); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); delete s.flags.c3_veskHelped; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); return k; });
await boot('continue');
const l0 = await ev(() => { T.talkAll(); const before = T.tolli();
  const street = T.toCell(); return { before, street, helped: game.flags.c3_veskHelped ?? null, ...T.at() }; });
is('L1 a finished save without the choice: Tolli has no note yet; in the cell, Vesk and the guard, no readings pinned up', l0,
  (v) => v.before === 'dp_tolli_home' && v.helped === null && v.room === 'zcell' && v.vesk && v.guard && v.readings === false);
const lt = await ev(() => { const r = T.talk('vesk'); return { ...r, j: T.journal().filter((l) => /^ep_j_vcell/.test(l.key)) }; });
is('L2 Vesk, left for the guards: bitter, the hard winter, then the crack (a pencil, the second loop, "for the loop"); the journal after it', lt,
  (v) => v.prompt && JSON.stringify(v.said) === JSON.stringify(['vesk:ep_vc_l1', 'hero:ep_vc_tw_l', 'vesk:ep_vc_l2', 'vesk:ep_vc_l3', 'vesk:ep_vc_l4']) && v.j.length === 1 && v.j[0].key === 'ep_j_vcell_l' && v.j[0].done);
const lr = await ev(() => T.talk('vesk'));
is('L3 again: one short line', lr, (v) => JSON.stringify(v.said) === JSON.stringify(['vesk:ep_vc_l_again']));
const ld = await ev((s) => T.dubbed(s), [...lt.said, ...lr.said]);
is('L4 every line said in the cell (left) has its English dub file', ld, (v) => v.every((x) => x.ok));
const lo = await ev(() => [T.tolli(), T.tolli()]);   // (his lines alternate: his second, then the first again)
is('L5 after the visit, Tolli of the shield crew has Vesk\'s note about the second loop', lo, (v) => v[0] === 'dp_tolli_home_2' && v[1] === 'dp_tolli_home_helped');

const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);

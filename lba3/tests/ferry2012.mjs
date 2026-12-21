// FERRY-2012 (the owner, 20.12: "now there is the ferry: check that the ticket board answers, that she sails to places,
// that she is not just a prop standing there"): the desert's ferry used as a player uses it, by the keys and the menu.
//   1  chapter 4 (base-07-dig): the ferry moored at the quay and shown; walked up to the stop, E opens the menu; every
//      place it offers is sailed to, he lands there in play, and that place's stop sails him back to the desert's quay
//   2  chapter 5 (the Project took the ferry): no ferry moored, the stop answers E with its chained gate
//      (FERRYCLOSED-2012, tr_ferry_closed_desert); ?ferryclosed=old: silent, as before
//   3  chapter 13 (base-13-desert): the ferry back at the quay, the menu offers its places, the round trip again
// FERRYTICKET-2112 (the owner, 21.12: "buy a real ticket with money, then go to the boat, as in the second game"): the
// stop's E reads its board; a crossing is a ticket handed to Marlo at the gangway — bought from Ines at Citadel's
// harbour office, from Marlo himself on the far side —. FERRYTICKET=old runs this file against ?ferryticket=old (the
// stop's menu, as before).
// SERVE=1 answers this checkout. Automated runtime only.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { LANDING } from '../src/game/desert1812/harbour.js';
const { check } = checker({ info: 'always' });
const OLD = process.env.FERRYTICKET === 'old', Q = OLD ? '&ferryticket=old' : '';
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const fromSave = async (name, q0 = '') => {
  const q = Q + q0;
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save(name)); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(() => { P.settle(); game.regions?.ensure?.('desert', 'test');
    const G = game, said = []; const say0 = G.say.bind(G); G.say = (n, l, ...a) => { said.push([].concat(l).join(' ')); return say0(n, l, ...a); };
    const D = () => G.rooms.desert, o = () => D().group.position;
    window.TT = {
      said,
      here: () => ({ room: G.room?.id ?? 'citadel', state: G.state, x: +G.hero.pos.x.toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +G.hero.pos.z.toFixed(2) }),
      // to a stop as a player: set down 6 m off it on its landing's side, then walked to it by the keys
      toStop: (id) => { const p = G.travel.points[id], L = p.landing || p, a = Math.atan2(L.x - p.x, L.z - p.z) || 0, x = p.x + Math.sin(a) * 6, z = p.z + Math.cos(a) * 6;
        if (id === 'desert_ferry') { if (G.room !== D()) G.enterRoom('desert', { x: o().x - 75, z: o().z - 68.8, a: -Math.PI / 2 }, true); P.settle(); const w = { x: o().x - 80.2, z: o().z - 68.6 }; P.go(w.x, w.z, { tol: 0.6, maxT: 40 }); }
        else if (p.region === 'citadel') { G.exitRoom({ x, z, a: a + Math.PI }, true); P.settle(); }
        else { G.enterRoom(p.region, { x, z, a: a + Math.PI }, true); P.settle(); }
        const here = () => { const it = G.findInteractable(); return it?.point?.id === id || it?.kind === 'ferryClosed'; };
        if (!here()) P.go(p.x, p.z, { tol: Math.max(1.5, p.r - 1.2), run: true, stopWhen: here, maxT: 150 });
        P.face(p.x, p.z); P.settle(5); const it = G.findInteractable(); return { kind: it?.kind ?? null, id: it?.point?.id ?? null, at: TT.here() }; },
      menu: () => { P.tap('KeyE', 0.1); return [...document.querySelectorAll('#shop .item')].map((b) => b.querySelector('span')?.textContent || b.textContent); },
      leave: () => { document.querySelector('#shop .leave')?.click(); P.settle(5); },
      pick: (label) => { const items = [...document.querySelectorAll('#shop .item')].map((b) => b.querySelector('span')?.textContent || b.textContent); const i = items.findIndex((t) => t === label); if (i < 0) return false; P.menuPick(i); P.settle(30); for (let k = 0; k < 40 && G.state === 'dialog'; k++) { P.tap('KeyE', 0.12); G.step(0.2); } P.settle(10); return true; },
      near: (id) => { const p = G.travel.points[id], L = p.landing || p, h = G.hero.pos; return +Math.min(Math.hypot(h.x - p.x, h.z - p.z), Math.hypot(h.x - L.x, h.z - L.z)).toFixed(2); },
      ferryShown: () => !!D().ferry?.group?.visible,
      // FERRYTICKET-2112: a crossing by ticket, by the keys. E on the board; Ines at Citadel's office (her counter's menu);
      // Marlo at the gangway (his menu on the far side; he takes a ticket held). Returns where he ends up.
      board: () => { TT.said.length = 0; P.tap('KeyE', 0.1); const menu = !!document.querySelector('#shop .item'); P.settle(5); return { menu, said: [...TT.said] }; },
      items: () => [...document.querySelectorAll('#shop .item')].map((b) => b.querySelector('span')?.textContent || b.textContent),
      talk: (id) => { TT.said.length = 0; if (id === 'ines' && !P.npc('ines')?.present) P.enter('ticket'); const r = P.talk(id); return { r: r.r, state: G.state, items: TT.items(), said: [...TT.said] }; },
      sail: (stopId, label) => { const p = G.travel.points[stopId], log = [];
        const office = p.region === 'citadel' && G.story.fticket.officeOpen?.();
        if (office) { const t = TT.talk('ines'); log.push(['ines', t.r, t.items]); if (!TT.pick(label)) { TT.leave(); return { log, r: 'ines: no ' + label }; } }
        const t = TT.talk('ft_hand'); log.push(['ft_hand', t.r, t.items, t.said]);
        if (t.state === 'shop') { if (!TT.pick(label)) { TT.leave(); return { log, r: 'hand: no ' + label }; } }
        for (let k = 0; k < 80 && (G.trans || G.state !== 'play'); k++) { if (G.state === 'dialog') P.tap('KeyE', 0.12); else G.step(0.2); }
        P.settle(10); return { log, r: 'ok', at: TT.here() }; },
      atLanding: () => { const h = G.hero.pos; return G.room === D() ? +Math.hypot(h.x - o().x - LANDING_X, h.z - o().z - LANDING_Z).toFixed(2) : null; },
    }; });
  await ev(({ x, z }) => { window.LANDING_X = x; window.LANDING_Z = z; }, LANDING);
};

// every place the desert's stop offers: sailed there, and back by that place's own stop
const roundTrips = OLD ? null : async (tag) => {
  await ev(() => { game.hero.coins = 60; });
  const at = await ev(() => TT.toStop('desert_ferry'));
  const b = await ev(() => TT.board());
  check(`${tag} walked up to the desert's ferry stop, E reads its board (no menu): tickets from the deckhand`, at.kind === 'ftBoard' && !b.menu && b.said.some((l) => /FERRY ·.*deckhand/.test(l)), { at, b });
  const items = await ev(() => { const t = TT.talk('ft_hand'); const it = TT.items(); TT.leave(); return { t, it }; });
  check(`${tag} Marlo at the gangway sells a crossing: his menu offers at least one place, three kashes`, items.t.state === 'shop' && items.it.length > 0, items);
  for (const label of items.it) {
    const c0 = await ev(() => game.hero.coins);
    const out = await ev((label) => { TT.toStop('desert_ferry'); return TT.sail('desert_ferry', label); }, label);
    const there = await ev(() => { const G = game, region = G.room ? G.room.id : 'citadel', pts = Object.values(G.travel.points).filter((p) => p.region === region && p.mode === 'ferry');
      const best = pts.map((p) => ({ id: p.id, d: TT.near(p.id) })).sort((a, b) => a.d - b.d)[0]; return { region, best, state: G.state, coins: G.hero.coins }; });
    check(`${tag} the ferry to "${label}" (three kashes to Marlo): he lands there in play, by its ferry stop`, out.r === 'ok' && there.state === 'play' && there.region !== 'desert' && there.best && there.best.d < 12 && c0 - there.coins === 3, { out, there, c0 });
    if (!there.best) continue;
    const back = await ev((id) => { TT.toStop(id); const b = TT.board(); const lab = Object.values(game.travel.points).find((q) => q.id === 'desert_ferry'); const s = TT.sail(id, window.__t(lab.name)); return { b, s, d: TT.atLanding(), shown: TT.ferryShown(), coins: game.hero.coins, inv: game.flags.ft_desert || 0 }; }, there.best.id);
    check(`${tag} and from "${label}" a ticket back (board read, ticket bought, handed over): on the desert's quay at the landing, the ferry moored`, back.s.r === 'ok' && !back.b.menu && back.s.at.room === 'desert' && back.s.at.state === 'play' && back.d != null && back.d < 3 && back.shown && !back.inv, back);
  }
};
const roundTripsOld = async (tag) => {
  const at = await ev(() => TT.toStop('desert_ferry'));
  const items = at.kind === 'isleShuttle' ? await ev(() => { const it = TT.menu(); TT.leave(); return it; }) : [];
  check(`${tag} walked up to the desert's ferry stop, E opens the ferry's menu with at least one place`, at.kind === 'isleShuttle' && items.length > 0, { at, items });
  for (const label of items) {
    const out = await ev((label) => { TT.toStop('desert_ferry'); TT.menu(); const ok = TT.pick(label); const p = Object.values(game.travel.points).find((q) => game.travel && q.name && window.__t && window.__t(q.name) === label);
      return { ok, at: TT.here() }; }, label);
    // where he is now: the stop nearest him, in his region
    const there = await ev(() => { const G = game, region = G.room ? G.room.id : 'citadel', pts = Object.values(G.travel.points).filter((p) => p.region === region && p.mode === 'ferry');
      const best = pts.map((p) => ({ id: p.id, d: TT.near(p.id) })).sort((a, b) => a.d - b.d)[0]; return { region, best, state: G.state }; });
    check(`${tag} the ferry to "${label}": he lands there in play, by its ferry stop`, out.ok && there.state === 'play' && there.region !== 'desert' && there.best && there.best.d < 12, { out, there });
    if (!there.best) continue;
    const back = await ev((id) => { const s = TT.toStop(id); if (s.kind !== 'isleShuttle') return { s }; const items = TT.menu(); const lab = items.find((t) => /^Desert Island/.test(t)); if (!lab) { TT.leave(); return { s, items }; } const ok = TT.pick(lab); return { s, items, ok, at: TT.here(), d: TT.atLanding(), shown: TT.ferryShown() }; }, there.best.id);
    check(`${tag} and from "${label}" that stop's menu sails him back: on the desert's quay at the landing, the ferry moored`, back.ok && back.at.room === 'desert' && back.at.state === 'play' && back.d != null && back.d < 3 && back.shown, back);
  }
};

// ---------------------------------------------------------------- 1 chapter 4
await fromSave('base-07-dig.save.json');
await ev(async () => { window.__t = (await import('/src/game/i18n.js')).t; });
let r = await ev(() => ({ ch: game.flags.chapterKey, shown: TT.ferryShown() }));
check('1 chapter 4: the ferry moored at the desert\'s quay and shown', r.shown, r);
await (roundTrips || roundTripsOld)('1 chapter 4:');

// ---------------------------------------------------------------- 2 chapter 5: the stop says why
const ch5 = async (q) => { await fromSave('base-07-dig.save.json', q); return ev(() => { const G = game, f = G.flags;
  Object.assign(f, { c4_digOpen: true, c4_notebook: true, c4_seals3: true, c4_carving: true, c4_done: true }); G.story.nextChapter(); P.settle();
  for (let k = 0; k < 80 && G.state === 'dialog'; k++) { P.tap('KeyE', 0.12); G.step(0.2); } P.settle();
  const at = TT.toStop('desert_ferry'); TT.said.length = 0; P.tap('KeyE', 0.1); P.settle(3);
  const r = { ch: f.chapterKey, shown: TT.ferryShown(), at, said: [...TT.said], state: G.state, menu: !!document.querySelector('#shop .item') };
  for (let k = 0; k < 20 && G.state === 'dialog'; k++) { P.tap('KeyE', 0.12); G.step(0.2); } return r; }); };
r = await ch5('');
check('2 chapter 5: no ferry moored; E at the stop reads its chained gate (NO FERRY. ASK HESK.), no menu', r.ch === 'steam' && !r.shown && r.at.kind === 'ferryClosed' && r.said.some((s) => /NO FERRY/.test(s)) && !r.menu, r);
r = await ch5('&ferryclosed=old');
check('2 chapter 5, ?ferryclosed=old: the stop silent, as before', r.ch === 'steam' && r.at.kind !== 'ferryClosed' && !r.said.some((s) => /NO FERRY/.test(s)), r);

// ---------------------------------------------------------------- 3 chapter 13
await fromSave('base-13-desert.save.json');
await ev(async () => { window.__t = (await import('/src/game/i18n.js')).t; });
r = await ev(() => ({ ch: game.flags.chapterKey, shown: TT.ferryShown() }));
check('3 chapter 13: the ferry moored at the desert\'s quay and shown', r.shown, r);
await (roundTrips || roundTripsOld)('3 chapter 13:');

await browser.close();
done();

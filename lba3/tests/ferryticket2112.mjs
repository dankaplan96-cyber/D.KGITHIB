// FERRYTICKET-2112 (the owner, 21.12: "I want you to have to buy a real ticket with money and then go to the boat, as in
// the second game"; "why on Vesk's boat?"): the harbour ferry by ticket, played by INPUT (tests/lib/player.js: walks
// planned over the game's own collision, E, the menus' buttons, the pause menu's Save & quit):
//   1  chapter 4 (base-07-dig, on Desert Island): the quay's board reads where tickets are; Marlo at the gangway sells
//      the way back (three kashes) and the crossing's film plays: he lands on Citadel's quay
//   2  Citadel: the board sends him to the harbour office; Marlo sends him to Ines; Ines sells a ticket (three kashes,
//      the inventory shows it, its own icon and line); the board says it's good; Marlo takes it: Desert Island
//   3  short of kashes: Marlo on the far side lets him on ("Pay next time"); Ines gives a ticket on credit; the next
//      ticket paid settles what is owed
//   4  Save & quit at the stop with a ticket → Continue: the ticket kept, Marlo at the gangway, the crossing works
//   5  an old save carrying cabin tickets: as many Desert Island tickets; no cabin ticket on sale
//   6  chapter 5: no deckhand, the desert's chained gate as before; Ines: no sailings
//   7  chapter 8 (base-11, the evacuation): the office shut (its card), Marlo sells on Citadel: Principal Island, and back
//   8  the livery (only with src/game/ferrylivery.js, its own commit: the hull may be another agent's): no Project emblem
//      on Citadel's ferry, the line's mark and name board on her; the film's twin too
//   9  ?ferryticket=old: the stop's menu sails him as before, the Project's livery, the cabin ticket on sale
// SERVE=1 answers this checkout. Evidence: automated runtime only (SwiftShader). SHOTS=dir writes the pictures.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
let { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
const shot = async (n, cam = null) => { if (!SHOTS) return; await ev((c) => { const G = game; if (c) { G.camera.position.set(...c.e); G.camera.lookAt(...c.l); G.camera.updateMatrixWorld(); } else G.step(0.05); G.renderer.render(); }, cam); await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 80 }); };
const helpers = () => ev(() => {
  const G = game;
  if (!window.__saidHook) { window.__saidHook = true; window.__said = []; const s0 = G.say.bind(G); G.say = (n, l, ...a) => { window.__said.push(...[].concat(l).map(String)); return s0(n, l, ...a); }; }
  window.T = {
    said: () => { const s = window.__said.slice(); window.__said.length = 0; return s; },
    here: () => ({ room: G.room?.id ?? 'citadel', state: G.state, coins: G.hero.coins, x: +G.hero.pos.x.toFixed(2), z: +G.hero.pos.z.toFixed(2) }),
    f: () => Object.fromEntries(Object.entries(G.flags).filter(([k]) => k.startsWith('ft_') || k === 'sh_ticket')),
    menu: () => [...document.querySelectorAll('#shop .item')].map((b) => [b.querySelector('span')?.textContent, b.querySelector('b')?.textContent]),
    title: () => document.querySelector('#shop h2')?.textContent || null,
    pick: (label) => { const items = [...document.querySelectorAll('#shop .item')].map((b) => b.querySelector('span')?.textContent); const i = items.findIndex((t) => t && t.startsWith(label)); if (i < 0) return { r: 'no ' + label, items }; const r = P.menuPick(i); for (let k = 0; k < 60 && (G.trans || G.state !== 'play'); k++) { if (G.state === 'dialog') P.tap('KeyE', 0.12); else G.step(0.2); } P.settle(); return r; },
    leave: () => { document.querySelector('#shop .leave')?.click(); P.settle(5); },
    hand: () => { const n = P.npc('ft_hand'); return n ? { present: n.present, x: +n.pos.x.toFixed(2), z: +n.pos.z.toFixed(2) } : null; },
    stop: (id) => G.travel.points[id],
    near: (id) => { const p = G.travel.points[id], L = p.landing || p, h = G.hero.pos; return +Math.hypot(h.x - L.x, h.z - L.z).toFixed(2); },
    inv: () => G.inventory?.items?.().filter((i) => i.id.startsWith('ft_')).map((i) => ({ id: i.id, n: i.n, icon: i.icon, name: window.__t('it_' + i.id), line: window.__t('itd_' + i.id) })),
    // E at the stop's board, by the keys (walked to, faced): what it said, whether a menu opened
    board: (id) => { const p = G.travel.points[id]; T.said(); const r = P.use(p.x, p.z, { kind: 'ftBoard', near: Math.max(1.5, p.r - 1.2) }); const menu = G.state === 'shop'; P.settle(); return { r: r.r, kind: r.target?.kind ?? null, menu, said: T.said() }; },
    // talk to someone by the keys and stop at the menu (if one opens)
    talk: (id) => { T.said(); if (id === 'ines' && !P.npc('ines')?.present && G.story.fticket.officeOpen()) P.enter('ticket'); const r = P.talk(id); return { r: r.r, state: G.state, title: T.title(), menu: T.menu(), said: T.said() }; },
  };
});
const boot = async (fixture, q = '') => {
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save(fixture)); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(async () => { window.__t = (await import('/src/game/i18n.js')).t; window.__saidHook = false; P.settle(); });
  await helpers();
};
const has = (lines, re) => (lines || []).some((l) => re.test(l));

// ================================================================ 1 chapter 4, Desert Island: the way back bought from Marlo
await boot('base-07-dig.save.json');
let r = await ev(() => { const G = game; G.hero.coins = 12; const p = T.stop('desert_ferry'); if (G.room?.id !== 'desert') { G.enterRoom('desert', { ...p.landing }, true); P.settle(); } return { ...T.here(), hand: T.hand(), ch: G.flags.chapterKey }; });
check('1 chapter 4 on Desert Island: Marlo stands at the moored ferry', r.ch === 'dig' && r.room === 'desert' && r.hand?.present, r);
r = await ev(() => T.board('desert_ferry'));
check('1 the quay\'s board (WALK, E): E on the board itself (its prompt Read)', r.r === 'used' && r.kind === 'ftBoard', r);
check('1 the board names Citadel and the deckhand, and opens no menu', has(r.said, /FERRY · Citadel Island: the harbour\. Tickets, three kashes, from the deckhand/) && !r.menu && (await ev(() => game.room?.id)) === 'desert', r);
r = await ev(() => T.talk('ft_hand'));
check('1 Marlo (WALK, E): "Crossing? Three kashes", then his menu: Citadel, 3 kashes', has(r.said, /Three kashes\. I sell them here/) && r.state === 'shop' && r.title === 'A ticket: where to?' && r.menu.length === 1 && /^Citadel/.test(r.menu[0][0]) && r.menu[0][1] === '3 kashes', r);
await shot('gangway-desert');
r = await ev(() => { const c0 = game.hero.coins; const p = T.pick('Citadel'); return { p, ...T.here(), paid: c0 - game.hero.coins, said: T.said(), near: T.near('citadel_ferry'), f: T.f() }; });
check('1 picked: three kashes paid, "Welcome aboard", he lands on Citadel\'s quay in play', r.paid === 3 && has(r.said, /Welcome aboard/) && r.room === 'citadel' && r.state === 'play' && r.near < 3, r);

// ================================================================ 2 Citadel: the office, the ticket, the gangway
r = await ev(() => ({ hand: T.hand(), stop: [T.stop('citadel_ferry').x, T.stop('citadel_ferry').z] }));
check('2 Citadel: Marlo at the ferry\'s gangway, on the pier', r.hand?.present, r);
await shot('gangway', (await ev(() => { const n = P.npc('ft_hand'), g = game.world.ferry.gangway; return { e: [n.pos.x + 4.2, n.pos.y + 2.6, n.pos.z - 3.6], l: [(n.pos.x + g.x) / 2, n.pos.y + 1.0, (n.pos.z + g.z) / 2] }; })));
r = await ev(() => T.board('citadel_ferry'));
check('2 the harbour\'s board (WALK, E): Desert Island, tickets at the harbour office; no menu', has(r.said, /FERRY · Desert Island: the quay\. Tickets, three kashes, at the harbour office on the quay/) && !r.menu && (await ev(() => game.room?.id ?? 'citadel')) === 'citadel', r);
// (the picture: the board's line on screen, E pressed again at the board, then read on)
if (SHOTS) { await ev(() => { const p = T.stop('citadel_ferry'); P.face(p.x, p.z); P.tap('KeyE', 0.1); for (let k = 0; k < 40 && game.state === 'dialog'; k++) game.step(0.1); }); await shot('board'); await ev(() => { P.settle(); T.said(); }); }
r = await ev(() => { const t = T.talk('ft_hand'); return { ...t, here: T.here() }; });
check('2 Marlo without a ticket: "No ticket, no crossing. Ines sells them at the harbour office."; he stays on Citadel', has(r.said, /No ticket, no crossing\. Ines sells them at the harbour office/) && r.state === 'play' && r.here.room === 'citadel', r);
r = await ev(() => { game.hero.coins = 10; return T.talk('ines'); });
check('2 Ines in the ticket office (WALK in, E): her word, then her menu: Desert Island, 3 kashes', r.state === 'shop' && r.title === 'Ferry tickets: where to?' && r.menu.length === 1 && /^Desert Island/.test(r.menu[0][0]) && r.menu[0][1] === '3 kashes' && has(r.said, /Three kashes a crossing\. Where to\?/), r);
await shot('office');
r = await ev(() => { const c0 = game.hero.coins; const p = T.pick('Desert'); return { p, paid: c0 - game.hero.coins, said: T.said(), f: T.f(), inv: T.inv(), room: game.room?.id }; });
check('2 bought: three kashes, "Give it to the deckhand at the gangway", one ticket carried', r.paid === 3 && has(r.said, /Give it to the deckhand/) && r.f.ft_desert === 1 && r.room === 'ticket', r);
check('2 the inventory: "Ferry Ticket: Desert Island", its own icon and its own line', r.inv?.length === 1 && r.inv[0].icon === 'fticket' && r.inv[0].name === 'Ferry Ticket: Desert Island' && /deckhand at the gangway/.test(r.inv[0].line), r.inv);
r = await ev(() => T.board('citadel_ferry'));
check('2 out again (WALK), the board: "Your ticket\'s good: board at the gangway."', has(r.said, /Your ticket's good: board at the gangway/) && !r.menu, r);
r = await ev(() => { const c0 = game.hero.coins; const t = T.talk('ft_hand'); for (let k = 0; k < 80 && (game.trans || game.state !== 'play'); k++) { if (game.state === 'dialog') P.tap('KeyE', 0.12); else game.step(0.2); } P.settle(); return { t, paid: c0 - game.hero.coins, ...T.here(), f: T.f(), near: T.near('desert_ferry') }; });
check('2 Marlo takes the ticket ("Ticket? Thanks. Mind the gap."), no kashes, and he lands on Desert Island\'s quay', has(r.t.said, /Ticket\? Thanks\. Mind the gap/) && r.paid === 0 && !r.f.ft_desert && r.room === 'desert' && r.state === 'play' && r.near < 3, r);

// ================================================================ 3 short of kashes: never stranded
r = await ev(() => { game.hero.coins = 1; const t = T.talk('ft_hand'); const p = T.pick('Citadel'); return { t, p, said: T.said(), ...T.here(), f: T.f() }; });
check('3 on the far side with one kash: Marlo\'s "Short? Pay next time. Hop on.", he lands on Citadel, one crossing owed', has(r.said, /Short\? Pay next time\. Hop on\./) && r.room === 'citadel' && r.state === 'play' && r.coins === 1 && r.f.ft_owe === 1, r);
r = await ev(() => { const t = T.talk('ines'); const p = T.pick('Desert'); return { t, p, said: T.said(), coins: game.hero.coins, f: T.f() }; });
check('3 Ines with one kash: "Three kashes, and you\'re short. Take it anyway. Pay me next time." A ticket, two crossings owed', has(r.said, /you're short\. Take it anyway/) && r.f.ft_desert === 1 && r.f.ft_owe === 2 && r.coins === 1, r);
r = await ev(() => { game.hero.coins = 20; const t = T.talk('ines'); const p = T.pick('Desert'); return { t, p, said: T.said(), coins: game.hero.coins, f: T.f() }; });
check('3 with twenty kashes: the ticket and both owed crossings paid (nine kashes), "We\'re square."', has(r.said, /We're square/) && r.coins === 11 && !r.f.ft_owe && r.f.ft_desert === 2, r);

// ================================================================ 4 Save & quit at the stop → Continue
await ev(() => { const p = game.travel.points.citadel_ferry; game.exitRoom({ x: p.x + 1.5, z: p.z, a: -Math.PI / 2 }, true); P.settle(); P.release(); P.tap('Escape', 0.1); });
{ const reloaded = page.waitForEvent('load', { timeout: 900000 }); await page.click('#pause [data-act="quit"]', { timeout: 60000, noWaitAfter: true }); await reloaded; }
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 900000 });
await ev(() => { game.testFreeze = true; }); await page.addScriptTag({ path: HARNESS }); await menu(page, 'continue');
await ev(async () => { window.__t = (await import('/src/game/i18n.js')).t; window.__saidHook = false; for (let i = 0; i < 20; i++) game.step(0.05); P.settle(); });
await helpers();
r = await ev(() => ({ ...T.here(), f: T.f(), hand: T.hand(), near: +Math.hypot(game.hero.pos.x - T.stop('citadel_ferry').x, game.hero.pos.z - T.stop('citadel_ferry').z).toFixed(2) }));
check('4 Continue: at the stop, two tickets kept, Marlo at the gangway', r.room === 'citadel' && r.f.ft_desert === 2 && r.hand?.present && r.near < 4, r);
r = await ev(() => { const t = T.talk('ft_hand'); for (let k = 0; k < 80 && (game.trans || game.state !== 'play'); k++) { if (game.state === 'dialog') P.tap('KeyE', 0.12); else game.step(0.2); } P.settle(); return { t, ...T.here(), f: T.f() }; });
check('4 after the load the ticket still takes him: Desert Island, one ticket left', r.room === 'desert' && r.state === 'play' && r.f.ft_desert === 1, r);

// ================================================================ 5 an old save with cabin tickets
{
  const raw = JSON.parse(save('base-13-desert.save.json')); raw.flags.sh_ticket = 2; delete raw.flags.ft_desert;
  await open(page, '?nocine'); await ev((v) => localStorage.setItem('lba3_save_v1', v), JSON.stringify(raw)); await open(page, '?nocine'); await menu(page, 'continue');
  await ev(async () => { window.__t = (await import('/src/game/i18n.js')).t; window.__saidHook = false; P.settle(); }); await helpers();
  r = await ev(() => ({ f: T.f(), inv: T.inv(), stock: game.story.shops.stock('ticket').map((i) => i.id), ch: game.flags.chapterKey }));
  check('5 an old save carrying two cabin tickets (chapter 13): two Desert Island ferry tickets, no cabin ticket on sale', r.f.ft_desert === 2 && !r.f.sh_ticket && !r.stock.includes('ticket') && r.inv?.[0]?.id === 'ft_desert', r);
}

// ================================================================ 6 chapter 5: no ferry, no deckhand
r = await ev(() => { const G = game, f = G.flags; Object.assign(f, { c4_digOpen: true, c4_notebook: true, c4_seals3: true, c4_carving: true, c4_done: true }); return null; });
await boot('base-07-dig.save.json');
r = await ev(() => { const G = game, f = G.flags; Object.assign(f, { c4_digOpen: true, c4_notebook: true, c4_seals3: true, c4_carving: true, c4_done: true }); G.story.nextChapter(); P.settle();
  for (let k = 0; k < 80 && G.state === 'dialog'; k++) { P.tap('KeyE', 0.12); G.step(0.2); } P.settle();
  const p = T.stop('desert_ferry'); if (G.room?.id !== 'desert') { G.enterRoom('desert', { ...p.landing }, true); P.settle(); }
  T.said(); const u = P.use(p.x, p.z, { kind: 'ferryClosed', near: Math.max(1.5, p.r - 1.2) }); P.settle();
  return { ch: f.chapterKey, hand: T.hand(), u: u.r, said: T.said() }; });
check('6 chapter 5 on Desert Island: no deckhand; the stop reads its chained gate (NO FERRY. ASK HESK.)', r.ch === 'steam' && !r.hand?.present && has(r.said, /NO FERRY\. ASK HESK/), r);
r = await ev(() => { const G = game, p = T.stop('citadel_ferry'); G.exitRoom({ x: p.x + 2, z: p.z, a: -Math.PI / 2 }, true); P.settle(); const t = T.talk('ines'); return { t, hand: T.hand() }; });
check('6 chapter 5 on Citadel: no deckhand; Ines: "No sailings today. I sell the tickets, not the boats." and no menu', !r.hand?.present && has(r.t.said, /No sailings today/) && r.t.state === 'play', r);

// ================================================================ 7 chapter 8: the office shut, Marlo sells on Citadel; Principal Island
await boot('base-11-town.save.json');
r = await ev(() => { const G = game; G.hero.coins = 12; const p = T.stop('citadel_ferry'); if (G.room) { G.exitRoom({ x: p.x + 2, z: p.z, a: -Math.PI / 2 }, true); P.settle(); } return { ch: G.flags.chapterKey, hand: T.hand(), b: T.board('citadel_ferry') }; });
check('7 chapter 8 (the evacuation): the board sends him to the deckhand (the office is shut); Marlo at the gangway', r.ch === 'evacuation' && r.hand?.present && has(r.b.said, /from the deckhand at the gangway/) && /Principal Island/.test(r.b.said.join(' ')), r);
r = await ev(() => T.talk('ft_hand'));
check('7 Marlo sells on Citadel: Desert Island and Principal Island, 3 kashes each', r.state === 'shop' && r.menu.length === 2 && r.menu.some((m) => /^Principal Island/.test(m[0])) && r.menu.every((m) => m[1] === '3 kashes'), r);
r = await ev(() => { const c0 = game.hero.coins; const p = T.pick('Principal'); return { p, paid: c0 - game.hero.coins, ...T.here(), hand: T.hand(), near: T.near('p68_pier') }; });
check('7 to Principal Island: three kashes, he lands on Port-Belooga\'s pier in play, Marlo at the ferry there', r.paid === 3 && r.room === 'p68' && r.state === 'play' && r.near < 3 && r.hand?.present, r);
await shot('gangway-p68', (await ev(() => { const n = P.npc('ft_hand'); return { e: [n.pos.x + 3.2, n.pos.y + 2.0, n.pos.z - 3.0], l: [n.pos.x, n.pos.y + 1.1, n.pos.z] }; })));
r = await ev(() => { const b = T.board('p68_pier'); const t = T.talk('ft_hand'); const p = T.pick('Citadel'); return { b, t, p, said: T.said(), ...T.here() }; });
check('7 back from Port-Belooga: its board (from the deckhand), Marlo sells the way back, he lands on Citadel', has(r.b.said, /from the deckhand/) && r.t.state === 'shop' && r.room === 'citadel' && r.state === 'play', r);
r = await ev(() => { const e = P.enter('ticket'); const t = T.talk('ines'); const n = P.npc('ines'); const u = n?.present ? null : (() => { const R = game.regions?.built('ticket'); const sp = R && Object.values(R.npcSpots || {})[0]; if (!sp) return 'no spot'; T.said(); P.use(sp.x, sp.z, { kind: 'sh_note', near: 1.6 }); P.settle(); return T.said(); })(); return { e: e.r, t, u, room: game.room?.id }; });
check('7 the ticket office in the evacuation: Ines away, the card on the till sends him to the deckhand', Array.isArray(r.u) && has(r.u, /FERRY TICKETS FROM THE DECKHAND/), r);

// ================================================================ 8 the livery (new: the line's own; no Project emblem)
const livery = () => ev(() => {
  const G = game, proj = (m) => !!m?.emissive && m.emissive.getHexString() === '3fe6ff';
  const scan = (g) => { let project = 0, line = 0, board = 0; g?.traverse((o) => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (proj(m)) project++; if (m?.map?.image?.width === 128 && m.alphaTest === 0.4) line++; if (m?.map?.image?.width === 512 && m.map.image.height === 96) board++; } }); return { project, line, board, vis: !!g?.visible }; };
  G.regions?.ensure?.('desert', 'test'); G.regions?.ensure?.('p68', 'test');
  return { cit: scan(G.world.ferry?.group), des: scan(G.regions.built('desert')?.ferry?.group), p68: scan(G.regions.built('p68')?.ferry?.group) };
});
const LIV = fs.existsSync(new URL('../src/game/ferrylivery.js', import.meta.url));
if (!LIV) console.log('INFO 8 no ferrylivery.js in this build: the livery is not checked (the ferry model is the berth\'s own)');
if (LIV) {
r = await livery();
check('8 Citadel\'s ferry: no Project emblem; the line\'s mark and the CITADEL FERRY boards on her', r.cit.project === 0 && r.cit.line >= 1 && r.cit.board >= 1, r);   // (counted per mesh: the island's merge folds the two sides into one)
// the film's twin carries it: a crossing with the films on, looked at while she leaves
r = await ev(() => { const G = game, F = G.travel.films; F.on = true; const p = T.stop('citadel_ferry'); if (G.room) { G.exitRoom({ x: p.x + 2, z: p.z, a: -Math.PI / 2 }, true); P.settle(); } G.hero.coins = 10;
  const b = P.ferryTicket('citadel_ferry', 'desert_ferry', { settle: false });   // (the film left running: looked at below)
  let seen = null; for (let k = 0; k < 30 && !seen; k++) { G.step(0.1); G.scene.traverse((o) => { if (seen || !o.isMesh || o === null) return; const m = o.material; if (m?.map?.image?.width === 512 && m.map.image.height === 96) { let q = o; while (q.parent && q.parent !== G.scene) q = q.parent; if (q !== G.world.ferry.group && q !== G.world.root) seen = true; } }); }
  return { b: b.r, film: !!G.cine, seen }; });
await shot('film');
check('8 the crossing\'s film flies her twin in the line\'s paint (its name board in the scene)', r.seen === true, r);
await ev(() => { const G = game; for (let k = 0; k < 120 && (G.cine || G.trans || G.state !== 'play'); k++) { G.step(0.2); if (G.state === 'dialog') P.tap('KeyE', 0.12); } G.travel.films.on = false; P.settle(); });
}

// ================================================================ 9 ?ferryticket=old: the menu as before
await boot('base-07-dig.save.json', '&ferryticket=old');
r = await ev(() => { const G = game, p = T.stop('desert_ferry'); if (G.room?.id !== 'desert') { G.enterRoom('desert', { ...p.landing }, true); P.settle(); }
  const u = P.use(p.x, p.z, { kind: 'isleShuttle', near: Math.max(1.5, p.r - 1.2) }); return { u: u.r, title: T.title(), menu: T.menu(), hand: T.hand() }; });
check('9 ?ferryticket=old: no deckhand; E at the stop opens "Ferry: where to?" with Citadel', !r.hand && r.title === 'Ferry: where to?' && r.menu.some((m) => /^Citadel/.test(m[0])), r);
r = await ev(() => { const p = T.pick('Citadel'); return { p, ...T.here() }; });
check('9 ?ferryticket=old: picked, he lands on Citadel, no kashes asked', r.room === 'citadel' && r.state === 'play', r);
r = await livery();
check('9 ?ferryticket=old: the Project\'s livery on Citadel\'s ferry (its emblem), no line\'s board', r.cit.project >= 1 && r.cit.board === 0, r);
r = await ev(() => ({ stock: game.story.shops.stock('ticket').map((i) => i.id) }));
check('9 ?ferryticket=old: the cabin ticket on sale at the office', r.stock.includes('ticket'), r);

await browser.close();
done();

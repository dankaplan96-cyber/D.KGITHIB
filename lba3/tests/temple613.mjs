// TEMPLE-613 (src/game/story/temple613.js; docs/lba-maturity/TEMPLE-613.md): the sealed door in the Temple of the Dark
// Monk on Celebration, its four fragments and what is behind it; then a save and a reload; then `?temple613=old`.
//   - from a chapter-12 save of the campaign fixtures (base-12: an OLD save, no t6_ flag in it);
//   - ISO (logged): the rooms and islands are built behind their loading card and entered with the room switch (the
//     shuttle, the ferry and the ship have their own suites); the gust is taken out of his hand and given back to
//     try the cave's gate both ways. Walking, turning, the action key, the ball's throw, the weapon cycle and the
//     gust's cast are by input (tests/lib/player.js).
//   - captures: captures/temple613/ (door shut, two sockets lit, open).
// QS=<query> appended. ONLY=new|old. Evidence wording: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(HERE, 'fixtures/campaign');
const QS = process.env.QS || '', ONLY = process.env.ONLY || '';
const { check, done } = checker({ info: 'always' });
const fx = (f) => JSON.parse(fs.readFileSync(path.join(FIX, f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const OUT = 'captures/temple613/';
fs.mkdirSync(OUT, { recursive: true });
const iso = (s) => console.log('ISO  ' + s);

async function boot(old, save) {
  const { browser, page } = await launch({ width: 960, height: 540, scale: 1 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (old ? '&temple613=old' : '') + QS);
  if (save) await ev((v) => localStorage.setItem('lba3_save_v1', v), save);
  await cont(ev);
  return { browser, page, ev };
}
const cont = (ev) => ev(async () => {
  const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
  while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
  G.testFreeze = true; P.settle();
  window.__said = []; const say0 = G.say.bind(G);
  G.say = (name, text, ...r) => { for (const l of [].concat(text)) window.__said.push({ name, text: l }); return say0(name, text, ...r); };
  window.__found = []; { const f0 = G.found.bind(G), s0 = G.setState.bind(G); let last = null; G.found = (id, ...r) => { last = id; return f0(id, ...r); }; G.setState = (st, ...r) => { if (st === 'found') window.__found.push(last); return s0(st, ...r); }; }
  const T = (await import('/src/game/i18n.js')).t; window.tt = T;
  window.X = {
    // the found box: read on with E until it shows, then close it with E (as a player does)
    // the found box since the last ask: it was on screen (the game's state 'found') for the item named; play again after it
    found() { P.settle(); const r = window.__found.splice(0).join(); return G.state === 'play' ? r : 'state:' + G.state; },
    said(n0) { return window.__said.slice(n0).map((s) => s.text); },
    narr(n0) { return window.__said.slice(n0).every((s) => s.name === ''); },
    // into a room behind its loading card (ISO), on a spot
    async enter(build, room, at) { G.testFreeze = false; await G.buildAreas(build); G.testFreeze = true; const R = G.rooms[room]; if (!R) return 'no room ' + room; G.enterRoom(room, at || R.spawn, true, true); for (let i = 0; i < 20; i++) G.step(0.05); G.doorCool = 1e9; return G.room?.id; },
    t6() { const f = G.flags, o = {}; for (const k of Object.keys(f)) if (k.startsWith('t6_')) o[k] = f[k]; return o; },
    items() { return G.story.items().filter((i) => i.id.startsWith('t6_')).map((i) => i.id + (i.n ? '×' + i.n : '')); },
    journal() { const s = G.story.journal().find((j) => j.title === T('t6_title')); return s ? s.lines.map((l) => (l.done ? '+' : '-') + l.key) : null; },
    door() { const S = G.rooms.celtemple && (G.story.t613.discs || []), D = window.__TEMPLE.sealDoor; return { open: D.open, t: +D.t.toFixed(2), lit: (S || []).map((d) => +d.visible) }; },
    // use a thing of ours by input: walk up, face it, E; what the prompt was, what was said
    use(x, z, kind, o = {}) { const n0 = window.__said.length; const r = P.use(x, z, { kind, near: o.near ?? 1.0, ...o }); return { r: r.r, kind: r.target?.kind ?? null, label: r.target?.label ?? null, said: X.said(n0), narr: X.narr(n0), state: G.state }; },
  };
  window.__TEMPLE = (await import('/src/game/celtemple.js')).TEMPLE;
  return { chapter: G.story.cur?.key, wind: !!G.hero.arms.wind, t6: X.t6() };
});
const shot = async (page, ev, n) => { await ev(() => { game.step(0.05); game.renderer.render(); }); await page.screenshot({ path: OUT + n, timeout: 180000 }); };

if (ONLY !== 'old') {
  const { browser, page, ev } = await boot(false, fx('base-12'));
  // a capture of a piece where it lies, he beside it (ISO: put there; the checks below walk)
  const peek = async (name, room, build, prop) => {
    const ok = await ev(async ({ room, build, prop }) => {
      const G = game; G.testFreeze = false; await G.buildAreas(build); G.testFreeze = true;
      const p = G.story.t613.props[prop]; if (!p) return false;
      const q = p.stand || p.look || p;
      G.enterRoom(room, { x: q.x, z: q.z }, true, true); for (let i = 0; i < 20; i++) G.step(0.05); G.doorCool = 1e9;
      // (beside the piece, across the camera's line to it, so he does not stand in front of it)
      const h = G.hero, m = p.mesh.position, c = G.camera.position, dx = m.x - c.x, dz = m.z - c.z, l = Math.hypot(dx, dz) || 1;
      if (!p.look && !p.stand) { const x = m.x - dz / l * 1.1, z = m.z + dx / l * 1.1; h.pos.set(x, G.physics.groundAt(x, z, h.pos.y + 1), z); }
      h.angle = Math.atan2(m.x - h.pos.x, m.z - h.pos.z); for (let i = 0; i < 80; i++) G.step(0.05);
      return true;
    }, { room, build, prop });
    if (ok) await shot(page, ev, name);
  };
  const st = await ev(() => ({ chapter: game.story.cur?.key, wind: !!game.hero.arms.wind, t6: X.t6(), on: game.story.t613.on }));
  check('an old save (base-12) loads; it has no t6_ flag', st.on && Object.keys(st.t6).length === 0, st);

  // ================================================================ the hall: the door shut, the panels, the lectern
  iso('the temple built behind its card and entered by the room switch (the shuttle to Celebration: its own suite)');
  const e0 = await ev(async () => { const r = await X.enter(['celtemple'], 'celtemple'); const D = __TEMPLE.sealDoor; return { room: r, door: X.door(), built: !!game.rooms.celtemple._t6, sockets: D.sockets?.length }; });
  check('the temple: the sealed door is SHUT (from the flags of an old save), no socket lit', e0.room === 'celtemple' && e0.built && e0.door.open === false && e0.door.t === 0 && e0.door.lit.join('') === '0000' && e0.sockets === 4, e0);
  const d0 = await ev(() => { const D = __TEMPLE.sealDoor; const u = X.use(D.x, D.z, 't6_door'); const h = game.hero; return { ...u, hx: +(h.pos.x - D.x).toFixed(2), want: tt('t6_door_shut') }; });
  await shot(page, ev, '01-door-shut.png');
  check('the door tried (WALK, USE): prompt "Open", one read, it stays shut, he cannot pass it', d0.kind === 't6_door' && d0.label === 'p_door' && d0.said.length === 1 && d0.said[0] === d0.want && d0.narr && d0.state === 'play' && d0.hx > -0.45, d0);
  const m0 = await ev(() => __TEMPLE.murals.map((m, i) => ({ ...X.use(m.x, m.z + 0.9, 't6_mural'), want: tt('t6_mural_' + (i + 1)) })));
  m0.forEach((m, i) => check(`panel ${i + 1} (WALK, USE): its line of the prophecy`, m.kind === 't6_mural' && m.said.length === 1 && m.said[0] === m.want && m.narr && m.state === 'play', m));
  const fr = await ev(() => { const F = __TEMPLE.frieze, h = game.hero; h.pos.set(F.look.x, 0, F.z + 0.1); h.angle = Math.PI; game.step(0.1); return { kind: P.target()?.kind }; });
  check('close to the wall the Wannies\' carving still answers (story/liftbelow.js)', fr.kind === 'zo_murals', fr);
  const j0 = await ev(() => X.journal());
  const l0 = await ev(() => { const L = __TEMPLE.lectern; const u = X.use(L.x, L.z, 't6_lectern'); return { ...u, want: ['t6_lectern_1', 't6_lectern_2', 't6_lectern_watch', 't6_lectern_hotel', 't6_lectern_hall', 't6_lectern_cave'].map((k) => tt(k)), journal: X.journal(), obj: document.querySelector('#objective')?.textContent || '', stars: game.story.markers().filter((m) => m.kind === 'star').length }; });
  check('the lectern (WALK, USE): what the door keeps, the seal in four, a hint for each piece', l0.kind === 't6_lectern' && l0.label === 'p_read' && JSON.stringify(l0.said) === JSON.stringify(l0.want) && l0.narr, l0);
  check('the journal: no section before the lectern, "The Sealed Door" after it, nothing done; no objective line of ours', j0 === null && l0.journal?.length === 5 && l0.journal.every((l) => l[0] === '-') && !/fragment|sealed/i.test(l0.obj), { j0, j: l0.journal, obj: l0.obj });

  // ================================================================ the Old Watch: under the fallen dome
  iso('the Old Watch built and entered beside the dome (the shuttle: its own suite)');
  await peek('10-watch-piece.png', 'isle_oldwatch', ['isle_oldwatch'], 'watch');
  const w0 = await ev(async () => {
    const G = game; G.testFreeze = false; await G.buildAreas(['isle_oldwatch']); G.testFreeze = true;
    const W = G.story.t613.props.watch; if (!W) return { err: 'no prop' };
    G.enterRoom('isle_oldwatch', { x: W.stand.x + Math.sin(W.stand.a) * 2.5, z: W.stand.z + Math.cos(W.stand.a) * 2.5 }, true, true); for (let i = 0; i < 20; i++) G.step(0.05); G.doorCool = 1e9;
    const vis0 = W.mesh.visible; const u = X.use(W.x, W.z, 't6_frag', { near: 1.3 }); const fd = X.found();
    return { ...u, fd, spot: { score: W.stand.score, a: +W.stand.a.toFixed(2), y: +W.stand.y.toFixed(2) }, vis0, vis1: W.mesh.visible, t6: X.t6(), items: X.items(), want: tt('t6_watch_find'), after: G.state, again: P.target()?.kind ?? null };
  });
  check('the Old Watch (WALK, USE): the piece under the dome\'s lip is found; the found box; in the inventory; gone from the grass', !w0.err && w0.kind === 't6_frag' && w0.label === 'p_search' && w0.said[0] === w0.want && w0.fd === 't6_frag' && w0.t6.t6_f_watch === true && w0.items.join() === 't6_frag' && w0.vis0 && !w0.vis1 && w0.after === 'play' && w0.again !== 't6_frag', w0);

  // ================================================================ the hotel: the ball knocks it off the shelf
  iso('the Imperial Hotel\'s lobby built and entered at its door');
  await peek('11-hotel-shelf.png', 'otrhotel', ['otrhotel'], 'hotel');
  const h0 = await ev(async () => {
    const G = game, r = await X.enter(['otrhotel'], 'otrhotel'); const H = G.story.t613.props.hotel; if (!H) return { err: 'no prop', r };
    G.hero.hasBall = true;
    const look = X.use(H.look.x, H.look.z, 't6_shelf', { near: 0.8 });
    // a missed throw: away from the shelf
    const h = G.hero; P.throwAt(h.pos.x, h.pos.z + 6); P.settle();
    const miss = { drop: !!G.flags.t6_hotel_drop, tgt: !!G.story.t613._hotelT?.done };
    return { r, look, want: tt('t6_hotel_look'), miss, y: +H.shelf.y.toFixed(2), fy: +H.look.y.toFixed(2), land: +H.land.y.toFixed(2) };
  });
  check('the hotel (WALK, USE): the piece on the top shelf is read (lost property), not taken; a missed throw changes nothing', !h0.err && h0.look.kind === 't6_shelf' && h0.look.said[0] === h0.want && !h0.miss.drop && !h0.miss.tgt, h0);
  const h1 = await ev(() => {
    const G = game, H = G.story.t613.props.hotel, n0 = __said.length;
    let hit = false; for (let k = 0; k < 4 && !hit; k++) { P.go(H.look.x, H.look.z + k * 0.4, { tol: 0.5 }); P.throwAt(H.shelf.x, H.shelf.z); hit = !!G.flags.t6_hotel_drop; }
    for (let i = 0; i < 30 && (G.story.t613.drop || G.story.t613._line); i++) G.step(0.1);
    P.settle();
    const m = H.mesh.position;
    return { hit, said: X.said(n0), want: tt('t6_hotel_knock'), on: [+(m.x - H.land.x).toFixed(2), +(m.y - H.land.y).toFixed(2), +(m.z - H.land.z).toFixed(2)], tgt: G.story.t613._hotelT.done, t6: X.t6() };
  });
  check('the hotel (THROW): the ball knocks the piece off the shelf; it lies on the floor; the read', h1.hit && h1.said.includes(h1.want) && Math.abs(h1.on[0]) < 0.05 && Math.abs(h1.on[1]) < 0.1 && h1.tgt && h1.t6.t6_hotel_drop === true && !h1.t6.t6_f_hotel, h1);
  iso('he leaves the lobby with the piece on the floor and comes back (the room switch)');
  const h2 = await ev(async () => {
    const G = game; await X.enter(['celtemple'], 'celtemple'); await X.enter(['otrhotel'], 'otrhotel');
    const H = G.story.t613.props.hotel, m = H.mesh.position, lying = Math.abs(m.x - H.land.x) < 0.05 && m.visible !== false;
    const u = X.use(H.land.x, H.land.z, 't6_frag', { near: 1.0 }); const fd = X.found();
    return { lying, ...u, fd, want: tt('t6_hotel_take'), t6: X.t6(), items: X.items(), vis: H.mesh.visible };
  });
  check('the hotel, left and come back to: the piece still lies there; taken (WALK, USE): two in the inventory', h2.lying && h2.kind === 't6_frag' && h2.label === 'p_take' && h2.said[0] === h2.want && h2.fd === 't6_frag' && h2.t6.t6_f_hotel === true && !('t6_hotel_drop' in h2.t6) && h2.items.join() === 't6_frag×2' && !h2.vis, h2);

  // ================================================================ the door with two
  const d1 = await ev(async () => {
    await X.enter(['celtemple'], 'celtemple'); const D = __TEMPLE.sealDoor;
    const tg = (() => { const h = game.hero; h.pos.set(D.x + 0.5, game.physics.groundAt(D.x + 0.5, D.z, 2), D.z); h.angle = -Math.PI / 2; game.step(0.1); return P.target(); })();
    const u = X.use(D.x, D.z, 't6_door'); for (let i = 0; i < 20; i++) game.step(0.1);
    return { pre: tg?.label, ...u, want: tt('t6_door_set', { n: 2 }), door: X.door(), items: X.items(), journal: X.journal() };
  });
  await shot(page, ev, '02-two-sockets.png');
  check('the door with two pieces (USE): prompt "Set the fragment"; both set in one press; two sockets glow; still shut; none left in the pockets', d1.pre === 't6_p_set' && d1.kind === 't6_door' && d1.said[0] === d1.want && d1.door.lit.join('') === '1100' && d1.door.open === false && d1.items.length === 0, d1);
  const d1b = await ev(() => { const D = __TEMPLE.sealDoor; return { ...X.use(D.x, D.z, 't6_door'), want: tt('t6_door_wait', { n: 2 }), door: X.door() }; });
  check('the door again with nothing in hand: two sockets still empty, it says so', d1b.label === 'p_door' && d1b.said[0] === d1b.want && d1b.door.open === false, d1b);
  const l1 = await ev(() => { const L = __TEMPLE.lectern; return { ...X.use(L.x, L.z, 't6_lectern'), want: ['t6_lectern_2', 't6_lectern_hall', 't6_lectern_cave'].map((k) => tt(k)) }; });
  check('the lectern again: only the two pieces still missing are hinted', JSON.stringify(l1.said) === JSON.stringify(l1.want), l1);

  // ================================================================ the monastery's hall
  iso('the Hamalayi monastery\'s hall built and entered at its door (the ship and the lift: their own suites)');
  await peek('12-hall-piece.png', 'ham_hall', ['ham_hall'], 'hall');
  const a0 = await ev(async () => {
    const G = game, r = await X.enter(['ham_hall'], 'ham_hall'); const A = G.story.t613.props.hall; if (!A) return { err: 'no prop', r };
    const u = X.use(A.x, A.z + 0.5, 't6_frag', { near: 0.9 }); const fd = X.found();
    return { r, ...u, fd, want: tt('t6_hall_find'), t6: X.t6(), items: X.items(), vis: A.mesh.visible };
  });
  check('the hall (WALK, USE): the piece at the end of the altar step, with the monk\'s tag', !a0.err && a0.kind === 't6_frag' && a0.said[0] === a0.want && a0.fd === 't6_frag' && a0.t6.t6_f_hall === true && a0.items.join() === 't6_frag' && !a0.vis, a0);

  // ================================================================ Tralu's cave: refused without the gust, then blown clear
  iso('Tralu\'s cave built and entered at its door; the gust taken out of his hands first (as before chapter 10)');
  await peek('13-cave-dust.png', 'tralucave', ['tralucave'], 'cave');
  const c0 = await ev(async () => {
    const G = game, h = G.hero, r = await X.enter(['tralucave'], 'tralucave'); const C = G.story.t613.props.cave; if (!C) return { err: 'no prop', r };
    window.__hadWind = !!h.arms.wind; h.arms.wind = false; if (h.combat.weapon === 'wind') h.combat.equip('ball');
    const u = X.use(C.x, C.z, 't6_dust', { near: 1.0 });
    // E again and again: nothing but the look
    const u2 = X.use(C.x, C.z, 't6_dust', { near: 1.0 });
    return { r, hadWind: __hadWind, ...u, again: u2.said, want: tt('t6_cave_look0'), t6: X.t6(), dust: C.dust.visible, piece: C.mesh.visible, y: +h.pos.y.toFixed(2), site: !!G.wind?.site('t6_cave') };
  });
  check('the cave WITHOUT the gust (WALK, USE): the hollow is looked at, the piece is refused however often he tries; the dust lies', !c0.err && c0.kind === 't6_dust' && c0.label === 'p_look' && c0.said[0] === c0.want && c0.again[0] === c0.want && !c0.t6.t6_f_cave && !c0.t6.t6_cave_clear && c0.dust && !c0.piece && c0.site, c0);
  iso('the gust given (chapter 10\'s spell; SPELLS-613 has its own suite), cycled into his hand by input, cast by input');
  const c1 = await ev(() => {
    const G = game, h = G.hero, c = h.combat, C = G.story.t613.props.cave;
    h.arms.wind = true; h.mp = h.mpMax;
    const look = X.use(C.x, C.z, 't6_dust', { near: 1.0 });
    for (let i = 0; i < 16 && c.weapon !== 'wind'; i++) P.tap('KeyR', 0.12);
    // a gust the wrong way first: a puff, nothing spent
    const mp0 = h.mp; P.face(h.pos.x + (h.pos.x - C.x) * 5, h.pos.z + (h.pos.z - C.z) * 5); c.shotCool = 0; P.tap('KeyK', 0.05); G.step(0.3);
    const miss = { clear: !!G.flags.t6_cave_clear, mp: +(mp0 - h.mp).toFixed(1) };
    const n0 = __said.length;
    P.face(C.x, C.z); c.shotCool = 0; P.tap('KeyK', 0.05); G.step(0.15);
    const cast = { clear: !!G.flags.t6_cave_clear, mp: +(mp0 - h.mp).toFixed(1), w: c.weapon };
    for (let i = 0; i < 30 && (G.story.t613._line || G.state !== 'play'); i++) { if (G.state === 'dialog') P.tap('KeyE', 0.12); else G.step(0.1); }
    P.settle();
    const blow = X.said(n0);
    const u = X.use(C.x, C.z, 't6_frag', { near: 1.0 }); const fd = X.found();
    return { look: look.said, lookWant: tt('t6_cave_look'), miss, cast, blow, blowWant: tt('t6_cave_blow'), ...u, fd, want: tt('t6_cave_take'), t6: X.t6(), items: X.items(), dust: C.dust.visible, piece: C.mesh.visible };
  });
  check('the cave WITH the gust: the look names a gust; a gust the wrong way spends nothing; one into the hollow (ATTACK) lifts the dust; the read', c1.look[0] === c1.lookWant && !c1.miss.clear && c1.miss.mp === 0 && c1.cast.clear && c1.cast.w === 'wind' && c1.cast.mp === 2 && c1.blow.includes(c1.blowWant) && !c1.dust, c1);
  check('the cave: the piece taken (USE); two in the inventory', c1.kind === 't6_frag' && c1.label === 'p_take' && c1.said[0] === c1.want && c1.fd === 't6_frag' && c1.t6.t6_f_cave === true && c1.items.join() === 't6_frag×2' && !c1.piece, c1);
  await ev(() => { game.hero.arms.wind = __hadWind || game.hero.arms.wind; });

  // ================================================================ the door with all four; the fifth panel, once
  const d2 = await ev(async () => {
    const G = game; await X.enter(['celtemple'], 'celtemple'); const D = __TEMPLE.sealDoor;
    const u = X.use(D.x, D.z, 't6_door'); for (let i = 0; i < 40; i++) G.step(0.1);
    return { ...u, want: tt('t6_door_open'), door: X.door(), t6: X.t6(), items: X.items(), journal: X.journal() };
  });
  await shot(page, ev, '03-door-open.png');
  check('the door with the last two (USE): all four sockets glow, the read, the leaf rises', d2.kind === 't6_door' && d2.label === 't6_p_set' && d2.said[0] === d2.want && d2.door.lit.join('') === '1111' && d2.door.open === true && d2.door.t > 0.95 && d2.t6.t6_open === true && d2.items.length === 0, d2);
  const p0 = await ev(() => {
    const G = game, h = G.hero, D = __TEMPLE.sealDoor, cl0 = h.clovers, k0 = h.coins, max = h.cloverMax;
    const u = X.use(D.x - 0.35, D.z, 't6_panel'); const fd = X.found();
    const r1 = { ...u, fd, want: ['t6_end_1', 't6_end_2', 't6_end_3', 't6_end_4'].map((k) => tt(k)), clover: h.clovers - cl0, kashes: h.coins - k0, atCap: cl0 >= max, t6: X.t6(), items: X.items(), medal: G.story.t613.panel.medal.visible };
    const cl1 = h.clovers, k1 = h.coins;
    const u2 = X.use(D.x - 0.35, D.z, 't6_panel'); X.found();
    return { r1, r2: { said: u2.said, want: tt('t6_end_after'), clover: h.clovers - cl1, kashes: h.coins - k1, items: X.items() }, journal: X.journal() };
  });
  await shot(page, ev, '04-fifth-panel.png');
  check('the fifth panel (WALK, USE): its four reads; the medallion in the inventory; a clover leaf (or its kashes at the cap)', p0.r1.kind === 't6_panel' && JSON.stringify(p0.r1.said) === JSON.stringify(p0.r1.want) && p0.r1.narr && p0.r1.fd === 't6_medal' && p0.r1.t6.t6_done === true && p0.r1.items.join() === 't6_medal' && !p0.r1.medal && (p0.r1.atCap ? p0.r1.kashes > 0 : p0.r1.clover === 1), p0.r1);
  check('the panel again: one line, NO second reward; the journal\'s five lines all done', p0.r2.said.length === 1 && p0.r2.said[0] === p0.r2.want && p0.r2.clover === 0 && p0.r2.kashes === 0 && p0.r2.items.join() === 't6_medal' && p0.journal?.every((l) => l[0] === '+'), { r2: p0.r2, j: p0.journal });

  const ovf0 = await ev(() => (window.__overflow || []).slice());
  check('every read shown (the panels, the lectern, the door, the four pieces, the fifth panel) fits its box (960×540)', ovf0.length === 0, ovf0);
  // ================================================================ saved, reloaded
  const sv = await ev(() => { const G = game; G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); const f = s.flags || s.f || {}; return { keys: Object.keys(f).filter((k) => k.startsWith('t6_')).sort() }; });
  await open(page, '?nocine' + QS);
  await cont(ev);
  const r0 = await ev(async () => {
    const G = game, h = G.hero; const room0 = G.room?.id; if (room0 !== 'celtemple') await X.enter(['celtemple'], 'celtemple');
    const D = __TEMPLE.sealDoor, cl = h.clovers, k = h.coins;
    for (let i = 0; i < 10; i++) G.step(0.1);
    const u = X.use(D.x - 0.35, D.z, 't6_panel'); X.found();
    return { room0, door: X.door(), t6: X.t6(), items: X.items(), said: u.said, want: tt('t6_end_after'), clover: h.clovers - cl, kashes: h.coins - k, medal: G.story.t613.panel.medal.visible, journal: X.journal() };
  });
  check('saved and reloaded: the flags are in the save; the door open, four sockets lit, the medallion kept, the panel pays nothing more', sv.keys.includes('t6_done') && sv.keys.includes('t6_open') && r0.door.open === true && r0.door.t === 1 && r0.door.lit.join('') === '1111' && r0.t6.t6_done === true && r0.items.join() === 't6_medal' && r0.said[0] === r0.want && r0.clover === 0 && r0.kashes === 0 && !r0.medal, { sv, r0 });
  // a save cut in the middle: two set, one in the pocket, the hotel's piece on the floor
  const mid = await ev(async () => {
    const G = game, f = G.flags; for (const k of Object.keys(f)) if (k.startsWith('t6_')) delete f[k];
    Object.assign(f, { t6_lectern: true, t6_f_watch: true, t6_s_watch: true, t6_f_hall: true, t6_hotel_drop: true });
    G.story.applyFlags(); await X.enter(['otrhotel'], 'otrhotel');
    const H = G.story.t613.props.hotel, lying = Math.abs(H.mesh.position.x - H.land.x) < 0.05 && H.mesh.visible;
    await X.enter(['celtemple'], 'celtemple');
    return { door: X.door(), items: X.items(), lying, journal: X.journal() };
  });
  check('flags of a save cut in the middle (STAGED): the door shut again, one socket lit, one piece in the pocket, the hotel\'s on the floor; the journal says which', mid.door.open === false && mid.door.t === 0 && mid.door.lit.join('') === '1000' && mid.items.join() === 't6_frag' && mid.lying && mid.journal?.join() === '+t6_j_watch,-t6_j_hotel,+t6_j_hall,-t6_j_cave,-t6_j_door', mid);
  // out of order: a piece found and set with the lectern never read
  const sb = await ev(() => {
    const G = game, f = G.flags, D = __TEMPLE.sealDoor; for (const k of Object.keys(f)) if (k.startsWith('t6_')) delete f[k];
    f.t6_f_hall = true; G.story.applyFlags(); G.step(0.1);
    const j0 = X.journal(), i0 = X.items(); const u = X.use(D.x, D.z, 't6_door');
    return { j0, i0, ...u, want: tt('t6_door_set1', { n: 1 }), door: X.door(), j1: X.journal(), i1: X.items() };
  });
  check('out of order (flags STAGED, the door by input): a piece found before the lectern is read is set all the same; no journal section until the lectern', sb.j0 === null && sb.i0.join() === 't6_frag' && sb.label === 't6_p_set' && sb.said[0] === sb.want && sb.door.lit.join('') === '0010' && sb.j1 === null && sb.i1.length === 0, sb);
  const ovf = await ev(() => (window.__overflow || []).slice());
  check('every read shown since the reload fits its box (960×540)', ovf.length === 0, ovf);
    // an OLD save made standing on the open doorway's top step (the door stood open then): loaded, he is before the leaf
  iso('a save with no t6_ flag written with him on the doorway\'s top step (as an old save could have him), then loaded');
  const st0 = await ev(() => {
    const G = game, f = G.flags, h = G.hero, D = __TEMPLE.sealDoor; for (const k of Object.keys(f)) if (k.startsWith('t6_')) delete f[k];
    h.pos.set(D.x - 0.3, 0.6, D.z); G.save(false);
    const s = JSON.parse(localStorage.getItem('lba3_save_v1')); return { room: s.room, dx: +(s.hero.x - D.x).toFixed(2), t6: Object.keys(s.flags).filter((k) => k.startsWith('t6_')) };
  });
  await open(page, '?nocine' + QS);
  await cont(ev);
  const st1 = await ev(() => { const G = game, h = G.hero, D = __TEMPLE.sealDoor; for (let i = 0; i < 20; i++) G.step(0.05); return { room: G.room?.id, state: G.state, dx: D ? +(h.pos.x - D.x).toFixed(2) : null, door: D ? X.door() : null, blocked: D ? G.physics.blockedAt(h.pos.x, h.pos.z, h.pos.y + 0.3, 0.25) : null, kind: P.target()?.kind ?? null }; });
  check('an old save on the doorway\'s top step, loaded: the door is shut and he stands before it, free, its prompt up', st0.room === 'celtemple' && st0.dx < 0 && st0.t6.length === 0 && st1.room === 'celtemple' && st1.state === 'play' && st1.door?.open === false && st1.dx >= 0.25 && !st1.blocked, { st0, st1 });
  await browser.close();
}

if (ONLY !== 'new') {
  // ================================================================ ?temple613=old: as the game was
  const { browser, page, ev } = await boot(true, fx('base-12'));
  const o = await ev(async () => {
    const G = game, at = (x, z, a) => { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z, 3), z); h.angle = a; G.step(0.1); return P.target()?.kind ?? null; };
    await X.enter(['celtemple'], 'celtemple'); const D = __TEMPLE.sealDoor, M = __TEMPLE.murals, L = __TEMPLE.lectern, F = __TEMPLE.frieze;
    const out = { on: G.story.t613.on, open: D.open, t: D.t, built: !!G.rooms.celtemple._t6, discs: !!G.story.t613.discs,
      door: at(D.x + 0.4, D.z, -Math.PI / 2), murals: M.map((m) => at(m.x, m.z + 0.9, Math.PI)), lectern: at(L.x, L.z, Math.PI), frieze: at(F.look.x, F.z + 0.1, Math.PI) };
    await X.enter(['otrhotel'], 'otrhotel'); await X.enter(['ham_hall'], 'ham_hall'); await X.enter(['tralucave'], 'tralucave');
    G.testFreeze = false; await G.buildAreas(['isle_oldwatch']); G.testFreeze = true;
    out.props = Object.keys(G.story.t613.props); out.site = !!G.wind?.site('t6_cave'); out.targets = G.rooms.otrhotel.ballTargets.length;
    out.journal = X.journal(); out.items = X.items(); out.t6 = X.t6();
    return out;
  });
  await shot(page, ev, '05-old-switch.png');
  check('?temple613=old: the door open and dark as before; no read at the door, the panels or the lectern; the Wannies\' carving as before', o.on === false && o.open === true && o.t === 1 && !o.built && !o.discs && !String(o.door).startsWith('t6_') && o.murals.every((k) => !String(k).startsWith('t6_')) && !String(o.lectern).startsWith('t6_') && o.frieze === 'zo_murals', o);
  check('?temple613=old: no fragment anywhere, no gust site, no ball target, no journal, no item, no flag', o.props.length === 0 && !o.site && o.targets === 0 && o.journal === null && o.items.length === 0 && Object.keys(o.t6).length === 0, o);
  await browser.close();
}
done();

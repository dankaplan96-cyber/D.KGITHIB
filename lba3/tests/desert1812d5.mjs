// DESERT-1812 D5 (src/game/desertd5.js, desert1812/harbour.js; docs/lba-maturity/DESERT-1812-D5.md): the ferry harbour
// and the breakwater on the original's spots. Short, by the game's own movement (the player harness steers with the keys):
//   1  chapter 4 (base-07-dig): the kit's breakwater (the corner, five runs, the end), the two lighthouses, the boat, the
//      crane, the pallet and the four cones each within 1.5 m of the original's spot (harbour.js, from the study); the
//      landing on the quay (2.3 m, the arm's top), the rope beside it, the ferry moored by it and in view; the ferry's
//      stop at the arm's root; the old wooden pier gone with its lantern post; the two gaze figures are the lighthouses
//   2  by the keys: from Kesh's plaza (the fountain) down to the harbour's plaza, along the north quay to the ferry's
//      stop: its FERRY board in the play camera's view, face on, from the north quay; chapter 4: the board's menu takes
//      him to Citadel; and from the stop down the arm to the landing. From the beach up the breakwater's root, along
//      its crest and round the corner to the green lighthouse's door, and back to the beach
//   2b chapter 5 (the line shut): no moored ferry, no ferry menu at the stop
//   3  the ferry from Citadel lands on the quay (the menu, INPUT)
//   4  old saves: one on the old pier's deck, one inside the green lighthouse: each loads clear
//   5  ?desert1812=old: the pier, its post, the ferry off its end, no harbour pieces
// SERVE=1 answers this checkout.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { BW_PLAN, HARBOUR_KIT, HARBOUR_FIGURES, LANDING, FERRY_D5, GREEN_LH, ARM } from '../src/game/desert1812/harbour.js';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const fromSave = async (name, q, at = null) => {
  let v = save(name);
  if (at) { const s = JSON.parse(v); s.room = 'desert'; s.hero.x = 3400 + at[0]; s.hero.z = at[1]; s.hero.angle = 0; delete s.hero.y; delete s.hero.floor; delete s.hero.loadFloor; v = JSON.stringify(s); }
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(() => { P.settle(); game.regions?.ensure?.('desert', 'test');
    const G = game, D = G.rooms.desert, o = D.group.position;
    window.TT = {
      o, L: (x, z) => ({ x: o.x + x, z: o.z + z }),
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - (G.room === D ? o.x : 0)).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - (G.room === D ? o.z : 0)).toFixed(2) }),
      put: (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { ...TT.L(x, z), a }, true); const h = G.hero, p = TT.L(x, z); h.pos.set(p.x, G.physics.groundAt(p.x, p.z, 40), p.z); h.angle = a; h.vy = 0; h.onGround = true; P.settle(); },
      walk: (pts) => { let r = { r: 'none' }; for (const [x, z] of pts) { const w = TT.L(x, z); r = P.go(w.x, w.z, { tol: 0.6, maxT: 40 }); if (r.r !== 'arrived') return { r: r.r, at: TT.here(), to: [x, z] }; } P.settle(); return { r: r.r, at: TT.here() }; },
      clear: () => { const h = G.hero; return +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); },
      loc: (p) => p && { x: +(p.x - o.x).toFixed(2), z: +(p.z - o.z).toFixed(2) },
    }; });
};
const near = (p, x, z, r) => p && Math.hypot(p.x - x, p.z - z) < r;

// ---------------------------------------------------------------- 1 the place, chapter 4
await fromSave('base-07-dig.save.json', '');
let r = await ev(() => { const G = game, D = G.rooms.desert, o = TT.o;
  const pieces = (D.d5?.pieces || []).map((p) => [p.name, p.x, p.z, p.y, p.moved ?? 0]);
  const cols = (x, z, R) => G.physics.colliders.filter((c) => c.enabled !== false && Math.hypot(c.x - o.x - x, c.z - o.z - z) < R).length;
  const fp = G.travel?.points?.desert_ferry;
  return { pieces, dock: TT.loc(D.dock), rope: TT.loc(D.rope), ferryPt: fp && TT.loc(fp), ferry: D.ferry?.group && TT.loc(D.ferry.group.getWorldPosition(D.group.position.clone())), ferryShown: !!D.ferry?.group?.visible,
    dockY: +G.physics.groundAt(D.dock.x, D.dock.z, 40).toFixed(2), pier: cols(-103.3, 4, 2.5), post: cols(-89.0, 7.4, 0.4),
    figs: (D.figures || []).slice(0, 2).map(TT.loc), shuttle: !!D.d5Shuttle };
});
const want = [...BW_PLAN.map(([n, x, z]) => [n, x, z]), ['lighthouseGreen', HARBOUR_FIGURES[0][0], HARBOUR_FIGURES[0][1]], ['lighthouseRed', HARBOUR_FIGURES[1][0], HARBOUR_FIGURES[1][1]], ...HARBOUR_KIT.map(([n, x, z]) => [n, x, z])];
const far = want.map(([n, x, z]) => { const p = r.pieces.filter((q) => q[0] === n).sort((a, b) => Math.hypot(a[1] - x, a[2] - z) - Math.hypot(b[1] - x, b[2] - z))[0]; return [n, x, z, p ? +Math.hypot(p[1] - x, p[2] - z).toFixed(2) : null]; });
check('1 the breakwater (corner, 5 runs, end), the two lighthouses, the boat, the crane, the pallet and the 4 cones each within 1.5 m of the original\'s spot', far.every((f) => f[3] != null && f[3] <= 1.5), { far, n: r.pieces.length });
check('1 the landing on the quay at the original\'s spot, on the arm\'s top (2.3 m)', near(r.dock, LANDING.x, LANDING.z, 0.1) && Math.abs(r.dockY - ARM.top) < 0.1, { dock: r.dock, y: r.dockY });
check('1 the rope on the quay within 5 m of the landing; the ferry moored by the landing and shown (the line open); the ferry\'s stop at the arm\'s root', near(r.rope, LANDING.x, LANDING.z, 5) && near(r.ferryPt, FERRY_D5.x, FERRY_D5.z, 0.1) && near(r.ferry, LANDING.x, LANDING.z, 5) && r.ferryShown, { rope: r.rope, stop: r.ferryPt, ferry: r.ferry, shown: r.ferryShown });
check('1 the old wooden pier gone (no deck collider over the sea), its head\'s lantern post gone', r.pier === 0 && r.post === 0, { pier: r.pier, post: r.post });
check('1 the gaze quest\'s two painted figures are the lighthouses; the shuttle on the plaza', r.figs.length === 2 && near(r.figs[0], HARBOUR_FIGURES[0][0], HARBOUR_FIGURES[0][1], 1.5) && near(r.figs[1], HARBOUR_FIGURES[1][0], HARBOUR_FIGURES[1][1], 1.5) && r.shuttle, { figs: r.figs });

// ---------------------------------------------------------------- 2 by the keys
// the board in the play camera's view from where he stands: the Follow camera settled behind him, the board's face
// (its middle, 1.9 m up) inside the frame, turned to the camera, and nothing drawn between them
const VIEW = () => { const G = game, D = G.rooms.desert, cam = G.camera, f = G.travel.points.desert_ferry, B = TT.board;
  G.camRig.setMode?.('follow'); for (let k = 0; k < 60; k++) G.step(1 / 30);
  const c = new THREE.Vector3(B.x, G.physics.groundAt(B.x, B.z, 40) + 1.9, B.z), e = cam.position.clone(), n = c.clone().project(cam);
  const toCam = e.clone().sub(c).setY(0).normalize(), face = +(Math.sin(B.ry) * toCam.x + Math.cos(B.ry) * toCam.z).toFixed(2);
  const ray = new THREE.Raycaster(e, c.clone().sub(e).normalize(), 0.2, e.distanceTo(c) + 0.5);
  ray.camera = cam;
  const shown = (o) => { for (let q = o; q; q = q.parent) if (q.visible === false) return false; return true; };
  const hit = ray.intersectObjects(G.scene.children, true).find((q) => shown(q.object) && !q.object.isSprite && !q.object.isPoints && !q.object.isLine && q.object.material?.visible !== false && !(q.object.material?.transparent && q.object.material.opacity < 0.3));
  const onBoard = (o) => { for (let q = o; q; q = q.parent) if (q === TT.boardObj) return true; return false; };
  const blocked = hit && !onBoard(hit.object) && hit.distance < e.distanceTo(c) - 0.6;
  return { ndc: [+n.x.toFixed(2), +n.y.toFixed(2)], inFrame: Math.abs(n.x) < 0.95 && Math.abs(n.y) < 0.95 && n.z < 1, face, d: +e.distanceTo(c).toFixed(1), blocked: blocked ? (hit.object.name || hit.object.type) + ' @' + hit.distance.toFixed(1) : null }; };
r = await ev(async ([G0, VIEWS, FB]) => { const o = {}, G = game, D = G.rooms.desert, f = G.travel.points.desert_ferry, THREE = await import('three'), VIEW = eval('(' + VIEWS + ')');
  TT.bx = FB[0]; TT.bz = FB[1]; TT.bry = FB[2];
  // the board's group (travel.js puts it on the island's group, turned to the board's ry)
  const bb = D.group.children.find((q) => Math.hypot(q.position.x + D.group.position.x - (TT.o.x + TT.bx), q.position.z + D.group.position.z - (TT.o.z + TT.bz)) < 0.05);
  TT.boardObj = bb || null; TT.board = { x: TT.o.x + TT.bx, z: TT.o.z + TT.bz, ry: TT.bry };
  TT.put(-46.5, -31.5, Math.PI);   // (Kesh's plaza, by the fountain)
  o.town = TT.walk([[-45, -40], [-45, -47], [-45, -55], [-52, -70], [-60, -69.3], [-66, -68.7], [-68.5, -68.7]]); o.tat = TT.here();   // (HARBOURFLAT-2012: the ramp's top is at x -68 on the levelled bank; at -66 he stands half way up it)
  o.view1 = VIEW();   // (on the north quay's ramp top, where the way from town comes onto it)
  o.quay = TT.walk([[-75, -68.8]]); o.view2 = VIEW();
  o.stop = TT.walk([[-80.2, -68.6]]); o.sat = TT.here(); o.sclear = TT.clear();
  const it = G.findInteractable(); o.it = it && { kind: it.kind, id: it.point?.id };
  o.down = TT.walk([[-81.2, -62.5], [-82.4, -57.5], [-82.4, -52.6]]); o.dat = TT.here(); o.dclear = TT.clear();
  TT.put(-86.0, -6.0, Math.PI);
  const door = [G0.x + Math.sin(G0.ry) * 2.4, G0.z + Math.cos(G0.ry) * 2.4];
  o.bw = TT.walk([[-87.0, -10.5], [-88.0, -15.4], [-100, -16.6], [-111, -17.8], [-116.0, -19.6], [-118.3, -22.5], door]); o.bat = TT.here(); o.bclear = TT.clear();
  o.back = TT.walk([[-118.3, -22.5], [-116.0, -19.6], [-100, -16.6], [-88.0, -15.4], [-87.0, -10.5], [-86.0, -6.0]]); o.kat = TT.here();
  return o; }, [GREEN_LH, VIEW.toString(), FERRY_D5.board]);
check('2 from Kesh\'s plaza (the fountain) down to the harbour\'s plaza and along the north quay to the ferry\'s stop, by the keys: the stop\'s menu offered there (chapter 4)', r.town.r === 'arrived' && r.quay.r === 'arrived' && r.stop.r === 'arrived' && r.sclear < 0.03 && (r.it?.kind === 'isleShuttle' || r.it?.kind === 'ftBoard') && r.it?.id === 'desert_ferry', { town: r.town, quay: r.quay, stop: r.stop, at: r.sat, it: r.it });
check('2 the FERRY board in the play camera\'s view, face on, from where the way from town comes onto the north quay and along it', [r.view1, r.view2].every((v) => v.inFrame && v.face > 0.5 && !v.blocked), { fromRamp: r.view1, fromQuay: r.view2 });
check('2 from the stop down the arm to the landing, by the keys, clear', r.down.r === 'arrived' && Math.abs(r.dat.y - ARM.top) < 0.15 && r.dclear < 0.03, { walk: r.down, at: r.dat });
check('2 from the beach up the breakwater\'s root, along its crest, round the corner to the green lighthouse\'s door, by the keys', r.bw.r === 'arrived' && r.bclear < 0.03, { walk: r.bw, at: r.bat, clear: r.bclear });
check('2 and back along the breakwater to the beach', r.back.r === 'arrived', { walk: r.back, at: r.kat });

// chapter 4: the board's menu at the stop takes him to Citadel (the keys, the menu)
r = await ev(() => { const G = game, f = G.travel.points.desert_ferry;
  TT.put(-75, -68.8, -Math.PI / 2); TT.walk([[-80.2, -68.6]]); P.face(f.x, f.z);
  const it = G.findInteractable();
  if (it?.kind === 'ftBoard') {   // (FERRYTICKET-2112: the board is read; the crossing bought from Marlo at the gangway)
    G.hero.coins = Math.max(G.hero.coins, 10); const b = P.ferryTicket('desert_ferry', 'citadel_ferry'); const c = G.travel.points.citadel_ferry, h = G.hero;
    return { r: b.r === 'boarded' ? 'rode' : b.r, items: b.items, state: G.state, room: G.room?.id ?? null, d: +Math.hypot(h.pos.x - c.x, h.pos.z - c.z).toFixed(1) }; }
  if (it?.kind !== 'isleShuttle') return { r: 'no menu', kind: it?.kind };
  P.tap('KeyE', 0.1);
  const items = [...document.querySelectorAll('#shop .item')].map((b) => b.querySelector('span').textContent);
  const i = items.findIndex((t) => t.startsWith('Citadel'));
  if (i < 0) { document.querySelector('#shop .leave')?.click(); return { r: 'no item', items }; }
  P.menuPick(i); P.settle(30);
  const c = G.travel.points.citadel_ferry, h = G.hero;
  return { r: 'rode', items, state: G.state, room: G.room?.id ?? null, d: +Math.hypot(h.pos.x - c.x, h.pos.z - c.z).toFixed(1) }; });
check('2 chapter 4: the board\'s menu (Citadel Harbour) takes him over to Citadel, by the ferry\'s stop there', r.r === 'rode' && r.state === 'play' && r.d < 12, r);

// ---------------------------------------------------------------- 3 the ferry from Citadel
r = await ev(async () => { const G = game, h = G.hero, p = G.travel.points.citadel_ferry, L = p.landing || p, D = G.rooms.desert;
  const a = Math.atan2(L.x - p.x, L.z - p.z), x = p.x + Math.sin(a) * 6, z = p.z + Math.cos(a) * 6;
  G.exitRoom({ x, z, a: a + Math.PI }, true); P.settle();
  const here = () => { const it = G.findInteractable(); return (it?.kind === 'isleShuttle' || it?.kind === 'ftBoard') && it.point?.id === 'citadel_ferry'; };
  P.go(p.x, p.z, { tol: Math.max(1.5, p.r - 1.2), run: true, stopWhen: here, maxT: 150 }); P.face(p.x, p.z);
  if (!here()) return { r: 'no menu', kind: G.findInteractable()?.kind };
  if (G.findInteractable()?.kind === 'ftBoard') {   // (FERRYTICKET-2112: the ticket from Ines at the harbour office, handed to Marlo)
    G.hero.coins = Math.max(G.hero.coins, 10); const b = P.ferryTicket('citadel_ferry', 'desert_ferry');
    return { r: b.r === 'boarded' ? 'rode' : b.r, via: b.via, room: G.room?.id, state: G.state, at: TT.here(), d: +Math.hypot(h.pos.x - D.dock.x, h.pos.z - D.dock.z).toFixed(2), clear: TT.clear() }; }
  P.tap('KeyE', 0.1);
  const items = [...document.querySelectorAll('#shop .item')].map((b) => b.querySelector('span').textContent);
  const i = items.findIndex((t) => t.startsWith('Desert Island'));
  if (i < 0) { document.querySelector('#shop .leave')?.click(); return { r: 'no item', items }; }
  P.menuPick(i); P.settle(30);
  return { r: 'rode', room: G.room?.id, state: G.state, at: TT.here(), d: +Math.hypot(h.pos.x - D.dock.x, h.pos.z - D.dock.z).toFixed(2), clear: TT.clear() }; });
check('3 the ferry from Citadel (the menu, INPUT) lands him on the quay, at the landing, clear', r.room === 'desert' && r.state === 'play' && r.d < 3 && Math.abs(r.at.y - ARM.top) < 0.2 && r.clear < 0.03, r);
await browser.close();

// ---------------------------------------------------------------- 2b chapter 5: the line shut
({ browser, page } = await launch());
await fromSave('base-07-dig.save.json', '');
r = await ev(async () => { const G = game, f = G.flags, D = G.rooms.desert, { t } = await import('/src/game/i18n.js');
  Object.assign(f, { c4_digOpen: true, c4_notebook: true, c4_seals3: true, c4_carving: true, c4_done: true }); G.story.nextChapter(); P.settle();
  for (let k = 0; k < 80 && G.state === 'dialog'; k++) { P.tap('KeyE', 0.12); G.step(0.2); }
  P.settle(); TT.put(-75, -68.8, -Math.PI / 2); TT.walk([[-80.2, -68.6]]);
  const it = G.findInteractable();
  return { ch: f.chapterKey, taken: !!f.c5_ferryTaken, shown: !!D.ferry?.group?.visible, it: it && { kind: it.kind, id: it.point?.id }, closedLine: t('tr_ferry_closed_desert') !== 'tr_ferry_closed_desert' }; });
check('2b chapter 5 (the Project took the ferry): no ferry moored at the quay, no ferry menu at the stop', r.ch === 'steam' && r.taken && !r.shown && !(r.it?.kind === 'isleShuttle' || r.it?.kind === 'ftBoard'), r);
console.log('INFO 2b the shut stop\'s line (tr_ferry_closed_desert): ' + (r.closedLine ? 'written: the board says it' : 'not written yet (listed for the cloud; story/islands.js does not read it yet): the stop says nothing, as before'));
await browser.close();

// ---------------------------------------------------------------- 4 old saves
const OLD = { deck: [-112.0, 4.0], green: [GREEN_LH.x, GREEN_LH.z] };
const loaded = {};
({ browser, page } = await launch());
for (const [k, at] of Object.entries(OLD)) {
  await fromSave('base-07-dig.save.json', '', at);
  loaded[k] = await ev(() => ({ ...TT.here(), clear: TT.clear(), dock: TT.loc(game.rooms.desert.dock) }));
}
await browser.close();
check('4 an old save on the old pier\'s deck (over the sea now): on the landing, clear', loaded.deck.room === 'desert' && near(loaded.deck, LANDING.x, LANDING.z, 2) && loaded.deck.clear < 0.03, loaded.deck);
const gm = +Math.hypot(loaded.green.x - GREEN_LH.x, loaded.green.z - GREEN_LH.z).toFixed(2);
check('4 an old save inside the green lighthouse: out beside it on the breakwater, clear', loaded.green.room === 'desert' && gm > 0.8 && gm < 8 && loaded.green.clear < 0.03 && loaded.green.y > 1.5, { ...loaded.green, moved: gm });

// ---------------------------------------------------------------- 5 ?desert1812=old
({ browser, page } = await launch());
await fromSave('base-07-dig.save.json', '&desert1812=old');
r = await ev(() => { const G = game, D = G.rooms.desert, o = TT.o;
  const cols = (x, z, R) => G.physics.colliders.filter((c) => c.enabled !== false && Math.hypot(c.x - o.x - x, c.z - o.z - z) < R).length;
  return { d5: !!D.d5, dock: TT.loc(D.dock), pier: cols(-104.5, 4, 2), figs: (D.figures || []).slice(0, 2).map(TT.loc) }; });
check('5 ?desert1812=old: no harbour pieces; the wooden pier and the landing at its end, the two painted figures', !r.d5 && near(r.dock, -108, 4, 0.1) && r.pier > 0 && r.figs.length === 2, r);
await browser.close();
done();

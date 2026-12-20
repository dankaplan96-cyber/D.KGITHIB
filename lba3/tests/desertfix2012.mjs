// DESERTFIX-2012 (docs/lba-maturity/DESERTFIX-2012.md): the Desert Island faults the older tests found, each fix and the
// switch. Short, chapter 4, by the game's own movement where a walk is meant (held keys):
//   A  the rock ridge west of the cemetery (desert.js KESH_PASS): walked west by held keys from (-27, -15.8) he crosses
//      the step at x -31 he stood stuck at; the planner's way from there to Kesh's S36 side arrives with no stuck point
//   B  the bazaar's back wall (desertpolish1.js): a wall, not a floor 0.53 m under the canvases
//   C  the shrubs on the original's land beyond the old island (desert.js plantShrubs): each one planted has its collider;
//      the one at (100.0, -22.3) stops him (he walked through it)
//   D  Temple-Park (park.js): from the gate's play camera the temple's west flight reads (rays to its treads at least 85 %
//      unblocked; the low door and the east flight as before); the red-leaf tree and the palm within 1.5 m of LBA2's spots
//   E  the test-side fixes' facts: the trough's water is 'dp1 trough water' (places164-desert); with the island's kits
//      fetched first, as play does, Tarra's house S36 has its door (desert-break D)
//   OLD ?desertfix2012=old: A stuck at the step, B a floor, C walked through, D the west flight under 60 %
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const ORIG = { tree: [49.40, -64.99], palm: [49.45, -74.4] };   // (the LBA2 study's objects.csv in our frame: park.js)

const run = async (q) => {
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await menu(page, 'new');
  await ev(async () => { const M = await import('/src/game/props613.js'); await M.kits613For('desert'); });
  await ev(() => { const G = game; P.settle();
    Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
    G.hero.hasBall = true; G.story.nextChapter(); P.settle();
    Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
    G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
    G.enterRoom('desert', { x: 3400 - 104, z: 4, a: Math.PI / 2 }, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); G.step(1); P.settle();
    const O = 3400, S = (window.__df = { stuck: [], win: [] }), step0 = G.step.bind(G);
    G.step = (dt) => { step0(dt); const h = G.hero; if (!(G.input.keys.has('ArrowUp') && G.state === 'play' && !G.trans)) { S.win.length = 0; return; }
      S.win.push({ t: G.time, x: h.pos.x, z: h.pos.z }); while (S.win.length > 1 && S.win[S.win.length - 1].t - S.win[0].t > 0.5) S.win.shift();
      const a = S.win[0], b = S.win[S.win.length - 1];
      if (b.t - a.t >= 0.48 && Math.hypot(b.x - a.x, b.z - a.z) < 0.05) { S.stuck.push([+(b.x - O).toFixed(1), +b.z.toFixed(1)]); S.win.length = 0; } };
    window.DF = { O, place: (x, z, a = 0) => { const h = G.hero; if (G.room?.id !== 'desert') P.enter('desert'); h.pos.set(O + x, G.physics.groundAt(O + x, z, 40), z); h.angle = a; h.vy = 0; h.onGround = true; G.step(0.3); P.settle(); },
      at: () => [+(G.hero.pos.x - O).toFixed(2), +G.hero.pos.y.toFixed(2), +G.hero.pos.z.toFixed(2)],
      hold: (a, t) => { G.hero.angle = a; G.input.keys.add('ArrowUp'); for (let i = 0; i < t * 30; i++) { G.hero.angle = a; G.step(1 / 30); } G.input.keys.delete('ArrowUp'); G.step(0.2); } }; });

  const r = await ev(async () => { const G = game, { O } = DF, PH = G.physics, R = G.rooms.desert, out = {};
    // A the ridge's step by held keys, and the planner's way over the ridge
    DF.place(-27, -15.8, -Math.PI / 2); let n0 = window.__df.stuck.length; DF.hold(-Math.PI / 2, 3); out.A1 = { at: DF.at(), stuck: window.__df.stuck.slice(n0) };
    DF.place(-25, -14, -Math.PI / 2); n0 = window.__df.stuck.length; const g = P.go(O - 41.1, -13, { tol: 0.6, maxT: 60 }); P.settle(); out.A2 = { r: g.r, at: DF.at(), stuck: window.__df.stuck.slice(n0) };
    // B the bazaar's back wall: its top a floor or not
    const BZ = (await import('/src/game/desert1812/kesh.js')).BAZAAR, bx = (BZ.x0 + BZ.x1) / 2, bz = BZ.z0 + 0.12;
    const wall = PH.colliders.find((c) => c.enabled && c.type === 'box' && Math.abs(c.x - O - bx) < 0.05 && Math.abs(c.z - bz) < 0.05 && c.hd < 0.2);
    out.B = { found: !!wall, top: wall && +wall.top.toFixed(2), noStand: !!wall?.noStand, floorOnTop: +PH.groundAt(O + bx, bz, (wall?.top ?? 0) + 0.3).toFixed(2) };
    // C the outer shrub at (100.0, -22.3): its collider, and a walk into it from 2 m west
    const sh = PH.colliders.filter((c) => c.enabled && c.type === 'cyl' && Math.hypot(c.x - O - 100.0, c.z + 22.34) < 0.6);
    DF.place(98.0, -22.34, Math.PI / 2); DF.hold(Math.PI / 2, 2); const cAt = DF.at();
    out.C = { cols: sh.length, block: sh.some((c) => c.noStand), walkedTo: cAt[0], through: cAt[0] > 100.3 };
    // D the gate's play camera at Temple-Park: rays to the low door's opening and the flights' treads (desert1812d6.mjs 4)
    const THREE = await import('three');
    DF.place(53.5, -56.5, Math.PI); G.camRig.setMode?.('follow'); if (G.camRig.lba) G.camRig.lba.init = false; for (let i = 0; i < 90; i++) { G.hero.angle = Math.PI; G.step(1 / 60); } G.renderer.render();
    const cam = G.camera.position.clone(), rc = new THREE.Raycaster(); rc.camera = G.camera;
    const vis = (ob) => { for (; ob; ob = ob.parent) if (ob.visible === false) return false; return true; };
    const by = { door: [0, 0], east: [0, 0], west: [0, 0] }, pts = [];
    for (let x = 45.2; x <= 54.3; x += 0.6) for (let z = -84.2; z >= -88.0; z -= 0.55) if (Math.abs(x - 49.7) > 1.75) pts.push([x, PH.groundAt(O + x, z, 10) + 0.08, z, x > 49.7 ? 'east' : 'west']);
    for (const x of [49.3, 49.7, 50.1]) for (const y of [1.2, 1.7, 2.2]) pts.push([x, y, -84.1, 'door']);
    for (const [x, y, z, k] of pts) {
      const p = new THREE.Vector3(O + x, y, z), d = p.clone().sub(cam), L = d.length(); d.normalize(); rc.set(cam, d); rc.far = L + 1;
      const hs = []; for (const ch of G.scene.children) { try { rc.intersectObject(ch, true, hs); } catch { /* (a sprite or helper) */ } }
      hs.sort((a, b) => a.distance - b.distance);
      const h = hs.find((q) => vis(q.object) && !q.object.isSprite && !(q.object.name || '').match(/hero|twinsen|shadow|sky/i));
      by[k][1]++; if (!h || h.distance >= L - 0.35) by[k][0]++;
    }
    const P6 = R.parkD6, L = (p) => p && [+(p.x - O).toFixed(2), +p.z.toFixed(2)];
    out.D = { by, tree: L(P6?.tree), palm: L(P6?.palm) };
    // E the test-side facts
    out.E = { trough: !!R.group.getObjectByName('dp1 trough water'), s36: R.oasisD1?.kit === true, s36door: G.story.doors().some((d) => d.room === 'ih_kesh_house2' && (d.region || 'citadel') === 'desert') };
    return out; });
  await browser.close();
  return r;
};

const near = (p, q, m = 1.5) => p && Math.hypot(p[0] - q[0], p[1] - q[1]) <= m;
const frac = (v) => v[0] / Math.max(1, v[1]);
const n = await run('');
console.log('INFO new', JSON.stringify(n));
check('A the rock ridge west of the cemetery: walked west by held keys from (-27, -15.8) he crosses the step at x -31 (no stuck point); the way over the ridge to Kesh arrives, no stuck point', n.A1.at[0] < -31.6 && n.A1.stuck.length === 0 && n.A2.r === 'arrived' && n.A2.stuck.length === 0, { A1: n.A1, A2: n.A2 });
check('B the bazaar\'s back wall a wall: its top no floor (he is never stood 0.53 m under the canvases)', n.B.found && n.B.noStand && n.B.floorOnTop < n.B.top - 1, n.B);
check('C the shrub on the original\'s land at (100.0, -22.3): its collider stops him (he walked through it)', n.C.cols >= 1 && n.C.block && !n.C.through, n.C);
check('D Temple-Park from the gate\'s play camera: the west flight reads (at least 85 % of its treads\' rays clear), the low door 9/9 and the east flight 95 %; the tree and the palm within 1.5 m of LBA2\'s spots', frac(n.D.by.west) >= 0.85 && n.D.by.door[0] === 9 && frac(n.D.by.east) >= 0.95 && near(n.D.tree, ORIG.tree) && near(n.D.palm, ORIG.palm), n.D);
check('E the trough\'s water by its name; with the kits first, as play has them, Tarra\'s house S36 stands with its door', n.E.trough && n.E.s36 && n.E.s36door, n.E);
const o = await run('&desertfix2012=old');
console.log('INFO old', JSON.stringify(o));
check('OLD ?desertfix2012=old: as before (stuck at the ridge\'s step; the bazaar\'s wall a floor; the outer shrub walked through; the west flight under 60 %)', o.A1.stuck.length > 0 && !o.B.noStand && Math.abs(o.B.floorOnTop - o.B.top) < 0.02 && o.C.cols === 0 && o.C.through && frac(o.D.by.west) < 0.6, o);
done();

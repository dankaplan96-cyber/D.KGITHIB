// BEHIND-2412 (row 506; from the measure of room-cutaway's ten rooms): the sewer's stone hut, and in the harbour bar the
// stage's curtain and the bottle wall behind the counter, hid him wholly while he stood behind them. They are pieces of the
// room's CutSet now (interiors.js RoomBuilder.behind), cut as a divider is. By the game's own movement (the harness holds the
// arrow keys), twice: today's build and ?behind=old.
//   1  walked behind each and out again: it is cut while he is behind it, whole when he is out, the hut's door leaf and the
//      curtain's folds with it; nothing goes and comes back within 0.3 s (a flicker), and nothing changes while he stands
//   2  standing behind each the picture shows him: at least half of him (old: under a quarter)
//   3  right up in front of each, and at the sewer's two ways in the far wall (the stair to the tent, the treasure room): whole
//   4  he left it cut and comes back in: whole from the first frame; the colliders are the old build's, cut or not
// SERVE=1 node tests/behind2412.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
// (room-local places: where he starts, the walk behind it and out, where he stands to be looked at, right in front of it)
const PLACES = {
  hut: { room: 'sewer', from: [-4.6, 5.2], walk: [[-5.2, 1.7], [-8.2, 1.7], [-10.6, 1.8], [-8.2, 1.7], [-5.2, 1.7], [-4.6, 5.2]], look: [[-8.2, 1.9], [-7.0, 2.2]], front: [[-9.4, 7.0], [-5.9, 5.0]] },
  curtain: { room: 'otrbar', from: [6.0, -8.5], walk: [[5.4, -12.4], [8.0, -12.6], [9.6, -12.6], [8.0, -12.6], [5.4, -12.4], [6.0, -8.5]], look: [[8.0, -12.2], [9.6, -12.4]], front: [[8.0, -10.85], [10.4, -10.85]] },
  bottles: { room: 'otrbar', from: [-3.2, 8.6], walk: [[-3.2, 6.8], [-7.6, 6.9], [-11.8, 6.9], [-7.6, 6.9], [-3.2, 6.8], [-3.2, 8.6]], look: [[-7.0, 7.1], [-9.4, 7.1]], front: [[-8.0, 8.85], [-6.0, 8.85]] },
};
const run = async (query) => {
  const { browser, page } = await launch({ width: 640, height: 360 });
  await open(page, '?nocine' + query); await menu(page, 'new');
  const out = await page.evaluate(async (PLACES) => {
    const T = await import(location.origin + '/vendor/three/build/three.module.min.js');
    P.settle(); const G = game, h = G.hero, ci = G.story.chapters.findIndex((c) => c.key === 'steam');
    Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: 'steam' }); h.hasBall = true; G.story.refreshCast?.(); P.settle();
    const RT = new T.WebGLRenderTarget(480, 270), buf = new Uint8Array(480 * 270 * 4), plain = new T.MeshBasicMaterial({ color: 0xff00ff, fog: false, toneMapped: false });
    // the share of him the picture shows: his meshes in one plain colour, with the room drawn and without it
    const seen = (R) => { const rr = G.renderer.renderer, was = []; h.rig.root.traverse((o) => { if (o.isMesh) { was.push([o, o.material]); o.material = plain; } });
      const shot = () => { rr.setRenderTarget(RT); rr.clear(); rr.render(G.scene, G.camera); rr.readRenderTargetPixels(RT, 0, 0, 480, 270, buf); rr.setRenderTarget(null); let n = 0; for (let i = 0; i < buf.length; i += 4) if (buf[i] > 200 && buf[i + 1] < 70 && buf[i + 2] > 200) n++; return n; };
      const a = shot(); R.group.visible = false; const b = shot(); R.group.visible = true; for (const [o, m] of was) o.material = m; return b ? +(a / b).toFixed(2) : null; };
    const cols = (R) => R.colliders.map((c) => ['type', 'x0', 'x1', 'z0', 'z1', 'x', 'z', 'r', 'hw', 'hd', 'top', 'bottom', 'enabled'].map((k) => (typeof c[k] === 'number' ? c[k].toFixed(3) : c[k])).join()).join('\n');
    const out = {}; let st = null, t = 0;
    for (const [name, p] of Object.entries(PLACES)) {
      G.regions.ensure(p.room, 'test'); G.enterRoom(p.room, null, true, true); P.settle(); G.step(0.5); P.settle();
      const R = G.room, O = R.center, mine = (R.cut1812 || []).filter((q) => q.name === name), e = (out[name] = { pieces: mine.length }), any = () => mine.some((q) => q.cut), PH = G.physics;
      const put = (x, z, wait = 0.3) => { const y = PH.groundAt(O.x + x, O.z + z, h.pos.y + 1.5); h.pos.set(O.x + x, y + 0.02, O.z + z); h.vy = 0; h.onGround = true; G.doorCool = 99; G.lastSafe = { x: O.x + x, z: O.z + z, y }; G.camRig.snap(); G.step(wait); };
      const was = mine.map((q) => q.cut), at = mine.map(() => -9);
      R.updaters.push((dt) => { if (!st || !(dt > 0)) return; t += dt; mine.forEach((q, i) => { if (q.cut !== was[i]) { st.flips++; if (t - at[i] < 0.3) st.flicker++; at[i] = t; was[i] = q.cut; } }); });
      e.cols = cols(R); st = { flips: 0, flicker: 0 };
      put(...p.from); e.start = any(); e.legs = [];
      for (const [x, z] of p.walk) { const r = P.go(O.x + x, O.z + z, { tol: 0.35, maxT: 20, fight: false, stopOnTrans: false }).r; G.step(0.3); e.legs.push([r, any() ? 'cut' : 'whole']); }
      e.walk = { ...st };
      e.look = p.look.map(([x, z]) => { put(x, z, 0.8); st = { flips: 0, flicker: 0 }; G.step(2); return { seen: seen(R), cut: any(), flips: st.flips }; });
      e.colsCut = cols(R) === e.cols;
      const back = { x: h.pos.x - O.x, z: h.pos.z - O.z };   // (he leaves it cut, and comes in again by the door)
      G.exitRoom({ x: G.world.well.x + 5, z: G.world.well.z + 5 }, true, true); G.step(0.3); G.enterRoom(p.room, null, true, true); G.frame(1 / 60, false); e.again = any(); G.step(0.3); void back;
      e.front = p.front.map(([x, z]) => { put(x, z); return any(); });
      if (name === 'hut') { const V = R.entries; e.ways = Object.fromEntries(['wtent', 'sewervault'].filter((k) => V[k]).map((k) => { put(V[k].x - O.x, V[k].z - O.z); return [k, any()]; })); }
      st = null;
    }
    return out;
  }, PLACES);
  await browser.close();
  return out;
};
const now = await run(''), old = await run('&behind=old');
for (const [n, o] of [['NOW', now], ['OLD', old]]) console.log(n + ' ' + JSON.stringify(Object.fromEntries(Object.entries(o).map(([k, e]) => [k, { ...e, cols: undefined }]))));
for (const [n, e] of Object.entries(now)) {
  const o = old[n];
  check(`${n}: walked behind it and out by the keys: cut behind it, whole before and after`, e.pieces > 0 && !e.start && e.legs.every(([r]) => r === 'arrived') && e.legs.slice(1, 4).every(([, c]) => c === 'cut') && e.legs.at(-1)[1] === 'whole', e.legs);
  check(`${n}: nothing goes and comes back within 0.3 s on the walk, nothing changes while he stands`, e.walk.flips > 0 && e.walk.flicker === 0 && e.look.every((q) => q.flips === 0), { walk: e.walk, stand: e.look.map((q) => q.flips) });
  check(`${n}: standing behind it at least half of him is in the picture (old: under a quarter)`, e.look.every((q) => q.cut && q.seen >= 0.5) && o.pieces === 0 && o.look.some((q) => q.seen < 0.25), { now: e.look.map((q) => q.seen), old: o.look.map((q) => q.seen) });
  check(`${n}: right up in front of it, and in the room again after he left it cut: whole`, e.front.every((c) => !c) && !e.again, { front: e.front, again: e.again });
  check(`${n}: the colliders are the old build's, cut or not`, e.colsCut && e.cols === o.cols);
}
check('the sewer\'s two ways in the far wall leave the hut whole', Object.values(now.hut.ways).length > 0 && Object.values(now.hut.ways).every((c) => !c), now.hut.ways);
done();

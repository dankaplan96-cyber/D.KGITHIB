// POPIN-240's probe (tests/popin240.mjs). After every frame of play (or dialogue) the game steps, the frame's own
// actor cull is run as the render runs it (drawcull.js setFogCull + FarCull.hide, then restore: nothing else of the
// frame changes) and each person (and enemy) is DRAWN or not. The first frame one is drawn after it was not is an
// appearance, recorded with:
//   d, dHero   its distance from the camera and from Twinsen
//   why        the frame before: 'game' (the game hid it: not present, indoors, not placed yet), 'far' (left out by
//              the cull beyond the fog's end or the far reach), 'frustum' (left out by the cull: outside the view),
//              'scene' (a scene change, a cut-scene, a story reveal: not sampled)
//   moved      how far it is from where it was last sampled (a body put somewhere while hidden: a placement)
//   ndc        where its chest is on the screen ([-1, 1]: the middle is 0)
//   cut        the camera jumped (over 3 m or 25 degrees since the frame before: a re-centre, a cut-away)
//   covered    the lines from the camera to its head and to its chest are both blocked (physics.lineOfSight)
//   faded      the game drew its first frame at under full strength (POPIN.fade: the fade-in's level, < 1)
//   how        'door' (it came out of its door), or where the game showed it (the stack of the show)
// Also each frame: `late`, a body left out as outside the view while a joint of it (head, hands, feet) is in the view.
// Installed with page.evaluate(code); POP.area(name) labels what follows.
(async () => {
  const G = window.game, THREE = await import('three'), DC = await import('/src/engine/drawcull.js');
  let PM = null; try { PM = await import('/src/game/popin240.js'); } catch { PM = null; }
  const fr = new THREE.Frustum(), M = new THREE.Matrix4(), S = new THREE.Sphere(), fw = new THREE.Vector3(), v = new THREE.Vector3();
  const lastCam = { p: new THREE.Vector3(), q: new THREE.Quaternion(), ok: false };
  const POP = (window.POP = { cur: '-', prev: new Map(), events: [], late: [], frames: 0, drawnSum: 0, on: true, attrib: new Map(), inCull: false, staged: null,
    area: (a) => { POP.cur = a; POP.prev = new Map(); lastCam.ok = false; } });
  const shownChain = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
  // (who turned a body on: the stack of the last show of each root, where the game sets it — not the cull's own)
  const watchRoot = (a) => {
    const r = a?.rig?.root; if (!r || r.__popW) return;
    r.__popW = true; let vis = r.visible;
    Object.defineProperty(r, 'visible', { configurable: true, get: () => vis, set: (x) => {
      if (x && !vis && POP.on && !POP.inCull) POP.attrib.set(a, (new Error().stack || '').split('\n').slice(2, 7).map((s) => s.trim().replace(/^at /, '').replace(/\(?https?:\/\/[^/]+\/src\/game\//, '').replace(/\)$/, '').replace(/:\d+$/, '')).join(' < '));
      vis = x; } });
  };
  const jointsIn = (a) => {
    const j = a.rig?.j; if (!j) return false;
    for (const b of [j.head, j.armL?.hand, j.armR?.hand, j.legL?.foot, j.legR?.foot]) { if (!b) continue; b.getWorldPosition(v); if (fr.containsPoint(v)) return true; }
    return false;
  };
  const sample = () => {
    const st = G.state;
    if (!POP.on) return;
    if ((st !== 'play' && st !== 'dialog') || G.trans || G.cutscene || G.reveal?.on) { for (const [k, P] of POP.prev) POP.prev.set(k, { ...P, why: 'scene' }); lastCam.ok = false; return; }
    POP.frames++;
    const cam = G.camera; cam.updateMatrixWorld();
    M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(M);
    const cp = cam.position, farLim = Math.max(G.scene.fog?.far ?? 0, 250) + 10;
    const cut = lastCam.ok && (cp.distanceTo(lastCam.p) > 3 || cam.quaternion.angleTo(lastCam.q) > 0.44);
    lastCam.p.copy(cp); lastCam.q.copy(cam.quaternion); lastCam.ok = true;
    const ff = DC.fogFar(G.scene, cam); fw.set(0, 0, -1).transformDirection(cam.matrixWorld);
    const lists = [['npc', G.npcs], ['enemy', G.enemies]];
    // the game's own state, then the frame's cull as the render runs it
    const before = new Map();
    for (const [kind, L] of lists) for (const a of L || []) { const r = a?.rig?.root; if (!r || !a.pos) continue; watchRoot(a); before.set(a, !!r.parent && shownChain(r) && a.present !== false); }
    POP.inCull = true;
    DC.setFogCull(G.scene, cam); G.farCull.hide();
    const drawn = new Map(); for (const a of before.keys()) drawn.set(a, before.get(a) && shownChain(a.rig.root));
    G.farCull.restore(); DC.FOGCULL.cam = null; DC.FOGCULL.far = Infinity;
    POP.inCull = false;
    let nd = 0;
    for (const [kind, L] of lists) for (const a of L || []) {
      if (!before.has(a)) continue;
      const sc = a.rig.root.scale.y || 1, d = cp.distanceTo(a.pos);
      S.center.set(a.pos.x, a.pos.y + 0.9 * sc, a.pos.z); S.radius = 1.0 * sc;
      let why = null;
      if (!before.get(a)) why = 'game';
      else if (!drawn.get(a)) {
        const depth = (S.center.x - cp.x) * fw.x + (S.center.y - cp.y) * fw.y + (S.center.z - cp.z) * fw.z - S.radius;
        why = d >= farLim || (ff < Infinity && depth > ff) ? 'far' : 'frustum';
        if (why === 'frustum' && kind === 'npc' && jointsIn(a)) POP.late.push({ area: POP.cur, id: a.def?.id || '?', d: +d.toFixed(1), t: +G.time.toFixed(2) });
      }
      if (!why) nd++;
      const P = POP.prev.get(a);
      if (!why && P && P.why) {
        v.copy(S.center).project(cam);
        const covered = !G.physics.lineOfSight(cp.x, cp.y, cp.z, a.pos.x, a.pos.y + 1.5 * sc, a.pos.z) && !G.physics.lineOfSight(cp.x, cp.y, cp.z, a.pos.x, a.pos.y + 0.9 * sc, a.pos.z);
        const hd = Math.hypot(a.pos.x - G.hero.pos.x, a.pos.z - G.hero.pos.z);
        const fade = PM?.fadeOf?.(a);
        POP.events.push({ area: POP.cur, id: a.def?.id || a.id || '?', kind, why: P.why, d: +d.toFixed(1), dHero: +hd.toFixed(1), moved: P.x != null ? +Math.hypot(a.pos.x - P.x, a.pos.z - P.z).toFixed(1) : null,
          ndc: [+v.x.toFixed(2), +v.y.toFixed(2)], cut, covered, faded: fade != null && fade < 1, farLim: Math.round(farLim), fog: ff < Infinity ? Math.round(ff) : null, t: +G.time.toFixed(2),
          how: P.why === 'game' ? (P.inside ? 'door' : POP.attrib.get(a) || '') : '', ambient: !!a.ambient, staged: POP.staged });
      }
      POP.prev.set(a, { why, inside: !!a.inside, x: a.pos.x, z: a.pos.z });
    }
    POP.drawnSum += nd;
  };
  const f0 = G.frame.bind(G);
  G.frame = (dt, render) => { const r = f0(dt, render); try { sample(); } catch (e) { POP.err = String(e && e.stack || e).slice(0, 400); } return r; };
  POP.ready = true;
})();

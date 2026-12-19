// STALL-SPREAD (tests/stall-spread.mjs): the in-page probe of one stall or awning, as tests/ownerplay1212.mjs part 1
// probes Brosk's. window.__stallProbe(spec) → { jumps, head, ring, talks }.
// spec (world metres): { name, c: [x, z], f: [fx, fz] (the front: toward the buyers), counter: { x0, x1, a0, a1 } (lateral
// and along-f extent from c; null: none), aw: { x0, x1, a0, a1, y0, y1 } (the canvas's volume, y over the ground at c),
// keepers: [{ id, x, z, a }], jumps: true|false, stand: along-f distance of the head probe's walk-up target }
// A "cut": a ray from the lens to a point of Twinsen (chest 1.0, head 1.6) or the speaker's head hits a drawn opaque mesh
// that is nobody's, at a point inside the canvas's volume (a faded canvas is transparent: no cut). Rays see every layer
// (drawbatch.js takes batched pieces out of every layer and draws them as 'drawBatch' meshes, which no ray then sees but
// as the batch). Cuts leave the batches out (only pieces that cast no shadow are batched; every faded canvas casts one),
// and bunting ('…flags'). The head's measure keeps the batches (a batched canvas: stage 2's).
// The head (b, and in jumps, ring and talks): measured against the canvas whatever its opacity (faded or not) and from
// either side of a one-sided face: how near it is, not whether it is drawn.
(() => {
  const G = window.game;
  let THREE = null;
  const r2 = (v) => +(+v).toFixed(2);
  window.__stallProbe = async (spec) => {
    THREE ||= await import('three');
    const h = G.hero, [cx, cz] = spec.c, [fx, fz] = spec.f, lx = fz, lz = -fx;   // (lateral axis: f turned −90°)
    const W = (l, a) => [cx + lx * l + fx * a, cz + lz * l + fz * a];
    const L = (x, z) => { const dx = x - cx, dz = z - cz; return [dx * lx + dz * lz, dx * fx + dz * fz]; };
    const y0 = spec.y ?? G.physics.groundAt(...W(0, (spec.counter?.a1 ?? 0) + 2.5), 50);
    const C = spec.counter;
    const inCounter = () => { if (!C) return false; const [l, a] = L(h.pos.x, h.pos.z); return l > C.x0 && l < C.x1 && a > C.a0 && a < C.a1; };
    const put = (x, z, ang) => { const y = G.physics.groundAt(x, z, y0 + 2.5); h.pos.set(x, y, z); h.prevPos?.set?.(x, y, z); h.onGround = true; h.vy = 0; h.vel?.set?.(0, 0); h.angle = ang; h.sync?.(); h.setBehaviour('normal'); };
    const angTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
    const keepers = (spec.keepers || []).map((k) => ({ ...k, n: G.npcs.find((n) => n.def.id === k.id && n.present) })).filter((k) => k.n);
    const hold = () => { for (const k of keepers) { k.n.placeAt({ x: k.x, z: k.z, a: k.a }); k.n.track = null; k.n.controlled = true; } };
    const free = () => { for (const k of keepers) k.n.controlled = false; };
    // the canvas cut judge
    const ray = new THREE.Raycaster(), cam = G.camera; ray.layers.enableAll();
    const chars = () => { const s = new Set(); for (const a of [G.hero, ...G.npcs]) if (a?.rig?.root) s.add(a.rig.root); return s; };
    const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    const meshes = (all = false) => { const cs = chars(), isC = (o) => { for (let p = o; p; p = p.parent) if (cs.has(p)) return true; return false; }, out = [];
      G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh || o.isBatchedMesh) && !o.isSprite && !isC(o) && (all || !o.userData.drawBatch) && !o.userData.shadowProxy) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && (all || (!m.transparent && !/flags$/.test(o.name))) && m.opacity !== 0 && m.colorWrite !== false && vis(o)) out.push(o); } });
      return out; };
    const all3 = () => meshes(true);
    // (the head's rays: both sides of every face, the materials' own side put back after)
    const both = (fn) => { const keep = new Map(); G.scene.traverse((o) => { const m = o.material; if (m && !Array.isArray(m) && m.side !== THREE.DoubleSide) { keep.set(m, m.side); m.side = THREE.DoubleSide; } }); try { return fn(); } finally { for (const [m, sd] of keep) m.side = sd; } };
    const A = spec.aw;
    const inAw = (p) => { const [l, a] = L(p.x, p.z), dy = p.y - y0; return l > A.x0 && l < A.x1 && a > A.a0 && a < A.a1 && dy > A.y0 && dy < A.y1; };
    const cutTo = (M, x, y, z) => {
      cam.updateMatrixWorld(); const o = cam.getWorldPosition(new THREE.Vector3()), d = new THREE.Vector3(x, y, z).sub(o), len = d.length();
      ray.set(o, d.normalize()); ray.near = Math.max(0.12, cam.near); ray.far = len - 0.15;
      const hit = ray.intersectObjects(M, false).find((x) => inAw(x.point));
      return hit ? (hit.object.name || hit.object.parent?.name || hit.object.type) : '';
    };
    const look = (M, sp) => { const p = h.pos, out = [cutTo(M, p.x, p.y + 1.0, p.z), cutTo(M, p.x, p.y + 1.6, p.z)];
      if (sp?.pos) { const hb = sp.rig?.j?.head ? sp.rig.j.head.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(sp.pos.x, sp.pos.y + 1.5, sp.pos.z); out.push(cutTo(M, hb.x, hb.y, hb.z)); }
      return out.filter(Boolean); };
    // his head as a sphere from the head joint to his height's tip; the nearest point of the canvas (inside its volume)
    // to it, by 50 rays out of its middle: clear = that distance − the radius (0.3: nothing within 0.3 m)
    const DIRS = []; for (let i = 0; i < 50; i++) { const y = 1 - (i + 0.5) / 25, r = Math.sqrt(1 - y * y), t = i * 2.39996; DIRS.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r)); }
    let hw = '';   // (the nearest thing's name, of the last headClear)
    const headClear = () => both(() => {
      const M = all3(); h.rig.root.updateMatrixWorld(true);
      const hb = h.rig.j.head.getWorldPosition(new THREE.Vector3()), tip = h.pos.y + (h.rig.height ?? 2.164) * h.rig.root.scale.y, r = Math.max(0.08, (tip - hb.y) / 2), c = new THREE.Vector3(hb.x, (hb.y + tip) / 2, hb.z);
      let best = 0.3 + r; hw = '';
      for (const d of DIRS) { ray.set(c, d); ray.near = 0; ray.far = r + 0.3; const hit = ray.intersectObjects(M, false).find((x) => inAw(x.point)); if (hit && hit.distance < best) { best = hit.distance; hw = hit.object.name || hit.object.parent?.name || hit.object.type; } }
      return r2(best - r);
    });
    const out = { name: spec.name, jumps: [], head: null, ring: [], talks: [], keepers: keepers.map((k) => k.id) };
    // (spec.aside: people the story stands before the counter, moved 6 m aside for the whole probe and put back after)
    const aside = (spec.aside || []).map((id) => G.npcs.find((n) => n.def.id === id && n.present)).filter(Boolean).map((n) => ({ n, x: n.pos.x, z: n.pos.z, a: n.angle ?? 0 }));
    for (const o of aside) { o.n.placeAt({ x: o.x + lx * 6, z: o.z + lz * 6, a: o.a }); o.n.controlled = true; }
    out.aside = aside.map((o) => o.n.def.id);

    // a) running jumps at the counter: from in front at three offsets, from each end
    if (C && spec.jumps !== false) {
      hold();
      const mid = (C.a0 + C.a1) / 2, runs = [[0, C.a1 + 3.2], [C.x0 * 0.55, C.a1 + 3.0], [C.x1 * 0.55, C.a1 + 3.0], [C.x0 - 3.4, mid], [C.x1 + 3.4, mid]];
      // (dense: run-ups of 1.4 … 4.4 m at five places along the front, and 1.6 / 2.6 m from each end)
      if (spec.dense) for (const d of [1.4, 2.0, 2.6, 3.8, 4.4]) for (const k of [-0.8, -0.4, 0, 0.4, 0.8]) runs.push([k < 0 ? -k * C.x0 : k * C.x1, C.a1 + d]);
      if (spec.dense) for (const d of [1.6, 2.6]) runs.push([C.x0 - d, mid], [C.x1 + d, mid]);
      for (const [l, a] of runs) {
        const [x, z] = W(l, a), [tx, tz] = W(Math.max(C.x0 + 0.2, Math.min(C.x1 - 0.2, l)), mid);
        put(x, z, angTo(x, z, tx, tz)); h.setBehaviour('athletic');
        let landedIn = 0, maxY = 0, over = 0, headMin = 0.3; const M = meshes();
        P.holdFor(['ArrowUp'], 0.35); P.holdFor(['ArrowUp', 'Space'], 0.05);
        for (let i = 0; i < 60; i++) { P.holdFor(['ArrowUp'], 1 / 30); maxY = Math.max(maxY, h.pos.y - y0); const ins = inCounter(); if (ins && h.onGround) landedIn++; if (ins && !h.onGround) over++; if (ins) headMin = Math.min(headMin, headClear()); }
        h.setBehaviour('normal');
        const [el, ea] = L(h.pos.x, h.pos.z), endIn = inCounter(), behind = ea < C.a0 && el > C.x0 - 0.5 && el < C.x1 + 0.5;
        // then can he walk off? four headings, 1.2 s each (dense: only where he came down inside or ended in it)
        const moved = []; if (!spec.dense || landedIn || endIn) for (const ang of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const px = h.pos.x, pz = h.pos.z; h.angle = ang; P.holdFor(['ArrowUp'], 1.2); moved.push(r2(Math.hypot(h.pos.x - px, h.pos.z - pz))); }
        out.jumps.push({ from: [r2(l), r2(a)], landedIn: landedIn > 0, inFrames: landedIn, over, crossed: ea < C.a0, behind, endIn, headMin, end: [r2(el), r2(ea)], maxY: r2(maxY), moved });
      }
      free();
    }
    // b) the head: walked straight up to the counter's (or the cover's) front middle, stopped there; the cover's lowest
    //    point over his head's circle (rays up from 1.4 m over his feet), against his height's tip
    {
      hold();
      const sa = spec.stand ?? (C ? C.a1 : 0), [x, z] = W(0, sa + 2.2), [tx, tz] = W(0, sa - 1.5);
      put(x, z, angTo(x, z, tx, tz)); P.holdFor(['ArrowUp'], 2.0); G.step(0.4);
      const M = all3(), tip = h.pos.y + (h.rig.height ?? 2.164), hc = headClear();
      let low = Infinity, what = '';
      both(() => { for (const [dx, dz] of [[0, 0], [0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1], [0.07, 0.07], [-0.07, 0.07], [0.07, -0.07], [-0.07, -0.07]]) {
        ray.set(new THREE.Vector3(h.pos.x + dx, h.pos.y + 1.4, h.pos.z + dz), new THREE.Vector3(0, 1, 0)); ray.near = 0; ray.far = 2.5;
        const hit = ray.intersectObjects(M, false).find((x) => inAw(x.point)); if (hit && hit.point.y < low) { low = hit.point.y; what = hit.object.name || hit.object.parent?.name || hit.object.type; }
      } });
      const [hl, ha] = L(h.pos.x, h.pos.z);
      out.head = { at: [r2(hl), r2(ha)], tip: r2(tip - y0), cover: low === Infinity ? null : r2(low - y0), clear: low === Infinity ? null : r2(low - tip), sphere: hc, sphereWhat: hw, what };
      free();
    }
    // c) play: walked up to points round the stall, then standing; the canvas between the lens and him?
    {
      hold();
      const ext = spec.ring || { l: Math.max(Math.abs(A.x0), Math.abs(A.x1)) + 0.7, a0: A.a0 - 0.7, a1: A.a1 + 0.7 };
      const am = (ext.a0 + ext.a1) / 2, ar = (ext.a1 - ext.a0) / 2;
      for (let k = 0; k < 12; k++) {
        const t = (k / 12) * Math.PI * 2, l = Math.sin(t) * ext.l, a = am + Math.cos(t) * ar, [x, z] = W(l, a), [sx, sz] = W(Math.sin(t) * (ext.l + 3.5), am + Math.cos(t) * (ar + 3.5));
        if (G.physics.overlapAt(x, z, y0, h.radius) > 0.05) { out.ring.push({ k, skip: 'solid' }); continue; }
        put(sx, sz, angTo(sx, sz, x, z)); G.camRig?.lba && (G.camRig.lba.init = false); G.step(0.3);
        for (let i = 0; i < 70 && Math.hypot(h.pos.x - x, h.pos.z - z) > 0.35; i++) { h.angle = angTo(h.pos.x, h.pos.z, x, z); P.holdFor(['ArrowUp'], 1 / 20); }
        const cuts = []; let hm = 0.3; for (let i = 0; i < 3; i++) { G.step(0.3); const M = meshes(); cuts.push(...look(M)); hm = Math.min(hm, headClear()); }
        const [hl, ha] = L(h.pos.x, h.pos.z);
        out.ring.push({ k, at: [r2(hl), r2(ha)], cuts: [...new Set(cuts)], head: hm });
      }
      free();
    }
    // d) talks: each keeper, walked up to from in front until the prompt is theirs, E; the canvas during the talk
    for (const k of keepers) {
      hold();
      const [kl] = L(k.x, k.z), [x, z] = W(kl, (C ? C.a1 : 1) + 3.5);
      put(x, z, angTo(x, z, k.x, k.z)); G.camRig?.lba && (G.camRig.lba.init = false); G.step(0.3);
      let tg = P.target();
      for (let i = 0; i < 80 && !(tg?.kind === 'npc' && tg.id === k.id); i++) { h.angle = angTo(h.pos.x, h.pos.z, k.n.pos.x, k.n.pos.z); P.holdFor(['ArrowUp'], 1 / 20); tg = P.target(); }
      const d = r2(Math.hypot(h.pos.x - k.n.pos.x, h.pos.z - k.n.pos.z)), [hl, ha] = L(h.pos.x, h.pos.z);
      k.n.controlled = false;
      P.tap('KeyE', 0.1);
      const talked = G.state === 'dialog' || G.state === 'shop', who = G.speaker?.def?.id ?? null, cuts = [];
      let hm = 0.3;
      for (let i = 0; i < 45 && G.state === 'dialog'; i++) { G.step(1 / 30); if (i % 9 === 8) { const M = meshes(); cuts.push(...look(M, G.speaker && G.speaker !== h ? G.speaker : k.n)); hm = Math.min(hm, headClear()); } }
      out.talks.push({ id: k.id, tg: tg?.id ?? null, d, at: [r2(hl), r2(ha)], talked, inCounter: inCounter(), cuts: [...new Set(cuts)], head: hm });
      P.settle(); G.step(0.3);
    }
    // e) running jumps from behind (the keeper's side), keepers held at their places: spec.back = along-f start (<a0)
    out.back = [];
    if (C && spec.back != null) {
      hold();
      const mid = (C.a0 + C.a1) / 2;
      for (const l of [0, C.x0 * 0.55, C.x1 * 0.55]) {
        const [x, z] = W(l, spec.back), [tx, tz] = W(l, mid);
        if (G.physics.overlapAt(x, z, y0, h.radius) > 0.05) { out.back.push({ from: [r2(l), spec.back], skip: 'solid' }); continue; }
        put(x, z, angTo(x, z, tx, tz)); h.setBehaviour('athletic');
        let landedIn = 0, over = 0;
        P.holdFor(['ArrowUp'], 0.35); P.holdFor(['ArrowUp', 'Space'], 0.05);
        for (let i = 0; i < 60; i++) { P.holdFor(['ArrowUp'], 1 / 30); const ins = inCounter(); if (ins && h.onGround) landedIn++; if (ins && !h.onGround) over++; }
        h.setBehaviour('normal');
        const [el, ea] = L(h.pos.x, h.pos.z), endIn = inCounter();
        const moved = []; for (const ang of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const px = h.pos.x, pz = h.pos.z; h.angle = ang; P.holdFor(['ArrowUp'], 1.2); moved.push(r2(Math.hypot(h.pos.x - px, h.pos.z - pz))); }
        out.back.push({ from: [r2(l), spec.back], landedIn: landedIn > 0, over, endIn, crossed: ea > C.a1, end: [r2(el), r2(ea)], moved });
      }
      free();
    }
    // f) an old save's rest point: put at spec.rest [{ l, a, y }] (y over the ground: where the old collider let him stand),
    //    a second of nothing, then can he walk off? four headings, 1.2 s each
    out.rest = [];
    for (const r of spec.rest || []) {
      const [x, z] = W(r.l, r.a);
      h.pos.set(x, y0 + r.y, z); h.prevPos?.set?.(x, y0 + r.y, z); h.vy = 0; h.vel?.set?.(0, 0); h.onGround = false; h.angle = 0; h.sync?.(); h.setBehaviour('normal');
      G.step(1.0);
      const settled = r2(h.pos.y - y0), moved = [];
      for (const ang of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const px = h.pos.x, pz = h.pos.z; h.angle = ang; P.holdFor(['ArrowUp'], 1.2); moved.push(r2(Math.hypot(h.pos.x - px, h.pos.z - pz))); }
      out.rest.push({ at: [r.l, r.a, r.y], settled, moved, endIn: inCounter() });
    }
    for (const o of aside) { o.n.placeAt({ x: o.x, z: o.z, a: o.a }); o.n.controlled = false; }
    free();
    return out;
  };
})();

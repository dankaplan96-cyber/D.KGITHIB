// STANCE-2412 (row 508; `?stance2412=old`): the skirts hang and swing, the people stand each in a quiet way of their own; Twinsen, Zoé, Arthur, the Grobos and the Wannies as before.
//   node tests/stance2412.mjs        LOOKS=tarra,gilbert   only these bodies    OUT=<file.json>  every row
//   COST=1 node tests/stance2412.mjs        only what a frame costs (check 9), three times; on a PC with nothing else running
// Two pages of the same game, the way before and the new one; the same bodies through the same moves in both, no picture needed.
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check } = checker({ info: 'always' }), COST = !!process.env.COST;
const { browser, page } = await launch({ width: 640, height: 360 }), P = {};
const setUp = async (pg, q) => {
  await open(pg, '?nocine&seed=7' + q);
  await pg.evaluate(async () => {
    window.CHR = await import('/src/game/characters.js'); window.WH = await import('/src/game/workhands.js'); const T3 = await import('three'), V = new T3.Vector3();
    const rnd = () => { let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); };
    // a body of this look as the game makes a person: its own rig, dressed as Actor's constructor does it
    window.make = async (look, id = look) => { rnd(); await CHR.loadPolys([look]); const r = CHR.createCharacter(look, {}), a = { rig: r, def: { id, char: look }, pos: r.root.position, angle: 0, present: true }; WH.workHands(game, a); r.contact = null; r.blinkT = 99; r.fidgetT = 99; r.sacT = 99; r.t = 1; r.plantIfFits?.(); return r; };
    window.go = (r, anim, secs, speed, each, turn = 0, dt = 1 / 60) => { r.play(anim); for (let i = 0; i < Math.round(secs / dt); i++) { r.root.position.z += speed * dt; r.root.rotation.y += turn * dt; r.update(dt, speed); each && each(i); } };
    const J = (r, skirt) => { const o = []; for (const b of r.mesh.skeleton.bones) if (skirt || !/^skirt/.test(b.name)) o.push(b.rotation.x, b.rotation.y, b.rotation.z, b.position.x, b.position.y, b.position.z); return o; };
    // the joints in every frame of a move, as one number (FNV over the doubles' bits: the last digit counts)
    const F = new Float64Array(1), B = new Uint32Array(F.buffer), mix = (h, v) => { F[0] = v; h = Math.imul(h ^ B[0], 16777619); return Math.imul(h ^ B[1], 16777619); };
    window.trace = async (look, id, moves, skirt) => { const o = {}; for (const [k, ...m] of moves) { const r = await make(look, id); let h = 0x811c9dc5 | 0; for (const [anim, secs, speed, turn] of m) go(r, anim, secs, speed, () => { for (const v of J(r, skirt)) h = mix(h, v); }, turn); o[k] = h >>> 0; } return o; };
    // the legs against the cloth
    const isSk = /^skirt/, isLeg = /^(hip|knee|foot)[LR]$/;
    window.parts = (r) => {
      const m = r.mesh, g = m.geometry, names = m.skeleton.bones.map((b) => b.name), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = g.attributes.position.count, I = g.index?.array, cloth = new Uint8Array(n), T = [], L = [], seen = new Set(), Q = g.attributes.position;
      const share = (v, re) => { let w = 0; for (let k = 0; k < 4; k++) if (re.test(names[si.getComponent(v, k)] || '')) w += sw.getComponent(v, k); return w; };
      for (let t = 0; t < (I ? I.length : n) / 3; t++) { const [a, b, c] = [0, 1, 2].map((k) => (I ? I[t * 3 + k] : t * 3 + k)); if ((share(a, isSk) + share(b, isSk) + share(c, isSk)) / 3 > 0.15) { T.push(a, b, c); cloth[a] = cloth[b] = cloth[c] = 1; } }
      for (let v = 0; v < n; v++) { if (cloth[v] || share(v, isLeg) < 0.6) continue; const k = [Q.getX(v), Q.getY(v), Q.getZ(v)].map((x) => Math.round(x * 300)).join(); if (!seen.has(k)) { seen.add(k); L.push(v); } }
      return { m, T, L, hem: [...new Set(T)], w: new Float32Array(n * 3) };
    };
    // how far a leg stands out past the cloth at its own height, on the level line from the pelvis (m), and how deep the hem is from front to back
    window.poke = (r, q) => {
      const { m, T, L, hem, w: o } = q; r.root.updateMatrixWorld(true); m.skeleton.update();
      for (const v of [...hem, ...L]) { V.fromBufferAttribute(m.geometry.attributes.position, v); m.applyBoneTransform(v, V); V.applyMatrix4(m.matrixWorld); o[v * 3] = V.x; o[v * 3 + 1] = V.y; o[v * 3 + 2] = V.z; }
      r.j.hips.getWorldPosition(V); const ax = V.x, az = V.z, sn = Math.sin(r.root.rotation.y), cs = Math.cos(r.root.rotation.y); let worst = 0, zf = -9, zb = 9;
      for (const v of hem) { const f = (o[v * 3] - ax) * sn + (o[v * 3 + 2] - az) * cs; zf = Math.max(zf, f); zb = Math.min(zb, f); }
      for (const v of L) {
        const px = o[v * 3] - ax, py = o[v * 3 + 1], pz = o[v * 3 + 2] - az, d = Math.hypot(px, pz); if (d < 0.03) continue; const dx = px / d, dz = pz / d; let far = -1;
        for (let t = 0; t < T.length; t += 3) {
          const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, y0 = o[a + 1] - py, y1 = o[b + 1] - py, y2 = o[c + 1] - py; if ((y0 > 0 && y1 > 0 && y2 > 0) || (y0 < 0 && y1 < 0 && y2 < 0)) continue;
          const S = []; for (const [i, k, u, x] of [[a, b, y0, y1], [b, c, y1, y2], [c, a, y2, y0]]) if ((u < 0) !== (x < 0)) { const f = u / (u - x); S.push(o[i] + (o[k] - o[i]) * f - ax, o[i + 2] + (o[k + 2] - o[i + 2]) * f - az); }
          if (S.length < 4) continue; const c1 = dx * S[1] - dz * S[0], c2 = dx * S[3] - dz * S[2]; if ((c1 < 0) === (c2 < 0)) continue; const f = c1 / (c1 - c2), s = (S[0] + (S[2] - S[0]) * f) * dx + (S[1] + (S[3] - S[1]) * f) * dz; if (s > far) far = s;
        }
        if (far > 0 && d - far > worst) worst = d - far;
      }
      return [worst, zf - zb];
    };
    window.skirts = async (look) => {
      let r = await make(look); if (!r.j.skirt || !r.mesh?.skeleton) return null; const q = parts(r); if (q.T.length < 90) return null; const o = { look, tris: q.T.length / 3 }; go(r, 'idle', 0.5, 0); o.rest = poke(r, q)[1];
      for (const [k, sp] of [['slow', 0.5], ['walk', 0.95], ['fast', 1.5]]) { r = await make(look); q.m = r.mesh; go(r, 'idle', 0.3, 0); go(r, 'walk', 1.2, sp); let w = 0, d = 0; go(r, 'walk', 1.3, sp, (i) => { if (i % 3) return; const p = poke(r, q); w = Math.max(w, p[0]); d = Math.max(d, p[1]); }); o[k] = [w, d]; }
      let w = 0; go(r, 'idle', 1.2, 0, (i) => { if (i % 4 === 0) w = Math.max(w, poke(r, q)[0]); }); o.stop = w;
      w = 0; go(r, 'idle', 1.2, 0, (i) => { if (i % 4 === 0) w = Math.max(w, poke(r, q)[0]); }, 2.4); o.turn = w;
      // a stair of 17 cm steps, 30 cm deep, up and down
      for (const [k, up] of [['up', 1], ['down', -1]]) { r = await make(look); q.m = r.mesh; go(r, 'idle', 0.3, 0); w = 0; go(r, 'walk', 2, 0.8, (i) => { r.root.position.y = up * 0.17 * (r.root.position.z / 0.3 - 0.5); if (i > 40 && i % 3 === 0) w = Math.max(w, poke(r, q)[0]); }); o[k] = w; }
      r = await make(look); go(r, 'walk', 1, 0.95); const s = [r.j.skirt.F, r.j.skirt.B]; go(r, 'idle', 2, 0); let mv = 0, was = s.map((b) => b.rotation.x); go(r, 'idle', 1, 0, () => { mv = Math.max(mv, ...s.map((b, i) => Math.abs(b.rotation.x - was[i]))); was = s.map((b) => b.rotation.x); }); o.still = mv;
      return o;
    };
    // the way a person stands: hands and elbows, how far the arm's guard had to push, the feet
    window.stands = async (id, look) => {
      const r = await make(look, id); go(r, 'idle', 3, 0); r.root.updateMatrixWorld(true); const p = (b) => { b.getWorldPosition(V); return [V.x, V.y, V.z]; }, A = r._ac;
      return { id, look, way: r.quiet?.way?.way || null, side: r.quiet?.way?.side, hands: ['R', 'L'].map((s) => p(r.j['arm' + s].hand)), elbows: ['R', 'L'].map((s) => p(r.j['arm' + s].el)), push: A ? [Math.hypot(...A.R), Math.hypot(...A.L)] : [0, 0], feet: ['R', 'L'].map((s) => p(r.j['leg' + s].foot)[1]) };
    };
  });
};
await setUp(page, '&stance2412=old'); P.old = page; P.now = await browser.newPage(); P.now.setDefaultTimeout(600000); page.setDefaultTimeout(600000); await setUp(P.now, '');
const both = async (f, a) => [await P.old.evaluate(f, a), await P.now.evaluate(f, a)];
const who = await P.now.evaluate(() => game.npcs.filter((n) => n.def.char && CHR.LOOKS[n.def.char]).map((n) => [n.def.id, n.def.char])), only = process.env.LOOKS?.split(','), rows = {};
if (!COST) {
// 1. the three heroes: every joint, every frame, to the last digit
const M = [['idle', ['idle', 6, 0, 0]], ['walk and stop', ['idle', 0.5, 0, 0], ['walk', 3, 0.95, 0], ['idle', 2, 0, 0]], ['run', ['run', 2, 3.4, 0]], ['turn', ['idle', 2, 0, 2.4]], ['talk', ['talk', 2, 0, 0]], ['kneel', ['kneelWork', 1, 0, 0]]];
const h = []; for (const l of ['twinsen', 'zoe', 'arthur']) { const [a, b] = await both(([l, M]) => trace(l, l, M, true), [l, M]); for (const k in a) h.push([l, k, a[k] === b[k]]); }
const real = await P.now.evaluate(() => [game.hero.rig, ...game.npcs.filter((n) => ['zoe', 'arthur'].includes(n.def.char)).map((n) => n.rig)].map((r) => r.quiet === undefined));
check('1 Twinsen, Zoé and Arthur: every joint the same in every frame, to the last digit', h.every((x) => x[2]) && real.length >= 3 && real.every(Boolean), { moves: h.length, not: h.filter((x) => !x[2]).map((x) => x.slice(0, 2)), inTheGame: real.length });
const looks = [...new Set(who.map((w) => w[1]))].filter((l) => !['twinsen', 'zoe', 'arthur'].includes(l) && (!only || only.includes(l)));
// 10. the Grobos and the Wannies: the same, and the line in stance2412.js that leaves them out names all of these two peoples and nobody else
const rest = await P.now.evaluate(async () => { const { AS_BEFORE } = await import('/src/game/stance2412.js'); return Object.entries(CHR.LOOKS).filter(([k, v]) => AS_BEFORE.test(k) !== (v.race === 'grobo' || v.race === 'mole')).map((x) => x[0]); }), same = await P.now.evaluate((L) => L.filter((l) => ['grobo', 'mole'].includes(CHR.LOOKS[l].race)), looks), moved = [];
for (const l of same) { const [a, b] = await both(([l, M]) => trace(l, l, M, true), [l, M]); for (const k in a) if (a[k] !== b[k]) moved.push([l, k]); }
check('10 the Grobos and the Wannies: every joint the same in every frame, to the last digit', (only || same.length > 10) && !moved.length && !rest.length, { bodies: same.length, not: moved.slice(0, 8), line: rest });
// 2. everybody else: nothing but the idle and the skirt
const M2 = [['talk', ['talk', 1.5, 0, 0]], ['listen', ['listen', 1.5, 0, 0]], ['walk', ['walk', 1.5, 0.95, 0]], ['run', ['run', 1, 3, 0]], ['kneelWork', ['kneelWork', 1, 0, 0]], ['tinker', ['tinker', 1, 0, 0]], ['sit', ['sit', 1, 0, 0]]], diff = [];
for (const l of looks) { const [a, b] = await both(([l, M2]) => trace(l, l, M2, false), [l, M2]); for (const k in a) if (a[k] !== b[k]) diff.push([l, k]); }
const sat = []; for (const l of looks) { const [a, b] = await both(([l, m]) => trace(l, l, m, true), [l, M2.slice(4)]); for (const k in a) if (a[k] !== b[k]) sat.push([l, k]); }
check('2 talking, listening, walking, working and sitting: every joint but the skirt\'s as before, and at work and sitting the skirt\'s as well', !diff.length && !sat.length, { bodies: looks.length, moves: M2.length, not: [...diff, ...sat].slice(0, 8) });
// 3. the skirts
const sk = []; for (const l of looks) { if (same.includes(l)) continue; const [a, b] = await both((l) => skirts(l), l); if (a && b) sk.push({ l, a, b }); } rows.skirts = sk;
const mid = (L) => L.sort((x, y) => x - y)[L.length >> 1], mm = (v) => Math.round(v * 1000), worse = sk.filter(({ a, b }) => ['slow', 'walk', 'fast'].some((k) => b[k][0] > Math.max(0.01, a[k][0] + 0.004)) || b.stop > Math.max(0.01, a.stop + 0.004) || b.turn > Math.max(0.01, a.turn + 0.004) || b.up > Math.max(0.01, a.up + 0.004) || b.down > Math.max(0.01, a.down + 0.004));
// (solidnpc.mjs found it: the panels' turn round y is this file's own, and stayed on a person who sat down out of a turning walk)
const turned = await both((l) => (async () => { const o = {}; for (const k of l) { const r = await make(k); if (!r.j.skirt) continue; o[k] = {}; for (const act of ['sit', 'kneelWork', 'tinker']) { const q = await make(k); go(q, 'walk', 1.7, 1.3, null, 2.5); go(q, act, 1.5, 0); o[k][act] = ['F', 'B', 'L', 'R'].flatMap((n) => { const e = q.j.skirt[n].rotation; return [e.x, e.y, e.z]; }); } } return o; })(), looks);
const askew = []; let panels = 0; for (const l in turned[0]) for (const act in turned[0][l]) { panels++; const m = Math.max(...turned[0][l][act].map((v, i) => Math.abs(v - turned[1][l][act][i]))); if (!(m < 2e-3)) askew.push([l, act, +m.toFixed(3)]); }
check('11 who sits, kneels or works straight out of a turning walk: the skirt lies as before after a second and a half', panels > (only ? 2 : 100) && !askew.length, { tried: panels, not: askew.slice(0, 8) });
check('3 no leg through the cloth, at three paces, at a stop, in a turn on the spot, up and down a stair (more than 1 cm, or than before)', sk.length > 5 && !worse.length, { skirts: sk.length, mostMm: mm(Math.max(...sk.map(({ b }) => Math.max(b.slow[0], b.walk[0], b.fast[0], b.stop, b.turn, b.up, b.down)))), mostBefore: mm(Math.max(...sk.map(({ a }) => Math.max(a.slow[0], a.walk[0], a.fast[0], a.stop, a.turn, a.up, a.down)))), not: worse.map(({ l, a, b }) => [l, ...['slow', 'walk', 'fast'].map((k) => [mm(a[k][0]), mm(b[k][0])]), ...['stop', 'turn', 'up', 'down'].map((k) => [mm(a[k]), mm(b[k])])]) });
const open2 = (k, w) => mid(sk.map((s) => s[w][k][1] / s.b.rest)); check('4 the hem no longer opens like a lampshade (its depth in a walk against standing, the middle of all)', open2('walk', 'b') < 1 + (open2('walk', 'a') - 1) * 0.5, { before: +open2('walk', 'a').toFixed(2), now: +open2('walk', 'b').toFixed(2), fast: [+open2('fast', 'a').toFixed(2), +open2('fast', 'b').toFixed(2)] });
check('5 still when they stand (rad a frame, two seconds after a stop)', sk.every(({ b }) => b.still < 1e-3), { most: +Math.max(...sk.map(({ b }) => b.still)).toExponential(1) });
// 6. the standing
const st = []; for (const [id, l] of who) if (looks.includes(l)) { const [a, b] = await both(([id, l]) => stands(id, l), [id, l]); st.push({ a, b }); } rows.stands = st;
const again = []; for (const { b } of st) again.push(await P.now.evaluate(([i, l]) => stands(i, l), [b.id, b.look])); const n = st.reduce((o, { b }) => ((o[b.way] = (o[b.way] || 0) + 1), o), {});
check('6 each person always the same way, and no one way for more than a third', again.every((x, i) => x.way === st[i].b.way && x.side === st[i].b.side) && Math.max(...Object.entries(n).filter(([k]) => k !== 'null').map((x) => x[1])) <= Math.ceil(st.length / 3), { people: st.length, ways: n });
const posed = st.filter(({ b }) => b.way), feet = posed.filter(({ a, b }) => b.feet.some((y, i) => Math.abs(y - a.feet[i]) > 0.025)), far = (x) => Math.max(...[...x.elbows, ...x.hands].map((e) => Math.hypot(e[0], e[2]))), wide = posed.filter(({ a, b }) => far(b) > Math.max(0.55, far(a) + 0.02)), shove = posed.filter(({ b }) => b.way !== 'lean' && b.way !== 'hip' && b.way !== 'rest' && Math.max(...(b.way === 'one' ? [b.push[b.side > 0 ? 0 : 1]] : b.push)) > 0.3);
check('7 the feet stay where they were on the ground (2.5 cm), elbows and hands inside a person\'s berth (0.55 m, or no wider than before), the arms clear of the body without being pushed', !feet.length && !wide.length && !shove.length, { feet: feet.map(({ a, b }) => [b.id, b.way, ...b.feet.map((y, i) => mm(y - a.feet[i]))]).slice(0, 6), wide: wide.map(({ a, b }) => [b.id, b.way, +far(a).toFixed(2), +far(b).toFixed(2)]).slice(0, 8), shove: shove.map(({ b }) => [b.id, b.way, ...b.push.map((x) => +x.toFixed(2))]).slice(0, 8) });
// 8. something in the hand: that arm as before
const hold = await both(async (L) => { const T3 = await import('three'), o = []; for (const [id, l] of L) for (const s of ['R', 'L']) { const r = await make(l, id); const m = new T3.Mesh(); r.j['arm' + s].hand.add(m); go(r, 'idle', 1.5, 0); const q = r.j['arm' + s]; o.push([id, s, ...[q.sh.rotation.x, q.sh.rotation.y, q.sh.rotation.z, q.el.rotation.x].map((v) => +v.toFixed(3))]); } return o; }, who.filter((w) => looks.includes(w[1])).slice(0, 40));
const drop = hold[0].filter((x, i) => x.slice(2).some((v, k) => Math.abs(v - hold[1][i][k + 2]) > 0.15)).map((x) => x.slice(0, 2)); check('8 an arm that holds something stays as it was', !drop.length, { arms: hold[0].length, not: drop.slice(0, 8) });
}
// 9. what a frame costs (all the game's people posed at once, reckoned for forty)
const cost = async (pg) => pg.evaluate(async (who) => { const R = []; for (const [id, l] of who) R.push(await make(l, id)); const t = (anim, sp) => { for (const r of R) r.play(anim); const run = () => { const t0 = performance.now(); for (let i = 0; i < 300; i++) for (const r of R) r.update(1 / 60, sp); return (performance.now() - t0) / 300; }; run(); return Math.min(run(), run(), run()); }; return { people: R.length, idle: t('idle', 0), walk: t('walk', 0.95) }; }, who);
for (let turn = COST ? 3 : 1; turn; turn--) {
const c = []; for (const k of ['old', 'now', 'old', 'now']) c.push(await cost(P[k])); const ms = (k, i) => +Math.min(c[i][k], c[i + 2][k]).toFixed(3);
const more = (k) => +((ms(k, 1) - ms(k, 0)) / c[0].people * 40).toFixed(3); check('9 a full square, forty people, costs at most 0.05 ms a frame more', more('idle') < 0.05 && more('walk') < 0.05, { fortyMore: [more('idle'), more('walk')], people: c[0].people, standing: [ms('idle', 0), ms('idle', 1)], walking: [ms('walk', 0), ms('walk', 1)] });
}
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(rows));
const fails = done(); await browser.close(); process.exit(fails ? 1 : 0);

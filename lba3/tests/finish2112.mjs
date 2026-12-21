// FINISH-2112 (the owner, 21.12: "check that stairs are connected properly, and that paths are built and marked properly,
// starting from Citadel"): every stair flight on Citadel's outdoors, measured.
//   Flights: the `stair` / `tread` colliders and the boxes a step might be (stood on, 4 cm – 3 m over the terrain), grouped
//   (pieces within 0.35 m of each other, one riser apart: 8–75 cm; stair pieces also level with each other); a group with no
//   stair piece needs three levels and risers within 15 cm of each other. The plaza's rings (cyl) by their shared centre.
//   Each flight is then measured along three lanes (20 / 50 / 80 % of its width), every 5 cm from 1.5 m before its
//   foot to 1.5 m past its head: the walk surface (physics, taken up the profile as a walker steps) and the drawn one.
//   FOOT  the first riser against the flight's own: FAIL over 15 cm more (a high first step), or none (the ground over
//         the bottom tread: buried). The drawn underside of the bottom tread over the ground (floating), FAIL over 15 cm.
//   TOP   past the top tread: FAIL a lip over the riser + 15 cm, or a drop over 15 cm (not where a wall or door stands).
//   RISE  inside the flight a riser over the flight's own + 15 cm (or over 0.55 m: one he can't take): FAIL.
//   DRAWN the drawn tread more than 6 cm off the walked one inside the flight: FAIL (feet in the stone or on air).
//   SIDE  each side, every 25 cm: the ground 0.3 m out more than 0.6 m under the tread with nothing that stops him
//         (collider) and nothing drawn there: FAIL (an open side). Drawn with no collider, or a collider with nothing
//         drawn: listed.
//   WALK  Twinsen walked up and down each lane by input (ArrowUp held, facing the far end each frame): FAIL a walk that
//         does not reach its end, or stalls (under 0.1 m of progress in 0.5 s).
// OLD=1: with ?finish2112=old (today's game before FINISH-2112) for the before numbers. REPORT=<file.json>: every flight.
// ONLY=x,z,r: the flights within r of x, z. SHOTS=<dir>: a picture of each flight (HUD hidden). Q=<query>: added.
// Automated runtime only (SwiftShader). SERVE=1 node tests/finish2112.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const OLD = !!process.env.OLD, REPORT = process.env.REPORT || '', SHOTS = process.env.SHOTS || '';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
const AREA = process.env.AREA || 'citadel';   // (AREA=desert: an outdoor area other than Citadel)
// WALKS='name:x0,z0,y0,x1,z1,y1;...' (area-local metres): walks by input from one point to the other, each reported with
// where it ended and at what height (a flight the scan groups wrongly, a landing's way off, a head that should stop him)
const WALKS = (process.env.WALKS || '').split(';').filter(Boolean).map((s) => { const [nm, v] = s.split(':'); return [nm, ...v.split(',').map(Number)]; });
const { browser, page, errs } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine&nobatch&allregions' + (OLD ? '&finish2112=old' : '') + (process.env.Q ? '&' + process.env.Q : ''));
await menu(page, 'new');
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/sweep.js', import.meta.url)) });
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/pathends.js', import.meta.url)) });
await ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } P.settle(); Object.assign(G.flags, { prologueDone: true, intro: true }); });
const AB = await ev(async (AREA) => { const r = await SW.scan(AREA === 'citadel' ? { bounds: { x0: -230, x1: 110, z0: -170, z1: 170 } } : { room: AREA }, { buildOnly: true }); return r.A; }, AREA);
console.log('area', AREA, JSON.stringify(AB));

const res = await ev(async ({ ONLY, AREA, AB, WALKS }) => {
  const G = game, Ph = G.physics, h = G.hero, keys = G.input.keys, STEP = 0.55;
  const r2 = (v) => Math.round(v * 100) / 100;
  const cit = AREA === 'citadel', inCit = (c) => (cit ? c.x > -230 && c.x < 110 && Math.abs(c.z) < 170 && c.top > -5 && c.top < 80 : c.x > AB.x0 && c.x < AB.x1 && c.z > AB.z0 && c.z < AB.z1 && c.top > AB.y0 && c.top < AB.y1);
  const here = () => G.room?.id ?? 'citadel', back = (x, z) => { if (cit) G.exitRoom({ x, z, a: 0 }, true, true); else G.enterRoom(AREA, { x, z, a: 0 }, true, true); G.step(0.5); };
  const flag = (c) => !!(c.stair || c.tread);
  const terr = (x, z) => Ph.terrain.heightAt(x, z);
  const steplike = (c) => c.type === 'box' && !c.noStand && !c.block && !c.fill && !c.rockToe && !c.lipGuard && Math.max(c.hw, c.hd) <= 12 && c.top - terr(c.x, c.z) > 0.04 && c.top - terr(c.x, c.z) < 3;
  const S = new Set(); for (const l of Ph.grid.values()) for (const c of l) if (inCit(c) && (flag(c) || steplike(c))) S.add(c);
  const L = [...S];
  const pts = (c) => {
    if (c.type === 'cyl') { const o = []; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; o.push([c.x + Math.sin(a) * c.r, c.z + Math.cos(a) * c.r]); if (c.ri > 0) o.push([c.x + Math.sin(a) * c.ri, c.z + Math.cos(a) * c.ri]); } return o; }
    const o = []; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) { const lx = u * c.hw, lz = v * c.hd; o.push([c.x + lx * c.cos + lz * c.sin, c.z - lx * c.sin + lz * c.cos]); } return o;
  };
  const near = (a, b) => pts(a).some(([x, z]) => Ph._inside(b, x, z, 0.35)) || pts(b).some(([x, z]) => Ph._inside(a, x, z, 0.35));
  const par = L.map((_, i) => i), find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j]; if (Math.hypot(a.x - b.x, a.z - b.z) > a.bound + b.bound + 0.5) continue;
    const dt = Math.abs(a.top - b.top), both = flag(a) && flag(b);
    if (both ? dt > 0.75 : (dt < 0.08 || dt > 0.75)) continue;   // (up to 0.75 m: a riser he can't take is a finding, not a gap)
    if ((a.type === 'cyl') !== (b.type === 'cyl')) continue;
    if (a.type === 'cyl' && Math.hypot(a.x - b.x, a.z - b.z) > 0.05) continue;
    if (near(a, b)) par[find(i)] = find(j);
  }
  const groups = new Map(); L.forEach((c, i) => { const k = find(i); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(c); });
  // drawn surfaces (tests/lib/sweep.js's store)
  const drawnTop = (x, z, y) => { const q = SW.raw.column(x, z); let best = q.tg ?? -99, what = 'terrain'; for (const t of q.hits) if (t.ny > 0.3 && t.y <= y && t.y > best) { best = t.y; what = SW.raw.path(t.oi); } return { y: best, what }; };
  const drawnUnder = (x, z, top, gnd) => { const q = SW.raw.column(x, z); let u = null; for (const t of q.hits) if (t.ny < -0.3 && t.y < top - 0.02 && t.y > gnd + 0.02 && (u == null || t.y > u)) u = t.y; return u; };
  const drawnCheek = (x, z, top) => { const q = SW.raw.column(x, z); for (const t of q.hits) if (t.ny > 0.3 && t.y > top + 0.25 && t.y < top + 3) return SW.raw.path(t.oi); return null; };
  const PG = PE.grids().find((g) => g.name === AREA);
  const pavedAt = (x, z) => { if (!PG) return null; const i = Math.round((x - PG.x0) / PG.step), j = Math.round((z - PG.z0) / PG.step); if (i < 0 || j < 0 || i >= PG.n || j >= PG.n) return null; return PG.f[j * PG.n + i] < 0; };
  const surf = (x, z, y) => { const d = drawnTop(x, z, y); return d.what === 'terrain' ? (pavedAt(x, z) ? 'paving' : 'ground') : d.what.slice(0, 48); };
  const doors = (() => { try { return G.story.doors().filter((d) => Number.isFinite(d.x)); } catch (e) { return []; } })();
  const flights = [];
  for (const P0 of groups.values()) {
    const tops = [...new Set(P0.map((c) => Math.round(c.top * 50) / 50))].sort((a, b) => a - b);
    const lv = []; for (const t of tops) if (!lv.length || t - lv[lv.length - 1] > 0.04) lv.push(t);
    if (lv.length < 2) continue;
    const ris = []; for (let i = 1; i < lv.length; i++) ris.push(lv[i] - lv[i - 1]); const rs = [...ris].sort((a, b) => a - b), riser = rs[rs.length >> 1];
    const flagged = P0.some(flag);
    if (!flagged && (lv.length < 3 || rs[rs.length - 1] - rs[0] > 0.15)) continue;
    const lo = P0.filter((c) => c.top < lv[0] + 0.03), hi = P0.filter((c) => c.top > lv[lv.length - 1] - 0.03);
    const cx = (A) => A.reduce((s, c) => s + c.x, 0) / A.length, cz = (A) => A.reduce((s, c) => s + c.z, 0) / A.length;
    const ring = P0.every((c) => c.type === 'cyl');
    const at = [r2(cx(P0)), r2(cz(P0))];
    if (ONLY && Math.hypot(at[0] - ONLY[0], at[1] - ONLY[1]) > ONLY[2]) continue;
    const F = { at, n: lv.length, flagged, levels: lv.map(r2), riser: r2(riser), ring, pieces: P0.length, enabled: P0.every((c) => c.enabled), faults: [], notes: [],
      list: P0.map((c) => c.type === 'cyl' ? ['c', r2(c.x), r2(c.z), r2(c.r), r2(c.ri || 0), r2(c.top), flag(c) ? 1 : 0] : ['b', r2(c.x), r2(c.z), r2(c.hw), r2(c.hd), r2(c.rot || 0), r2(c.top), flag(c) ? 1 : 0]) };
    // lanes: [{ o: [x, z] at s = 0, d: [dx, dz] along, s0 (foot), s1 (head), side: [px, pz] (to the right), e0, e1 (the edges across) }]
    let lanes = [];
    if (ring) {
      const c0 = P0[0], rOut = Math.max(...P0.map((c) => c.r)), rIn = Math.min(...P0.map((c) => c.ri || 0)), upIn = lo[0].r >= rOut - 0.01;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, s = Math.sin(a), c = Math.cos(a);
        lanes.push(upIn ? { o: [c0.x + s * rOut, c0.z + c * rOut], d: [-s, -c], s0: 0, s1: rOut - rIn, side: [c, -s], k } : { o: [c0.x + s * rIn, c0.z + c * rIn], d: [s, c], s0: 0, s1: rOut - rIn, side: [-c, s], k }); }
      F.dir = upIn ? 'inward' : 'outward'; F.r = [r2(rIn), r2(rOut)];
    } else {
      let dx = cx(hi) - cx(lo), dz = cz(hi) - cz(lo), dl = Math.hypot(dx, dz);
      if (dl < 0.05) { F.notes.push('no run (its pieces stack)'); dx = 1; dz = 0; dl = 1; }
      dx /= dl; dz /= dl;
      // (snap to the pieces' own axis when it is within 20° of it: the centroids of a dog-leg are off it)
      const c0 = lo[0]; if (c0.type === 'box') { const ax = [[c0.cos, -c0.sin], [c0.sin, c0.cos]]; for (const [u, v] of ax) for (const sg of [1, -1]) if ((u * sg) * dx + (v * sg) * dz > Math.cos(0.35)) { dx = u * sg; dz = v * sg; } }
      const px = -dz, pz = dx;
      const proj = (A, ax, az) => { let mn = 1e9, mx = -1e9; for (const c of A) for (const [x, z] of pts(c)) { const t = x * ax + z * az; mn = Math.min(mn, t); mx = Math.max(mx, t); } return [mn, mx]; };
      const [l0] = proj(lo, dx, dz), [, h1] = proj(hi, dx, dz), [w0, w1] = proj(hi, px, pz);
      F.dirv = [r2(dx), r2(dz)]; F.width = r2(w1 - w0); F.run = r2(h1 - l0);
      for (const f of [0.2, 0.5, 0.8]) { const w = w0 + (w1 - w0) * f; lanes.push({ o: [px * w + dx * l0, pz * w + dz * l0], d: [dx, dz], s0: 0, s1: h1 - l0, side: [px, pz], e0: w0 - w, e1: w1 - w, f }); }
    }
    const lowT = lv[0], highT = lv[lv.length - 1];
    // the profile of a lane: physics (taken up as a walker steps) and drawn, every 5 cm from s0 - 1.5 to s1 + 1.5
    const profile = (ln) => { const out = []; let y = Ph.groundAt(ln.o[0] - ln.d[0] * 1.5, ln.o[1] - ln.d[1] * 1.5, lowT + 0.3);
      for (let s = ln.s0 - 1.5; s <= ln.s1 + 1.5 + 1e-6; s += 0.05) { const x = ln.o[0] + ln.d[0] * s, z = ln.o[1] + ln.d[1] * s, g = Ph.groundAt(x, z, y), d = drawnTop(x, z, g + 0.3).y, bl = Ph.blockedAt(x, z, y, 0.05);
        out.push({ s, x, z, g, d, bl }); if (!bl) y = g; } return out; };
    const prof = lanes.map(profile);
    let firstR = [], lip = [], drop = [], riseMax = 0, drawnOff = 0, drawnAt = null, under = 0, headWall = 0;
    for (const [i, ln] of lanes.entries()) { const pr = prof[i];
      // first riser: the ground just before the foot vs the first tread
      const before = pr.filter((p) => p.s > ln.s0 - 0.5 && p.s < ln.s0 - 0.1 && !p.bl).map((p) => p.g), t1 = pr.filter((p) => p.s > ln.s0 + 0.1 && p.s < ln.s0 + 0.2).map((p) => p.g);
      if (before.length && t1.length) firstR.push(Math.min(...t1) - Math.max(...before));
      // past the head: within 1.2 m
      const top = pr.filter((p) => p.s > ln.s1 - 0.2 && p.s < ln.s1 - 0.05).map((p) => p.g), past = pr.filter((p) => p.s > ln.s1 + 0.05 && p.s < ln.s1 + 1.2);
      if (past.some((p) => p.bl)) headWall++;
      const pastOk = past.filter((p) => !p.bl).map((p) => p.g);
      if (top.length && pastOk.length) { lip.push(Math.max(...pastOk) - Math.max(...top)); drop.push(Math.max(...top) - Math.min(...pastOk)); }
      // inside: the largest single rise, and the drawn surface against the walked one
      for (let k = 1; k < pr.length; k++) { const p = pr[k], q = pr[k - 1]; if (p.s < ln.s0 - 0.3 || p.s > ln.s1 + 0.3 || p.bl || q.bl) continue; riseMax = Math.max(riseMax, p.g - q.g);
        if (p.s > ln.s0 + 0.08 && p.s < ln.s1 - 0.08) { const e = p.d - p.g; if (Math.abs(e) > Math.abs(drawnOff) && Math.abs(e) < 1) { drawnOff = e; drawnAt = [r2(p.x), r2(p.z)]; } } }
      // the bottom tread's underside, 0.3 m in from its front
      { const x = ln.o[0] + ln.d[0] * (ln.s0 + 0.3), z = ln.o[1] + ln.d[1] * (ln.s0 + 0.3), x2 = ln.o[0] - ln.d[0] * 0.2, z2 = ln.o[1] - ln.d[1] * 0.2, gnd = drawnTop(x2, z2, lowT + 0.05).y, u = drawnUnder(x, z, lowT, gnd); if (u != null) under = Math.max(under, u - gnd); }
    }
    F.firstRiser = firstR.map(r2); F.lip = lip.map(r2); F.drop = drop.map(r2); F.riseMax = r2(riseMax); F.drawnOff = r2(drawnOff); F.drawnAt = drawnAt; F.under = r2(under); F.headWall = headWall;
    if (firstR.length) { const mx = Math.max(...firstR), mn = Math.min(...firstR);
      if (mx > riser + 0.15) F.faults.push(`FOOT high first step ${r2(mx)} m (riser ${F.riser})`);
      if (mn < 0.05) F.faults.push(`FOOT no first riser (${r2(mn)} m): the ground at or over the bottom tread`); }
    if (under > 0.15) F.faults.push(`FOOT the bottom tread floats ${r2(under)} m over the ground`);
    if (lip.length) { const mx = Math.max(...lip), md = Math.max(...drop);
      if (mx > riser + 0.15) F.faults.push(`TOP a lip of ${r2(mx)} m past the top tread`);
      if (md > 0.15) F.faults.push(`TOP a drop of ${r2(md)} m past the top tread`); }
    if (riseMax > Math.min(STEP, riser + 0.15)) F.faults.push(`RISE a riser of ${r2(riseMax)} m inside the flight (its own ${F.riser})`);
    if (Math.abs(drawnOff) > 0.06) F.faults.push(`DRAWN the drawn tread ${r2(drawnOff)} m off the walked one at ${drawnAt}`);
    // where it leads: the surface at the foot and head (middle lane), and a door near the head
    { const ln = lanes[ring ? 0 : 1], fx = ln.o[0] - ln.d[0] * 0.6, fz = ln.o[1] - ln.d[1] * 0.6, hx = ln.o[0] + ln.d[0] * (ln.s1 + 0.6), hz = ln.o[1] + ln.d[1] * (ln.s1 + 0.6);
      F.footOn = surf(fx, fz, lowT); F.headOn = surf(hx, hz, highT + 0.3);
      const dd = doors.map((d) => ({ d, k: Math.hypot(d.x - hx, d.z - hz) })).sort((a, b) => a.k - b.k)[0];
      if (dd && dd.k < 3.5) F.door = { room: dd.d.room || dd.d.house || dd.d.to || '', at: r2(dd.k) }; }
    // SIDES (straight flights): every 25 cm along, 0.3 m out of each edge
    F.open = []; F.sideNote = [];
    if (!ring) for (const sg of [-1, 1]) { const ln = lanes[1], e = sg < 0 ? ln.e0 : ln.e1; let run = null;
      for (let s = ln.s0 + 0.15; s <= ln.s1 - 0.1; s += 0.25) {
        const p = prof[1].reduce((a, b) => (Math.abs(b.s - s) < Math.abs(a.s - s) ? b : a)), yc = p.g;
        const ox = ln.side[0], oz = ln.side[1], at = (k) => [ln.o[0] + ln.d[0] * s + ox * (e + sg * k), ln.o[1] + ln.d[1] * s + oz * (e + sg * k)];
        const [x, z] = at(0.3), g = Ph.groundAt(x, z, yc + 0.3), dr = yc - g;
        const stop = [0.05, 0.15, 0.25].some((k) => Ph.blockedAt(...at(k), yc, 0.05)), dc = [0.05, 0.15, 0.25].map((k) => drawnCheek(...at(k), yc)).find(Boolean);
        if (dr > 0.6 && !stop && !dc) { run ??= { s0: s, d: 0 }; run.s1 = s; run.d = Math.max(run.d, dr); }
        else { if (run) { F.open.push({ side: sg < 0 ? 'left' : 'right', from: r2(run.s0), to: r2(run.s1), drop: r2(run.d) }); run = null; }
          if (dr > 0.6 && !stop && dc) F.sideNote.push(`drawn, no collider ${sg < 0 ? 'left' : 'right'} at ${r2(s)} (${r2(dr)} m)`);
          if (dr > 0.6 && stop && !dc) F.sideNote.push(`collider, nothing drawn ${sg < 0 ? 'left' : 'right'} at ${r2(s)} (${r2(dr)} m)`); }
      }
      if (run) F.open.push({ side: sg < 0 ? 'left' : 'right', from: r2(run.s0), to: r2(run.s1), drop: r2(run.d) });
    }
    for (const o of F.open) F.faults.push(`SIDE open (${o.side}) over a ${o.drop} m drop, ${o.from}–${o.to} m up the flight`);
    F.sideNote = [...new Set(F.sideNote)].slice(0, 6);
    F._lanes = lanes;
    flights.push(F);
  }
  // WALK each lane up and down by input
  const walk = (x0, z0, x1, z1, y0) => {
    const g0 = Ph.groundAt(x0, z0, y0 + 0.6); h.pos.set(x0, g0, z0); h.vy = 0; h.onGround = true; h.vel?.set?.(0, 0); h.angle = Math.atan2(x1 - x0, z1 - z0); G.step(0.25);
    const m = { y0: r2(h.pos.y), stalls: 0, t: 0, reached: false };
    const D = Math.hypot(x1 - x0, z1 - z0), T = D / 1.2 + 4; let last = [h.pos.x, h.pos.z], lt = 0;
    keys.add('ArrowUp');
    for (let i = 0; i < T * 60; i++) {
      h.angle = Math.atan2(x1 - h.pos.x, z1 - h.pos.z); G.step(1 / 60); m.t += 1 / 60;
      if (here() !== AREA) { m.room = here(); break; }
      if (m.t - lt >= 0.5) { if (Math.hypot(h.pos.x - last[0], h.pos.z - last[1]) < 0.1) m.stalls++; last = [h.pos.x, h.pos.z]; lt = m.t; }
      if (Math.hypot(x1 - h.pos.x, z1 - h.pos.z) < 0.35) { m.reached = true; break; }
    }
    keys.delete('ArrowUp'); G.step(0.3);
    const it = G.findInteractable(); if (it) m.prompt = it.kind + ':' + (it.id || it.label || '');
    if (here() !== AREA) back(x0, z0);
    m.y1 = r2(h.pos.y); m.t = r2(m.t); m.end = [r2(h.pos.x), r2(h.pos.z)]; m.left = r2(Math.hypot(x1 - h.pos.x, z1 - h.pos.z));
    return m;
  };
  for (const F of flights) {
    const lanes = F._lanes; delete F._lanes;
    if (!F.enabled) { F.notes.push('pieces disabled now (a later world state)'); continue; }
    F.walks = [];
    for (const ln of (F.ring ? [lanes[0], lanes[3], lanes[6]] : lanes)) {
      const ex = F.headWall ? ln.s1 - 0.3 : ln.s1 + 0.9;
      const ax = ln.o[0] - ln.d[0] * 1.2, az = ln.o[1] - ln.d[1] * 1.2, bx = ln.o[0] + ln.d[0] * ex, bz = ln.o[1] + ln.d[1] * ex;
      const up = walk(ax, az, bx, bz, F.levels[0]), down = walk(bx, bz, ax, az, F.levels[F.levels.length - 1]);
      F.walks.push({ lane: ln.f ?? ln.k, up, down });
      for (const [k, w] of [['up', up], ['down', down]]) {
        if (w.room) { F.notes.push(`WALK ${k} entered ${w.room}`); continue; }
        if (!w.reached) F.faults.push(`WALK ${k} (lane ${ln.f ?? ln.k}) did not reach its end (${w.left} m short, at ${w.end}, y ${w.y1})`);
        else if (w.stalls) F.faults.push(`WALK ${k} (lane ${ln.f ?? ln.k}) stalled ${w.stalls}× (0.5 s each)`);
      }
    }
  }
  const O = cit ? [0, 0] : ((c) => [c.x, c.z])(G.regions.centreOf(AREA)), walks = [];
  for (const [nm, x0, z0, y0, x1, z1] of WALKS) {
    back(x0 + O[0], z0 + O[1]);
    const w = walk(x0 + O[0], z0 + O[1], x1 + O[0], z1 + O[1], y0);
    walks.push({ nm, ...w, end: [r2(w.end[0] - O[0]), r2(w.end[1] - O[1])] });
  }
  return { n: L.length, flights, walks };
}, { ONLY, AREA, AB, WALKS });

if (REPORT) fs.writeFileSync(REPORT, JSON.stringify(res, null, 1));
const bad = res.flights.filter((f) => f.faults.length);
console.log(`candidate pieces ${res.n}, flights ${res.flights.length}, with faults ${bad.length}`);
for (const [i, f] of res.flights.entries()) console.log(`${f.faults.length ? 'FAULT' : 'ok   '} #${i} (${f.at}) ${f.n} levels ${f.levels[0]}→${f.levels[f.levels.length - 1]} riser ${f.riser}${f.ring ? ' ring' : ` w ${f.width} run ${f.run}`} foot:${f.footOn} head:${f.headOn}${f.door ? ' door ' + f.door.room : ''} | ${f.faults.join('; ')}${f.notes.length ? ' | ' + f.notes.join('; ') : ''}${f.sideNote.length ? ' | ' + f.sideNote.join('; ') : ''}`);
for (const w of res.walks) console.log(`WALK ${w.nm}: ${w.reached ? 'reached' : 'not reached'} y ${w.y0}→${w.y1}, end ${w.end} (${w.left} m left), ${w.stalls} stalls, ${w.t} s${w.room ? ', entered ' + w.room : ''}`);
if (SHOTS) {
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.addStyleTag({ content: '#hud,#prompt,#toast,#floats,#objective,#obj-compass,#vignette,#dialog,#minimap,#behaviour{display:none!important}' });
  for (const [i, f] of res.flights.entries()) {
    await ev((f) => { const G = game, c = G.camera, [x, z] = f.at, y0 = f.levels[0], y1 = f.levels[f.levels.length - 1], d = f.dirv || [0.7, 0.7];
      G.hero.pos.set(x + 40, G.physics.groundAt(x + 40, z, 50), z);   // (out of the frame)
      for (let k = 0; k < 4; k++) G.step(0.1); G.frame?.(1 / 30, true);
      const D = Math.max(5, (f.run || 3) + 3); c.position.set(x + (d[1] * 0.8 - d[0] * 0.6) * D, y1 + D * 0.55, z + (-d[0] * 0.8 - d[1] * 0.6) * D); c.lookAt(x, (y0 + y1) / 2, z); c.updateMatrixWorld(true); G.renderer.render(); }, f);
    await page.screenshot({ path: `${SHOTS}/flight-${i}.jpg`, quality: 80, type: 'jpeg' });
  }
}
check(`stair flights found (${AREA})`, res.flights.length >= (AREA === 'citadel' ? 5 : 1), res.flights.length);
check('no page errors', errs.length === 0, errs.slice(0, 5));
await browser.close();
const fails = done();
process.exit(fails ? 1 : 0);

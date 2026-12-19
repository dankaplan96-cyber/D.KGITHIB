// WADE-1412 (the owner, 14.12, a photo of Citadel's clear sandy shallows by a pier: "in shallow water like here Twinsen
// can and should walk"). Citadel, outdoors: shore spots found by scanning the terrain (dry sand within 3 m of a bed
// 0.45–0.7 m under the sea). From the dry sand Twinsen is walked (physics.move, his own walk) toward that bed:
//  1. he wades in and stands on it (the shallows);
//  2. walked on out to sea, he stops before the bed is deeper than 0.75 m (no walking on the sea floor);
//  3. an NPC is still stopped at 0.35 m (only Twinsen wades);
//  4. `?wade=old`: stopped at 0.35 m, as before;
//  5. the whole game's frames: walked in onto a bed he can stand on, he stays; a save and a load put him on the sand;
//  6. WADE-CHECK (`?wadecheck=old`): off a steep sea bank into the water, the slide's hop takes him back up the bank.
//   SERVE=1 node tests/wade-1412.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });

async function probe(query) {
  const { browser, page } = await launch();
  await open(page, query);
  await menu(page, 'new');
  await page.evaluate(() => { const G = game; G.testFreeze = true; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } if (G.room) G.exitRoom({ x: -42, z: 4, a: 0 }, true, true); for (let i = 0; i < 20; i++) G.step(1 / 30); });
  const r = await page.evaluate(() => {
    const G = game, P = G.physics, T = P.terrain, h = G.hero;
    // shore spots: a bed 0.45-0.7 m deep with dry open ground (> 0.15 m, no collider over it) 1-3 m away, no deeper bed between
    const spots = [];
    for (let x = -300; x <= 300 && spots.length < 6; x += 3) for (let z = -300; z <= 300 && spots.length < 6; z += 3) {
      const b = P.groundAt(x, z, 2); if (!(b < -0.45 && b > -0.7) || P.groundInfo(x, z, 2).brick) continue;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const lx = x + dx * 2.5, lz = z + dz * 2.5, l = P.groundAt(lx, lz, 3); if (!(l > 0.15 && l < 1.5) || P.groundInfo(lx, lz, 3).brick) continue;
        let ok = true; for (let k = 1; k < 10; k++) { const t = k / 10, g = P.groundAt(lx + (x - lx) * t, lz + (z - lz) * t, 3); if (g < b - 0.05 || g > l + 0.3) ok = false; }
        if (ok && !spots.some((s) => Math.hypot(s.x - x, s.z - z) < 40)) { spots.push({ x, z, lx, lz, bed: +b.toFixed(2) }); break; }
      }
    }
    const walk = (actor, s, far) => {
      actor.pos.set(s.lx, P.groundAt(s.lx, s.lz, 3), s.lz); actor.onGround = true;
      const dx = s.x - s.lx, dz = s.z - s.lz, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
      let deepest = 0;
      for (let i = 0; i < (far ? 200 : 60); i++) {
        P.move(actor, ux * 0.06, uz * 0.06);
        actor.pos.y = P.groundAt(actor.pos.x, actor.pos.z, actor.pos.y + 0.5);
        deepest = Math.min(deepest, actor.pos.y);
        if (!far && Math.hypot(actor.pos.x - s.x, actor.pos.z - s.z) < 0.15) break;
      }
      return { reached: Math.hypot(actor.pos.x - s.x, actor.pos.z - s.z) < 0.3, deepest: +deepest.toFixed(2) };
    };
    const out = spots.map((s) => ({ ...s, hero: walk(h, s, false), heroFar: walk(h, s, true) }));
    const npc = G.npcs.find((n) => n.present && !n.isHero);
    const fake = npc ? { pos: npc.pos.clone(), radius: npc.radius, onGround: true } : { pos: h.pos.clone(), radius: 0.4, onGround: true };
    const npcRes = spots.length ? walk(fake, spots[0], false) : null;
    // 5. the whole game's frames (not physics alone), as a player: on a spot whose bed he can stand on (not a face too
    //    steep to stand: WADE-CHECK, the first spot was a sea bank's face, slope 3), from the dry sand (the game sets its
    //    last safe spot there) walked in until on the bed, then 5 s of play: nothing (a fall, the sea's edge, a stuck
    //    rescue) moves him out; a save outdoors keeps the last safe spot (main.js snapshot), so a load puts him on the dry
    //    sand he walked in from, a few metres off
    const keys = G.input.keys;
    const flat = (x, z) => { const g = P.groundAt(x, z, 2); if (P.steepAt(x, z, g)) return false; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x2 = x + Math.sin(a) * 0.5, z2 = z + Math.cos(a) * 0.5; if (P.steepAt(x2, z2, P.groundAt(x2, z2, 2))) return false; } return true; };
    const walkIn = (s, frames, stopAt) => {
      h.angle = Math.atan2(s.x - h.pos.x, s.z - h.pos.z);
      for (let i = 0; i < frames; i++) { keys.add('ArrowUp'); G.step(1 / 30); if (stopAt && Math.hypot(h.pos.x - s.x, h.pos.z - s.z) < stopAt) break; }
      keys.delete('ArrowUp');
    };
    let play = null;
    const sp = spots.find((s) => flat(s.x, s.z));
    G.testFreeze = false;
    if (sp) {
      h.pos.set(sp.lx, P.groundAt(sp.lx, sp.lz, 3), sp.lz); h.onGround = true; h.vy = 0; h.resetMotion?.(); G.camRig.snap?.();
      for (let i = 0; i < 45; i++) G.step(1 / 30);
      const safe = { ...G.lastSafe };
      walkIn(sp, 120, 0.25);
      for (let i = 0; i < 10; i++) G.step(1 / 30);
      const at = { x: h.pos.x, y: h.pos.y, z: h.pos.z };
      for (let i = 0; i < 150; i++) G.step(1 / 30);
      const stood = { spot: [sp.x, sp.z, sp.bed], safe: [+safe.x.toFixed(1), +safe.z.toFixed(1)], in: +Math.hypot(at.x - sp.x, at.z - sp.z).toFixed(2), inY: +at.y.toFixed(2), d: +Math.hypot(h.pos.x - at.x, h.pos.z - at.z).toFixed(2), y: +h.pos.y.toFixed(2), state: G.state, hp: h.hp, dead: !!h.dead };
      G.save(false); const raw = localStorage.getItem('lba3_save_v1'); localStorage.setItem('lba3_save_v1', raw); G.startContinue('lba3_save_v1');
      for (let i = 0; i < 30; i++) G.step(1 / 30);
      play = { stood, loaded: { d: +Math.hypot(h.pos.x - sp.x, h.pos.z - sp.z).toFixed(2), y: +h.pos.y.toFixed(2), state: G.state } };
    }
    // 6. WADE-CHECK: off a sea bank too steep to stand on (walked off it from the game's last safe spot on top, or put on
    //    its face), he slides into the water and the slide's hop takes him back up onto the bank (SLIDE-RESCUE), as before
    //    wading: never put back on the last safe spot (respawnFromFall), no life lost. With wading the slide went on into
    //    the shallows, further down the face, where the hop fell short (`?wadecheck=old`, below)
    let bank = null;
    if (h.respawnFromFall && G.state === 'play' && !G.room) {
      const ev = { respawn: 0, hop: 0 };
      const rf = h.respawnFromFall, ht = h.hopTo;
      h.respawnFromFall = function (...a) { ev.respawn++; return rf.apply(this, a); };
      h.hopTo = function (...a) { ev.hop++; return ht.apply(this, a); };
      const runs = [];
      for (const s of spots.filter((s) => !flat(s.x, s.z))) {
        // faces of the bank: ground over the water (0-2.5 m) within 5 m of the steep spot, too steep to stand on; for each,
        // its top: the nearest ground within 8 m he could be kept on (main.js stableSpot), where the game sets its last safe spot
        const faces = [];
        for (let x = s.x - 5; x <= s.x + 5; x += 1) for (let z = s.z - 5; z <= s.z + 5; z += 1) { const g = P.groundAt(x, z, 4); if (g > 0 && g < 2.5 && P.steepAt(x, z, g) && !P.groundInfo(x, z, 4).brick) faces.push({ x, z, g }); }
        faces.sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z));
        for (const face of faces.filter((f, i) => i % 3 === 0).slice(0, 8)) {
          let top = null, bd = Infinity;
          for (let x = face.x - 8; x <= face.x + 8; x += 0.5) for (let z = face.z - 8; z <= face.z + 8; z += 0.5) { const d = Math.hypot(x - face.x, z - face.z); if (d >= bd || d > 8) continue; const g = P.groundAt(x, z, 9); if (g > 0.4 && G.stableSpot({ x, y: g, z }) && !P.blockedAt(x, z, g, 0.45)) { top = { x, z, g }; bd = d; } }
          if (!top) continue;
          for (const how of ['walked off', 'on the face']) {
            h.pos.set(top.x, top.g, top.z); h.onGround = true; h.vy = 0; h.resetMotion?.(); h.rescue = null; h.slideAnchor = null; G.camRig.snap?.();
            for (let i = 0; i < 40; i++) G.step(1 / 30);   // (the game's own last safe spot: on top)
            if (how === 'on the face') { h.pos.set(face.x, face.g, face.z); h.onGround = true; h.vy = 0; }
            const hp0 = h.hp; ev.respawn = 0; ev.hop = 0; let minY = 9;
            h.angle = Math.atan2(face.x - h.pos.x, face.z - h.pos.z);   // (walked off: toward the face)
            for (let i = 0; i < 150; i++) { if (i < 60 && how === 'walked off') keys.add('ArrowUp'); else keys.delete('ArrowUp'); G.step(1 / 30); minY = Math.min(minY, h.pos.y); }
            keys.delete('ArrowUp');
            if (minY < 0) runs.push({ how, face: [face.x, face.z, +face.g.toFixed(2)], top: [top.x, top.z], minY: +minY.toFixed(2), hops: ev.hop, respawns: ev.respawn, hurt: hp0 - h.hp, end: [+h.pos.x.toFixed(1), +h.pos.y.toFixed(2), +h.pos.z.toFixed(1)], off: +Math.hypot(h.pos.x - top.x, h.pos.z - top.z).toFixed(1) });
          }
        }
      }
      h.respawnFromFall = rf; h.hopTo = ht;
      bank = runs;
    }
    return { room: G.room?.id ?? 'outdoors', n: spots.length, out, npc: npcRes, play, bank };
  });
  await browser.close();
  return r;
}

const now = await probe('?nocine');
check('found shore spots on Citadel (dry sand by a bed 0.45–0.7 m deep)', now.n >= 2, { n: now.n, spots: now.out.map((s) => [s.x, s.z, s.bed]) });
check('1. Twinsen wades in from the sand and stands on the shallow bed, at every spot', now.n && now.out.every((s) => s.hero.reached), now.out.map((s) => [s.x, s.z, s.bed, s.hero]));
check('2. walked on out to sea he never stands deeper than 0.75 m', now.n && now.out.every((s) => s.heroFar.deepest >= -0.76), now.out.map((s) => s.heroFar));
check('3. anyone else (an NPC\'s walk) is still stopped at 0.35 m', now.npc && !now.npc.reached && now.npc.deepest >= -0.36, now.npc);
check('5. walked in from the dry sand onto a shallow bed he can stand on, 5 s of play: he stays there, alive, in play; a save and a load put him on the sand he came from', now.play && now.play.stood.in < 0.5 && now.play.stood.inY < -0.35 && now.play.stood.d < 0.5 && now.play.stood.state === 'play' && !now.play.stood.dead && now.play.loaded.d < 6 && now.play.loaded.y > -0.35 && now.play.loaded.state === 'play', now.play);
check('6. WADE-CHECK: off a steep sea bank into the water (walked off, or on its face), the slide\'s hop takes him back up the bank: never put back on the last safe spot, no life lost', now.bank?.length > 0 && now.bank.every((r) => r.respawns === 0 && r.hops > 0 && r.hurt === 0 && r.end[1] > 0.4 && r.off < 8), now.bank);
const old = await probe('?nocine&wade=old');
check('4. ?wade=old: Twinsen stopped at 0.35 m, as before', old.n && old.out.every((s) => !s.hero.reached && s.hero.deepest >= -0.36), old.out.map((s) => s.hero));
// (?wadecheck=old: the same banks, the slide on into the shallows and the hop from his feet: on these it fell short and he
//  was put back on the last safe spot. Shown, not judged)
const oldCheck = await probe('?nocine&wadecheck=old');
console.log('INFO ?wadecheck=old banks', JSON.stringify(oldCheck.bank));
process.exit(done());

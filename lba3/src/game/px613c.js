// PX-613C (docs/lba-maturity/PX-AUDIT-612.md #3, #9, #10, #13, #14): five player-experience findings of the chapters 1-16
// audit, each fixed on by default behind its own switch (nothing here is saved; an old save loads into either way).
// The talk-shot switch (#13, ?talksplit613c=old) lives in src/engine/camera.js, which reads no game module.
//   ?gallery613c=old   Chapter 15, the crystal galleries: only the third pillar turned to clear glass, and only by a
//                      fixed diagonal test while he stood up on the stones' level: the other two pillars, and the third
//                      while he was down in the chasm, stood opaque between the camera and him. The way back up from the
//                      chasm floor was seven narrow, unlit rock ledges whose top step ended short of the shelf's edge:
//                      a step off it to the side dropped him back in (2 HP). Now every pillar clears while it stands
//                      between the camera and him (underground.js), the treads are edged with the stones' glowing
//                      crack light, and the stair ends in a landing as wide as itself at the shelf's lip, kerbed on
//                      its chasm side.
export const GALLERY613C = typeof location === 'undefined' || !/[?&]gallery613c=old\b/.test(location.search);
//   ?cont613c=old      Continue / Load (chapters 3 and 9 at Zeelich Spaceport): the save keeps no facing, so he always
//                      loaded facing +z; with the ship's hull or a wall at his back the chase camera started pressed over
//                      his head (1.3 m back, 4.3 m up) for its door hold, a person beside him cut by the lens. Now, before
//                      the first frame, he is turned to the heading whose back gives the chase camera its longest arm,
//                      the nearest such to +z (main.js startContinue, loadFacing below).
export const CONT613C = typeof location === 'undefined' || !/[?&]cont613c=old\b/.test(location.search);
//   ?listen613c=old    Chapter 4, the wind-pump's Listen: the play camera kept the gearbox out of frame behind the water
//                      tank and a palm's fronds, and every listen said the same line. Now a short camera beat frames the
//                      three gears from the open west side while he listens (and the gust comes during it), and a
//                      repeated listen varies its line (story/dig.js).
export const LISTEN613C = typeof location === 'undefined' || !/[?&]listen613c=old\b/.test(location.search);
//   ?pumpfill613c=old  Chapter 2, the lane's pump room: the front half of the floor lay nearly black. The stairs' daylight
//                      and the workshop's hanging lamp reach further across it and a soft, wide bounce 2.2 m over the
//                      front fills it (a lamp marker of the fixed light pool: no shadow, no light added to the shaders;
//                      five lamps fit Balanced's six), pumproom.js.
export const PUMPFILL613C = typeof location === 'undefined' || !/[?&]pumpfill613c=old\b/.test(location.search);

// #9: the heading to load him facing. For each of 16 headings (from `a0`, the save's default, round both ways) the chase
// camera's own first frame is computed (camRig.snap + one update with no time passing in the game) and the camera's
// distance from him read; the heading kept is the nearest to a0 whose distance is within 0.5 m of the best. The camera
// is snapped again afterwards, so the real first frame starts afresh. Only under Follow (the chase camera): the Fixed
// (LBA) and Free cameras do not stand at his back. Returns the heading (a0 when nothing is better).
export function loadFacing(game, a0 = game.hero.angle) {
  const rig = game.camRig, h = game.hero, cam = game.camera;
  if (!rig || rig.mode !== 'follow' || (game.room && !game.room.outdoor)) return a0;
  const keep = cam.position.clone(), q = cam.quaternion.clone(), fov = cam.fov;
  const seen = [];
  try {
    for (let k = 0; k < 16; k++) {
      const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 8);
      h.angle = a; rig.snap();
      rig.update(1 / 60, h.pos, a, false, null);
      // (and a person standing in the line from the lens to him — the Grobo beside him at the spaceport — costs 4 m)
      const cx = cam.position.x, cz = cam.position.z, dx = h.pos.x - cx, dz = h.pos.z - cz, L2 = dx * dx + dz * dz || 1;
      const inLine = (game.npcs || []).some((n) => {
        if (!n.present || !n.pos || !n.rig?.root?.visible) return false;
        const t = ((n.pos.x - cx) * dx + (n.pos.z - cz) * dz) / L2;
        return t > 0.05 && t < 0.98 && Math.hypot(n.pos.x - (cx + dx * t), n.pos.z - (cz + dz * t)) < (n.bodyR ?? n.radius ?? 0.4) + 0.45;
      });
      seen.push([a, Math.hypot(cam.position.x - h.pos.x, cam.position.z - h.pos.z) - (inLine ? 4 : 0), k]);
    }
  } finally {
    h.angle = a0; rig.snap();
    cam.position.copy(keep); cam.quaternion.copy(q); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  }
  const best = Math.max(...seen.map((s) => s[1]));
  if (seen[0][1] >= best - 0.5) return a0;
  return seen.find((s) => s[1] >= best - 0.5)[0];
}

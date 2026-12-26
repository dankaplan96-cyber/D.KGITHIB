// AWNING-1212's fade, shared (STALL-SPREAD, registry row 355; VISUAL-SPREAD.md item 3). The owner's rule J: a canvas
// never hides Twinsen or the one talking to him. awningFade(aw, updaters, { room }) fades the mesh `aw` to a quarter
// while the line from the play camera to his chest or head (or his shoulders, `shoulders`), or in a talk to the
// speaker's head, passes through it (the line's own length: a canvas behind him never fades), and brings it back as soon
// as it doesn't. Only while the area `room` is the one played and he is within 25 m. Its collision is not touched (a
// canvas has none). Cost: two to five rays against the canvas's own triangles a frame while he is near; one material
// of its own per canvas (`aw.material` must not be shared: callers give it its own). Desert Island's stall and café
// (desert.js AWNING-1212, desertpolish1.js) with `shoulders: DBRK`, as before this file; Principal Island's chapter 17
// stall and market stalls, Ballastra's harbour hatch and Kesh's porch with STALL_SPREAD. Never in Citadel (row 108,
// VP-10: the awnings kept as they are, no fading).
import * as THREE from 'three';
import { warmFade } from '../engine/warmup.js';

export const STALL_SPREAD = typeof location === 'undefined' || !/[?&]stallspread=old\b/.test(location.search);
const _awRay = new THREE.Raycaster(), _awA = new THREE.Vector3(), _awB = new THREE.Vector3();
// (`head`: in a talk, every one in it (not only the one speaking), aimed at the head joint where the rig has one and at the
//  chest, instead of 1.5 m over the speaker's feet: the island's keepers are Wannies, Rabbibunnies and Grobos of other
//  heights than Brosk. Desert keeps its own: the speaker, 1.5 m, as before)
// (`mid`: the 25 m reach measured from the canvas's own middle (its bounds), not its object's origin: a canvas merged in
//  its region's frame has its origin at the region's middle, tens of metres away. Desert: its origin, as before)
const _awH = new THREE.Vector3();
export function awningFade(aw, updaters, { room, shoulders = true, head = false, mid = false } = {}) {
  const m = aw.material, F = { f: 1 };
  warmFade(m);   // (STUTTER-2212: its see-through state's program prepared while the screen is black)
  if (mid && !aw.geometry.boundingSphere) aw.geometry.computeBoundingSphere();
  _awRay.near = 0.05;
  const cuts = (cam, x, y, z) => {
    _awB.set(x, y, z).sub(cam); const L = _awB.length(); if (L < 0.2) return false;
    _awRay.set(cam, _awB.multiplyScalar(1 / L)); _awRay.far = L - 0.1;
    return _awRay.intersectObject(aw, false).length > 0;
  };
  updaters.push((dt) => {
    const G = globalThis.game;
    if (!G?.camera || G.room?.id !== room || !G.hero) return;
    // (the island's canvases (`mid`) that are not shown (a stall not built, the celebration not on): no rays. Desert: as before)
    if (mid) for (let p = aw; p; p = p.parent) if (!p.visible) return;
    const h = G.hero.pos;
    if (mid) _awA.copy(aw.geometry.boundingSphere.center).applyMatrix4(aw.matrixWorld); else aw.getWorldPosition(_awA);
    let across = false;
    if (Math.hypot(h.x - _awA.x, h.z - _awA.z) < 25) {
      const cam = G.camera.position;
      across = cuts(cam, h.x, h.y + 1.0, h.z) || cuts(cam, h.x, h.y + 1.6, h.z);
      // (DESERT-BREAK, row 343: and his shoulders: between the bazaar's two canvases the line to his middle passes a 5 cm
      //  gap and its middle pole, and the canvases stayed solid over both his shoulders. `?desertbreak=old`: the middle only)
      if (!across && shoulders) { const sx = h.x - cam.x, sz = h.z - cam.z, sl = Math.hypot(sx, sz) || 1, ux = -sz / sl * 0.25, uz = sx / sl * 0.25;
        across = cuts(cam, h.x + ux, h.y + 1.25, h.z + uz) || cuts(cam, h.x - ux, h.y + 1.25, h.z - uz); }
      const sp = G.state === 'dialog' ? G.speaker : null;
      if (!across && head && G.state === 'dialog') {
        // (`head`: everyone in the talk, also while Twinsen is the one speaking; at the head joint and the chest)
        for (const n of G.talkers?.size ? G.talkers : [sp]) {
          if (across || !n || n === G.hero || !n.pos) continue;
          const hb = n.rig?.j?.head ? n.rig.j.head.getWorldPosition(_awH) : _awH.set(n.pos.x, n.pos.y + 1.5, n.pos.z);
          across = cuts(cam, hb.x, hb.y, hb.z) || cuts(cam, n.pos.x, n.pos.y + 1.0, n.pos.z);
        }
      } else if (!across && sp && sp !== G.hero && sp.pos) across = cuts(cam, sp.pos.x, sp.pos.y + 1.5, sp.pos.z);
    }
    F.f += ((across ? 0.25 : 1) - F.f) * (1 - Math.exp(-Math.min(dt, 1) * 8));
    const see = F.f < 0.98;
    if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; }
    m.opacity = see ? F.f : 1; m.depthWrite = !see;
  });
}

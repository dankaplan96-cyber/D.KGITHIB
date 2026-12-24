// CHOICE-2412 (row 530; the owner 24.12, on the choice over Vesk: "I want choice screens of this kind different, more
// visual"): a choice in the story was two lines of a shop's list in a box over the scene. Now each answer is a picture of
// what it means, taken in the scene itself with the game's own camera, its words under it, the chosen one large and lit;
// left and right (or up and down), a click or a tap. The scene stays in sight above them.
//   storyChoice(game, { title, items: [{ key, id, shot }], onPick, onClose, forced })
//     shot()   sets the scene for the picture and returns { pos, look, fov, undo } (undo puts it back), or null
// The pictures are taken in the moment the choice opens (one drawing each, kept as small canvases, no files). An answer whose
// picture can't be taken, or ?choice2412=old: the list as before.
import { Vector3, Quaternion } from 'three';

export const CHOICE = typeof location === 'undefined' || !/[?&]choice2412=old\b/.test(location.search);
const W = 640, H = 360;

function take(g, shot) {
  const cam = g.camRig?.cam, R = g.renderer; let S = null;
  if (!cam || !R?.renderer?.domElement) return null;
  const pos = cam.position.clone(), quat = new Quaternion().copy(cam.quaternion), fov = cam.fov, near = cam.near;
  try {
    S = shot(); if (!S) return null;
    cam.position.copy(S.pos); cam.lookAt(S.look ?? new Vector3()); cam.fov = S.fov ?? 38; cam.near = g.camRig.near0 ?? near; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    R.render();
    const src = R.renderer.domElement, k = Math.min(src.width / W, src.height / H), sw = W * k, sh = H * k, c = document.createElement('canvas');
    c.width = W; c.height = H;
    c.getContext('2d').drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, W, H);
    return c;
  } catch (e) { console.error('choice picture failed', e); return null; } finally {
    try { S?.undo?.(); } catch (e) { console.error('choice picture undo failed', e); }
    cam.position.copy(pos); cam.quaternion.copy(quat); cam.fov = fov; cam.near = near; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
}

export function storyChoice(g, { title, items, onPick, onClose, forced = false }) {
  g.setState('shop');
  let pics = null;
  if (CHOICE && items.every((i) => i.shot)) {
    pics = items.map((i) => take(g, i.shot));
    if (pics.every(Boolean)) { try { g.renderer.render(); } catch { /* (the next frame draws it) */ } } else pics = null;   // (the screen never shows a picture being taken)
  }
  g.hud.openMenu(title, items, onPick, onClose, { forced, pics });
}

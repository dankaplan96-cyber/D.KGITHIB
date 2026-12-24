// CHOICE-2412 (row 530; the owner 24.12, on the choice over Vesk: "I want choice screens of this kind different, more
// visual"): a choice in the story was two lines of a shop's list in a box over the scene. Now each answer is a picture of
// what it means, taken in the scene itself with the game's own camera, its words under it, the chosen one large and lit;
// left and right (or up and down), a click or a tap. The scene stays in sight above them.
//   storyChoice(game, { title, items: [{ key, id, shot }], onPick, onClose, forced })
//     shot()   sets the scene for the picture and returns { pos, look, fov, undo, over } (undo puts it back; over(ctx, w, h)
//              draws on the picture), a canvas of its own, or null. An answer without one ("not now") is a small line
//              under the pictures, in place of Cancel. The pictures of all the choices but the first: choiceshots2412.js
// The pictures are taken in the moment the choice opens (one drawing each, kept as small canvases, no files). An answer whose
// picture can't be taken, or ?choice2412=old: the list as before.
import { Vector3, Quaternion } from 'three';

export const CHOICE = typeof location === 'undefined' || !/[?&]choice2412=old\b/.test(location.search);
const W = 640, H = 360;

function take(g, shot) {
  const cam = g.camRig?.cam, R = g.renderer; let S = null;
  if (!cam || !R?.renderer?.domElement) return null;
  const pos = cam.position.clone(), quat = new Quaternion().copy(cam.quaternion), fov = cam.fov, near = cam.near;
  // (no sword drawn in a picture of an answer; and past a room's open side a dim wall's colour, not black)
  const sw0 = g.hero.swordMesh, swV = sw0?.visible, bg = g.scene?.background, dark = bg?.isColor && bg.r + bg.g + bg.b < 0.02 ? bg.getHex() : null;
  try {
    if (sw0) sw0.visible = false; if (dark != null) bg.set('#605850');
    S = shot(); if (!S) return null;
    if (S.getContext) return S;   // (drawn, not taken)
    cam.position.copy(S.pos); cam.lookAt(S.look ?? new Vector3()); cam.fov = S.fov ?? 38; cam.near = g.camRig.near0 ?? near; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    // (what is too small to be seen from the game's own lens is left out of the drawing: asked again from this one, a toy boat's
    //  hull is there. fresh: a thing shown for the picture alone, drawn once first so that it knows its place)
    if (S.fresh) R.render(); g.shadowCull?.update?.(g.room?.group || g.world.root, cam, S.look); R.render();
    const src = R.renderer.domElement, k = Math.min(src.width / W, src.height / H), sw = W * k, sh = H * k, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d'); x.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, W, H); S.over?.(x, W, H);
    return c;
  } catch (e) { console.error('choice picture failed', e); return null; } finally {
    try { S?.undo?.(); } catch (e) { console.error('choice picture undo failed', e); }
    if (sw0) sw0.visible = swV; if (dark != null) bg.setHex(dark);
    cam.position.copy(pos); cam.quaternion.copy(quat); cam.fov = fov; cam.near = near; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
}

// the pictures of these answers, or null (then the list): every answer that has one must come out
export function choicePics(g, items) {
  if (!CHOICE || !items.some((i) => i.shot)) return null;
  const pics = items.map((i) => (i.shot ? take(g, i.shot) : null)), ok = items.every((i, k) => !i.shot || pics[k]);
  try { g.renderer.render(); } catch { /* (the next frame draws it) */ }   // (the screen never shows a picture being taken)
  return ok ? pics : null;
}
// `shots`: () => { answer's id: shot }; a fault in it gives the list, never a stuck talk
function withShots(items, shots) {
  let S = null; if (CHOICE && shots) try { S = shots(); } catch (e) { console.error('choice pictures failed', e); }
  return S ? items.map((i) => ({ ...i, shot: S[i.id] })) : items;
}
export function storyChoice(g, { title, items, shots, onPick, onClose, forced = false }) {
  const L = withShots(items, shots), pics = choicePics(g, L);
  g.setState('shop');
  g.hud.openMenu(title, L, onPick, onClose, { forced, pics });
}
// the same for a menu of the game's own (main.js openMenu)
export function sceneMenu(g, title, items, shots, onPick, opts = {}) {
  const L = withShots(items, shots);
  g.openMenu(title, L, onPick, { ...opts, pics: choicePics(g, L) });
}

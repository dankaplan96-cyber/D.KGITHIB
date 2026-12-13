// CITADEL-POLISH-1 (docs/world-polish.md "Citadel"; docs/world-polish/CITADEL-ANCHORS.he.md): Citadel Island's world
// polish, chapters 1, 2, 8 and 10. Everything here and every `CP1` branch elsewhere is on by default;
// `?citadelpolish1=old` gives the build as it was. No flag, no save field: an old save loads either way.
//   - door signs (below): a painted pictogram board on an iron arm beside the door of each public place that had no
//     name on its front (Chez Luc, Mr Bazoo's, the pharmacy, the school, the harbour office, the baggage claim),
//     language-free as the island's signposts, its words shown when read (W.signs). The harbour office and the baggage
//     claim each say where the other is: the baggage claim stands on Bug Street, 60 m from the quay
//   - town.js: a house's heat post no longer stands in a window's flower box (the water office, the neighbours', the pharmacy)
//   - story/prologue.js: Tim and Lulu talk beside the square's ring of steps, not with Lulu's feet in the lower step
//   - spaceport.js: the luggage trolley by the tool cart stands clear of it (a 0.6 m slot he was held in)
import * as THREE from 'three';
import { CP2 } from './citadelpolish2.js';   // (CITADEL-POLISH-2: the harbour office's board hangs across its arm, facing the quay)

export const CP1 = typeof location === 'undefined' || !/[?&]citadelpolish1=old\b/.test(location.search);
// STONEDOOR (row 351): a plate's "Read" answered all over the door's own walk-in spot (the school's from 2.5 m straight
// in front of its door), so E at the stone house's door read its plate: the plate is read from under it only
export const STONEDOOR = typeof location === 'undefined' || !/[?&]stonedoor=old\b/.test(location.search);

// (its own canvas texture: this module is imported for its switch by town.js, spaceport.js and story/prologue.js, so it imports nothing of the game's)
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const INK = '#3a2410', GROUND = '#d2ae74';
// pictograms, drawn in a 256 x 176 board (ink set by the caller)
const PICT = {
  mug(c) { c.fillRect(84, 56, 66, 84); c.lineWidth = 12; c.beginPath(); c.arc(156, 98, 24, -Math.PI / 2, Math.PI / 2); c.stroke(); c.fillStyle = '#f4efe2'; for (const [x, r] of [[94, 15], [118, 18], [141, 14]]) { c.beginPath(); c.arc(x, 54, r, 0, 7); c.fill(); } c.fillStyle = INK; },
  bag(c) { c.beginPath(); c.moveTo(104, 64); c.quadraticCurveTo(60, 110, 78, 146); c.lineTo(178, 146); c.quadraticCurveTo(196, 110, 152, 64); c.closePath(); c.fill(); c.fillRect(100, 50, 56, 12); c.beginPath(); c.moveTo(98, 50); c.lineTo(112, 28); c.lineTo(128, 44); c.lineTo(144, 28); c.lineTo(158, 50); c.fill(); c.fillStyle = '#e8a020'; c.beginPath(); c.arc(128, 108, 17, 0, 7); c.fill(); c.fillStyle = INK; },
  bottle(c) { c.fillRect(114, 26, 28, 26); c.fillRect(108, 20, 40, 10); c.beginPath(); c.moveTo(114, 50); c.lineTo(94, 70); c.lineTo(94, 150); c.lineTo(162, 150); c.lineTo(162, 70); c.lineTo(142, 50); c.fill(); c.fillStyle = '#f4efe2'; c.fillRect(104, 82, 48, 50); c.fillStyle = '#2f8a5a'; c.fillRect(122, 88, 12, 38); c.fillRect(109, 101, 38, 12); c.fillStyle = INK; },
  book(c) { c.beginPath(); c.moveTo(128, 58); c.quadraticCurveTo(92, 40, 48, 52); c.lineTo(48, 134); c.quadraticCurveTo(92, 122, 128, 140); c.quadraticCurveTo(164, 122, 208, 134); c.lineTo(208, 52); c.quadraticCurveTo(164, 40, 128, 58); c.fill(); c.strokeStyle = GROUND; c.lineWidth = 4; c.beginPath(); c.moveTo(128, 60); c.lineTo(128, 138); c.stroke(); for (const y of [74, 90, 106]) { c.beginPath(); c.moveTo(64, y); c.quadraticCurveTo(92, y - 8, 116, y + 2); c.moveTo(140, y + 2); c.quadraticCurveTo(164, y - 8, 192, y); c.stroke(); } c.strokeStyle = INK; },
  ticket(c) { c.save(); c.translate(128, 90); c.rotate(-0.12); c.fillRect(-82, -42, 164, 84); c.fillStyle = GROUND; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 82, 0, 13, 0, 7); c.fill(); } for (let y = -34; y < 40; y += 14) c.fillRect(34, y, 4, 8);
    c.beginPath(); c.moveTo(-58, 8); c.lineTo(14, 8); c.lineTo(2, 28); c.lineTo(-46, 28); c.closePath(); c.fill(); c.fillRect(-24, -28, 5, 34); c.beginPath(); c.moveTo(-16, -28); c.lineTo(10, 2); c.lineTo(-16, 2); c.fill(); c.restore(); c.fillStyle = INK; },
  case(c) { c.lineWidth = 10; c.beginPath(); c.moveTo(102, 58); c.lineTo(102, 36); c.lineTo(154, 36); c.lineTo(154, 58); c.stroke(); c.beginPath(); c.roundRect(54, 56, 148, 94, 12); c.fill(); c.fillStyle = GROUND; c.fillRect(84, 56, 9, 94); c.fillRect(163, 56, 9, 94); c.fillStyle = '#e8a020'; c.fillRect(116, 92, 24, 16); c.fillStyle = INK; },
};
// the public places whose fronts had no name: [house id (town.js HOUSES), pictogram, the read's key]
export const PLATES = [['south', 'mug', 'w_plate_tavern'], ['museum', 'bag', 'w_plate_bazoo'], ['bug2', 'bottle', 'w_plate_pharmacy'], ['stone', 'book', 'w_plate_cschool'], ['baggage', 'ticket', 'w_plate_ticket'], ['bug', 'case', 'w_plate_baggage']];
const PW = 0.62, PH = 0.46, PY = 2.42, OUT = 0.78;

// where a house's sign hangs, along its front (the house's own x): on an arm out of the wall just beside the door's
// surround, over head height (its foot 2.19 m up, over the heat posts' tops too), on the side away from the heat post
// first; clear of the windows and their shutters, of the quoins, and of an awning's canvas (hd: the house's HOUSES row
// values kept by town.js: awning width and offset)
export function plateSpot(h) {
  const door = (h.front || []).find((e) => e.kind === 'door');
  if (!door) return null;
  const edge = h.w / 2 - 0.55, aw = h.awning ? [h.awning.x - h.awning.w / 2 - 0.25, h.awning.x + h.awning.w / 2 + 0.25] : null;
  const post = h.heat ? (h.heat[0] - h.x) * Math.cos(h.ry) - (h.heat[1] - h.z) * Math.sin(h.ry) : null;
  const free = (lx) => Math.abs(lx) <= edge && !(aw && lx > aw[0] && lx < aw[1]) && !(h.front || []).some((e) => e !== door && e.kind !== 'step' && e.y1 > PY - PH / 2 - 0.1 && lx + 0.12 > e.x0 && lx - 0.12 < e.x1);
  const mid = (door.x0 + door.x1) / 2, s0 = post != null && post > mid ? -1 : 1, side = (s) => (s < 0 ? door.x0 - 0.14 : door.x1 + 0.14);
  for (const s of [s0, -s0]) if (free(side(s))) return side(s);
  // (an awning over the door: at the canvas's end, the nearer one first)
  if (aw) for (const lx of [aw[0] - 0.05, aw[1] + 0.05].sort((p, q) => Math.abs(p - mid) - Math.abs(q - mid))) if (free(lx)) return lx;
  return null;
}

export function buildCitadelPolish1(root, W) {
  if (!CP1 || !W?.houses) return null;
  const g = new THREE.Group(); g.name = 'citadelpolish1'; root.add(g);
  const frame = new THREE.MeshStandardMaterial({ color: '#7a5232', roughness: 0.9 }), iron = new THREE.MeshStandardMaterial({ color: '#34363a', roughness: 0.5, metalness: 0.5 });
  const boardG = new THREE.BoxGeometry(0.05, PH + 0.07, PW + 0.07), faceG = new THREE.PlaneGeometry(PW, PH);
  const armG = new THREE.BoxGeometry(0.04, 0.04, OUT), hangG = new THREE.BoxGeometry(0.025, 0.1, 0.025), braceG = new THREE.BoxGeometry(0.03, 0.03, 0.42), yardG = new THREE.BoxGeometry(PW, 0.03, 0.03), footG = new THREE.BoxGeometry(0.1, 0.42, 0.03);
  const put = (p, geo, mat, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; p.add(m); return m; };
  const plates = [];
  for (const [id, pict, key] of PLATES) {
    const h = W.houses.find((q) => q.id === id), lx = h && plateSpot(h);
    if (lx == null) continue;
    const c = Math.cos(h.ry), s = Math.sin(h.ry), lz = h.d / 2, wx = h.x + c * lx + s * lz, wz = h.z - s * lx + c * lz, y0 = h.g - 0.05;
    // the group stands on the wall's face under the arm; its +z runs out of the wall
    const p = new THREE.Group(); p.position.set(wx, y0, wz); p.rotation.y = h.ry; g.add(p);
    const top = PY + PH / 2 + 0.035, armY = top + 0.1;
    put(p, footG, iron, 0, armY - 0.14, 0.015);                                  // the wall plate
    put(p, armG, iron, 0, armY, OUT / 2);                                        // the arm
    put(p, braceG, iron, 0, armY - 0.15, 0.16, Math.PI / 4);                     // its brace
    // (CITADEL-POLISH-2: the harbour office is walked up to from the quay, straight at its front, and its board hung
    //  edge-on to that way in: there it hangs across the arm's end, on a short yard, its face to the quay)
    const across = CP2 && id === 'baggage', bz = across ? OUT - 0.06 : 0.14 + PW / 2;
    if (across) { put(p, yardG, iron, 0, armY, bz); for (const x of [-PW / 2 + 0.06, PW / 2 - 0.06]) put(p, hangG, iron, x, armY - 0.06, bz); }
    else for (const z of [0.2, 0.2 + PW - 0.12]) put(p, hangG, iron, 0, armY - 0.06, z);   // two hangers
    put(p, boardG, frame, 0, PY, bz).rotation.y = across ? Math.PI / 2 : 0;
    const tex = canvasTex(256, 190, (x, w, hh) => { x.fillStyle = GROUND; x.fillRect(0, 0, w, hh); x.strokeStyle = '#6a4424'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, hh - 8); x.fillStyle = INK; x.strokeStyle = INK; x.lineCap = 'round'; x.translate(0, 7); PICT[pict](x); });
    const fm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
    for (const sx of [-1, 1]) { const f = new THREE.Mesh(faceG, fm); if (across) { f.position.set(0, PY, bz + sx * 0.027); f.rotation.y = sx > 0 ? 0 : Math.PI; } else { f.position.set(sx * 0.027, PY, bz); f.rotation.y = sx * Math.PI / 2; } f.receiveShadow = true; p.add(f); }
    // read from the street before it (main.js: a sign answers within 2 m): the spot 0.9 m out from the wall and 0.45 m
    // to the sign's far side from the door, clear of the door's own walk-in spot
    // (STONEDOOR: 0.8 m to that side, not 0.45, and read within 1.1 m of the spot, not every sign's 2 m: from in front of
    //  the door, the way in, the prompt is the door's, not the plate's)
    const door = h.front.find((e) => e.kind === 'door'), far = (lx > (door.x0 + door.x1) / 2 ? 1 : -1) * (STONEDOOR ? 0.8 : 0.45);
    const rx = h.x + c * (lx + far) + s * (lz + 0.9), rz = h.z - s * (lx + far) + c * (lz + 0.9);
    W.signs.push({ x: rx, z: rz, key, plate: id, ...(STONEDOOR ? { r: 1.1 } : {}) });
    plates.push({ id, key, across, x: wx, y: y0 + PY, z: wz, ry: h.ry, lx, foot: y0 + PY - PH / 2 - 0.035, read: { x: rx, z: rz } });
  }
  W.cp1 = { plates };
  return W.cp1;
}

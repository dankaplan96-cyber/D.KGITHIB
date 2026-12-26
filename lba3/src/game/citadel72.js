// CITADEL-72 (#72, P180; docs/lba-maturity/CITADEL-72.md): Citadel's interiors closer to LBA2's in layout and feel,
// with signs of the twelve years, and the school back on the upper terrace (cschool.js). Behind the URL switch
// ?citadel72=new until the user approves; without it every room is exactly as before. Read once, at load.
//
// What the switch changes, by room (each room's builder asks C72):
//   tavern     LBA2's pale rounded blocks (paleStone) and crenellated tops on the far walls (crenels)
//   bazoo      pale blocks, LBA2's arched door (archDoor); a Project heat radiator under the price board
//   ticket     pale blocks, the arched door; an umbrella stand by the coat stand (Mrs Brune's son, LBA2)
//   pharmacy   pale blocks, the arched door; the second globe lamp at the left front (the study's two)
//   baggage    pale blocks; an old case on the belt's end nobody has claimed in twelve years
//   nellhouse  LBA2's rounded wall ends (roundEnds); Nell's half-built machine moved off Paul's old sitting room
//   the school the 'stone' house (LBA2's scene 37 door) opens on the rebuilt classroom (cschool.js, story/index.js)
// The shared look is our own art: a canvas of pale blocks with rounded edges, nothing taken from the original.
import * as THREE from 'three';
import { M, MAT, rbox, cyl, torus, slab, canvasTex } from './props.js';

export const C72 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('citadel72') !== 'old'; } catch { return true; } })();   // (approved 29.11: the default; ?citadel72=old)

// LBA2's Citadel interiors: pale grey-cream blocks with rounded edges and dark joints (the curator's R-INT note:
// "pale rounded blocks" where ours read dark grey). Big blocks, a soft light from the top edge, a darker foot.
function paleBlocksTex() {
  const t = canvasTex(512, 512, (x, S) => {
    let seed = 72; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    x.fillStyle = '#8e8a84'; x.fillRect(0, 0, S, S);
    const rows = [0, 92, 176, 268, 352, 436, 512];
    for (let i = 0; i < rows.length - 1; i++) {
      const y = rows[i], h = rows[i + 1] - y;
      let xx = -Math.floor(r() * 90) - (i % 2) * 70;
      while (xx < S) {
        const w = 130 + Math.floor(r() * 70), k = 0.95 + r() * 0.08;
        const c = (hex, f) => { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.round(((n >> 16) & 255) * f * k)},${Math.round(((n >> 8) & 255) * f * k)},${Math.round((n & 255) * f * k)})`; };
        for (const ox of [0, S, -S]) {
          const X = xx + ox; if (X > S || X + w < 0) continue;
          const g = x.createLinearGradient(0, y, 0, y + h);
          g.addColorStop(0, c('#f4f1ea', 1)); g.addColorStop(0.3, c('#e4e0d8', 1)); g.addColorStop(1, c('#c8c3ba', 1));
          x.fillStyle = g; x.beginPath(); x.roundRect(X + 4, y + 4, w - 8, h - 8, 18); x.fill();
          x.fillStyle = 'rgba(255,255,255,0.22)'; x.beginPath(); x.roundRect(X + 10, y + 8, w - 20, 10, 5); x.fill();
          for (let n = 0; n < 5; n++) { x.fillStyle = r() < 0.5 ? 'rgba(120,112,100,0.10)' : 'rgba(255,255,255,0.10)'; const px = X + 14 + r() * (w - 28), py = y + 14 + r() * (h - 28); x.beginPath(); x.arc(px, py, 4 + r() * 12, 0, 7); x.fill(); }
        }
        xx += w;
      }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// the walls' material: the pale blocks, lit a little from within as the rooms' old stone was (tv_stone), so a face
// turned from every lamp still reads as stone
export function paleStone() {
  return M('c72_stone', () => { const t = paleBlocksTex(); const m = new THREE.MeshStandardMaterial({ map: t, color: '#ffffff', roughness: 0.9, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.26 }); m.userData.tile = 2; return m; });
}

// LBA2's arched doorway in a room's left far wall. The shell cuts the opening as { kind: 'arch', at, w, h: hs + w / 2,
// y0: 0 } in its `left` run (interiors.js draws nothing for that kind); this fills the two corners over the springing
// line with the wall's stone and draws a moulded ring, jambs, a keystone and the sill, all on the room's own materials
// (no new draw call). B: the RoomBuilder; LX: the wall's inner face (x); z: the opening's middle; t: the wall's thickness.
export function archDoor(B, { LX, z, w, hs, t, body, ring, sill }) {
  const k = B.k, R = w / 2;
  k.add(slab(`c72arch${w}|${t}`, (s) => { s.moveTo(-R, 0); s.lineTo(-R, R + 0.03); s.lineTo(R, R + 0.03); s.lineTo(R, 0); s.absarc(0, 0, R, 0, Math.PI, false); s.lineTo(-R, 0); }, t, 0), body, LX - t / 2, hs, z, Math.PI / 2);
  k.add(torus(R + 0.07, 0.075, 6, 20, Math.PI), ring, LX + 0.03, hs, z, Math.PI / 2);
  for (const s of [-1, 1]) k.add(rbox(0.12, hs, 0.16, 0.03), ring, LX + 0.03, hs / 2, z + s * (R + 0.07));
  k.add(rbox(0.16, 0.26, 0.2, 0.03), ring, LX + 0.05, hs + R + 0.05, z);
  k.add(rbox(t + 0.12, 0.05, w + 0.06, 0.02), sill || ring, LX - t / 2, 0.0, z);
}
// crenellated tops on the two far walls (Chez Luc, LBA2's scene 3): merlons on the wall's cap, every `step` m
export function crenels(B, { W, D, H, t, body, cap, step = 1.1, mw = 0.5, mh = 0.42 }) {
  const k = B.k, y = H + 0.12 + mh / 2;
  const run = (x0, x1, fixed, alongX) => {
    for (let s = x0 + step / 2; s < x1 - mw / 2; s += step) {
      const [x, z] = alongX ? [s, fixed] : [fixed, s];
      k.add(rbox(alongX ? mw : t, mh, alongX ? t : mw, 0.04), body, x, y, z);
      k.add(rbox(alongX ? mw + 0.08 : t + 0.08, 0.08, alongX ? t + 0.08 : mw + 0.08, 0.03), cap, x, y + mh / 2 + 0.03, z);
    }
  };
  run(-W / 2 - t, W / 2 + t, -D / 2 - t / 2, true);
  run(-D / 2, D / 2 + t, -W / 2 - t / 2, false);
}
// LBA2's rounded wall ends (Paul's house, scene 7): a half-round on each far wall's open end, with a cap ring
export function roundEnds(B, { W, D, H, t, body, cap }) {
  const k = B.k, r = t / 2 + 0.005;
  for (const [x, z] of [[W / 2 + t, -D / 2 - t / 2], [-W / 2 - t / 2, D / 2 + t]]) {
    k.add(cyl(r, r, H - 0.03, 16), body, x, (H - 0.03) / 2, z);
    k.add(cyl(r + 0.05, r + 0.05, 0.14, 16), cap, x, H + 0.056, z);
  }
}
// the Project's heat radiator (as the tavern's under its long wall's windows): copper fins on a pipe, against a wall
// running along z at x (its back to -x)
export function radiator(k, x, z, len = 1.2) {
  k.add(rbox(0.14, 0.6, len, 0.03), MAT.copper(), x + 0.07, 0.45, z);
  const n = Math.round(len / 0.2);
  for (let i = 0; i < n; i++) k.add(rbox(0.16, 0.55, 0.05, 0.01), MAT.copper(), x + 0.08, 0.45, z - len / 2 + 0.1 + i * 0.2);
}

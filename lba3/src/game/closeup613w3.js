// CLOSEUP-613 wave 3 (docs/lba-maturity/CLOSEUP-INVENTORY.he.md): the parts' pictures for chapters 8 and 14's close-ups
// (closeup613.js def.paint, def.clues), beside wave 1's wheel (closeup613w1.js paintWheel) and the lamp room's dial
// faces (dials613.js dialFaceCanvas). Canvas 2D only, drawn at (0, 0) with radius R.
// The devices' defs live in their story files (evacuation.js: the fortress yard's cistern, its hand pump and lever;
// network.js: the valve room's four wheels and three gauges, the lamp room's three dials), behind CLOSEUP_W3
// (?closeup613w3=old: their old prompts).
import './text/closeup613w3.js';

const disc = (x, R, rim) => {
  x.fillStyle = '#26282b'; x.beginPath(); x.arc(0, 0, R * 1.02, 0, Math.PI * 2); x.fill();
  x.strokeStyle = rim; x.lineWidth = R * 0.06; x.stroke();
};
// the cistern and its hand pump (p.value: strokes, 0-3): the stone basin in section, its water at the thirds, the pump
// on its right with the spout over the basin and the handle up (p.full: brimming)
export function paintPump(x, p, R) {
  disc(x, R, '#a8a090');
  const bx = -0.72 * R, bw = 0.98 * R, by = -0.28 * R, bh = 0.82 * R;
  x.fillStyle = '#4a463e'; x.fillRect(bx - 0.08 * R, by, bw + 0.16 * R, bh + 0.08 * R);   // (the stone)
  x.fillStyle = '#16181a'; x.fillRect(bx, by, bw, bh);                                    // (dry inside)
  const lv = Math.max(0, Math.min(3, p.value | 0)) / 3;
  if (lv > 0) { x.fillStyle = '#3d86c6'; x.fillRect(bx, by + bh * (1 - lv), bw, bh * lv); x.fillStyle = '#8cc4ee'; x.fillRect(bx, by + bh * (1 - lv), bw, R * 0.035); }
  x.strokeStyle = '#d8cfb8'; x.lineWidth = R * 0.025;
  for (let k = 1; k <= 3; k++) { const y = by + bh * (1 - k / 3); x.beginPath(); x.moveTo(bx, y); x.lineTo(bx + 0.14 * R, y); x.stroke(); }
  // the pump: an iron post, a brass cap, the spout over the basin, the wooden handle up and back
  const px = 0.5 * R;
  x.fillStyle = '#5a5e64'; x.fillRect(px - 0.07 * R, -0.52 * R, 0.14 * R, 1.12 * R);
  x.fillStyle = '#c89a3a'; x.beginPath(); x.arc(px, -0.54 * R, 0.1 * R, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#5a5e64'; x.lineWidth = R * 0.07; x.lineCap = 'round';
  x.beginPath(); x.moveTo(px - 0.05 * R, -0.36 * R); x.lineTo(bx + bw - 0.12 * R, -0.36 * R); x.lineTo(bx + bw - 0.12 * R, -0.28 * R); x.stroke();
  x.strokeStyle = '#8a5a32'; x.lineWidth = R * 0.08;
  x.beginPath(); x.moveTo(px, -0.54 * R); x.lineTo(px + 0.36 * R, -0.86 * R); x.stroke();
  if (p.full) { x.fillStyle = '#8cc4ee'; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(bx + bw * (0.25 + k * 0.25), by - R * 0.04, R * 0.035, 0, Math.PI * 2); x.fill(); } }
}
// the cistern's lever: an iron plate with a slot, the rod up from its pivot (p.down: thrown, the door opened)
export function paintLever(x, p, R) {
  disc(x, R, '#a8a090');
  x.fillStyle = '#4c4f54'; x.beginPath(); x.roundRect?.(-0.3 * R, -0.62 * R, 0.6 * R, 1.24 * R, 0.08 * R); x.fill();
  x.fillStyle = '#16181a'; x.fillRect(-0.05 * R, -0.5 * R, 0.1 * R, 0.86 * R);
  const a = p.down ? 2.4 : 0.35;   // (from the top: up and a little forward; thrown down)
  x.save(); x.translate(0, 0.36 * R); x.rotate(a);
  x.strokeStyle = '#2a2a2a'; x.lineWidth = R * 0.1; x.lineCap = 'round';
  x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -0.86 * R); x.stroke();
  x.fillStyle = '#c8302a'; x.beginPath(); x.arc(0, -0.9 * R, 0.13 * R, 0, Math.PI * 2); x.fill();
  x.restore();
  x.fillStyle = '#b08a3a'; x.beginPath(); x.arc(0, 0.36 * R, 0.1 * R, 0, Math.PI * 2); x.fill();
}
// a gauge of the valve room's board (valveroom.js: the needle from -1.2 rad at 0 to +1.2 at 3; the green mark at 2,
// red past it), as a small picture beside the wheels (closeup613.js clues)
export function gaugeCanvas(v, S = 128) {
  const c = document.createElement('canvas'); c.width = S; c.height = Math.round(S * 1.25);
  const x = c.getContext('2d'), R = S * 0.42, cx = S / 2, cy = c.height * 0.55, ang = (n) => -1.2 + (Math.min(3, n) / 3) * 2.4;
  x.fillStyle = '#2a2c30'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#b08a3a'; x.beginPath(); x.arc(cx, cy, R * 1.06, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#f2ead2'; x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.fill();
  const arc = (a0, a1, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(cx, cy, R * 0.82, a0 - Math.PI / 2, a1 - Math.PI / 2); x.stroke(); };
  arc(ang(2.25), ang(3), '#c8302a', R * 0.16);
  arc(ang(1.75), ang(2.25), '#2f9a46', R * 0.22);
  x.strokeStyle = '#2a2018'; x.lineWidth = R * 0.04;
  for (let k = 0; k <= 3; k++) { const a = ang(k) - Math.PI / 2; x.beginPath(); x.moveTo(cx + Math.cos(a) * R * 0.62, cy + Math.sin(a) * R * 0.62); x.lineTo(cx + Math.cos(a) * R * 0.74, cy + Math.sin(a) * R * 0.74); x.stroke(); }
  const a = ang(v) - Math.PI / 2;
  x.strokeStyle = '#1a1a1a'; x.lineWidth = R * 0.08; x.lineCap = 'round';
  x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * R * 0.8, cy + Math.sin(a) * R * 0.8); x.stroke();
  x.fillStyle = '#2a2a2a'; x.beginPath(); x.arc(cx, cy, R * 0.12, 0, Math.PI * 2); x.fill();
  if (v === 2) { x.fillStyle = '#8ef08e'; x.beginPath(); x.arc(cx, c.height * 0.1, S * 0.05, 0, Math.PI * 2); x.fill(); }   // (a lamp over a gauge on its mark)
  return c;
}

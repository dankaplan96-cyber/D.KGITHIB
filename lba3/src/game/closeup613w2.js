// CLOSEUP-613 wave 2 (docs/lba-maturity/CLOSEUP-INVENTORY.he.md): the parts' pictures for chapters 10-17's close-ups
// (closeup613.js def.paint), beside wave 1's wheel (closeup613w1.js paintWheel). Canvas 2D only, drawn at (0, 0) with
// radius R; `ang` is the part's animated angle (closeup613.js; these defs give angle(v) = v, the angle itself).
// The devices' defs live in their story files (throttle.js: the shelter's branch; chapter3.js: the deep installation's
// cooling valves; relays.js: the LIGHTHOUSE and MAINS boxes; ch17heat.js: the junction's two wheels), behind CLOSEUP_W2
// (?closeup613w2=old: their old prompts).
import './text/closeup613w2.js';

// a band knob (chapter 10's B-7): a cream face, five ticks from -72 to +72 degrees, a black pointer turned by ang
export function paintBand(x, p, R, ang) {
  x.fillStyle = '#b08a3a'; x.beginPath(); x.arc(0, 0, R * 1.04, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#f2ead2'; x.beginPath(); x.arc(0, 0, R * 0.96, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#2a2018'; x.lineCap = 'round';
  for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.6 - Math.PI / 2; x.lineWidth = R * 0.06; x.beginPath(); x.moveTo(Math.cos(a) * R * 0.66, Math.sin(a) * R * 0.66); x.lineTo(Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86); x.stroke(); }
  x.save(); x.rotate(ang);
  x.fillStyle = '#1c1c1c'; x.beginPath(); x.roundRect?.(-R * 0.09, -R * 0.62, R * 0.18, R * 0.62, R * 0.05); x.fill();
  x.fillStyle = '#f4efe0'; x.beginPath(); x.arc(0, -R * 0.5, R * 0.05, 0, Math.PI * 2); x.fill();
  x.restore();
  x.fillStyle = '#2a2a2a'; x.beginPath(); x.arc(0, 0, R * 0.24, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#c9a050'; x.lineWidth = R * 0.03; x.stroke();
}

// a gauge (chapter 16's MAINS box): its own face (a canvas: the two brass marks, red past the second) and the needle at ang
export function paintGauge(face) {
  return (x, p, R, ang) => {
    x.fillStyle = '#b08a3a'; x.beginPath(); x.arc(0, 0, R * 1.04, 0, Math.PI * 2); x.fill();
    x.save(); x.beginPath(); x.arc(0, 0, R * 0.97, 0, Math.PI * 2); x.clip(); x.drawImage(face, -R, -R, R * 2, R * 2); x.restore();
    x.save(); x.rotate(ang);
    x.fillStyle = '#1e1e22'; x.beginPath(); x.moveTo(-R * 0.04, 0); x.lineTo(0, -R * 0.84); x.lineTo(R * 0.04, 0); x.fill();
    x.restore();
    x.fillStyle = '#2a2a2a'; x.beginPath(); x.arc(0, 0, R * 0.1, 0, Math.PI * 2); x.fill();
  };
}

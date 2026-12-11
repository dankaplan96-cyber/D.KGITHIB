// CLOSEUP-613 wave 1 (docs/lba-maturity/CLOSEUP-INVENTORY.he.md): the parts' pictures for chapters 1-6's close-ups
// (closeup613.js def.paint): a valve's hand wheel, a keypad's key, a test bench's beat dial. Canvas 2D only, drawn at
// (0, 0) with radius R; `ang` is the part's animated angle (closeup613.js), `on` whether it is picked.
// The devices' defs live in their story files (pumpline.js, zeelift.js, dig.js, steam.js, chapter2.js), behind
// CLOSEUP_W1 (?closeup613w1=old: their old prompts).
import './text/closeup613w1.js';

// a hand wheel: a brass collar, a red rim, five spokes turned by ang; a white mark on the rim shows how far it is turned
export function paintWheel(x, p, R, ang) {
  x.fillStyle = '#2a2a2a'; x.beginPath(); x.arc(0, 0, R * 1.02, 0, Math.PI * 2); x.fill();
  x.save(); x.rotate(ang);
  x.strokeStyle = p.rim || '#c8302a'; x.lineCap = 'round';
  x.lineWidth = R * 0.16; x.beginPath(); x.arc(0, 0, R * 0.84, 0, Math.PI * 2); x.stroke();
  x.lineWidth = R * 0.1;
  for (let j = 0; j < 5; j++) { const b = (j / 5) * Math.PI * 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(b) * R * 0.8, -Math.cos(b) * R * 0.8); x.stroke(); }
  x.fillStyle = '#f4efe0'; x.beginPath(); x.arc(0, -R * 0.84, R * 0.1, 0, Math.PI * 2); x.fill();
  x.restore();
  x.fillStyle = '#b08a3a'; x.beginPath(); x.arc(0, 0, R * 0.22, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#5a4020'; x.lineWidth = R * 0.03; x.stroke();
}

// a keypad's key: a square brass-framed button, its figure big; worn keys get a grey smudge
export function paintKey(x, p, R, ang, on) {
  const s = R * 1.45;
  x.fillStyle = '#5a5248'; x.beginPath(); x.roundRect?.(-s / 2 - R * 0.06, -s / 2 - R * 0.06, s + R * 0.12, s + R * 0.12, R * 0.16); x.fill();
  x.fillStyle = on ? '#fff3cf' : '#e8e0c8'; x.beginPath(); x.roundRect?.(-s / 2, -s / 2, s, s, R * 0.12); x.fill();
  if (p.worn) { const g = x.createRadialGradient(0, R * 0.05, R * 0.05, 0, R * 0.05, R * 0.6); g.addColorStop(0, 'rgba(70,60,50,0.45)'); g.addColorStop(1, 'rgba(70,60,50,0)'); x.fillStyle = g; x.fillRect(-s / 2, -s / 2, s, s); }
  x.fillStyle = '#1c1610'; x.font = `900 ${Math.round(R * 1.0)}px Georgia, 'Times New Roman', serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(String(p.digit), 0, R * 0.06);
}

// a beat dial: cream, three settings at -60, 0, +60 degrees drawn as one, two and three dots (the kicks), the needle at ang
export function paintBeatDial(x, p, R, ang) {
  x.fillStyle = '#b08a3a'; x.beginPath(); x.arc(0, 0, R * 1.04, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#f2ead2'; x.beginPath(); x.arc(0, 0, R * 0.96, 0, Math.PI * 2); x.fill();
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i - 1) * (Math.PI / 3), cx = Math.cos(a) * R * 0.66, cy = Math.sin(a) * R * 0.66;
    x.fillStyle = 'rgba(255,252,240,0.95)'; x.beginPath(); x.arc(cx, cy, R * 0.26, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(42,32,24,0.55)'; x.lineWidth = R * 0.02; x.stroke();
    x.fillStyle = '#c8302a';
    for (let k = 0; k <= i; k++) { const dx = (k - i / 2) * R * 0.15; x.beginPath(); x.arc(cx + dx, cy, R * 0.06, 0, Math.PI * 2); x.fill(); }
  }
  x.save(); x.rotate(ang);
  x.fillStyle = '#1c1c1c'; x.fillRect(-R * 0.05, -R * 0.4, R * 0.1, R * 0.4);
  x.fillStyle = '#e8402a'; x.beginPath(); x.moveTo(0, -R * 0.52); x.lineTo(-R * 0.07, -R * 0.38); x.lineTo(R * 0.07, -R * 0.38); x.fill();
  x.restore();
  x.fillStyle = '#2a2a2a'; x.beginPath(); x.arc(0, 0, R * 0.14, 0, Math.PI * 2); x.fill();
}

// the screens' controls (closeup613.js def.ctrl): "pick a part" in place of "pick a dial"
export const CTRL_W1 = 'cuw1_ctrl_';

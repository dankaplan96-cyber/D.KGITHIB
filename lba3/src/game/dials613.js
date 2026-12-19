// DIALS-613 (FLOW-613 wave 6, the owner's decision of 11.12; docs/lba-maturity/FLOW-613.md): the lighthouse lamp room's
// puzzle made readable by eye. The transmitter's three dials (props.js transmitterCabinet, shared by chapter 3's PUZZLES-207
// and chapter 14's station) get a face with three big painted pictures, sun, wave and star, at the needle's three
// positions (value 0, 1, 2: -60, 0, +60 degrees from the top), and a needle short enough not to hide the picture it
// points at. The old keeper's three marked windows (interiors.js buildLightTop, R.keeperMarks) get the view they look out
// on made plain (a sunrise wash, the sea's waves, a night sky with stars) and the matching small picture beside the
// strokes. And Zoé's own spot in the room (R.npcSpots.zoe) is out of the one-person gap between the lens and the desk.
// ?dials613=old: as before.
//
// The pictures are drawn by functions exported here so that other screens (a close-up of the dials) can draw the same
// faces: drawSymbol(ctx, i, cx, cy, size), dialFaceCanvas(ring, size), windowCanvas(i, w, h), numeralCanvas(n, size), and
// the cached textures dialFaceTexture(ring), windowTexture(i), numeralTexture(n). Canvas only: no lights, no meshes beyond one plane a window.
import * as THREE from 'three';

export const DIALS613 = typeof location === 'undefined' || !/[?&]dials613=old\b/.test(location.search);
export const SYMBOLS = ['sun', 'wave', 'star'];   // (the dials' values 0, 1, 2; chapter2.js DIAL, network.js LIGHT_CODE)
const COL = ['#e08a12', '#1f5fa8', '#5a3a9a'];

// one picture, centred on (cx, cy), about `s` pixels across
export function drawSymbol(x, i, cx, cy, s) {
  x.save();
  x.lineCap = 'round'; x.lineJoin = 'round';
  if (i === 0) {   // the sun: a disc and eight rays
    x.fillStyle = COL[0]; x.beginPath(); x.arc(cx, cy, s * 0.24, 0, Math.PI * 2); x.fill();
    x.strokeStyle = COL[0]; x.lineWidth = s * 0.08;
    for (let j = 0; j < 8; j++) { const b = (j / 8) * Math.PI * 2; x.beginPath(); x.moveTo(cx + Math.cos(b) * s * 0.34, cy + Math.sin(b) * s * 0.34); x.lineTo(cx + Math.cos(b) * s * 0.48, cy + Math.sin(b) * s * 0.48); x.stroke(); }
  } else if (i === 1) {   // the wave: two rolling lines
    x.strokeStyle = COL[1]; x.lineWidth = s * 0.1;
    for (const dy of [-0.15, 0.15]) { x.beginPath(); for (let j = 0; j <= 24; j++) { const u = j / 24; x.lineTo(cx + (u - 0.5) * s * 0.92, cy + dy * s + Math.sin(u * Math.PI * 3) * s * 0.1); } x.stroke(); }
  } else {   // the star: five points
    x.fillStyle = COL[2]; x.beginPath();
    for (let j = 0; j < 10; j++) { const b = -Math.PI / 2 + (j / 10) * Math.PI * 2, rr = (j % 2 ? 0.2 : 0.48) * s; x.lineTo(cx + Math.cos(b) * rr, cy + Math.sin(b) * rr); }
    x.closePath(); x.fill();
  }
  x.restore();
}

const canvas = (w, h) => { const c = typeof document !== 'undefined' ? document.createElement('canvas') : new OffscreenCanvas(w, h); c.width = w; c.height = h; return c; };
const cache = new Map();
const texOf = (key, make) => { let t = cache.get(key); if (!t) { t = new THREE.CanvasTexture(make()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cache.set(key, t); } return t; };

// a dial's face: cream, its ring's colour arc, and the three pictures big in the outer band where the needle's tip
// points (the needle reaches only the inner half: props.js)
export function dialFaceCanvas(ring = '#3a6fb0', S = 256) {
  const c = canvas(S, S), x = c.getContext('2d'), k = S / 256;
  x.fillStyle = '#f2ead2'; x.fillRect(0, 0, S, S);
  const g = x.createRadialGradient(110 * k, 100 * k, 10 * k, 128 * k, 128 * k, 130 * k); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(110,80,40,0.25)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.translate(S / 2, S / 2);
  x.lineWidth = 10 * k; x.strokeStyle = ring; x.beginPath(); x.arc(0, 0, 116 * k, -Math.PI / 2 - 1.4, -Math.PI / 2 + 1.4); x.stroke();
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i - 1) * (Math.PI / 3);
    // a pale disc under each picture, and the tick from the needle's reach out to it
    x.fillStyle = 'rgba(255,252,240,0.95)'; x.beginPath(); x.arc(Math.cos(a) * 84 * k, Math.sin(a) * 84 * k, 30 * k, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(42,32,24,0.55)'; x.lineWidth = 2 * k; x.beginPath(); x.arc(Math.cos(a) * 84 * k, Math.sin(a) * 84 * k, 30 * k, 0, Math.PI * 2); x.stroke();
    drawSymbol(x, i, Math.cos(a) * 84 * k, Math.sin(a) * 84 * k, 52 * k);
    x.strokeStyle = '#2a2018'; x.lineWidth = 3 * k; x.beginPath(); x.moveTo(Math.cos(a) * 40 * k, Math.sin(a) * 40 * k); x.lineTo(Math.cos(a) * 52 * k, Math.sin(a) * 52 * k); x.stroke();
  }
  x.lineWidth = 8 * k; x.strokeStyle = 'rgba(40,30,20,0.45)'; x.beginPath(); x.arc(0, 0, 124 * k, 0, Math.PI * 2); x.stroke();
  return c;
}
export const dialFaceTexture = (ring) => texOf('dial613' + ring, () => dialFaceCanvas(ring));

// a keeper's window's picture (the owner, 11.12: through every pane the same sea and sky, so "what the window looks out
// on" could not be read): the keeper's own painted panel on the glass, framed, of what that window is for: 0 a big sun
// over the horizon, 1 big waves, 2 a big star in the night; its number in Roman figures in the corner, as the strokes
export function windowCanvas(i, W = 256, H = 256) {
  const c = canvas(W, H), x = c.getContext('2d'), k = W / 256;
  const sky = x.createLinearGradient(0, 0, 0, H);
  if (i === 0) { sky.addColorStop(0, '#f6c870'); sky.addColorStop(0.6, '#ffb060'); sky.addColorStop(0.61, '#3d78b0'); sky.addColorStop(1, '#2a5a90'); }
  else if (i === 1) { sky.addColorStop(0, '#9fd0f0'); sky.addColorStop(0.35, '#cfe8f6'); sky.addColorStop(0.36, '#2f78b8'); sky.addColorStop(1, '#1d4f88'); }
  else { sky.addColorStop(0, '#0c1238'); sky.addColorStop(1, '#283a78'); }
  x.fillStyle = sky; x.fillRect(0, 0, W, H);
  if (i === 0) {   // the sun, half up over the sea
    x.save(); x.beginPath(); x.rect(0, 0, W, H * 0.6); x.clip();
    x.fillStyle = '#ffe070'; x.beginPath(); x.arc(W / 2, H * 0.6, W * 0.26, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#ffe070'; x.lineWidth = 9 * k; x.lineCap = 'round';
    for (let j = 0; j < 9; j++) { const b = Math.PI + (j / 8) * Math.PI; x.beginPath(); x.moveTo(W / 2 + Math.cos(b) * W * 0.32, H * 0.6 + Math.sin(b) * W * 0.32); x.lineTo(W / 2 + Math.cos(b) * W * 0.43, H * 0.6 + Math.sin(b) * W * 0.43); x.stroke(); }
    x.restore();
    x.strokeStyle = 'rgba(255,220,140,0.7)'; x.lineWidth = 5 * k; for (let r = 0; r < 3; r++) { x.beginPath(); x.moveTo(W * (0.36 + r * 0.03), H * (0.68 + r * 0.08)); x.lineTo(W * (0.64 - r * 0.03), H * (0.68 + r * 0.08)); x.stroke(); }
  } else if (i === 1) {   // big rolling waves
    x.lineCap = 'round';
    for (let r = 0; r < 3; r++) {
      const y0 = H * (0.5 + r * 0.16);
      x.strokeStyle = '#f4fbff'; x.lineWidth = 12 * k; x.beginPath();
      for (let j = 0; j <= 40; j++) { const u = j / 40; x.lineTo(W * (0.06 + u * 0.88), y0 + Math.sin(u * Math.PI * 4 + r) * H * 0.05); }
      x.stroke();
    }
  } else {   // a big star, and small ones
    x.fillStyle = 'rgba(255,250,220,0.9)'; for (const [u, v, r] of [[0.15, 0.2, 4], [0.82, 0.18, 3], [0.2, 0.8, 3], [0.86, 0.76, 4], [0.5, 0.9, 2.5]]) { x.beginPath(); x.arc(u * W, v * H, r * k, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = '#ffe680'; x.beginPath();
    for (let j = 0; j < 10; j++) { const b = -Math.PI / 2 + (j / 10) * Math.PI * 2, rr = (j % 2 ? 0.17 : 0.4) * W; x.lineTo(W / 2 + Math.cos(b) * rr, H * 0.52 + Math.sin(b) * rr); }
    x.closePath(); x.fill();
  }
  // its number, Roman, on a cream badge in the corner (the strokes' count)
  x.fillStyle = '#f4efe0'; x.fillRect(8 * k, 8 * k, 86 * k, 60 * k); x.strokeStyle = '#6a4a20'; x.lineWidth = 4 * k; x.strokeRect(8 * k, 8 * k, 86 * k, 60 * k);
  x.fillStyle = '#1c1610'; x.font = `900 ${Math.round(48 * k)}px Georgia, 'Times New Roman', serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(['I', 'II', 'III'][i], 51 * k, 40 * k);
  // the frame
  x.strokeStyle = '#7a5428'; x.lineWidth = 14 * k; x.strokeRect(7 * k, 7 * k, W - 14 * k, H - 14 * k);
  return c;
}
export const windowTexture = (i) => texOf('win613_' + i, () => windowCanvas(i));

// a dial's number (the owner's rule B: the same big figures on the device as on the clue): a dark figure on a cream disc
export function numeralCanvas(n, S = 128) {
  const c = canvas(S, S), x = c.getContext('2d'), k = S / 128;
  x.fillStyle = '#f4efe0'; x.beginPath(); x.arc(S / 2, S / 2, 60 * k, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#6a4a20'; x.lineWidth = 6 * k; x.stroke();
  x.fillStyle = '#1c1610'; x.font = `900 ${Math.round(86 * k)}px Georgia, 'Times New Roman', serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(String(n), S / 2, S / 2 + 5 * k);
  return c;
}
export const numeralTexture = (n) => texOf('num613_' + n, () => numeralCanvas(n));

// LOGBOOK-613 (the owner, 11.12: pictures floating in a lighthouse window make no sense; "the keeper's open logbook on
// his desk holds the order"): the keeper's log. Ink on cream paper, a little uneven, as by hand. Words are passed in
// (already translated) so nothing here needs the text tables; the room's prop carries only numerals and pictures.
const INK = '#2b1d12';
const HAND = "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', 'Chalkboard SE', cursive";
function paper(x, x0, y0, w, h, k) {
  const g = x.createLinearGradient(x0, y0, x0 + w, y0 + h); g.addColorStop(0, '#f3e8c8'); g.addColorStop(1, '#e6d5a8');
  x.fillStyle = g; x.fillRect(x0, y0, w, h);
  x.strokeStyle = 'rgba(80,110,150,0.22)'; x.lineWidth = 1.5 * k;   // (faint ruled lines)
  for (let y = y0 + 30 * k; y < y0 + h - 8 * k; y += 22 * k) { x.beginPath(); x.moveTo(x0 + 10 * k, y); x.lineTo(x0 + w - 10 * k, y); x.stroke(); }
  x.fillStyle = 'rgba(120,80,30,0.10)'; x.beginPath(); x.arc(x0 + w * 0.78, y0 + h * 0.82, Math.min(w, h) * 0.12, 0, Math.PI * 2); x.fill();   // (an old cup ring)
}
// one row of the log: its number in the keeper's hand and the picture (the dial close-up's clue column)
export function logRowCanvas(i, n = i + 1, W = 128, H = 160) {
  const c = canvas(W, H), x = c.getContext('2d'), k = W / 128;
  paper(x, 0, 0, W, H, k);
  x.fillStyle = INK; x.font = `700 ${Math.round(52 * k)}px ${HAND}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(String(n), W / 2, 36 * k);
  drawSymbol(x, i, W / 2, 108 * k, 80 * k);
  return c;
}
// the open log as the room sees it: a two-page spread, scribbled lines on the left page, the three numbered pictures big
// on the right (readable at the room camera's distance as "a book with sun, wave, star")
export function logSpreadCanvas(W = 512, H = 340) {
  const c = canvas(W, H), x = c.getContext('2d'), k = W / 512, hw = W / 2;
  paper(x, 0, 0, hw, H, k); paper(x, hw, 0, hw, H, k);
  x.fillStyle = 'rgba(60,40,20,0.35)'; x.fillRect(hw - 3 * k, 0, 6 * k, H);   // (the gutter)
  x.strokeStyle = 'rgba(43,29,18,0.7)'; x.lineWidth = 3 * k; x.lineCap = 'round';
  for (let j = 0; j < 10; j++) {   // (the left page: earlier entries, as scribble)
    const y = 40 * k + j * 28 * k; let px = 22 * k; x.beginPath(); x.moveTo(px, y);
    const end = hw - (30 + ((j * 37) % 60)) * k;
    while (px < end) { px += 8 * k; x.lineTo(px, y + Math.sin(px * 0.21 + j) * 3 * k); }
    x.stroke();
  }
  for (let i = 0; i < 3; i++) {
    const y = 60 * k + i * 100 * k;
    x.fillStyle = INK; x.font = `700 ${Math.round(70 * k)}px ${HAND}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(String(i + 1), hw + 50 * k, y + 4 * k);
    drawSymbol(x, i, hw + 160 * k, y, 92 * k);
  }
  return c;
}
export const logSpreadTexture = () => texOf('log613', () => logSpreadCanvas());
// the close-up's page, drawn into ctx x at (x0, y0, w, h): words = { title, rows: [name x3], foot }
export function drawLogPage(x, x0, y0, w, h, words) {
  const k = w / 520;
  x.save();
  x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 24 * k; x.fillStyle = '#e8d8ac'; x.fillRect(x0, y0, w, h); x.shadowBlur = 0;
  paper(x, x0, y0, w, h, k);
  x.fillStyle = 'rgba(60,40,20,0.35)'; x.fillRect(x0, y0, 8 * k, h);   // (the binding's edge)
  x.translate(x0 + w / 2, y0 + h / 2); x.rotate(-0.015);
  x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `700 ${Math.round(46 * k)}px ${HAND}`; x.fillText(words.title, 0, -h / 2 + 62 * k);
  x.strokeStyle = INK; x.lineWidth = 3 * k; x.beginPath(); x.moveTo(-150 * k, -h / 2 + 96 * k); x.lineTo(150 * k, -h / 2 + 92 * k); x.stroke();
  for (let i = 0; i < 3; i++) {
    const y = -h / 2 + 170 * k + i * 112 * k;
    x.textAlign = 'center'; x.font = `700 ${Math.round(58 * k)}px ${HAND}`; x.fillText(String(i + 1) + '.', -170 * k, y + 4 * k);
    drawSymbol(x, i, -60 * k, y, 96 * k);
    x.textAlign = 'start'; x.font = `600 ${Math.round(40 * k)}px ${HAND}`; x.fillText(words.rows[i], 20 * k, y + 4 * k);
  }
  x.textAlign = 'center'; x.font = `600 ${Math.round(26 * k)}px ${HAND}`;
  x.fillText(words.foot, 0, h / 2 - 50 * k);
  x.restore();
}

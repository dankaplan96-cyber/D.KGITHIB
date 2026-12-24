// Inventory + journal screen (I / J). SHOPS-ITEMS: as LBA2's inventory, a grid of slots, each showing the object's
// own small 3D model (itemlook.js), the selected one turning, and larger beside its name and description; the
// painted icons below stay as the fallback where WebGL is unavailable (and paint the paper items' faces). The journal
// lists what happened so far, chapter by chapter. One panel, two tabs (INVENTORY-CALM, below), the game paused behind it.
import { forkHears, itemText } from './items2312.js';   // (ITEMS-2312: the joined tools)
import { quickCard } from './quickbar2412.js';
import { keyHtml } from './padglyph.js';   // (ORDER-90)
import { t, keyHints, hintLine } from './i18n.js';
import { TEXT613 } from './text613.js';
import { keyFor, keyLabel, PAD1412 } from '../engine/input.js';
import { Glyphs, padGlyph } from './padglyph.js';
import { stage, lookOf, TURN } from './itemlook.js';
import { CLOVER_BASE } from './actors.js';
import { UI613 } from './ui613.js';   // (UI-613: the journal's lists are measured with their page row in place)
import { JOURNAL613, JOURNAL613B, journalGroups, OPTIONAL_LINES, whereLabel, whereTag, finished } from './journal613.js';   // (JOURNAL-613: finished sections struck through; where each takes place. JOURNAL-613b: one list, grouped)

const ICON = 72;

function ctx() {
  const c = document.createElement('canvas');
  c.width = c.height = ICON;
  const x = c.getContext('2d');
  x.lineJoin = x.lineCap = 'round';
  return [c, x];
}
const radial = (x, cx, cy, r, a, b) => { const g = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

const DRAW = {
  ball(x) { x.fillStyle = radial(x, 36, 38, 22, '#fff6c0', '#d89a10'); x.beginPath(); x.arc(36, 38, 22, 0, 7); x.fill(); x.strokeStyle = 'rgba(120,70,0,0.6)'; x.lineWidth = 2; x.stroke(); x.fillStyle = 'rgba(255,255,255,0.8)'; x.beginPath(); x.ellipse(28, 29, 6, 4, -0.6, 0, 7); x.fill(); },
  holomap(x) {
    x.fillStyle = '#5a4630'; x.beginPath(); x.ellipse(36, 60, 22, 6, 0, 0, 7); x.fill();
    x.fillStyle = radial(x, 36, 32, 24, '#bff4ff', '#2a78c8'); x.globalAlpha = 0.9; x.beginPath(); x.arc(36, 32, 22, 0, 7); x.fill(); x.globalAlpha = 1;
    x.strokeStyle = 'rgba(255,255,255,0.6)'; x.lineWidth = 1.5; for (const k of [-10, 0, 10]) { x.beginPath(); x.ellipse(36, 32 + k, Math.sqrt(484 - k * k), 3, 0, 0, 7); x.stroke(); }
    x.fillStyle = '#7fd06a'; x.beginPath(); x.ellipse(30, 28, 7, 4, 0.4, 0, 7); x.fill(); x.beginPath(); x.ellipse(44, 38, 5, 3, -0.3, 0, 7); x.fill();
  },
  medallion(x) {
    x.strokeStyle = '#c0302a'; x.lineWidth = 3; x.beginPath(); x.moveTo(20, 6); x.quadraticCurveTo(36, 30, 52, 6); x.stroke();
    x.fillStyle = radial(x, 36, 42, 20, '#fff0a0', '#b8820a'); x.beginPath(); x.arc(36, 42, 19, 0, 7); x.fill(); x.strokeStyle = '#8a5a00'; x.lineWidth = 2; x.stroke();
    x.beginPath(); x.arc(36, 42, 9, 0.3, 5.2); x.stroke();
  },
  key(x) {
    x.strokeStyle = '#a8781a'; x.lineWidth = 7; x.beginPath(); x.arc(22, 30, 11, 0, 7); x.stroke();
    x.lineWidth = 6; x.beginPath(); x.moveTo(31, 36); x.lineTo(58, 56); x.stroke();
    x.beginPath(); x.moveTo(50, 50); x.lineTo(44, 58); x.moveTo(56, 55); x.lineTo(51, 62); x.stroke();
    x.strokeStyle = 'rgba(255,240,180,0.6)'; x.lineWidth = 2; x.beginPath(); x.arc(22, 30, 11, 3.6, 5); x.stroke();
  },
  rope(x) { x.strokeStyle = '#b08850'; x.lineWidth = 6; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(36, 34 + i * 4, 22 - i * 2, 12 - i, 0, 0, 7); x.stroke(); } x.strokeStyle = '#8a6430'; x.lineWidth = 2; x.beginPath(); x.moveTo(52, 46); x.quadraticCurveTo(62, 58, 56, 66); x.stroke(); },
  stamp(x) { x.fillStyle = '#7a4a24'; x.fillRect(30, 10, 12, 26); x.fillStyle = radial(x, 36, 12, 10, '#a8703a', '#5a3418'); x.beginPath(); x.arc(36, 12, 9, 0, 7); x.fill(); x.fillStyle = '#c03030'; x.fillRect(18, 38, 36, 12); x.fillStyle = '#3a2410'; x.fillRect(20, 50, 32, 5); },
  map(x) { x.fillStyle = '#e8d8b0'; x.beginPath(); x.moveTo(10, 14); x.lineTo(62, 10); x.lineTo(60, 60); x.lineTo(12, 62); x.closePath(); x.fill(); x.strokeStyle = '#3a7ab8'; x.lineWidth = 3; x.beginPath(); x.moveTo(18, 50); x.lineTo(30, 30); x.lineTo(46, 34); x.lineTo(54, 20); x.stroke(); x.fillStyle = '#c03030'; for (const [a, b] of [[30, 30], [46, 34], [54, 20]]) { x.beginPath(); x.arc(a, b, 3.5, 0, 7); x.fill(); } },
  leaflet(x) { x.fillStyle = '#f4f0e0'; x.fillRect(16, 8, 40, 56); x.fillStyle = '#2f8a8a'; x.fillRect(16, 8, 40, 12); x.fillStyle = '#9aa'; for (let i = 0; i < 6; i++) x.fillRect(21, 26 + i * 6, 30 - (i % 3) * 6, 2.5); x.fillStyle = '#e0a020'; x.font = 'bold 12px sans-serif'; x.fillText('A', 31, 18); },
  // (the user, 16.11: the gauge strip and the leaflet "are the same": a recorder's strip of its own — a long pale strip,
  //  a faint grid, a red pen trace with its kicks)
  strip(x) {
    x.save(); x.translate(36, 36); x.rotate(-0.5); x.fillStyle = '#efe8d2'; x.fillRect(-11, -32, 22, 64);
    x.strokeStyle = 'rgba(80,120,160,0.35)'; x.lineWidth = 1; for (let y = -28; y <= 28; y += 6) { x.beginPath(); x.moveTo(-11, y); x.lineTo(11, y); x.stroke(); }
    x.strokeStyle = '#c42a2a'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, -32);
    for (const [y, dx] of [[-26, 0], [-23, 7], [-20, -2], [-17, 7], [-14, -2], [-11, 7], [-8, 0], [0, 0], [3, 7], [6, -2], [9, 7], [12, -2], [15, 7], [18, 0], [32, 0]]) x.lineTo(dx, y);
    x.stroke(); x.restore();
  },
  plan(x) { x.fillStyle = '#2a5a9a'; x.fillRect(8, 12, 56, 46); x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 1.5; x.strokeRect(12, 16, 48, 38); x.beginPath(); x.arc(30, 36, 12, 0, 7); x.stroke(); x.beginPath(); x.moveTo(44, 22); x.lineTo(56, 22); x.moveTo(44, 28); x.lineTo(54, 28); x.moveTo(44, 34); x.lineTo(56, 34); x.stroke(); x.fillStyle = '#ff6a4a'; x.beginPath(); x.arc(30, 36, 4, 0, 7); x.fill(); },
  clover(x) { x.fillStyle = '#4fae3a'; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; x.beginPath(); x.ellipse(36 + Math.cos(a) * 11, 32 + Math.sin(a) * 11, 11, 8, a, 0, 7); x.fill(); } x.strokeStyle = '#2f7a2a'; x.lineWidth = 3; x.beginPath(); x.moveTo(36, 34); x.quadraticCurveTo(40, 52, 32, 64); x.stroke(); },
  cloth(x) { const c = ['#c8452f', '#f2e2c0', '#2f7a9a', '#f2e2c0']; for (let i = 0; i < 8; i++) { x.fillStyle = c[i % 4]; x.fillRect(12, 14 + i * 5.5, 48, 5.6); } x.strokeStyle = '#7a5a30'; x.lineWidth = 2; x.strokeRect(12, 14, 48, 44); x.fillStyle = '#f2e2c0'; for (let i = 0; i < 6; i++) x.fillRect(14 + i * 8, 58, 2, 6); },
  coin(x) { x.fillStyle = radial(x, 36, 36, 22, '#fff2a0', '#c08a10'); x.beginPath(); x.ellipse(36, 36, 20, 22, 0, 0, 7); x.fill(); x.strokeStyle = '#8a5a00'; x.lineWidth = 2; x.stroke(); x.fillStyle = '#8a5a00'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillText('K', 36, 44); },
  part(x) { x.fillStyle = radial(x, 36, 36, 24, '#e8d090', '#8a6420'); x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 24 : 18; x.lineTo(36 + Math.cos(a) * r, 36 + Math.sin(a) * r); } x.closePath(); x.fill(); x.fillStyle = '#3a2a10'; x.beginPath(); x.arc(36, 36, 7, 0, 7); x.fill(); },
  crystal(x) { x.fillStyle = '#8fe8ff'; x.strokeStyle = '#2a9ac8'; x.lineWidth = 2; x.beginPath(); x.moveTo(36, 6); x.lineTo(50, 30); x.lineTo(40, 64); x.lineTo(28, 62); x.lineTo(22, 30); x.closePath(); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,0.6)'; x.beginPath(); x.moveTo(36, 10); x.lineTo(30, 30); x.lineTo(36, 54); x.closePath(); x.fill(); },
  // the arsenal (weapons.js, gadgets.js)
  blowgun(x) { x.strokeStyle = '#8a6430'; x.lineWidth = 6; x.beginPath(); x.moveTo(10, 60); x.lineTo(62, 12); x.stroke(); x.strokeStyle = '#e0b25a'; x.lineWidth = 8; for (const k of [0.25, 0.5, 0.75]) { const px = 10 + 52 * k, py = 60 - 48 * k; x.beginPath(); x.moveTo(px - 2, py - 2); x.lineTo(px + 2, py + 2); x.stroke(); } x.fillStyle = '#f2ead6'; x.beginPath(); x.arc(10, 60, 5, 0, 7); x.fill(); },
  blowtron(x) { x.strokeStyle = '#2f8a5a'; x.lineWidth = 8; x.beginPath(); x.moveTo(10, 60); x.lineTo(62, 12); x.stroke(); x.fillStyle = radial(x, 34, 36, 12, '#fff0a0', '#b8820a'); x.beginPath(); x.arc(34, 36, 11, 0, 7); x.fill(); x.fillStyle = 'rgba(138,200,176,0.8)'; x.beginPath(); x.ellipse(24, 30, 12, 5, -0.8, 0, 7); x.fill(); },
  darts(x) { for (let i = 0; i < 3; i++) { const o = i * 10; x.strokeStyle = '#d8c8a0'; x.lineWidth = 3; x.beginPath(); x.moveTo(16 + o, 60); x.lineTo(30 + o, 12); x.stroke(); x.fillStyle = '#c83a2a'; x.beginPath(); x.moveTo(13 + o, 62); x.lineTo(21 + o, 64); x.lineTo(18 + o, 52); x.fill(); } },
  laser(x) { x.fillStyle = radial(x, 32, 30, 22, '#fff2b0', '#c08a10'); x.beginPath(); x.ellipse(32, 30, 22, 11, 0, 0, 7); x.fill(); x.fillStyle = '#e0704a'; x.beginPath(); x.moveTo(20, 34); x.lineTo(30, 34); x.lineTo(26, 58); x.lineTo(16, 56); x.fill(); x.fillStyle = radial(x, 58, 30, 8, '#ffffff', '#2a9aff'); x.beginPath(); x.arc(56, 30, 7, 0, 7); x.fill(); },
  cell(x) { x.fillStyle = '#e0b25a'; x.fillRect(26, 8, 20, 8); x.fillRect(26, 56, 20, 8); x.fillStyle = radial(x, 36, 36, 18, '#ffffff', '#2a9aff'); x.beginPath(); x.moveTo(36, 14); x.lineTo(48, 36); x.lineTo(36, 58); x.lineTo(24, 36); x.closePath(); x.fill(); },
  glove(x) { x.fillStyle = radial(x, 36, 32, 24, '#e86a4a', '#8a2a1a'); x.beginPath(); x.ellipse(36, 30, 20, 22, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(56, 34, 7, 12, 0.5, 0, 7); x.fill(); x.fillStyle = '#6a3a22'; x.fillRect(20, 50, 32, 14); x.fillStyle = '#e0b25a'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(25 + i * 7.5, 57, 2.5, 0, 7); x.fill(); } },
  // (SPELLS-613: the wind gust, a pale swirl of three streaming lines)
  wind(x) { x.fillStyle = radial(x, 36, 36, 28, 'rgba(210,240,255,0.55)', 'rgba(90,160,220,0)'); x.fillRect(0, 0, 72, 72); x.lineCap = 'round'; x.strokeStyle = '#2a6aa8'; x.lineWidth = 7; const L = () => { x.beginPath(); x.moveTo(10, 26); x.lineTo(44, 26); x.arc(46, 18, 8, Math.PI / 2, -Math.PI * 0.9, true); x.moveTo(8, 38); x.lineTo(56, 38); x.arc(56, 46, 8, -Math.PI / 2, Math.PI * 0.8); x.moveTo(14, 50); x.lineTo(36, 50); x.stroke(); }; L(); x.strokeStyle = '#eef8ff'; x.lineWidth = 3.5; L(); },
  lightning(x) { x.fillStyle = radial(x, 36, 36, 26, 'rgba(160,220,255,0.5)', 'rgba(40,90,200,0)'); x.fillRect(0, 0, 72, 72); x.fillStyle = '#fff6a0'; x.strokeStyle = '#2a5ac8'; x.lineWidth = 2; x.beginPath(); x.moveTo(42, 6); x.lineTo(20, 40); x.lineTo(34, 40); x.lineTo(26, 66); x.lineTo(54, 28); x.lineTo(39, 28); x.closePath(); x.fill(); x.stroke(); },
  protect(x) { x.fillStyle = radial(x, 36, 36, 26, 'rgba(220,245,255,0.9)', 'rgba(80,160,230,0.3)'); x.beginPath(); x.arc(36, 36, 26, 0, 7); x.fill(); x.strokeStyle = '#2a78c8'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#2a66d9'; x.beginPath(); x.moveTo(36, 20); x.lineTo(50, 28); x.lineTo(46, 50); x.lineTo(36, 56); x.lineTo(26, 50); x.lineTo(22, 28); x.closePath(); x.fill(); },
  penguin(x) { x.fillStyle = '#22262e'; x.beginPath(); x.ellipse(36, 42, 17, 22, 0, 0, 7); x.fill(); x.beginPath(); x.arc(36, 18, 12, 0, 7); x.fill(); x.fillStyle = '#f2f0e8'; x.beginPath(); x.ellipse(36, 46, 11, 16, 0, 0, 7); x.fill(); x.fillStyle = '#f0902a'; x.beginPath(); x.moveTo(36, 18); x.lineTo(48, 21); x.lineTo(36, 24); x.fill(); x.fillRect(26, 62, 8, 4); x.fillRect(38, 62, 8, 4); x.strokeStyle = '#e0b25a'; x.lineWidth = 3; x.beginPath(); x.arc(14, 40, 5, 0, 7); x.moveTo(19, 40); x.lineTo(22, 40); x.stroke(); },
  conch(x) { x.fillStyle = radial(x, 32, 34, 26, '#fff0e0', '#e0907a'); x.beginPath(); x.moveTo(8, 50); x.quadraticCurveTo(14, 12, 46, 14); x.quadraticCurveTo(66, 22, 60, 40); x.quadraticCurveTo(44, 60, 8, 50); x.fill(); x.strokeStyle = '#b8604a'; x.lineWidth = 2; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(46 - i * 6, 30 + i * 2, 10 - i * 2, 0.5, 3.5); x.stroke(); } },
  lantern(x) { x.fillStyle = radial(x, 36, 42, 22, 'rgba(255,220,140,0.9)', 'rgba(255,180,60,0)'); x.fillRect(0, 0, 72, 72); x.strokeStyle = '#b8820a'; x.lineWidth = 3; x.beginPath(); x.arc(36, 10, 6, 0, 7); x.stroke(); x.fillStyle = '#e0b25a'; x.beginPath(); x.moveTo(24, 22); x.lineTo(48, 22); x.lineTo(36, 14); x.fill(); x.fillRect(24, 58, 24, 6); x.fillStyle = '#fff2c8'; x.fillRect(26, 24, 20, 32); x.strokeStyle = '#b8820a'; for (const px of [26, 36, 46]) { x.beginPath(); x.moveTo(px, 24); x.lineTo(px, 56); x.stroke(); } },
  jetpack(x) {
    // Baldino's hop-pack: a copper tank between brass cylinders, a lilac cap, the bent antenna, two flames
    x.fillStyle = 'rgba(255,200,120,0.55)'; for (const cx of [22, 50]) { x.beginPath(); x.moveTo(cx - 6, 56); x.lineTo(cx, 70); x.lineTo(cx + 6, 56); x.fill(); }
    x.fillStyle = radial(x, 22, 34, 12, '#fff0a0', '#b8820a'); x.fillRect(14, 18, 16, 38); x.fillStyle = radial(x, 50, 34, 12, '#fff0a0', '#b8820a'); x.fillRect(42, 18, 16, 38);
    x.fillStyle = radial(x, 36, 34, 16, '#f0a070', '#9a4a1a'); x.beginPath(); x.ellipse(36, 36, 13, 20, 0, 0, 7); x.fill();
    x.fillStyle = '#9a7ab8'; x.beginPath(); x.ellipse(36, 17, 12, 6, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#3a3632'; x.fillRect(16, 54, 12, 5); x.fillRect(44, 54, 12, 5);
    x.strokeStyle = '#3a3632'; x.lineWidth = 2; x.beginPath(); x.moveTo(40, 13); x.lineTo(48, 3); x.stroke(); x.fillStyle = '#e8403a'; x.beginPath(); x.arc(48, 3, 3, 0, 7); x.fill();
    x.fillStyle = '#4ab8ff'; x.beginPath(); x.arc(36, 12, 3, 0, 7); x.fill();
  },
  // EQUIP-2a (tools.js): Arthur's pocket set (a red-brown box, a cream dial and its red needle, the aerial with a bead,
  // sound lines) and Bram's pump lance (a brass barrel and nozzle over a copper tank, a jet of water)
  pocketset(x) {
    x.strokeStyle = 'rgba(255,232,160,0.8)'; x.lineWidth = 2; for (const r of [8, 13]) { x.beginPath(); x.arc(56, 12, r, 2.4, 3.9); x.stroke(); }
    x.strokeStyle = '#ccc'; x.lineWidth = 2; x.beginPath(); x.moveTo(44, 22); x.lineTo(54, 4); x.stroke(); x.fillStyle = '#e8403a'; x.beginPath(); x.arc(54, 4, 3, 0, 7); x.fill();
    x.fillStyle = radial(x, 34, 40, 26, '#b85a3a', '#5a2418'); x.fillRect(16, 20, 36, 46);
    x.fillStyle = '#f2e6c8'; x.beginPath(); x.arc(34, 36, 10, 0, 7); x.fill(); x.strokeStyle = '#d02a20'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(34, 38); x.lineTo(40, 29); x.stroke();
    x.fillStyle = '#6a4a2a'; x.fillRect(22, 52, 24, 9); x.fillStyle = '#e0b25a'; for (const cx of [22, 46]) { x.beginPath(); x.arc(cx, 47, 3, 0, 7); x.fill(); }
  },
  lance(x) {
    x.fillStyle = 'rgba(160,215,255,0.85)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(56 + i * 2.5, 14 - i * 2 + (i % 2) * 3, 2.6 - i * 0.25, 0, 7); x.fill(); }
    x.save(); x.translate(36, 38); x.rotate(-0.75);
    x.fillStyle = radial(x, 0, 6, 14, '#f0a070', '#9a4a1a'); x.beginPath(); x.ellipse(0, 9, 22, 9, 0, 0, 7); x.fill();
    x.fillStyle = '#4a9ae0'; x.fillRect(-12, 6, 22, 3);
    x.fillStyle = radial(x, 0, -4, 18, '#fff0a0', '#b8820a'); x.fillRect(-26, -9, 50, 8); x.beginPath(); x.moveTo(24, -9); x.lineTo(33, -6); x.lineTo(33, -4); x.lineTo(24, -1); x.fill();
    x.fillStyle = '#7a5030'; x.fillRect(-34, -14, 6, 18);
    x.restore();
  },
  // EQUIP-2b (tools.js): Ilka's singing fork (steel tines, the crystal bead, a wooden handle, the note's arcs), the
  // Esmer line (a lilac reel, its cord flying to a ring) and the heat flask (copper, its glowing cell window, a wisp)
  fork(x) {
    x.strokeStyle = 'rgba(191,244,255,0.85)'; x.lineWidth = 2; for (const r of [9, 15]) { x.beginPath(); x.arc(36, 18, r, -2.6, -0.5); x.stroke(); }
    x.strokeStyle = '#d8dce4'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(28, 10); x.lineTo(28, 34); x.quadraticCurveTo(28, 42, 36, 42); x.quadraticCurveTo(44, 42, 44, 34); x.lineTo(44, 10); x.stroke();
    x.lineWidth = 4; x.beginPath(); x.moveTo(36, 42); x.lineTo(36, 50); x.stroke(); x.lineCap = 'butt';
    x.fillStyle = radial(x, 36, 42, 6, '#ffffff', '#30c8f0'); x.beginPath(); x.moveTo(36, 36); x.lineTo(41, 42); x.lineTo(36, 48); x.lineTo(31, 42); x.fill();
    x.fillStyle = radial(x, 36, 60, 10, '#c08050', '#6a4426'); x.fillRect(31, 50, 10, 18); x.fillStyle = '#d8c08a'; x.fillRect(31, 54, 10, 2); x.fillRect(31, 63, 10, 2);
  },
  line(x) {
    x.strokeStyle = '#e8d4a0'; x.lineWidth = 2; x.beginPath(); x.moveTo(30, 40); x.quadraticCurveTo(48, 22, 58, 14); x.stroke();
    x.strokeStyle = '#e0b25a'; x.lineWidth = 3; x.beginPath(); x.arc(60, 12, 6, 0, 7); x.stroke();
    x.fillStyle = '#ff8a3a'; x.beginPath(); x.arc(56, 16, 3, 0, 7); x.fill();
    x.fillStyle = radial(x, 26, 44, 16, '#c8a8e8', '#5a3a7a'); x.beginPath(); x.arc(26, 44, 14, 0, 7); x.fill();
    x.fillStyle = '#e2cc96'; x.beginPath(); x.arc(26, 44, 9, 0, 7); x.fill(); x.fillStyle = '#e0b25a'; x.beginPath(); x.arc(26, 44, 3, 0, 7); x.fill();
    x.fillStyle = '#6a4426'; x.fillRect(16, 56, 9, 14);
  },
  heatflask(x) {
    x.strokeStyle = 'rgba(255,190,120,0.7)'; x.lineWidth = 2; x.beginPath(); x.moveTo(36, 12); x.quadraticCurveTo(30, 6, 36, 2); x.stroke();
    x.fillStyle = '#e0b25a'; x.fillRect(31, 12, 10, 8);
    x.fillStyle = radial(x, 36, 42, 24, '#f0a070', '#8a3a12'); x.beginPath(); x.moveTo(30, 20); x.lineTo(42, 20); x.quadraticCurveTo(60, 30, 58, 50); x.quadraticCurveTo(56, 66, 36, 66); x.quadraticCurveTo(16, 66, 14, 50); x.quadraticCurveTo(12, 30, 30, 20); x.fill();
    x.fillStyle = '#5a3a24'; x.fillRect(14, 36, 44, 6);
    x.fillStyle = radial(x, 36, 52, 7, '#fff0c0', '#ff6a1a'); x.fillRect(30, 46, 12, 12);
  },
  // TEMPLE-163: Ilka's Resonance Lens (a crystal disc in a brass ring, a short grip, the pulse it shows)
  rlens(x) {
    x.strokeStyle = 'rgba(159,232,255,0.8)'; x.lineWidth = 2; for (const r of [24, 30]) { x.beginPath(); x.arc(38, 30, r, -0.9, 0.2); x.stroke(); }
    x.fillStyle = radial(x, 34, 26, 16, '#f4ffff', '#7fd8f0'); x.beginPath(); x.arc(38, 30, 16, 0, 7); x.fill();
    x.strokeStyle = '#e0b25a'; x.lineWidth = 5; x.beginPath(); x.arc(38, 30, 17, 0, 7); x.stroke();
    x.fillStyle = radial(x, 30, 58, 10, '#c08050', '#6a4426'); x.save(); x.translate(30, 56); x.rotate(0.5); x.fillRect(-5, -14, 10, 24); x.restore();
  },
  // CH19: the Cold Flask (pale enamel, a brass pump head, its mist), the coupling ring, the shipping ledger
  coldflask(x) {
    x.strokeStyle = 'rgba(190,236,255,0.8)'; x.lineWidth = 2; for (const r of [7, 12]) { x.beginPath(); x.arc(52, 14, r, 2.4, 3.6); x.stroke(); }
    x.fillStyle = '#e0b25a'; x.fillRect(31, 10, 10, 10); x.fillRect(41, 12, 12, 4);
    x.fillStyle = radial(x, 32, 40, 26, '#f4fbff', '#8ab8c8'); x.beginPath(); x.moveTo(30, 20); x.lineTo(42, 20); x.quadraticCurveTo(60, 30, 58, 50); x.quadraticCurveTo(56, 66, 36, 66); x.quadraticCurveTo(16, 66, 14, 50); x.quadraticCurveTo(12, 30, 30, 20); x.fill();
    x.fillStyle = '#2f7a84'; x.fillRect(14, 36, 44, 6);
    x.fillStyle = radial(x, 36, 52, 7, '#ffffff', '#4ab8e8'); x.fillRect(30, 46, 12, 12);
  },
  ring19(x) {
    x.strokeStyle = '#4a4c54'; x.lineWidth = 9; x.beginPath(); x.arc(36, 38, 20, 0, 7); x.stroke();
    x.strokeStyle = '#7a7c84'; x.lineWidth = 2; x.beginPath(); x.arc(34, 36, 22, 3.6, 5.2); x.stroke();
    x.fillStyle = '#c89a3c'; x.fillRect(29, 12, 14, 8); x.fillRect(29, 56, 14, 8);
    x.fillStyle = '#6a4a1a'; for (const y of [16, 60]) { x.beginPath(); x.arc(36, y, 2.2, 0, 7); x.fill(); }
  },
  ledger19(x) {
    x.fillStyle = '#7a3a2a'; x.fillRect(14, 12, 44, 52); x.fillStyle = '#f2e8cc'; x.fillRect(18, 15, 38, 46);
    x.strokeStyle = '#8a7a5a'; x.lineWidth = 1; for (let y = 22; y < 58; y += 6) { x.beginPath(); x.moveTo(22, y); x.lineTo(52, y); x.stroke(); }
    x.fillStyle = '#c03030'; x.beginPath(); x.arc(46, 48, 5, 0, 7); x.fill(); x.fillStyle = '#e0b25a'; x.fillRect(14, 12, 4, 52);
  },
  pearl(x) { x.fillStyle = radial(x, 36, 36, 20, '#ffffff', '#ff9a3a'); x.beginPath(); x.arc(36, 36, 17, 0, 7); x.fill(); x.fillStyle = 'rgba(255,200,80,0.35)'; x.beginPath(); x.arc(36, 36, 26, 0, 7); x.fill(); },
  // SHOPS-1 (story/shops.js): honey in a glazed jar, the Esmers' spice tea, a cabin ticket, Sefa's parcel
  honey(x) { x.fillStyle = radial(x, 36, 42, 22, '#ffd070', '#c07010'); x.beginPath(); x.moveTo(20, 24); x.lineTo(52, 24); x.quadraticCurveTo(62, 46, 52, 64); x.lineTo(20, 64); x.quadraticCurveTo(10, 46, 20, 24); x.fill(); x.fillStyle = '#2f8a9a'; x.fillRect(16, 40, 40, 5); x.fillStyle = '#f2e8cc'; x.fillRect(22, 14, 28, 10); x.strokeStyle = '#8a5a30'; x.lineWidth = 2; x.strokeRect(22, 14, 28, 10); },
  tea(x) { x.fillStyle = radial(x, 36, 44, 22, '#6ac8d0', '#1f6a76'); x.beginPath(); x.moveTo(26, 22); x.lineTo(46, 22); x.quadraticCurveTo(64, 44, 50, 64); x.lineTo(22, 64); x.quadraticCurveTo(8, 44, 26, 22); x.fill(); x.fillStyle = '#e8b84a'; x.fillRect(14, 42, 44, 4); x.fillStyle = '#f4eee0'; x.beginPath(); x.ellipse(36, 20, 12, 6, 0, Math.PI, 0); x.fill(); x.fillStyle = '#e8b84a'; x.beginPath(); x.arc(36, 12, 3, 0, 7); x.fill(); },
  ticket(x) { x.fillStyle = '#f2e8cc'; x.fillRect(6, 20, 60, 32); x.fillStyle = '#2f8a9a'; x.fillRect(6, 20, 16, 32); x.fillStyle = '#f2e8cc'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(22, 24 + i * 8, 1.6, 0, 7); x.fill(); } x.fillStyle = '#3a2a1a'; x.font = 'bold 9px sans-serif'; x.fillText('FERRY', 27, 34); x.fillText('CABIN', 27, 46); x.strokeStyle = '#c03030'; x.lineWidth = 1.5; x.beginPath(); x.arc(61, 25, 3.5, 0, 7); x.stroke(); },
  // FERRYTICKET-2112 (story/ferryticket.js): the harbour ferry's ticket, the line's red stub and navy print, a punch hole
  fticket(x) { x.fillStyle = '#f4eed8'; x.fillRect(6, 18, 60, 36); x.fillStyle = '#b0302c'; x.fillRect(6, 18, 15, 36); x.fillStyle = '#f4eed8'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(21, 23 + i * 9, 1.7, 0, 7); x.fill(); } x.fillStyle = '#24406a'; x.font = 'bold 10px sans-serif'; x.fillText('FERRY', 27, 32); x.fillRect(27, 37, 32, 2); x.font = 'bold 8px sans-serif'; x.fillText('1 CROSSING', 26, 49); x.fillStyle = '#f2c23a'; x.beginPath(); x.arc(14, 30, 3.2, 0, 7); x.fill(); x.strokeStyle = '#3a2a1a'; x.lineWidth = 1.2; x.beginPath(); x.arc(60, 24, 3, 0, 7); x.stroke(); },
  parcel(x) { x.fillStyle = '#2f7a84'; x.fillRect(12, 20, 48, 36); x.fillStyle = '#e0b25a'; x.fillRect(24, 20, 5, 36); x.fillRect(43, 20, 5, 36); x.fillStyle = '#c03030'; x.beginPath(); x.arc(36, 30, 5, 0, 7); x.fill(); x.fillStyle = '#3a5ab0'; x.beginPath(); x.arc(36, 46, 4, 0, 7); x.fill(); },
  radio(x) { x.fillStyle = '#8a3a2a'; x.fillRect(10, 24, 52, 34); x.fillStyle = '#e8d8b0'; x.beginPath(); x.arc(28, 41, 11, 0, 7); x.fill(); x.fillStyle = '#d8a020'; x.beginPath(); x.arc(50, 34, 4, 0, 7); x.fill(); x.beginPath(); x.arc(50, 48, 4, 0, 7); x.fill(); x.strokeStyle = '#ccc'; x.lineWidth = 2; x.beginPath(); x.moveTo(52, 24); x.lineTo(60, 6); x.stroke(); },
};
// the painting of an icon kind onto a 72 x 72 context (the paper items' faces in itemlook.js)
export function paintIcon(kind, x) { (DRAW[kind] || DRAW.part)(x); }
const cache = {};
// (WEAPON-SWITCH: the weapons too, as LBA2 chose its weapon in the inventory: E takes it in hand)
const USE = new Set(['penguin', 'protect', 'conch', 'lantern', 'jetpack', 'pocketset', 'lance', 'fork', 'line', 'heatflask', 'rlens', 'coldflask', 'ball', 'glove', 'blowgun', 'blowtron', 'laser', 'lightning', 'wind']);
// (TEXT-613: the weapons whose cards end with the shared how-to, inv_how_wheel)
const WHEEL613 = new Set(['blowgun', 'blowtron', 'laser', 'glove', 'lightning', 'wind', 'lance', 'fork', 'line', 'heatflask', 'rlens', 'coldflask']);
export function itemIcon(kind) {
  if (cache[kind]) return cache[kind];
  const [c, x] = ctx();
  (DRAW[kind] || DRAW.part)(x);
  return (cache[kind] = c.toDataURL());
}


// INVENTORY-CALM (the user, 15.11: "crowded and ugly and not visual, and scrolling"): two tabs in one window.
// Inventory: the selected item large and turning, a page of large slots (empty slots drawn as frames, as LBA2's grid),
// under them its name and one short line; the rest of its text on demand (More). Kashes, clovers and crystals sit in
// one small strip in the header. Journal: the current goal first, then one section at a time (the current chapter
// open, the older ones and the side stories folded into a list). Nothing scrolls: a grid or a list that outgrows its
// box is paged (‹ 1 / 2 ›).
const ROWS_DEFAULT = 3;
// the first sentence of a text, and the rest ("More"); a full stop inside a quotation does not end it
export function splitLead(s) {
  const re = /[.!?…](["'”’)]?)\s+/g;
  let m;
  while ((m = re.exec(s))) {
    const end = m.index + 1 + m[1].length;
    if (end < 12) continue;
    if (((s.slice(0, end).match(/"/g) || []).length) % 2) continue;
    return [s.slice(0, end), s.slice(end).trim()];
  }
  return [s, ''];
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// a journal line; a chapter's "What we know" line (text/common.js know_*) under its one label, drawn here (TEXT-613: the
// label was the first words of 18 lines; ?text613=old: the old lines, the label in their words)
const jline = (key) => (TEXT613 && key.startsWith('know_') ? `<b>${t('know_head')}</b> ${t(key)}` : t(key));
// a list longer than its box: its children split into pages by their laid-out place; the page `want` shown
function paginate(list, want) {
  const kids = [...list.children];
  kids.forEach((k) => k.classList.remove('off'));
  const H = list.clientHeight;
  if (!kids.length || list.scrollHeight <= H + 1) return { pages: 1, page: 0, of: kids.map(() => 0) };
  let page = 0, top = kids[0].offsetTop;
  const of = kids.map((k) => { if (k.offsetTop > top && k.offsetTop + k.offsetHeight - top > H + 0.5) { page++; top = k.offsetTop; } return page; });
  const pages = page + 1, p = Math.max(0, Math.min(pages - 1, want | 0));
  kids.forEach((k, i) => k.classList.toggle('off', of[i] !== p));
  return { pages, page: p, of };
}
const CRYSTAL_SVG = '<svg viewBox="0 0 24 24"><path d="M12 2 L18 10 L14 22 L10 22 L6 10 Z" fill="#8fe8ff" stroke="#1f7aa8" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 4 L9.5 10 L12 19 Z" fill="#fff" opacity="0.6"/></svg>';

export class Inventory {
  constructor(game) {
    this.game = game;
    this.el = document.querySelector('#inventory');
    this.open = false;
    this.tab = 'items';    // 'items' | 'journal'
    this.zone = 'grid';    // 'grid' | 'strip' (the counters in the header)
    this.strip = 0;
    this.more = false;     // the selected item's whole text shown
    this.jsec = 0; this.jpage = 0; this.jpages = 1; this.spage = 0;
    this.jcur = null; this.jtog = new Set(); this.jrows = [];   // (JOURNAL-613b: the row in hand, the folds turned from their default)
    // (one click handler for the window, made once: rendering replaces the markup, never adds listeners)
    this.el.addEventListener('click', (e) => this.click(e));
  }
  // everything Twinsen carries that has a slot, from the hero state and story flags (the counters: counters())
  items() {
    const g = this.game, h = g.hero;
    const out = [];
    const add = (id, icon, n) => out.push({ id, icon, n });
    add('medallion', 'medallion');
    if (h.hasBall) { add('ball', 'ball', h.magicLevel); add('holomap', 'holomap'); }
    for (const it of g.story.items?.() ?? []) add(it.id, it.icon, it.n);
    // the arsenal: weapons, then the gadgets used from here (E)
    const a = h.arms || {};
    if (a.blowgun) add(a.blowtron ? 'blowtron' : 'blowgun', a.blowtron ? 'blowtron' : 'blowgun', a.darts);
    if (a.laser) add('laser', 'laser', a.charge);
    if (a.glove) add('glove', 'glove');
    if (a.lightning) add('lightning', 'lightning');
    if (a.wind && g.weapons?.owns('wind')) add('wind', 'wind');   // (SPELLS-613: off with its switch)
    if (a.protect) add('protect', 'protect');
    if (a.penguins > 0) add('penguin', 'penguin', a.penguins);
    if (a.conch) add('conch', 'conch');
    if (a.lantern) add('lantern', 'lantern', a.lanternOn ? t('it_on') : null);
    if (a.jetpack) add('jetpack', 'jetpack', a.jetpackOn ? t('it_worn') : null);
    if (a.pocketset && !forkHears(a)) add('pocketset', 'pocketset');   // (EQUIP-2a: E puts it in his hand)
    if (a.lance) add('lance', 'lance', a.water);
    if (a.fork) add('fork', 'fork');   // (EQUIP-2b: E puts each in his hand)
    if (a.line) add('line', 'line');
    if (a.heatflask) add('heatflask', 'heatflask', a.heat > 0 ? `${Math.ceil(a.heat)}s` : null);
    if (a.rlens && g.weapons?.owns('rlens')) add('rlens', 'rlens');
    if (a.coldflask && g.weapons?.owns('coldflask')) add('coldflask', 'coldflask', `${a.cold}/6`);   // (CH19: the Cold Flask; E puts it in his hand)   // (TEMPLE-163: Ilka's Resonance Lens; E puts it in his hand)
    return out;
  }
  // the counters: one small strip, each still selectable for its name and line
  counters() {
    const g = this.game, h = g.hero, out = [{ id: 'kashes', icon: 'coin', n: h.coins | 0 }, { id: 'clovers', icon: 'clover', n: h.cloverMax > CLOVER_BASE ? `${h.clovers | 0} / ${h.cloverMax}` : h.clovers | 0 }];   // (KEYS-CLOVER: with a clover box found, the leaves out of the cap: "7 / 11")
    const nc = g.crystalCount?.() || 0;
    if (nc) out.push({ id: 'crystals', icon: 'crystal', n: nc });
    return out;
  }
  // the item the description and the large view are about
  current() {
    if (this.zone === 'strip') return this.counters()[this.strip] || null;
    return this.items()[this.sel ?? 0] || null;
  }
  // the selected item when it is a gadget used from here (main.js: E uses it), else null
  usable() {
    if (!this.open || this.tab !== 'items' || this.zone !== 'grid') return null;
    if (this.from === 'pause' && this.game.cine) return null;   // (opened from the pause menu over a cut-scene)
    const it = this.items()[this.sel ?? 0];
    return it && USE.has(it.id) ? it.id : null;
  }
  // opened by the inventory key (J, where it is not the inventory's own first key, opens the journal), by the pause
  // menu's Journal (from: 'pause': back to the pause menu when it shuts) or the touch button
  show(on, { tab, from } = {}) {
    this.open = on;
    this.closeReq = this.useReq = false;
    this.el.classList.toggle('hidden', !on);
    if (on) {
      const I = this.game.input;
      this.from = from || null;
      this.tab = tab || (I?.lastDevice === 'kbd' && I.lastKey === 'KeyJ' && keyFor('inventory') !== 'KeyJ' ? 'journal' : 'items');
      this.zone = 'grid'; this.more = false; this.jsec = 0; this.jpage = 0; this.spage = 0;
      this.jcur = null; this.jtog = new Set();   // (JOURNAL-613b: every open starts at the current chapter, the folds as they come)
      this.render();
    } else stage.spin(null);   // (nothing turns once it is shut)
  }
  setTab(tab) { if (tab !== this.tab) { this.tab = tab; this.jpage = 0; this.render(); } }
  // the controls line, in the keys the player uses (rebound keys by name) or the pad's buttons (CLAR-2)
  hint(K, G) {
    // (CONTROLS-157: on a pad its buttons as glyphs, in the style in use: G fills them in after hintLine)
    const jb = JOURNAL613B && this.tab === 'journal';   // (JOURNAL-613b: the journal's folds open with Enter, or the pad's A)
    if (this.game.input?.lastDevice === 'pad' && G) return t(jb ? 'jb_hint_keys' : 'inv_hint_keys', { move: G.c('dpad'), open: G.c('a'), close: `${G.k('inventory')} / ${PAD1412 ? G.c('b') : G.k('dodge')}` });   // (View, or B as the menus' Back; PAD-1412: the physical B, the dodge is RB's)
    if (this.game.input?.lastDevice === 'touch') return t(jb ? 'jb_hint_touch' : this.tab === 'journal' ? 'inv_hint_touch_j' : 'inv_hint_touch');   // (UI-PASS: a tap selects, Close closes)
    const mv = ['up', 'left', 'down', 'right'].map(K), move = mv.every((s) => s.length === 1) ? mv.join('') : mv.join(' ');
    const close = [...new Set([K('inventory'), keyLabel(keyFor('pause'))])].join(' / ');
    return t(jb ? 'jb_hint_keys' : 'inv_hint_keys', { move, open: keyLabel('Enter'), close });
  }
  // the key or button named on a control (nothing on touch: the control itself is tapped); on a pad its controls
  // ({ ctrl, text }: drawn as glyphs)
  keyOf(a) {
    const I = this.game.input, d = I?.lastDevice;
    if (d === 'touch') return '';
    if (d === 'pad') return { more: ['y'], use: ['a'], tab: ['lb', 'rb'] }[a].map((x) => ({ ctrl: x, text: I.padLabel(x) }));
    return { more: keyLabel(keyFor('action')), use: this.game.hud?.key?.('interact') ?? keyLabel(keyFor('interact')), tab: 'Tab' }[a];
  }
  // a slot's picture: the item's own model, a still three-quarter view (painted icon without WebGL)
  pic(it) { return stage.thumb(this.look(it)) || itemIcon(it.icon); }
  // an item's look (itemlook.js); the ball's is in the colour of his level (EQUIP-1: ball, ball2..ball4)
  look(it) { return it.id === 'ball' && it.n > 1 ? 'ball' + Math.min(4, it.n) : lookOf(it.id, it.icon); }
  // the grid's shape, as the stylesheet lays it out (columns by the screen's width, rows by its height)
  shape() {
    const P = this.el.querySelector('.inv-panel'), cs = P && getComputedStyle(P);
    const cols = (cs && parseInt(cs.getPropertyValue('--cols'), 10)) || 5, rows = (cs && parseInt(cs.getPropertyValue('--rows'), 10)) || ROWS_DEFAULT;
    return { cols, rows, page: cols * rows };
  }
  render() {
    const g = this.game;
    const K = (a) => g.hud?.key?.(a) ?? keyLabel(keyFor(a));
    const items = this.items();
    this.sel = Math.max(0, Math.min(this.sel ?? 0, items.length - 1));
    const ctrs = this.counters();
    this.strip = Math.max(0, Math.min(this.strip, ctrs.length - 1));
    const st = g.input?.style?.() || 'xbox', kb = (k) => (Array.isArray(k) ? ' ' + k.map((c) => padGlyph(c.ctrl, c.text, st)).join(' / ') : k ? ` <kbd>${esc(k)}</kbd>` : '');
    const G = new Glyphs(g.input);
    const tabs = `<div class="inv-tabs" role="tablist">${['items', 'journal'].map((k) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${this.tab === k}">${t(k === 'items' ? 'inv_title' : 'journal_title')}</button>`).join('')}${kb(this.keyOf('tab'))}</div>`;
    const icon = { coin: () => document.querySelector('#coins svg')?.outerHTML || '', clover: () => document.querySelector('#clovers svg')?.outerHTML || '', crystal: () => CRYSTAL_SVG };
    const strip = `<div class="inv-strip">${ctrs.map((c, i) => `<button type="button" class="inv-ctr${this.tab === 'items' && this.zone === 'strip' && i === this.strip ? ' sel' : ''}" data-c="${i}" aria-label="${esc(t('it_' + c.id))}: ${c.n}">${icon[c.icon]()}<b>${c.n}</b></button>`).join('')}</div>`;
    this.el.innerHTML = `<div class="inv-panel lba-frame" data-tab="${this.tab}" data-more="${this.more ? 1 : 0}" role="dialog" aria-label="${esc(t(this.tab === 'items' ? 'inv_title' : 'journal_title'))}">
      <header class="inv-head">${tabs}${strip}</header>
      <div class="inv-body">${this.tab === 'items' ? this.itemsHTML(K, kb) : this.journalHTML()}</div>
      <footer class="inv-foot"><span class="inv-hint">${G.fill(hintLine(this.hint(K, G)))}</span><button class="inv-close" type="button">${t('map_close_btn')}</button></footer></div>`;
    if (this.tab === 'items') {
      // a page of the grid: the slots of the selected item's page (the shape is known once the panel is laid out)
      this.fillGrid(items);
      const sel = this.current();
      if (sel) { const look = this.look(sel); stage.spin([{ look, rate: TURN.inventory, canvas: this.el.querySelector('.inv-big canvas') }, { look, canvas: this.el.querySelector('.inv-item.sel .spin') }]); }
      else stage.spin(null);
      // More only where there is more to read: a second part, or a first sentence the box cuts short
      const d = this.el.querySelector('.inv-desc'), m = this.el.querySelector('.inv-more');
      if (d && m && !this.more && !d.querySelector('.rest') && d.scrollHeight <= d.clientHeight + 1) m.remove();
    } else {
      stage.spin(null);
      this.pageJournal();
    }
  }
  itemsHTML(K, kb) {
    const g = this.game, sel = this.current();
    let text = '';
    if (sel) {
      const KG = (a) => (g.input?.lastDevice === 'pad' ? keyHtml(g.input, a) : K(a));   // (ORDER-90: on a pad, the button's glyph, not its letter)
      const full = t('itd_' + itemText(sel.id, g.hero.arms) + (sel.id === 'protect' && g.flags?.wc_stone ? '20' : ''), { k: KG('ball'), e: KG('interact') }) + (sel.id === 'ball' && g.story.magic ? ' ' + g.story.magic.ballNote() : '');
      const [lead, rest0] = splitLead(full);
      // (TEXT-613: a weapon on the wheel says how to take it in hand once, here, in the keys in use; its own text opens
      //  with what it does. ?text613=old: the cards' old texts, each with its own "Use it here (or pick it on the weapon wheel)")
      const how = quickCard(sel.id, KG, g.input?.lastDevice === 'touch') || (TEXT613 && WHEEL613.has(sel.id) ? t('inv_how_wheel', { w: KG('weapons'), a: KG('attack') }) : '');   // (HUD-2412: the six say their own key)
      const rest = [rest0, how].filter(Boolean).join(' ');
      const amount = sel.n == null ? '' : ` <span>${sel.id === 'ball' ? t('it_level', { n: sel.n }) : typeof sel.n === 'number' ? '× ' + sel.n : esc(sel.n)}</span>`;
      const acts = `<button type="button" class="inv-more" aria-expanded="${this.more}">${keyHints(t(this.more ? 'inv_less' : 'inv_more') + kb(this.keyOf('more')))}</button>`
        + (this.zone === 'grid' && USE.has(sel.id) && !(this.from === 'pause' && g.cine) ? `<button type="button" class="inv-use">${keyHints(t('inv_use_btn') + kb(this.keyOf('use')))}</button>` : '');
      text = `<div class="inv-text"><h3 class="inv-name">${t('it_' + itemText(sel.id, g.hero.arms))}${amount}</h3><p class="inv-desc${this.more ? ' open' : ''}"><span class="lead">${lead}</span>${rest ? `<span class="rest"> ${rest}</span>` : ''}</p></div><div class="inv-acts">${acts}</div>`;
    }
    return `<div class="inv-show"><div class="inv-big lba-frame"><canvas width="320" height="320"></canvas></div><div class="inv-gridbox"><div class="inv-grid"></div><div class="inv-pager"></div></div></div>
      <div class="inv-info">${text}</div>`;
  }
  fillGrid(items) {
    const { page } = this.shape();
    const pages = Math.max(1, Math.ceil(items.length / page)), p = Math.floor(this.sel / page);
    const count = (it) => it.n == null ? '' : `<em>${it.id === 'ball' ? t('it_level', { n: it.n }) : esc(it.n)}</em>`;
    let html = '';
    for (let k = 0; k < page; k++) {
      const i = p * page + k, it = items[i];
      if (!it) { html += '<span class="inv-free" aria-hidden="true"></span>'; continue; }
      const on = this.zone === 'grid' && i === this.sel;
      html += `<button type="button" class="inv-item${on ? ' sel' + (stage.live ? ' spinning' : '') : ''}" data-i="${i}" aria-label="${esc(t('it_' + itemText(it.id, this.game.hero.arms)))}"${on ? ' aria-current="true"' : ''}><img src="${this.pic(it)}" alt="">${on ? '<canvas class="spin" width="128" height="128"></canvas>' : ''}${count(it)}</button>`;
    }
    this.el.querySelector('.inv-grid').innerHTML = html;
    this.pager(this.el.querySelector('.inv-gridbox .inv-pager'), p, pages, 'grid');
  }
  // ‹ 2 / 3 › under a paged box (nothing when it fits on one page)
  pager(el, p, pages, kind) {
    if (!el) return;
    el.classList.toggle('on', pages > 1);
    el.innerHTML = pages > 1 ? `<button type="button" data-page="${kind}" data-d="-1" aria-label="${esc(t('inv_prev'))}"${p === 0 ? ' disabled' : ''}>‹</button><span>${p + 1} / ${pages}</span><button type="button" data-page="${kind}" data-d="1" aria-label="${esc(t('inv_next'))}"${p === pages - 1 ? ' disabled' : ''}>›</button>` : '';
  }
  // the journal's sections, the current chapter first, then the side stories, then the older chapters (latest first)
  // (JOURNAL-613: the chapters are known by their own tag, not by their count: a base-campaign save leaves the expanded
  //  campaign's chapters out of the journal, and the count from the story's position took side stories for chapters —
  //  at chapter 10 of the base game "Principal Island" stood first and chapter 10 among the old ones)
  sections() {
    const g = this.game, all = g.story.journal?.() ?? [];
    if (JOURNAL613 && all.some((s) => s.chapter)) {
      const ch = all.filter((s) => s.chapter), side = all.filter((s) => !s.chapter), c = ch.findIndex((s) => s.cur), i = c >= 0 ? c : ch.length - 1;
      return [ch[i], ...side, ...ch.filter((_, k) => k !== i).reverse()].filter((s) => s?.lines?.length);
    }
    const nCh = Math.min(all.length, (g.story.index ?? 0) + 1);
    const ch = all.slice(0, nCh), side = all.slice(nCh);
    return [...ch.slice(-1), ...side, ...ch.slice(0, -1).reverse()].filter((s) => s.lines?.length);
  }
  journalHTML() {
    if (JOURNAL613B) return this.journalB();
    const g = this.game, obj = g.story.objective?.() || '', secs = this.sections();
    this.jsec = Math.max(0, Math.min(this.jsec, secs.length - 1));
    const s = secs[this.jsec];
    // (FLOW-613: the Hint button under the objective, hint613.js; its key is More's: Space, or the pad's Y)
    const hk = this.keyOf('more'), st = g.input?.style?.() || 'xbox', hkb = Array.isArray(hk) ? ' ' + hk.map((c) => padGlyph(c.ctrl, c.text, st)).join(' / ') : hk ? ` <kbd>${esc(hk)}</kbd>` : '';
    const hint = g.story.h613?.html(hkb) || '';
    const now = obj ? `<div class="inv-now"><small>${t('jr_now')}</small><div class="inv-obj">${obj}</div>${hint}</div>` : '';
    if (!secs.length) return `${now}<p class="inv-empty">${t('jr_empty')}</p>`;
    if (JOURNAL613) {
      // JOURNAL-613: a finished section is struck through in the list (its page says Done); each section's place, a
      // short tag in the list (drawn from data-where by the stylesheet: the entry's words stay its title alone) and the
      // planet and place under the page's title
      const list = `<ol class="inv-secs">${secs.map((x, i) => `<li><button type="button" data-s="${i}" class="${i === this.jsec ? 'sel' : ''}${finished(x) ? ' fin' : ''}"${i === this.jsec ? ' aria-current="true"' : ''}${x.where ? ` data-where="${esc(whereTag(x.where))}"` : ''}><span class="t">${x.title}</span></button></li>`).join('')}</ol>`;
      // (a short screen shows the short name, data-short, on the title's row: style.css)
      const at = s.where ? `<span class="lw">${esc(whereLabel(s.where))}</span>` : '', done = finished(s) ? `<span class="inv-fin">✓ ${t('jw_done')}</span>` : '';
      const lines = `<div class="inv-lines"><div class="inv-jhead"><h3${done ? ' class="fin"' : ''}>${s.title}</h3>${at || done ? `<p class="inv-where"${s.where ? ` data-short="${esc(whereTag(s.where))}"` : ''}>${at}${done}</p>` : ''}</div><ul>${s.lines.map((l) => `<li class="${l.done ? 'done' : 'open'}">${jline(l.key)}</li>`).join('')}</ul><div class="inv-pager"></div></div>`;
      return `${now}<div class="inv-jbody"><div class="inv-secbox">${list}<div class="inv-pager"></div></div>${lines}</div>`;
    }
    const list = `<ol class="inv-secs">${secs.map((x, i) => `<li><button type="button" data-s="${i}" class="${i === this.jsec ? 'sel' : ''}"${i === this.jsec ? ' aria-current="true"' : ''}>${x.title}</button></li>`).join('')}</ol>`;
    const lines = `<div class="inv-lines"><h3>${s.title}</h3><ul>${s.lines.map((l) => `<li class="${l.done ? 'done' : 'open'}">${jline(l.key)}</li>`).join('')}</ul><div class="inv-pager"></div></div>`;
    return `${now}<div class="inv-jbody"><div class="inv-secbox">${list}<div class="inv-pager"></div></div>${lines}</div>`;
  }
  pageJournal() {
    if (JOURNAL613B) { this.pageB(); return; }
    const secs = this.el.querySelector('.inv-secs');
    // JOURNAL-613: a place tag never costs an entry a line (a long title, large text): where it would, it is left out
    // (the page's header still says where), so the list holds as many entries a page as without tags
    if (JOURNAL613 && secs) {
      const bs = [...secs.querySelectorAll('button[data-where]')], all = (on) => bs.forEach((b) => b.classList.toggle('notag', on));
      all(true); const h0 = bs.map((b) => b.offsetHeight);
      all(false); const h1 = bs.map((b) => b.offsetHeight);
      bs.forEach((b, i) => b.classList.toggle('notag', h1[i] > h0[i]));
    }
    if (secs) {
      // the section list's page is the one holding the selected section
      let a = paginate(secs, 0);
      // UI-613: a list that needs pages is measured again with its page row showing (the row takes room from the
      // list: measured without it, the last entry of a page was cut)
      if (UI613 && a.pages > 1) { this.pager(this.el.querySelector('.inv-secbox .inv-pager'), 0, a.pages, 'secs'); a = paginate(secs, 0); }
      this.spage = a.of[this.jsec] ?? 0;
      this.spages = a.pages;
      const b = a.pages > 1 ? paginate(secs, this.spage) : a;
      this.secOf = a.of;
      this.pager(this.el.querySelector('.inv-secbox .inv-pager'), b.page, b.pages, 'secs');
    }
    const ul = this.el.querySelector('.inv-lines ul');
    if (ul) {
      let r = paginate(ul, this.jpage);
      if (UI613 && r.pages > 1) { this.pager(this.el.querySelector('.inv-lines .inv-pager'), r.page, r.pages, 'lines'); r = paginate(ul, this.jpage); }
      this.jpage = r.page; this.jpages = r.pages;
      this.pager(this.el.querySelector('.inv-lines .inv-pager'), r.page, r.pages, 'lines');
    }
  }
  // ---------------------------------------------------------------- JOURNAL-613b
  // One list under the goal, in rows the cursor walks (↑ ↓) and the folds open (Enter, →, the pad's A; ← closes or goes
  // up to the group). Rows:
  //   ch    a chapter: its title, place and fold (its story so far: the lines it wrote, "What we know" first); the
  //         current chapter's open lines, if it has any, always under it. Earlier chapters: one line, ✓ Done, folded.
  //   task  a side task: its title, place and its parts; open while it has something to do, one line once done
  //   part  a task's part: ◆ to do (its whole line), ✓ done (its line on one row, whole while in hand)
  //   line  a line of a chapter's story so far
  //   div   a heading (Side tasks, Earlier chapters): not a stop for the cursor
  // Nothing scrolls: the rows are paged (‹ 1 / 2 ›), the page holding the row in hand.
  buildRows() {
    const g = this.game, G = journalGroups(g.story.journal?.() ?? [], (k) => g.story.number?.(k) || 0), rows = [];
    const on = (id, def) => def !== this.jtog.has(id);
    const chapter = (s) => {
      s = { ...s, lines: s.lines.filter((l) => !OPTIONAL_LINES.has(l.key)) };
      if (!s.lines.length && !s.cur) return;
      const id = 'c:' + s.title, done = s.lines.filter((l) => l.done), fold = done.length > 0, open = fold && on(id, false);
      rows.push({ id, kind: 'ch', s, fold, on: open, fin: finished(s) });
      s.lines.forEach((l, i) => { if (!l.done) rows.push({ id: id + ':o' + i, kind: 'part', l, parent: id }); });
      if (open) done.forEach((l, i) => rows.push({ id: id + ':' + i, kind: 'line', l, parent: id }));
    };
    const task = (s) => {
      const id = 't:' + s.title, fin = finished(s), open = on(id, !fin);
      rows.push({ id, kind: 'task', s, fold: true, on: open, fin });
      if (open) s.lines.forEach((l, i) => rows.push({ id: id + ':' + i, kind: 'part', l, parent: id }));
    };
    // (rule K: side tasks are the game's secret: none listed; a chapter's optional lines left out)
    if (G.cur) chapter(G.cur);
    void task;
    if (G.past.length) { rows.push({ id: 'd:past', kind: 'div', key: 'jb_earlier' }); G.past.forEach(chapter); }
    return rows;
  }
  fold(r) { if (this.jtog.has(r.id)) this.jtog.delete(r.id); else this.jtog.add(r.id); }
  // the goal now: its headline, its parts as a checklist (◆ to do, ✓ done: a mark and words, never colour alone), the Hint
  nowB() {
    const g = this.game, obj = (g.story.objective?.() || '').replace(/<span class="s[^"]*\bopt\b[^"]*">[\s\S]*?<\/span>/g, '').replace(/(<span class="s[^"]*">)\s*◆\s*/g, '$1');   // (rule K: no optional part)
    const hk = this.keyOf('more'), st = g.input?.style?.() || 'xbox', hkb = Array.isArray(hk) ? ' ' + hk.map((c) => padGlyph(c.ctrl, c.text, st)).join(' / ') : hk ? ` <kbd>${esc(hk)}</kbd>` : '';
    const hint = g.story.h613?.html(hkb) || '';
    return obj ? `<div class="inv-now jb-now"><small>${t('jr_now')}</small><div class="inv-obj">${obj}</div>${hint}</div>` : '';
  }
  journalB() {
    const rows = (this.jrows = this.buildRows()), stops = rows.filter((r) => r.kind !== 'div');
    if (!stops.some((r) => r.id === this.jcur)) this.jcur = stops.find((r) => this.jcur && this.jcur.startsWith(r.id + ':'))?.id ?? stops[0]?.id ?? null;   // (a part whose group closed: its group)
    const now = this.nowB();
    if (!stops.length) return `${now}<p class="inv-empty">${t('jr_empty')}</p>`;
    const row = (r) => {
      if (r.kind === 'div') return `<li class="jb-div">${esc(t(r.key))}</li>`;
      const sel = r.id === this.jcur, cls = `jb-row jb-${r.kind}${sel ? ' sel' : ''}${r.fin ? ' fin' : ''}${r.l ? (r.l.done ? ' done' : ' open') : ''}${r.kind === 'ch' && r.s.cur ? ' cur' : ''}`;
      const a = `type="button" data-r="${esc(r.id)}" class="${cls}"${sel ? ' aria-current="true"' : ''}${r.fold ? ` aria-expanded="${r.on}"` : ''}`;
      if (r.l) return `<li><button ${a}><span class="x">${jline(r.l.key)}</span></button></li>`;
      const tag = r.s.where ? whereTag(r.s.where) : '';
      const st = r.fin ? `<span class="inv-fin">✓ ${t('jw_done')}</span>` : r.kind === 'ch' && r.fold ? `<span class="jb-st">${t('jb_story')}</span>` : '';
      return `<li><button ${a}><span class="t">${r.s.title}</span>${tag ? `<span class="jb-w">${esc(tag)}</span>` : ''}${st}${r.fold ? `<span class="jb-chev" aria-hidden="true">${r.on ? '▾' : '▸'}</span>` : ''}</button></li>`;
    };
    return `${now}<div class="jb-box"><ol class="jb-rows">${rows.map(row).join('')}</ol><div class="inv-pager"></div></div>`;
  }
  pageB() {
    const ol = this.el.querySelector('.jb-rows'), pg = this.el.querySelector('.jb-box .inv-pager');
    if (!ol) return;
    // (measured again with the page row showing: it takes room from the list, UI-613)
    let a = paginate(ol, 0);
    if (a.pages > 1) { this.pager(pg, 0, a.pages, 'rows'); a = paginate(ol, 0); }
    const i = [...ol.children].findIndex((li) => li.querySelector('[data-r]')?.dataset.r === this.jcur);
    const b = a.pages > 1 ? paginate(ol, a.of[i] ?? 0) : a;
    this.rowOf = a.of; this.rpage = b.page; this.rpages = b.pages;
    this.pager(pg, b.page, b.pages, 'rows');
  }
  navB(input, pad, { L, R, U, D }) {
    const rows = this.jrows || [], stops = rows.filter((r) => r.kind !== 'div'), i = stops.findIndex((r) => r.id === this.jcur), r = stops[i];
    if (!r) return;
    const ok = pad ? input.pressed('p_ok') : input.pressed('m_ok'), was = this.jcur, tog = [...this.jtog].join('|');
    if (D && i < stops.length - 1) this.jcur = stops[i + 1].id;
    else if (U && i > 0) this.jcur = stops[i - 1].id;
    else if ((ok || (R && !r.on)) && r.fold) this.fold(r);
    else if (L && r.fold && r.on) this.fold(r);
    else if (L && r.parent) this.jcur = r.parent;
    if (was !== this.jcur || tog !== [...this.jtog].join('|')) { this.render(); this.game.audio?.play('blip'); }
  }
  // the mouse and touch: tabs, slots, counters, sections, pages, More, Use, Close
  click(e) {
    const b = e.target.closest('button');
    if (!b || b.disabled || !this.open) return;
    if (b.classList.contains('inv-close')) { this.closeReq = true; return; }
    if (b.dataset.tab) { this.setTab(b.dataset.tab); return; }
    if (b.classList.contains('inv-use')) { this.useReq = true; return; }
    if (b.classList.contains('inv-more')) { this.more = !this.more; this.render(); return; }
    if (b.dataset.i != null) { this.sel = +b.dataset.i; this.zone = 'grid'; this.more = false; this.render(); return; }
    if (b.dataset.c != null) { this.strip = +b.dataset.c; this.zone = 'strip'; this.more = false; this.tab = 'items'; this.render(); return; }
    if (b.dataset.s != null) { this.jsec = +b.dataset.s; this.jpage = 0; this.render(); return; }
    if (b.dataset.r != null) { const r = this.jrows.find((x) => x.id === b.dataset.r); this.jcur = b.dataset.r; if (r?.fold) this.fold(r); this.render(); return; }   // (JOURNAL-613b: a row taken; a fold opened or closed)
    if (b.dataset.h613) { if (this.game.story.h613?.press(b.dataset.h613)) { this.render(); this.game.audio?.play('blip'); } return; }   // (FLOW-613)
    if (b.dataset.page) this.turnPage(b.dataset.page, +b.dataset.d);
  }
  turnPage(kind, d) {
    if (kind === 'grid') {
      const { page } = this.shape(), n = this.items().length, pages = Math.ceil(n / page), p = Math.floor(this.sel / page) + d;
      if (p < 0 || p >= pages) return;
      this.sel = Math.min(n - 1, p * page + (this.sel % page)); this.zone = 'grid'; this.more = false;
    } else if (kind === 'lines') {
      if (this.jpage + d < 0 || this.jpage + d >= (this.jpages || 1)) return;
      this.jpage += d;
    } else if (kind === 'rows') {
      // (JOURNAL-613b: the page before or after: its first row is the one in hand)
      const want = this.rpage + d, ol = this.el.querySelector('.jb-rows');
      const li = ol && [...ol.children].find((x, i) => this.rowOf?.[i] === want && x.querySelector('[data-r]'));
      if (!li) return;
      this.jcur = li.querySelector('[data-r]').dataset.r;
    } else if (kind === 'secs') {
      const i = (this.secOf || []).indexOf(this.spage + d);
      if (i < 0) return;
      this.jsec = i; this.jpage = 0;
    }
    this.render();
  }
  nav(input) {
    const pad = input.lastDevice === 'pad';   // (HE-LTR: ← / → as in English in every language: the page is never mirrored)
    // Tab, or LB / RB: the other tab (two tabs: either way is the other one)
    if (input.pressed('cycle') || (pad && (input.pressed('swap') || input.pressed('focus') || (PAD1412 && (input.pressed('p_lb') || input.pressed('p_rb')))))) {   // (PAD-1412: the physical bumpers)
      this.setTab(this.tab === 'items' ? 'journal' : 'items'); this.game.audio?.play('blip'); return;
    }
    const L = input.menu('left'), R = input.menu('right'), U = input.menu('up'), D = input.menu('down');
    if (this.tab === 'journal') {
      // (FLOW-613: More's key asks the journal's Hint: Space, or the pad's Y)
      if (((!pad && input.pressed('action')) || (pad && input.pressed('ball'))) && this.game.story.h613?.key()) { this.render(); this.game.audio?.play('blip'); return; }
      if (JOURNAL613B) { this.navB(input, pad, { L, R, U, D }); return; }
      const n = this.sections().length, was = [this.jsec, this.jpage];
      if (D && this.jsec < n - 1) { this.jsec++; this.jpage = 0; }
      if (U && this.jsec > 0) { this.jsec--; this.jpage = 0; }
      if (R && this.jpage < (this.jpages || 1) - 1) this.jpage++;
      if (L && this.jpage > 0) this.jpage--;
      if (was[0] !== this.jsec || was[1] !== this.jpage) { this.render(); this.game.audio?.play('blip'); }
      return;
    }
    // More: the action key (Space), or the pad's Y (A too, on an item that is not used from here)
    if ((!pad && input.pressed('action')) || (pad && (input.pressed('ball') || (input.pressed('action') && !this.usable())))) {
      if (this.el.querySelector('.inv-more')) { this.more = !this.more; this.render(); this.game.audio?.play('blip'); }
      return;
    }
    const n = this.items().length, nc = this.counters().length;
    this.sel ??= 0;
    const { cols } = this.shape();
    const was = [this.zone, this.sel, this.strip];
    if (this.zone === 'strip') {
      if (R) this.strip = (this.strip + 1) % nc;
      if (L) this.strip = (this.strip + nc - 1) % nc;
      if (D) this.zone = 'grid';
    } else {
      // (left and right run through every item, page to page; up and down move a row; up from the first row reaches
      //  the counters)
      if (R) this.sel = (this.sel + 1) % n;
      if (L) this.sel = (this.sel + n - 1) % n;
      if (D) this.sel = Math.min(n - 1, this.sel + cols);
      if (U) { if (this.sel - cols >= 0) this.sel -= cols; else if (nc) this.zone = 'strip'; }
    }
    if (was[0] !== this.zone || was[1] !== this.sel || was[2] !== this.strip) { this.more = false; this.render(); this.game.audio?.play('blip'); }
  }
}

// FERRYTICKET-2112 (the owner, 21.12: "here I'm sailing from Citadel: why on Vesk's boat? And why is it there at all
// after he left at the end of chapter 2?"): the ferry between Citadel's harbour, Desert Island's quay and Port-Belooga
// is the harbour's own boat, not the Project's. She wore the Project's teal and brass and its glowing emblem on her
// funnel, her cabin and her bow, and Vesk came in on her in chapter 1, so she read as his. Now she wears the line's own
// paint, after the ship on the ticket office's poster (ticket.js shipPoster): a white hull, a red band, a navy trim, a
// red funnel, warm lamps, and the line's mark (two suns over the waves) with a name board, CITADEL FERRY. Same hull,
// same cabin, same rails: only the paint and the marks change. The Project's emblem stays on its own things (the crane,
// the barge, the crates). Only Citadel's ferry (island.js buildFerry) wears it here: the boats at the other berths, and
// perhaps this one, are being replaced by another agent's model (ferry2112.js); this file and buildFerry's LV branch are
// one commit of their own, to drop or to port onto that model.
// ?ferryticket=old: the Project's livery, exactly as before (and the old ferry menu: story/ferryticket.js).
//
// CONTRACT
//   FERRYTICKET                       the switch (false with ?ferryticket=old)
//   LIVERY                            the line's colours
//   lineEmblemMat() / nameBoardMat()  the line's mark and its name board (shared materials, one texture each)
import * as THREE from 'three';

export { FERRYTICKET } from './ferrytext.js';
export const LIVERY = { hull: '#f4f1e8', band: '#b0302c', bandDark: '#8e2622', navy: '#24406a', boot: '#24406a', lamp: '#fff2d0', lampGlow: '#ffd890', light: '#ffd9a0' };

const canvas = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
// the line's mark: a navy disc in a white ring, two suns (Twinsun's) over three white waves
let emT = null, emM = null, nbT = null, nbM = null;
function emblemTex() {
  return (emT ??= canvas(128, 128, (x) => {
    x.clearRect(0, 0, 128, 128);
    x.fillStyle = '#f4f1e8'; x.beginPath(); x.arc(64, 64, 62, 0, Math.PI * 2); x.fill();
    x.fillStyle = LIVERY.navy; x.beginPath(); x.arc(64, 64, 54, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#f2c23a'; x.beginPath(); x.arc(50, 50, 17, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#f6dc7a'; x.beginPath(); x.arc(80, 58, 11, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#f4f1e8'; x.lineWidth = 6; x.lineCap = 'round';
    for (const y of [78, 92]) { x.beginPath(); x.moveTo(26, y); for (let i = 0; i <= 8; i++) x.quadraticCurveTo(26 + i * 9.5 - 4.75, y + (i % 2 ? 6 : -6), 26 + i * 9.5, y); x.stroke(); }
  }));
}
export function lineEmblemMat() {
  return (emM ??= new THREE.MeshStandardMaterial({ map: emblemTex(), transparent: true, alphaTest: 0.4, depthWrite: false, roughness: 0.55, emissive: '#ffffff', emissiveMap: emblemTex(), emissiveIntensity: 0.12, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, forceSinglePass: true }));
}
// the name board on the cabin's sides: CITADEL FERRY in navy on white, a red rule under it
function boardTex() {
  return (nbT ??= canvas(512, 96, (x, W, H) => {
    x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, W, H);
    x.strokeStyle = LIVERY.navy; x.lineWidth = 8; x.strokeRect(4, 4, W - 8, H - 8);
    x.fillStyle = LIVERY.band; x.fillRect(16, H - 22, W - 32, 6);
    x.fillStyle = LIVERY.navy; x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CITADEL FERRY', W / 2, H / 2 - 5);
  }));
}
export function nameBoardMat() {
  return (nbM ??= new THREE.MeshStandardMaterial({ map: boardTex(), roughness: 0.6, emissive: '#ffffff', emissiveMap: boardTex(), emissiveIntensity: 0.1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, forceSinglePass: true }));
}

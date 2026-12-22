// FERRYTICKET-2112 (the owner, 21.12: "here I'm sailing from Citadel: why on Vesk's boat? And why is it there at all
// after he left at the end of chapter 2?"): the ferry between Citadel's harbour, Desert Island's quay and Port-Belooga
// is the harbour's own boat, not the Project's. She wore the Project's teal and brass and its glowing emblem on her
// funnel, her cabin and her bow, and Vesk came in on her in chapter 1, so she read as his. The owner chose the new
// ferry model for every berth (ferry2112.js, DORANBOAT-2112); on its bow she wears the line's own mark, two suns over
// the waves (the ship on the ticket office's poster: ticket.js shipPoster). The Project's emblem stays on its own
// things (the crane, the barge, the crates).
// ?ferryticket=old: the Project's livery, exactly as before (and the old ferry menu: story/ferryticket.js).
//
// CONTRACT
//   FERRYTICKET                       the switch (false with ?ferryticket=old)
//   lineEmblemMat()                   the line's mark (one shared material and texture)
import * as THREE from 'three';

export { FERRYTICKET } from './ferrytext.js';
const NAVY = '#24406a';

const canvas = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
// the line's mark: a navy disc in a white ring, two suns (Twinsun's) over three white waves
let emT = null, emM = null;
function emblemTex() {
  return (emT ??= canvas(128, 128, (x) => {
    x.clearRect(0, 0, 128, 128);
    x.fillStyle = '#f4f1e8'; x.beginPath(); x.arc(64, 64, 62, 0, Math.PI * 2); x.fill();
    x.fillStyle = NAVY; x.beginPath(); x.arc(64, 64, 54, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#f2c23a'; x.beginPath(); x.arc(50, 50, 17, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#f6dc7a'; x.beginPath(); x.arc(80, 58, 11, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#f4f1e8'; x.lineWidth = 6; x.lineCap = 'round';
    for (const y of [78, 92]) { x.beginPath(); x.moveTo(26, y); for (let i = 0; i <= 8; i++) x.quadraticCurveTo(26 + i * 9.5 - 4.75, y + (i % 2 ? 6 : -6), 26 + i * 9.5, y); x.stroke(); }
  }));
}
export function lineEmblemMat() {
  return (emM ??= new THREE.MeshStandardMaterial({ map: emblemTex(), transparent: true, alphaTest: 0.4, depthWrite: false, roughness: 0.55, emissive: '#ffffff', emissiveMap: emblemTex(), emissiveIntensity: 0.12, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, forceSinglePass: true }));
}

// FERRYTICKET-2112 (the owner, 21.12: "here I'm sailing from Citadel: why on Vesk's boat? And why is it there at all
// after he left at the end of chapter 2?"): the ferry between Citadel's harbour, Desert Island's quay and Port-Belooga
// is the harbour's own boat, not the Project's. She wore the Project's teal and brass and its glowing emblem on her
// funnel, her cabin and her bow, and Vesk came in on her in chapter 1, so she read as his. Now she wears the line's own
// paint, after the ship on the ticket office's poster (ticket.js shipPoster): a white hull, a red band, a navy trim, a
// red funnel, warm lamps, and the line's mark (two suns over the waves) with a name board, CITADEL FERRY. Same hull,
// same cabin, same rails: only the paint and the marks change. The Project's emblem stays on its own things (the crane,
// the barge, the crates). The three places she lies at use three models of her (island.js buildFerry on Citadel, the
// kit's ferrySmall on Desert Island, Port-Belooga's code-built hull): each gets the same colours and the same marks.
// ?ferryticket=old: the Project's livery, exactly as before (and the old ferry menu: story/ferryticket.js).
//
// CONTRACT
//   FERRYTICKET                       the switch (false with ?ferryticket=old)
//   LIVERY                            the line's colours
//   lineEmblemMat() / nameBoardMat()  the line's mark and its name board (shared materials, one texture each)
//   repaintSmallFerry(group, at)      Desert Island's and Port-Belooga's moored ferry in the line's paint, with its marks
//                                     (at: 'desert' | 'p68'); once per group
import * as THREE from 'three';

export const FERRYTICKET = typeof location === 'undefined' || !/[?&]ferryticket=old\b/.test(location.search);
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

// a teal-ish colour (the Project's paint on the small hulls: the kit's strake and cabin, Port-Belooga's '#3f8a8a')
const tealish = (c) => c.g > c.r * 1.35 && c.b > c.r * 1.25 && c.g > 0.08;
const bandLin = new THREE.Color(LIVERY.band), cTmp = new THREE.Color();
// Desert Island's (the kit's ferrySmall, colours in its vertices) and Port-Belooga's (plain materials): the teal paint
// red, then the line's mark either side of the bow and the name board either side of the cabin, at the hull's own size
// (read from its geometry: the cabin is the tall middle block, the hull's widest point its beam)
export function repaintSmallFerry(group, at) {
  if (!FERRYTICKET || !group || group.userData.livery2112) return;
  group.userData.livery2112 = true;
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert();
  group.traverse((o) => {
    if (!o.isMesh || o.userData.livery2112) return;
    const m = o.material;
    if (o.geometry?.attributes?.color && m?.vertexColors) {
      const g = o.geometry.clone(), C = g.attributes.color, out = new Float32Array(C.array);
      for (let i = 0; i < C.count; i++) {
        cTmp.setRGB(out[3 * i], out[3 * i + 1], out[3 * i + 2]);
        if (!tealish(cTmp)) continue;
        const l = (cTmp.r + cTmp.g + cTmp.b) / 3, k = Math.min(1.2, Math.max(0.6, l / 0.16));   // (its light and dark kept)
        out[3 * i] = Math.min(1, bandLin.r * k); out[3 * i + 1] = Math.min(1, bandLin.g * k); out[3 * i + 2] = Math.min(1, bandLin.b * k);
      }
      g.setAttribute('color', new THREE.BufferAttribute(out, 3)); g.userData = { ...o.geometry.userData };
      o.geometry = g;
    } else if (m?.color && tealish(m.color)) {
      o.material = m.clone(); o.material.color.set(LIVERY.band);
    }
  });
  // the hull's size in its own frame (x along her length)
  const box = new THREE.Box3(), p = new THREE.Vector3();
  group.traverse((o) => {
    if (!o.isMesh) return;
    const P = o.geometry.attributes.position; o.updateMatrixWorld(true);
    const M = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    for (let i = 0; i < P.count; i += 3) { p.fromBufferAttribute(P, i).applyMatrix4(M); box.expandByPoint(p); }
  });
  if (box.isEmpty()) return;
  const L = box.max.x - box.min.x, top = box.max.y, cab = SMALL[at] || SMALL.p68;
  const add = (mat, w, h, x, y, z, ry) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); q.position.set(x, y, z); q.rotation.y = ry; q.renderOrder = 1; q.userData.livery2112 = true; group.add(q); return q; };
  for (const s of [-1, 1]) {
    add(nameBoardMat(), Math.min(3.2, L * 0.28), Math.min(3.2, L * 0.28) * 96 / 512, cab.x, top - cab.dy, s * (cab.hw + 0.012), s > 0 ? 0 : Math.PI);
    add(lineEmblemMat(), 0.72, 0.72, L * cab.bowU, cab.emY, s * cab.bowZ, s > 0 ? 0 : Math.PI);
  }
}
// where the marks go on each small hull (its frame: x along her length, y up from the keel). Measured on the two models
// (FERRYTICKET-2112.md): the cabin's flat sides and the hull's side by the bow above the strake
const SMALL = {
  desert: { x: 0, dy: 0.62, hw: 1.1, bowU: 0.3, emY: 1.18, bowZ: 1.62 },
  p68: { x: 0, dy: 0.62, hw: 1.1, bowU: 0.3, emY: 1.18, bowZ: 1.62 },
};

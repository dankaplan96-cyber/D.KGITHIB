// OPENING-188: the few props only the rebuilt opening film uses (src/game/story/opening.js, the '188' cut). All of them are
// scene-only: made in the film's prepare (so the black screen's compile pass sees them), removed and disposed by its
// finish. Our own art: canvases and primitives, no new files.
//   sunDiscs()        Twinsun's two suns low over the sea for the dawn: a warm disc and its halo each (sprites, no fog)
//   banner(top, sub)  the Sunbridge Project's banner on two poles (a canvas cloth; its words from the strings table)
//   heatPost()        one of the Project's heat posts as the town's are drawn (town.js heatPosts), its crystal glowing
//   crate()           a plain cargo crate (the unloading on the quay)
//   dispose(root)     every geometry, material and texture under root
import * as THREE from 'three';

const canvas = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const radial = (stops) => canvas(128, 128, (x) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [k, c] of stops) g.addColorStop(k, c);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
});

// the two suns: each a disc (its own soft edge) and a wide halo; placed and raised by the film (set(k): 0 under the
// horizon's haze .. 1 risen), drawn over the sky and under the land (depth tested, never fogged)
export function sunDiscs() {
  const group = new THREE.Group(); group.name = 'op188suns';
  const discT = radial([[0, 'rgba(255,252,240,1)'], [0.62, 'rgba(255,238,200,1)'], [0.72, 'rgba(255,214,160,0.85)'], [0.86, 'rgba(255,190,130,0.0)'], [1, 'rgba(255,180,120,0)']]);
  const haloT = radial([[0, 'rgba(255,214,160,0.75)'], [0.2, 'rgba(255,190,140,0.4)'], [0.55, 'rgba(255,170,120,0.12)'], [1, 'rgba(255,160,110,0)']]);
  const mk = (map, size, blending) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, blending, toneMapped: false }));
    s.scale.setScalar(size); s.renderOrder = 1e6 + 1; group.add(s); return s;
  };
  const suns = [0, 1].map(() => ({ halo: mk(haloT, 300, THREE.AdditiveBlending), disc: mk(discT, 40, THREE.NormalBlending) }));
  return {
    group, suns,
    // place sun i at a direction (azimuth a from +z toward +x, elevation e, radians) d metres from the point c
    place(i, c, a, e, d = 780, k = 1) {
      const S = suns[i], p = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d).add(c);
      S.disc.position.copy(p); S.halo.position.copy(p);
      S.disc.material.opacity = k; S.halo.material.opacity = 0.85 * k;
    },
  };
}

// the banner: two teal poles with brass caps and a cloth between them, lettered on both faces (the cloth is a thin box: its
// front and back faces carry the canvas, its edges the cloth's colour). w × h the cloth; the poles stand at ±w/2
export function banner(top, sub, w = 4.6, h = 1.15) {
  const group = new THREE.Group(); group.name = 'op188banner';
  const tex = canvas(1024, 256, (x, W, H) => {
    x.fillStyle = '#2c7f86'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#c89a3c'; x.fillRect(0, 10, W, 8); x.fillRect(0, H - 18, W, 8);
    // the Project's sign: a sun over a bridge's arch (the emblem's language: a ring, a bar)
    const cx = 118, cy = 132;
    x.strokeStyle = '#ffe9b8'; x.fillStyle = '#ffd98a'; x.lineWidth = 10;
    x.beginPath(); x.arc(cx, cy - 6, 30, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(cx, cy + 70, 74, Math.PI * 1.13, Math.PI * 1.87); x.stroke();
    x.beginPath(); x.moveTo(cx - 76, cy + 46); x.lineTo(cx + 76, cy + 46); x.stroke();
    x.fillStyle = '#fff6e4'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const fit = (text, size, weight, y) => { let s = size; do { x.font = `${weight} ${s}px Rubik, 'DejaVu Sans', sans-serif`; s -= 2; } while (x.measureText(text).width > 760 && s > 20); x.fillText(text, 600, y); };
    fit(top, 74, 800, 104);
    x.fillStyle = '#ffe2a8'; fit(sub, 46, 500, 184);
  });
  tex.anisotropy = 4;
  const cloth = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide });
  const teal = new THREE.MeshStandardMaterial({ color: '#2c7f86', roughness: 0.45, metalness: 0.35 });
  const brass = new THREE.MeshStandardMaterial({ color: '#c89a3c', roughness: 0.35, metalness: 0.6 });
  const plane = new THREE.PlaneGeometry(w, h, 12, 1);
  { const p = plane.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w) * Math.PI * 2) * 0.05); plane.computeVertexNormals(); }   // (a little slack)
  const c = new THREE.Mesh(plane, cloth); c.position.y = 2.55; group.add(c);
  const pole = new THREE.CylinderGeometry(0.06, 0.07, 3.3, 10), cap = new THREE.SphereGeometry(0.1, 10, 8), foot = new THREE.CylinderGeometry(0.2, 0.24, 0.16, 8);
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(pole, teal); m.position.set(s * (w / 2 + 0.04), 1.65, 0); group.add(m);
    const k = new THREE.Mesh(cap, brass); k.position.set(s * (w / 2 + 0.04), 3.32, 0); group.add(k);
    const f = new THREE.Mesh(foot, teal); f.position.set(s * (w / 2 + 0.04), 0.08, 0); group.add(f);
  }
  group.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { group, cloth: c };
}

// a heat post as the town's (town.js heatPosts, ×1.3): a teal pipe with brass collars, a brass cup, the warm crystal
export function heatPost(crystal) {
  const g = new THREE.Group(); g.name = 'op188post'; g.scale.setScalar(1.3);
  const teal = new THREE.MeshStandardMaterial({ color: '#2c7f86', roughness: 0.45, metalness: 0.35 });
  const brass = new THREE.MeshStandardMaterial({ color: '#c89a3c', roughness: 0.35, metalness: 0.6 });
  const add = (geo, m, y) => { const me = new THREE.Mesh(geo, m); me.position.y = y; me.castShadow = true; g.add(me); return me; };
  add(new THREE.CylinderGeometry(0.2, 0.24, 0.16, 8), teal, 0.08);
  add(new THREE.CylinderGeometry(0.075, 0.075, 1.05, 10), teal, 0.66);
  for (const y of [0.2, 0.62, 1.12]) add(new THREE.CylinderGeometry(0.105, 0.105, 0.07, 12), brass, y);
  add(new THREE.CylinderGeometry(0.17, 0.09, 0.14, 8, 1, true), brass, 1.24).castShadow = false;
  add(new THREE.OctahedronGeometry(0.11, 0), crystal, 1.4).scale.set(0.9, 1.6, 0.9);
  return g;
}
// the posts' crystal (one material for all of them: its glow is the film's)
export const postCrystal = () => new THREE.MeshStandardMaterial({ color: '#d89a6a', roughness: 0.25, emissive: '#ff9a3c', emissiveIntensity: 1.3, transparent: true, opacity: 0.92 });

// a plain cargo crate: planks on a frame, the Project's teal stencil band
export function crate(s = 0.62) {
  const g = new THREE.Group(); g.name = 'op188crate';
  const wood = new THREE.MeshStandardMaterial({ color: '#a07850', roughness: 0.9 });
  const dark = new THREE.MeshStandardMaterial({ color: '#6a4a30', roughness: 0.9 });
  const band = new THREE.MeshStandardMaterial({ color: '#2c7f86', roughness: 0.6 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.8, s), wood); box.position.y = s * 0.4; g.add(box);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.05, s * 0.8 + 0.01, 0.05), dark); e.position.set(x * (s / 2 - 0.02), s * 0.4, z * (s / 2 - 0.02)); g.add(e); }
  const b = new THREE.Mesh(new THREE.BoxGeometry(s + 0.006, 0.07, s + 0.006), band); b.position.y = s * 0.55; g.add(b);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.size = s;
  return g;
}

export function dispose(root) {
  root.traverse((o) => {
    o.geometry?.dispose?.();
    for (const m of [].concat(o.material || [])) { m.map?.dispose?.(); m.dispose?.(); }
  });
}

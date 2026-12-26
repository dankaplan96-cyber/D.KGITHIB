// TEMPLE-613 (docs/lba-maturity/TEMPLE-613.md; DEADENDS-613 row C2; the user's choice, "Secret quest"): the sealed door
// in the Temple of the Dark Monk on Celebration. Not a chapter: the director (index.js) asks it beside the chapter in
// progress, as it asks keysclover.js. The hall is src/game/celtemple.js (its murals, lectern, door and sockets were
// drawn and exported, and nothing read them); the text is text/temple613.js. Every line is a read (narration).
//
//   The switch: `?temple613=old` gives the hall exactly as before (the door open and dark, nothing to read, no fragments).
//
// The secret (no objective, no star; a journal section only once the lectern is read):
//   - the four prophecy panels are read one by one; the lectern says the door keeps a fifth, that its seal was broken
//     in four and sent four ways, and hints where (only the pieces still missing, on a second read);
//   - the door is SHUT (from the flags: a new game and an old save alike) and says so when tried;
//   - the four fragments lie in places that were already there, on four islands of both planets:
//       watch  the Old Watch (Zeelich's isles, from chapter 4): under the lip of the tower's fallen dome. Looked for.
//       hotel  Otringal, the Imperial Hotel's lobby (from chapter 4): on the top shelf beside the vases, out of reach:
//              the magic ball knocks it down; it lies on the floor until taken.
//       hall   the Hamalayi, the monastery's prayer hall (from chapter 6): at the end of the altar step, with a monk's tag.
//       cave   Citadel, Tralu's cave (open from chapter 1): a hollow of shell dust on the terrace. Hands only stir it:
//              the WIND GUST (SPELLS-613: chapter 10; a base-campaign save has it from its own chapter 10) blows it
//              clear, then it is taken. This is the piece that closes the secret late in the game.
//              (`?spells613=old`: there is no gust in that game, so the dust is dug by hand.)
//   - at the door, the fragments he carries are set (all he holds, in one press); each socket in the lintel glows;
//     with four the leaf rises. Behind it: no room, the fifth panel. Reading it gives the reward once: its turquoise
//     medallion (a keepsake in the inventory) and a clover leaf (at the cap, its kashes: the one rule, actors.js).
//   Any order; a fragment can be found before the lectern is read; every step is a flag saved at once, so leaving,
//   dying or loading in the middle loses nothing; a missed throw costs nothing; nothing in the main story asks for it.
//
// Flags (new only, prefix t6_; an old save has none: the door shut, everything where it lies):
//   t6_lectern (read), t6_m (bits: panels read), t6_f_<id> (a fragment found), t6_s_<id> (set in its socket),
//   t6_hotel_drop (knocked down, not yet taken), t6_cave_clear (the dust blown off), t6_cave_seen (the hollow looked at),
//   t6_open (the leaf up), t6_done (the fifth panel read, the reward given). id: watch, hotel, hall, cave.
import * as THREE from 'three';
import { t } from '../i18n.js';
import { whereOf } from '../journal613.js';   // (JOURNAL-613: where each section takes place)
import { ChapterBase } from './base.js';
import { TEMPLE } from '../celtemple.js';
import { HOTEL, OTRHOTEL_AT } from '../otrhotel.js';
import { TRALUCAVE_AT } from '../tralucave.js';
import { SPELLS613 } from '../spells613.js';
import { boxOf } from '../said2612.js';   // (SPOKEN-2612: whose words a reading box holds)
import '../text/temple613.js';

const Q = (() => { try { return globalThis.location?.search || ''; } catch { return ''; } })();
export const TEMPLE613 = !/[?&]temple613=old\b/.test(Q);
export const FRAGS = ['watch', 'hotel', 'hall', 'cave'];   // (its socket: the index here)
// Tralu's cave (tralucave.js: the terrace 1.8 m up at the back left; a free patch of it by the railing, clear of the
// egg clutches and the spikes), the room's frame
const CAVE_L = { x: -8.4, z: -4.0, y: 1.8 };
// the hotel's lobby (otrhotel.js: the third vase shelf's free end, 1.6 m over the raised floor on the back wall; where
// the piece lands, before the gap between the two desks), from the register's place: (DX2 + 0.5, BZ + 3.0)
const SHELF_L = { dx: -2.1, dz: -2.82, up: 1.66 }, LAND_L = { dx: -2.3, dz: 0.75 };

const TURQ = '#4fe0d8';
// a quarter of the seal: a wedge of dark stone, a turquoise line through it (lying flat: the wedge's point at the origin)
function fragMesh() {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: '#34363c', roughness: 0.55, emissive: '#101216', emissiveIntensity: 0.6 });
  const w = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.035, 14, 1, false, 0, Math.PI / 2), stone); w.castShadow = true; g.add(w);
  const line = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 4, 10, Math.PI / 2), new THREE.MeshBasicMaterial({ color: TURQ }));
  line.rotation.set(Math.PI / 2, 0, 0); line.rotation.z = -Math.PI / 2; line.position.y = 0.019; g.add(line);
  // (a small glint over it, pulsing: what an eye catches from across a room; update() breathes it)
  const glint = new THREE.Mesh(new THREE.OctahedronGeometry(0.05), new THREE.MeshBasicMaterial({ color: '#bffaf4', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
  glint.position.set(0.09, 0.09, 0.09); glint.scale.set(0.6, 1.5, 0.6); g.add(glint); g.userData.glint = glint;
  return g;
}
// a group under an area's own group that takes world coordinates
function worldGroup(R, name) {
  const g = new THREE.Group(); g.name = name; const p = R.group.position;
  g.position.set(-p.x, -p.y, -p.z); R.group.add(g);
  return g;
}
// the fifth panel's face: pale stone as the four in the hall, the sleeper awake in her stone, the wings folded beside
// her, small figures of both worlds round them with the thread, two suns above
function panelTex() {
  const c = document.createElement('canvas'); c.width = 320; c.height = 480;
  const x = c.getContext('2d'), W = c.width, H = c.height;
  x.fillStyle = '#cfc9ba'; x.fillRect(0, 0, W, H); x.strokeStyle = '#3a3a40'; x.lineWidth = 14; x.strokeRect(7, 7, W - 14, H - 14);
  const ink = '#44444c';
  for (const sx of [100, 220]) { x.fillStyle = '#e8c860'; x.beginPath(); x.arc(sx, 70, 22, 0, 7); x.fill(); x.strokeStyle = ink; x.lineWidth = 3; x.stroke(); }
  // her stone, open; she sits up in it
  x.strokeStyle = ink; x.lineWidth = 7; x.beginPath(); x.arc(W / 2, 250, 74, Math.PI * 0.15, Math.PI * 0.85); x.stroke();
  x.fillStyle = ink; x.beginPath(); x.ellipse(W / 2, 262, 26, 36, 0, 0, 7); x.fill(); x.beginPath(); x.arc(W / 2, 208, 19, 0, 7); x.fill();
  // the winged shape beside her, its wings folded
  x.beginPath(); x.ellipse(W / 2 + 96, 236, 15, 44, 0.12, 0, 7); x.fill(); x.beginPath(); x.ellipse(W / 2 + 76, 240, 9, 34, -0.2, 0, 7); x.fill(); x.beginPath(); x.arc(W / 2 + 92, 180, 11, 0, 7); x.fill();
  // the figures of both worlds, standing, the thread from hand to hand
  x.strokeStyle = '#2a9a9a'; x.lineWidth = 4; x.beginPath();
  for (let i = 0; i < 6; i++) { const fx = 46 + i * 46, fy = 388 + (i % 2) * 8; if (i) x.lineTo(fx, fy - 16); else x.moveTo(fx, fy - 16); }
  x.stroke();
  for (let i = 0; i < 6; i++) { const fx = 46 + i * 46, fy = 388 + (i % 2) * 8; x.fillStyle = ink; x.fillRect(fx - 6, fy - 12, 12, 34); x.beginPath(); x.arc(fx, fy - 22, 9, 0, 7); x.fill(); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

export class Temple613 extends ChapterBase {
  constructor(story) { super(story); this.on = TEMPLE613; this.discs = null; this.props = {}; this.drop = null; this._lineT = 0; this._line = null; }
  here() { return this.game.room?.id || null; }
  built(id) { return this.game.regions?.built?.(id); }
  able() { const b = this.game.hero.body; return !b || b === 'twinsen'; }
  hasWind() { return SPELLS613 && !!this.game.hero?.arms?.wind; }
  found(id) { return !!this.f['t6_f_' + id]; }
  set(id) { return !!this.f['t6_s_' + id]; }
  held() { return FRAGS.filter((id) => this.found(id) && !this.set(id)); }
  nSet() { return FRAGS.filter((id) => this.set(id)).length; }
  read(keys, done) { this.game.say(boxOf(keys), keys.map((k) => (Array.isArray(k) ? t(k[0], k[1]) : t(k))), done || null, boxOf(keys) ? this.game.hero : null); }

  // ================================================================ the world from the flags
  applyFlags() {
    if (!this.on) return;
    const f = this.f;
    for (const k of Object.keys(f)) if (k.startsWith('t6_') && f[k] !== true && !Number.isFinite(f[k])) delete f[k];
    // (the leaf up means all four were set; a piece set was found: a save cut between two steps never holds half of one)
    if (f.t6_done) f.t6_open = true;
    if (f.t6_open) for (const id of FRAGS) f['t6_s_' + id] = true;
    for (const id of FRAGS) if (f['t6_s_' + id]) f['t6_f_' + id] = true;
    if (f.t6_f_hotel) delete f.t6_hotel_drop;
    if (f.t6_f_cave) f.t6_cave_clear = true;
    this.drop = null; this._line = null;
    this.buildAll(); this.applyWorld(true);
    // (an old save made on the open doorway's top step: he is stood before the leaf that is shut there now)
    const S = TEMPLE.sealDoor, h = this.game.hero;
    if (S && h && !f.t6_open && this.here() === 'celtemple' && h.pos.x < S.x + 0.3 && Math.abs(h.pos.z - S.z) < 1.1) h.pos.x = S.x + 0.3;
  }
  decorate() { if (!this.on) return; this.buildAll(); this.applyWorld(true); }
  regionBuilt() { if (!this.on) return; this.buildAll(); this.applyWorld(true); }
  onEnterRoom() { if (!this.on) return; this.buildAll(); this.applyWorld(true); }
  buildAll() { this.buildTemple(); this.buildWatch(); this.buildHotel(); this.buildHall(); this.buildCave(); }

  buildTemple() {
    const R = this.built('celtemple'), S = TEMPLE.sealDoor; if (!R || !S?.sockets || R._t6) return;
    R._t6 = true;
    const W = worldGroup(R, 't6-temple');
    // a glowing disc for each socket (shown once its fragment is set)
    this.discs = S.sockets.map((p) => {
      const d = new THREE.Group(); d.position.set(p.x, p.y, p.z);
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.03, 16).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: TURQ }));
      const halo = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.2, 20).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: TURQ, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }));
      halo.position.x = 0.02; d.add(face, halo); d.userData.halo = halo; W.add(d);
      // (an empty socket's rim, faint: the lintel reads as holding four sockets from across the hall)
      const rim = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.135, 20).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#2a6e6a', side: THREE.DoubleSide }));
      rim.position.set(p.x + 0.012, p.y, p.z); W.add(rim);
      return d;
    });
    // behind the leaf: the fifth panel in the doorway (the leaf hides it while shut), its medallion until taken
    const B = S.back;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(B.w - 0.5, B.h - 0.5), new THREE.MeshBasicMaterial({ map: panelTex(), color: '#a9a498' }));
    panel.rotation.y = Math.PI / 2; panel.position.set(B.x + 0.012, B.y, B.z); W.add(panel);
    const medal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 20).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#8ff4ee' }));
    medal.position.set(B.x + 0.035, B.y - 0.75, B.z); W.add(medal);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 20).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1a3a3a' }));
    ring.position.set(B.x + 0.02, B.y - 0.75, B.z); W.add(ring);
    this.panel = { panel, medal };
  }
  // the Old Watch: under the fallen dome's lip, on the side with free ground
  buildWatch() {
    const g = this.game, R = this.built('isle_oldwatch'); if (!R || R._t6) return;
    R._t6 = true;
    const D = (R.items || []).find((u) => u.kind === 'fallenDome'); if (!D) return;
    const P = g.physics, gy0 = P.groundAt(D.x, D.z, 80), rr = (D.r || 2.3);
    // (round the dome, the place to stand with the most level ground about it: never the ridge's rim, which it lies by)
    let spot = null, best = -1;
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8;
      const x = D.x + Math.sin(a) * (rr + 0.75), z = D.z + Math.cos(a) * (rr + 0.75), y = P.groundAt(x, z, gy0 + 3);
      if (!Number.isFinite(y) || Math.abs(y - gy0) > 1.2 || P.blockedAt?.(x, z, y + 0.3, 0.35) === true) continue;
      let score = 0;
      for (const r of [1.5, 3, 5]) for (let j = 0; j < 8; j++) { const b = j * Math.PI / 4, qx = x + Math.sin(b) * r, qz = z + Math.cos(b) * r, qy = P.groundAt(qx, qz, y + 2); if (Number.isFinite(qy) && Math.abs(qy - y) < 0.25 * r + 0.2 && P.blockedAt?.(qx, qz, qy + 0.3, 0.3) !== true) score++; }
      if (score <= best) continue;
      const px = D.x + Math.sin(a) * (rr + 0.12), pz = D.z + Math.cos(a) * (rr + 0.12);
      best = score; spot = { x, z, y, a, px, pz, py: P.groundAt(px, pz, y + 0.6), score };
    }
    if (!spot) return;
    if (!Number.isFinite(spot.py) || Math.abs(spot.py - spot.y) > 0.6) spot.py = spot.y;
    const m = fragMesh(); m.position.set(spot.px, spot.py + 0.05, spot.pz); m.rotation.set(0.35, spot.a, 0.2); worldGroup(R, 't6-watch').add(m);
    this.props.watch = { mesh: m, x: spot.px, z: spot.pz, y: spot.y, stand: spot };
  }
  // the hotel's lobby: on the vase shelf, on a brass stand with a card; a ball target; where it lands
  buildHotel() {
    const g = this.game, R = this.built('otrhotel'); if (!R || !HOTEL.register || R._t6) return;
    R._t6 = true;
    const P = g.physics, reg = HOTEL.register;
    const sx = reg.x + SHELF_L.dx, sz = reg.z + SHELF_L.dz, fy = P.groundAt(reg.x, reg.z, 3);
    const sy = fy + SHELF_L.up, W = worldGroup(R, 't6-hotel');
    const brass = new THREE.MeshStandardMaterial({ color: '#d8aa52', roughness: 0.35, metalness: 0.7 });
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.05, 10), brass); stand.position.set(sx, sy + 0.025, sz); W.add(stand);
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.09), new THREE.MeshBasicMaterial({ color: '#f2ead6', side: THREE.DoubleSide })); card.position.set(sx + 0.2, sy + 0.05, sz + 0.09); card.rotation.x = -0.3; W.add(card);
    const m = fragMesh(); W.add(m);
    const lx = reg.x + LAND_L.dx, lz = reg.z + LAND_L.dz;
    this.props.hotel = { mesh: m, shelf: { x: sx, y: sy + 0.2, z: sz }, land: { x: lx, y: P.groundAt(lx, lz, fy + 1), z: lz }, look: { x: lx, z: lz, y: fy } };
    this._hotelT = { x: sx, y: sy + 0.2, z: sz, r: 0.5, material: 'stone', result: 'switch', done: false, onHit: () => this.knock() };
    R.ballTargets.push(this._hotelT);
  }
  // the monastery's hall: at the west end of the altar step
  buildHall() {
    const R = this.built('ham_hall'); if (!R?.altar || R._t6) return;
    R._t6 = true;
    const A = R.altar, x = A.x - 1.72, z = A.z + 0.42;
    const W = worldGroup(R, 't6-hall');
    const m = fragMesh(); m.position.set(x, 0.27, z); m.rotation.y = 0.7; W.add(m);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.07).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f2ead6' })); tag.position.set(x + 0.2, 0.262, z + 0.12); tag.rotation.y = 0.4; W.add(tag);
    this.props.hall = { mesh: m, tag, x, z: z + 0.1, y: 0 };
  }
  // Tralu's cave: the hollow of shell dust on the terrace, the piece under it, the gust's site
  buildCave() {
    const g = this.game, R = this.built('tralucave'); if (!R || R._t6) return;
    R._t6 = true;
    const L = R.spots161?.cave || CAVE_L, x = TRALUCAVE_AT.x + L.x, z = TRALUCAVE_AT.z + L.z, y = L.y;   // (ROOMS-161g: the larger cave's own spot)
    const W = worldGroup(R, 't6-cave');
    const rim = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 16).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6c6a66', roughness: 0.95 })); rim.position.set(x, y + 0.012, z); W.add(rim);
    const pit = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#3a3a3c', roughness: 1 })); pit.position.set(x, y + 0.008, z); W.add(pit);
    const dust = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b9c4c8', roughness: 1 }));
    dust.scale.set(1, 0.36, 1); dust.position.set(x, y, z); dust.castShadow = true; W.add(dust);
    const m = fragMesh(); m.position.set(x - 0.06, y + 0.03, z + 0.05); m.rotation.y = 2.1; W.add(m);
    this.props.cave = { mesh: m, dust, x, z, y };
    g.wind?.addSite({ id: 't6_cave', kind: 'drift', room: 'tralucave', x, y: y + 0.3, z, r: 0.7, h: 2.4,
      when: () => this.on && this.hasWind() && this.able(), done: () => !!this.f.t6_cave_clear,
      hit: () => {
        const f = this.f; if (f.t6_cave_clear) return false;
        f.t6_cave_clear = true; f.t6_cave_seen = true;
        g.particles?.burst(x, y + 0.4, z, '#c8d2d6', 20, 2.4);
        this.applyWorld(); this._lineT = 0.7; this._line = 't6_cave_blow';
        g.save(false); return true;
      } });
  }
  applyWorld(instant = false) {
    if (!this.on) return;
    const f = this.f, S = TEMPLE.sealDoor;
    if (S && this.built('celtemple')) {
      if (S.open !== !!f.t6_open || instant) S.setOpen(!!f.t6_open, instant);
      this.discs?.forEach((d, i) => { d.visible = this.set(FRAGS[i]); });
      if (this.panel) this.panel.medal.visible = !f.t6_done;
    }
    const P = this.props;
    if (P.watch) P.watch.mesh.visible = !f.t6_f_watch;
    if (P.hall) { P.hall.mesh.visible = !f.t6_f_hall; }
    if (P.cave) { P.cave.dust.visible = !f.t6_cave_clear; P.cave.mesh.visible = !!f.t6_cave_clear && !f.t6_f_cave; }
    if (P.hotel) {
      const H = P.hotel; H.mesh.visible = !f.t6_f_hotel;
      if (this._hotelT) this._hotelT.done = !!(f.t6_hotel_drop || f.t6_f_hotel);
      if (!this.drop) {
        if (f.t6_hotel_drop) { H.mesh.position.set(H.land.x, H.land.y + 0.03, H.land.z); H.mesh.rotation.set(0, 0.9, 0); }
        else { H.mesh.position.set(H.shelf.x, H.shelf.y - 0.02, H.shelf.z); H.mesh.rotation.set(Math.PI / 2, 0, Math.PI / 4); }   // (standing on its stand, its face to the room)
      }
    }
  }

  // ================================================================ the steps
  // the ball on the shelf: the piece skips off and lands by the desks
  knock() {
    const f = this.f, H = this.props.hotel;
    if (!this.on || !H || f.t6_f_hotel || f.t6_hotel_drop) return;
    f.t6_hotel_drop = true; if (this._hotelT) this._hotelT.done = true;
    this.drop = { t: 0, from: H.mesh.position.clone(), to: new THREE.Vector3(H.land.x, H.land.y + 0.03, H.land.z) };
    this.game.audio.play('clunk', H.shelf);
    this._lineT = 1.1; this._line = 't6_hotel_knock';
    this.game.save(false);
  }
  give(id) {
    const g = this.game, f = this.f;
    if (f['t6_f_' + id]) return;
    f['t6_f_' + id] = true; if (id === 'hotel') delete f.t6_hotel_drop;
    this.applyWorld();
    g.found('t6_frag', 'it_t6_frag', () => { g.hud.stats?.(g.hero); g.save(false); }, { icon: 'crystal' });
  }
  door() {
    const g = this.game, f = this.f, S = TEMPLE.sealDoor, H = this.held();
    if (!H.length) {
      g.audio.play('clunk', S);
      const n = this.nSet();
      this.read([n ? ['t6_door_wait', { n: 4 - n }] : 't6_door_shut']);
      return true;
    }
    for (const id of H) f['t6_s_' + id] = true;
    const n = this.nSet();
    g.audio.play('clunk', S); g.audio.play('heal');
    this.applyWorld();
    if (n < 4) { g.save(false); this.read([[H.length > 1 ? 't6_door_set' : 't6_door_set1', { n }]]); return true; }
    f.t6_open = true; g.save(false);
    this.read(['t6_door_open'], () => { g.audio.play('rumble'); g.audio.play('door', S); this.applyWorld(); });
    return true;
  }
  panelRead() {
    const g = this.game, f = this.f;
    if (f.t6_done) { this.read(['t6_end_after']); return true; }
    g.audio.play('paper');
    this.read(['t6_end_1', 't6_end_2', 't6_end_3', 't6_end_4'], () => {
      if (f.t6_done) return;
      f.t6_done = true; this.applyWorld();
      g.audio.play('heal');
      this.giveClover();
      g.found('t6_medal', 'it_t6_medal', () => { g.hud.stats?.(g.hero); g.save(false); }, { icon: 'crystal' });
      g.save(false);
    });
    return true;
  }
  lectern() {
    const g = this.game, f = this.f;
    g.audio.play('paper');
    if (f.t6_open) { f.t6_lectern = true; this.read(['t6_lectern_end']); return true; }
    const missing = FRAGS.filter((id) => !this.found(id));
    const first = !f.t6_lectern; f.t6_lectern = true;
    const lines = [...(first ? ['t6_lectern_1', 't6_lectern_2'] : missing.length ? ['t6_lectern_2'] : []), ...missing.map((id) => 't6_lectern_' + id), ...(missing.length ? [] : ['t6_lectern_all'])];
    this.read(lines, () => g.save(false));
    return true;
  }

  // ================================================================ what answers the action key
  interactables(consider, dist) {
    if (!this.on || !this.able()) return;
    const g = this.game, f = this.f, h = g.hero, here = this.here(), P = this.props;
    if (g.state !== 'play' || this.drop) return;
    const near = (yy, r = 1.4) => Math.abs(h.pos.y - yy) < r;
    if (here === 'celtemple' && TEMPLE.sealDoor?.sockets) {
      // (a step back from the wall: the Wannies' carving under the panels answers close to it, story/liftbelow.js)
      TEMPLE.murals.forEach((m, i) => consider(dist(m.x, m.z + 0.9), 1.0, { kind: 't6_mural', i, x: m.x, z: m.z + 0.9, label: 'p_look' }));
      const L = TEMPLE.lectern; consider(dist(L.x, L.z), L.r, { kind: 't6_lectern', x: L.x, z: L.z, label: 'p_read' });
      const S = TEMPLE.sealDoor;
      if (!f.t6_open) consider(dist(S.x, S.z), 1.5, { kind: 't6_door', x: S.x, z: S.z, label: this.held().length ? 't6_p_set' : 'p_door' });
      else if (S.t > 0.9) consider(dist(S.x - 0.35, S.z), 1.5, { kind: 't6_panel', x: S.x - 0.35, z: S.z, label: 'p_look' });
      return;
    }
    if (here === 'isle_oldwatch' && P.watch && !f.t6_f_watch && near(P.watch.y, 1.6)) { const W = P.watch; consider(dist(W.x, W.z) - 0.3, 1.5, { kind: 't6_frag', id: 'watch', x: W.x, z: W.z, label: 'p_search' }); return; }
    if (here === 'ham_hall' && P.hall && !f.t6_f_hall) { const A = P.hall; consider(dist(A.x, A.z) - 0.3, 1.3, { kind: 't6_frag', id: 'hall', x: A.x, z: A.z, label: 'p_search' }); return; }
    if (here === 'otrhotel' && P.hotel && !f.t6_f_hotel) {
      const H = P.hotel;
      if (f.t6_hotel_drop) consider(dist(H.land.x, H.land.z) - 0.3, 1.4, { kind: 't6_frag', id: 'hotel', x: H.land.x, z: H.land.z, label: 'p_take' });
      else if (near(H.look.y, 1.0)) consider(dist(H.look.x, H.look.z), 1.3, { kind: 't6_shelf', x: H.look.x, z: H.look.z, label: 'p_look' });
      return;
    }
    if (here === 'tralucave' && P.cave && !f.t6_f_cave && near(P.cave.y, 1.0)) {
      const C = P.cave;
      consider(dist(C.x, C.z) - 0.2, 1.4, { kind: f.t6_cave_clear ? 't6_frag' : 't6_dust', id: 'cave', x: C.x, z: C.z, label: f.t6_cave_clear ? 'p_take' : 'p_look' });
    }
  }
  interact(it) {
    if (!this.on || typeof it?.kind !== 'string' || !it.kind.startsWith('t6_')) return false;
    const g = this.game, f = this.f;
    switch (it.kind) {
      case 't6_mural': f.t6_m = (f.t6_m || 0) | (1 << it.i); g.audio.play('paper'); this.read(['t6_mural_' + (it.i + 1)], () => g.save(false)); return true;
      case 't6_lectern': return this.lectern();
      case 't6_door': return this.door();
      case 't6_panel': return this.panelRead();
      case 't6_shelf': this.read(['t6_hotel_look']); return true;
      case 't6_dust':
        f.t6_cave_seen = true;
        // (`?spells613=old`: that game has no gust at all: the dust is dug by hand)
        if (!SPELLS613) { f.t6_cave_clear = true; g.audio.play('rummage'); this.applyWorld(); this.read(['t6_cave_dig'], () => this.give('cave')); return true; }
        this.read([this.hasWind() ? 't6_cave_look' : 't6_cave_look0'], () => g.save(false));
        return true;
      case 't6_frag': {
        const id = it.id; if (!FRAGS.includes(id) || this.found(id)) return true;
        if (id === 'cave' && !f.t6_cave_clear) return true;
        if (id === 'hotel' && !f.t6_hotel_drop) return true;
        g.audio.play(id === 'hotel' || id === 'cave' ? 'paper' : 'rummage');
        this.read([{ watch: 't6_watch_find', hotel: 't6_hotel_take', hall: 't6_hall_find', cave: 't6_cave_take' }[id]], () => this.give(id));
        return true;
      }
    }
    return false;
  }

  // ================================================================ each frame
  update(dt) {
    if (!this.on) return;
    const g = this.game;
    if (this.drop && this.props.hotel) {
      const D = this.drop, m = this.props.hotel.mesh; D.t += dt;
      const k = Math.min(1, D.t / 0.8);
      m.position.set(D.from.x + (D.to.x - D.from.x) * k, D.from.y + (D.to.y - D.from.y) * k * k + Math.sin(k * Math.PI) * 0.5, D.from.z + (D.to.z - D.from.z) * k);
      m.rotation.x += dt * 9; m.rotation.z += dt * 5;
      if (k >= 1) { this.drop = null; this.applyWorld(); g.audio.play('clunk', m.position); }
    }
    // a read once the gust's pose or the ball's flight is over
    if (this._line) { if (g.state === 'play' && !g.trans) this._lineT -= dt; if (this._lineT <= 0 && g.state === 'play' && !this.drop) { const k = this._line; this._line = null; this.read([k]); } }
    for (const k of FRAGS) { const m = this.props[k]?.mesh, gl = m?.userData.glint; if (gl && m.visible) { gl.material.opacity = 0.25 + 0.45 * Math.max(0, Math.sin(g.time * 2.4 + k.length)); gl.rotation.y += dt * 1.5; } }
    if (this.discs && this.here() === 'celtemple') for (let i = 0; i < 4; i++) { const d = this.discs[i]; if (d.visible) d.userData.halo.material.opacity = 0.28 + 0.14 * Math.sin(g.time * 2.2 + i * 1.3); }
  }

  // ================================================================ the journal, the pockets
  journal() {
    const f = this.f;
    if (!this.on || !f.t6_lectern) return [];
    return [{ where: whereOf('celebration', FRAGS.map((id) => ({ key: 't6_j_' + id }))), title: t('t6_title'), lines: [...FRAGS.map((id) => ({ key: 't6_j_' + id, done: this.found(id) })), { key: 't6_j_door', done: !!f.t6_open }] }];
  }
  items() {
    if (!this.on) return [];
    const n = this.held().length, out = [];
    if (n) out.push({ id: 't6_frag', icon: 'crystal', n: n > 1 ? n : undefined });
    if (this.f.t6_done) out.push({ id: 't6_medal', icon: 'crystal' });
    return out;
  }
}

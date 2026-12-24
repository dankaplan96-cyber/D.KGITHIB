// CONTQUICK-2412, the second step (registry row 489, docs/lba-maturity/CONTQUICK-2412.md): people who come late, a few a frame.
// Some people wear models fetched only once their place is near (Principal Island's, Ballastra's). When those come while he
// plays, everyone who wears one was built in the same frame: 43 to 53 bodies, half a second in view on a loaded PC. Now they
// wait in a line and are built one or a few a frame, each whole and on its place: those in view first, the nearest first; one
// who comes in sight fades in (popin240.js), as anyone the story shows.
//   - A story, a talk or a scene that looks for one of them (game.npcs.find) has that one built there and then.
//   - Where nobody sees it (a loading picture, a scene change's black, an area's own build, the tests' fixed steps): all at once,
//     as before.
// `?contquick2412=old-people`: as before.
import * as THREE from 'three';
import { QUICK, up } from './contquick2412.js';
import { showing } from './popin240.js';

const FEW = 3, MS = 3;   // (so many or fewer are built at once as before; ms a frame gives them, but never less than one person)
const _f = new THREE.Frustum(), _m = new THREE.Matrix4(), _s = new THREE.Sphere(), find = Array.prototype.find;

export class LateLine {
  constructor(game) {
    this.g = game; this.wait = new Map(); this.busy = false;
    this.seen = { built: 0, asked: 0, frames: 0, most: 0, ms: 0 };   // (counts, for the tests)
    const L = this;
    // (nobody found: one still in the line may be meant; it steps out and the same question is asked again)
    game.npcs.find = function (fn, me) { const n = find.call(this, fn, me); return n || !L.wait.size || L.busy || !L.asked(fn, me) ? n : find.call(this, fn, me); };
  }
  // would a long frame be seen? (not under a loading picture, one still coming in too: everybody is there as it goes)
  get inView() { const g = this.g; return !(g.state === 'title' || g.state === 'loading' || g._loadingAreas || g.preparing || g.testFreeze || (g.trans && (g.trans.hold || g._fadeOp >= 0.999)) || up(this.el ||= document.querySelector('#loading'))); }
  // of the people nobody is there for: → who waits (a Set of ids), the rest are built now
  hold(defs, all) {
    if (!QUICK.people || all || !this.inView || (!this.wait.size && defs.length <= FEW)) { this.wait.clear(); return this.wait; }
    this.wait = new Map(defs.map((d) => [d.id, d]));   // (always their newest definition)
    return this.wait;
  }
  asked(fn, me) {
    for (const d of this.wait.values()) {
      let is = false;
      try { is = !!fn.call(me, { def: d, name: d.name, present: true, ambient: !!d.ambient, pos: { x: d.x, y: 0, z: d.z } }); } catch { /* (it asks for more than who somebody is: nobody who waits) */ }
      if (is) { this.seen.asked++; this.build([d]); return true; }
    }
    return false;
  }
  build(defs) {
    const was = this.busy, now = []; this.busy = true;
    try { this.g.regions.peek(() => { for (const d of defs) { this.wait.delete(d.id); now.push(this.g.addPerson(d)); } }); } finally { this.busy = was; }
    this.seen.built += now.length;
    this.g.story.refreshCast({ only: now });   // (where the story wants them, or not at all)
    for (const n of now) if (n.present) showing(n);
  }
  // once a drawn frame
  step() {
    if (!this.wait.size) return;
    const t0 = performance.now(), all = !this.inView, g = this.g, h = g.hero.pos, c = g.camera; let n = 0;
    if (all) { n = this.wait.size; this.build([...this.wait.values()]); }
    else {
      c.updateMatrixWorld(); _f.setFromProjectionMatrix(_m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse));
      const far = (d) => { _s.center.set(d.x, h.y + 1, d.z); _s.radius = 1.5; return Math.hypot(d.x - h.x, d.z - h.z) + (d.pending ? 1e6 : _f.intersectsSphere(_s) ? 0 : 1e4); };
      const L = [...this.wait.values()].map((d) => [far(d), d]).sort((a, b) => a[0] - b[0]);
      for (const [, d] of L) { if (!this.wait.has(d.id)) continue; this.build([d]); n++; if (performance.now() - t0 > MS / 2) break; }
      this.seen.most = Math.max(this.seen.most, n);
    }
    this.seen.frames++; this.seen.ms += performance.now() - t0;
  }
}

// FINISH-2112's pictures: a fixed camera at named spots of an outdoor area (HUD hidden, Twinsen put at the spot or out of
// the frame), the same frames with and without ?finish2112=old for the owner's before | after pairs; and the colliders
// near a spot (DUMP=1).
//   AREA=desert|citadel   SPOTS='name:x,z,cx,cy,cz[,hx,hz];...' (area-local metres: the look-at point x, z; the camera
//   offset from it cx, cy, cz; optional hx, hz: where Twinsen stands, else out of the frame)   OUT=<dir>   OLD=1
// Automated runtime only (SwiftShader). SERVE=1 AREA=desert SPOTS=... OUT=... node tests/finish2112-look.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker();
const AREA = process.env.AREA || 'desert', OUT = process.env.OUT || 'captures/finish2112', OLD = !!process.env.OLD;
const SPOTS = (process.env.SPOTS || '').split(';').filter(Boolean).map((s) => { const [nm, v] = s.split(':'); const a = v.split(',').map(Number); return { nm, x: a[0], z: a[1], c: [a[2], a[3], a[4]], hx: a[5], hz: a[6] }; });
fs.mkdirSync(OUT, { recursive: true });
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (OLD ? '&finish2112=old' : '') + (process.env.Q ? '&' + process.env.Q : ''));
await menu(page, 'new');
await ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } P.settle(); Object.assign(G.flags, { prologueDone: true, intro: true }); });
await page.addStyleTag({ content: '#hud,#prompt,#toast,#floats,#objective,#obj-compass,#vignette,#dialog,#minimap,#behaviour{display:none!important}' });
const O = await ev((AREA) => { const G = game; if (AREA === 'citadel') return [0, 0]; const c = G.regions.centreOf(AREA); return [c.x, c.z]; }, AREA);
// PROFILE='x0,z0,x1,z1,n;...' (area-local): the terrain's height and the walked ground at n + 1 points along each line
if (process.env.PROFILE) for (const seg of process.env.PROFILE.split(';').filter(Boolean)) {
  const [x0, z0, x1, z1, n] = seg.split(',').map(Number);
  const pr = await ev(({ x0, z0, x1, z1, n, O, AREA }) => { const G = game, PH = G.physics; if (AREA !== 'citadel') G.enterRoom(AREA, { x: x0 + O[0], z: z0 + O[1], a: 0 }, true, true); G.step(0.3);
    const f = (v) => +(+v).toFixed(2), out = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; out.push([f(x), f(z), f(PH.terrain.heightAt(x + O[0], z + O[1])), f(PH.groundAt(x + O[0], z + O[1], 60))]); } return out; }, { x0, z0, x1, z1, n, O, AREA });
  console.log('PROFILE', seg, JSON.stringify(pr));
}
const rows = [];
for (const s of SPOTS) {
  const r = await ev(({ s, O, AREA }) => {
    const G = game, h = G.hero, PH = G.physics, X = s.x + O[0], Z = s.z + O[1];
    const hx = Number.isFinite(s.hx) ? s.hx + O[0] : X + 60, hz = Number.isFinite(s.hz) ? s.hz + O[1] : Z;
    if (AREA === 'citadel') G.exitRoom({ x: hx, z: hz, a: 0 }, true, true); else G.enterRoom(AREA, { x: hx, z: hz, a: 0 }, true, true);
    for (let i = 0; i < 10; i++) G.step(0.2);
    if (Number.isFinite(s.hx)) { h.pos.set(hx, PH.groundAt(hx, hz, 60), hz); h.angle = Math.atan2(X - hx, Z - hz); h.vy = 0; G.step(0.5); }
    for (let i = 0; i < 10; i++) G.frame(1 / 30, false);
    const y = PH.groundAt(X, Z, 60), c = G.camera;
    c.position.set(X + s.c[0], y + s.c[1], Z + s.c[2]); c.lookAt(X, y + 0.5, Z); c.updateMatrixWorld(true); G.renderer.render();
    const f = (v) => +(+v).toFixed(2), out = [], seen = new Set();
    for (let i = -6; i <= 6; i += 2) for (let j = -6; j <= 6; j += 2) for (const q of PH.near(X + i, Z + j)) { if (seen.has(q) || Math.hypot(q.x - X, q.z - Z) > 7 || !q.enabled) continue; seen.add(q);
      out.push([q.type[0], f(q.x - O[0]), f(q.z - O[1]), ...(q.type === 'cyl' ? [f(q.r)] : [f(q.hw), f(q.hd), f(q.rot || 0)]), f(q.top), Object.keys(q).filter((k) => q[k] === true).join(',')]); }
    return { nm: s.nm, ground: f(y), room: G.room?.id ?? 'citadel', solids: out };
  }, { s, O, AREA });
  await page.screenshot({ path: `${OUT}/${s.nm}${OLD ? '-old' : ''}.jpg`, type: 'jpeg', quality: 85 });
  rows.push(r);
  if (process.env.DUMP) console.log('DUMP', s.nm, JSON.stringify(r));
}
check('every spot pictured in its area', rows.every((r) => r.room === AREA), rows.map((r) => r.room));
check('no page errors', errs.length === 0, errs.slice(0, 5));
await browser.close();
process.exit(done() ? 1 : 0);

// P203 CLUTTER-203: the before/after pictures for the user (tools/clutter203-sheet.py) and the draw calls and people per area.
// Automated runtime only (SwiftShader, headless Chromium, 1280×720 at deviceScaleFactor 2, Medium, the Follow camera): each
// area's chapter by flags (Citadel: chapter 1 with the water back; Kesh and Port Ludo: chapter 4, as tools/desert73-shots.mjs;
// Zeelich: its first visit, as tools/zeelich29-probe.mjs; Ballastra: chapter 11 by flags), the people stepped on their
// rounds for a minute, the hero stood at the area's play spot (the play camera re-framed), one frame, the HUD hidden; then a
// high view over the area (the game's camera moved up, the same scene). Nobody played this.
//   SERVE=1 node tools/clutter203-shots.mjs <out dir> <before|after> [areas: harbour,square,...]
// `after` loads the game with ?clutter203=1. Writes <dir>/<area>-<tag>-play.png, <area>-<tag>-high.png and
// <dir>/info-<tag>.json: per area { main, shadow (three.js renderBufferDirect calls by pass, the mean of 6 drawn frames at
// the play camera), highMain, people [{ id, kind }] in the area's boxes, chapter }.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const [dir, tag = 'before', only] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
// the play spot: [x, z, heading] (heading: atan2(dx, dz) of the way he looks), in the region's frame; the high view: eye
// [x, y over the ground at the target, z] and target [x, z]
const SPOTS = {
  harbour: { group: 'citadel', play: [-106.5, 43.5, -2.19], eye: [-96, 30, 62], at: [-108, 42] },
  square: { group: 'citadel', play: [-42, 6.0, Math.PI], eye: [-42, 30, 18], at: [-42, -4] },
  lane: { group: 'citadel', play: [-41.5, 24, -0.2], eye: [-30, 32, 50], at: [-45, 36] },
  kesh: { group: 'desert', play: [-50, 2, Math.PI], eye: [-50, 30, 18], at: [-48, 2] },
  portludo: { group: 'desert', play: [-72, 4, Math.PI / 2], eye: [-60, 32, 14], at: [-68, -6] },
  zeelich: { group: 'zeelich', play: [-31, 4.2, Math.PI / 2 + 0.5], eye: [-24, 30, 22], at: [-24, 0] },
  ballastra: { group: 'ballastra', play: [12, -6, 0.72], eye: [0, 36, 40], at: [0, 0] },
  // (the second pass, 30.11: Tobb's crate pile on the quay close up, walkrounds.js QUAY_PILE; the area's boxes: the harbour's)
  // from the north, over the way to the pier (from the east the ferry board hides it). Tobb's round takes crates off it, so
  // for the picture it is shown full: `full` by tag (the pass before: 6; after: 4; the same slots, travel.js's board aside)
  pile: { group: 'citadel', area: 'harbour', play: [-113.6, 43.4, -2.83], eye: [-113.2, 5.5, 45.2], at: [-115, 38.8], full: { before: 6, after: 4 } },
};
const want = only ? only.split(',') : Object.keys(SPOTS);
const groups = [...new Set(want.map((a) => SPOTS[a].group))];
const info = {};
for (const grp of groups) {
  const { browser, page } = await launch({ width: 1280, height: 720, scale: 2 });
  page.setDefaultTimeout(0);
  await open(page, '?nocine' + (tag === 'after' ? '&clutter203=1' : ''));
  await menu(page, 'new');
  await page.exposeFunction('__shot', async (name) => { await page.screenshot({ path: path.join(dir, name + '.png'), timeout: 900000 }); });
  // the chapter
  await page.evaluate(async (grp) => {
    const G = game; P.settle();
    G.settings.quality = 'medium'; G.applySettings();
    const f = G.flags;
    if (grp === 'citadel') {
      Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'project', c1_water: true }); f.chapter = G.story.chapters.findIndex((c) => c.key === 'project'); G.hero.hasBall = true; G.story.applyFlags(); G.step(0.2);
    } else if (grp === 'desert') {
      Object.assign(f, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
      G.hero.hasBall = true; G.story.nextChapter(); P.settle();
      Object.assign(f, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
      G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
    } else if (grp === 'zeelich') {
      Object.assign(f, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
      G.hero.hasBall = true; G.story.nextChapter(); P.settle();
    } else if (grp === 'ballastra') {
      const i = G.story.chapters.findIndex((c) => c.key === 'ballastra');
      Object.assign(f, { prologueDone: true, intro: true, chapter: i, chapterKey: 'ballastra', bl_arrived: true }); G.hero.hasBall = true; G.hero.hasSword = true;
      G.story.applyFlags(); G.enterRoom('ballastra', null, true); P.settle();
    }
    G.settings.quality = 'medium'; G.applySettings();
    if (G.walkers) G.walkers.force = 0;
    G.story.refreshCast(); for (let i = 0; i < 120; i++) G.step(0.5, 1 / 30);
    if (G.walkers) G.walkers.force = null;
    P.settle();
  }, grp);
  // (the cast's models arrive by fetch: let the page's own tasks run)
  await page.waitForTimeout(4000);
  for (const area of want.filter((a) => SPOTS[a].group === grp)) {
    const S = SPOTS[area];
    const r = await page.evaluate(async ({ area, S, tag }) => {
      const G = game, h = G.hero, R = G.renderer.renderer;
      const { AREAS203, inArea203 } = await import('./src/game/clutter203.js');
      const A = AREAS203.find((a) => a.id === (S.area || area));
      const room = S.group === 'citadel' ? null : G.rooms[S.group];
      if (room && G.room?.id !== S.group) { G.enterRoom(S.group, null, true); P.settle(); }
      if (!room && G.room) { G.exitRoom({ x: S.play[0], z: S.play[1], a: S.play[2] }, true, true); P.settle(); }
      const o = room ? room.group.position : { x: 0, y: 0, z: 0 };
      G.story.refreshCast(); G.step(0.2);
      if (S.play) {
        const X = o.x + S.play[0], Z = o.z + S.play[1];
        h.pos.set(X, G.physics.groundAt(X, Z, (o.y || 0) + 40), Z); h.angle = S.play[2]; h.onGround = true; h.vy = 0;
      }
      G.camRig.lba.init = false; G.step(1.2);
      if (S.full) G.world.busy?.quay.set(S.full[tag]);   // (the second pass: Tobb's pile shown full) G.hud.show(false); for (let i = 0; i < 6; i++) G.frame(1 / 30, false);
      const draws = () => {
        const n = { main: 0, shadow: 0 }, orig = R.renderBufferDirect.bind(R);
        R.renderBufferDirect = (cam, scene, ...a) => { n[scene ? 'main' : 'shadow']++; return orig(cam, scene, ...a); };
        for (let i = 0; i < 6; i++) { G.perf.beginFrame(); G.frame(1 / 30, true); }
        R.renderBufferDirect = orig; return { main: Math.round(n.main / 6), shadow: Math.round(n.shadow / 6) };
      };
      const d = draws();
      G.frame(1 / 30, true);
      await window.__shot(`${area}-${tag}-play`);
      // the people in the area (present, shown)
      const people = G.npcs.filter((p) => p.present && !p.away && p.rig?.root?.visible !== false && p.pos && inArea203(A, p.pos.x - o.x, p.pos.z - o.z)).map((p) => ({ id: p.def.id, kind: p.ambient ? 'resident' : 'story', at: [+(p.pos.x - o.x).toFixed(1), +(p.pos.z - o.z).toFixed(1)] }));
      // the high view
      const C = G.camera, gy = G.physics.groundAt(o.x + S.at[0], o.z + S.at[1], (o.y || 0) + 40);
      C.position.set(o.x + S.eye[0], gy + S.eye[1], o.z + S.eye[2]); C.lookAt(o.x + S.at[0], gy, o.z + S.at[1]); C.updateMatrixWorld(true);
      const n = { main: 0 }, orig = R.renderBufferDirect.bind(R);
      R.renderBufferDirect = (cam, scene, ...a) => { if (scene) n.main++; return orig(cam, scene, ...a); };
      G.renderer.render(); R.renderBufferDirect = orig;
      G.renderer.render();
      await window.__shot(`${area}-${tag}-high`);
      return { ...d, highMain: n.main, people, chapter: G.flags.chapterKey, room: G.room?.id || 'citadel', hero: [+(h.pos.x - o.x).toFixed(1), +(h.pos.z - o.z).toFixed(1)] };
    }, { area, S, tag });
    info[area] = r;
    console.log(area, JSON.stringify(r));
  }
  await browser.close();
}
const f = path.join(dir, `info-${tag}.json`);
const old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
fs.writeFileSync(f, JSON.stringify({ ...old, ...info }, null, 1));

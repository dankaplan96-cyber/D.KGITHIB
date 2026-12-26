// TALKSEARCH-2412 (row 537; docs/lba-maturity/STUTTER-2212.md): the search for a talk's shot asks each question once, and
// finds the same shot. The old search is this checkout's camera.js with its switch off, loaded beside the running one;
// both are asked in the same moment of the same game (nothing moves meanwhile):
//   1  Twinsen beside everyone there, from three sides: the person's face, back to Twinsen, and the plain two-shot, where
//      the lens stands, where it looks and what it says of the shot, to the last digit
//   2  with a third in the talk, the same
//   3  the switch really changes something: the new search asks the walls and the lines much less often
// Places: Citadel's square and streets, Desert Island. SERVE=1 answers this checkout. Automated runtime only: no timing is judged.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const PLACES = [['Citadel', 'base-03'], ['Desert Island', 'base-07-dig']];
for (const [name, base] of PLACES) {
  const save = JSON.parse(fs.readFileSync(new URL(`./fixtures/campaign/${base}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
  const { browser, page, context } = await launch({ width: 960, height: 540 });
  await context.addInitScript((v) => { try { localStorage.setItem('lba3_save_v1', v); } catch { /* */ } }, save);
  await open(page, '?nocine', { freeze: false });
  await menu(page, 'continue');
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game.preparing, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => {
    const at = new URL('src/engine/camera.js', document.baseURI).href, src = await (await fetch(at)).text(), off = src.replace(/const TALKSEARCH = [^\n]*/, 'const TALKSEARCH = false;');
    if (off === src) return { noSwitch: true };
    const M = await import(URL.createObjectURL(new Blob([off.replace(/(from|import) '(\.\.?\/[^']+)'/g, (_, w, p) => `${w} '${new URL(p, at).href}'`)], { type: 'text/javascript' })));
    const G = game, N = G.camRig, h = G.hero, O = Object.create(M.CameraRig.prototype), people = G.npcs.filter((n) => n.present && n.pos && n.rig?.j?.head);
    G.testFreeze = true;
    // (how often each of the two asks the walls, the lines and the ground)
    const asked = { new: 0, old: 0 }; let now = 'new';
    for (const C of [M.CameraRig, N.constructor]) for (const k of ['_solidAt', '_line', '_chaseLift']) { const f = C.prototype[k]; C.prototype[k] = function (...a) { asked[now]++; return f.apply(this, a); }; }
    const say = (s) => (s ? [s.pos.x, s.pos.y, s.pos.z, s.look.x, s.look.y, s.look.z, s.split ?? '', s.hidBatch ?? '', String(s.why || '')].join(' ') : 'none');
    const out = { people: people.length, two: [0, 0], three: [0, 0], none: 0, other: [], asked };
    for (const n of people) for (let k = 0; k < 4; k++) {
      const a = (n.angle ?? 0) + (k * 2 * Math.PI) / 3 + (k ? 0.3 : 0), who = [n.pos]; G.talkers = new Set([n]);
      if (k === 3) { const m = people.filter((x) => x !== n && Math.hypot(x.pos.x - n.pos.x, x.pos.z - n.pos.z) < 6)[0]; if (!m) continue; G.talkers.add(m); who.push(m.pos); }
      h.pos.set(n.pos.x + Math.sin(a) * 1.5, 0, n.pos.z + Math.cos(a) * 1.5); h.pos.y = G.physics.groundAt(h.pos.x, h.pos.z, n.pos.y + 1); h.angle = a + Math.PI;
      h.rig.root.position.copy(h.pos); h.rig.root.rotation.y = h.angle; h.rig.root.updateMatrixWorld(true); n.rig.root.updateMatrixWorld(true);
      N.cam.position.set(h.pos.x + Math.sin(a) * 6, h.pos.y + 3, h.pos.z + Math.cos(a) * 6);
      const ask = (C, w) => { now = w; if (C === O) for (const q of Object.keys(N)) O[q] = N[q]; C.tk = { k: 0, n: 0, shot: null, props: null, pos: N.cam.position.clone(), look: h.pos.clone(), init: false }; C._seesM = null; const id = k === 1 ? -1 : 1; return [say(C._favPose(h.pos, who, n.pos, id)), say(C._favPose(h.pos, who, h.pos, id)), say(C._talkPose(h.pos, who))]; };
      const x = ask(N, 'new'), y = ask(O, 'old'), q = k === 3 ? out.three : out.two; q[0]++; out.none += x[0] === 'none' ? 1 : 0;
      if (x.every((v, i) => v === y[i])) q[1]++; else out.other.push([n.def?.id, k, ...x.map((v, i) => (v === y[i] ? '' : `${v} | ${y[i]}`))].join(' '));
    }
    return out;
  });
  await browser.close();
  check(`${name}: 1 the same shots, two in the talk`, !r.noSwitch && r.two[0] >= 30 && r.two[1] === r.two[0], { people: r.people, asked: r.two?.[0], same: r.two?.[1], withoutAShotOfTheFace: r.none, other: r.other?.slice(0, 3) });
  check(`${name}: 2 the same shots, a third joins`, !r.noSwitch && r.three[0] >= 3 && r.three[1] === r.three[0], { asked: r.three?.[0], same: r.three?.[1] });
  check(`${name}: 3 it asks less`, !r.noSwitch && r.asked.new < r.asked.old * 0.7, r.asked);
}
done();

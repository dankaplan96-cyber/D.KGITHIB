// PLACES-164 §9 (the owner's brief, 16.12): Port Ludo's square, "the way the water goes".
//  - dry (the pump seized): the trough by the fountain empty, the children's bowls in the dry basin
//  - the pump freed, seen happen: the trough fills first, spills over the lip, then the basin rises; the bowls are gone
//  - the steam chapter: a jar waits a step back from the trough; after it, a jar on the rim; a later load: simply full
//  - ?places164=old: none of it (the fountain as it was)
// No pictures: the Desert Island is chapter 4 on (the Acer's).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.addScriptTag({ path: HARNESS });
  await page.evaluate(() => { const G = game; P.settle(); Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true }); });
  const r = await page.evaluate(() => {
    const G = game, S = G.story, f = G.flags, at = (k) => { const i = S.chapters.findIndex((c) => c.key === k); f.chapterKey = S.keyOf(i); f.chapter = i; };
    at('dig'); f.c4_pump = false;
    G.enterRoom('desert', null, true); G.step(0.5); P.settle();
    const F = G.rooms.desert.dp1Fountain, T = F?.p164;
    const fw = () => G.rooms.desert.group.getObjectByName('dp1 fountain water');
    if (!T) return { none: true, wet: fw()?.visible };
    const look = () => ({ ph: T.ph, troughFull: null });
    const out = { dry: { bowls: null } };
    let bowls = null; G.rooms.desert.group.traverse((o) => { if (o.isGroup && o.children.length === 4 && o.children.every((c) => c.geometry?.type === 'SphereGeometry')) bowls = o; });
    // (DESERTFIX-2012: by its name; WATER-1812 made it a still-water ring with no PlaneGeometry parameters, so the old
    //  shape lookup found nothing and TW.visible threw)
    const tw = () => G.rooms.desert.group.getObjectByName('dp1 trough water');
    const TW = tw();
    out.dry = { bowls: bowls?.visible, trough: TW?.visible, water: fw().visible };
    f.c4_pump = true; const seq = [];
    for (let i = 0; i < 180; i++) { G.step(1 / 30); if (i % 15 === 0) seq.push({ t: +(i / 30).toFixed(1), tr: TW.visible ? +TW.position.y.toFixed(2) : null, fy: +fw().position.y.toFixed(2), bowls: bowls.visible }); }
    out.seq = seq;
    const fyEnd = fw().position.y; out.end = { trough: TW.visible, fy: +fyEnd.toFixed(2), bowls: bowls.visible };
    at('steam'); G.step(0.2); out.steamJar = T.ph;
    let jar = null; G.rooms.desert.group.traverse((o) => { if (o.isMesh && o.visible && o.geometry?.type === 'LatheGeometry' && Math.abs(o.scale.x - 0.9) < 0.01) jar = o; }); out.steamJarSeen = !!jar;
    return out;
  });
  await browser.close(); return r;
};
const a = await run('');
const s = a.seq || [];
const trFirst = s.find((x) => x.tr != null && x.tr > s[0].tr + 0.1), fLater = s.findIndex((x) => x.fy > s[0].fy + 0.1);
check('dry: the bowls in the basin, the trough empty', !a.none && a.dry.bowls === true && a.dry.trough === false, a.dry);
check('the pump freed: the trough fills first, then the basin rises; the bowls gone', trFirst && fLater > s.indexOf(trFirst) && a.end.trough && !a.end.bowls, { seq: s, end: a.end });
check('the steam chapter: a jar waits back from the trough', a.steamJar === 'steam' && a.steamJarSeen, a);
const o = await run('&places164=old');
check('?places164=old: the fountain as it was', o.none === true && o.wet === false, o);
done();

// TEMPLELEVER-2212 (the owner, 22.12, at the tour station in the Temple of Bù: "it's all a mess to me, I don't know where to
// bring the lever from"): chapter 4, the switch lever by the player's own keys: the box says where the lever is, before and
// after the brake; the goal names each step with its place; the lever glows once the cart is off it; taken and fitted.
// ?templelever=old: as it was. SHOTS=dir writes pictures. SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch(); const ev = (f, a) => page.evaluate(f, a); const SHOTS = process.env.SHOTS;
const shot = async (n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await ev(() => { for (let q = 0; q < 3; q++) { game.step(1 / 30); game.renderer.render(); } }); await page.screenshot({ path: `${SHOTS}/${n}.png` }); } };
const V = JSON.parse(fs.readFileSync('tests/fixtures/campaign/base-07.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const start = async (q) => {
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), V); await open(page, '?nocine' + q); await menu(page, 'continue');
  return ev(async () => { P.settle(); const { cellWorld } = await import('/src/game/temple161plan.js'); const G = game, c = cellWorld('butemple', 12.0, 17.4); G.save(false);
    const s = JSON.parse(localStorage.getItem('lba3_save_v1')), f = s.flags; f.chapterKey = 'dig'; f.chapter = G.story.chapters.findIndex((k) => k.key === 'dig');
    delete f.c4_carving; delete f.c4_done; f.c4_seals3 = true; f.c4_templeSeen = true; for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k];
    G.regions?.ensure?.('butemple', 'test'); s.room = 'butemple'; s.hero.x = c.x; s.hero.z = c.z; delete s.hero.floor; delete s.hero.y; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
    for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); return { room: G.room?.id, obj: G.story.objective?.() }; }); };
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
// E at a spot, the lines said by then
const use = (x, z) => ev(([x, z]) => { const G = game, said = []; const d0 = G.story.t163.chain; G.story.t163.chain = function (l, cb) { for (const q of l) said.push(q[1]); return d0.call(this, l, cb); }; const u = P.use(x, z, { kind: 't163' }); for (let i = 0; i < 300 && G.story.t163.cart.plan; i++) G.step(1 / 30); P.settle(); delete G.story.t163.chain; return { r: u.r, said, obj: G.story.objective?.() }; }, [x, z]);
const at = () => ev(() => { const t = game.story.t163, T = t.T, l = T.leverLying; return { cart: [t.cart.wx, t.cart.wz], lever: [T.cx + l.position.x, T.cz + l.position.z], box: [T.split.box.x, T.split.box.z], vis: l.visible, glow: !!T.leverGlow?.visible, scale: l.scale.x }; });
let r = await start(''); let a = await at();
check('1 at the station the goal says: the brake of the cart, with its key', r.room === 'butemple' && /brake off the cart/i.test(strip(r.obj)) && !/yellow arrow/.test(strip(r.obj)), strip(r.obj));
r = await use(...a.box);
check('2 the box before the brake: a lever jammed under the cart\'s wheel', r.said.includes('t163_tw_box_a'), r.said);
r = await use(...a.cart); a = await at();
check('3 the brake off: the lever lies there, bigger and glowing, and the goal names it and its place', a.vis && a.glow && a.scale > 1.5 && /red lever on the rails/i.test(strip(r.obj)), { a, obj: strip(r.obj) });
r = await use(...a.box); check('4 the box again: it still lies on the rails, by the deck', r.said.includes('t163_tw_box_b'), r.said);
await ev(([x, z]) => { P.go?.(x + 1.6, z + 1.0); game.step(1.5); P.settle(); }, a.lever); await shot('lever');
r = await use(...a.lever); a = await at();
check('5 the lever taken: gone from the rails, and the goal says the box with the yellow arrow', !a.vis && /yellow arrow/i.test(strip(r.obj)), { a, obj: strip(r.obj) });
r = await use(...a.box); check('6 fitted: the goal moves to the ride', (await ev(() => !!game.flags.t163_fit)) && !/yellow arrow/i.test(strip(r.obj)), strip(r.obj));
r = await start('&templelever=old'); a = await at(); r = await use(...a.box);
check('7 ?templelever=old: the lever and the box\'s line as they were', a.scale === 1 && r.said.includes('t163_tw_box'), { a, said: r.said });
await browser.close(); done();

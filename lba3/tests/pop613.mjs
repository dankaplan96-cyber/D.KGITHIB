// POP-613 (the user, 7.12: "after a few seconds from the start of the chapter many NPCs teleported" — "when Twinsen came
// up from the well"). Twinsen two minutes down in the well's cave (the residents far off: the abstract state), then back
// in the square: no resident's body is left behind its position, and none jumps more than 1 m from one frame to the next
// in sight over the first seconds back. `?pop613=old`: the bodies were left where they were last drawn (they jumped).
// Automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';

const { check } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch({ width: 960, height: 540 });
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' && !game.cine, null, { timeout: 180000 });
  const r = await page.evaluate(() => {
    const G = game; P.settle();
    const Wl = G.world.well;
    G.exitRoom({ x: Wl.x + 3, z: Wl.z + 4, a: Math.PI }, true, true); P.settle();
    for (let i = 0; i < 90; i++) G.step(1 / 30);
    // down the well (the cave: the residents far off) for two minutes of play
    G.enterRoom('well'); P.settle();
    for (let i = 0; i < 120 * 30; i++) { G.step(1 / 30); if (G.state === 'dialog') P.settle(); }
    const W = () => G.npcs.find((n) => n.W && !n.W.indoor)?.W;
    const behind = G.npcs.filter((n) => n.stops?.length && n.rig?.root && n.present !== false && !n.inside && !n.away && Math.hypot(n.rig.root.position.x - n.pos.x, n.rig.root.position.z - n.pos.z) > 1).map((n) => `${n.def?.id} ${Math.hypot(n.rig.root.position.x - n.pos.x, n.rig.root.position.z - n.pos.z).toFixed(1)}`);
    // up again, by the well
    G.exitRoom({ x: Wl.x + 3, z: Wl.z + 4, a: Math.PI }, true, true);
    const jumps = [];
    for (let i = 0; i < 8 * 30; i++) {
      const pre = new Map(); for (const n of G.npcs) if (n.stops?.length && n.rig?.root) pre.set(n, [n.rig.root.position.x, n.rig.root.position.z, n.rig.root.visible]);
      G.step(1 / 30); if (G.state === 'dialog') P.settle();
      const w = W(); if (!w) continue;
      for (const [n, q] of pre) {
        const p = n.rig.root.position; if (!p || !q[2] || !n.rig.root.visible) continue;
        const d = Math.hypot(p.x - q[0], p.z - q[1]);
        if (d > 1.0 && (!w.unseen(q[0], q[1], p.y) || !w.unseen(p.x, p.z, p.y))) jumps.push(`${n.def?.id} ${d.toFixed(1)} m`);
      }
    }
    return { behind, jumps, residents: G.npcs.filter((n) => n.stops?.length).length };
  });
  await browser.close();
  return r;
};
{
  const r = await run('');
  check('two minutes in the cave: every resident\'s body is where its position is', r.behind.length === 0, JSON.stringify({ residents: r.residents, behind: r.behind.slice(0, 8) }));
  check('back in the square: no resident jumps more than 1 m in sight', r.jumps.length === 0, JSON.stringify(r.jumps.slice(0, 8)));
}
{
  const r = await run('&pop613=old');
  check('?pop613=old: the bodies were left behind (as before)', r.behind.length > 0, JSON.stringify({ behind: r.behind.length, jumps: r.jumps.length, first: r.jumps.slice(0, 4) }));
}
process.exit(done() ? 1 : 0);

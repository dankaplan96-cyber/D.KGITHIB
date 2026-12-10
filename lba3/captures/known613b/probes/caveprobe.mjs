// probe: the plateau stair's south kerb from the bank: heights along lx, the kerb's collider tops
const ROOT = new URL('../../../tests/', import.meta.url).pathname;
const { launch, open, menu } = await import(ROOT + 'lib/boot.mjs');
const QS = process.env.QS || '';
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + QS);
await menu(page, 'new');
const r = await ev(() => {
  const o = { x: -80.7, z: -82.0, ry: Math.PI }, c = Math.cos(o.ry), s = Math.sin(o.ry);
  const F = (lx, lz) => [o.x + c * lx + s * lz, o.z - s * lx + c * lz];
  const L = (x, z) => { const dx = x - o.x, dz = z - o.z; return [c * dx - s * dz, s * dx + c * dz]; };
  const PH = game.physics, T = game.world.terrain;
  const treads = PH.colliders.filter((k) => k.type === 'box' && !k.noStand && Math.abs(k.z + 82.85) < 0.01 && k.x < -81).map((k) => k.top).sort((a, b) => a - b);
  const kerb = PH.colliders.filter((k) => k.type === 'box' && k.noStand && k.block && Math.abs(L(k.x, k.z)[1] + 0.2) < 0.02).map((k) => ({ lx: +L(k.x, k.z)[0].toFixed(2), top: +k.top.toFixed(3), hd: k.hd }));
  const rows = [];
  for (let lx = 1.6; lx <= 5.4; lx += 0.5) {
    const i = Math.min(11, Math.floor((lx - 1.3) / ((5.5 - 1.3) / 12)));
    const bank = [-0.45, -0.6, -0.75, -1.0, -1.6].map((lz) => +T.heightAt(...F(lx, lz)).toFixed(3));
    const g = [-0.45, -0.6, -0.75, -1.0].map((lz) => +PH.groundAt(...F(lx, lz), 30).toFixed(3));
    rows.push({ lx: +lx.toFixed(2), tread: +treads[i].toFixed(3), kerb: kerb.find((k) => Math.abs(k.lx - lx) < 0.18)?.top, bankT: bank, ground: g });
  }
  return { rows, nk: kerb.length };
});
console.log(JSON.stringify(r.rows).replace(/\},\{/g, '},\n{'), 'kerb bricks', r.nk);
await browser.close();

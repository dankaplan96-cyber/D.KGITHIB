// RAIL-613 (the user, 7.12, a picture on the harbour platform's south quay: "a double fence, unclear"): where the
// original's bollard runs (citadel-layout.js PROPS.bollards) stand along FENCE-305's line, the thin fence is left out:
// no thin fence within 0.9 m alongside a bollard run; the quay's edge still closed (a walker of Twinsen's girth is held
// all along it); `?rail613=old` both as before. Automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch({ width: 960, height: 540 });
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' && !game.cine, null, { timeout: 180000 });
  const r = await page.evaluate(async () => {
    const { PROPS } = await import('/src/game/citadel-layout.js');
    game.exitRoom({ x: -96, z: 41.5, a: 0 }, true, true); P.settle();
    const C = game.physics.colliders, fences = C.filter((c) => c.fence305);
    // the thin fence's pieces that run alongside a bollard run (parallel, within 0.9 m — the runs on its own line, not the next quay's 1.1 m off —, overlapping along it)
    let doubled = 0;
    for (const f of fences) for (const [x, z, fc] of PROPS.bollards) {
      const ux = Math.sin(f.rot || 0), uz = Math.cos(f.rot || 0), rr = fc * Math.PI / 2;
      if (Math.abs(Math.abs(Math.cos(rr) * ux - Math.sin(rr) * uz) - 1) > 0.02) continue;
      const u = (x - f.x) * ux + (z - f.z) * uz, off = Math.abs((x - f.x) * uz - (z - f.z) * ux);
      if (off < 0.9 && Math.abs(u) < f.hd + 2.2 - 0.3) doubled++;   // (overlapping along it, not end to end)
    }
    // the edge closed: every 0.1 m along the south quay (x −106.6 … −91.6), a 0.3 m walker 0.6 m out from the line (z 43.35 ± 0.3) is held
    const P2 = game.physics; let open = 0;
    for (let x = -106.6; x <= -91.6; x += 0.1) { const y = P2.groundAt(x, 42.4, 5); if (!P2.blockedAt(x, 43.25, y, 0.3) && !P2.blockedAt(x, 43.55, y, 0.3) && !P2.blockedAt(x, 43.85, y, 0.3)) open++; }
    return { fences: fences.length, doubled, open };
  });
  await browser.close();
  return r;
};
const now = await run('');
check('no thin fence alongside a bollard run', now.doubled === 0, JSON.stringify(now));
check('the quay\'s edge still closed all along', now.open === 0, JSON.stringify(now));
const old = await run('&rail613=old');
check('?rail613=old: as before, the thin fence alongside the runs', old.doubled > 0, JSON.stringify(old));
process.exit(done() ? 1 : 0);

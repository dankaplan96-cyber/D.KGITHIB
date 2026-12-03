// FLASK-313 (PLAY-101 item 3; the user's decision 3.12, "Yes, one flask"): Zeelich's depot fight was the hardest moment
// of chapters 1–3 (HP 11 → 2 in 54 s) and nothing healed between Irsa's bench and the depot. One heal pickup now lies on
// the way: on the street's north side between Baldino's workshop and the depot's spur, 11 m short of the gate and over
// 12 m from the nearest guard's beat (the watch sees 9 m), so it is picked up before the fight or fetched back during it.
// The game's "flask" restores magic (main.js collect); the heal pickup is the heart (+3 life, left on the ground while
// his life is full), so the heart is what lies here.
// Once per save: an id in game.collected (as the crystals and the cliff's clover); a save that took it never sees it
// again, an old save without the id finds it there. On by default; `?flask313=old`: nothing here (the game before).
export const FLASK313 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('flask313') !== 'old'; } catch { return true; } })();
export const FLASK313_ID = 'zl-depot-heart';
// world metres (Zeelich's local (1.5, 3.3): world x = local + 2400, zeelich.js): on the street's bare paving, 0.8 m
// in from its north row of lamps, benches and planters (clear of the grass tufts there), 1.5 m west of the lamp at x 3
export const FLASK313_SPOT = { x: 2401.5, z: 3.3 };

// the pickup, once Zeelich is built (main.js spawnCrystals: at startup and after each area's build); idempotent
export function spawnFlask313(game, on = FLASK313) {
  if (!on || !game.regions?.built?.('zeelich')) return null;
  if (game.collected?.includes(FLASK313_ID) || game.pickups.list.some((p) => p.id === FLASK313_ID)) return null;
  const { x, z } = FLASK313_SPOT, y = game.physics.groundAt(x, z, 8) + 0.5;
  return game.pickups.spawn('heart', x, y, z, { id: FLASK313_ID, where: 'zeelich' });
}

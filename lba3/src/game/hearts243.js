// HEARTS-243 (P243, the new player on Gentle: "I find less hearts than in other LBA games; poor Twinsen is nearly
// dying"; the user approved the pass 30.11): hearts as common as LBA2's feel, life back between fights, and Gentle
// gives more hearts as well as its half damage (combat.js COMBAT.difficulty). docs/lba-maturity/HEARTS-243.md has the
// numbers before and after. On by default; `?hearts243=old` gives the old rules back (no extra hearts, no regen, the
// old WhichBonus).
//
// Four parts, one table per difficulty (HEART_TUNE):
//  - lifeFirst: a bonus that may be a heart (a container, a crate, a beaten enemy) is a heart rather than kashes
//    whenever his life is at or under this share of the full bar. Before, life only won under 20 % and then lost to
//    kashes whenever he held fewer than 3 (MONEY_NEED 20 ÷ kashes beat the full bar's 10): a broke, nearly dead
//    Twinsen got coins. An emptier magic bar still wins over life there (the ball is his answer in a fight), except
//    at or under `critical`: then a heart first (before, an empty bar of 14 at magic level 4 beat even 1 life).
//  - killHeart: the chance that a beaten enemy lets out a heart as well as its usual bonus, while he is hurt.
//  - phaseHearts: hearts a boss fight lets out between its phases (the well's strainer at each clasp blow, the core's
//    guardian at the overload and after the bleed valve).
//  - regenTo / regenEvery / regenAfter (Gentle only): out of a fight, regenAfter s after the last blow, his life comes
//    back one point every regenEvery s up to regenTo of the bar (never past it: hearts still fill the rest).
// Pure functions (no three.js) so tests/hearts243.mjs runs them in Node.

export const HEARTS243 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('hearts243') !== 'old'; } catch { return true; } })();

export const HEART_TUNE = {
  gentle: { lifeFirst: 0.7, critical: 0.4, killHeart: 0.6, phaseHearts: 2, regenTo: 0.6, regenEvery: 4, regenAfter: 6 },
  normal: { lifeFirst: 0.5, critical: 0.3, killHeart: 0.15, phaseHearts: 1, regenTo: 0, regenEvery: 0, regenAfter: 0 },
  hard: { lifeFirst: 0.35, critical: 0.2, killHeart: 0.05, phaseHearts: 1, regenTo: 0, regenEvery: 0, regenAfter: 0 },
};
// the rules before HEARTS-243 (every difficulty alike)
export const HEART_OLD = { old: true, lifeFirst: 0, critical: 0, killHeart: 0, phaseHearts: 0, regenTo: 0, regenEvery: 0, regenAfter: 0 };

export function heartTune(difficulty, on = HEARTS243) {
  if (!on) return HEART_OLD;
  return HEART_TUNE[difficulty] || HEART_TUNE.normal;
}

// LBA2's WhichBonus (main.js whichBonus): of the kinds a spot may give, the one he needs most. s: { hp, maxHp, coins,
// mp, mpMax, magicLevel }; moneyNeed: main.js MONEY_NEED; rnd: () => [0, 1). With T.old it is exactly the old rule.
export function pickBonus(kinds, s, T, moneyNeed, rnd = Math.random) {
  const can = kinds.filter((k) => k !== 'magic' || s.magicLevel > 0);
  if (!can.length) return kinds.includes('magic') ? 'life' : null;   // (magic without the ball: a heart instead)
  const need = (k) => k === 'money' ? moneyNeed / Math.max(1, s.coins)
    : k === 'life' ? (s.hp > s.maxHp * 0.2 ? s.maxHp / s.hp : s.maxHp)
    : k === 'magic' ? (s.mp > 0 ? s.mpMax / s.mp : s.mpMax) : 0;
  if (!T.old && can.includes('life') && s.hp < s.maxHp && s.hp <= s.maxHp * T.lifeFirst) {
    if (can.includes('magic') && need('magic') > need('life') && s.hp > s.maxHp * T.critical) return 'magic';
    return 'life';
  }
  let best = null, bv = 1;
  for (const k of can) if (need(k) > bv) { bv = need(k); best = k; }
  return best || can[Math.floor(rnd() * can.length)];
}

// a beaten enemy: one heart more? (only while he is hurt, and not when its own bonus was already a heart)
export function killHeart(T, hp, maxHp, firstType, rnd = Math.random) {
  if (T.old || !(T.killHeart > 0) || hp >= maxHp || firstType === 'heart') return false;
  return rnd() < T.killHeart;
}

// Gentle's slow return of life out of a fight. state: { calm, acc } kept by the caller; returns the points to add now
export function regenStep(T, st, dt, hp, maxHp, fighting, hurt) {
  if (T.old || !(T.regenTo > 0) || hp <= 0) { st.calm = 0; st.acc = 0; return 0; }
  if (hurt || fighting) { st.calm = 0; st.acc = 0; return 0; }
  st.calm += dt;
  const cap = Math.ceil(maxHp * T.regenTo - 1e-9);
  if (hp >= cap || st.calm < T.regenAfter) { st.acc = 0; return 0; }
  st.acc += dt;
  if (st.acc < T.regenEvery) return 0;
  st.acc -= T.regenEvery;
  return Math.min(1, cap - hp);
}

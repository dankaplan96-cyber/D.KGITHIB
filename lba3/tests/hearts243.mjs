// HEARTS-243 (P243; docs/lba-maturity/HEARTS-243.md): the hearts' balance per difficulty and its escape.
//   A (Node, no browser): src/game/hearts243.js's rules against the old ones: which bonus a container or a beaten
//     enemy gives in a set of states (hurt / broke / out of magic), the heart rates per difficulty (Gentle > Normal >
//     Hard > the old rules, none higher than before at full life), the old rule kept bit for bit, the kill heart's
//     chance, Gentle's regen (its cap, its wait, none in a fight or on Normal/Hard). Prints the rate table the doc uses.
//   B (browser, two page loads, SERVE=1 or GAME_URL): the default game and `?hearts243=old`: whichBonus broke and
//     nearly dead, the kill heart, the boss phases' hearts (once while one lies there), Gentle's regen out of a fight
//     and not in one, Normal's none; with the escape none of them. ONLY=A skips the browser.
import { pickBonus, killHeart, regenStep, heartTune, HEART_TUNE, HEART_OLD } from '../src/game/hearts243.js';
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const ANY = ['money', 'life', 'magic'];
const MONEY_NEED = 20;   // (main.js)
const ONLY = process.env.ONLY || 'AB';

// ---------------------------------------------------------------- A. the rules
if (ONLY.includes('A')) {
  // a seeded generator, so the rates are the same every run
  const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const T = { old: HEART_OLD, gentle: HEART_TUNE.gentle, normal: HEART_TUNE.normal, hard: HEART_TUNE.hard };
  const st = (hp, coins, mp, lv = 1) => ({ hp, maxHp: 10, coins, mp, mpMax: 6 + lv * 2, magicLevel: lv });
  // the old whichBonus, as main.js had it before HEARTS-243 (copied: the old rule must stay what it was)
  const oldWhich = (kinds, s, r) => {
    const can = kinds.filter((k) => k !== 'magic' || s.magicLevel > 0);
    if (!can.length) return kinds.includes('magic') ? 'life' : null;
    const need = (k) => k === 'money' ? MONEY_NEED / Math.max(1, s.coins) : k === 'life' ? (s.hp > s.maxHp * 0.2 ? s.maxHp / s.hp : s.maxHp) : k === 'magic' ? (s.mp > 0 ? s.mpMax / s.mp : s.mpMax) : 0;
    let best = null, bv = 1;
    for (const k of can) if (need(k) > bv) { bv = need(k); best = k; }
    return best || can[Math.floor(r() * can.length)];
  };
  let same = 0, diff = [];
  for (const hp of [0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) for (const coins of [0, 1, 2, 5, 10, 19, 20, 40]) for (const mp of [0, 2, 4, 8]) for (const kinds of [ANY, ['money', 'life'], ['life', 'magic'], ['magic'], ['money'], ['life']]) {
    const s = st(hp, coins, mp), a = oldWhich(kinds, s, rng(hp * 1000 + coins * 10 + mp)), b = pickBonus(kinds, s, HEART_OLD, MONEY_NEED, rng(hp * 1000 + coins * 10 + mp));
    if (a === b) same++; else diff.push({ hp, coins, mp, kinds, a, b });
  }
  check('A1 the old rules (?hearts243=old) give exactly the old bonus in every state', diff.length === 0, { same, diff: diff.slice(0, 4) });

  // the cases the report is about: broke and nearly dead, hurt with a few kashes, hurt and out of magic, at full life
  const cases = {
    'broke, 1 life': [st(1, 0, 8), ANY],
    'broke, 1 life, magic giver': [st(1, 0, 8), ['life', 'magic']],
    '4 life, 8 kashes': [st(4, 8, 8), ANY],
    '6 life, 8 kashes': [st(6, 8, 8), ANY],
    '6 life, no magic': [st(6, 30, 0), ANY],
    '2 life, no magic (level 4)': [st(2, 30, 0, 4), ANY],
    'full life, 8 kashes': [st(10, 8, 8), ANY],
  };
  const pick = {};
  for (const [k, [s, kinds]] of Object.entries(cases)) pick[k] = Object.fromEntries(Object.entries(T).map(([d, t]) => [d, pickBonus(kinds, s, t, MONEY_NEED, rng(7))]));
  check('A2 broke and nearly dead: old gives kashes, every difficulty now a heart', pick['broke, 1 life'].old === 'money' && ['gentle', 'normal', 'hard'].every((d) => pick['broke, 1 life'][d] === 'life'), pick['broke, 1 life']);
  check('A3 4 of 10 life with 8 kashes: old kashes, Gentle and Normal a heart, Hard kashes', pick['4 life, 8 kashes'].old === 'money' && pick['4 life, 8 kashes'].gentle === 'life' && pick['4 life, 8 kashes'].normal === 'life' && pick['4 life, 8 kashes'].hard === 'money', pick['4 life, 8 kashes']);
  check('A4 6 of 10 life with 8 kashes: a heart on Gentle only', pick['6 life, 8 kashes'].gentle === 'life' && pick['6 life, 8 kashes'].normal === 'money' && pick['6 life, 8 kashes'].hard === 'money' && pick['6 life, 8 kashes'].old === 'money', pick['6 life, 8 kashes']);
  check('A5 hurt but out of magic: still a flask (the ball is his answer) until his life is critical', ['old', 'gentle', 'normal', 'hard'].every((d) => pick['6 life, no magic'][d] === 'magic') && pick['2 life, no magic (level 4)'].old === 'magic' && ['gentle', 'normal', 'hard'].every((d) => pick['2 life, no magic (level 4)'][d] === 'life'), { six: pick['6 life, no magic'], two: pick['2 life, no magic (level 4)'] });
  check('A6 at full life nothing changes (no heart is wasted on a full bar)', Object.values(pick['full life, 8 kashes']).every((v) => v === 'money'), pick['full life, 8 kashes']);

  // the rates over a spread of states a new player is in (life 1–10, kashes 0–40, magic 0–full; each equally likely):
  // the share of drops that are a heart, for a container that may give anything and for a beaten enemy (its own bonus
  // plus the kill heart), while hurt (life < 10)
  const rate = (t, kinds, kill) => {
    let n = 0, hearts = 0; const r = rng(243);
    for (const hp of [1, 2, 3, 4, 5, 6, 7, 8, 9]) for (const coins of [0, 3, 8, 15, 25, 40]) for (const mp of [0, 3, 6, 8]) for (let i = 0; i < 20; i++) {
      const s = st(hp, coins, mp), b = pickBonus(kinds, s, t, MONEY_NEED, r);
      n++; hearts += b === 'life' ? 1 : 0;
      if (kill && killHeart(t, s.hp, s.maxHp, b === 'life' ? 'heart' : 'other', r)) hearts++;
    }
    return +(hearts / n).toFixed(3);
  };
  const low = (t, kinds, kill) => {   // the same at 1–4 life only
    let n = 0, hearts = 0; const r = rng(99);
    for (const hp of [1, 2, 3, 4]) for (const coins of [0, 3, 8, 15, 25, 40]) for (const mp of [0, 3, 6, 8]) for (let i = 0; i < 20; i++) {
      const s = st(hp, coins, mp), b = pickBonus(kinds, s, t, MONEY_NEED, r);
      n++; hearts += b === 'life' ? 1 : 0;
      if (kill && killHeart(t, s.hp, s.maxHp, b === 'life' ? 'heart' : 'other', r)) hearts++;
    }
    return +(hearts / n).toFixed(3);
  };
  const table = Object.fromEntries(Object.entries(T).map(([d, t]) => [d, { container: rate(t, ANY, false), kill: rate(t, ANY, true), containerLow: low(t, ANY, false), killLow: low(t, ANY, true) }]));
  console.log('RATES (hearts per drop while hurt; Low = at 1–4 of 10 life):');
  for (const [d, v] of Object.entries(table)) console.log(`  ${d.padEnd(7)} container ${v.container}  kill ${v.kill}  containerLow ${v.containerLow}  killLow ${v.killLow}`);
  const ord = (k) => table.gentle[k] > table.normal[k] && table.normal[k] > table.hard[k] && table.hard[k] > table.old[k];
  check('A7 heart rates: Gentle > Normal > Hard > old, for containers and kills, hurt and badly hurt', ord('container') && ord('kill') && ord('killLow') && table.gentle.containerLow > table.normal.containerLow && table.normal.containerLow >= table.hard.containerLow && table.hard.containerLow > table.old.containerLow, table);
  check('A8 Normal and Hard stay modest: at most 1.65× / 1.35× the old share of hearts per kill while hurt; Gentle about twice', table.normal.kill <= table.old.kill * 1.65 && table.hard.kill <= table.old.kill * 1.35 && table.gentle.kill >= table.old.kill * 2, table);

  // the kill heart: never at full life, never on top of a heart, never with the old rules
  const kh = (t, hp, first, v) => killHeart(t, hp, 10, first, () => v);
  check('A9 the kill heart: by the chance while hurt; not at full life, not after a heart, not with the old rules',
    kh(T.gentle, 5, 'coin', 0.59) && !kh(T.gentle, 5, 'coin', 0.61) && kh(T.normal, 5, 'coin', 0.14) && !kh(T.normal, 5, 'coin', 0.16) && kh(T.hard, 5, 'coin', 0.04) && !kh(T.hard, 5, 'coin', 0.06)
    && !kh(T.gentle, 10, 'coin', 0) && !kh(T.gentle, 5, 'heart', 0) && !kh(T.old, 1, 'coin', 0), {});

  // Gentle's regen: 6 s after the last blow, then 1 every 4 s up to 6 of 10; none in a fight, none on Normal/Hard/old
  const regen = (t, hp0, secs, fight = false, hurtAt = -1) => {
    const s = { calm: 0, acc: 0 }; let hp = hp0, firstAt = null;
    for (let i = 0; i < secs * 60; i++) { const time = i / 60; const add = regenStep(t, s, 1 / 60, hp, 10, fight, hurtAt >= 0 && Math.abs(time - hurtAt) < 1e-6); if (add > 0) { hp += add; firstAt ??= +time.toFixed(2); } }
    return { hp, firstAt };
  };
  const g1 = regen(T.gentle, 2, 60), g2 = regen(T.gentle, 2, 9), g3 = regen(T.gentle, 2, 60, true), g4 = regen(T.gentle, 8, 60), g5 = regen(T.gentle, 2, 20, false, 5), g6 = regen(T.gentle, 2.5, 60);
  check('A10 Gentle regen: 2 → 6 in a minute out of a fight, the first point after 10 s (6 calm + 4), never past 6', g1.hp === 6 && Math.abs(g1.firstAt - 10) < 0.05 && g2.hp === 2 && g4.hp === 8 && g6.hp === 6, { g1, g2, g4, g6 });
  check('A11 Gentle regen: none in a fight; a blow starts the wait again', g3.hp === 2 && g5.firstAt > 15, { g3, g5 });
  check('A12 no regen on Normal, Hard or with the old rules', ['normal', 'hard', 'old'].every((d) => regen(T[d], 2, 60).hp === 2), {});
  check('A13 the tune by difficulty, and the escape', heartTune('gentle', true) === HEART_TUNE.gentle && heartTune('hard', true) === HEART_TUNE.hard && heartTune('nonsense', true) === HEART_TUNE.normal && heartTune('gentle', false) === HEART_OLD, {});
}

// ---------------------------------------------------------------- B. in the game, with and without the escape
if (ONLY.includes('B')) {
  const probe = async (query) => {
    const { browser, page } = await launch({ width: 800, height: 450 });
    await open(page, '?nocine' + query);
    await page.evaluate(() => localStorage.clear());
    await menu(page, 'new');
    const r = await page.evaluate(() => {
      const G = game, h = G.hero, out = {};
      for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
      G.step(0.5);
      const keep = { hp: h.hp, coins: h.coins, mp: h.mp, diff: G.settings.difficulty }, R0 = Math.random;
      const at = { x: h.pos.x + 1.5, y: h.pos.y + 0.8, z: h.pos.z };
      const drop = () => { for (const p of [...G.pickups.list]) if (!p.id) { G.scene.remove(p.mesh); G.pickups.list.splice(G.pickups.list.indexOf(p), 1); } };
      h.hp = 1; h.coins = 0; h.mp = h.mpMax; out.broke = G.whichBonus(['money', 'life', 'magic']);
      // the kill heart (its roll fixed): Normal 15 %, Gentle 60 %
      h.hp = 5; Math.random = () => 0.1; G.settings.difficulty = 'normal';
      out.killN = G.killHeart({ type: 'coin' }, at.x, at.y, at.z)?.type ?? null;
      Math.random = () => 0.5; out.killNmiss = G.killHeart({ type: 'coin' }, at.x, at.y, at.z)?.type ?? null;
      G.settings.difficulty = 'gentle'; out.killG = G.killHeart({ type: 'coin' }, at.x, at.y, at.z)?.type ?? null;
      Math.random = R0; drop();
      // a boss phase's hearts (Gentle 2, Normal 1), once while they lie there
      G.settings.difficulty = 'gentle'; h.hp = h.maxHp;
      out.phaseG = G.phaseHearts('t243-a', at.x, at.y, at.z); out.phaseAgain = G.phaseHearts('t243-a', at.x, at.y, at.z);
      out.phaseLying = G.pickups.list.filter((p) => p.loot?.startsWith('t243-a')).map((p) => p.type);
      G.settings.difficulty = 'normal'; out.phaseN = G.phaseHearts('t243-b', at.x, at.y, at.z);
      const mine = () => G.pickups.list.filter((p) => p.loot?.startsWith('t243'));
      for (let i = 0; i < 40 && mine().some((p) => p.fly); i++) G.step(0.1);
      out.landed = mine().length === 3 && mine().every((p) => !p.fly);
      out.lie = mine().map((p) => ({ fly: !!p.fly, y: +p.pos.y.toFixed(2), ground: +G.physics.groundAt(p.pos.x, p.pos.z, p.pos.y + 0.3).toFixed(2), where: p.where, here: G.where() })); out.stateAfter = G.state;
      drop(); for (const p of [...G.pickups.list]) if (p.loot?.startsWith('t243')) { G.scene.remove(p.mesh); G.pickups.list.splice(G.pickups.list.indexOf(p), 1); }
      // Gentle's regen out of a fight, then in one (a holder of the attack director's turn), then on Normal
      G.settings.difficulty = 'gentle'; G._regen = null; h.hp = 2; h.invuln = 99;
      const hold = [...G.combatDir.holders]; G.combatDir.holders.clear();
      G.step(20); out.regenG = +h.hp.toFixed(2);
      const fake = { alive: true, present: true }; h.hp = 2; G.step(0.1); G.combatDir.holders.add(fake);
      G.step(15); out.regenFight = +h.hp.toFixed(2); G.combatDir.holders.delete(fake); for (const e of hold) G.combatDir.holders.add(e);
      G.settings.difficulty = 'normal'; h.hp = 2; G.step(20); out.regenN = +h.hp.toFixed(2);
      Object.assign(h, { hp: keep.hp, coins: keep.coins, mp: keep.mp, invuln: 0 }); G.settings.difficulty = keep.diff;
      out.state = G.state;
      return out;
    });
    await browser.close();
    return r;
  };
  const now = await probe('');
  check('B1 default: broke and nearly dead, a heart', now.broke === 'life', now);
  check('B2 default: the kill heart by the difficulty\'s chance (Normal 0.1 < 0.15 yes, 0.5 no; Gentle 0.5 < 0.6 yes)', now.killN === 'heart' && now.killNmiss === null && now.killG === 'heart', now);
  check('B3 default: a boss phase lets out 2 hearts on Gentle, 1 on Normal, none more while they lie there; they land', now.phaseG === 2 && now.phaseAgain === 0 && now.phaseLying.length === 2 && now.phaseLying.every((t) => t === 'heart') && now.phaseN === 1 && now.landed, now);
  check('B4 default: Gentle regen 2 → 5 in 20 s out of a fight (10 s, 14 s, 18 s), none in a fight, none on Normal', now.regenG === 5 && now.regenFight === 2 && now.regenN === 2, now);
  const old = await probe('&hearts243=old');
  check('B5 ?hearts243=old: broke and nearly dead gives kashes (as before)', old.broke === 'money', old);
  check('B6 ?hearts243=old: no kill heart, no phase hearts, no regen', old.killN === null && old.killG === null && old.phaseG === 0 && old.phaseN === 0 && old.regenG === 2 && old.regenN === 2, old);
}
done();

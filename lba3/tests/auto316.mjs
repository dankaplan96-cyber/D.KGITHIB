// AUTO-316 (the user, 3.12: "cancel Auto; I want the default to be Balanced"): Graphics has no Auto chip, a new player
// starts on Balanced, one time everyone still on Auto moves to Balanced, a preset picked by hand stays; `?auto316=old` keeps Auto as before.
//   SERVE=1 node tests/auto316.mjs
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const SET_KEY = 'sunshard_settings_v1';

async function run(saved, query = '?nocine') {
  const { browser, context, page } = await launch();
  if (saved) await context.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(v)); }, [SET_KEY, saved]);
  await open(page, query);
  const r = await page.evaluate(() => ({
    quality: game.settings.quality, auto: !!game.settings.qualityAuto, qv: game.settings.qv,
    chips: [...document.querySelectorAll('#settings .seg[data-setting="quality"] button')].map((b) => b.dataset.v),
  }));
  await browser.close();
  return r;
}

const fresh = await run(null);
check('1. a new player starts on Balanced, not Auto, and Graphics has no Auto chip', fresh.quality === 'balanced' && !fresh.auto && !fresh.chips.includes('auto'), fresh);

const wasAuto = await run({ quality: 'high', qualityAuto: true, qv: 4 });
check('2. a stored settings on Auto (qv 4) moves to Balanced once', wasAuto.quality === 'balanced' && !wasAuto.auto && wasAuto.qv >= 5, wasAuto);

const hand = await run({ quality: 'high', qualityAuto: false, qualityChosenByHand: true, qPicked: true, qv: 4 });
check('3. a preset picked by hand (High) stays High', hand.quality === 'high' && !hand.auto, hand);

const old = await run(null, '?nocine&auto316=old');
check('4. ?auto316=old: a new player is on Auto and the Auto chip is there', old.auto && old.chips.includes('auto'), old);

process.exit(done());

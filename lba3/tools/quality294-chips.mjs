// QUALITY-294: the Graphics row's chips (Auto + quality294.js MENU_QUALITIES) fit: English and Hebrew, normal / large /
// extra-large text, a wide and a narrow window; the arrow keys walk every chip and step over none that is removed; a
// chip picked is stored and comes back after a restart; `?quality294=old` shows no Balanced chip and runs a stored
// Balanced as High, keeping it stored. Automated runtime only (SwiftShader). Screenshots to SHOTS=dir.
//   SERVE=1 [SHOTS=dir] node tools/quality294-chips.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const E = process.env;
let bad = 0;
const say = (ok, what, data) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${what}`, data === undefined ? '' : JSON.stringify(data)); };
const chips = (page) => page.evaluate(() => [...document.querySelectorAll('#settings .seg[data-setting="quality"] button')].map((b) => b.dataset.v + (b.classList.contains('on') ? '*' : '')).join());
const toDisplay = async (page) => {
  await page.evaluate(() => { document.querySelector('#title [data-act="settings"]').click(); game.step(0.05); game.setTabTo('display'); game.step(0.05); });
};

// 1. fit, per language / text size / window
for (const [w, h] of [[1280, 720], [800, 600]]) {
  const { browser, page } = await launch({ width: w, height: h });
  await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, qualityChosenByHand: true, qv: 4, v: 2 })); } catch {} });
  await open(page, '?nocine');
  await toDisplay(page);
  for (const lang of ['en', 'he']) for (const size of ['normal', 'large', 'xl']) {
    const r = await page.evaluate(({ lang, size }) => {
      game.settings.lang = lang; game.settings.textSize = size; game.applySettings(); game.syncSettingsUI(); game.step(0.05);
      const B = [...document.querySelectorAll('#settings .seg[data-setting="quality"] button')];
      return { chips: B.map((b) => b.textContent).join(' | '), clipped: B.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent), on: B.find((b) => b.classList.contains('on'))?.dataset.v };
    }, { lang, size });
    say(!r.clipped.length && r.on === 'balanced', `${w}x${h} ${lang} ${size}: no chip's text cut, Balanced lit`, r);
    if (E.SHOTS) { fs.mkdirSync(E.SHOTS, { recursive: true }); await page.locator('#settings [data-hint="quality"]').screenshot({ path: `${E.SHOTS}/q294-chips-${w}-${lang}-${size}.png` }).catch(() => {}); }
  }
  await browser.close();
}

// 2. a player with a saved Medium (MENU-295: no Medium chip): Balanced lit, Medium runs and stays stored; then the keys
//    walk the row (→ / ←), every chip reached, the last one stored and back after a restart
{
  const { browser, page } = await launch({ width: 1280, height: 720 });
  await page.addInitScript(() => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'medium', qPicked: true, qualityAuto: false, qualityChosenByHand: true, qv: 4, v: 2 })); } catch {} });
  await open(page, '?nocine');
  await toDisplay(page);
  const med = await page.evaluate(() => ({ q: game.settings.quality, map: game.env.sun.shadow.mapSize.x, pool: game.lightPool.lights.length, stored: JSON.parse(localStorage.getItem('sunshard_settings_v1')).quality }));
  const c0 = await chips(page);
  say(c0 === 'auto,low,balanced*,high' && med.q === 'medium' && med.map === 1024 && med.pool === 4 && med.stored === 'medium', 'a saved Medium: chips Auto / Low / Balanced / High, Balanced lit; Medium runs (1024 map, 4 lights) and stays stored', { c0, med });
  const row = await page.evaluate(() => { const k = game.settingsItems().findIndex((e) => e.dataset?.hint === 'quality'); game.menuSel = k; game.focusMenu(); return k; });
  const seen = [c0];
  for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowRight']) { await page.keyboard.press(key); await page.evaluate(() => game.step(0.05)); seen.push(await chips(page)); }
  const st = await page.evaluate(() => ({ q: game.settings.quality, auto: !!game.settings.qualityAuto, stored: JSON.parse(localStorage.getItem('sunshard_settings_v1')).quality }));
  const lit = seen.map((x) => (x.match(/(\w+)\*/) || [])[1]);
  say(row >= 0 && lit.join() === 'balanced,high,high,balanced,low,auto,low' && st.q === 'low' && !st.auto && st.stored === 'low',
    'keys: → High (and stays), ← Balanced, ← Low, ← Auto (the row\'s first chip), → Low; stored', { row, seen, st });
  await page.evaluate(() => { const B = document.querySelector('#settings .seg[data-setting="quality"] button[data-v="balanced"]'); B.click(); });
  await open(page, '?nocine');
  const back = await page.evaluate(() => ({ q: game.settings.quality, auto: !!game.settings.qualityAuto, map: game.env.sun.shadow.mapSize.x, pool: game.lightPool.lights.length, bloom: game.renderer.bloom.enabled }));
  say(back.q === 'balanced' && !back.auto && back.map === 2048 && back.pool === 6 && !back.bloom, 'Balanced picked by click comes back after a restart (2048 map, 6 lights, no bloom)', back);
  // 3. the escape on the same profile: no chip, runs High, Balanced still stored; navigating the row never lands on it
  await open(page, '?nocine&quality294=old');
  const old = await page.evaluate(() => ({ q: game.settings.quality, map: game.env.sun.shadow.mapSize.x, bloom: game.renderer.bloom.enabled, chips: [...document.querySelectorAll('#settings .seg[data-setting="quality"] button')].map((b) => b.dataset.v).join(), stored: JSON.parse(localStorage.getItem('sunshard_settings_v1')).quality }));
  say(old.q === 'high' && old.map === 4096 && old.bloom && old.chips === 'auto,low,medium,high' && old.stored === 'balanced', '?quality294=old: no Balanced chip, a stored Balanced runs as High and stays stored', old);
  // 4. MENU-296: on Auto, Graphics' line names a detail level in plain words for each of Auto's seven profiles, in English
  //    and Hebrew, never a profile's own name (Medium-lean, CPU-eco, "65 % resolution")
  await open(page, '?nocine');
  const lines = await page.evaluate(() => {
    const G = game, A = G.autoQ, out = [];
    // (applySettings turns Auto off when the stored preset is not Auto's tier: on Auto, the preset is always the tier)
    G.settings.qualityAuto = true; G.settings.quality = A.tier(); G.applySettings();
    for (const lang of ['en', 'he']) {
      G.settings.lang = lang; G.applySettings();
      for (let p = 0; p < 7; p++) { A.gov.setProfile(p, 'test', { phase: 'hold', commitNow: true }); G.settings.qualityAuto = true; G.settings.quality = A.tier(); G.applySettings(); G.syncSettingsUI(); out.push([lang, p, A.label(), document.querySelector('#settings [data-hint="quality"] .set-hint').textContent]); }
    }
    G.settings.lang = 'en'; G.applySettings();
    return out;
  });
  say(lines.length === 14 && lines.every(([, , , l]) => !/lean|eco|%|Medium-|CPU|Low 7|Low 6/i.test(l) && /(high|medium|low) detail|פירוט (גבוה|בינוני|נמוך)/.test(l)), 'MENU-296: Auto\'s line in plain words for all seven profiles, English and Hebrew', lines.map((x) => `${x[0]} ${x[2]}: ${x[3]}`));
  await browser.close();
}
console.log(`VERDICT: ${bad ? 'FAIL' : 'PASS'} (${bad} failed)`);
process.exit(bad ? 1 : 0);

// Smoke test: drives the real game through its main systems and fails on any page error
// or wrong end state. Run: node tests/smoke.js
const boot = require('./boot.js');
const checks = [];
const ok = (name, cond, info) => { checks.push([name, !!cond, info]); console.log((cond ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); };
(async () => {
  const { b, p, errs } = await boot({ hasTouch: true });
  const drain = async n => { for (let i = 0; i < n; i++) { await p.waitForTimeout(250); await p.evaluate(() => { if (battle && battle.phase === 'MSG' && battle.pendingCb && !battle.timing) battleConfirm(); }); } };
  const place = () => p.evaluate(() => { currentMap = 1; px = 5; py = 4; hero.x = 220; hero.y = 180; });
  await place();
  await p.evaluate(() => { for (let i = 0; i < 6; i++) { player.exp = player.nextExp; gainLevelsQuietly(); } player.pendingLearn = []; player.hp = player.maxHp; });

  // 1. a timed hit lands as "perfect"
  await p.evaluate(() => startEncounter('busker')); await p.waitForTimeout(2700); await drain(10);
  await p.evaluate(() => { battle.enemy.spd = 1; battle.phase = 'MOVES'; battle.moveIndex = 0; battleConfirm(); });
  for (let i = 0; i < 30 && !(await p.evaluate(() => !!(battle && battle.timing))); i++) await p.waitForTimeout(40);
  const lead = await p.evaluate(() => battle.timing ? battle.timing.lead - battle.timing.t : -1);
  await p.waitForTimeout(Math.max(0, lead - 70)); await p.touchscreen.tap(450, 150); await p.waitForTimeout(350);
  const tm = await p.evaluate(() => battle.msg); ok('timed hit', tm.includes('תזמון'), tm);

  // 2. auto-battle finishes the fight
  await p.evaluate(() => { player.autoBattle = true; });
  let st = ''; for (let i = 0; i < 90; i++) { await p.waitForTimeout(400); st = await p.evaluate(() => gameState); if (st !== 'BATTLE') break; }
  ok('auto-battle ends', st === 'OVERWORLD' || st === 'LEARN', st);
  await p.evaluate(() => { if (gameState === 'LEARN') learnSkip(); player.autoBattle = false; player.timedHits = false; });

  // 3. nerves: the sore spot twice over makes an ordinary enemy storm off
  await place(); await p.evaluate(() => startEncounter('alarmClock')); await p.waitForTimeout(2700); await drain(10);
  for (let r = 0; r < 10; r++) { const ph = await p.evaluate(() => battle ? battle.phase : 'none'); if (ph === 'none') break;
    if (ph === 'MENU') await p.evaluate(() => { player.hp = player.maxHp; const l = annoyList(); battle.phase = 'ANNOY'; battle.annoyIndex = l.findIndex(a => a.id === peeveOf(battle.enemy)); battleConfirm(); });
    await drain(12); }
  await p.waitForTimeout(1200);
  ok('annoy storm-off', await p.evaluate(() => (player.stats.irkWins || 0) >= 1 && gameState !== 'BATTLE'));
  await p.evaluate(() => { if (gameState === 'LEARN') learnSkip(); });

  // 4. the shop opens from a touch and sells
  await p.evaluate(() => { px = 5; py = 2; hero.x = 220; hero.y = 100; player.gold = 500; attemptMove(0, -1); }); await p.waitForTimeout(700);
  ok('shop opens', await p.evaluate(() => gameState === 'SHOP'));
  await p.evaluate(() => buyItem('pill', 60));
  ok('shop sells', await p.evaluate(() => player.gold === 440));
  await p.evaluate(() => closeShop());

  // 5. every menu window opens and closes
  for (const w of ['status', 'inventory', 'journal', 'map', 'progress', 'achievements', 'settings']) { await p.evaluate(w => { openGameMenu(); launchGameMenu(w); }, w); await p.waitForTimeout(200); await p.evaluate(() => { pressB(); pressB(); }); await p.waitForTimeout(150); }
  ok('menus', await p.evaluate(() => gameState === 'OVERWORLD'));

  // 6. tower floor and daily challenge
  await p.evaluate(() => { player.story.day_done_1 = true; openTower(); towerStart(1); towerFight(); }); await p.waitForTimeout(2700); await drain(10);
  for (let i = 0; i < 14 && !(await p.evaluate(() => gameState === 'TOWER')); i++) {   // act only on the menu, and again if the blow missed
    await p.evaluate(() => { if (battle && battle.phase === 'MENU') { battle.enemy.hp = 1; battle.enemy.spd = 1; battle.phase = 'MOVES'; battle.moveIndex = 0; battleConfirm(); } }); await drain(6); }
  ok('tower floor', await p.evaluate(() => gameState === 'TOWER' && player.tower.best === 1));
  await p.evaluate(() => dailyFight()); await p.waitForTimeout(2700); await drain(10);
  await p.evaluate(() => { battle.enemy.hp = 0; winBattle(); });
  for (let i = 0; i < 12 && !(await p.evaluate(() => player.daily && player.daily.streak === 1)); i++) await drain(6);
  ok('daily challenge', await p.evaluate(() => player.daily && player.daily.streak === 1));
  await p.evaluate(() => { if (gameState === 'LEARN') learnSkip(); if (gameState === 'TOWER') closeTower(); });

  // 7. a boss fight renders; the film plays through; save and reload keep the level
  await place(); await p.evaluate(() => startEncounter('burnout')); await p.waitForTimeout(2800);
  ok('boss battle', await p.evaluate(() => gameState === 'BATTLE' && battle.enemy.boss));
  await p.evaluate(() => { battle = null; gameState = 'OVERWORLD'; playFilm(() => {}); });
  for (const t of [3, 15, 30, 37, 44, 50]) { await p.evaluate(t => { film.t = t; }, t); await p.waitForTimeout(200); }
  await p.evaluate(() => endFilm());
  const lv = await p.evaluate(() => { saveGame(); return player.level; });
  await p.evaluate(() => { continueGame(); }); await p.waitForTimeout(300);
  ok('save and load', await p.evaluate(lv => player.level === lv, lv));

  // 8. a transfer code carries the save across; a charm changes a rule; the town map draws
  const xf = await p.evaluate(async () => { dialogue = null; gameState = 'OVERWORLD'; player.gold = 4321; charmGive('needle'); player.charm = 'needle';
    const code = await saveCodeMake(); player.gold = 1; player.charm = null; const back = await saveCodeRead(code);
    let bad = false; try { await saveCodeRead('BOFFI1:abc'); } catch (e) { bad = true; }
    return code.startsWith('BOFFI') && back.gold === 4321 && back.charm === 'needle' && bad; });
  ok('transfer code', xf);
  await p.evaluate(() => { openGameMenu(); launchGameMenu('map'); }); await p.waitForTimeout(200);
  ok('town map', await p.evaluate(() => document.querySelectorAll('#townmap-body .tm-node').length >= 20));
  await p.evaluate(() => { pressB(); pressB(); });
  ok('side quests', await p.evaluate(() => Object.keys(QUESTS).length >= 12 && Object.values(QUESTS).every(q => { const [m, k] = q.giver.split(':'); return MAPS[+m].npc && MAPS[+m].npc[k]; })));

  // 9. a line types itself out: the first tap completes it, the next turns the page
  await place();
  ok('dialogue', await p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms));
    battle = null; cutscene = null; dialogue = null; gameState = 'OVERWORLD'; let done = 0;
    showDialogue('מוכר הפרחים: "' + 'כלנית אחת, ועוד אחת, ועוד אחת. '.repeat(12) + '"', () => done++); await wait(260);
    const named = dialogue.sp.who && dialogue.sp.who.name === 'מוכר הפרחים', pages = dialogue.pages.length, typing = dialogue.shown < dialogueLen(dialogue);
    let taps = 0; while (dialogue && taps < 30) { pressA(); taps++; await wait(30); }
    return named && pages > 1 && typing && taps >= pages && done === 1; }));

  // 10. the evening: paint with a finger, sign, and wake up on the next day with the picture kept
  const day = await p.evaluate(() => { dialogue = null; player.evening = true; endEvening(); return player.day; });
  for (let i = 0; i < 12 && !(await p.evaluate(() => gameState === 'STUDIO')); i++) { await p.evaluate(() => { if (cutscene) { cutscene.fade = 1; pressA(); } }); await p.waitForTimeout(150); }
  const box = await (await p.$('#studio-canvas')).boundingBox();
  await p.evaluate(() => { studioSet('size', 2); studioSet('col', 2); });
  await p.mouse.move(box.x + box.width * .2, box.y + box.height * .4); await p.mouse.down(); await p.mouse.move(box.x + box.width * .8, box.y + box.height * .6, { steps: 14 }); await p.mouse.up();
  await p.evaluate(() => studioDone());
  for (let i = 0; i < 30 && !(await p.evaluate(d => player.day === d + 1 && gameState === 'OVERWORLD', day)); i++) { await p.evaluate(() => { if (cutscene) { cutscene.fade = 1; pressA(); } else if (dialogue) pressA(); }); await p.waitForTimeout(150); }
  const eve = await p.evaluate(d => ({ day: player.day - d, kept: !!artData()[d], mood: player.mood, state: gameState }), day);
  ok('evening painting', eve.day === 1 && eve.kept && eve.mood, JSON.stringify(eve));

  // 11. the enemy shows its next move and keeps to it; a heavy blow can be guarded or broken; colours mix; the fight is graded
  const duel = await p.evaluate(() => {
    const run = n => { for (let i = 0; i < n && battle; i++) { stepBattle(40); if (battle && battle.phase === 'MSG' && battle.pendingCb && !battle.rewarded) battleConfirm(); } };
    const toMenu = () => { let g = 0; while (battle && battle.phase !== 'MENU' && g++ < 400) run(1); };
    const start = (key, moves) => { battle = null; cutscene = null; dialogue = null; transition = null; gameState = 'OVERWORLD'; player.timedHits = false; player.autoBattle = false;
      player.level = 15; player.maxHp = player.hp = 400; player.maxAp = player.ap = 200; player.moves = moves; moves.forEach(id => { if (player.pp) player.pp[id] = MOVES[id].pp; });
      startBattle(key, {}); toMenu(); battle.enemy.hp = battle.enemy.maxHp = 5000; };
    const rnd = Math.random, out = {};
    start('critic', ['punch', 'vigor', 'focus', 'calm']);
    // intent: what the card says is what happens, and looking does not change anything
    battle.enemy.gm = { turn: 3, stack: 1, countdown: 2 }; const before = JSON.stringify([battle.enemy.gm, player.ap, battle.enemy.defMod]); battle.peek = null; peekIntent(); out.peekPure = before === JSON.stringify([battle.enemy.gm, player.ap, battle.enemy.defMod]);
    battle.intent = { kind: 'charge' }; battle.peek = null; const card = intentInfo().text; doDefend(); toMenu(); out.charged = battle.enemy.charging && card === 'אוסף כוח' && intentInfo().hot === true;
    // guarding a heavy blow takes most of it away
    Math.random = () => .5; const shown = intentInfo().n; let hp = player.hp; doDefend(); toMenu(); const guarded = hp - player.hp; out.guard = guarded < shown * .5 && !battle.enemy.charging;
    // a super-effective hit breaks it, and the enemy loses the turn
    battle.enemy.charging = true; battle.intent = { kind: 'hit', power: HEAVY.power, heavy: true, name: 'x' }; battle.peek = null; hp = player.hp; battle.enemy.type = 'focus'; battle.brush = []; useTechnique('calm'); toMenu();
    out.broken = !battle.enemy.charging && player.hp >= hp && battle.book.broke >= 1;
    // colours: two make a mix, three different ones a rainbow
    battle.brush = ['vigor']; out.mix = mixPreview('focus').id === 'spark' && mixPreview('calm').id === 'bloom' && mixPreview('vigor') === null; battle.brush = ['vigor', 'focus']; out.rainbow = mixPreview('calm').id === 'rainbow' && brushTouch('calm').id === 'rainbow' && battle.brush.length === 0;
    // every technique has a picture, and every one lands
    out.art = Object.keys(MOVES).filter(id => MOVES[id].power && !MOVE_PIC[id]);
    battle.enemy.hp = 1; useTechnique('punch'); let g = 0; while (battle && !battle.result && g++ < 300) run(1); render(); out.grade = !!battle.result && 'SABC'.includes(battle.result.grade); Math.random = rnd;
    battle = null; gameState = 'OVERWORLD'; player.timedHits = true; return out; });
  ok('enemy intent', duel.peekPure && duel.charged, JSON.stringify(duel)); ok('heavy blow', duel.guard && duel.broken); ok('colour mixing', duel.mix && duel.rainbow); ok('technique art', duel.art.length === 0, duel.art.join()); ok('battle grade', duel.grade);

  ok('no page errors', errs.length === 0, errs.join(' | ').slice(0, 400));
  await b.close();
  const failed = checks.filter(c => !c[1]).length;
  console.log(failed ? failed + ' FAILED' : 'ALL ' + checks.length + ' PASSED');
  process.exit(failed ? 1 : 0);
})();

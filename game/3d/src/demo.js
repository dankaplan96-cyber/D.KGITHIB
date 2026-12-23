/* The sample: one street, one hero, real fights. Runs after the game's own script. */
(() => {
  window.__hero = () => hero;
  const $ = id => document.getElementById(id), gate = $('boot-gate'), txt = gate.querySelector('.gate-text');
  const css = document.createElement('style'); css.textContent = `#d3bar{position:fixed;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:120;display:flex;gap:6px;direction:rtl;opacity:.92}
#d3bar button{font:700 12px/1 "Rubik","Heebo",Arial,sans-serif;color:#fff6e2;background:rgba(12,18,32,.62);border:1px solid rgba(255,240,210,.35);border-radius:99px;padding:0 13px;min-height:34px;min-width:44px;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);cursor:pointer}#d3bar button:focus-visible{outline:2px solid #ffe28a}#d3bar.quiet{display:none}
#d3title{font:800 26px/1.2 "Rubik","Heebo",Arial,sans-serif;color:#fff1cf;margin-bottom:26px;text-align:center}#d3title small{display:block;font-size:13px;font-weight:500;opacity:.75;margin-top:6px}`; document.head.appendChild(css);
  const h = document.createElement('div'); h.id = 'd3title'; h.innerHTML = 'בופי מן בתלת ממד<small>דוגמה: רחוב אחד וקרבות אמיתיים</small>'; gate.insertBefore(h, gate.firstChild);
  let ready = false; txt.textContent = 'בונה את הרחוב…'; gate.onclick = gate.ontouchstart = null;
  function start() {
    gate.onclick = gate.ontouchstart = null; gate.style.transition = 'opacity .5s'; gate.style.opacity = '0'; setTimeout(() => gate.style.display = 'none', 520);
    const film0 = playFilm; window.playFilm = () => {}; newGame(); window.playFilm = film0; film = null; cutscene = null; dialogue = null; transition = null;
    player.story.prologue_done = true; ['seen_street', 'seen_transit'].forEach(f => flag(f)); player.level = 8; if (typeof statsForLevel === 'function') {} player.maxHp = Math.max(player.maxHp, 74); player.hp = player.maxHp; player.patk = Math.max(player.patk || 0, 15); player.atk = Math.max(player.atk || 0, 15);
    for (const id of ['punch', 'vigor', 'focus', 'calm']) if (MOVES[id] && !player.moves.some(m => (m.id || m) === id) && player.moves.length < 4) player.moves.push(id);
    currentMap = 1; px = 2; py = 5; player.map = 1; player.px = px; player.py = py; hero.x = px * TILE + 20; hero.y = py * TILE + 20; hero.facing = 'down'; updateQuestForMap(); updateHUD();
    for (const k in MAPS[1].doors) Object.assign(MAPS[1].doors[k], { minDay: 999, locked: 'בדוגמה הזאת בנוי רק הרחוב. מה שמעבר לו עדיין שטוח.' });
    setTimeout(() => showDialogue('זה הרחוב, הפעם עם נפח. ללכת, לדבר, לקנות אצל ניצן. בדשא מחכים קרבות.'), 700);
  }
  window.demoStart = start;
  window.demoReady = () => { ready = true; txt.textContent = 'הקש כדי להתחיל'; const go = e => { if (e && e.preventDefault) e.preventDefault(); start(); }; gate.onclick = go; gate.ontouchstart = go; };
  window.demoFail = () => { txt.textContent = 'המכשיר לא הצליח לפתוח תלת ממד. הקש כדי לראות את הרחוב הרגיל.'; gate.onclick = start; };
  const bar = document.createElement('div'); bar.id = 'd3bar'; bar.innerHTML = '<button id="d3fight">קרב</button><button id="d3dusk">ערב</button><button id="d3flat">דו ממד</button>'; document.body.appendChild(bar);
  const order = ['alarmClock', 'inbox', 'notification', 'trafficJam']; let n = 0;
  $('d3fight').onclick = () => { if (gameState !== 'OVERWORLD' || transition || dialogue || battle) return; player.hp = player.maxHp; const key = order[n++ % 4]; transition = { kind: 'battle', t: 0, dur: 820, at: .7, onEnd: () => startBattle(key) }; };
  $('d3dusk').onclick = e => { S3.duskTo = S3.duskTo ? 0 : 1; e.target.textContent = S3.duskTo ? 'יום' : 'ערב'; };
  $('d3flat').onclick = e => { S3.on = !S3.on; $('gl3d').style.visibility = S3.on ? '' : 'hidden'; layoutBattle(); e.target.textContent = S3.on ? 'דו ממד' : 'תלת ממד'; };
  setInterval(() => {
    bar.classList.toggle('quiet', gate.style.display !== 'none' || gameState !== 'OVERWORLD' || !!dialogue || !!transition || [...document.querySelectorAll('.panel,.modal')].some(e => e.offsetParent && getComputedStyle(e).display !== 'none'));
    if (gate.style.display === 'none' && gameState === 'OVERWORLD' && currentMap !== 1 && !transition && !cutscene) { currentMap = 1; px = 2; py = 5; hero.x = px * TILE + 20; hero.y = py * TILE + 20; player.map = 1; player.px = px; player.py = py; player.hp = player.maxHp; updateQuestForMap(); updateHUD(); }
  }, 150);
})();

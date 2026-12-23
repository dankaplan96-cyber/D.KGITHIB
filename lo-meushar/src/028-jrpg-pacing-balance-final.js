
/*
  JRPG Pacing Balance Pass — קצב מדוד ולא הצפת פרסים.
  עקרונות יישום:
  1. בהתחלה: למידה, לא חלוקת ציוד.
  2. תגמולים קטנים ומבוקרים; פרסים גדולים רק במיילסטונים.
  3. ציוד מתקדם מופיע בשוק מאוחר יותר, לא נזרק לשחקן אוטומטית.
  4. יכולות נפתחות דרך עץ ו-SP, לא כרשימה שמוצפת מוקדם מדי.
*/
(function(){
  if(window.__jrpgPacingBalanceApplied) return;
  window.__jrpgPacingBalanceApplied = true;

  const PACE = {
    xpNextBase: 90,
    xpScaleEarly: 0.55,
    xpScaleMid: 0.65,
    xpScaleLate: 0.78,
    crystalScaleEarly: 0.42,
    crystalScaleMid: 0.58,
    crystalScaleLate: 0.72,
    gearPriceMul: 2.15,
    gearPriceAdd: 12,
    gearLevelBump: 2
  };

  function lmLevel(){ try{return (G&&G.level)||1;}catch(e){return 1;} }
  function lmMode(){ try{return (G&&G.settings&&(G.settings.gameMode||G.gameMode))||"balanced";}catch(e){return "balanced";} }
  function lmDifficulty(){ try{return (G&&G.difficulty)||"normal";}catch(e){return "normal";} }
  function lmXpFactor(source){
    const lv=lmLevel();
    let f = lv<4 ? PACE.xpScaleEarly : lv<8 ? PACE.xpScaleMid : PACE.xpScaleLate;
    if(source==="boss") f += 0.12;
    if(source==="quest") f += 0.08;
    if(lmMode()==="story") f += 0.08;
    if(lmDifficulty()==="hard") f -= 0.05;
    return Math.max(0.45, Math.min(0.9, f));
  }
  function lmScaleXP(n, source){
    n = Math.max(0, Number(n)||0);
    if(!n) return 0;
    return Math.max(1, Math.round(n * lmXpFactor(source||"general")));
  }
  function lmCrystalFactor(){
    const lv=lmLevel();
    let f = lv<4 ? PACE.crystalScaleEarly : lv<8 ? PACE.crystalScaleMid : PACE.crystalScaleLate;
    if(lmMode()==="story") f += 0.08;
    if(lmDifficulty()==="hard") f -= 0.05;
    return Math.max(0.35, Math.min(0.85, f));
  }
  function lmScaleCrystals(n){
    n = Number(n)||0;
    if(n<=0) return n;
    return Math.max(1, Math.floor(n * lmCrystalFactor()));
  }
  function lmNormalizePacing(g){
    if(!g) return g;
    if(!g.pacing) g.pacing={};
    if(!g.pacing.blueprints) g.pacing.blueprints={};
    if(!g.pacing.majorQuestDone) g.pacing.majorQuestDone={};
    if(typeof g.xpNext!=="number" || g.xpNext < PACE.xpNextBase) g.xpNext = PACE.xpNextBase;
    if(typeof g.sp!=="number") g.sp=0;
    if(!g.settings) g.settings={};
    if(g.settings.paceRewards==null) g.settings.paceRewards="measured";
    return g;
  }

  // Gear catalogue pacing: higher level gates + prices, applied once at runtime.
  function lmApplyGearPacing(){
    try{
      if(typeof GEAR==="undefined" || window.__jrpgGearPaced) return;
      window.__jrpgGearPaced=true;
      const explicit={
        brush_pink:{reqLevel:1, price:0},
        marker_black:{reqLevel:4, price:48},
        scarf_vanish:{reqLevel:4, price:52},
        coat_alley:{reqLevel:4, price:56},
        bag_bezalel:{reqLevel:5, price:64},
        spray_cyan:{reqLevel:5, price:76},
        stencil_eye:{reqLevel:6, price:84},
        mirror_glue:{reqLevel:6, price:70},
        ring_dan:{reqLevel:7, price:110}
      };
      Object.keys(GEAR).forEach(id=>{
        const g=GEAR[id];
        if(!g || !g.vendor) return;
        if(explicit[id]){
          g.reqLevel=explicit[id].reqLevel;
          g.price=explicit[id].price;
        }else if((g.price||0)>0){
          g.reqLevel=Math.max(g.reqLevel||1, (g.reqLevel||1)+PACE.gearLevelBump);
          g.price=Math.max(g.price||0, Math.round((g.price||0)*PACE.gearPriceMul + PACE.gearPriceAdd));
        }
      });
    }catch(e){ console.warn("gear pacing skipped", e); }
  }

  lmApplyGearPacing();

  // freshState wrapper: new games start leaner.
  if(typeof freshState==="function" && !window.__freshStatePaced){
    window.__freshStatePaced=true;
    const rawFreshState = freshState;
    freshState = function(){
      const st = rawFreshState.apply(this, arguments);
      st.xpNext = PACE.xpNextBase;
      st.sp = 0;
      st.crystals = 2;
      st.pacing={blueprints:{}, majorQuestDone:{}, rewardPace:"measured"};
      if(st.settings) st.settings.paceRewards="measured";
      return st;
    };
  }

  if(typeof normalizeState==="function" && !window.__normalizePaced){
    window.__normalizePaced=true;
    const rawNormalize = normalizeState;
    normalizeState = function(g){
      const r = rawNormalize.apply(this, arguments);
      lmNormalizePacing(g);
      return r;
    };
  }

  const rawAddXP = (typeof addXP==="function") ? addXP : null;
  if(rawAddXP && !window.__addXPPaced){
    window.__addXPPaced=true;
    addXP = function(amount, reason){
      return rawAddXP.call(this, lmScaleXP(amount, "general"), reason);
    };
  }

  const rawCrystals = (typeof crystals==="function") ? crystals : null;
  if(rawCrystals && !window.__crystalsPaced){
    window.__crystalsPaced=true;
    crystals = function(n){
      return rawCrystals.call(this, lmScaleCrystals(n));
    };
  }

  // Quest completion: XP yes, SP only at meaningful milestones.
  if(typeof qDone==="function" && rawAddXP && !window.__qDonePaced){
    window.__qDonePaced=true;
    const majorSpQuests = new Set(["q_eyes","q_mirrors","q_parade","q_judge","q_fredroom","q_bridge","q_kibbutz","q_citywalk"]);
    qDone = function(id){
      if(!G || !G.quests) return;
      if(G.quests[id]==="done") return;
      lmNormalizePacing(G);
      G.quests[id]="done";
      const qName = (typeof QUESTS!=="undefined" && QUESTS[id] && QUESTS[id].name) ? QUESTS[id].name : id;
      const N57=window.LM57W; // 0.57: one note says it all, instead of four messages on top of each other
      if(!N57) toast("✅","משימה הושלמה: "+qName,"quest");
      if(typeof journal==="function") journal("הושלם: "+qName);
      const isMajor = majorSpQuests.has(id) || /^q_(parade|judge|bird|mother|leech|train|luna|shadow)/.test(id||"");
      const xp57=lmScaleXP(isMajor?34:18, "quest"); let sp57=false;
      rawAddXP.call(this, xp57, N57?"":"משימה הושלמה");
      const doneCount = Object.values(G.quests||{}).filter(v=>v==="done").length;
      const shouldGiveSP = isMajor || (doneCount>0 && doneCount%5===0);
      if(shouldGiveSP && !G.pacing.majorQuestDone[id]){
        G.pacing.majorQuestDone[id]=true;
        G.sp=(G.sp||0)+1;
        sp57=true; if(!N57) toast("🌟","קיבלתם נקודת יכולת");
      }
      if(N57) N57.stamp(qName,(xp57?"+"+xp57+" ניסיון":"")+(sp57?(xp57?" · ":"")+"נקודת יכולת חדשה":""));
      if(typeof resetTalkLoop==="function") resetTalkLoop();
      if(typeof autosave==="function") autosave();
      if(typeof refreshHUD==="function") refreshHUD();
    };
  }

  // Combat victory display should show the actual paced XP.
  if(typeof showVictoryScreen==="function" && !window.__victoryScreenPaced){
    window.__victoryScreenPaced=true;
    const rawShowVictoryScreen = showVictoryScreen;
    showVictoryScreen = function(peace, xp, summary, done){
      return rawShowVictoryScreen.call(this, peace, lmScaleXP(xp, "combat"), summary, done);
    };
  }

  // Combat XP grant: avoid double scaling and show the actual amount in log.
  if(typeof grantXP==="function" && rawAddXP && !window.__grantXPPaced){
    window.__grantXPPaced=true;
    grantXP = function(xp){
      const sxp = lmScaleXP(xp, "combat");
      if(typeof clog==="function") clog(`<span class='hl'>+${sxp} נסיון.</span>`);
      rawAddXP.call(this, sxp, "קרב");
    };
  }

  // Gear progression: equipment levels up slower.
  if(typeof addGearXP==="function" && !window.__gearXPPaced){
    window.__gearXPPaced=true;
    const rawAddGearXP = addGearXP;
    addGearXP = function(id, n){
      return rawAddGearXP.call(this, id, Math.max(1, Math.floor((Number(n)||0)*0.45)));
    };
  }

  // Bosses no longer throw gear at the player immediately; they unlock ideas/stock instead.
  if(typeof afterBoss==="function" && !window.__afterBossPaced){
    window.__afterBossPaced=true;
    const rawAfterBoss = afterBoss;
    afterBoss = function(b, peace){
      const realGrant = (typeof grantGear==="function") ? grantGear : null;
      if(realGrant){
        grantGear = function(id){
          if(id && id!=="brush_pink" && GEAR && GEAR[id]){
            lmNormalizePacing(G);
            G.pacing.blueprints[id]=true;
            if(!G.seenShopItems) G.seenShopItems={};
            G.seenShopItems[id]=false;
            toast("🧭","נפתח רעיון לציוד: "+GEAR[id].name+" — חפשו אותו בשוק בהמשך.","quest");
            if(typeof journal==="function") journal("רעיון לציוד נפתח: "+GEAR[id].name);
            return;
          }
          return realGrant.apply(this, arguments);
        };
      }
      try{ return rawAfterBoss.apply(this, arguments); }
      finally{ if(realGrant) grantGear = realGrant; }
    };
  }

  // New games: explicitly normalize after the existing wrappers run.
  if(typeof newGame==="function" && !window.__newGamePaced){
    window.__newGamePaced=true;
    const rawNewGame = newGame;
    newGame = function(){
      const r = rawNewGame.apply(this, arguments);
      if(G){
        lmNormalizePacing(G);
        G.sp = 0;
        G.crystals = Math.min(G.crystals||0, 2);
        G.xpNext = Math.max(G.xpNext||PACE.xpNextBase, PACE.xpNextBase);
        if(G.settings) G.settings.paceRewards="measured";
        if(typeof refreshHUD==="function") refreshHUD();
      }
      return r;
    };
  }

  // Add a small menu explanation for pacing so the player understands why rewards are slower.
  function lmPacingNote(){
    const body=document.getElementById("menu-body");
    return; // 0.39: this was a design note, not something players should read
    if(!body || body.querySelector(".lm-pacing-note")) return;
    const active=document.querySelector("#menu-tabs .tab-btn.on");
    const txt=(active&&active.textContent||"").trim();
    if(!(txt.includes("כישורים") || txt.includes("ציוד") || txt.includes("תיק"))) return;
    const note=document.createElement("div");
    note.className="lm-pacing-note card";
    note.innerHTML="<b>🧭 קצב התקדמות מדוד</b><br><small>ציוד, נקודות יכולת וגבישים מתקבלים במיילסטונים ולא אחרי כל פעולה. המטרה היא שכל פתיחה תרגיש משמעותית.</small>";
    body.insertBefore(note, body.children[1] || null);
  }
  if(!window.__renderMenuPacingNote){
    window.__renderMenuPacingNote=true;
    LM_AFTER_RENDER_MENU(function(){ setTimeout(lmPacingNote,0); });
  }

  const css=document.createElement("style");
  css.id="jrpg-pacing-balance-style";
  css.textContent=`
    .lm-pacing-note:not(:where(#combat-screen,#combat-screen *)){border-color:rgba(58,210,198,.45)!important;background:rgba(18,42,42,.28)!important;text-align:center;}
    .lm-pacing-note b:not(:where(#combat-screen,#combat-screen *)){color:var(--cyan)}
    .shop-item.locked:not(:where(#combat-screen,#combat-screen *)){opacity:.45;filter:saturate(.75)}
    .shop-item.locked small:not(:where(#combat-screen,#combat-screen *)){color:#d2b0b0!important}
  `;
  document.head.appendChild(css);

  // Apply to an already-created state if the player loaded before patch execution.
  try{ if(G) lmNormalizePacing(G); }catch(e){}
})();

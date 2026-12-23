
/* ==== combat.js ==== */
/* ============ OROLOGIA — קרב ============ */
"use strict";

const CB = window.CB = {
  foes:[], allies:[], turnOrder:[], turnIdx:0,
  boss:null, opts:null, understanding:0, undMax:100,
  parts:{}, questionIdx:0, phase:0,
  stolen:{}, // ally -> true (leech)
  buffs:{}, // key -> {turns,...}
  lastAllyAction:null,
  turretTurns:0, muralwTurns:0, wallst:false,
  ended:false, activeAlly:null, awaitTarget:null,
  moment:{}, // id -> 0..100 מד "רגע אמת"
};

/* ---------- רגע אמת (Moment of Truth) ---------- */
const MOMENTS = {
  eilam:{name:"אם ימחקו, אצייר שוב", icon:"🎨", line:"\"תמחקו כמה שתרצו. אני אצייר שוב. וזה מה שהורג אתכם.\"",
    fn:()=>{ aliveFoes().forEach(f=>dealToFoe(f, Math.round(charAtk("eilam")*2.4), "🎨 גל צבע ענק!")); addAnx(-25); }},
  dan:{name:"תנשום, אני פה", icon:"❤️", line:"\"תנשום. אני פה. אני לא הולך לשום מקום.\"",
    fn:()=>{ addAnx(-40); CB.frozen=false; CB.allies.forEach(a=>{ if(a.alive) G.hp[a.id]=Math.min(maxHP(a.id),(G.hp[a.id]||0)+Math.round(maxHP(a.id)*0.35)); spawnHealNumber&&spawnHealNumber({type:"ally",id:a.id},1); }); giveExtraTurn("eilam"); }},
  pablo:{name:"לא אני", icon:"🐈", line:"\"מה שקרה עכשיו — לא באשמתי. אבל זה היה מדהים.\"",
    fn:()=>{ const f=aliveFoes()[Math.floor(Math.random()*aliveFoes().length)]; if(f) dealToFoe(f, Math.round(charAtk("pablo")*2.6), "🐈 כאוס טהור!"); if(Math.random()<0.6){ addItem("pigment"); clog("🐈 פיץ הפיל משהו שימושי!"); } }},
  latifa:{name:"ידעתי", icon:"🐈‍⬛", line:"\"ידעתי. תמיד ידעתי. עכשיו גם אתם יודעים.\"",
    fn:()=>{ aliveFoes().forEach(f=>{ f.revealed=true; f.weak=true; }); if(CB.boss&&CB.boss.mask) CB.boss.mask=false; clog("🐈‍⬛ כל החולשות נחשפו!"); gainUnd(30); }},
  andy:{name:"מה הרגש האמיתי כאן?", icon:"🧠", line:"\"מה הרגש האמיתי מתחת לכל זה? בוא נראה יחד.\"",
    fn:()=>{ gainUnd(50); if(CB.boss){ CB.boss.weak=true; } clog("🧠 המנגנון הרגשי של האויב נחשף. הבנה +50."); }},
  shirley:{name:"אלה מטפלת בזה", icon:"☕", line:"\"מספיק. כולם. לנשום. אלה מטפלת בזה.\"",
    fn:()=>{ CB.foes.forEach(f=>{ if(f.alive) f.stunned=Math.max(f.stunned,1); }); addAnx(-20); clog("☕ אלה הרגיעה את כל הזירה. כל האויבים מבולבלים."); }},
};
function momentOf(id){ return CB.moment[id]||0; }
function addMoment(id, n){ if(!MOMENTS[id]) return; CB.moment[id]=clamp((CB.moment[id]||0)+n,0,100); }
function fillMoments(evt){
  // תנאי מילוי שונים לכל דמות (Art Core — רגע אמת טקטי)
  // evt: 'anxUp','hit','create','understand','drama','chaos','reveal','eilamHurt','freeze'
  CB.allies.forEach(a=>{ if(!a.alive) return;
    const id=a.id;
    let add=0;
    // אורי — מתמלא כשהוא יוצר, במיוחד בחרדה גבוהה
    if(evt==="create" && id==="eilam"){ add = G.anxiety>=50 ? 20 : 14; }
    if(evt==="anxUp" && id==="eilam"){ add=8; }
    // רון — מתמלא כשאורי נפגע/קופא/קרוב לקיפאון
    if(evt==="eilamHurt" && id==="dan"){ add=22; }
    if(evt==="freeze" && id==="dan"){ add=30; }
    if(evt==="anxUp" && id==="dan"){ add=12; }
    if(evt==="hit" && id==="dan"){ add=8; }
    // פיץ — כאוס, גניבה, אירוע אקראי
    if(evt==="chaos" && id==="pablo"){ add=18; }
    // ניקס — כשחולשה נחשפת או אויב מסתיר משהו
    if(evt==="reveal" && id==="latifa"){ add=22; }
    if(evt==="understand" && id==="latifa"){ add=10; }
    // אסף — כשבוחרים הבנה במקום תקיפה
    if(evt==="understand" && id==="andy"){ add=20; }
    // אלה — סטטוס דרמה פעיל
    if(evt==="drama" && id==="shirley"){ add=20; }
    if(add) addMoment(id, add);
  });
}
function useMoment(id){
  const m=MOMENTS[id]; if(!m || momentOf(id)<100) return;
  CB.moment[id]=0;
  clog(`<span class='emo'>✨ רגע אמת — ${esc(CHARS[id].name)}: ${esc(m.name)}</span>`);
  clog(`<span class='emo'>${esc(m.line)}</span>`);
  const aCard=$(`.ally-card[data-aid="${id}"]`);
  if(aCard && !G.settings.reduceMotion){ aCard.classList.add("moment-flash"); setTimeout(()=>aCard.classList.remove("moment-flash"),800); }
  if(typeof VFX!=="undefined") VFX.moment(m.name);
  playActionName && playActionName(aCard, m.icon+" "+m.name);
  try{ m.fn(); }catch(e){ console.error("moment err",e); }
  SFX.achv();
  renderCombat();
  endAllyAction();
}
function giveExtraTurn(id){ /* מכניס תור מיידי לדמות */ if(CB.turnOrder){ CB.turnOrder.splice(CB.turnIdx,0,{type:"ally",id,spd:99}); } }

/* ---------- התערבויות דרמטיות (זימונים מקומיים) ---------- */
const INTERVENTIONS = {
  shosh:{name:"דליה נכנסת לחדר", icon:"👑", cost:1, unlock:()=>hasFlag("met_shosh"),
    line:"\"מה אתם עושים לילד שלי?! ...אה, זה משחק? יופי. אבל בא לי לדבר על זה.\"",
    fn:()=>{ CB.foes.forEach(f=>{ if(f.alive) f.stunned=Math.max(f.stunned||0,1); }); clog("😵 כל האויבים מבולבלים מהדרמה — מאבדים תור!"); }},
  dan_stop:{name:"רון אומר די", icon:"✋", cost:1, unlock:()=>inParty("dan"),
    line:"\"די. כולם. תנשמו. כולל אתם, פקחים.\"",
    fn:()=>{ addAnx(-40); clog("😌 רון מבטל את הדרמה. ‑40 חרדה."); const e=CB.allies.find(a=>a.id==="eilam"); if(e) giveExtraTurn("eilam"); }},
  pablo_table:{name:"פיץ על השולחן", icon:"🐈", cost:1, unlock:()=>inParty("pablo"),
    line:"\"פיץ קופץ על שולחן הוועדה. משהו נופל. אולי זה היה חשוב.\"",
    fn:()=>{ const roll=Math.random(); if(roll<0.5){ aliveFoes().forEach(f=>dealToFoe(f, Math.round(charAtk("pablo")*1.8), "🐾 כאוס!")); } else { crystals(6); toast("🐈","פיץ הפיל גביש שימושי"); } }},
  piris_remembers:{name:"רוזה זוכרת", icon:"👵", cost:1, unlock:()=>hasFlag("met_piris"),
    line:"\"רגע... אני זוכרת אותך. אתה פחדת אז, וזה עבר. גם עכשיו זה יעבור.\"",
    fn:()=>{ if(CB.boss){ CB.boss.weak=true; gainUnd(30); } clog("👵 סוד עתיק נחשף — האויב נחשף לחלוטין."); }},
  cityhall_above:{name:"עיריית ירושלים של מעלה", icon:"📋", cost:1, unlock:()=>hasFlag("beat_malbin"),
    line:"\"גשם של טפסים יורד מהשמיים. אפילו הבירוקרטים לא עומדים בזה.\"",
    fn:()=>{ aliveFoes().forEach(f=>{ if(f.city||CB.boss&&CB.boss.city){ dealToFoe(f, Math.round((f.hp)*0.3), "📋 גשם טפסים!"); } else dealToFoe(f, 15, "📋 טופס פוגע"); }); }},
};
function interventionsAvailable(){
  if(!G.interventionUses) G.interventionUses = 2; // מוגבל בקרב
  return Object.keys(INTERVENTIONS).filter(k=>INTERVENTIONS[k].unlock());
}
function useIntervention(id){
  const iv=INTERVENTIONS[id]; if(!iv) return;
  if((CB.intervUsed||0) >= (2)){ toast("⏳","אפשר להשתמש בשתי התערבויות לקרב"); return; }
  CB.intervUsed=(CB.intervUsed||0)+1;
  clog(`<span class='emo'>🎭 התערבות דרמטית — ${esc(iv.name)}</span>`);
  clog(`<span class='emo'>${esc(iv.line)}</span>`);
  const stage=$("#combat-stage");
  if(stage && !G.settings.reduceMotion){ const f=el("div","fx-intervention",iv.icon); stage.appendChild(f); setTimeout(()=>f.remove(),1200); }
  try{ iv.fn(); }catch(e){ console.error("interv err",e); }
  SFX.achv(); renderCombat();
  const sm=$("#sub-menu"); if(sm) sm.classList.add("hidden");
  if(CB.activeAlly) showCommands(CB.activeAlly);
}

// קרב עם callback לניצחון (לאירועים חד-פעמיים שנעלמים)
function battleThen(foes, opts, onWin){
  opts = opts || {};
  opts.onWin = onWin;
  battle(foes, opts);
}
function battle(foes, opts){
  opts=opts||{};
  // מגן יציבות: אל תתחיל קרב בלי אויבים תקינים
  const valid = Array.isArray(foes) ? foes.filter(f=>f && typeof f.hp==="number" && f.hp>0) : [];
  if(!valid.length){
    console.error("battle() called with no valid foes", foes);
    if(typeof toast==="function") toast("⚠️","הקרב לא נטען כראוי. חוזרים לעיר.");
    if(typeof enterScene==="function" && G) enterScene(G.scene||"alley", true);
    return;
  }
  foes = valid;
  CB.epoch=(CB.epoch||0)+1;CB.phase='intro';CB._actionPending=false;
  if(G.settings.autosave)saveTo('auto');
  CB.onWin = opts.onWin || null;
  CB.foes = foes.map((f,i)=>Object.assign({},f,{_i:i, hpNow:f.hpNow!=null?f.hpNow:f.hp, alive:true, buffs:{}, revealed:false, weak:false, stunned:0, sleep:0}));
  // מסכה (Break): אויבים עם עומק מקבלים מד חשיפה — שבירתו הופכת אותם פגיעים
  CB.foes.forEach(f=>{
    const mm = f.boss ? 4 : (f.city||f.mech||(f.weakTo&&f.weakTo.length)) ? 2 : 0;
    f.maskMax=mm; f.mask=mm; f.maskBroken=false; f.maskTurns=0;
  });
  // עד 3 דמויות פעילות משתתפות בקרב (activeParty); השאר נמצאות מאחור כתמיכה
  // סנכרון בטיחות: אם G.party שונה ישירות (למשל דרך קוד ישן/בדיקות) בלי לעדכן activeParty/supportParty
  if(typeof syncPartyRoles==="function") syncPartyRoles(G);
  const activeIds = (G.activeParty && G.activeParty.length) ? G.activeParty.slice(0,3) : G.party.slice(0,3);
  CB.allies = activeIds.map(id=>({id, alive:(G.hp[id]||0)>0, shield:0, atkUp:0}));
  CB.allies.forEach(a=>{ if((G.hp[a.id]||0)<=0){ G.hp[a.id]=maxHP(a.id); a.alive=true; } });
  // דמויות תמיכה זמינות לקרב הזה (מאחור) — כל אחת יכולה לתת Assist חד-פעמי
  CB.support = (G.supportParty||[]).filter(id=>id!=="" && CHARS[id]);
  G.assistUsed={}; // איפוס Assist חד-פעמי לקרב חדש
  // מילוי נקודות כוח בתחילת קרב — כל קרב מתחילים עם כוח מלא
  if(typeof mpMax==="function"){ CB.allies.forEach(a=>{ if(a.id!=="eilam"){ if(!G.mp)G.mp={}; G.mp[a.id]=mpMax(a.id); } }); }
  CB.boss = opts.boss? CB.foes[0] : null;
  // חוקי בוסים + מטרת קרב (Battle Objective)
  CB.roundNum=0; CB.judgeCharge=0; CB.control=null; CB.controlBroken=false;
  if(opts.objective){ CB.objective=opts.objective; }
  else if(CB.boss && CB.boss.id==="malbin"){ CB.objective={type:"defeatAll", description:"מטרה: שרוד, דבר עם סיד — מוחק הצבע, או הבס אותו. בקרב הראשון לומדים רק דיבור / התקפה / הגנה."}; }
  else if(CB.boss && CB.boss.id==="shadow"){ CB.control=100; CB.objective={type:"reduceControl", target:0, description:"🖤 הורידו את השליטה שלו — עיגון, הבנה, אמת, יצירה"}; }
  else { CB.objective={type:"defeatAll", description:""}; }
  CB.opts=opts; CB.understanding=0; CB.parts={}; CB.questionIdx=0; CB.phase=1;
  CB.stolen={}; CB.buffs={}; CB.lastAllyAction=null; CB.turretTurns=0; CB.muralwTurns=0; CB.wallst=false; CB.protectEilam=0; CB.installations=[]; CB.assistUsed={}; CB.swapUsedRound=false; CB._weights={};
  CB.ended=false; CB._resultShown=false; CB.awaitTarget=null;
  // ניקוי שכבת אפקטים — למקרה שנשאר משהו מקרב קודם
  { const fl=$("#fx-layer"); if(fl) fl.innerHTML=""; }
  CB.moment={}; CB.allies.forEach(a=>CB.moment[a.id]=0);
  CB.intervUsed=0;
  // בונוס ציוד: הפחתת חרדה בתחילת קרב (צעיף/טבעת)
  const startAnxBonus = (typeof gearStat==="function")? gearStat("startAnx") : 0;
  if(startAnxBonus<0){ G.anxiety=clamp(G.anxiety+startAnxBonus,0,100); }
  // מחברת סקיצות: פתח ערך לכל אויב שנתקלים בו
  if(typeof unlockSketchEntry==="function"){ CB.foes.forEach(f=>{ if(f.id) unlockSketchEntry(f.id); }); }
  // בונוס נראות אמנותית: מחוז מלא (100%) נותן +2 פיגמנט בתחילת קרב
  if(typeof districtArtBonus==="function"){ const ab=districtArtBonus(G.scene); if(ab.startPigment){ G.pigment=clamp(G.pigment+ab.startPigment,0,G.pigMax); } }
  // סמל מחובר: "תראה, אני פה" — אורי מתחיל עם מגן רגשי
  if(typeof hasLink==="function" && hasLink("startShield")){ const e=CB.allies.find(a=>a.id==="eilam"); if(e){ e.shield=1; } }
  // חלקי בוס
  if(CB.boss && CB.boss.parts){ CB.boss.parts.forEach(p=>CB.parts[p.id]={fixed:false}); }
  // מנעולי "הדייר" — חשיפה אוטומטית
  if(hasSkill("n5")) CB.foes.forEach(f=>{ f.revealed=true; f.weak=true; });

  buildTurnOrder();
  show("combat-screen");
  $("#sub-menu").classList.add("hidden");
  clog("<span class='hl'>"+ (CB.boss? "⚔️ קרב בוס: "+CB.boss.name : "⚔️ קרב!") +"</span>", true);
  if(CB.boss && CB.boss.intro) clog("<span class='emo'>"+esc(CB.boss.intro)+"</span>");
  if(CB.boss && CB.boss.tutorial) clog("<span class='emo'>💡 טיפ: לא כל בוס מנצחים בכוח. בקרב הראשון יש שלוש פעולות בלבד: דיבור, התקפה והגנה. דיבור יכול לחשוף משהו, הגנה מפחיתה נזק, והתקפה בונה פיגמנט.</span>");
  renderCombat();
  presentBattleOpening();
}

function buildTurnOrder(){
  const units=[];
  CB.allies.filter(a=>a.alive).forEach(a=>units.push({type:"ally",id:a.id,spd:CHARS[a.id].spd}));
  CB.foes.filter(f=>f.alive).forEach(f=>units.push({type:"foe",i:f._i,spd:(f.spd||4)}));
  units.sort((a,b)=>b.spd-a.spd);
  // משקלי פעולה מהסיבוב הקודם: heavy דוחה את התור, fast מקדים
  if(CB._weights){
    for(const id in CB._weights){
      const w=CB._weights[id];
      const pos=units.findIndex(u=>u.type==="ally"&&u.id===id);
      if(pos<0) continue;
      const [u]=units.splice(pos,1);
      let np = w==="heavy" ? Math.min(units.length, pos+2)
             : w==="slow"  ? Math.min(units.length, pos+1)
             : w==="fast"  ? Math.max(0, pos-1) : pos;
      units.splice(np,0,u);
    }
    CB._weights={};
  }
  CB.turnOrder=units; CB.turnIdx=0;
}
// רישום משקל פעולה — משפיע על מיקום הדמות בסיבוב הבא
function noteTurnWeight(id, w){ if(!w||w==="normal") return; if(!CB._weights) CB._weights={}; CB._weights[id]=w; }
// משקל של יכולת: מוצהר או נגזר (once/כבד=heavy, anxdown קטן=fast)
function abilWeight(a){ if(!a) return "normal"; if(a.turnWeight) return a.turnWeight;
  if(a.once || a.target==="ae" || a.target==="aa" || a.target==="aae") return "heavy";
  if(a.kind==="heal" && (a.anxdown||0)>=12 && !a.once) return "fast";
  return "normal"; }
function weightLabel(w){ return {fast:"⚡ מהיר",normal:"◇ רגיל",slow:"◆ איטי",heavy:"⬛ כבד — דוחה את התור הבא"}[w]||"◇ רגיל"; }
function renderTurnQueue(){
  let bar=$("#turn-queue");
  if(!bar){ const tb=$("#turn-banner"); if(!tb) return; bar=el("div",null,""); bar.id="turn-queue"; tb.parentNode.insertBefore(bar, tb.nextSibling); }
  if(!CB.turnOrder||!CB.turnOrder.length){ bar.innerHTML=""; return; }
  let html='<span class="tq-label">תור:</span>';
  for(let k=0;k<CB.turnOrder.length && k<8;k++){
    const idx=(CB.turnIdx+k)%CB.turnOrder.length;
    const u=CB.turnOrder[idx];
    let icon="", alive=true;
    if(u.type==="ally"){ const a=CB.allies.find(x=>x.id===u.id); alive=a&&a.alive; icon=CHARS[u.id]?CHARS[u.id].face:"❓"; }
    else { const f=CB.foes[u.i]; alive=f&&f.alive; icon=f?f.icon:"❓"; }
    if(!alive) continue;
    html+=`<span class="tq-item${k===0?' now':''}">${icon}</span>`;
  }
  bar.innerHTML=html;
  if(typeof maybeTutorial==="function") maybeTutorial("timeline", true);
}

function renderCombat(){
  // תור פעולה — רצועה עליונה (מי הבא)
  renderTurnQueue();
  // מטרת קרב — שורה קטנה מתחת לציר התורות
  (function(){
    let ob=$("#battle-objective");
    const o=CB.objective;
    // חלק "מטרה בקרב": קרב פשוט מציג "נצח את האויבים"; קרב מיוחד מציג את מטרתו
    if(!ob){ const tq=$("#turn-queue")||$("#turn-banner"); if(tq){ ob=el("div",null,""); ob.id="battle-objective"; tq.parentNode.insertBefore(ob, tq.nextSibling); } }
    if(ob){
      let prog="";
      let desc;
      if(o && (o.type!=="defeatAll" || o.description)){
        desc=o.description||"";
        if(o.type==="restoreColor") prog=` · ${CB._creativeProg||0}/${o.target}`;
        else if(o.type==="reduceControl") prog=` · שליטה ${CB.control!=null?CB.control:100}/100`;
        else if(o.type==="surviveTurns") prog=` · סיבוב ${CB.roundNum||0}/${o.target}`;
      } else {
        // קרב רגיל — מטרה ברורה ופשוטה
        desc = CB.boss ? "נצח את "+esc(CB.boss.name) : "נצח את האויבים";
      }
      ob.innerHTML=`🎯 ${esc(desc)}${prog}`;
      // Display belongs to the combat layout, not this legacy objective writer.
      ob.style.removeProperty("display");
    }
  })();
  // אויבים
  const ez=$("#enemy-zone"); ez.innerHTML="";
  CB.foes.forEach(f=>{
    const card=el("div","enemy-card"+(CB.boss?" boss":"")+(f.alive?"":" dead")+(CB.awaitTarget&&f.alive?" targetable":""));
    card.dataset.i=f._i;
    const hpPct=Math.max(0,f.hpNow/f.hp*100);
    let intent = f.alive ? foeIntent(f) : null;
    if(intent && typeof maybeTutorial==="function") maybeTutorial("intent", true);
    // מצב טקטי: כוונות מוסתרות עד שחושפים (מסכה שבורה/נחשף = גלוי)
    const intentHidden = intent && G.difficulty==="hard" && !f.revealed && !f.maskBroken && !CB._seeAll;
    if(intentHidden) intent={icon:"❔", label:"כוונה מוסתרת — חשוף אותו"};
    // מד מסכה — נקודות קטנות
    const maskHtml = (f.alive && f.maskMax) ?
      (f.maskBroken ? `<div class="foe-mask broken">🎭 נחשף!</div>`
        : `<div class="foe-mask" title="מסכה — יכולות חשיפה שוברות אותה">🎭 ${"●".repeat(f.mask)}${"○".repeat(f.maskMax-f.mask)}</div>`) : "";
    // מד שליטה — לבוס הפנימי בלבד
    const ctrlHtml = (f.alive && f.id==="shadow" && CB.control!=null) ?
      `<div class="foe-mask" style="border-color:#9b7bd4;color:#c9b3f0" title="שליטה — עיגון, הבנה, אמת ויצירה מורידים אותה">🖤 שליטה ${CB.control}/100</div>` : "";
    // חולשה נחשפת רק אם נחשף/מוחלש
    const showWeak = f.alive && (f.revealed||f.weak||f._weakShown) && f.weakTo && f.weakTo.length;
    const weakHtml = showWeak ? `<div class="foe-weak" title="חלש מול ${f.weakTo.map(weakLabel).join(", ")}">🎯 חלש מול: ${f.weakTo.map(weakLabel).join(", ")}</div>` : "";
    // Tactical detail has one home: the existing on-demand battle journal.
    card.dataset.intel=maskHtml+ctrlHtml+weakHtml+
      (f.stunned>0?'<div>הלום</div>':'')+(f.sleep>0?'<div>ישן</div>':'')+(f.weak?'<div>מוחלש</div>':'')+
      (intent?'<div>כוונה: '+esc(intent.label)+'</div>':'');
    card.innerHTML=`
      <div class="ec-sprite">${f.icon}</div>
      <div class="ec-info">
        <div class="ec-top"><span class="ename">${esc(f.name)}</span></div>
        <div class="meter hp"><i style="width:${hpPct}%"></i><small>${Math.max(0,Math.ceil(f.hpNow))}/${f.hp}</small></div>
        ${window.LM50B&&f.alive?LM50B.cardInfo(f,intent):''}
      </div>`;
    if(CB.awaitTarget && f.alive){ card.classList.add("targetable"); tapBtn(card, ()=>pickTarget(f._i)); }
    ez.appendChild(card);
  });
  // מד הבנה + חלקי בוס
  let extra="";
  if(CB.boss && !CB.boss.final){
    extra+=`<div style="text-align:center;margin-top:6px"><small style="color:var(--cyan)">🔮 הבנה</small>
      <div class="meter und" style="width:min(320px,80vw);margin:4px auto"><i style="width:${CB.understanding}%"></i><small>${Math.round(CB.understanding)}%</small></div></div>`;
  }
  $("#boss-extra").innerHTML=extra;
  const pz=$("#boss-parts"); pz.innerHTML="";
  if(CB.boss && CB.boss.parts && !CB.boss.final){
    CB.boss.parts.forEach(p=>{
      const fixed=CB.parts[p.id].fixed;
      const b=el("button","part-btn"+(fixed?" fixed":""),`${p.icon} ${esc(p.name)}${fixed?" ✓":""}`);
      b.title=p.desc;
      if(!fixed) tapBtn(b, ()=>tryFixPart(p));
      pz.appendChild(b);
    });
  }
  // בני ברית
  const az=$("#party-zone"); az.innerHTML="";
  CB.allies.forEach(a=>{
    const hp=G.hp[a.id]||0, mx=maxHP(a.id);
    const mom=typeof momentOf==="function"?momentOf(a.id):0;
    const card=el("div","ally-card"+(a.alive?"":" down")+(CB.activeAlly===a.id?" active":"")+(mom>=100?" moment-ready":""));
    card.dataset.aid=a.id;
    // מד משאב: פיגמנט לאורי, כוח לשאר
    const isE=a.id==="eilam";
    const resNow=isE?G.pigment:(typeof mpOf==="function"?mpOf(a.id):0);
    const resMax=isE?G.pigMax:(typeof mpMax==="function"?mpMax(a.id):0);
    const resPct=resMax>0?Math.max(0,resNow/resMax*100):0;
    card.innerHTML=`<span class="face">${CHARS[a.id].face}</span>
      <div style="flex:1"><div class="nm">${esc(CHARS[a.id].name)}${a.shield?" 🛡️":""}${a.atkUp?" ⬆️":""}${CB.stolen[a.id]?" ❓":""}${isE?`<span class="nm-anx" title="חרדה — ${G.anxiety}">😰 <b>${G.anxiety}</b></span>`:""}</div>
      ${isE?`<div class="meter anx-mini" title="מד חרדה של אורי"><i style="width:${Math.min(100,G.anxiety)}%"></i></div>`:""}
      <div class="meter hp"><i style="width:${Math.max(0,hp/mx*100)}%"></i><small>${Math.max(0,Math.ceil(hp))}/${mx}</small></div>
      <div class="meter res ${isE?"pig":"mp"}" title="${isE?"פיגמנט — משאב האמנות":"כוח — משאב היכולות"}"><i style="width:${resPct}%"></i><small>${isE?"🎨":"💠"} ${resNow}/${resMax}</small></div>
      <div class="meter moment" title="רגע אמת"><i style="width:${mom}%"></i></div></div>`;
    az.appendChild(card);
  });
  // מד חרדה גלובלי
  $("#combat-anx>i").style.width=G.anxiety+"%";
  $("#combat-anx small").textContent="חרדה "+G.anxiety;
  const undmax=hasSkill("n2")?80:70;
  $("#anx-warning").classList.toggle("hot", G.anxiety>=71);
  // מיצבים פעילים — תצוגה
  let instEl=$("#active-installations");
  if(CB.installations && CB.installations.length){
    if(!instEl){ instEl=el("div","",""); instEl.id="active-installations"; const stage=$("#combat-stage"); if(stage) stage.insertBefore(instEl, stage.firstChild); }
    instEl.innerHTML=CB.installations.map(i=>{ const I=INSTALLATIONS[i.id]; return I?`<span class="inst-chip">${I.icon} ${esc(I.name)} · ${i.turnsLeft}⏳</span>`:""; }).join("");
    instEl.style.display="flex";
  } else if(instEl){ instEl.style.display="none"; }
  refreshHUD();
}

function clog(html, clear){
  const box=$("#combat-log"); if(clear) box.innerHTML="";
  box.appendChild(el("p",null,html)); box.scrollTop=box.scrollHeight;
}
function banner(txt, cb){
  const b=$("#turn-banner"); if(b){ b.textContent=txt; b.classList.add("show");
    const t=G.settings.battleFast?350:700;
    setTimeout(()=>{ b.classList.remove("show"); }, t); }
  if(cb) setTimeout(cb, 50);
}
function floatDmg(target, txt, color){
  const sel = target.type==="foe" ? `.enemy-card[data-i="${target.i}"] .ec-sprite` : null;
  const anchor = sel? $(sel) : $("#party-zone");
  if(!anchor) return;
  const r=anchor.getBoundingClientRect(), stage=$("#combat-stage").getBoundingClientRect();
  const f=el("div","dmg-float",txt); f.style.color=color||"#ff6b6b";
  f.style.left=(r.left-stage.left+r.width/2-10)+"px"; f.style.top=(r.top-stage.top)+"px";
  $("#combat-stage").appendChild(f); setTimeout(()=>f.remove(),950);
}
function shakeFoe(i){ const c=$(`.enemy-card[data-i="${i}"]`); if(c){c.classList.add("shake"); setTimeout(()=>c.classList.remove("shake"),360);} }

/* ============ מערכת אפקטים לקרב מבוים ============ */
const FXTIME = ()=> G.settings.reduceMotion?0.35 : (G.settings.battleFast?0.55:1);
// קצב קרב: מכפיל שהות בין פעולות. מתון=1.4, רגיל=1, מהיר=0.5
function battlePace(){ const s=G.settings.battleSpeed||(G.settings.battleFast?"fast":"normal"); return s==="relaxed"?1.4 : s==="fast"?0.5 : 1; }
function fxLayer(){ return $("#fx-layer"); }

/* ---------- רמז קרב עדין — פעם אחת לכל סוג ---------- */
function combatHint(id, text){
  if(!G.combatHintsSeen) G.combatHintsSeen={};
  if(G.combatHintsSeen[id]) return;
  // רק במצב סיפור, או אחרי שהשחקן ספג פגיעה — לא לשחק במקומו
  if(G.difficulty!=="story" && !CB._tookDamage) return;
  G.combatHintsSeen[id]=true;
  clog(`<span class='hl'>${esc(text)}</span>`);
}

/* ---------- VFX: מנהל אפקטים מרכזי (מכבד reduce-motion) ---------- */
const VFX = {
  _rm(){ return G.settings && G.settings.reduceMotion; },
  _el(cls, x, y, life){ const l=fxLayer(); if(!l) return null; const e=document.createElement("div"); e.className=cls; if(x!=null)e.style.left=x+"px"; if(y!=null)e.style.top=y+"px"; l.appendChild(e); setTimeout(()=>e.remove(), life||600); return e; },
  _center(target){ if(!target||typeof target.getBoundingClientRect!=="function") return null; const st=$("#combat-stage"); const sr=st&&st.getBoundingClientRect?st.getBoundingClientRect():{left:0,top:0}; const r=target.getBoundingClientRect(); return {x:r.left-sr.left+r.width/2, y:r.top-sr.top+r.height/2}; },
  hit(target, color){ try{ if(typeof playShake==="function") playShake(target); const c=this._center(target); if(c && !this._rm()) this._el("vfx-flash", c.x-24, c.y-24, 350); }catch(e){} SFX?.hit?.(); },
  heal(target){ try{ const c=this._center(target); if(c) this._el("vfx-heal", c.x-20, c.y-20, 700); }catch(e){} SFX?.heal?.(); },
  shield(target){ try{ const c=this._center(target); if(c) this._el("vfx-shield", c.x-26, c.y-26, 700); }catch(e){} },
  paint(target, color){ try{ if(this._rm()) return; const c=this._center(target); if(c){ const e=this._el("vfx-paint", c.x-30, c.y-30, 600); if(e&&color) e.style.background=`radial-gradient(circle, ${color}, transparent 70%)`; } }catch(e){} },
  breakMask(target){ try{ const c=this._center(target); if(c) this._el("vfx-crack", c.x-28, c.y-28, this._rm()?400:800); }catch(e){} SFX?.achv?.(); },
  anchor(target){ try{ const c=this._center(target); if(c) this._el("vfx-anchor", c.x-22, c.y-22, 700); }catch(e){} },
  chaos(target){ try{ if(this._rm()) return; const c=this._center(target); if(c){ this._el("vfx-chaos", c.x-16, c.y-24, 600); } }catch(e){} },
  combo(name){ try{ const l=fxLayer(); if(!l) return; const e=document.createElement("div"); e.className="vfx-combo-banner"; e.textContent="🤝 "+(name||"קומבו"); l.appendChild(e); setTimeout(()=>e.remove(), this._rm()?900:1200); }catch(e){} SFX?.achv?.(); },
  moment(name){ try{ const l=fxLayer(); if(!l) return; const e=document.createElement("div"); e.className="vfx-moment-banner"+(this._rm()?" rm":""); e.textContent="✊ "+(name||"רגע אמת"); l.appendChild(e); setTimeout(()=>e.remove(), this._rm()?1100:1600); }catch(e){} SFX?.emo?.(); },
  bossPhase(){ try{ const l=fxLayer(); if(!l) return; const e=document.createElement("div"); e.className="vfx-boss-phase"; e.textContent="⚠️ הבוס משנה גישה"; l.appendChild(e); setTimeout(()=>e.remove(), 1400); }catch(e){} },
};

function cardOf(target){
  if(target && target.type==="foe") return $(`.enemy-card[data-i="${target.i}"]`);
  if(target && target.type==="ally") return $(`.ally-card[data-aid="${target.id}"]`);
  return null;
}
function centerIn(elm, stageRect){ if(!elm||typeof elm.getBoundingClientRect!=="function"||!stageRect) return {x:0,y:0,w:0,h:0}; const r=elm.getBoundingClientRect(); return {x:r.left-stageRect.left+r.width/2, y:r.top-stageRect.top+r.height/2, w:r.width, h:r.height}; }

// מספר נזק/ריפוי צף
function spawnDamageNumber(target, amount, type){
  const card=cardOf(target); const stage=$("#combat-stage"); if(!card||!stage) return;
  const sr=stage.getBoundingClientRect(); const c=centerIn(card, sr);
  const f=el("div","dmg-float", (type==="heal"?"+":"−")+Math.abs(amount));
  f.style.color = type==="heal"?"#7bd77b" : type==="crit"?"#ffd166" : "#ff6b6b";
  if(type==="crit") f.style.fontSize="34px";
  f.style.left=(c.x-10)+"px"; f.style.top=(c.y-c.h/2)+"px";
  stage.appendChild(f); setTimeout(()=>f.remove(),950);
}
function spawnHealNumber(target, amount){ spawnDamageNumber(target, amount, "heal"); }
function spawnStatusIcon(target, icon){
  const card=cardOf(target); const stage=$("#combat-stage"); if(!card||!stage) return;
  const sr=stage.getBoundingClientRect(); const c=centerIn(card, sr);
  const f=el("div","fx-burst", icon); f.style.left=(c.x-16)+"px"; f.style.top=(c.y-24)+"px";
  fxLayer().appendChild(f); setTimeout(()=>f.remove(),500);
}
function playHitFlash(target){ const card=cardOf(target); if(!card) return; card.classList.add("is-hit"); setTimeout(()=>card.classList.remove("is-hit"), 360); }
function playShake(target){ if(document.body.classList.contains("no-shake")) return; playHitFlash(target); }
// קליע/אפקט נשלח מדמות ליעד
function spawnProjectile(fromCard, toCard, glyph, color){
  const stage=$("#combat-stage"); if(!stage||!fromCard||!toCard) return Promise.resolve();
  if(G.settings.reduceMotion){ return Promise.resolve(); }
  const sr=stage.getBoundingClientRect(); const a=centerIn(fromCard,sr), b=centerIn(toCard,sr);
  const p=el("div","fx-proj", glyph); if(color) p.style.color=color;
  p.style.left=a.x+"px"; p.style.top=a.y+"px";
  fxLayer().appendChild(p);
  const dur=Math.round(360*FXTIME());
  if(typeof p.animate!=="function"){ setTimeout(()=>p.remove(), dur); return Promise.resolve(); }
  return new Promise(res=>{
    p.animate([{transform:"translate(0,0) scale(.7)",opacity:.4},{transform:`translate(${b.x-a.x}px,${b.y-a.y}px) scale(1.1)`,opacity:1}],
      {duration:dur, easing:"cubic-bezier(.4,.1,.3,1)"}).onfinish=()=>{ p.remove(); res(); };
    setTimeout(res, dur+40);
  });
}
function playActionName(actorCard, name){
  const stage=$("#combat-stage"); if(!stage||!actorCard) return;
  const sr=stage.getBoundingClientRect(); const c=centerIn(actorCard,sr);
  const f=el("div","fx-action-name", esc(name)); f.style.left=(c.x-40)+"px"; f.style.top=(c.y-c.h/2-14)+"px";
  fxLayer().appendChild(f); setTimeout(()=>f.remove(),1000);
}
function burstAt(target, glyph){
  const card=cardOf(target); const stage=$("#combat-stage"); if(!card||!stage) return;
  const sr=stage.getBoundingClientRect(); const c=centerIn(card,sr);
  const f=el("div","fx-burst", glyph); f.style.left=(c.x-18)+"px"; f.style.top=(c.y-18)+"px";
  fxLayer().appendChild(f); setTimeout(()=>f.remove(),500);
}
function playAnxietyPulse(){ const w=$("#anx-warning"); if(w){ w.classList.add("pulse"); setTimeout(()=>w.classList.remove("pulse"),500);} }
function playUnderstandingEffect(target){ burstAt(target||{type:"foe",i:(CB.boss?CB.boss._i:0)}, "🔮"); }
function playCityHallStamp(target){ burstAt(target, "🚫"); }

// סגנון אפקט לפי דמות תוקפת (Step 6)
const ATTACK_STYLE = {
  eilam:{glyph:"🖌️", color:"#ff4fa3", burst:"🎨", cast:false},
  dan:{glyph:"💬", color:"#ff6b6b", burst:"🫧", cast:true},
  pablo:{glyph:"🐾", color:"#ffd166", burst:"💥", cast:false},
  latifa:{glyph:"👁️", color:"#b28dff", burst:"🌑", cast:true},
  andy:{glyph:"❓", color:"#7fb3d5", burst:"💭", cast:true},
  nora:{glyph:"🔧", color:"#3ad2c6", burst:"⚙️", cast:false},
  miko:{glyph:"🕯️", color:"#9be15d", burst:"✨", cast:true},
  yechiel:{glyph:"📜", color:"#c99a4b", burst:"🎵", cast:true},
};
function styleFor(id){ return ATTACK_STYLE[id]||{glyph:"✦",color:"#fff",burst:"✦",cast:false}; }

// כוריאוגרפיית התקפה מלאה של בן ברית (Step 5)
async function animateAllyAttack(allyId, target, actionName, isAbility){
  const st=styleFor(allyId);
  const aCard=$(`.ally-card[data-aid="${allyId}"]`);
  const tCard=cardOf(target);
  if(G.settings.reduceMotion || !aCard){ if(actionName&&aCard) playActionName(aCard, actionName); return; }
  const T=FXTIME();
  // 1-2. הדגשה + שם פעולה
  if(actionName) playActionName(aCard, actionName);
  await wait(120*T);
  // 3. wind-up / cast
  aCard.classList.add(st.cast?"is-casting":"is-attacking");
  await wait((st.cast?260:200)*T);
  // 4. קליע ליעד
  if(tCard){ await spawnProjectile(aCard, tCard, st.glyph, st.color); }
  // 5. פגיעה
  if(target){ playShake(target); burstAt(target, st.burst); }
  await wait(120*T);
  // 7. חזרה
  aCard.classList.remove("is-attacking","is-casting");
  await wait(140*T);
}
function wait(ms){ return new Promise(r=>setTimeout(r, Math.max(0,ms))); }


/* ---------- מהלך תורות ---------- */
/* מגן קרב-תקוע: מתקן מצב בסיסי שבור בלי לקרוס */
function validateCombatState(){ return repairCombatState(); } // כינוי תואם-פרומפט
function repairCombatState(){
  try{
    if(!CB || CB.ended) return false;
    if(CB.foes && CB.foes.length && !CB.foes.some(f=>f.alive)){ if(!CB.ended){ CB.ended=true; battleLater(()=>victory(false),1000); } return true; }
    if(!CB.turnOrder || !CB.turnOrder.length){ buildTurnOrder(); }
    if(CB.awaitTarget && !aliveFoes().length && typeof cancelTarget==="function"){ cancelTarget(); }
  }catch(e){}
  return false;
}
// מטרת קרב — טקסט קצר בבאנר העליון (מקוצר אם ארוך מדי)
function setBattleObjective(text){
  const el=$("#battle-objective"); if(!el) return;
  if(!text){ el.classList.add("hidden"); return; }
  let t=String(text); if(t.length>70) t=t.slice(0,67)+"…";
  el.textContent=t; el.classList.remove("hidden");
}

function nextTurn(first){
  if(CB.phase==='intro')return;
  if(CB.ended) return;
  if(checkEnd()) return;
  if(typeof repairCombatState==="function" && repairCombatState()) return;
  if(!first) CB.turnIdx++;
  if(CB.turnIdx>=CB.turnOrder.length){ endRound(); buildTurnOrder(); }
  const u=CB.turnOrder[CB.turnIdx];
  if(!u){ return nextTurn(); }
  if(u.type==="ally"){
    const a=CB.allies.find(x=>x.id===u.id);
    if(!a||!a.alive) return nextTurn();
    CB.activeAlly=u.id; CB.phase='choice'; lockInput(false); beginTurnBeat(u); renderCombat();
    banner(CHARS[u.id].face+" "+CHARS[u.id].name);
    if(typeof setBattleObjective==="function") setBattleObjective("תור "+CHARS[u.id].name+" — בחר פעולה");
    showCommands(u.id);
  } else {
    const f=CB.foes[u.i];
    if(!f||!f.alive) return nextTurn();
    CB.activeAlly=null; CB.phase='enemy';lockInput(true);beginTurnBeat(u);
    if(typeof setBattleObjective==="function") setBattleObjective(esc(f.name)+" מתכונן לפעולה…");
    $("#sub-menu").classList.add("hidden"); // תפריט לא נשאר פתוח בתור אויב
    if(CB.awaitTarget && typeof cancelTarget==="function") cancelTarget();
    renderCombat();
    battleLater(()=>foeTurn(f), Math.round(950*battlePace()));
  }
}
function endRound(){
  CB.swapUsedRound=false; // החלפה חינמית אחת מתאפסת כל סיבוב
  CB.roundNum=(CB.roundNum||0)+1;
  if(typeof endRoundAssists==="function") endRoundAssists();
  // ⚖️ השופט: כל 3 סיבובים מכין "צו סגירה" — מכה כפולה, אלא אם מבטלים
  if(CB.boss && CB.boss.id==="judge" && CB.boss.alive && !CB.judgeCharge && CB.roundNum%3===0){
    CB.judgeCharge=1;
    CB.boss._intent={icon:"🟥", label:"צו סגירה בעוד תור! (רון: נו באמת / שברו מסכה)"};
    clog(`<span class='anxc'>🟥 ${esc(CB.boss.name)} מרים חותמת ענק. צו סגירה נטען...</span>`);
    // רמז עדין — פעם אחת, רק אם רון בקבוצה
    if(inParty("dan")) combatHint("judge_charge","💡 רמז: רון יכול לבטל את הצו עם \"נו באמת\".");
    if(typeof VFX!=="undefined") VFX.bossPhase();
  }
  // 🪣 סיד — מוחק הצבע: מוחק מיצבים ושכבות צבע
  if(CB.boss && CB.boss.id==="malbin" && CB.boss.alive){
    if(CB.installations && CB.installations.length && Math.random()<0.4){
      const rm=CB.installations.splice(rnd(CB.installations.length),1)[0];
      if(rm && INSTALLATIONS[rm.id]) clog(`<span class='anxc'>🪣 סיד — מוחק הצבע מחק את ${esc(INSTALLATIONS[rm.id].name)}. "נקי יותר ככה."</span>`);
    } else if((CB._creativeProg||0)>0 && (CB._creativeProg||0)<3 && Math.random()<0.25){
      CB._creativeProg--;
      clog(`<span class='anxc'>🪣 סיד — מוחק הצבע העביר רולר על שכבת צבע (${CB._creativeProg}/3). אורי: "אז נצייר שוב."</span>`);
    }
  }
  // מיצבי אמנות פעילים — אפקט לכל תור
  if(CB.installations && CB.installations.length){
    CB.installations.forEach(inst=>{
      if(inst.turnsLeft>0 && INSTALLATIONS[inst.id]){
        const msg=INSTALLATIONS[inst.id].onRound(CB);
        if(msg) clog(`<span class='emo'>${msg}</span>`);
        inst.turnsLeft--;
      }
    });
    // הסר מיצבים שנגמרו
    const expired=CB.installations.filter(i=>i.turnsLeft<=0);
    expired.forEach(i=>{ if(INSTALLATIONS[i.id]) clog(`${INSTALLATIONS[i.id].icon} ${INSTALLATIONS[i.id].name} התפוגג.`); });
    CB.installations=CB.installations.filter(i=>i.turnsLeft>0);
    renderCombat();
  }
  // צריח של תמר
  if(CB.turretTurns>0){
    const t=aliveFoes()[0];
    if(t){ dealToFoe(t, Math.round(charAtk("nora")*0.7), "🤖 הצריח יורה!"); }
    CB.turretTurns--;
  }
  // דעיכת סטאן/שינה
  CB.foes.forEach(f=>{ if(f.stunned>0)f.stunned--; if(f.sleep>0)f.sleep--;
    // מסכה שבורה — נגמרת אחרי 2 תורות וחוזרת למלוא
    if(f.maskBroken && f.alive){ f.maskTurns--; if(f.maskTurns<=0){ f.maskBroken=false; f.mask=f.maskMax; clog(`🎭 ${esc(f.name)} מתעשת — המסכה חוזרת.`); } }
  });
  if(CB.muralwTurns>0) CB.muralwTurns--;
  // בוס שמרפא (גברת קיטור וצינורות פתוחים)
  if(CB.boss && CB.boss.heals && CB.boss.alive){
    const openPipes=CB.boss.parts.filter(p=>!CB.parts[p.id].fixed).length;
    if(openPipes>0){
      const h=CB.boss.heals; CB.boss.hpNow=Math.min(CB.boss.hp,CB.boss.hpNow+h);
      clog(`<span class='anxc'>${CB.boss.icon} ${esc(CB.boss.name)} מתרפאת דרך ${openPipes} צינורות שקט (+${h}).</span>`);
    }
  }
}

/* ---------- פקודות שחקן ---------- */
/* ---------- Assist: דמות תמיכה נותנת עזרה חד-פעמית בלי לקחת תור ---------- */
function assistAvailable(){
  return (CB.support||[]).filter(id=>SUPPORT_ASSISTS[id] && !G.assistUsed[id]);
}
function useAssist(id){
  const a=SUPPORT_ASSISTS[id]; if(!a || G.assistUsed[id]) return false;
  G.assistUsed[id]=true;
  const c=CHARS[id];
  if(a.anxdown) addAnx(-a.anxdown);
  if(a.reveal==="all") aliveFoes().forEach(f=>f.revealed=true);
  else if(a.reveal){ const f=aliveFoes()[0]; if(f) f.revealed=true; }
  if(a.weaken){ const alive=aliveFoes(); const f=alive[rnd(alive.length)]; if(f) f.weak=true; }
  if(a.atkupAll) CB.allies.forEach(al=>{ if(al.alive) al.atkUp=(al.atkUp||0)+1; });
  clog(`<span class="emo">${a.icon} ${esc(c.name)} (מהצד): ${esc(a.name)} — ${esc(a.desc)}</span>`);
  if(typeof showActionBanner==="function") showActionBanner(c.name+" (תמיכה)", a);
  renderCombat(); SFX.heal();
  return true;
}
function showAssist(callerId){
  const avail=assistAvailable();
  if(!avail.length){ toast("🧠","אין כרגע Assist זמין"); return; }
  const sm=$("#sub-menu"); sm.classList.remove("hidden"); sm.innerHTML="";
  sm.appendChild(el("h3",null,"🧠 תמיכה מאחור — Assist חד-פעמי"));
  avail.forEach(id=>{
    const a=SUPPORT_ASSISTS[id], c=CHARS[id];
    const item=el("div","sub-item",`<b>${a.icon} ${esc(c.name)}: ${esc(a.name)}</b><br><small style="color:var(--paper-dim)">${esc(a.desc)}</small>`);
    tapBtn(item, ()=>{ sm.classList.add("hidden"); useAssist(id); showCommands(callerId); });
    sm.appendChild(item);
  });
  const back=el("button","pill","↩️ חזרה");
  tapBtn(back, ()=>{ sm.classList.add("hidden"); showCommands(callerId); });
  sm.appendChild(back);
}
function showCommands(id){
  if(CB.ended) return;
  if(typeof hideActionPreview==="function") hideActionPreview(); // נקה תצוגה מקדימה בחזרה לתפריט
  const menu=$("#combat-menu"); menu.innerHTML="";
  $("#sub-menu").classList.add("hidden");
  const cmds=[];
  const isEilam=id==="eilam";
  // דגלי פתיחה הדרגתית — חוק הזהב: הקרב הראשון מלמד רק 3 פעולות
  const creationOpen = (G.eyesPlaced||0)>=2 || G.quests?.q_eyes==="done" || hasFlag("feat_creation"); // יצירה נפתחת רק אחרי שהשחקן כבר הבין את העיניים
  const supportOpen  = creationOpen && (Object.keys(G.bosses||{}).length>=2 || hasFlag("feat_support")); // תמיכה — רק אחרי שני רגעי התקדמות, לא מיד אחרי בוס ראשון
  const advancedOpen = supportOpen && (G.level>=6 || hasFlag("feat_advanced")); // קומבו/רגע/מיצב — שלב אמצע המשחק

  // ── 3 פעולות הליבה — תמיד זמינות ──
  // דיבור: פעולה מרכזית מההתחלה (לא רק מול בוס) — מלמד שהמשחק הוא לא רק "להרביץ"
  cmds.push({t:"💬 דיבור", corePreview:"talk", fn:()=>doTalk(id)});
  cmds.push({t:"⚔️ התקפה", corePreview:"attack", fn:()=>chooseFoeThen(t=>doBasicAtk(id,t))});
  cmds.push({t:"🛡️ הגנה", corePreview:"defend", fn:()=>doDefend(id)});

  // ── יצירה — כפתור אחד מאוחד (במקום "יכולות"+"סמלים" הכפולים) ──
  if(creationOpen){
    cmds.push({t:"🎨 יצירה", cls:"creative", fn:()=>showAbilities(id)});
    // פתרון יצירתי מול בוס — נכנס תחת אותו רעיון של "יצירה", אך כפעולה ייעודית לבוס
    if(isEilam && CB.boss && !CB.boss.final && CB.boss.creative && CB.boss.creative.reqLevel<=G.level){
      cmds.push({t:"✨ פתרון יצירתי", cls:"creative", fn:()=>tryCreativeSolution(id)});
    }
    // מיצבי אמנות — חלק ממשפחת היצירה, נפתח בשלב המתקדם
    if(isEilam && advancedOpen && typeof INSTALLATIONS!=="undefined"){
      const avail=Object.keys(INSTALLATIONS).filter(iid=>INSTALLATIONS[iid].reqLevel<=G.level);
      if(avail.length) cmds.push({t:"🖼️ מיצב", cls:"install", fn:()=>showInstallations(id)});
    }
  }

  // ── תמיכה מאחור: Assist חד-פעמי (נפתח בשלב הביניים) ──
  if(supportOpen && assistAvailable().length) cmds.push({t:"🧠 תמיכה", fn:()=>showAssist(id)});

  const itemsOpen = hasFlag("feat_items") || (G.level>=5 && Object.keys(G.bosses||{}).length>=2);
  if(itemsOpen) cmds.push({t:"🎒 פריט", fn:()=>showItems(id)});

  // החלפת דמויות: זמין אם יש ספסל (אורי לא מתחלף). חינם פעם בסיבוב.
  if(id!=="eilam" && G.bench && G.bench.some(b=>CHARS[b])){
    cmds.push({t:"🔄 החלפה", fn:()=>showSwap(id)});
  }

  // ── מערכות מתקדמות — נפתחות רק אחרי שהשחקן מבין את הבסיס ──
  if(advancedOpen){
    const combos=availableCombos();
    if(combos.length) cmds.push({t:"🤝 קומבו", cls:"combo", fn:()=>showCombos()});
  }

  // רגע אמת — מופיע בולט כשהמד מלא (גם הוא חלק מהשלב המתקדם)
  if(advancedOpen && typeof MOMENTS!=="undefined" && MOMENTS[id] && momentOf(id)>=100){
    cmds.push({t:MOMENTS[id].icon+" רגע אמת!", cls:"moment", fn:()=>useMoment(id)});
  }
  // התערבות דרמטית — מערכת מתקדמת, נפתחת עם שאר המערכות המתקדמות
  if(advancedOpen && typeof interventionsAvailable==="function"){
    const ivs=interventionsAvailable();
    if(ivs.length && (CB.intervUsed||0)<2){
      cmds.push({t:"🎭 התערבות", cls:"interv", fn:()=>showInterventions()});
    }
  }
  // הסברים קצרים לכל כפתור (tooltip) — חלק 4: מה כל פעולה עושה
  const tips={
    "💬 דיבור":"האויב אומר משהו, ואתם בוחרים איך לענות. תשובה נכונה מקרבת לסיום בשלום",
    "⚔️ התקפה":"פגיעה פשוטה וברורה. מחזירה קצת צבע לידיים.",
    "🛡️ הגנה":"עוצר רגע, נושם, ומקטין את הפגיעה הבאה.",
    "🎨 יצירה":"היכולות והסמלים של הדמות (עולים משאב)",
    "✨ פתרון יצירתי":"הדרך השלישית לנצח בוס — דרך אמנות",
    "🖼️ מיצב":"יצירה שנשארת בזירה ומשפיעה לאורך הקרב",
    "🧠 תמיכה":"Assist חד-פעמי מדמות שמאחור",
    "🎒 פריט":"השתמש בפריט מהתיק",
    "🔄 החלפה":"החלף עם דמות מהספסל",
    "🤝 קומבו":"פעולה משולבת של שתי דמויות",
    "🎭 התערבות":"רגע דרמטי — משנה את מהלך הקרב"
  };
  cmds.forEach(c=>{
    const b=el("button","cmd-btn"+(c.cls?" "+c.cls:""),c.t);
    const baseTip = tips[c.t]||"";
    if(c.tip||baseTip) b.title=c.tip||baseTip;
    // תצוגה מקדימה בפאנל הקבוע — גם לפעולות הליבה (דיבור/התקפה/הגנה), כפי שההנחיה דורשת
    if(c.corePreview && typeof showCorePreview==="function"){
      const showPv=()=>showCorePreview(id, c.corePreview);
      b.addEventListener("mouseenter", showPv);
      b.addEventListener("focus", showPv);
      b.addEventListener("mouseleave", ()=>{ if(typeof hideActionPreview==="function") hideActionPreview(); });
    }
    tapBtn(b, ()=>{SFX.click(); c.fn();});
    menu.appendChild(b);
  });
}
// תצוגה מקדימה לפעולות הליבה — טקסט קבוע וברור (חלק 4: מה יקרה לפני הלחיצה)
function showCorePreview(actorId, kind){
  const p=$("#action-preview"); if(!p) return;
  const foe=aliveFoes()[0];
  const foeName=foe?foe.name:"האויב";
  let title="", lines=[];
  if(kind==="talk"){
    title="💬 דיבור" + (foe?" → "+foeName:"");
    lines=["האויב אומר משהו, ואתם בוחרים איך לענות","תשובה נכונה חושפת חולשה ומקרבת לסיום בשלום"];
  } else if(kind==="attack"){
    title="⚔️ התקפה" + (foe?" → "+foeName:"");
    const est=foe?Math.round((typeof charAtk==="function"?charAtk(actorId):10)*(foe.revealed||foe.maskBroken?1.4:1)):null;
    lines=["נזק קטן ובטוח"+(est?" (~"+est+")":""),"עלות: אין · מחזיר קצת צבע/כוח"];
  } else if(kind==="defend"){
    title="🛡️ הגנה";
    lines=["מפחית נזק בתור הבא","חרדה יורדת קצת. התור הבא פחות מפחיד."];
  }
  p.innerHTML=`<div class="ap-title">${esc(title)}</div>`+
    `<div class="ap-lines">${lines.map(l=>`<span class="pv-line">${esc(l)}</span>`).join("")}</div>`;
  p.classList.remove("hidden");
}
function showInterventions(){
  const ivs=interventionsAvailable();
  const items=ivs.map(k=>({label:`${INTERVENTIONS[k].icon} ${esc(INTERVENTIONS[k].name)}`, sub:esc(INTERVENTIONS[k].line).slice(0,60)+"…", fn:()=>useIntervention(k)}));
  // subMenu owns the single back control.
  subMenu(items);
}

function subMenu(items, backFn){
  const sm=$("#sub-menu"); sm.innerHTML=""; sm.classList.remove("hidden");
  items.forEach(it=>{
    const b=el("button","sub-item"+(it.hot?" ":""),
      `<span class="si-main">${it.label}</span>${it.right?`<small class="si-right">${it.right}</small>`:""}${it.sub?`<small class="si-sub">${it.sub}</small>`:""}`);
    b.disabled=!!it.disabled;
    // תצוגה מקדימה בפאנל הקבוע כשמרחפים/מתמקדים ביכולת
    if(it.preview && typeof showActionPreview==="function"){
      const showPv=()=>showActionPreview(CB.activeAlly, it.preview.a, it.preview.target);
      b.addEventListener("mouseenter", showPv);
      b.addEventListener("focus", showPv);
    }
    tapBtn(b, ()=>{SFX.click(); sm.classList.add("hidden"); if(typeof hideActionPreview==="function") hideActionPreview(); it.fn();});
    sm.appendChild(b);
  });
  const back=el("button","sub-item","<span>↩︎ חזרה</span>");
  tapBtn(back, ()=>{SFX.click(); sm.classList.add("hidden"); if(typeof hideActionPreview==="function") hideActionPreview(); (backFn||(()=>showCommands(CB.activeAlly)))();});
  sm.appendChild(back);
}

function showInstallations(id){
  const items=Object.keys(INSTALLATIONS).filter(iid=>INSTALLATIONS[iid].reqLevel<=G.level).map(iid=>{
    const inst=INSTALLATIONS[iid];
    const active=CB.installations.some(x=>x.id===iid);
    const dis = active || G.pigment < inst.pig;
    let why = active?"כבר פעיל":(G.pigment<inst.pig?"צריך "+inst.pig+" פיגמנט":"");
    return { label:`${inst.icon} ${esc(inst.name)}`,
      right: dis?("🔒 "+why):(inst.pig+" פיגמנט · "+inst.turns+" תורות"),
      sub: esc(inst.desc),
      disabled:dis, fn:()=>placeInstallation(id, iid) };
  });
  subMenu(items);
}
function placeInstallation(id, iid){
  const inst=INSTALLATIONS[iid]; if(!inst) return;
  if(G.pigment < inst.pig){ toast("🎨","אין מספיק פיגמנט"); return; }
  G.pigment -= inst.pig;
  CB.installations.push({id:iid, turnsLeft:inst.turns});
  clog(`<span class='emo'>🖼️ אורי מציב: ${esc(inst.name)}. היצירה נשארת בזירה.</span>`);
  SFX.emo();
  if(typeof maybeTutorial==="function") maybeTutorial("installation");
  CB.lastAllyAction={id,a:{kind:"install",id:iid,name:inst.name}};
  renderCombat(); endAllyAction();
}

/* ---------- החלפת דמויות בקרב ---------- */
function showSwap(outId){
  const items=(G.bench||[]).filter(b=>CHARS[b]).map(bid=>{
    const freeNow=!CB.swapUsedRound;
    return { label:`${CHARS[bid].face} ${esc(CHARS[bid].name)}`,
      right: freeNow?"חינם (פעם בסיבוב)":"עולה תור",
      sub: esc(CHARS[bid].tag||""),
      fn:()=>doSwap(outId,bid) };
  });
  if(!items.length){ toast("🪑","הספסל ריק"); showCommands(outId); return; }
  subMenu(items, ()=>showCommands(outId));
}
function doSwap(outId, inId){
  if(outId==="eilam" || !CHARS[inId]) return;
  // עדכון הרכב/ספסל — בלי כפילויות
  G.party=G.party.map(p=>p===outId?inId:p);
  if(G.activeParty) G.activeParty=G.activeParty.map(p=>p===outId?inId:p); // שמירת מיקום בהרכב הפעיל
  if(G.supportParty) G.supportParty=G.supportParty.filter(p=>p!==inId);
  G.bench=(G.bench||[]).filter(b=>b!==inId); if(!G.bench.includes(outId)) G.bench.push(outId);
  if(!G.hp[inId]||G.hp[inId]<=0) G.hp[inId]=Math.round(maxHP(inId)*0.6); // נכנס עם כוחות סבירים
  // עדכון CB.allies באותו אינדקס (שומר מיקום), ותור באותו slot
  const ai=CB.allies.findIndex(a=>a.id===outId);
  if(ai>=0){ const old=CB.allies[ai]; CB.allies[ai]={id:inId, alive:(G.hp[inId]>0), shield:0, moment:old.moment||0}; }
  if(CB.moment && CB.moment[outId]!=null && CB.moment[inId]==null) CB.moment[inId]=0;
  CB.turnOrder.forEach(u=>{ if(u.type==="ally"&&u.id===outId) u.id=inId; });
  // מילוי כוח לדמות הנכנסת
  if(typeof mpMax==="function" && G.mp) G.mp[inId]=mpMax(inId);
  clog(`<span class='emo'>🔄 ${esc(CHARS[outId].name)} ⇄ ${esc(CHARS[inId].name)} — "תורך."</span>`);
  if(typeof maybeTutorial==="function") maybeTutorial("swap");
  SFX.click(); renderCombat();
  if(!CB.swapUsedRound){
    CB.swapUsedRound=true;
    // חינם: הדמות הנכנסת מקבלת את התור הנוכחי
    CB.activeAlly=inId; banner(CHARS[inId].face+" "+CHARS[inId].name); showCommands(inId);
  } else {
    endAllyAction(); // החלפה נוספת עולה את התור
  }
}

function showAbilities(id, symbolsOnly){
  if(typeof maybeTutorial==="function") maybeTutorial("mp"); // הסבר חד-פעמי על כוח/פיגמנט
  const c=CHARS[id];
  let abil=c.abil.filter(a=>a.lvl<=G.level && isAbilKnown(a));
  if(id==="eilam" && symbolsOnly) abil=abil.filter(a=>a.name.includes("סמל")||a.id==="line"||a.id==="spray"||a.id==="muralw"||a.id==="vein");
  const undmax=hasSkill("n2")?80:70;
  const items=abil.map(a=>{
    let dis=false, why="";
    if(a.pig!=null && a.pig<0 && G.pigment < -a.pig){ dis=true; why="פיגמנט"; }
    if(a.mp && typeof mpOf==="function" && mpOf(id) < a.mp){ dis=true; why="אין מספיק כוח"; }
    if(a.req==="anx31" && G.anxiety<31){ dis=true; why="דרוש חרדה 31+"; }
    if(a.req==="anx71" && G.anxiety<71){ dis=true; why="דרוש חרדה 71+"; }
    if(a.once && G.onceUsed[id+"_"+a.id]){ dis=true; why="פעם בקרב"; }
    const cost = a.mp ? (a.mp+" 💠 כוח") : a.pig? (a.pig>0?`+${a.pig} פיגמנט`:`${-a.pig} פיגמנט`) : (a.und?`${a.und} הבנה`:"חינם");
    // אייקון סוג אפקט — כדי שברור מה היכולת עושה
    const typeIcon = a.kind==="atk"?"⚔️": a.kind==="heal"?"❤️": a.kind==="buff"?"🛡️": a.kind==="debuff"?"💔": a.anxdown?"😌": a.und?"💬":"✨";
    // רמז יעילות מול משטח (Art Core) — ליכולות אמנות של אורי
    let effHint="";
    if(id==="eilam" && typeof abilArtTag==="function"){
      const tag=abilArtTag(a.id);
      const surf={eye:"פחים, שלטים, שיפוט", spray:"בטון, סיד עירוני", stencil:"מתכת, סימון", mirror:"ביקורת, חרדה", stamp:"טפסים, פקחים"}[tag];
      if(surf) effHint=" · 🎯 "+surf;
    }
    // Preview מלא: נזק משוער, אפקטים, משקל תור
    const pv = (typeof getActionPreview==="function") ? getActionPreview(id, a, aliveFoes()[0]) : {lines:[]};
    return {label:`${a.icon} ${esc(a.name)} ${typeIcon}`,
      right:(dis?"🔒 "+why:cost),
      sub:esc(a.desc)+effHint+"<br><span class='pv-line'>"+pv.lines.map(esc).join(" · ")+"</span>",
      preview:{a:a, target:aliveFoes()[0]},
      disabled:dis, fn:()=>useAbility(id,a)};
  });
  subMenu(items);
}
function useAbility(id, a){
  const needTarget = ["e"].includes(a.target);
  if(needTarget){ chooseFoeThen(t=>execAbility(id,a,t)); }
  else if(a.target==="a"){ chooseAllyThen(t=>execAbility(id,a,t)); }
  else execAbility(id,a,null);
}

function execAbility(id, a, target){
  // באנר פעולה מרכזי — מודיע בבירור מה הדמות עושה
  if(typeof showActionBanner==="function") showActionBanner(CHARS[id].name, a);
  // אנימציה ויזואלית של הפעולה
  playAllyAttackFx(id, target?{type:"foe",i:target._i}:{type:"foe",i:(aliveFoes()[0]||{})._i}, a.name);
  if(a.anxdown) playAnxietyPulse();
  if(id==="eilam" && a.name && a.name.includes("סמל") && typeof W3!=="undefined" && W3.symbolFx){
    const col={"eye":0x45dccf,"key":0xffd670,"cat":0xbb98ff,"heart":0xff5cad,"gear":0xd8a84e,"muralw":0xa6e86a}[a.id]||0xff5cad;
    W3.symbolFx(col);
  }
  if(typeof lungeAlly==="function" && W3&&W3.mode==="combat" && a.kind==="atk") lungeAlly(id);
  if(a.pig){ G.pigment=clamp(G.pigment+(a.pig>0?a.pig:a.pig),0,G.pigMax); if(a.pig>0&&hasSkill("p2")&&a.id==="line")G.pigment=clamp(G.pigment+1,0,G.pigMax); }
  if(a.mp && typeof addMP==="function"){ addMP(id, -a.mp); } // ניכוי נקודות כוח
  if(typeof noteTurnWeight==="function") noteTurnWeight(id, abilWeight(a)); // משקל תור — heavy דוחה, fast מקדים
  // 🐈 כאוס עם ביטחון עצמי: לפעמים (לא תמיד!) הציר משתבש — אבל ברוב המקרים המהירות הגבוהה שלו קובעת כרגיל
  if(id==="pablo" && a.kind==="atk" && typeof noteTurnWeight==="function" && Math.random()<0.3){
    const cw=["fast","heavy"][rnd(2)];
    noteTurnWeight(id, cw);
    clog(`🐈 הציר השתבש קצת. פיץ נראה מרוצה מעצמו.`);
  }
  // הבוס הפנימי: עיגון/הבנה/אמת/יצירה מורידים שליטה
  if(CB.control!=null && CB.boss && CB.boss.id==="shadow" && CB.boss.alive && typeof reduceControl==="function"){
    let dc=0;
    if(a.und) dc+=a.und;
    if(a.anxdown) dc+=Math.round(a.anxdown/2);
    if(id==="eilam" && a.pig && a.pig<0) dc+=6; // יוצר למרות הפחד
    if(a.eff==="reveal") dc+=8; // אמת
    if(dc>0) reduceControl(dc);
  }
  if(a.anx){ addAnx(a.anx); }
  if(a.anxdown){ addAnx(-a.anxdown); }
  if(a.once) G.onceUsed[id+"_"+a.id]=true;
  const name=CHARS[id].name;
  switch(a.kind){
    case "atk": {
      let pow=a.pow;
      // בונוסים
      if(id==="eilam" && hasSkill("p1")) pow*=1.15;
      if(id==="eilam" && hasSkill("p5") && a.name.includes("סמל")) pow*=1.3;
      if(id==="eilam" && hasSkill("n4") && G.anxiety>=71) pow*=1.15;
      if(a.target==="ae"||a.target==="aae"){
        aliveFoes().forEach(f=>dealToFoe(f, abilDmg(id,pow,f), `${a.icon} ${esc(name)}: ${esc(a.name)}!`));
      } else {
        const f=target||aliveFoes()[0]; if(f) dealToFoe(f, abilDmg(id,pow,f), `${a.icon} ${esc(name)}: ${esc(a.name)}!`);
        // הפלת חפצים של פיץ: משהו כבד נופל על המסכה
        if(f && a.id==="drop" && typeof hitMask==="function") hitMask(f,1,"משהו נפל");
      }
      break;
    }
    case "heal": {
      let t=target||CB.allies.find(x=>x.alive);
      // הגנה: אם היעד אינו בן ברית תקין, בחר בן ברית חי
      if(!t || !t.id || !CHARS[t.id] || !CB.allies.find(x=>x.id===t.id)) t=CB.allies.find(x=>x.alive);
      if(!t){ endAllyAction(); return; }
      let amt=Math.round(maxHP(t.id)*0.35*a.pow);
      if(hasSkill("r1")) amt=Math.round(amt*1.3);
      G.hp[t.id]=Math.min(maxHP(t.id),(G.hp[t.id]||0)+amt);
      clog(`<span class='heal'>${a.icon} ${esc(name)}: ${esc(a.name)} — +${amt} ל${esc(CHARS[t.id].name)}.</span>`);
      spawnHealNumber({type:"ally",id:t.id}, amt); SFX.heal();
      if(a.anxdown){ addAnx(-a.anxdown); clog(`<span class='emo'>😌 החרדה של אורי יורדת (‑${a.anxdown}).</span>`); }
      if(hasSkill("r4")) clog(`<span class='emo'>צבעי המקור מנקים דיבאפים.</span>`);
      break;
    }
    case "buff": {
      applyBuff(id,a,target);
      break;
    }
    case "debuff": {
      const f=target||aliveFoes()[0]; if(f) applyDebuff(id,a,f);
      break;
    }
    case "special": {
      specialAbility(id,a,target);
      break;
    }
  }
  CB.lastAllyAction={id,a,target};
  renderCombat();
  if(a.eff==="haste" && a.target==="a"){ /* תור נוסף מטופל בהפעלה */ }
  endAllyAction();
}
// תגיות אמנות של יכולת — לצורך חולשות משטח
function abilArtTag(id){
  const map={ eye:"eye", spray:"spray", line:"spray", stencil:"stencil", muralw:"spray",
    mirror:"mirror", stamp:"stamp", vein:"spray", secondlayer:"spray" };
  return map[id]||null;
}
// בונוס חולשת משטח: אם ליכולת יש תגית שהאויב חלש מפניה
function surfaceBonus(abilId, foe){
  if(!foe || !foe.weakTo || !foe.weakTo.length) return 1;
  const tag=abilArtTag(abilId);
  if(tag && foe.weakTo.includes(tag)){
    if(!foe._weakShown){ foe._weakShown=true; clog(`<span class='emo'>🎯 חולשה נחשפה: ${weakLabel(tag)}!</span>`); }
    return 1.6;
  }
  return 1;
}
function weakLabel(tag){ return {eye:"עין",spray:"ספריי",stencil:"סטנסיל",mirror:"מראה",stamp:"חותמת",understanding:"הבנה",talk:"דיבור",boundary:"גבולות"}[tag]||tag; }

function abilDmg(id,pow,foe){
  let base=charAtk(id)*pow;
  if(foe.mech && id==="nora") base*=2;
  if(foe.mech && ["scream","recital","poem","ode"].includes((CB.lastAllyAction||{}).a?.id)) base*=1.4;
  if(foe.revealed||foe.weak) base*=1.3;
  if(foe.maskBroken) base*=1.5; // מסכה שבורה: פגיע במיוחד
  // בונוסי ציוד: כלי אמנות מגבירים נזק של אורי
  if(id==="eilam" && typeof gearStat==="function"){ base*=(1+gearStat("artDmg")+gearStat("aoe")*0.5); }
  // סגנון אמנות פעיל (גרפיטי ורוד = נזק צבע +25%)
  if(id==="eilam" && typeof styleDmgMul==="function"){ base*=styleDmgMul(); }
  // סמלים מחוברים
  if(typeof hasLink==="function"){
    if(foe.city && hasLink("antiCity")) base*=1.25;
    if((foe.revealed||foe.weak) && hasLink("truthDmg")) base*=1.15;
    if(id==="eilam" && hasLink("aoePlus")) base*=1.1;
  }
  // בונוס חולשת משטח לפי היכולת האחרונה
  const lastAbil=(CB.lastAllyAction||{}).a?.id;
  if(lastAbil){ base*=surfaceBonus(lastAbil, foe); }
  let diff = G.difficulty==="hard"?0.85:G.difficulty==="story"?1.6:1;
  if(isPabloChaosMode()) diff = 0.75+Math.random()*0.7; // כאוס: לפעמים חלש, לפעמים אדיר
  return Math.max(1,Math.round(base*diff*(0.9+Math.random()*0.25)));
}
function dealToFoe(f, dmg, label){
  if(!f.alive) return;
  if(window.LM50B) dmg=LM50B.onHit(f,dmg);
  const before=f.alive;
  f.hpNow-=dmg; if(f.hpNow<=0){ f.hpNow=0; f.alive=false; }
  clog(`${label} <span class='dmg'>−${dmg}</span>`);
  // הבוס הפנימי: כל עוד הוא שולט, תקיפה לבד מזינה אותו (חרדה +2)
  if(f.id==="shadow" && CB.control!=null && CB.control>50 && !CB.controlBroken && dmg>0 && f.alive){
    if(typeof addAnx==="function") addAnx(2);
  }
  spawnDamageNumber({type:"foe",i:f._i}, dmg, dmg>=40?"crit":"dmg");
  if(typeof floatDmg3D==="function" && f._mesh) floatDmg3D(f._mesh, "−"+dmg, dmg>=40?"#ffd166":"#ff6b6b");
  playShake({type:"foe",i:f._i}); SFX.hit();
  renderCombat();
  if(before && !f.alive){ const c=$(`.enemy-card[data-i="${f._i}"]`); if(c) c.classList.add("is-ko"); }
}
function applyBuff(id,a,target){
  const name=CHARS[id].name;
  // הגנה: לבאפים שמכוונים לבן ברית, ודא שהיעד תקין
  if(["shield","atkup","haste"].includes(a.eff)){
    if(!target || !target.id || !CB.allies.find(x=>x.id===target.id)) target=CB.allies.find(x=>x.alive&&x.id!==id)||CB.allies.find(x=>x.alive);
    if(!target){ return; }
  }
  switch(a.eff){
    case "shield": { const t=target||CB.allies.find(x=>x.alive); t.shield=1; clog(`${a.icon} ${esc(name)}: ${esc(a.name)} — ${esc(CHARS[t.id].name)} מוגן.`); break; }
    case "atkup": { const t=target||CB.allies.find(x=>x.alive); t.atkUp=2; clog(`${a.icon} ${esc(name)}: ${esc(a.name)} — ${esc(CHARS[t.id].name)} מחוזק.`); break; }
    case "haste": { const t=target||CB.allies.find(x=>x.alive&&x.id!==id);
      if(t){ clog(`${a.icon} ${esc(name)}: ${esc(a.name)} — ${esc(CHARS[t.id].name)} מקבל תור נוסף!`); }
      break; }
    case "taunt": { CB.allies.find(x=>x.id===id).taunt=2; CB.allies.find(x=>x.id===id).shield=1; clog(`${a.icon} ${esc(name)}: כל תשומת הלב עליו. וגם הגנה. הוא נראה מצוין.`); break; }
    case "muralw": { CB.muralwTurns=3; CB.allies.forEach(x=>x.atkUp=Math.max(x.atkUp,3)); clog(`<span class='emo'>${a.icon} מורל מלחמה! כל הקבוצה נלחמת מתוך הציור: +הגנה +נזק, 3 סיבובים.</span>`); SFX.emo(); break; }
    case "wallst": { CB.wallst=true; CB.allies.forEach(x=>x.shield=Math.max(x.shield,1)); clog(`${a.icon} ${esc(name)}: מחסום קיטור מגן על כולם.`); break; }
    case "calmall": { addAnx(-20); CB.allies.forEach(x=>x.shield=Math.max(x.shield,1)); clog(`<span class='emo'>${a.icon} ${esc(name)}: שמיכת חלום. ‑20 חרדה, מגן רגשי לכולם.</span>`); break; }
    case "turret": { CB.turretTurns=3; clog(`${a.icon} ${esc(name)}: צריח צב פרוס — יורה 3 סיבובים.`); break; }
    case "protect": { CB.protectEilam=2; const d=CB.allies.find(x=>x.id==="dan"); clog(`<span class='emo'>${a.icon} ${esc(name)}: "אני פה. תעשה את הדבר שלך." אורי מוגן רגשית.</span>`); if(typeof bond==="function") bond("dan"); break; }
  }
}
function applyDebuff(id,a,f){
  const name=CHARS[id].name;
  switch(a.eff){
    case "reveal": f.revealed=true; f.weak=true; clog(`${a.icon} ${esc(name)}: ${esc(a.name)} — חולשת ${esc(f.name)} נחשפת!`); gainUnd(6); if(typeof fillMoments==="function") fillMoments("reveal"); if(typeof hitMask==="function") hitMask(f,2,a.name); break;
    case "stun": if(f.mech||Math.random()<0.7){ f.stunned=2; clog(`${a.icon} ${esc(name)}: ${esc(f.name)} כלוא/משותק!`);} else clog(`${a.icon} ${esc(name)}: ${esc(f.name)} התנגד.`); break;
    case "stun2": f.stunned=3; clog(`${a.icon} ${esc(name)}: ${esc(f.name)} לא יכול לסיים אף פעולה — הבית לא נגמר.`); break;
    case "weaken": f.atkDown=2; clog(`${a.icon} ${esc(name)}: התקפת ${esc(f.name)} נחלשת.`);
      // נו באמת מול בירוקרטיה: מסכה -1 + ביטול "צו סגירה" אם נטען
      if(a.id==="nubaemet" && (f.city||f.boss)){ if(typeof hitMask==="function") hitMask(f,1,"נו באמת");
        if(CB.judgeCharge){ CB.judgeCharge=0; clearIntent(f); clog(`<span class='emo'>🙄 רון: "גם לזה צריך טופס?" — צו הסגירה בוטל!</span>`); if(typeof hitMask==="function") hitMask(f,1,"הצו קרס"); } }
      break;
    case "purge": f.revealed=true; f.weak=true; f.shielded=false; clog(`${a.icon} ${esc(name)}: כל ההגנות והמסכות של ${esc(f.name)} הוסרו!`); gainUnd(8); break;
  }
}
function specialAbility(id,a,target){
  const name=CHARS[id].name;
  switch(a.eff){
    case "steal": { crystals(2); const f=target||aliveFoes()[0];
      if(CB.boss){ f.stunned=Math.max(f.stunned,2); clog(`${a.icon} ${esc(name)}: גונב ומשבש את הפעולה הבאה של ${esc(f.name)}.`);}
      else clog(`${a.icon} ${esc(name)}: גניבת כיס! +2 גבישים.`); break; }
    case "forty": { if(CB.lastAllyAction && CB.lastAllyAction.a.kind==="atk"){
        const la=CB.lastAllyAction; const f=aliveFoes()[0];
        if(f){ const d=abilDmg(la.id,(la.a.pow||1)*1.0,f); dealToFoe(f,d,`📢 ${esc(name)}: 40 אחוז! חזרה על "${esc(la.a.name)}" — "הרעיון היה שלי בעצם".`);}
      } else clog(`📢 ${esc(name)}: 40 אחוז... אבל לא הייתה התקפה קודמת להכפיל. מביך.`); break; }
    case "scan": { const f=target||aliveFoes()[0]; f.revealed=true;
      clog(`${a.icon} ${esc(name)}: ניתוח — ${esc(f.name)}: ${Math.ceil(f.hpNow)}/${f.hp} חיים${f.mech?", מכני (חלש למפתח וצרחה)":""}.`); gainUnd(a.und||8); break; }
    case "echo": { const f=target||CB.boss; if(CB.boss&&CB.boss.talks&&CB.boss.talks[0]){ clog(`${a.icon} ${esc(name)}: <span class='emo'>הד זיכרון — ${esc(CB.boss.talks[0].reply)}</span>`);} gainUnd(a.und||14);
      if(hasFlag("bond_latifa")) gainUnd(10); break; }
    case "sense": { if(CB.boss){ clog(`${a.icon} ${esc(name)}: <span class='emo'>חסר לו: ${esc(CB.boss.theme)}. יש דרך לפתור את זה בלי להרוס.</span>`);} gainUnd(a.und||12); break; }
    case "cancel": { const f=target||aliveFoes()[0]; f.stunned=Math.max(f.stunned,1); clog(`${a.icon} ${esc(name)}: "לא." — הפעולה הבאה של ${esc(f.name)} מבוטלת.`); break; }
    case "unfreeze": { CB.frozen=false; clog(`${a.icon} ${esc(name)}: ${esc(a.name)} — הקיפאון של אורי מתבטל. היא מחזיקה לו את היד.`); SFX.emo(); break; }
  }
}
function gainUnd(n){
  if(!CB.boss||CB.boss.final) return;
  let bonus = n;
  // בונוס ציוד: מחברת אסף מגבירה הבנה
  if(typeof gearStat==="function") bonus*=(1+gearStat("und"));
  CB.understanding=clamp(CB.understanding+bonus,0,100);
  if(typeof fillMoments==="function") fillMoments("understand");
  if(CB.understanding>=100 && !CB._peaceReady){ CB._peaceReady=true; clog(`<span class='emo'>✨ הבנתם אותו. עכשיו אפשר לפתור את הקרב בדרך רגשית — נסו 'דיבור' → הפתרון.</span>`); }
  renderCombat();
}

/* דיבור מול בוס */
function tryCreativeSolution(id){
  const boss=CB.boss; if(!boss || !boss.creative){ return; }
  const cr=boss.creative;
  if(G.pigment < cr.pigCost){ toast("🎨","צריך "+cr.pigCost+" פיגמנט כדי לצייר. תקוף כדי לבנות פיגמנט."); return; }
  // בפעם הראשונה — טוטוריאל
  if(typeof maybeTutorial==="function") maybeTutorial("creativeBoss");
  G.pigment -= cr.pigCost;
  if(!G.creativeBossProgress) G.creativeBossProgress={};
  const prog=(CB._creativeProg||0)+1;
  CB._creativeProg=prog;
  const need=3; // שלושה שלבי ציור
  playAllyAttackFx && playAllyAttackFx(id, {type:"foe",i:(boss._i)}, cr.label);
  SFX.emo();
  if(prog>=need){
    clog(`<span class='emo'>🎨 ${esc(cr.winText)}</span>`);
    // ניצחון יצירתי = פתרון בהבנה (peace)
    boss.hpNow=0; boss.alive=false;
    G.creativeBossProgress[boss.id]=true;
    battleLater(()=>victory(true), 1100);
  } else {
    clog(`<span class='emo'>🎨 אורי מצייר... (${prog}/${need}) — ${esc(boss.name)} מנסה למחוק, אבל לא מספיק מהר.</span>`);
    // מעט חרדה יורדת — יצירה מרגיעה
    addAnx(-6);
    renderCombat(); endAllyAction();
  }
}

// דיבור — פעולת ליבה שעובדת מול כל אויב, לא רק בוסים.
// מול בוס: פותח את תפריט השיחה העמוק. מול אויב רגיל: מנסה לחשוף חולשה / להרגיע / לתת רמז.
function doTalk(id){
  if(CB.ended || CB.activeAlly!==id)return;
  if(CB.boss && !CB.boss.final){ showTalk(id); return; }
  // אויב רגיל — דיבור קליל: לפעמים חושף חולשה, תמיד מרגיע מעט
  const foes=aliveFoes();
  if(!foes.length){ showCommands(id); return; }
  const foe=foes[0];
  const c=CHARS[id];
  if(typeof LivingFX!=='undefined')LivingFX.signal(id,0x8fdfc4);
  addAnx(-4); // דיבור מרגיע מעט
  // אויב בירוקרטי/עירוני — דיבור עובד טוב יותר (חושף חולשה)
  const receptive = foe.city || (foe.weakTo&&foe.weakTo.length) || foe.mech;
  if(receptive && !foe.revealed){
    foe.revealed=true;
    if(typeof hitMask==="function" && foe.mask>0) hitMask(foe,1,"נחשף בדיבור");
    clog(`💬 <span class="emo">${esc(c.name)} מדבר אל ${esc(foe.name)} — ומצליח לגעת במשהו. החולשה נחשפת.</span>`);
  } else if(receptive){
    // כבר נחשף — דיבור נוסף מוריד עוד קצת חרדה ומרכך
    addAnx(-4);
    clog(`💬 <span class="emo">${esc(c.name)}: "אתה לא באמת רוצה להיות פה, נכון?" — ${esc(foe.name)} מהסס לרגע.</span>`);
  } else {
    // אויב לא-רספטיבי (מכני פשוט וכו') — דיבור עדיין מרגיע את אורי, אך לא חושף
    clog(`💬 <span class="emo">${esc(c.name)} מנסה לדבר. זה לא ממש מקשיב — אבל הנשימה נרגעת קצת.</span>`);
  }
  endAllyAction();
}
function showTalk(id){
  const b=CB.boss;
  const items=[];
  // שאלות דיבור רגילות
  (b.talks||[]).forEach((tk,i)=>{
    const dis = tk.req && CB.understanding<tk.req;
    items.push({label:"💬 "+esc(tk.t), right:dis?`דרוש ${tk.req}% הבנה`:`+${tk.und} הבנה`, disabled:dis,
      fn:()=>{ if(typeof LivingFX!=='undefined')LivingFX.signal(id,0x8fdfc4); let g=tk.und; if(hasSkill("r2")) g=Math.round(g*1.5); clog(`💬 <span class='emo'>${esc(tk.t)}</span>`); clog(`<span class='emo'>${esc(tk.reply)}</span>`); gainUnd(g); addAnx(-4); endAllyAction(); }});
  });
  // מנגניקת שופט — שאלות/משפט
  if(b.questions){
    const q=b.questions[CB.questionIdx%b.questions.length];
    items.push({label:"⚖️ להתמודד עם האישום הבא", right:esc(q.q).slice(0,30)+"…", fn:()=>judgeQuestion(q)});
  }
  // פתרון סופי
  const canResolve = CB.understanding>=100 || allPartsFixed();
  items.push({label:"🕊️ "+ (canResolve?"לפתור בדרך רגשית (זמין!)":"לפתור בדרך רגשית"), right:canResolve?"":"דרוש 100% הבנה או תיקון כל החלקים", disabled:!canResolve,
    fn:()=>resolveBossPeace()});
  subMenu(items);
}
function judgeQuestion(q){
  const b=CB.boss;
  modal("⚖️ "+esc(b.name), `<p style="font-size:1.05em">${esc(q.q)}</p><p style="color:var(--paper-dim)">${q.truth?"(אישום זה — אמיתי.)":"(אישום זה — שקרי.)"}</p>`,
    q.a.map(opt=>({t:opt.t, primary:opt.good, fn:()=>{
      if(opt.good){ clog(`<span class='emo'>${esc(q.goodText)}</span>`); gainUnd(28); dealToFoe(b, Math.round(b.hp*0.12), "⚖️ אמת שנאמרה פוגעת בשופט:"); }
      else { clog(`<span class='anxc'>${esc(q.badText)}</span>`); addAnx(10); b.hpNow=Math.min(b.hp,b.hpNow+15); }
      CB.questionIdx++; endAllyAction();
    }}))
  );
}

/* חלקי בוס */
function tryFixPart(p){
  if(CB.activeAlly==null){ return; }
  // דרוש תמר לחלקים מסוימים
  if(p.nora && !inParty("nora")){ toast("🔧","דרושה תמר כדי לתקן את זה"); return; }
  const und=p.und||16;
  clog(`🔧 <span class='emo'>מטפלים ב${esc(p.name)}...</span>`);
  clog(`<span class='emo'>${esc(p.fixText)}</span>`);
  CB.parts[p.id].fixed=true;
  gainUnd(und); addAnx(-3); SFX.emo();
  if(allPartsFixed()) clog(`<span class='emo'>✨ כל החלקים טופלו! אפשר לפתור את הקרב — 'דיבור' → פתרון רגשי.</span>`);
  renderCombat(); endAllyAction();
}
function allPartsFixed(){
  if(!CB.boss||!CB.boss.parts) return false;
  return CB.boss.parts.every(p=>CB.parts[p.id].fixed);
}

/* קומבו */
function availableCombos(){
  return COMBOS.filter(c=>{
    if(c.need==="party4" && G.party.length<4) return false;
    if(c.need && c.need.startsWith("bond_") && !hasFlag(c.need)) return false;
    if(c.pair && !c.pair.every(p=>inParty(p)&&CB.allies.find(a=>a.id===p&&a.alive))) return false;
    return true;
  });
}
function showCombos(){
  const items=availableCombos().map(c=>({label:`${c.icon} ${esc(c.name)}`, right:esc(c.desc).slice(0,44), fn:()=>execCombo(c)}));
  subMenu(items);
}
function execCombo(c){
  SFX.emo();
  if(typeof VFX!=="undefined") VFX.combo(c.name);
  switch(c.id){
    case "c_pl": { const f=aliveFoes()[0]; if(f){ f.revealed=true; dealToFoe(f, abilDmg("pablo",1.8,f)+abilDmg("latifa",1.2,f), `${c.icon} ${esc(c.name)}: קריטי מובטח!`);} gainUnd(12); break; }
    case "c_en": { aliveFoes().forEach(f=>dealToFoe(f, abilDmg("nora",1.4,f), `${c.icon} ${esc(c.name)}: גולם צבע חי תוקף!`)); break; }
    case "c_my": { aliveFoes().forEach(f=>{ if(f.mech){f.sleep=2; f.stunned=Math.max(f.stunned,1);} }); clog(`${c.icon} <span class='emo'>${esc(c.name)}: כל המכונות נרדמות.</span>`); break; }
    case "c_el": { clog(`${c.icon} <span class='emo'>${esc(c.name)}: אורי מצייר את הזיכרון שנחשף.</span>`); gainUnd(35); break; }
    case "c_em": { addAnx(-40); clog(`${c.icon} <span class='emo'>${esc(c.name)}: ‑40 חרדה. ההתקפה הבאה של אורי בשתי מברשות.</span>`); CB.doubleBrush=true; break; }
    case "c_all": { aliveFoes().forEach(f=>dealToFoe(f, abilDmg("eilam",2.2,f), `${c.icon} ${esc(c.name)}: כל העיר עוצרת להסתכל!`)); gainUnd(20); addAnx(-10); break; }
    case "c_dan_eye": { const f=aliveFoes()[0]; if(f){ f.revealed=true; f.weak=true; f._weakShown=false; dealToFoe(f, abilDmg("eilam",1.6,f), `${c.icon} ${esc(c.name)}: העין נשארת. חולשה נחשפת.`); } clog(`<span class='emo'>${c.icon} רון: "אני פה. תעשה את הדבר שלך."</span>`); break; }
    case "c_andy_mirror": { const f=aliveFoes()[0]; if(f){ dealToFoe(f, abilDmg("eilam",1.9,f), `${c.icon} ${esc(c.name)}: האויב מקבל את עצמו בחזרה!`); } addAnx(-15); gainUnd(15); break; }
    case "c_latifa_layer": { const f=aliveFoes()[0]; if(f){ if(f.mech){ CB.wallst=false; } f.revealed=true; dealToFoe(f, abilDmg("eilam",2.0,f)+abilDmg("latifa",1.0,f), `${c.icon} ${esc(c.name)}: הסיד יורד. האמת נשארת.`); } break; }
  }
  renderCombat(); endAllyAction();
}

/* התקפה / הגנה / פריט בסיסיים */
function lockInput(v){ document.body.classList.toggle("combat-locked", v); CB._locked=v; }
function doBasicAtk(id,f){
  if(CB.ended || CB.activeAlly!==id || !f || !f.alive)return;
  if(typeof showActionBanner==="function") showActionBanner(CHARS[id].name, {icon:"⚔️", name:"התקפה", desc:"פגיעה נקייה. עוד קצת צבע חוזר לידיים."});
  if(typeof lungeAlly==="function" && typeof W3!=="undefined" && W3.mode==="combat") lungeAlly(id,f);
  let pow=1.0;
  const a=CB.allies.find(x=>x.id===id);
  if(a.atkUp>0) pow*=1.3;
  if(CB.doubleBrush && id==="eilam"){ pow*=2; CB.doubleBrush=false; }
  const dmg=abilDmg(id,pow,f);
  // אנימציה ויזואלית (לא חוסמת את הלוגיקה)
  playAllyAttackFx(id, {type:"foe",i:f._i}, "התקפה");
  dealToFoe(f, dmg, `⚔️ ${esc(CHARS[id].name)} תוקף!`);
  if(id==="eilam"){ G.pigment=clamp(G.pigment+2+(hasSkill("p2")?1:0),0,G.pigMax); if(typeof fillMoments==="function") fillMoments("create");
    // סמל מחובר: מבט חוזר — חשיפה אוטומטית
    if(typeof hasLink==="function" && hasLink("autoReveal") && !f.revealed){ f.revealed=true; f._weakShown=false; clog("👁️🪞 מבט חוזר: החולשה נחשפה."); }
    if(typeof maybeBanter==="function" && Math.random()<0.35) maybeBanter("artAction");
  }
  if(id==="pablo"){ if(typeof fillMoments==="function") fillMoments("chaos"); if(typeof maybeBanter==="function" && Math.random()<0.4) maybeBanter("pabloChaos"); }
  // התקפה בסיסית בונה כוח (כמו שהיא בונה פיגמנט לאורי)
  if(id!=="eilam" && typeof addMP==="function"){ addMP(id, 2); }
  CB.lastAllyAction={id,a:{kind:"atk",pow,id:"basic",name:"התקפה"},target:f};
  endAllyAction();
}
// אנימציה קצרה שלא חוסמת לוגיקה (fire-and-forget) — ברורה ובולטת
function playAllyAttackFx(allyId, target, actionName){
  const st=styleFor(allyId);
  const aCard=$(`.ally-card[data-aid="${allyId}"]`);
  const tCard=cardOf(target);
  if(!aCard) return;
  // שם הפעולה גדול מעל הדמות
  if(actionName) playActionName(aCard, st.glyph+" "+actionName);
  if(G.settings.reduceMotion) return;
  aCard.classList.add(st.cast?"is-casting":"is-attacking");
  // קליע גדול + שובל
  spawnProjectile(aCard, tCard, st.glyph, st.color);
  // התפוצצות ביעד
  if(target) setTimeout(()=>{ burstAt(target, st.burst); slashAt(target, st.color); }, 260);
  setTimeout(()=>aCard&&aCard.classList.remove("is-attacking","is-casting"), 460);
}
// אפקט חיתוך/פגיעה ויזואלי על היעד
function slashAt(target, color){
  const card=cardOf(target); const stage=$("#combat-stage"); if(!card||!stage) return;
  const sr=stage.getBoundingClientRect(); const c=centerIn(card,sr);
  const s=el("div","fx-slash"); s.style.left=(c.x-30)+"px"; s.style.top=(c.y-30)+"px"; if(color) s.style.background=color;
  fxLayer().appendChild(s); setTimeout(()=>s.remove(),400);
}
function doDefend(id){
  if(CB.ended || CB.activeAlly!==id)return;
  const a=CB.allies.find(x=>x.id===id); a.shield=1;
  if(typeof LivingFX!=='undefined')LivingFX.guard(id);
  if(typeof W3!=='undefined'&&W3.mode==='combat')queueCombatMotion23(CB3.allyMeshes[id],'guard');
  clog(`🛡️ ${esc(CHARS[id].name)} מתגונן.`);
  if(id==="eilam" && hasSkill("n1")) addAnx(-15);
  if(id==="eilam") addAnx(-6);
  // הגנה אוספת כוח — נשימה, ריכוז, מוכנות
  if(id!=="eilam" && typeof addMP==="function"){ addMP(id, 3); clog(`<span class='emo'>💠 +3 כוח.</span>`); }
  endAllyAction();
}
function showItems(id){
  const ids=Object.keys(G.inv).filter(k=>G.inv[k]>0 && !ITEMS[k].key);
  if(!ids.length){ subMenu([{label:"התיק ריק",disabled:true,fn:()=>{}}]); return; }
  subMenu(ids.map(k=>({label:`${ITEMS[k].icon} ${esc(ITEMS[k].name)} ×${G.inv[k]}`, right:esc(ITEMS[k].desc).slice(0,34), fn:()=>useItem(k,id)})));
}
function useItem(k,id){
  const it=ITEMS[k];
  if(!it||!(G.inv[k]>0)||CB.ended||CB.phase!=='choice'||CB.activeAlly!==id)return;
  if(it.use==='heal'){
    const epoch=CB.epoch;let committed=false;
    chooseAllyThen(t=>{
      if(committed||epoch!==CB.epoch||CB.ended||CB.phase!=='choice'||CB.activeAlly!==id||!t?.alive||!(G.inv[k]>0))return;
      committed=true;G.inv[k]--;
      G.hp[t.id]=Math.min(maxHP(t.id),(G.hp[t.id]||0)+it.val);
      clog(`<span class='heal'>${it.icon} ${esc(CHARS[t.id].name)} +${it.val} חיים.</span>`);
      SFX.heal();endAllyAction();
    });
    return;
  }
  G.inv[k]--;
  switch(it.use){

    case "anx": addAnx(-it.val); clog(`<span class='emo'>${it.icon} ‑${it.val} חרדה.</span>`); break;
    case "pig": G.pigment=clamp(G.pigment+it.val,0,G.pigMax); clog(`${it.icon} +${it.val} פיגמנט.`); break;
    case "healall": CB.allies.forEach(a=>{ if(a.alive) G.hp[a.id]=Math.min(maxHP(a.id),(G.hp[a.id]||0)+it.val);}); clog(`<span class='heal'>${it.icon} +${it.val} לכל הקבוצה.</span>`); SFX.heal(); break;
    case "revive": { const dead=CB.allies.find(a=>!a.alive); if(dead){ dead.alive=true; G.hp[dead.id]=Math.round(maxHP(dead.id)*it.val); clog(`<span class='heal'>${it.icon} ${esc(CHARS[dead.id].name)} חוזר לקרב!</span>`);} else { clog("אין את מי להחיות."); G.inv[k]++; } break; }
  }
  renderCombat(); endAllyAction();
}

/* בחירת מטרות */
function chooseFoeThen(fn, prompt, pendingAbil){
  const alive=aliveFoes();
  if(!alive.length){ toast("⚠️","אין יעד תקין"); if(typeof showCommands==="function"&&CB.activeAlly) showCommands(CB.activeAlly); return; }
  if(alive.length===1){ fn(alive[0]); return; }
  CB.awaitTarget=fn; CB._pendingAbil=pendingAbil||null; renderCombat();
  showTargetPrompt("בחר מטרה");
}
function showTargetPrompt(txt){
  const tp=$("#target-prompt"); if(tp){
    tp.innerHTML=esc(txt)+' <button id="target-cancel" class="pill" style="margin-inline-start:8px">✕ ביטול</button>';
    tp.classList.remove("hidden");
    const cb=$("#target-cancel"); if(cb) tapBtn(cb, cancelTarget);
  }
  // עמעם כרטיסים שאינם ניתנים לבחירה
  $$("#enemy-zone .enemy-card").forEach(c=>{ if(!c.classList.contains("targetable") && !c.classList.contains("dead")) c.classList.add("not-target"); });
}
function cancelTarget(){
  CB.awaitTarget=null; CB._pendingAbil=null; hideTargetPrompt(); renderCombat();
  if(CB.activeAlly && typeof showCommands==="function") showCommands(CB.activeAlly);
}
function hideTargetPrompt(){ const tp=$("#target-prompt"); if(tp) tp.classList.add("hidden"); $$(".enemy-card.not-target").forEach(c=>c.classList.remove("not-target")); }
function pickTarget(i){
  const fn=CB.awaitTarget; if(!fn) return;
  const f=CB.foes[i];
  // מגן: יעד מת/לא קיים לא מבצע כלום — נשארים בבחירה
  if(!f || !f.alive){ toast("⚠️","היעד כבר לא שם"); return; }
  CB.awaitTarget=null; CB._pendingAbil=null; hideTargetPrompt(); renderCombat(); fn(f);
}
function chooseAllyThen(fn){
  const alive=CB.allies.filter(a=>a.alive);
  if(alive.length===1){ fn(alive[0]); return; }
  subMenu(alive.map(a=>({label:`${CHARS[a.id].face} ${esc(CHARS[a.id].name)} (${Math.ceil(G.hp[a.id])}/${maxHP(a.id)})`, fn:()=>fn(a)})));
}

/* חרדה */
function addAnx(n){
  // במצב סיפור החרדה עולה לאט יותר ויורדת מהר יותר
  if(G.difficulty==="story"){ n = n>0 ? n*0.5 : n*1.3; }
  G.anxiety=clamp(G.anxiety+n,0,100);
  if(n>0){ SFX.talk(); if(typeof fillMoments==="function") fillMoments("anxUp"); }
  // Assist של רון: חרדה חצתה 80 — הוא לא מחכה להזמנה
  if(n>0 && G.anxiety>=80 && typeof canAssist==="function" && canAssist("dan")){
    fireAssist("dan","רגע. קודם נושמים.", ()=>{ G.anxiety=clamp(G.anxiety-8,0,100); });
  }
  // מוזיקה מגיבה לחרדה — שכבת רפאים דיסוננטית ככל שהחרדה עולה
  if(typeof MUSIC!=="undefined" && MUSIC.setAnxiety){ MUSIC.setAnxiety(G.anxiety/100); }
  // תגובת דמות כשהחרדה גבוהה
  if(G.anxiety>=70 && n>0 && typeof maybeBanter==="function") maybeBanter("highAnxiety");
  renderCombat();
}

function endAllyAction(){
  if(!CB.activeAlly)return;
  $("#combat-menu").innerHTML="";
  CB.activeAlly=null; CB.phase='result';lockInput(true); finishTurnBeat();
  if(checkEnd()) return;
  // קצב נעים: שהות אחרי פעולת שחקן כדי ליהנות מהתוצאה
  battleLater(()=>nextTurn(), Math.round(1250*battlePace()));
}

/* תור אויב */
function foeIntent(f){
  if(!f.alive) return null;
  if(f._intent) return f._intent;
  let icon="⚔️", label="עומד לתקוף";
  if(f.city || (CB.boss && CB.boss.city && f===CB.boss)){ icon="📋"; label="עומד להחתים (🙄 רון עוזר)"; }
  if(f.mech){ icon="🧽"; label="עומד למחוק צבע (🎨 שכבה עוזרת)"; }
  if(!f.boss && window.LM50B){ const pl=LM50B.plan(f); f._intent={icon:pl.icon,label:pl.label,plan:pl}; return f._intent; }
  if(CB.boss && f===CB.boss && CB.boss.acts){ const a=CB.boss.acts[rnd(CB.boss.acts.length)]; f._nextAct=a;
    if(a.anx){ icon="😰"; label="עומד להעלות חרדה"; }
    else if(a.all){ icon="💥"; label="עומד לפגוע בכולם"; }
    else { icon="⚔️"; label=a.t?a.t.slice(0,18):"עומד לתקוף"; }
  }
  f._intent={icon,label};
  return f._intent;
}
function clearIntent(f){ f._intent=null; f._nextAct=null; }

/* ---------- פאנל תצוגה מקדימה קבוע (מעל הפקודות) ---------- */
/* באנר פעולה מרכזי — מודיע בבירור איזו פעולה מתבצעת ומה האפקט שלה */
function showActionBanner(actorName, a){
  const stage=$("#combat-stage"); if(!stage||!a) return;
  const old=stage.querySelector(".action-banner"); if(old) old.remove();
  const eff = a.desc ? a.desc : (a.kind==="atk"?"התקפה":a.kind==="heal"?"ריפוי":a.kind==="buff"?"חיזוק":"פעולה");
  const b=document.createElement("div"); b.className="action-banner";
  b.innerHTML=`<div class="ab-name">${a.icon||"✨"} ${esc(actorName)} — ${esc(a.name||"פעולה")}</div><div class="ab-eff">${esc(eff)}</div>`;
  stage.appendChild(b);
  const dur = G.settings.reduceMotion?900:1400;
  setTimeout(()=>{ b.classList.add("out"); setTimeout(()=>b.remove(),300); }, dur);
}

function showActionPreview(actorId, a, target){
  const p=$("#action-preview"); if(!p) return;
  if(!a){ p.classList.add("hidden"); p.innerHTML=""; return; }
  const pv=(typeof getActionPreview==="function")?getActionPreview(actorId,a,target):{lines:[]};
  const tgtName = target ? " → "+esc(target.name||"") : "";
  p.innerHTML=`<div class="ap-title">${a.icon||"✨"} ${esc(a.name||"פעולה")}${tgtName}</div>`+
    `<div class="ap-lines">${pv.lines.map(l=>`<span class="pv-line">${esc(l)}</span>`).join("")}</div>`;
  p.classList.remove("hidden");
}
function hideActionPreview(){ const p=$("#action-preview"); if(p){ p.classList.add("hidden"); p.innerHTML=""; } }

/* ---------- Action Preview: מה הפעולה תעשה, לפני שלוחצים ---------- */
function getActionPreview(actorId, a, target){
  try{
    if(!a) return {lines:["פעולה לא ידועה"]};
    const lines=[];
    if(a.mp) lines.push((typeof mpOf==="function"&&mpOf(actorId)<a.mp)?"⛔ אין מספיק כוח ("+a.mp+" 💠)":"עלות: "+a.mp+" 💠");
    else if(a.pig&&a.pig<0) lines.push(G.pigment< -a.pig?"⛔ אין מספיק פיגמנט ("+(-a.pig)+" 🎨)":"עלות: "+(-a.pig)+" 🎨");
    else if(a.pig&&a.pig>0) lines.push("בונה: +"+a.pig+" 🎨");
    if(a.kind==="atk" && a.pow){
      const base=(typeof charAtk==="function"?charAtk(actorId):10)*a.pow;
      const est=Math.round(base*(target&&(target.revealed||target.maskBroken)?1.4:1));
      lines.push("נזק משוער: ~"+(isNaN(est)?"?":est)+(a.target==="ae"?" לכולם":""));
    }
    if(a.kind==="heal") lines.push("מרפא"+((a.anxdown)?" · חרדה ‑"+a.anxdown:""));
    else if(a.anxdown) lines.push("חרדה ‑"+a.anxdown);
    if(a.anx) lines.push("חרדה +"+a.anx);
    if(a.eff==="reveal") lines.push("חושף חולשה · 🎭 מסכה ‑2");
    if(a.id==="nubaemet") lines.push("🎭 מסכה ‑1 לבירוקרטים · מבטל צו סגירה");
    if(a.id==="drop") lines.push("🎭 מסכה ‑1");
    if(a.und) lines.push("הבנה +"+a.und);
    lines.push("תור: "+weightLabel(abilWeight(a)));
    return {lines};
  }catch(e){ return {lines:["—"]}; }
}

/* ---------- Assist: התערבות אוטומטית — פעם אחת בקרב לכל דמות ---------- */
function canAssist(id){
  if(!CB || CB.ended || !CB.assistUsed) return false;
  if(CB.assistUsed[id]) return false;
  const a=CB.allies && CB.allies.find(x=>x.id===id);
  return !!(a && a.alive);
}
function fireAssist(id, msg, fx){
  CB.assistUsed[id]=true;
  clog(`<span class='emo'>🤝 ${esc(CHARS[id].name)} התערב: "${esc(msg)}"</span>`);
  try{ if(fx) fx(); }catch(e){}
  if(typeof SFX!=="undefined") SFX.emo();
  renderCombat();
}
// assists שנבדקים בסוף סיבוב (ניקס, פיץ)
function endRoundAssists(){
  try{
    // ניקס: אויב מסתיר חולשה — היא פשוט הסתכלה מספיק זמן
    if(canAssist("latifa")){
      const hidden=CB.foes.find(f=>f.alive && f.weakTo && f.weakTo.length && !f.revealed);
      if(hidden){ fireAssist("latifa","הסתכלתי עליו מספיק זמן.", ()=>{ hidden.revealed=true; hidden._weakShown=false; clog(`👁️ החולשה של ${esc(hidden.name)} נחשפה.`); }); return; }
    }
    // פיץ: משהו נופל בטעות — מסכה ‑1 לאויב אקראי
    if(canAssist("pablo")){
      const chance = isPabloChaosMode() ? 0.5 : 0.25;
      const masked=CB.foes.filter(f=>f.alive && f.maskMax && !f.maskBroken);
      if(masked.length && Math.random()<chance){
        const t=masked[rnd(masked.length)];
        fireAssist("pablo","זה לא נפל. זה השתחרר.", ()=>{ if(typeof hitMask==="function") hitMask(t,1,"פיץ הפיל משהו"); });
      }
    }
  }catch(e){}
}

/* ---------- שליטה (הבוס הפנימי): מורידים אותה, לא הורגים אותו ---------- */
function reduceControl(n){
  if(CB.control==null || !CB.boss || !CB.boss.alive || CB.controlBroken) return;
  CB.control=Math.max(0, CB.control-Math.round(n));
  clog(`🖤 שליטה: ${CB.control}/100`);
  if(CB.control<=0){
    CB.controlBroken=true;
    CB.boss.maskBroken=true; CB.boss.maskTurns=999; CB.boss.revealed=true; CB.boss._intent=null;
    if(CB.boss.atk) CB.boss.atk=Math.round(CB.boss.atk*0.5);
    clog(`<span class='emo'>🖤 הקול לא נעלם. הוא פשוט הפסיק לנהל את החדר.</span>`);
    if(typeof addAnx==="function") addAnx(-15);
    if(typeof SFX!=="undefined") SFX.achv();
  }
  renderCombat();
}

/* ---------- מסכה (Break): חשיפת אויב ---------- */
function hitMask(f, n, why){
  if(!f || !f.alive || !f.maskMax || f.maskBroken) return;
  f.mask=Math.max(0,(f.mask!=null?f.mask:f.maskMax)-n);
  if(f.mask<=0){
    f.maskBroken=true; f.maskTurns=2; f.revealed=true; f._weakShown=false; f._intent=null;
    clog(`<span class='emo'>🎭 ${esc(f.name)} נחשף! המסכה נשברה — הוא פגיע (2 תורות)${why?" · "+esc(why):""}.</span>`);
    if(f.id==="judge" && CB.judgeCharge){ CB.judgeCharge=0; clog(`<span class='emo'>🟥 היד רועדת — צו הסגירה נשמט.</span>`); }
    if(typeof maybeTutorial==="function") maybeTutorial("mask");
    if(typeof fillMoments==="function") fillMoments("reveal");
    if(typeof SFX!=="undefined") SFX.achv();
    // אפקט סדק על האויב שנחשף
    if(typeof VFX!=="undefined"){ const fc=$(`.enemy-card[data-i="${f._i}"]`); if(fc) VFX.breakMask(fc); }
  } else {
    clog(`🎭 מסכת ${esc(f.name)}: ${f.mask}/${f.maskMax}${why?" · "+esc(why):""}`);
  }
  renderCombat();
}

function foeTurn(f){
  if(CB.ended)return;
  if(!f.alive){ return nextTurn(); }
  if(f.stunned>0){ clog(`${f.icon} ${esc(f.name)} משותק ומדלג על התור. 💫`); return battleLater(()=>nextTurn(), G.settings.battleFast?400:850); }
  if(f.sleep>0){ clog(`${f.icon} ${esc(f.name)} ישן. 😴`); return battleLater(()=>nextTurn(), G.settings.battleFast?400:850); }
  // בחירת מתקפה — השתמש בכוונה שהוצגה אם קיימת
  let act=null; const plan=!f.boss&&f._intent&&f._intent.plan||null; if(plan) act=plan.act;
  if(CB.boss && f===CB.boss && f._nextAct){ act=f._nextAct; }
  else if(CB.boss && f===CB.boss && CB.boss.acts){ act=CB.boss.acts[rnd(CB.boss.acts.length)]; }
  clearIntent(f);
  const label = act? act.t : (f.name+" תוקף!");
  showActionBanner(f.name,{name:label,desc:'פעולת אויב',icon:f.icon});
  clog(`<span class='anxc'>${f.icon} ${esc(label)}</span>`);
  // עלוקה — גניבת יכולת
  if(CB.boss && CB.boss.stealer && f===CB.boss && Math.random()<0.5){
    const victims=CB.allies.filter(a=>a.alive && !CB.stolen[a.id]);
    if(victims.length){
      const v=victims[rnd(victims.length)];
      // עוגן מגן
      if(G.inv["anchor_"+v.id]>0){ clog(`<span class='emo'>🛡️ חפץ העוגן של ${esc(CHARS[v.id].name)} הגן — היכולת לא נגנבה!</span>`); }
      else if(hasSkill("r3") && !CB._anchorUsed){ CB._anchorUsed=true; clog(`<span class='emo'>🛡️ 'עוגן' — חסינות חד-פעמית מנעה גניבה.</span>`); }
      else { CB.stolen[v.id]=true; clog(`<span class='anxc'>העלוקה גונבת יכולת מ${esc(CHARS[v.id].name)}!</span>`); }
    }
  }
  const targets = act && act.all ? CB.allies.filter(a=>a.alive) : [pickAllyTarget()];
  let diff = G.difficulty==="hard"?1.25:G.difficulty==="story"?0.35:1;
  if(isPabloChaosMode()) diff = 0.8+Math.random()*0.5; // כאוס: שונות פרועה
  // ⚖️ צו סגירה נטען — המכה הזו כפולה (אם לא ביטלו)
  let judgeBlast=false;
  if(f.id==="judge" && CB.judgeCharge){ judgeBlast=true; CB.judgeCharge=0; clearIntent(f);
    clog(`<span class='anxc'>🟥 צו סגירה! החותמת יורדת בכל הכוח.</span>`); }
  // אנימציית התקפת אויב: הקלף זז קדימה
  const foeCard=$(`.enemy-card[data-i="${f._i}"]`);
  const isCity = f.city || (CB.boss && CB.boss.city);
  if(foeCard && !G.settings.reduceMotion){ foeCard.classList.add("is-attacking"); playActionName(foeCard, act?act.t.slice(0,18):f.name); }
  lockInput(true);
  if(plan&&plan.idle){ LM50B.idle(f,plan); return battleLater(()=>nextTurn(), Math.round(1250*battlePace())); }
  if(typeof W3!=='undefined'&&W3.mode==='combat'&&f._mesh){
    const target=targets.find(t=>t&&t.alive),mesh=target&&CB3.allyMeshes[target.id];
    if(mesh)queueCombatMotion23(f._mesh,'attack',mesh,{enemy:true,contact:Math.max(.6,940*Math.max(.75,battlePace())/1000),style:plan&&(plan.k==='sweep'||plan.k==='fear')?plan.k:act&&act.all?'sweep':act&&act.anx&&!(act.pow>.8)?'fear':'',wide:!!(act&&act.all)});
  }
  const strike=()=>{
    const guard=window.LM50B?LM50B.guardResult(f,targets):'';
    targets.forEach(t=>{
      if(!t||!t.alive) return;
      if(guard==='perfect') return;
      if(t.shield>0){ t.shield--; if(typeof LivingFX!=='undefined')LivingFX.guard(t.id); clog(`🛡️ ${esc(CHARS[t.id].name)} חוסם את המכה!`); return; }
      let dmg=Math.round((f.atk||8)*(act?act.pow:1)*diff*(0.85+Math.random()*0.3));
      if(guard==='good') dmg=Math.round(dmg*.5);
      if(judgeBlast) dmg=Math.round(dmg*2.2);
      if(f.atkDown>0) dmg=Math.round(dmg*0.6);
      if(CB.muralwTurns>0) dmg=Math.round(dmg*0.7);
      if(CB.wallst){ dmg=Math.round(dmg*0.5); }
      // הגנת רון — "אני איתך": מפחית נזק על אורי
      if(t.id==="eilam" && CB.protectEilam>0){ dmg=Math.round(dmg*0.5); clog("🫂 רון סופג חלק מהמכה בשביל אורי."); }
      // בונוס ציוד: מעיל סמטאות מפחית נזק מאויבי עירייה
      if(isCity && typeof gearStat==="function"){ dmg=Math.round(dmg*(1-gearStat("cityDef"))); }
      G.hp[t.id]=(G.hp[t.id]||0)-dmg;
      CB._tookDamage=true; // מאפשר רמזים עדינים אחרי פגיעה
      if(typeof fillMoments==="function"){ fillMoments("hit"); if(t.id==="eilam") fillMoments("eilamHurt"); }
      spawnDamageNumber({type:"ally",id:t.id}, dmg, "dmg");
      playShake({type:"ally",id:t.id});
      if(isCity) playCityHallStamp({type:"ally",id:t.id});
      if(G.hp[t.id]<=0){ G.hp[t.id]=0; t.alive=false; clog(`<span class='dmg'>${esc(CHARS[t.id].name)} נפל!</span>`);
        const tc=$(`.ally-card[data-aid="${t.id}"]`); if(tc) tc.classList.add("is-ko");
      } else clog(`<span class='dmg'>${esc(CHARS[t.id].name)} −${dmg}</span>`);
    });
    if(act && act.anx && guard!=='perfect'){
      let anxN=act.anx;
      // Assist של אסף: ביקורת פנימית — הוא ממסגר מחדש וחוצץ חצי
      if((f.id==="shadow"||f.inner) && typeof canAssist==="function" && canAssist("andy")){
        anxN=Math.ceil(anxN/2);
        fireAssist("andy","זה מנגנון, לא עובדה.", null);
      }
      addAnx(anxN); playAnxietyPulse();
    }
    if(f.atkDown>0) f.atkDown--;
    if(CB.protectEilam>0) CB.protectEilam--;
    SFX.hit();
    if(foeCard) foeCard.classList.remove("is-attacking");
    renderCombat();
    CB.phase='result';finishTurnBeat();lockInput(true);
    battleLater(()=>nextTurn(), Math.round(1150*battlePace()));
  };
  const hitIn=Math.round((G.settings.reduceMotion?600:940)*Math.max(.75,battlePace()));
  if(window.LM50B) LM50B.guard(f,targets,hitIn);
  battleLater(strike, hitIn);
}
function pickAllyTarget(){
  const taunter=CB.allies.find(a=>a.alive&&a.taunt>0);
  if(taunter){ taunter.taunt--; return taunter; }
  const alive=CB.allies.filter(a=>a.alive);
  // מעדיף את eilam מעט
  return alive[rnd(alive.length)];
}

/* בדיקת סיום */
function aliveFoes(){ return CB.foes.filter(f=>f.alive); }
function checkEnd(){
  if(CB.ended) return true;
  if(!CB.allies.some(a=>a.alive)){ CB.ended=true; battleLater(defeat, 1100); return true; }
  if(!aliveFoes().length){ CB.ended=true; battleLater(()=>victory(false), 1100); return true; }
  // מטרת "החזק מעמד": שרדתם מספיק סיבובים — ניצחון
  if(CB.objective && CB.objective.type==="surviveTurns" && (CB.roundNum||0)>=(CB.objective.target||3)){
    CB.ended=true; clog(`<span class='emo'>🎯 החזקתם מעמד! הגל חלף.</span>`);
    battleLater(()=>victory(false), 1100); return true;
  }
  return false;
}
function resolveBossPeace(){
  CB.ended=true;
  clog(`<span class='emo'>🕊️ ${esc(CB.boss.peaceText)}</span>`);
  SFX.emo();
  battleLater(()=>victory(true), 1400);
}

function victory(peace){
  if(CB._resultShown)return; CB._resultShown=true;
  const b=CB.boss;
  if(b && b.final){ return finalCanvas(); }
  banner("🎉 ניצחון!");
  // 🐈 כאוס של פיץ: משהו קטן תמיד "נופל" מהניצחון
  if(isPabloChaosMode()){ crystals(2); clog(`🐈 פיץ מצא 2 גבישים מתחת לזירה. "היו שם כל הזמן."`); }
  if(typeof MUSIC!=="undefined") MUSIC.play("victory");
  const summary=[]; // שורות סיכום למסך הניצחון
  // ציוד מצויד צובר ניסיון
  let gearLeveled=[];
  if(typeof addGearXP==="function"){ for(const s in G.equipped){ if(G.equipped[s]){ const before=(typeof gearLevel==="function")?gearLevel(G.equipped[s]):1; addGearXP(G.equipped[s], b?8:3); const after=(typeof gearLevel==="function")?gearLevel(G.equipped[s]):1; if(after>before) gearLeveled.push(GEAR[G.equipped[s]].name); } } }
  let xp=0, cr=0;
  const foeNames=[];
  CB.foes.forEach(f=>{ xp+=f.xp||0; cr+=f.cr||0; foeNames.push(f.name); });
  const levelBefore=G.level;
  // בוס
  if(b){
    G.bosses[b.id] = peace? "peace":"force";
    flag("res_"+b.id);
    flag("beat_"+b.id);
    if(peace){ summary.push("הגעתם להבנה עם "+b.name+" · נקודת לימוד אחת"); G.sp++; }
    else { summary.push(b.name+" הובס"); }
    if(b.reward && b.reward.note) summary.push("🎁 "+b.reward.note);
    afterBoss(b, peace);
    // ניצחון על בוס מחזיר נראות אמנותית למחוז
    if(typeof addArt==="function"){ addArt(G.scene, peace?30:20, peace?"האזור נרגע":"האזור השתחרר"); }
    const peaceCount=Object.values(G.bosses).filter(v=>v==="peace").length;
    if(peaceCount>=3) award("peace3");
    if(G.anxiety>=71) award("nofear");
    if(b.id==="luna") award("disco");
    worldColor(peace?12:5);
  } else {
    const inPeace=CB.foes.filter(f=>f.peace).map(f=>f.name), beaten=CB.foes.filter(f=>!f.peace).map(f=>f.name);
    if(inPeace.length) summary.push("נפרדתם בשלום: "+[...new Set(inPeace)].join(", "));
    if(beaten.length) summary.push("ניצחתם את "+[...new Set(beaten)].join(", "));
    // איך ניצחת — חשיפה מלאה
    if(CB.foes.some(f=>f.maskBroken || f.revealed)) summary.push("חשפתם את נקודת התורפה בזמן");
  }
  const totalXP = xp+ (b?Math.round(b.hp/6):0);
  if(cr){ crystals(cr); summary.push(cr+" גבישי זיכרון"); }
  if(gearLeveled.length) summary.push("השתדרג: "+gearLeveled.join(", "));
  // ריפוי חלקי אחרי קרב
  G.party.forEach(p=>{ if((G.hp[p]||0)<=0) G.hp[p]=Math.round(maxHP(p)*0.3); });
  // הצג מסך ניצחון ואז grantXP (שיפעיל level-up אם צריך)
  showVictoryScreen(peace, totalXP, summary, ()=>{
    grantXP(totalXP);
    // הפעל callback ניצחון מיד (השלמת אירוע חד-פעמי) לפני חזרה לסצנה
    if(CB.onWin){ try{ CB.onWin(); }catch(e){ console.error("onWin err", e); } CB.onWin=null; }
    battleLater(()=>returnFromCombat(b), 300);
  });
}
function showVictoryScreen(peace, xp, summary, done){
  const html=`<div style="text-align:center">
    <div style="font-size:2em">${peace?"🕊️":"🎉"}</div>
    <h2 style="color:var(--gold);margin:4px 0">${peace?"ניצחון בהבנה":"ניצחון לא מאושר"}</h2>
    <p style="color:var(--cyan);font-size:1.1em">+${xp} ניסיון</p>
    ${summary.length?`<div style="text-align:start;max-width:280px;margin:10px auto;color:var(--paper)">${summary.map(s=>`<div style="padding:2px 0">${esc(s)}</div>`).join("")}</div>`:""}
  </div>`;
  modal("סיכום קרב", html, [{t:"המשך", primary:true, fn:done}]);
}
function afterBoss(b, peace){
  const map={parade:"q_parade",judge:"q_judge",birdking:"q_bird",mother:"q_mother",leech:"q_leech",train:"q_train",luna:"q_luna"};
  if(map[b.id]) qDone(map[b.id]);
  if(b.id==="malbin"){ flag("beat_malbin"); toast("🗺️","העיר נפתחה! גשו למפה מהסמטה."); }
  // תגמולי ציוד מבוסים
  const gearMap={ malbin:"coat_alley", parade:"spray_cyan", judge:"binder_committee",
    birdking:"scarf_vanish", mother:"marker_black", leech:"collar_pablo",
    train:"note_ariela", luna:"feather_toy" };
  if(gearMap[b.id] && typeof grantGear==="function") grantGear(gearMap[b.id]);
}
function returnFromCombat(b){
  // גיבוי: אם onWin לא תמר עדיין (נתיב שלא עבר במסך הניצחון)
  if(CB.onWin){ try{ CB.onWin(); }catch(e){ console.error("onWin err", e); } CB.onWin=null; }
  autosave();
  if(b && b.final){ return; }
  enterScene(CB.opts.scene||G.scene, true);
  if(G.flags.ch4_epilogue_pending){delete G.flags.ch4_epilogue_pending;dlg('d_ch4_complete');}
}
function defeat(){
  if(CB._resultShown)return; CB._resultShown=true;
  banner("💤 הובסתם...");
  // רמז טקטי ספציפי לבוס — לומדים את הדרך המיועדת (חלק 9: רמז אחרי כישלון)
  let bossHint="";
  if(CB.boss){
    const b=CB.boss;
    const bits=[];
    if(b.creative && b.creative.hint) bits.push("🎨 "+b.creative.hint);
    if(b.talks && b.talks.length) bits.push("💬 נסו לדבר איתו — יש לו נקודת רגש. חשפו מסכה עם ניקס, הרגיעו חרדה עם רון/אסף, ואז דברו.");
    if(inParty("andy")) bits.push("🧠 אסף (בתמיכה) יכול לתת Assist שמרגיע חרדה — לחצו '🧠 תמיכה' בקרב.");
    if(bits.length) bossHint="<div style='margin-top:10px;padding:10px;border-radius:10px;background:rgba(255,209,102,.08);border:1px solid var(--brass-d)'><b style='color:var(--gold)'>איך מנצחים את "+esc(b.name)+":</b><br>"+bits.join("<br>")+"</div>";
  }
  modal("💤 נפלתם בקרב", "<p>הקבוצה נסוגה כדי להתאושש. אפשר לנסות שוב — או להנמיך את הקושי בהגדרות (אפשר בכל רגע).</p>"+
    bossHint+
    (G.difficulty!=="story"?"<p style='color:var(--paper-dim)'>טיפ: במצב 'סיפור' הקרבות קלים בהרבה, כדי ליהנות מהעלילה.</p>":""),
    [{t:"ניסיון חוזר", primary:true, fn:()=>{ G.party.forEach(p=>G.hp[p]=maxHP(p)); G.anxiety=Math.min(G.anxiety,40);
        if(CB.boss) startBoss(CB.boss.id, CB.opts); else enterScene(G.scene,true); }},
     {t:"נמוך קושי + ניסיון חוזר", fn:()=>{ G.difficulty="story"; G.party.forEach(p=>G.hp[p]=maxHP(p)); G.anxiety=Math.min(G.anxiety,40);
        if(CB.boss) startBoss(CB.boss.id, CB.opts); else enterScene(G.scene,true); }},
     {t:"לצאת לסצנה", fn:()=>{ G.party.forEach(p=>G.hp[p]=maxHP(p)); enterScene(G.scene,true); }}]);
}
function grantXP(xp){
  clog(`<span class='hl'>+${xp} נסיון.</span>`);
  if(typeof addXP==="function"){ addXP(xp); }
  else { G.xp+=xp; while(G.xp>=G.xpNext){ G.xp-=G.xpNext; G.level++; G.sp++; G.xpNext=Math.round(G.xpNext*1.5); G.pigMax+=1; G.party.forEach(p=>G.hp[p]=maxHP(p)); } refreshHUD(); }
}

/* ---------- הקרב הסופי: הקנבס הריק ---------- */
function finalCanvas(){
  // פאזות דיאלוג לפני הקנבס
  const b=CB.boss;
  const shadowLines=[
    {s:"shadow", t:"\"אתה עייף. תן לי להשתלט. אני יכול לעשות שהכול יהיה שקט.\""},
    {s:"eilam", t:"\"שקט זה לא אותו דבר כמו שלווה.\""},
    {s:"shadow", t:"\"הם ישפטו אותך.\""},
    {s:"eilam", t:"\"כנראה.\""},
    {s:"shadow", t:"\"אתה עלול להיכשל.\""},
    {s:"eilam", t:"\"גם כנראה.\""},
    {s:"shadow", t:"\"אז למה להמשיך?\""},
    {s:"eilam", t:"\"כי הקיר עוד ריק.\""},
    {s:"n", t:"האפור סביבו מתחיל להיסדק. נשאר רק דבר אחד לעשות."},
    {end:()=>openFinalCanvas()},
  ];
  show("combat-screen");
  say(shadowLines);
}
function openFinalCanvas(){
  show("canvas-screen");
  const cv=$("#final-canvas");
  const size=Math.min(window.innerWidth*0.82, window.innerHeight*0.5, 460);
  cv.width=size; cv.height=size;
  cv._done=false;
  $("#canvas-progress>i").style.width='0%'; $("#canvas-pct").textContent='0%';
  const ctx=cv.getContext("2d");
  ctx.fillStyle="#f4f0e6"; ctx.fillRect(0,0,cv.width,cv.height);
  // מדריך רפאים לסמל העצמי
  ctx.strokeStyle="rgba(120,110,95,.25)"; ctx.lineWidth=2; ctx.setLineDash([6,6]);
  ctx.beginPath();
  // צורת "עצמי": עיגול (עצמי) עם קו שיוצא ממנו (מברשת/צל לצד)
  ctx.arc(cv.width/2, cv.height/2, cv.width*0.22, 0, Math.PI*2);
  ctx.moveTo(cv.width/2+cv.width*0.22, cv.height/2);
  ctx.lineTo(cv.width*0.82, cv.height*0.28);
  ctx.stroke(); ctx.setLineDash([]);

  // צבע לפי הענף שהושקע בו הכי הרבה
  const owned={p:0,r:0,n:0};
  Object.keys(G.skills).forEach(k=>{ if(k[0]in owned) owned[k[0]]++; });
  const dom = owned.p>=owned.r&&owned.p>=owned.n?"#ff4fa3": owned.r>=owned.n?"#ffd166":"#3ad2c6";

  let painted=0, drawing=false, cells={};
  const grid=14, cw=cv.width/grid;
  function paintAt(x,y){
    const gx=Math.floor(x/cw), gy=Math.floor(y/cw), key=gx+","+gy;
    if(!cells[key]){ cells[key]=1; painted++; }
    ctx.fillStyle=dom; ctx.globalAlpha=.9;
    ctx.beginPath(); ctx.arc(x,y,cw*0.7,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
    const pct=Math.min(100,Math.round(painted/(grid*grid*0.32)*100));
    $("#canvas-progress>i").style.width=pct+"%";
    $("#canvas-pct").textContent=pct+"%";
    if(pct>=100 && !cv._done){ cv._done=true; battleLater(finishSelfSymbol, 500, false); }
    if(painted%4===0) SFX.talk();
  }
  function pos(e){ const r=cv.getBoundingClientRect(); const p=e.touches?e.touches[0]:e; return [clamp((p.clientX-r.left)*cv.width/r.width,0,cv.width-1),clamp((p.clientY-r.top)*cv.height/r.height,0,cv.height-1)]; }
  cv.onpointerdown=e=>{ if(cv._done)return;drawing=true;cv.setPointerCapture(e.pointerId);paintAt(...pos(e)); };
  cv.onpointermove=e=>{ if(drawing) paintAt(...pos(e)); };
  cv.onpointerup=cv.onpointercancel=()=>drawing=false;
  cv.style.touchAction='none';

  $("#canvas-title").textContent="פאזה אחרונה — הקנבס הריק";
  $("#canvas-desc").innerHTML="אין תיק. אין מפה. אין תפריט קרב. רק קיר לבן ומברשת.<br><b>צבעו את הסמל האחרון — סמל העצמי.</b> (גררו על הקנבס)";
}
function finishSelfSymbol(){
  award("selfsym");
  flag("res_shadow"); G.bosses.shadow="peace";
  const lines=[
    {s:"n", t:"הסמל מוכן. לא עין, לא מפתח, לא לב — משהו חדש, שנוצר מכל הסמלים שציירת בדרך. סמל העצמי."},
    {s:"shadow", t:"\"...זה לא הורג אותי.\""},
    {s:"eilam", t:"\"לא. אתה תישאר. פשוט כבר לא אתה זה שמחליט.\""},
    {s:"n", t:"הצל של אורי נהיה קטן יותר. שקט יותר. הוא לא נעלם — הוא עומד בצד, כמו צל שאפשר לחיות איתו."},
    {s:"shadow", t:"\"אני עדיין כאן. אתה יודע.\""},
    {s:"eilam", t:"\"אני יודע. ואני עדיין הולך לצייר.\""},
    {end:()=>{ worldColor(40); showEnding(); }},
  ];
  show("combat-screen");
  say(lines);
}


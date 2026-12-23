
/* ===== Final Experience Flow Patch — UI/UX, DBT, NPC purpose, art surfaces, kibbutz ===== */

/* הפרדה בין סוג חוויה לבין קושי; שמירת תאימות לאחור */
function isPabloChaosMode(){
  try{ return !!(G && G.settings && G.settings.gameMode==="pabloChaos"); }catch(e){ return false; }
}
function lmEnsureGameMode(g){
  if(!g) return;
  if(!g.settings) g.settings={};
  if(!g.settings.gameMode){
    if(g.gameMode) g.settings.gameMode=g.gameMode;
    else if(g.difficulty==="pabloChaos") g.settings.gameMode="pabloChaos";
    else if(g.difficulty==="story") g.settings.gameMode="story";
    else if(g.difficulty==="hard") g.settings.gameMode="tactical";
    else g.settings.gameMode="balanced";
  }
  g.gameMode=g.settings.gameMode;
  if(g.difficulty==="pabloChaos") g.difficulty="normal";
  if(!["story","normal","hard"].includes(g.difficulty)) g.difficulty="normal";
}
const _lmNormalizeState = (typeof normalizeState==="function") ? normalizeState : null;
if(_lmNormalizeState){
  normalizeState = function(g){
    g = _lmNormalizeState(g);
    lmEnsureGameMode(g);
    if(g && !g.dbt) g.dbt={done:{}, tools:{}};
    return g;
  };
}

/* הרחבת עולם: דוברים, משימות, אויבים, מחוז קיבוץ */
if(typeof SPEAKERS!=="undefined"){
  Object.assign(SPEAKERS, {
    group:{name:"חוג הסגורים", face:"👥", color:"#b8b8ff"},
    former:{name:"גיל", face:"🧍", color:"#c9bda2"},
    board_k:{name:"פתק", face:"📌", color:"#ffd166"},
    dining:{name:"סירון", face:"🍽️", color:"#f0e4c9"},
    dbt:{name:"אסף — ארגז כלים", face:"🧠", color:"#3ad2c6"}
  });
}
if(typeof QUESTS!=="undefined"){
  Object.assign(QUESTS, {
    q_art_surfaces:{name:"העיר צריכה עוד עיניים", icon:"👁️", desc:"הוסיפו אמנות רחוב על פחים, ארונות חשמל, עמודים ושלטים. אלה לא קישוטים — אלה נקודות נראות."},
    q_dbt_intro:{name:"לא כל רגש הוא פקודה", icon:"🧠", desc:"אסף מציע לתרגל כלי קצר לפני תגובה קשה. זה כלי משחקי, לא טיפול."},
    q_shosh_boundary:{name:"דליה והמשפט שמתגלגל", icon:"👑", desc:"להציב גבול קצר מול משפט פסיבי־אגרסיבי בלי להפוך את זה למלחמה."},
    q_chen_boundary:{name:"סיון רוצה להצטרף", icon:"🎭", desc:"להגיד כן/לא בצורה ברורה בלי לתת לאשמה לנהל את הסצנה."},
    q_ariela_absence:{name:"דפנה נעלמה", icon:"🌹", desc:"להבין היעדרות בלי לרדוף אחרי אישור."},
    q_kibbutz:{name:"הקיבוץ שלא הזמין", icon:"🌾", desc:"לחזור למקום של חברים לשעבר, בלי לבקש ממנו רשות להמשיך הלאה."}
  });
}
if(typeof MOBS!=="undefined"){
  Object.assign(MOBS, {
    old_friend:{name:"גיל", icon:"🧍", hp:48, atk:9, xp:16, cr:4, surfaceType:"memory", weakTo:["talk","boundary"]},
    group_echo:{name:"הדהוד קבוצתי", icon:"👥", hp:42, atk:8, xp:14, cr:3, surfaceType:"memory", weakTo:["mirror","talk"]}
  });
}
if(typeof BOSSES!=="undefined"){
  BOSSES.kibbutz_group = {
    id:"kibbutz_group", name:"חוג הסגורים", icon:"👥", hp:130, atk:10, xp:70, cr:12, boss:true,
    theme:"שייכות", intro:"חדר האוכל מלא קולות מוכרים. אף אחד לא אומר משהו רע. זה כמעט יותר קשה.",
    acts:[
      {t:"הקבוצה מדברת סביב אורי, לא אליו.", pow:1},
      {t:"מבט ישן עובר מעל הראש שלו כאילו הוא שקוף.", pow:.8, all:true}
    ],
    talks:[
      {t:"\"אני לא צריך שתזמינו אותי כדי להתקיים.\"", und:22, reply:"הקבוצה משתתקת. לראשונה, ההיעדרות נשמעת בקול."},
      {t:"\"זה כאב. אני לא עושה מזה בדיחה עכשיו.\"", und:28, req:18, reply:"מישהו מוריד מבט. זה לא תיקון, אבל זו התחלה."},
      {t:"\"אני ממשיך מפה, גם אם אתם נשארים כאן.\"", und:35, req:32, reply:"החדר לא מתנצל. אורי כבר לא מחכה."}
    ],
    peaceText:"הקבוצה נשארת קבוצה. אורי נשאר אורי. זו לא סגירה מושלמת — זו יציאה בדלת פתוחה.",
    forceText:"הקולות מתפזרים. לא כי הם הובסו, אלא כי אורי הפסיק להחזיק אותם במרכז החדר.",
    reward:{note:"נפתחה במחברת סקיצה: שייכות בלי אישור"}
  };
}

/* DBT side game — כלי משחקי קצר, לא ייעוץ טיפולי */
const DBT_CONTEXTS = {
  shosh:{
    title:"דליה — המשפט שמתגלגל",
    setup:"דליה אומרת משהו שנשמע כמו דאגה, אבל משאיר עקיצה בחדר. מה עושים לפני שעונים?",
    best:"boundary",
    win:"אורי בוחר גבול קצר: \"אני שומע שזה חשוב לך. אני לא מדבר על זה בטון הזה.\" החרדה יורדת קצת.",
    miss:"התגובה לא מושלמת, אבל עצם העצירה לפני התגובה כבר משנה את הקצב."
  },
  chen:{
    title:"סיון — רוצה להצטרף להכול",
    setup:"סיון נכנסת לתוך התוכנית בלי לשאול. היא רוצה קשר, אבל זה מוחק לאורי את המקום. מה הכלי היעיל?",
    best:"effective",
    win:"אורי בוחר פעולה יעילה: \"אני שמח שאת רוצה להיות חלק. עכשיו זה לא מתאים. אעדכן אותך כשכן.\"",
    miss:"זה עדיין פחות מתפוצץ מהרגיל. אסף מסמן: גם חצי גבול הוא התחלה."
  },
  ariela:{
    title:"דפנה — היעלמות",
    setup:"דפנה לא עונה. הראש של אורי כבר כותב שלוש פרשנויות. איזה כלי בודק את המציאות לפני הסיפור?",
    best:"facts",
    win:"אורי בודק עובדות: אין תשובה אינה הוכחה לדחייה. הוא מפסיק לרדוף אחרי משפט שלא הגיע.",
    miss:"הוא עדיין רוצה תשובה, אבל לא נותן לרצון להפוך להוראה."
  },
  kibbutz:{
    title:"הקיבוץ שלא הזמין",
    setup:"מול חדר האוכל הישן עולה התחושה: אם לא הזמינו אותי — אולי אני לא שייך לשום מקום. מה עוזר?",
    best:"wise",
    win:"מוח חכם: זה גם כואב וגם לא קובע את הערך שלי. שני הדברים נכונים יחד.",
    miss:"לא נפתר הכול. אבל הרגש מפסיק להיות מפקד יחיד."
  },
  fred:{
    title:"אפר מדבר חזק מדי",
    setup:"אפר מנסה לערוך כל משפט לפני שהוא יוצא. איך עוצרים את הלולאה בלי להילחם בה?",
    best:"pause",
    win:"עצירה קצרה. נשימה. המשפט נשאר לא מושלם — ולכן סוף סוף יוצא.",
    miss:"גם ניסיון לא מושלם בכלי הוא עדיין תזוזה קדימה."
  }
};
const DBT_TOOLS = {
  pause:{icon:"⏸️", name:"לעצור רגע", desc:"לא להגיב מהדחף הראשון."},
  facts:{icon:"🔎", name:"בדיקת עובדות", desc:"להפריד בין מה שקרה לבין הסיפור שהראש מוסיף."},
  wise:{icon:"🧠", name:"מוח חכם", desc:"להחזיק גם רגש וגם מציאות."},
  boundary:{icon:"🧱", name:"גבול קצר", desc:"משפט קצר וברור בלי נאום ובלי התנצלות ארוכה."},
  effective:{icon:"🎯", name:"פעולה יעילה", desc:"מה מקדם אותי עכשיו, גם אם זה לא מושלם?"}
};
function startDBTMiniGame(contextId, onDone){
  if(!G.dbt) G.dbt={done:{}, tools:{}};
  const ctx=DBT_CONTEXTS[contextId] || DBT_CONTEXTS.fred;
  let html = `<p>${esc(ctx.setup)}</p>
    <p class="dbt-mini-note">זה מיני־גיים על ויסות ותגובה. הוא לא טיפול ולא מחליף שיחה עם איש מקצוע.</p>
    <div class="dbt-tool-grid">`;
  Object.keys(DBT_TOOLS).forEach(k=>{
    const t=DBT_TOOLS[k];
    html += `<button class="dbt-tool-btn ${k===ctx.best?'best':''}" data-tool="${esc(k)}">
      <b>${t.icon} ${esc(t.name)}</b><br><small>${esc(t.desc)}</small>
    </button>`;
  });
  html += `</div>`;
  modal("🧠 "+ctx.title, html, [{t:"חזרה"}]);
  setTimeout(()=>{
    document.querySelectorAll(".dbt-tool-btn").forEach(btn=>{
      tapBtn(btn, ()=>{
        const tool=btn.getAttribute("data-tool");
        const good=tool===ctx.best;
        document.getElementById("modal").classList.add("hidden");
        G.dbt.done[contextId]=true;
        G.dbt.tools[tool]=(G.dbt.tools[tool]||0)+1;
        addAnx(good?-8:-3);
        if(typeof qStart==="function") qStart("q_dbt_intro");
        if(typeof qDone==="function" && Object.keys(G.dbt.done).length>=2 && G.quests.q_dbt_intro!=="done") qDone("q_dbt_intro");
        toast("🧠", good ? "כלי יעיל: "+DBT_TOOLS[tool].name : "ניסיון כלי: "+DBT_TOOLS[tool].name, "quest");
        say([{s:"dbt",t: good ? ctx.win : ctx.miss}], ()=>{
          if(typeof onDone==="function") onDone(good, tool);
          if(typeof updateObjective==="function") updateObjective();
          if(typeof autosave==="function") autosave();
        });
      });
    });
  }, 0);
}

/* משטחי אמנות: פחים וארונות חשמל נוספים, לא חוסמים התקדמות אם אין מדבקות */
function lmArtSurfaceAvailable(id){
  if(!G) return false;
  const flagId="placed_eye_"+G.scene+"_"+id;
  return !hasFlag(flagId) && (G.quests.q_eyes==="active" || G.quests.q_eyes==="done" || G.quests.q_art_surfaces==="active");
}
function lmPlaceArtSurface(label, id){
  if(G.quests.q_art_surfaces!=="done" && G.quests.q_art_surfaces!=="active") qStart("q_art_surfaces");
  if(!G.inv.eye_stickers || G.inv.eye_stickers<=0){
    G.inv.eye_stickers=1;
    toast("👁️","מדבקת חירום נמצאה בכיס. יערה כנראה צפתה את זה.");
  }
  placeEye(label, id);
  setTimeout(()=>{
    const done=Object.keys(G.flags||{}).filter(k=>k.indexOf("placed_eye_")===0 && (
      k.includes("extra") || k.includes("cabinet") || k.includes("bin") || k.includes("bus") || k.includes("mail")
    )).length;
    if(G.quests.q_art_surfaces==="active" && done>=5) qDone("q_art_surfaces");
  }, 100);
}
function lmPushHotspot(sceneId, hs, pos){
  if(!SCENES[sceneId]) return;
  if(!SCENES[sceneId].hotspots.some(h=>h.id===hs.id)) SCENES[sceneId].hotspots.push(hs);
  if(typeof HOT3D!=="undefined"){
    HOT3D[sceneId]=HOT3D[sceneId]||{};
    if(pos) HOT3D[sceneId][hs.id]=pos;
  }
}
function lmFindHotspot(sceneId, id){
  const sc=SCENES[sceneId]; if(!sc) return null;
  return sc.hotspots.find(h=>h.id===id);
}

/* הוספת פחים / ארונות חשמל / שלטים אמיתיים */
if(typeof SCENES!=="undefined"){
  lmPushHotspot("alley", {id:"eyespot_extra_bin1", x:47, y:34, icon:"👁️", label:"פח צדדי עם שריטה", kind:"ex", cond:()=>lmArtSurfaceAvailable("eyespot_extra_bin1"), run(){ lmPlaceArtSurface("הפח הצדדי בסמטה","eyespot_extra_bin1"); }}, [3,-4]);
  lmPushHotspot("alley", {id:"eyespot_extra_cabinet1", x:58, y:42, icon:"👁️", label:"ארון חשמל נמוך", kind:"ex", cond:()=>lmArtSurfaceAvailable("eyespot_extra_cabinet1"), run(){ lmPlaceArtSurface("ארון החשמל הנמוך","eyespot_extra_cabinet1"); }}, [5,-3]);
  lmPushHotspot("market", {id:"eyespot_extra_bus1", x:70, y:35, icon:"👁️", label:"שלט אוטובוס עיוור", kind:"ex", cond:()=>lmArtSurfaceAvailable("eyespot_extra_bus1"), run(){ lmPlaceArtSurface("שלט האוטובוס בשוק","eyespot_extra_bus1"); }}, [6,-5]);
  lmPushHotspot("market", {id:"eyespot_extra_mail1", x:13, y:75, icon:"👁️", label:"תיבת דואר חלודה", kind:"ex", cond:()=>lmArtSurfaceAvailable("eyespot_extra_mail1"), run(){ lmPlaceArtSurface("תיבת הדואר החלודה","eyespot_extra_mail1"); }}, [-9,5]);
  lmPushHotspot("cityhall_low", {id:"eyespot_extra_formcabinet", x:25, y:52, icon:"👁️", label:"ארון טפסים בלי מבט", kind:"ex", cond:()=>lmArtSurfaceAvailable("eyespot_extra_formcabinet"), run(){ lmPlaceArtSurface("ארון הטפסים בקומה מינוס 106","eyespot_extra_formcabinet"); }}, [-5,4]);
  lmPushHotspot("trash_archive", {id:"eyespot_extra_archivebin", x:63, y:55, icon:"👁️", label:"פח ארכיון שמחכה לתפקיד", kind:"ex", cond:()=>lmArtSurfaceAvailable("eyespot_extra_archivebin"), run(){ lmPlaceArtSurface("פח הארכיון שמחכה לתפקיד","eyespot_extra_archivebin"); }}, [5,4]);
  lmPushHotspot("baryohai", {id:"eyespot_extra_staircabinet", x:30, y:48, icon:"👁️", label:"ארון חשמל בחדר מדרגות", kind:"ex", cond:()=>lmArtSurfaceAvailable("eyespot_extra_staircabinet"), run(){ lmPlaceArtSurface("ארון החשמל בחדר המדרגות","eyespot_extra_staircabinet"); }}, [-6,3]);
  lmPushHotspot("printshop", {id:"eyespot_extra_backdoor", x:78, y:66, icon:"👁️", label:"דלת אחורית של בית הדפוס", kind:"ex", cond:()=>lmArtSurfaceAvailable("eyespot_extra_backdoor"), run(){ lmPlaceArtSurface("הדלת האחורית של בית הדפוס","eyespot_extra_backdoor"); }}, [8,5]);
}

/* Purpose pass לדמויות: כל אחת נותנת כלי/משימה/המשך */
function lmNpcQuestDone(q){ return G.quests && G.quests[q]==="done"; }
function lmSetHotspotRun(sceneId, id, fn){
  const h=lmFindHotspot(sceneId,id);
  if(h) h.run=fn;
}
if(typeof SCENES!=="undefined"){
  lmSetHotspotRun("market","shosh", function(){
    flag("met_shosh");
    if(!lmNpcQuestDone("q_shosh_boundary")){
      qStart("q_shosh_boundary");
      startDBTMiniGame("shosh", ()=>{ qDone("q_shosh_boundary"); });
    } else dlg("d_shosh_chat");
  });
  lmSetHotspotRun("market","chen", function(){
    flag("met_chen");
    if(!lmNpcQuestDone("q_chen_boundary")){
      qStart("q_chen_boundary");
      startDBTMiniGame("chen", ()=>{ qDone("q_chen_boundary"); flag("kibbutz_open"); unlockDistrict&&unlockDistrict("kibbutz"); toast("🌾","נפתח במפה: הקיבוץ שלא הזמין"); });
    } else dlg("d_chen_chat");
  });
  lmSetHotspotRun("alley","ariela", function(){
    flag("met_ariela");
    if(!lmNpcQuestDone("q_ariela_absence")){
      qStart("q_ariela_absence");
      startDBTMiniGame("ariela", ()=>{ qDone("q_ariela_absence"); flag("kibbutz_open"); unlockDistrict&&unlockDistrict("kibbutz"); toast("🌾","נפתח במפה: הקיבוץ שלא הזמין"); });
    } else dlg("d_ariela_chat");
  });
}

/* אזור חדש: הקיבוץ שלא הזמין */
if(typeof DISTRICTS!=="undefined" && !DISTRICTS.kibbutz){
  DISTRICTS.kibbutz={name:"הקיבוץ שלא הזמין", icon:"🌾", x:22, y:22, scene:"kibbutz", req:"kibbutz_open"};
}
if(typeof SCENES!=="undefined" && !SCENES.kibbutz){
  SCENES.kibbutz={
    name:"הקיבוץ שלא הזמין", icon:"🌾", bg:"factory",
    caption:"דשא גזור מדי, חדר אוכל שזוכר יותר מדי, ולוח מודעות שלא הזמין אותך לשום דבר.",
    hotspots:[
      {id:"notice_board", x:28, y:42, icon:"📌", label:"לוח מודעות", kind:"ex",
        run(){ qStart("q_kibbutz"); say([{s:"board_k",t:"על הלוח תלויה הזמנה ישנה. השם של אורי לא שם. זה לא חדש, אבל עכשיו הוא רואה את זה בלי להתכווץ."},{s:"eilam",t:"לא כל רשימה שאין בה אותי היא גזר דין."}]); }},
      {id:"dining_room", x:55, y:50, icon:"🍽️", label:"חדר האוכל", kind:"ex",
        run(){ qStart("q_kibbutz"); startDBTMiniGame("kibbutz", ()=>{ flag("kibbutz_dining_seen"); }); }},
      {id:"former_friend", x:72, y:58, icon:"🧍", label:"גיל", kind:"talk",
        run(){ qStart("q_kibbutz"); say([{s:"former",t:"וואו. שנים. לא ידעתי אם אתה... עדיין מצייר."},{s:"eilam",t:"אני מצייר. פשוט לא בשביל שתדעו."},{s:"dan",t:"זו הייתה תשובה של בן אדם בריא יחסית. אני מתעד.", cond:()=>inParty("dan")}]); flag("kibbutz_friend_spoken"); }},
      {id:"group_boss", x:50, y:24, icon:"👥", label:"הקבוצה (קרב רגשי)", kind:"fight", cond:()=>G.quests.q_kibbutz==="active" && !hasFlag("res_kibbutz_group"),
        run(){ startDBTMiniGame("kibbutz", ()=>{ startBoss("kibbutz_group", {scene:"kibbutz", onWin:()=>{ qDone("q_kibbutz"); flag("res_kibbutz_group"); }}); }); }},
      {id:"kibbutz_bin_eye", x:18, y:70, icon:"👁️", label:"פח ליד חדר האוכל", kind:"ex", cond:()=>lmArtSurfaceAvailable("kibbutz_bin_eye"), run(){ lmPlaceArtSurface("הפח ליד חדר האוכל","kibbutz_bin_eye"); }},
      {id:"kibbutz_cabinet_eye", x:82, y:35, icon:"👁️", label:"ארון חשמל ליד המדשאה", kind:"ex", cond:()=>lmArtSurfaceAvailable("kibbutz_cabinet_eye"), run(){ lmPlaceArtSurface("ארון החשמל ליד המדשאה","kibbutz_cabinet_eye"); }},
      {id:"exit_map", x:92, y:42, icon:"🗺️", label:"חזרה למפה", kind:"exit", run(){ openMap(); }}
    ]
  };
}
if(typeof HOT3D!=="undefined" && !HOT3D.kibbutz){
  HOT3D.kibbutz={notice_board:[-6,-2], dining_room:[0,-3], former_friend:[5,1], group_boss:[0,-8], kibbutz_bin_eye:[-7,5], kibbutz_cabinet_eye:[8,-4], exit_map:[10,0]};
}

/* פתיחת קיבוץ גם אחרי דיאלוגים רלוונטיים — לא כופה אותו על העלילה הראשית */
const _lmGetCurrentObjective = (typeof getCurrentObjective==="function") ? getCurrentObjective : null;
if(_lmGetCurrentObjective){
  getCurrentObjective = function(){
    if(G && G.quests && G.quests.q_kibbutz==="active" && G.quests.q_kibbutz!=="done"){
      if(!hasFlag("kibbutz_friend_spoken")) return {scene:"kibbutz", hotspot:"former_friend", short:"דבר עם גיל", text:"🌾 בקיבוץ: דבר עם הגיל בלי לבקש אישור"};
      if(!hasFlag("res_kibbutz_group")) return {scene:"kibbutz", hotspot:"group_boss", short:"פגוש את הקבוצה", text:"🌾 פגוש את הקבוצה — אפשר בדיבור, DBT או קרב רגשי"};
    }
    if(G && G.quests && G.quests.q_art_surfaces==="active" && G.quests.q_art_surfaces!=="done"){
      return {scene:G.scene||"alley", hotspot:null, short:"הוסף אמנות רחוב", text:"👁️ חפש פח או ארון חשמל עם סימן עין והוסף נראות לעיר"};
    }
    return _lmGetCurrentObjective();
  };
}

/* אשף משחק חדש מתוקן: סוג חוויה != קושי */
if(typeof NGS!=="undefined"){
  openNewGameSetup = function(){
    const base = (G && G.settings) ? G.settings : freshState().settings;
    const inheritedMode = base.gameMode || (G&&G.gameMode) || "balanced";
    NGS = {
      step:0,
      gameMode: inheritedMode,
      difficulty: (G && ["story","normal","hard"].includes(G.difficulty)) ? G.difficulty : "normal",
      settings:Object.assign({}, freshState().settings, base, {gameMode:inheritedMode})
    };
    $("#title-screen").classList.add("hidden");
    $("#new-game-setup").classList.remove("hidden");
    ngsRender();
  };
  ngsRender = function(){
    if(!NGS) return;
    const stepKey=NGS_STEPS[NGS.step];
    const pct=Math.round(((NGS.step+1)/NGS_STEPS.length)*100);
    $("#ngs-progress-fill").style.width=pct+"%";
    $("#ngs-step-label").textContent="אפשר לשנות בכל רגע בהגדרות";
    const body=$("#ngs-body"); body.innerHTML="";
    const s=NGS.settings;
    if(stepKey==="experience"){
      body.appendChild(el("h3","ngs-q","איך אתה רוצה לשחק?"));
      const grid=el("div","ngs-grid"); body.appendChild(grid);
      [
        ["story","📖","סיפור","יותר רמזים וקרבות סלחניים."],
        ["balanced","⚖️","מאוזן","סיפור, חקירה וקרבות."],
        ["tactical","🎯","טקטי","פחות רמזים, יותר טקטיקה."],
        ["pabloChaos","🐈","כאוס של פיץ","מאוזן, עם הפתעות של פיץ."]
      ].forEach(([val,icon,title,desc])=>{
        grid.appendChild(ngsCard({sel:NGS.gameMode===val, icon, title, desc, onPick:()=>{ NGS.gameMode=val; NGS.settings.gameMode=val; NGS.difficulty=val==="story"?"story":val==="tactical"?"hard":"normal"; if(val==="story") s.hints="high"; if(val==="tactical") s.hints="low"; }}));
      });
    } else if(stepKey==="difficulty"){
      body.appendChild(el("h3","ngs-q","כמה קשים הקרבות צריכים להיות?"));
      const grid=el("div","ngs-grid"); body.appendChild(grid);
      [
        ["story","🌱","קל","קרבות סלחניים."],
        ["normal","➖","רגיל","הקושי המומלץ."],
        ["hard","🔥","קשה","אויבים חזקים יותר."]
      ].forEach(([val,icon,title,desc])=>{
        grid.appendChild(ngsCard({sel:NGS.difficulty===val, icon, title, desc, onPick:()=>{ NGS.difficulty=val; }}));
      });
    }
    // Warn before the final action even though the redundant summary page is gone.
    if(NGS.step===NGS_STEPS.length-1 && storGet(slotKey("auto")))
      body.appendChild(el("div","ngs-warn","משחק חדש יחליף את השמירה האוטומטית."));
    const nextBtn=$("#ngs-next"), backBtn=$("#ngs-back");
    const isLast=NGS.step===NGS_STEPS.length-1;
    nextBtn.textContent=isLast?"התחל את הסיפור":"הבא";
    nextBtn.classList.toggle("start", isLast);
    backBtn.style.visibility=NGS.step===0?"hidden":"visible";
  };
  startNewGameWithSettings = function(){
    const chosen = NGS ? {difficulty:NGS.difficulty, gameMode:NGS.gameMode, settings:NGS.settings} : null;
    $("#new-game-setup").classList.add("hidden");
    NGS=null;
    newGame();
    if(chosen){
      G.difficulty=chosen.difficulty||"normal";
      Object.assign(G.settings, chosen.settings||{});
      G.settings.gameMode=chosen.gameMode||chosen.settings?.gameMode||"balanced";
      G.gameMode=G.settings.gameMode;
      lmEnsureGameMode(G);
      if(typeof applySettings==="function") applySettings();
      if(typeof saveSettingsToStorage==="function") saveSettingsToStorage();
      if(typeof autosave==="function") autosave();
    }
  };
  saveSettingsToStorage = function(){
    try{ if(G && G.settings) storSet("lm_global_settings", JSON.stringify({settings:G.settings, difficulty:G.difficulty, gameMode:G.settings.gameMode||G.gameMode||"balanced"})); }catch(e){}
  };
}

/* כפתורי התחלה: ודא שסגנון הקושי/חוויה נשמר גם בשמירות חדשות */
const _lmNewGame = (typeof newGame==="function") ? newGame : null;
if(_lmNewGame){
  newGame = function(){
    _lmNewGame();
    lmEnsureGameMode(G);
  };
}

/* אחרי טעינה / חזרה — עדכון פאנלים */
setTimeout(()=>{
  try{ if(G) lmEnsureGameMode(G); }catch(e){}
  try{ if(typeof updateObjective==="function") updateObjective(); }catch(e){}
},0);

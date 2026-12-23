
/* ==== bridge3d.js ==== */
/* ============ OROLOGIA 3D — גשר לוגיקה↔תלת-ממד ============ */
"use strict";

/* מיקומי אינטראקציה תלת-ממדיים לכל מחוז (x,z בעולם) */
const HOT3D = {
  alley:{ wall:[0,-6], pablo:[4,4], dan:[1,5], adi:[-4,5], ariela:[6,3], eyes:[-7,3], mailbox:[8,5], eyespot1:[-2,-3], eyespot3:[2,-1], mirrorspot1:[5,1], mirrorspot3:[-5,2], inspector:[7,2], training1:[-8,7], patrol_alley:[-4.8,-5], exit_map:[10,0] },
  market:{ shop:[-8,2], latifa:[3,-3], parade_sq:[7,4], mural_m:[-11.2,-0.8], training2:[9,6], shosh:[-2,5], rafi:[4,6], chen:[-6,6], andy_m:[0,-2], eyespot2:[-5,-3], eyespot4:[2,-5], eyespot5:[-3,3], mirrorspot2:[1,4], mirrorspot4:[6,-4], patrol_market:[5.6,-1], exit_map:[11,0] },
  clock:{ yechiel:[-8,4], judge_hall:[0,-4], archive:[6.1,-4], mural_c:[-3.8,-5.7], training3:[9,6], patrol_clock:[-4,2], exit_map:[11,0] },
  roof:{ nora:[5.4,-1.3], nest:[-6,-6], luna_spot:[1,-8.5], mural_r:[-9,-3], patrol_roof:[2,4], exit_map:[11,0] },
  factory:{ miko:[7,4], mother_hall:[0,-6], quiet_people:[-8,4], mural_f:[-3.2,-5.2], training4:[9,6], patrol_factory:[4,-2], exit_map:[11,0] },
  station:{ silent:[0,-6], board:[7,2], mural_s:[-7.2,-2.8], patrol_station:[-4,4], exit_map:[11,0] },
  under:{ leech_lair:[0,-6], heart_ruins:[7,-6], mural_u:[-11,-1.2], training5:[8,8], patrol_under:[-4,3], exit_map:[11,0] },
  reservoir:{ finale:[0,-8], exit_map:[11,0] },
  /* פרק 2 */
  cityhall_low:{ reception:[-6,2], moked_booth:[-2,-3], archive_worker:[3,-2], lostform_spot:[0,4], patrol_cityhall:[6,2], uniform_hall:[0,-7], exit_map:[10,0] },
  trash_archive:{ bin_first:[-6,0], bin_old:[-1,2], bin_formal:[4,-1], bin_new:[-3,-5], sign_jealous:[7,-4], eyespot6:[2,5], patrol_trash:[-8,4], eraser_den:[0,-8], exit_map:[10,0] },
  baryohai:{ yechiel_l:[-5,-1], yechiel_robot:[0,-4], alisa:[5,0], clause_wall:[-1,4], stairs_secret:[-8,5], patrol_bary:[8,4], vaad_door:[5,-6], exit_map:[10,1] },
  printshop:{ client_sp:[-6,-1], shift_desk:[0,1], press_machine:[5,-3], pdf_corner:[-3,5], urgent_sign:[8,3], fred_echo:[2,6], client_desk:[0,-8], exit_map:[10,0] },
  fredroom:{ sentences_wall:[-5,-2], covered_mirror:[4,-1], sketch_pile:[-1,4], fred_door:[0,-7], exit_map:[9,1] },
  /* פרק 3 */
  notmydept:{ notus_desk:[-6,0], referral_hall:[0,3], holdmusic_spot:[5,-1], complaint_box:[-3,5], director_office:[0,-8], exit_map:[10,0] },
  bridge:{ bridge_mid:[0,1], keeper_spot:[0,-6], doubt_edge:[-7,4], daydream_rail:[7,4], exit_map:[9,1] },
};
const HOT3D_MESH = {
  mural:(sceneId,hid,painted)=>window.LM55&&LM55.ready()&&LM55.mural?LM55.mural(sceneId,painted):muralWall3D(0,0, Math.PI, painted, {market:PAL.gold,clock:0x8fb7ff,roof:PAL.lime,factory:PAL.grey,station:PAL.purple,under:PAL.cyan}[sceneId]||PAL.pink),
};

/* דורס enterScene כדי לטעון סביבה תלת-ממדית + אינטראקציות */
const _enterScene2D = enterScene;
const TRANSITION_LINES = [
  "בודק אם הפח קיבל אישור…",
  "מערבב צבעים שלא עברו ועדה…",
  "מחפש קיר שעדיין לא נמחק…",
  "שואל את פיץ מי אשם…",
  "ממתין לתשובת העירייה (90 ימי עסקים)…",
  "מנגב סיד מעין ישנה…",
];
enterScene = function(id, silent){
  // מגן יציבות: אל תיכנס לעולם 3D אם המנוע לא מוכן
  if(typeof canUse3D==="function" && !canUse3D()){
    if(typeof show3DLoadError==="function") show3DLoadError();
    if(typeof titleScreen==="function") titleScreen();
    return;
  }
  const changing = G.scene && G.scene!==id && G.started && !silent;
  if(changing && !G.settings.reduceMotion){
    const ov=document.getElementById("scene-transition") || (()=>{ const d=document.createElement("div"); d.id="scene-transition"; document.body.appendChild(d); return d; })();
    ov.textContent=TRANSITION_LINES[Math.floor(Math.random()*TRANSITION_LINES.length)];
    ov.classList.add("show"); setTimeout(()=>ov.classList.remove("show"), 700);
  }
  G.scene=id;
  if(!G.visited.includes(id)){ G.visited.push(id); flag("visited_"+sceneDistrict(id)); }
  if(typeof resetPatrols==="function") resetPatrols(); // סיורי עירייה חוזרים בכל כניסה
  const sc=SCENES[id];
  // הסתר מסכים אחרים
  $$(".screen").forEach(s=>s.classList.add("hidden"));
  document.getElementById("menu-screen").classList.add("hidden");
  document.getElementById("map-screen").classList.add("hidden");
  document.getElementById("combat-screen").classList.remove("overlay3d");
  document.body.classList.remove("in-combat");  // מחזיר פקדי חקירה
  { const bo=document.getElementById("battle-objective"); if(bo) bo.classList.add("hidden"); }
  refreshHUD();
  { const cap=document.getElementById("scene-caption3d");
    if(cap){ cap.textContent=sc.caption; cap.style.opacity="0.9";
      clearTimeout(W3._capTimer);
      W3._capTimer=setTimeout(()=>{ if(cap) cap.style.opacity="0"; }, 4500); // דוהה אחרי כמה שניות
    } }
  W3.mode="explore";
  document.getElementById("world3d-screen").classList.remove("hidden");
  document.getElementById("hud3d").classList.remove("hidden");
  // בניית עולם 3D — עטוף כדי שכשל לא ישבור את המשחק
  try{
    loadEnv3D(id);
    buildScene3DInteractables(id);
  }catch(e){
    console.error("3D scene build error:", e);
    // fallback מינימלי: רצפה + שחקן כדי שאפשר יהיה לשחק
    try{ minimalScene3D(id); }catch(e2){ console.error("minimal scene failed:", e2); }
  }
  start3DLoop();  // תמיד מתחיל את הלולאה
  if(typeof dbg==="function") dbg("נכנס לסצנה: "+id+" | interactables="+W3.interactables.length+" | loop="+(W3.raf!=null));
  // מוזיקת חקירה לפי אווירת המחוז
  if(typeof MUSIC!=="undefined"){ try{
    const calm=["reservoir","under"].includes(id);       // מקומות שקטים/מופנמים
    const tense=["clock","factory"].includes(id);         // מחוזות של עירייה/מכונות
    MUSIC.play(calm?"calm":tense?"tension":"town");
  }catch(e){} }
  const mh=document.getElementById("move-hint");
  if(mh){ mh.style.opacity="1"; mh.style.transition="opacity .8s"; clearTimeout(W3._mhT); W3._mhT=setTimeout(()=>{ mh.style.opacity="0"; }, 7000); }
  updateObjective();
  if(!silent){ journal("הגעה: "+sc.name); autosave();
    // מבנה עלילתי: בדיקת קידום מערכה + תגובת עיר לפי נראות
    if(typeof checkActProgress==="function") checkActProgress();
    if(typeof maybeCityResponse==="function") setTimeout(()=>maybeCityResponse(), 2500);
    // רגע אורי — כניסה ראשונה למחוז חדש (לא הסמטה)
    if(typeof triggerMoment==="function" && id!=="alley" && !G.momentsSeen?.first_district){
      setTimeout(()=>triggerMoment("first_district"), 900);
    }
  }
};

// מערכת מטרה — אומרת לשחקן מה לעשות עכשיו
/* ============================================================
   STORY DIRECTOR — מוביל את השחקן צעד-אחר-צעד בצורה ברורה
   ============================================================ */
function getCurrentObjective(){
  const eyes=G.eyesPlaced||0, mirrors=G.mirrorsPlaced||0;
  if(!hasFlag("beat_malbin")){
    return {scene:"alley", hotspot:"wall", short:"הילחם על הקיר",
      text:"לך אל הקיר הגדול 🧱 בסמטה והילחם במוחק"};
  }
  if(!inParty("dan")){
    return {scene:"alley", hotspot:"dan", short:"דבר עם רון",
      text:"רון ❤️ מחכה בסמטה. דבר איתו"};
  }
  if(!hasFlag("q_eyes_started")){
    return {scene:"alley", hotspot:"adi", short:"דבר עם יערה",
      text:"יערה 🌻 בסמטה רוצה להראות לך משהו. דבר איתה"};
  }
  if(G.quests.q_eyes==="active" && eyes<EYE_TARGET){
    const spot = nearestEyeSpot();
    return {scene:spot.scene, hotspot:spot.id, short:"הדבק עין ("+eyes+"/"+EYE_TARGET+")",
      text:"👁️ הדבק עיניים בעיר ("+eyes+"/"+EYE_TARGET+"). חפש פח או ארון עם 👁️"};
  }
  if((eyes>=2 || G.quests.q_eyes==="done") && !hasFlag("met_inspector")){
    return {scene:"alley", hotspot:"inspector", short:"התמודד עם הפקח",
      text:"📋 פקח חותם מחכה בסמטה. התמודד איתו — בדיבור או בכוח"};
  }
  if(!hasFlag("res_parade")){
    return {scene:"market", hotspot:"parade_sq", short:"כיכר המצעד",
      text:"🎺 לך לשוק הפליז 🎪 ומצא את כיכר המצעד. פתח את המפה 🗺️"};
  }
  if(!inParty("andy")){
    return {scene:"market", hotspot:"andy_m", short:"דבר עם אסף",
      text:"🧠 אסף יושב על ספסל בשוק. דבר איתו"};
  }
  if(G.quests.q_mirrors==="active" && mirrors<MIRROR_TARGET){
    const spot=nearestMirrorSpot();
    return {scene:spot.scene, hotspot:spot.id, short:"הצב מראה ("+mirrors+"/"+MIRROR_TARGET+")",
      text:"🪞 הצב מראות על ציוד ישן ("+mirrors+"/"+MIRROR_TARGET+"). חפש 🪞"};
  }
  // רשת ביטחון: אסף הצטרף אך משימת המראות לא פעילה ולא הושלמה — הפעל אותה
  if(inParty("andy") && G.quests.q_mirrors!=="done" && mirrors<MIRROR_TARGET){
    if(typeof qStart==="function" && G.quests.q_mirrors!=="active") qStart("q_mirrors");
    const spot=nearestMirrorSpot();
    return {scene:spot.scene, hotspot:spot.id, short:"הצב מראה ("+mirrors+"/"+MIRROR_TARGET+")",
      text:"🪞 הצב מראות על ציוד ישן ("+mirrors+"/"+MIRROR_TARGET+"). חפש 🪞"};
  }
  const bossChain=[
    {flag:"res_judge", scene:"clock", hotspot:"judge_hall", name:"השופט מטוטלת ⚖️", district:"מגדל השעון"},
    {flag:"res_birdking", scene:"roof", hotspot:"nest", name:"מלך הציפורים 🦅", district:"הגגות"},
    {flag:"res_mother", scene:"factory", hotspot:"mother_hall", name:"גברת קיטור 🏭", district:"המפעל"},
    {flag:"res_train", scene:"station", hotspot:"silent", name:"רכבת הדממה 🚂", district:"התחנה"},
    {flag:"res_leech", scene:"under", hotspot:"leech_lair", name:"לוגם הזיכרונות 🪼", district:"העיר התחתית"},
  ];
  for(const b of bossChain){
    if(!hasFlag(b.flag)){
      if(!districtUnlocked(b.scene)){
        return {scene:null, hotspot:null, short:"פתח מחוזות חדשים",
          text:"🗺️ המשך לפתוח מחוזות. פתח את המפה וחפש את "+b.district};
      }
      return {scene:b.scene, hotspot:b.hotspot, short:"הבוס: "+b.name,
        text:"⚔️ לך אל "+b.district+" ומצא את "+b.name+". פתח את המפה 🗺️"};
    }
  }
  /* ── פרק 2: מבצע חזות אחידה — קשת אפית לפני הסוף ── */
  if(!hasFlag("ch2_open")){
    return {scene:"alley", hotspot:"ch2_notice", short:"קראו את המודעה",
      text:"📜 מודעה עירונית חדשה בסמטה. משהו על 'חזות אחידה'. כדאי לקרוא."};
  }
  const ch2Chain=[
    {flag:"res_uniform", scene:"cityhall_low", hotspot:"uniform_hall", name:"המנהל סרגל 🏛️", district:"קומה מינוס 106"},
    {flag:"res_eraser", scene:"trash_archive", hotspot:"eraser_den", name:"מוחק המדבקות 🧽", district:"ארכיון הפחים"},
    {flag:"res_vaad", scene:"baryohai", hotspot:"vaad_door", name:"מועצת הטיח 🏢", district:"בר יוחאי 3"},
    {flag:"res_client", scene:"printshop", hotspot:"client_desk", name:"מר תיקונים 💼", district:"בית הדפוס"},
  ];
  for(const b of ch2Chain){
    if(!hasFlag(b.flag)){
      if(!districtUnlocked(b.scene)){
        return {scene:null, hotspot:null, short:"פתח את "+b.district,
          text:"🗺️ "+b.district+" עדיין נעול. פתח את המפה — הדרישה כתובה שם"};
      }
      return {scene:b.scene, hotspot:b.hotspot, short:b.name,
        text:"⚔️ לך אל "+b.district+" והתמודד עם "+b.name+". פתח את המפה 🗺️"};
    }
  }
  if(!hasFlag("fred_named")){
    return {scene:"printshop", hotspot:"fred_echo", short:"מי זה הקול",
      text:"🌒 בית הדפוס שקט אחרי הלקוח. קול מוכר בין המכונות — הפעם תקשיבו לו יחד"};
  }
  if(!hasFlag("res_fred")){
    if(!districtUnlocked("fredroom")){
      return {scene:null, hotspot:null, short:"החדר של אפר",
        text:"🗺️ החדר של אפר מחכה במפה — הפעם נכנסים יחד"};
    }
    return {scene:"fredroom", hotspot:"fred_door", short:"אפר, ליד ההגה",
      text:"🌒 היכנסו לחדר של אפר. לא כדי להשמיד — כדי להזיז אותו מההגה"};
  }
  /* ── פרק 3: אחרי אפר — הקצה האחרון לפני הסוף ── */
  if(!hasFlag("ch3_open")){
    return {scene:"alley", hotspot:"ch3_morning", short:"בוקר חדש",
      text:"🌅 חזרו לסמטה, לקיר הראשון. משהו באורי השתנה מאז שאפר עבר למושב האחורי"};
  }
  if(!hasFlag("res_director")){
    if(!districtUnlocked("notmydept")){
      return {scene:null, hotspot:null, short:"מחלקת 'זה לא אצלנו'",
        text:"🗺️ מחלקת 'זה לא אצלנו' מחכה במפה — הקצה האחרון של השרשרת"};
    }
    return {scene:"notmydept", hotspot:"director_office", short:"המנהל עקיפין",
      text:"🏢 לכו למחלקת 'זה לא אצלנו' והגיעו למנהל — מי ששלח עליכם את כל העיר"};
  }
  if(!hasFlag("res_bridge_keeper")){
    if(!districtUnlocked("bridge")){
      return {scene:null, hotspot:null, short:"הגשר אל הדמיון",
        text:"🗺️ הגשר אל הדמיון נפתח במפה"};
    }
    return {scene:"bridge", hotspot:"keeper_spot", short:"סף",
      text:"🌉 עלו על הגשר אל הדמיון והתמודדו עם השומר שאומר שאי אפשר לעבור"};
  }
  if(!hasFlag("bridge_crossed")){
    return {scene:"bridge", hotspot:"bridge_mid", short:"חצו את הגשר",
      text:"🌉 סף הובס. עמדו באמצע הגשר וחצו אותו — יחד"};
  }
  if(!hasFlag("gate_open")){
    return {scene:null, hotspot:null, short:"התקרב לסוף",
      text:"🌀 חצית את הגשר. מאגר החלומות נפתח — חפש אותו במפה"};
  }
  if(!hasFlag("res_shadow")){
    return {scene:"reservoir", hotspot:"finale", short:"הבוס הסופי",
      text:"👤 מישהו מחכה במאגר החלומות. זה אתה. לך אליו"};
  }
  return {scene:null, hotspot:null, short:"העיר צבעונית",
    text:"🎨 שיחזרת את העיר. שוטט, צייר, ודבר עם מי שאהבת בדרך"};
}
function nearestEyeSpot(){
  const spots=[{id:"eyespot1",scene:"alley"},{id:"eyespot3",scene:"alley"},{id:"eyespot2",scene:"market"},{id:"eyespot4",scene:"market"},{id:"eyespot5",scene:"market"}];
  const undone=spots.filter(s=>!hasFlag("placed_eye_"+s.scene+"_"+s.id));
  return undone.find(s=>s.scene===G.scene) || undone[0] || spots[0];
}
function nearestMirrorSpot(){
  const spots=[{id:"mirrorspot1",scene:"alley"},{id:"mirrorspot3",scene:"alley"},{id:"mirrorspot2",scene:"market"},{id:"mirrorspot4",scene:"market"}];
  const undone=spots.filter(s=>!hasFlag("placed_mirror_"+s.scene+"_"+s.id));
  return undone.find(s=>s.scene===G.scene) || undone[0] || spots[0];
}
function updateObjective(){
  const ot=document.getElementById("objective-text");
  if(!ot) return;
  const obj=getCurrentObjective();
  G._objective=obj;
  ot.textContent="🎯 "+obj.text;
  // הפוך את הבאנר ללחיץ — לחיצה מובילה למטרה (פותח מפה אם היא במחוז אחר)
  const banner=document.getElementById("objective-banner");
  if(banner){
    banner.style.pointerEvents="auto"; banner.style.cursor="pointer";
    banner.onclick=()=>{
      if(typeof lmShowWhatNow==='function'){lmShowWhatNow();return;}
      if(typeof openMap==='function')openMap();
    };
  }
  if(typeof updateBeacon==="function") updateBeacon();
}

// סצנת חירום מינימלית אם הבנייה המלאה נכשלת
function minimalScene3D(id){
  LM_DISPOSE_SCENE(W3.scene, (function(){var k=[];try{if(typeof W3!=='undefined'&&W3){if(W3._targetMark)k.push(W3._targetMark);}}catch(e){}return k})());
  W3.interactables=[]; W3.colliders=[]; W3.particles=[];
  W3.scene.background=new THREE.Color(0x2a1f33);
  W3.scene.add(new THREE.AmbientLight(0xffffff,.8));
  const dl=new THREE.DirectionalLight(0xffffff,.8); dl.position.set(5,10,5); W3.scene.add(dl);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(80,80), new THREE.MeshStandardMaterial({color:0x2f241a}));
  ground.rotation.x=-Math.PI/2; W3.scene.add(ground); W3.ground=ground;
  W3.player=buildChar(CHAR_SPECS.eilam); W3.player.position.set(0,0,4); W3.scene.add(W3.player);
  W3.current=id;
  W3.camera.position.set(0,W3.camHeight,4+W3.camDist); W3.camera.lookAt(0,1.2,2);
  buildScene3DInteractables(id);
}

// מיפוי נקודת-קרב -> דגל פתרון הבוס (כדי להציג גביע כשהובס)
const BOSS_HOTSPOT_FLAG = {
  wall:"beat_malbin", parade_sq:"res_parade", judge_hall:"res_judge",
  nest:"res_birdking", mother_hall:"res_mother", silent:"res_train",
  leech_lair:"res_leech", luna_spot:"res_luna", finale:"res_shadow",
  uniform_hall:"res_uniform", eraser_den:"res_eraser", vaad_door:"res_vaad",
  client_desk:"res_client", fred_door:"res_fred",
  director_office:"res_director", keeper_spot:"res_bridge_keeper",
};
function buildScene3DInteractables(id){
  const sc=SCENES[id];
  const map=HOT3D[id]||{};
  sc.hotspots.forEach(h=>{
    if(h.cond && !h.cond()) return;
    const pos=map[h.id]; if(!pos) return;
    const isMural=h.kind==="mural";
    const painted=isMural && hasFlag("mural_"+id.replace("reservoir",""));
    let mesh=null, color=PAL.gold, dim=false;
    let icon=h.icon, label=h.label;
    // בוס שהובס — הפוך לגביע/זיכרון, לא קרב חוזר
    const bossFlag=BOSS_HOTSPOT_FLAG[h.id];
    const bossCleared = bossFlag && hasFlag(bossFlag);
    if(isMural){ mesh=HOT3D_MESH.mural(id,h.id, hasFlag(muralFlag(id))); color=PAL.pink; }
    if(h.kind==="exit"){ color=PAL.cyan; mesh=(window.LM55&&LM55.exitMesh&&LM55.exitMesh(id,h.id))||(typeof buildCityGate==="function"?buildCityGate():null); }
    if(h.kind==="fight"){
      color = bossCleared ? PAL.lime : PAL.red;
      if(bossCleared){ icon="🏆"; label=label+" (הושלם)"; dim=true; } // המשימה הושלמה — בלי זוהר-משימה
    }
    if(h.kind==="talk"){ color=PAL.lime;
      let who = h.id;
      if(!CHAR_SPECS[who]){ who = h.id.replace(/_.*$/,"") ; }
      if(window.LM55P&&LM55P.has(h.id)) mesh=LM55P.stand(h.id);
      else if(CHAR_SPECS[who]){ mesh=buildChar(CHAR_SPECS[who]); mesh.rotation.y=Math.PI; }
    }
    if(h.kind==="shop"){ color=PAL.gold; const stall=box(2,1.2,1.4,0x5a3a1a); stall.position.y=.6; mesh=stall; }
    // פחים ועמודים אמיתיים — משטחי האמנות של אורי
    if(h.id.indexOf("eyespot")===0 && typeof binMesh3D==="function"){ mesh=binMesh3D(false); color=PAL.pink; }
    if(h.id.indexOf("mirrorspot")===0 && typeof poleMesh3D==="function"){ mesh=poleMesh3D(false); color=PAL.cyan; }
    addInteractable(W3.scene, pos[0], pos[1], icon, label, color, ()=>{
      if(h.once) flag("hs_"+id+"_"+h.id);
      h.run();
    }, {mesh, dim, fight:h.kind==="fight" && !bossCleared, tall:h.kind==="exit", hotspotId:h.id, kind:h.kind, hid:h.id});
  });
  // ── האמנות שהושלמה נשארת בעולם: פח עם עין / עמוד עם מראה — בלי אור-משימה ──
  Object.keys(map).forEach(hid=>{
    const pos=map[hid];
    if(hid.indexOf("eyespot")===0 && hasFlag("placed_eye_"+id+"_"+hid) && typeof binMesh3D==="function"){
      const done=binMesh3D(true); done.position.set(pos[0],0,pos[1]); done.userData.doneArt="eye"; W3.scene.add(done);
    }
    if(hid.indexOf("mirrorspot")===0 && hasFlag("placed_mirror_"+id+"_"+hid) && typeof poleMesh3D==="function"){
      const done=poleMesh3D(true); done.position.set(pos[0],0,pos[1]); done.userData.doneArt="mirror"; W3.scene.add(done);
    }
  });
}
// בנייה מחדש של נקודות האינטראקציה בסצנה הנוכחית — לאחר שנקודה בוצעה
function rebuildSceneInteractables(){
  if(typeof W3==="undefined" || W3.mode!=="explore" || !W3.current) return;
  // הסר את כל האינטראקציות הקיימות מהסצנה
  if(W3.interactables){
    W3.interactables.forEach(it=>{ if(it.group && it.group.parent) it.group.parent.remove(it.group); });
  }
  // נקה גם את האמנות הדקורטיבית מהסבב הקודם (אחרת תוכפל בכל rebuild)
  if(W3.scene){ W3.scene.children.filter(c=>c.userData && c.userData.doneArt).forEach(c=>W3.scene.remove(c)); }
  W3.interactables=[];
  try{ buildScene3DInteractables(W3.current); }catch(e){ if(typeof dbg==="function") dbg("rebuild נכשל: "+e.message); }
  if(typeof updateBeacon==="function") updateBeacon(); // האור עובר תמיד ליעד העדכני
}
function muralFlag(id){ return "mural_"+id; }

function showTutorial(){
  const touch = (typeof matchMedia!=="undefined" && matchMedia("(pointer:coarse)").matches);
  const moveHtml = touch
    ? "<b>לתנועה:</b> לחצו על כל מקום ברצפה כדי ללכת לשם."
    : "<b>לתנועה:</b> לחצו על הרצפה כדי ללכת. לחצו על דמות או חפץ כדי לגשת אליהם.";
  const actHtml = touch
    ? "<b>לפעולה:</b> לכו אל נקודה זוהרת (או לחצו עליה ישירות), והפעולה תקרה אוטומטית. אפשר גם ללחוץ על הכפתור הגדול 👣."
    : "<b>לפעולה:</b> לכו אל נקודה זוהרת (או לחצו עליה ישירות). אפשר גם רווח / E, או הכפתור הגדול 👣.";
  modal("🎮 איך משחקים",
    `<p>${moveHtml}</p>
     <p>${actHtml}</p>
     <p><b>כל נקודה זוהרת</b> היא משהו לחקור — אנשים, קירות, אויבים או יציאה למפה. עמוד האור 🎯 מוביל אתכם למשימה הבאה.</p>
     <p style="color:var(--gold)">כל קרב אפשר לסיים <b>בכוח</b> או <b>בהבנה</b> (דרך 'דיבור'). כל השאר מוסבר במילון שבתפריט 📖.</p>`,
    [{t:"יאללה, בואו נתחיל!", primary:true}]);
}

/* ---------- קרב תלת-ממדי ---------- */
const CB3 = { allyMeshes:{}, foeMeshes:[], arena:null, active:null, anim:[] };

function enterCombat3D(){
  W3.mode="combat";
  document.getElementById("hud3d").classList.add("hidden");
  // בונה זירת קרב
  LM_DISPOSE_SCENE(W3.scene, (function(){var k=[];try{if(typeof W3!=='undefined'&&W3){if(W3._targetMark)k.push(W3._targetMark);}}catch(e){}return k})());
  W3.interactables=[]; W3.particles=[];
  const cfg=ENV3D[CB.opts.scene]||ENV3D.alley;
  // כיפת שמיים
  const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,
    uniforms:{ top:{value:new THREE.Color(cfg.sky)}, bot:{value:new THREE.Color(cfg.fog)} },
    vertexShader:`varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec3 vP; uniform vec3 top; uniform vec3 bot; void main(){ float h=normalize(vP).y; float t=clamp((h+0.15)*1.3,0.0,1.0); gl_FragColor=vec4(mix(bot,top,t),1.0);}`});
  W3.scene.add(new THREE.Mesh(new THREE.SphereGeometry(110,20,14), skyMat));
  W3.scene.fog=new THREE.Fog(cfg.fog, 24, 75);
  W3.scene.add(new THREE.AmbientLight(0xffffff,.85));
  const key=new THREE.DirectionalLight(0xffffff,1.2); key.position.set(4,12,10); key.castShadow=true;
  key.shadow.mapSize.set(1024,1024); W3.scene.add(key);
  const rim=new THREE.PointLight(cfg.accent||PAL.pink,1.4,60); rim.position.set(-4,7,2); W3.scene.add(rim);
  const fill=new THREE.PointLight(0xffe8c0,.9,50); fill.position.set(6,5,8); W3.scene.add(fill);
  // רצפת זירה
  const arena=new THREE.Mesh(new THREE.CircleGeometry(16,40), mat(cfg.ground,{roughness:.9}));
  arena.rotation.x=-Math.PI/2; arena.receiveShadow=true; W3.scene.add(arena);
  // דפוס מעגלי זוהר על הרצפה
  for(let ri=0;ri<3;ri++){ const ring=new THREE.Mesh(new THREE.RingGeometry(4+ri*4,4.15+ri*4,48), new THREE.MeshBasicMaterial({color:cfg.accent||PAL.gold, transparent:true, opacity:.18-ri*.04, side:THREE.DoubleSide}));
    ring.rotation.x=-Math.PI/2; ring.position.y=.03;ring.visible=false; W3.scene.add(ring); }
  const ring0=new THREE.Mesh(new THREE.TorusGeometry(15,.22,8,48), emat(cfg.accent||PAL.gold,.7));
  ring0.rotation.x=-Math.PI/2; ring0.position.y=.06; W3.scene.add(ring0);
  addAmbientParticles(cfg.accent);

  // בני ברית — קרוב למצלמה (קדמת הזירה), פונים אל האויב שברקע
  CB3.allyMeshes={};
  const allies=CB.allies.filter(a=>a.alive);
  allies.forEach((a,i)=>{
    const m=buildChar(CHAR_SPECS[a.id]);
    m.position.set((i-(allies.length-1)/2)*3.6, 0, 1.4);
    m.rotation.y=Math.PI; // פונים אל האויב (לתוך המסך)
    m.scale.setScalar(1.1);
    W3.scene.add(m); CB3.allyMeshes[a.id]=m;
    // הצמד רגליים לרצפה (Y=0) — המודלים שקעו מעט מתחת למפלס
    try{ if(typeof THREE!=='undefined'){ const box=new THREE.Box3().setFromObject(m); if(box.min.y<0) m.position.y += (0 - box.min.y) + 0.02; } }catch(e){}
  });
  // אויבים — ברקע, פונים אלינו. רחוקים מהמצלמה אז ריווח רחב כדי שלא יחפפו על המסך.
  CB3.foeMeshes=[];
  CB.foes.forEach((f,i)=>{
    let m;
    if(CB.boss && f===CB.boss) m=buildBoss(f.id);
    else { m=buildEnemy3D(f); }
    m.position.set((i-(CB.foes.length-1)/2)*4.6, 0, -3.5);
    // מודל רחב מדי (בוס) עם שכנים — מוקטן כדי לא לחפוף (לפני הצמדה לרצפה!)
    try{ if(typeof THREE!=='undefined' && CB.foes.length>1){ const box=new THREE.Box3().setFromObject(m); const w=box.max.x-box.min.x; if(w>2.6){ m.scale.multiplyScalar(2.6/w); } } }catch(e){}
    // פונים אל השחקן (ברירת מחדל של המודלים)
    W3.scene.add(m); CB3.foeMeshes.push(m); f._mesh=m;
    // הצמד רגליים לרצפה — אחרי כל שינוי קנה מידה
    try{ if(typeof THREE!=='undefined'){ const box=new THREE.Box3().setFromObject(m); if(Math.abs(box.min.y)>0.03) m.position.y += (0 - box.min.y) + 0.02; } }catch(e){}
  });
  // מצלמה קרב — מעט מאחורי הקבוצה ובצד (over-the-shoulder רך): רואים את הקבוצה מקרוב ואת האויב מולם
  W3.camera.position.set(-1.8, 4.6, 9.5); W3.camera.lookAt(0.4, 1.3, -1.5);
  show3D("world");
  start3DLoop();
}
function buildEnemy3D(f){
  const g=new THREE.Group();
  const b=box(1,1.4,1,f.mech?PAL.brassD:0x555); b.position.y=.8; g.add(b);
  const head=box(.6,.6,.6, f.mech?PAL.iron:0x777); head.position.y=1.7; g.add(head);
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.1,6,6), new THREE.MeshBasicMaterial({color:f.mech?PAL.red:PAL.gold}));
  eye.position.set(-.15,1.75,.32); const e2=eye.clone(); e2.position.x=.15; g.add(eye,e2);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  return g;
}
// עדכון תצוגת קרב 3D בהתאם ל-CB
function syncCombat3D(){
  CB.foes.forEach(f=>{ if(f._mesh){ f._mesh.visible=f.alive;
    if(f.stunned>0) f._mesh.rotation.z=Math.sin(W3.t2*8)*.12; else f._mesh.rotation.z*=.85;
    // ריחוף עדין
    const m=f._mesh;
    if(m.userData.groundY==null)m.userData.groundY=m.position.y;
    m.position.y=m.userData.groundY;
    if(G.settings.reduceMotion)m.rotation.z=0;
  } });
  CB.allies.forEach((a,i)=>{ const m=CB3.allyMeshes[a.id]; if(m){ m.visible=true; // 0.50: a fallen friend kneels on the stage instead of vanishing
    // נשימה עדינה
    const still=typeof LivingFX!=='undefined'?LivingFX.reduced():G.settings.reduceMotion;
    const br=still?1:1+Math.sin(W3.t2*2+i)*.012;
    if(m.userData.parts){const p=m.userData.parts;p.torso.scale.y=br;
      p.head.rotation.x=still?0:Math.sin(W3.t2*1.3+i)*.018;
      p.armL.rotation.x=still?0:Math.sin(W3.t2*1.6+i)*.035;
      p.armR.rotation.x=still?0:-Math.sin(W3.t2*1.6+i)*.035;
    }
    if(m.userData.groundY==null)m.userData.groundY=m.position.y;
    m.position.y=m.userData.groundY;
  } });
}
W3.animateCombat3D=function(dt){
  if(W3.mode!=="combat") return;
  syncCombat3D();
  // מצלמה מקיפה קלות
  const bob=Math.sin(W3.t2*.3)*2;
  W3.camera.position.x += (bob*0.4-W3.camera.position.x)*dt*.5;
  W3.camera.lookAt(0,2.2,-3);
  // סיבוב גלגלים/מסכות בוס
  CB3.foeMeshes.forEach(m=>{ if(m.userData.masks) m.userData.masks.rotation.y+=dt*.5; if(m.userData.ball) m.userData.ball.rotation.y+=dt*2; });
};
// אפקט מכה 3D — התקפה עם זינוק
function hitFx3D(foe){
 if(foe?._mesh)queueCombatMotion23(foe._mesh,'hit');
}
// מספר נזק צף מעל הדמות התלת-ממדית (מוקרן ממיקום 3D למסך)
function floatDmg3D(mesh, text, color){
  if(!mesh || !W3.camera || !W3.renderer) return;
  try{
    const v=new THREE.Vector3(); mesh.getWorldPosition(v); v.y+=2.4;
    v.project(W3.camera);
    const rect=W3.renderer.domElement.getBoundingClientRect();
    const x=(v.x*0.5+0.5)*rect.width + rect.left;
    const y=(-v.y*0.5+0.5)*rect.height + rect.top;
    const el=document.createElement("div"); el.className="dmg-float3d"; el.textContent=text;
    el.style.cssText=`position:fixed;left:${x}px;top:${y}px;transform:translate(-50%,-50%);color:${color||"#ff6b6b"};font-weight:800;font-size:30px;text-shadow:0 2px 8px #000,0 0 12px rgba(0,0,0,.8);z-index:45;pointer-events:none;transition:transform .9s ease-out,opacity .9s;`;
    document.body.appendChild(el);
    requestAnimationFrame(()=>{ el.style.transform="translate(-50%,-140%)"; el.style.opacity="0"; });
    setTimeout(()=>el.remove(), 950);
  }catch(e){}
}
// זינוק תוקף קדימה
function lungeAlly(id,foe){
 const actor=CB3.allyMeshes[id];if(!actor)return;
 const target=foe?._mesh||CB3.foeMeshes.find(m=>m.visible);
 if(target)queueCombatMotion23(actor,'attack',target);
}
// התפרצות חלקיקים צבעונית (סמל צבע)
// Visual-only effects: one owner, existing frame loop, bounded count, owned resources.
var LivingFX={items:[],
 reduced(){return !!(typeof G!=='undefined'&&G.settings&&G.settings.reduceMotion)||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches);},
 remove(i){const f=this.items[i];if(f.node.parent)f.node.parent.remove(f.node);f.node.geometry.dispose();f.node.material.dispose();this.items.splice(i,1);},
 add(node,duration,step){if(this.items.length>=16)this.remove(0);W3.scene.add(node);this.items.push({node,scene:W3.scene,mode:W3.mode,epoch:typeof CB!=='undefined'?CB.epoch:null,time:0,duration,step});},
 ring(x,y,z,color,vertical=false){
  if(!W3.scene||this.reduced())return;
  const node=new THREE.Mesh(new THREE.RingGeometry(.6,.67,32),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.7,depthWrite:false,side:THREE.DoubleSide}));
  node.position.set(x,y,z);if(!vertical)node.rotation.x=-Math.PI/2;else node.quaternion.copy(W3.camera.quaternion);
  this.add(node,.65,(f,t)=>{f.node.scale.setScalar(.65+t*1.8);f.node.material.opacity=.7*(1-t)*(1-t);});
 },
 signal(id,color){const m=typeof CB3!=='undefined'&&CB3.allyMeshes[id];if(m)this.ring(m.position.x,m.position.y+1.2,m.position.z,color,true);},
 guard(id){
  const m=typeof CB3!=='undefined'&&CB3.allyMeshes[id];if(!m||!W3.scene||W3.mode!=='combat'||this.reduced())return;
  const node=new THREE.Mesh(new THREE.RingGeometry(.58,.72,6),new THREE.MeshBasicMaterial({color:0x77caff,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));
  node.position.copy(m.position);node.position.y+=1.35;if(W3.camera)node.quaternion.copy(W3.camera.quaternion);
  this.add(node,.6,(f,t)=>{f.node.scale.setScalar(.85+Math.sin(t*Math.PI)*.25);f.node.material.opacity=.85*(1-t);});
 },
 update(dt){
  const reduced=this.reduced();
  for(let i=this.items.length-1;i>=0;i--){const f=this.items[i];f.time+=Math.min(Math.max(dt||0,0),.05);
   if(reduced||f.scene!==W3.scene||f.mode!==W3.mode||(f.mode==='combat'&&f.epoch!==CB.epoch)||f.time>=f.duration){this.remove(i);continue;}
   f.step(f,f.time/f.duration);
  }
 }
};
let burstDot=null;
function burst3D(x,y,z,color,n){ // 0.50: round drops of paint thrown every which way, instead of a tidy grid of squares
 if(!W3.scene||LivingFX.reduced())return;
 if(!burstDot){const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.fillStyle='#fff';g.beginPath();g.arc(16,16,14,0,7);g.fill();burstDot=new THREE.CanvasTexture(c);}
 n=Math.min(30,Math.max(4,n||14));const geo=new THREE.BufferGeometry(),arr=new Float32Array(n*3),vel=[];
 for(let i=0;i<n;i++){arr[i*3]=x;arr[i*3+1]=y;arr[i*3+2]=z;const a=Math.random()*6.283,s=.8+Math.random()*2.6;vel.push([Math.cos(a)*s,1.2+Math.random()*3,Math.sin(a)*s]);}
 geo.setAttribute('position',new THREE.BufferAttribute(arr,3));
 const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:color||PAL.pink,map:burstDot,alphaTest:.3,size:.17,transparent:true,opacity:1,depthWrite:false}));
 pts.frustumCulled=false;
 LivingFX.add(pts,.75,(f,t)=>{const p=geo.attributes.position,age=f.time;for(let i=0;i<n;i++){p.setXYZ(i,x+vel[i][0]*age,Math.max(.08,y+vel[i][1]*age-6.5*age*age),z+vel[i][2]*age);}p.needsUpdate=true;pts.material.opacity=1-t*t*t;pts.material.size=.17*(1-t*.5);});
}

// קריאה חיצונית מהקרב לאפקט סמל
W3.symbolFx=function(color){ if(W3.mode==="combat"){ const m=CB3.allyMeshes["eilam"]; if(m) burst3D(m.position.x, 2, m.position.z, color||PAL.pink, 18); } };

/* ---------- החלפת מסכים 3D ---------- */
function show3D(which){
  // which: 'world' (canvas visible) | others hide
  const c=document.getElementById("world3d-screen");
  if(which==="world"){ c.classList.remove("hidden"); }
}

/* דריסת battle כדי לבנות זירה 3D + לפתוח את ה-UI הקיים כ-overlay */
const _battle2D = battle;
battle = function(foes, opts){
  if(typeof dbg==="function") dbg("battle() נקרא! אויבים="+(foes?foes.length:0));
  if(!Array.isArray(foes) || !foes.some(f=>f && Number.isFinite(f.hp) && f.hp>0))return _battle2D(foes,opts);
  _battle2D(foes, opts);
  let arenaReady=false;
  if(canUse3D())try{enterCombat3D();arenaReady=true;}catch(e){console.warn('3D arena unavailable',e);}
  document.getElementById("world3d-screen").classList.toggle("hidden",!arenaReady);
  document.getElementById("combat-screen").classList.toggle("overlay3d",arenaReady);
  document.body.classList.add("in-combat");  // מסתיר פקדי חקירה (D-pad, כפתור פעולה)
  { const cap=document.getElementById("scene-caption3d"); if(cap) cap.textContent=""; } // נקה כיתוב סצנה
  if(typeof MUSIC!=="undefined"){
    // הבוס הפנימי (הצל) מקבל את נושא החרדה; שאר הבוסים את נושא הבוס
    const foe0=(opts&&opts.foes&&opts.foes[0])||{};
    const isInner = (foe0.id==="shadow") || (CB&&CB.boss&&CB.boss.id==="shadow");
    MUSIC.play(opts&&opts.boss ? (isInner?"anxiety":"boss") : "battle");
  }
  if(typeof dbg==="function") dbg("קרב מוכן. כפתורים="+document.querySelectorAll("#combat-menu .cmd-btn").length);
  // Introduction and guidance now belong to the explicit battle opening.

};

/* חיבור אפקטים: עוטף dealToFoe להוסיף אפקט 3D */
const _dealToFoe = dealToFoe;
dealToFoe = function(f, dmg, label){
  _dealToFoe(f, dmg, label);
  if(W3.mode==="combat"){ hitFx3D(f); }
};

/* אחרי קרב — חזרה לעולם 3D */
const _returnFromCombat = returnFromCombat;
returnFromCombat = function(b){
  document.getElementById('combat-screen').classList.remove('overlay3d');
  document.getElementById('world3d-screen').classList.add('hidden');
  if(b&&b.final)return;
  CB.epoch=(CB.epoch||0)+1;CB.phase='idle';lockInput(false);W3.mode='explore';
  if(typeof MUSIC!=='undefined'&&MUSIC.setAnxiety)MUSIC.setAnxiety(0);
  return _returnFromCombat(b);
};

/* דיאלוג ומפה מעל 3D — מוצגים כרגיל (הם position:fixed) */


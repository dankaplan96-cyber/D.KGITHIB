
/* ==== engine.js ==== */
/* ============ OROLOGIA — מנוע ============ */
"use strict";

/* ---------- עזרים ---------- */
const $ = s=>document.querySelector(s);
const $$ = s=>Array.from(document.querySelectorAll(s));

/* ---------- שמירת יציבות: בדיקות מוכנות תלת-ממד ---------- */
function isThreeReady(){ return typeof window!=="undefined" && typeof window.THREE!=="undefined"; }
function canUse3D(){
  return !!(isThreeReady() && typeof W3!=="undefined" && W3 && W3.ready && W3.scene && W3.camera && W3.renderer && W3.clock);
}
function show3DLoadError(){
  const title="בעיה בטעינת המשחק";
  const body="<p>ספריית התלת־ממד לא נטענה.</p>"+
    "<p>פתחו את המשחק עם חיבור אינטרנט, או השתמשו בגרסה הכוללת Three.js מקומי.</p>"+
    "<p style='color:var(--paper-dim);font-size:.9em'>אם הבעיה חוזרת — ייתכן שה־CDN חסום ברשת שלכם.</p>";
  try{ modal(title, body, [{t:"הבנתי"}]); }
  catch(e){ alert(title+"\nספריית התלת־ממד לא נטענה. פתחו עם חיבור אינטרנט."); }
}
const el = (tag,cls,html)=>{const e=document.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e;};
// חיבור לחיצה אמין ל-webview: pointerdown (עובד) + click (גיבוי), עם מניעת כפילות
function tapBtn(elem, fn){
  if(!elem) return elem;
  if(!/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(elem.tagName)){
    elem.tabIndex=0; elem.setAttribute('role','button');
    elem.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();elem.click();}});
  }
  elem.addEventListener('click',e=>{
    if(elem.disabled || elem.getAttribute('aria-disabled')==='true') return;
    e.preventDefault(); fn(e);
  });
  return elem;
}
const rnd = n=>Math.floor(Math.random()*n);
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* דוברים */
const SPEAKERS = {
  n:{name:"", face:"📖", color:"#c9bda2"},
  eilam:{name:"אורי", face:"🎨", color:"#ff4fa3"},
  pablo:{name:"פיץ", face:"🐈", color:"#ffd166"},
  latifa:{name:"ניקס", face:"🐈‍⬛", color:"#b28dff"},
  nora:{name:"תמר", face:"🔧", color:"#3ad2c6"},
  miko:{name:"מיקה", face:"🌙", color:"#9be15d"},
  yechiel:{name:"זמיר-7", face:"🤖", color:"#c99a4b"},
  dan:{name:"רון", face:"❤️", color:"#ff6b6b"},
  andy:{name:"אסף", face:"🧠", color:"#7fb3d5"},
  adi:{name:"יערה", face:"🌻", color:"#f4a259"},
  ariela:{name:"דפנה", face:"🌹", color:"#e07a9c"},
  chen:{name:"סיון", face:"🎭", color:"#ff8fa3"},
  shosh:{name:"דליה", face:"👑", color:"#ffb54a"},
  rafi:{name:"סער", face:"🌪️", color:"#7ac0e0"},
  shirley:{name:"אלה", face:"☕", color:"#a0c4a0"},
  hanan:{name:"בועז", face:"🪑", color:"#b0a080"},
  piris:{name:"רוזה", face:"🕯️", color:"#d4c4a8"},
  daniel:{name:"יונתן", face:"🖋️", color:"#4a3f6b"},
  liron:{name:"שקד", face:"🗂️", color:"#5a8fa8"},
  orot:{name:"גפן", face:"📐", color:"#c98a4b"},
  inspector:{name:"פקח חותם", face:"📋", color:"#8a9aa8"},
  whitewash:{name:"לשכת הסיד", face:"🪣", color:"#d0d0d0"},
  committee:{name:"מועצת המסגרת", face:"🏛️", color:"#b0a890"},
  form104:{name:"עותק 104", face:"📄", color:"#c8c0a8"},
  eraser:{name:"קילוף", face:"⬜", color:"#c0c0c0"},
  shadow:{name:"הצל של אורי", face:"👤", color:"#8a8f94"},
  mother_v:{name:"גברת קיטור", face:"🏭", color:"#cfd4de"},
  luna_v:{name:"נובה", face:"🪩", color:"#e2d4ff"},
  zehava:{name:"מרגלית", face:"👵", color:"#ffb54a"},
};

/* פרק 2 — דוברים חדשים */
Object.assign(SPEAKERS, {
  alisa:{name:"נעמי", face:"☕", color:"#ff9e7d"},
  fred:{name:"אפר", face:"🌒", color:"#8a93a6"},
  yechiel_l:{name:"אבנר (בעל הבית)", face:"🧾", color:"#c9a86b"},
  clerk106:{name:"טובה — קבלה", face:"🗂️", color:"#9db4c0"},
  moked:{name:"עמוס — מוקד", face:"📞", color:"#9db4c0"},
  archivist:{name:"עדינה — ארכיון", face:"🗃️", color:"#b0a3c9"},
  signexam:{name:"תקווה — שילוט", face:"🪧", color:"#9db4c0"},
  admin:{name:"המנהל סרגל", face:"🏛️", color:"#8a93a6"},
  bin1:{name:"פחמון", face:"🗑️", color:"#7fbf8e"},
  oldbin:{name:"חלוד", face:"🗑️", color:"#a3a37f"},
  newbin:{name:"נוצץ", face:"🗑️", color:"#7fd0bf"},
  formalbin:{name:"תקנון", face:"🗑️", color:"#9db4c0"},
  jsign:{name:"חצון", face:"🚏", color:"#c9bda2"},
  client_s:{name:"מר תיקונים", face:"💼", color:"#c9a86b"},
  client:{name:"מר תיקונים", face:"💼", color:"#c9a86b"},
  malbin:{name:"סיד", face:"🪣", color:"#9fe3ea"},
  shiftmgr:{name:"קובי — מנהל המשמרת", face:"🖨️", color:"#9db4c0"},
  press:{name:"דיו", face:"🖨️", color:"#8fd3ff"},
  urgent:{name:"בהול", face:"🔖", color:"#ff6b6b"},
});

/* פרק 3 — דוברים חדשים */
Object.assign(SPEAKERS, {
  director:{name:"המנהל עקיפין", face:"🏢", color:"#9db4c0"},
  notus:{name:"מר הפניה", face:"🤷", color:"#9db4c0"},
  keeper:{name:"סף", face:"🌉", color:"#8fb0c0"},
  bridge_v:{name:"הד", face:"🌫️", color:"#a0b8c8"},
});


/* ---------- מצב משחק ---------- */
let G = null;
// Shared state for legacy extension modules. A getter stays current after load/new game.
Object.defineProperty(window, 'G', {get:()=>G, set:value=>{G=value;}, configurable:true});
const SAVE_VER = 3;
function freshState(){
  return {
    ver:SAVE_VER, started:false,
    gameMode:"balanced",
    difficulty:"normal", // story | normal | hard
    settings:{gameMode:"balanced", textSpeed:1, autoAdv:false, sfx:true, music:true, reduceMotion:false, fontScale:1, autosave:true, battleFast:false, battleSpeed:"normal", highContrast:false, bigTargets:false, hints:"gentle", postfx:true, outlines:true, combatTutorials:true, musicVolume:70, sfxVolume:70},
    level:1, xp:0, xpNext:90, sp:0, crystals:2, pigment:6, pigMax:12,
    anxiety:20, harmony:0,
    party:["eilam"], hp:{eilam:CHARS.eilam.hp},
    activeParty:["eilam"], // עד 3 דמויות פעילות בקרב (מקבלות תור)
    supportParty:[], // דמויות "מאחור" — לא נכנסות לקרב, יכולות לתת Assist חד-פעמי
    bench:[], // דמויות שגויסו אך לא בהרכב הפעיל
    mp:{}, // נקודות כוח לכל דמות (אורי משתמש בפיגמנט)
    inv:{paint:2, quiet:1},
    skills:{}, flags:{}, murals:[], quests:{}, achv:{},
    bosses:{}, // id -> 'peace' | 'force'
    scene:"alley", unlocked:["alley"], visited:["alley"],
    eyesPlaced:0, mirrorsPlaced:0,
    artLevel:{}, // מזהה מחוז -> נראות אמנותית 0..100
    gallery:[], // עקבות אמנות שאורי השאיר בעיר
    artStyle:"pink", // סגנון אמנות פעיל
    stylesUnlocked:["pink"],
    sketchbook:{ entries:{}, discovered:[] }, // מחברת סקיצות
    momentsSeen:{}, banterSeen:{}, tutorialsSeen:{}, // רגעים, תגובות, טוטוריאלים
    creativeBossProgress:{}, choicesMade:{}, prologueSeen:false,
    assistUsed:{},
    storyAct:1, cityResponsesSeen:{}, // מבנה עלילתי + תגובות העיר
    choiceEchoesSeen:{}, combatHintsSeen:{}, // חיוויי בחירה + רמזי קרב
    npcTalkCounts:{}, dialoguesSeen:{}, // מעקב שיחות למניעת לופ
    gear:{}, equipped:{tool:null, wear:null, anchor:null, cat:null, cursed:null},
    bonds:{}, // id -> level 0..3
    worldState:{ defeatedEnemies:{}, completedHotspots:{}, discoveredSecrets:{}, talkedTo:{}, removedByCityHall:{}, mapMarkers:{} },
    seenShopItems:{},
    log:[], // journal recap
    playSeconds:0, savedAt:null, onceUsed:{},
  };
}
function flag(f){ G.flags[f]=true; refreshHUD(); }
function hasFlag(f){ return !!G.flags[f]; }
function hasSkill(id){ return !!G.skills[id]; }
// עץ יכולות: יכולת ה"התחלה" (רמה 1) ידועה תמיד; כל יכולת מעבר לזה חייבת "להילמד" (SP) — לא נפתחת אוטומטית לפי רמה בלבד.
function isAbilKnown(a){ return a.lvl<=1 || hasSkill(a.id); }
// עלות למידה + מה נדרש כדי ללמוד יכולת (יכולת קודמת של אותה דמות, לפי סדר ה-lvl)
function abilLearnCost(a){ return a.lvl>=7 ? 2 : 1; }
function abilPrevReq(c, a){
  const idx=c.abil.findIndex(x=>x.id===a.id);
  if(idx<=0) return null;
  return c.abil[idx-1];
}
function canLearnAbil(charId, a){
  if(isAbilKnown(a)) return false; // כבר נלמדה
  if(a.lvl>G.level) return false; // דורש רמה מינימלית
  const c=CHARS[charId];
  const prev=abilPrevReq(c,a);
  if(prev && !isAbilKnown(prev)) return false; // דורש יכולת קודמת
  if((G.sp||0)<abilLearnCost(a)) return false; // דורש מספיק נקודות יכולת
  return true;
}
function learnAbil(charId, abilId){
  const c=CHARS[charId]; if(!c) return false;
  const a=c.abil.find(x=>x.id===abilId); if(!a) return false;
  if(!canLearnAbil(charId,a)) return false;
  G.sp-=abilLearnCost(a); G.skills[a.id]=true;
  toast(a.icon||"✨","נלמד: "+a.name+" ("+c.name+")");
  SFX.achv(); autosave(); refreshHUD();
  return true;
}
function inParty(id){ return G.party.includes(id); }
function isActive(id){ return !!(G.activeParty && G.activeParty.includes(id)); }
function isSupport(id){ return !!(G.supportParty && G.supportParty.includes(id)); }
function maxHP(id){ const c=CHARS[id]; return Math.round(c.hp + (G.level-1)*7); }
// נקודות כוח (MP): המשאב ליכולות. אורי משתמש בפיגמנט במקום.
function mpMax(id){ const c=CHARS[id]; if(!c || id==="eilam") return 0; return Math.round((c.mp||10) + (G.level-1)*1); }
function mpOf(id){ if(!G.mp) G.mp={}; if(G.mp[id]==null) G.mp[id]=mpMax(id); return G.mp[id]; }
function addMP(id, n){ if(id==="eilam") return; if(!G.mp) G.mp={}; G.mp[id]=clamp(mpOf(id)+n, 0, mpMax(id)); }
function charAtk(id){ return CHARS[id].atk + (G.level-1)*2; }

function joinParty(id){
  if(inParty(id)) return;
  G.party.push(id); G.hp[id]=maxHP(id);
  if(!G.activeParty) G.activeParty=[];
  if(!G.supportParty) G.supportParty=[];
  // אסף מצטרף כברירת מחדל כתמיכה (כלי דיבור), לא כלוחם; אחרים פעילים אם יש מקום (עד 3)
  if(combatReadyDefault(id) && G.activeParty.length<3) G.activeParty.push(id);
  else G.supportParty.push(id);
  journal("הצטרפות: "+CHARS[id].name);
  if(G.party.length>=4) award("party4");
  refreshHUD();
}
/* ---------- מעבר בין פעיל/תמיכה (עד 3 פעילים) ---------- */
function moveToActive(id){
  if(!inParty(id)) return false;
  if(!G.activeParty) G.activeParty=[];
  if(G.activeParty.includes(id)) return true;
  if(G.activeParty.length>=3){ toast("⚠️","יש כבר 3 דמויות פעילות — הורד אחת קודם"); return false; }
  G.supportParty=(G.supportParty||[]).filter(x=>x!==id);
  G.activeParty.push(id); autosave(); refreshHUD(); return true;
}
function moveToSupport(id){
  if(!inParty(id)) return false;
  if(!G.supportParty) G.supportParty=[];
  if(G.supportParty.includes(id)) return true;
  G.activeParty=(G.activeParty||[]).filter(x=>x!==id);
  G.supportParty.push(id); autosave(); refreshHUD(); return true;
}
/* ---------- מערכת רמזים דינמית ---------- */
let _idleTimer=null, _lastActivity=Date.now();
function noteActivity(){ _lastActivity=Date.now(); const h=$("#hint-bubble"); if(h) h.classList.remove("show"); }
function contextHint(){
  // רמזים מצחיקים לפי מצב
  if(!hasFlag("beat_malbin")) return "הקיר הגדול (🧱) לא יציל את עצמו. לך אליו.";
  if(G.quests.q_eyes==="active" && (G.eyesPlaced||0)<5) return "העין בתיק מחכה לדרמה שלה. חפש נקודת 👁️.";
  if(G.quests.q_mirrors==="active" && (G.mirrorsPlaced||0)<4) return "אם משהו מחליד, כנראה שהוא מוכן לדבר על רגשות. חפש 🪞.";
  if(inParty("pablo") && !hasFlag("bond_pablo")) return "פיץ מסתכל על משהו. זה בדרך כלל אומר שיש שם בעיה או אוכל.";
  if(inParty("dan")) return "רון נראה כאילו יש לו משהו להגיד. תמיד יש לו.";
  return "הקיר הזה לא מתקלף סתם. חקור את העיר.";
}
function maybeShowHint(){
  if(!G || !G.started) return;
  if(G.settings.hints!=="full") return; // Ambient bubbles are opt-in; objective stays visible.
  if(!$("#world3d-screen") || $("#world3d-screen").classList.contains("hidden")) return;
  if(!$("#dialog-layer").classList.contains("hidden")) return;
  if(document.body.classList.contains("in-combat")) return;
  // A visible objective is already the idle guidance; retain hints when no objective exists.
  const objective=document.getElementById('objective-text');
  if(objective&&objective.textContent.trim())return;
  const idleMs = G.settings.hints==="full"? 9000 : 16000;
  if(Date.now()-_lastActivity < idleMs) return;
  let bubble=$("#hint-bubble");
  if(!bubble){ bubble=el("div",null,""); bubble.id="hint-bubble"; document.getElementById("world3d-screen").appendChild(bubble); }
  bubble.textContent="💡 "+contextHint();
  bubble.classList.add("show");
  _lastActivity=Date.now(); // כדי לא לחזור מיד
}
function startHintLoop(){ if(_idleTimer) clearInterval(_idleTimer); _idleTimer=setInterval(maybeShowHint, 3000); }

/* ---------- XP ועליית רמות (מכל מקור) ---------- */
const LEVEL_UNLOCKS = {
  2:{txt:"התחזקת מעט: יותר חיים ופיגמנט. עדיין לומדים את הבסיס."},
  3:{txt:"העיר מתחילה להיפתח — חפשו עוד נקודות אמנות לפני ציוד חדש."},
  4:{txt:"נפתחה שכבת יצירה ראשונה, אם כבר הודבקו מספיק עיניים."},
  5:{txt:"אפשר להתחיל לחשוב על ציוד בסיסי בשוק — לא חייבים לקנות הכול."},
  6:{txt:"שלב אמצע: תמיכה, מיצבים וקומבו מתחילים להיות רלוונטיים."},
  7:{txt:"משימות רגשיות ומראות מקבלות משקל גבוה יותר."},
  8:{txt:"ציוד מתקדם וקרבות בירוקרטיה עמוקים יותר מתחילים להופיע."},
  9:{txt:"בחירות דיאלוג משמעותיות יותר משפיעות על קרבות ובוסים."},
  10:{txt:"העיר כבר מכירה אותך — גישה לשיא המשחק והבוס הפנימי."},
};
function addXP(amount, reason){
  if(!amount) return;
  G.xp+=amount;
  if(reason) toast("✨","+"+amount+" ניסיון · "+reason);
  const before=G.level;
  let leveled=[];
  while(G.xp>=G.xpNext){
    G.xp-=G.xpNext; G.level++; G.sp++; G.xpNext=Math.round(G.xpNext*1.5);
    G.pigMax+=1;
    if(G.party) G.party.forEach(p=>G.hp[p]=maxHP(p));
    leveled.push(G.level);
    SFX.achv();
  }
  refreshHUD();
  if(typeof checkStyleUnlocks==="function") checkStyleUnlocks();
  if(leveled.length){
    // בדוק אם נפתח ציוד חדש בחנות
    const newGear=Object.keys(GEAR).some(id=>GEAR[id].vendor && !G.gear[id] && (GEAR[id].reqLevel||1)===G.level);
    if(newGear) setTimeout(()=>toast("🏪","ציוד חדש הגיע לשוק הפליז!"), 1200);
    showLevelUp(leveled[leveled.length-1]);
  }
}
function levelPartyQuip(lv){
  // משפט לפי הדמות הקרובה בקבוצה
  const quips={
    dan:"רואה? אתה מתקדם. לאט, עם דרמה, אבל מתקדם.",
    pablo:"ברור שעלית רמה. אני הייתי לידך.",
    latifa:"לקח לך זמן להבין את זה. אבל בסדר.",
    andy:"מה השתנה בך עכשיו — המספר, או הדרך שבה אתה רואה את עצמך?",
  };
  for(const id of ["dan","andy","pablo","latifa"]){ if(inParty(id) && quips[id]) return {who:CHARS[id].name, txt:quips[id]}; }
  return {who:"העירייה", txt:"בקשתך לעליית רמה נדחתה. עלית בכל זאת."};
}
function showLevelUp(lv){
  if(typeof setMusicMood==="function") setMusicMood("levelUp");
  const unlock=LEVEL_UNLOCKS[lv];
  const quip=levelPartyQuip(lv);
  const html=`<div style="text-align:center">
    <div style="font-size:2.4em">⭐</div>
    <h2 style="color:var(--gold);margin:4px 0">רמה ${lv}!</h2>
    <p style="color:var(--paper)">❤️ חיים מלאים · 🎨 +1 פיגמנט מקסימלי · 🌳 +1 נקודת כישור</p>
    ${unlock?`<p style="color:var(--cyan)">${esc(unlock.txt)}</p>`:""}
    <hr style="border-color:var(--brass-d);opacity:.4;margin:10px 0">
    <p style="color:var(--paper-dim)">${esc(quip.who)}: "${esc(quip.txt)}"</p>
  </div>`;
  modal("עלייה ברמה", html, [{t:"קדימה! 🎨", primary:true}]);
}

/* ---------- נראות אמנותית (Art Core) ---------- */
// כמה אורי החזיר לעיר צבע, מבט וחיים — לכל מחוז
function artLevel(id){ return (G.artLevel && G.artLevel[id]) || 0; }
function addArt(id, amount, reason){
  if(!id) id=G.scene;
  if(!G.artLevel) G.artLevel={};
  // סגנון פעיל יכול להגביר צבירת נראות
  if(typeof styleArtGainMul==="function") amount=Math.round(amount*styleArtGainMul());
  const before=G.artLevel[id]||0;
  const after=Math.min(100, before+amount);
  G.artLevel[id]=after;
  // חצה סף? הודע והפעל שינויי עולם
  const thresholds=[25,50,75,100];
  for(const t of thresholds){
    if(before<t && after>=t){ onArtThreshold(id, t); }
  }
  if(amount>0 && reason){ toast("🎨", reason+" · נראות "+districtName(id)+" "+after+"%"); }
  // העיר מתחילה להגיב ככל שהנראות עולה
  if(after>before && typeof maybeCityResponse==="function" && id===G.scene){ setTimeout(()=>maybeCityResponse(), 1400); }
  return after;
}
function onArtThreshold(id, t){
  const dn=districtName(id);
  if(t===25){ toast("🌈","צבע חוזר ל"+dn+". אנשים מתחילים להסתכל."); }
  else if(t===50){ toast("✨",dn+" מתעורר — משהו חדש נפתח כאן."); }
  else if(t===75){ toast("🎇","סוד מסתמן ב"+dn+"."); }
  else if(t===100){
    toast("🖼️",dn+" הפך לקיר חי! בונוס קבוע נפתח.");
    flag("artfull_"+id);
    if(typeof maybeBanter==="function") setTimeout(()=>maybeBanter("districtComplete"), 600);
    // רשום בגלריה
    addGallery({title:"קיר חי — "+dn, where:dn,
      note:"עכשיו הקיר זוכר. המחוז חי, צבעוני, ושלו.",
      effect:"בונוס קבוע: אורי מתחיל קרבות כאן עם +2 פיגמנט"});
  }
}
// בונוס קרב אם המחוז מלא בנראות
function districtArtBonus(id){ return hasFlag("artfull_"+(id||G.scene)) ? {startPigment:2} : {}; }

function districtName(id){
  const names={alley:"סמטת פחמון",market:"שוק הפליז",clock:"מגדל השעון",roof:"הגגות",
    factory:"המפעל",station:"התחנה",under:"העיר התחתית",reservoir:"מאגר החלומות"};
  return names[id]||id;
}

/* ---------- גלריה ---------- */
function addGallery(entry){
  if(!G.gallery) G.gallery=[];
  // מנע כפילות לפי כותרת
  if(G.gallery.some(e=>e.title===entry.title)) return;
  G.gallery.push(entry);
}

function districtCompletion(id){
  // אחוז לפי בוס, משימות, ונראות אמנותית
  let total=0, done=0;
  const bossId={market:"parade",clock:"judge",roof:"birdking",factory:"mother",under:"leech",station:"train",alley:"malbin",reservoir:"shadow",cityhall_low:"uniform",trash_archive:"eraser",baryohai:"vaad",printshop:"client",fredroom:"fred",notmydept:"director",bridge:"bridge_keeper"}[id];
  if(bossId){ total++; if(G.bosses[bossId]) done++; }
  if(id==="alley"){
    total+=2; if((G.eyesPlaced||0)>0) done++; if(hasFlag("met_inspector")) done++;
  }
  // נראות אמנותית תורמת לאחוז ההשלמה
  const art=artLevel(id);
  if(art>0){ total+=1; done+=art/100; }
  if(total===0) return null;
  return Math.round(done/total*100);
}

/* ---------- סגנונות אמנות ---------- */
function activeStyle(){ return ART_STYLES[G.artStyle] || ART_STYLES.pink; }
function styleUnlocked(id){ return (G.stylesUnlocked||["pink"]).includes(id); }
function unlockStyle(id){
  if(!G.stylesUnlocked) G.stylesUnlocked=["pink"];
  if(!G.stylesUnlocked.includes(id)){
    G.stylesUnlocked.push(id);
    const st=ART_STYLES[id];
    if(st) toast(st.icon, "נפתח סגנון חדש: "+st.name);
  }
}
// בדוק פתיחת סגנונות לפי רמה
function checkStyleUnlocks(){
  for(const id in ART_STYLES){
    if(G.level>=ART_STYLES[id].reqLevel && !styleUnlocked(id)) unlockStyle(id);
  }
}
function setStyle(id){
  if(!styleUnlocked(id)){ toast("🔒","הסגנון הזה עוד לא נפתח (רמה "+ART_STYLES[id].reqLevel+")"); return; }
  G.artStyle=id;
  const st=ART_STYLES[id];
  toast(st.icon, "מצב יצירה: "+st.name);
  refreshHUD();
  if(menuTab==="party" && !$("#menu-screen").classList.contains("hidden")) renderMenu();
}
// מכפיל נזק מהסגנון הפעיל (לאורי)
function styleDmgMul(){ return activeStyle().dmgMul || 1; }
function styleArtGainMul(){ return activeStyle().artGainMul || 1; }

/* ---------- סמלים מחוברים ---------- */
function activeLinks(){
  if(typeof SYMBOL_LINKS==="undefined") return [];
  const equipped=Object.values(G.equipped||{}).filter(Boolean);
  return SYMBOL_LINKS.filter(l=>l.pair.every(id=>equipped.includes(id)));
}
function hasLink(effect){ return activeLinks().some(l=>l.effect===effect); }

/* ---------- רגעי אורי (אורי Moments) — סצנות מעבר קצרות ---------- */
const EILAM_MOMENTS = {
  first_district:{ lines:[
    {s:"eilam", t:"זה מוזר. זה רק פח."},
    {s:"dan", t:"כן. אבל עכשיו הוא פח עם נוכחות."},
  ]},
  after_erase:{ lines:[
    {s:"eilam", t:"הם מחקו את זה."},
    {s:"dan", t:"אז עכשיו יש לך שכבה ראשונה."},
    {s:"eilam", t:"אתה אומר את זה כאילו זה פשוט."},
    {s:"dan", t:"לא. אני אומר את זה כי זה עדיין שלך."},
  ]},
  inner_battle:{ lines:[
    {s:"andy", t:"אולי המטרה היא לא להשתיק את הקול הזה."},
    {s:"latifa", t:"המטרה היא שיפסיק לנהל את החדר."},
  ]},
  city_responds:{ lines:[
    {s:"eilam", t:"רגע. הפח הזה... ענה לי?"},
    {s:"dan", t:"אמרתי לך. נוכחות. עכשיו הם כולם ידברו. תתכונן."},
    {s:"eilam", t:"זה קצת מלחיץ."},
    {s:"dan", t:"הכול מלחיץ. לפחות זה גם יפה."},
  ]},
  pablo_helps:{ lines:[
    {s:"pablo", t:"הפלתי משהו. במקרה. זה פתח דלת."},
    {s:"eilam", t:"...זו הייתה תוכנית?"},
    {s:"pablo", t:"אני מעדיף לקרוא לזה אלתור מוצלח."},
  ]},
  latifa_truth:{ lines:[
    {s:"latifa", t:"אתה מחכה שמישהו יגיד לך שמותר."},
    {s:"eilam", t:"...לא."},
    {s:"latifa", t:"יופי. כי אף אחד לא הולך להגיד. תצייר בכל זאת."},
  ]},
};
function triggerMoment(id){
  if(typeof EILAM_MOMENTS==="undefined" || !EILAM_MOMENTS[id]) return;
  if(!G.momentsSeen) G.momentsSeen={};
  if(G.momentsSeen[id]) return; // פעם אחת בלבד
  // אל תפתח רגע בזמן קרב פעיל
  if(typeof CB!=="undefined" && CB && CB.foes && CB.foes.some(f=>f.alive)) return;
  // רגע שנפתח מעל מסך הניצחון/דיאלוג/תפריט נתקע מאחורי מסך הקרב — מחכים שהשחקן יחזור לעיר
  const busy=document.body.classList.contains("in-combat")
    || !document.getElementById("modal").classList.contains("hidden")
    || !document.getElementById("dialog-layer").classList.contains("hidden")
    || !document.getElementById("menu-screen").classList.contains("hidden")
    || !document.getElementById("map-screen").classList.contains("hidden")
    || !document.getElementById("canvas-screen").classList.contains("hidden")
    || !document.getElementById("party-select-screen").classList.contains("hidden")
    || document.body.classList.contains("lm-cinematic-active");
  if(busy){ const state=G; setTimeout(()=>{ if(G===state) triggerMoment(id); }, 1500); return; }
  G.momentsSeen[id]=true;
  const m=EILAM_MOMENTS[id];
  if(typeof say==="function") say(m.lines);
}

/* ---------- בחירות עם תוצאות: "העיר זוכרת" ---------- */
const CHOICE_TRACES = {
  "afterErasure:repaint":"אחרי המחיקה, אורי צייר שוב באותו מקום. העיר התחילה לזהות אמן שלא מוותר.",
  "afterErasure:mirror":"אחרי המחיקה, אורי הציב מראה. העיר התחילה להחזיר לעצמה מבט.",
  "afterErasure:dan_letter":"רון שלח לעירייה תגובה רשמית מדי. אף אחד לא הבין אותה, וזה עבד חלקית.",
  "afterErasure:pablo_chaos":"פיץ \"טיפל\" בטופס. הטופס לא נמצא עד היום.",
  "afterErasure:move_wall":"אורי עבר לקיר אחר. לפעמים לזוז זה גם סוג של תשובה.",
  "committee:explain":"אורי ניסה להסביר לוועדה. חלקם כמעט הקשיבו.",
  "committee:silence_eye":"במקום להסביר, אורי הדביק עוד עין. הנראות דיברה במקומו.",
  "committee:mirror":"אורי הציב מראה מול הוועדה. הם ראו את עצמם, וזה הספיק.",
  "committee:latifa_truth":"ניקס הסתכלה על הוועדה. משהו בהם נסדק.",
  "committee:already_here":"אורי אמר רק: \"זה כבר כאן.\" ולא היה מה להוסיף.",
  "inner:keep_creating":"מול הקול, אורי המשיך לצייר. זו הייתה התשובה.",
  "inner:call_dan":"מול הקול, אורי קרא לרון. לפעמים עוגן זה מספיק.",
  "inner:ask_andy":"אסף עזר לאורי להבין שהקול הוא דפוס, לא גורל.",
  "inner:latifa_truth":"ניקס אמרה לקול את האמת. הוא נהיה קטן יותר.",
  "inner:make_it_smaller":"אורי לא השתיק את הקול. הוא רק ביקש ממנו לנהל פחות.",
};
function recordChoice(key, value){
  if(!G.choicesMade) G.choicesMade={};
  G.choicesMade[key]=value;
  autosave();
  if(!G.choiceEchoesSeen) G.choiceEchoesSeen={};
  const echoKey=key+":"+value;
  if(!G.choiceEchoesSeen[echoKey]){
    G.choiceEchoesSeen[echoKey]=true;
    setTimeout(()=>toast("🏙️","העיר זוכרת את הבחירה הזאת."), 500);
  }
}
function choseThat(key, value){ return G.choicesMade && G.choicesMade[key]===value; }
function getContextualLine(contextId, fallback){
  const map = CONTEXTUAL_LINES[contextId];
  if(!map) return fallback||"";
  for(const cond in map){
    const [k,v]=cond.split(":");
    if(choseThat(k,v)){
      if(!G.choiceEchoesSeen) G.choiceEchoesSeen={};
      const ek="echo_"+contextId;
      if(!G.choiceEchoesSeen[ek]){ G.choiceEchoesSeen[ek]=true; setTimeout(()=>toast("💬","בחירה קודמת שינתה את השיחה."), 400); }
      return map[cond];
    }
  }
  return fallback||"";
}
const CONTEXTUAL_LINES = {
  clerk_meeting:{
    "afterErasure:mirror":"פקח: \"אנחנו עדיין בודקים מי אישר להציב מראה מול הקיר.\" · רון: \"מעולה. סוף סוף מישהו בעירייה הסתכל על עצמו.\"",
    "afterErasure:dan_letter":"פקח: \"קיבלנו את הפנייה שלכם.\" · רון: \"נהדר. לא ציפיתי שתבינו, רק שתתעייפו.\"",
    "afterErasure:pablo_chaos":"הטופס חסר סעיף 7. פיץ מסתכל הצידה בצורה מאוד משכנעת.",
    "afterErasure:repaint":"קיר: \"אה. חזרת.\" · אורי: \"כן.\" · קיר: \"טוב. הפעם אני אשתדל להחזיק.\"",
  },
  committee_intro:{
    "committee:mirror":"הוועדה מסתכלת במראה שהצבת בפעם שעברה. משהו בנימוס שלהם מזיע.",
    "committee:latifa_truth":"אחד מחברי הוועדה זוכר את המבט של ניקס. הוא לא מרים עיניים.",
  },
};

/* ---------- מבנה עלילתי: מעקב מערכה ---------- */
function storyAct(){ return G.storyAct||1; }
function advanceAct(n){
  if(typeof STORY_ACTS==="undefined") return;
  const cur=G.storyAct||1;
  if(n<=cur) return;
  G.storyAct=n;
  const a=STORY_ACTS[n];
  if(a){ setTimeout(()=>{ if(document.body.classList.contains('in-combat')){journal('מערכה '+n+' — '+a.title);return;} if(typeof modal==="function") modal("מערכה "+n+" — "+a.title, "<p style='font-style:italic'>"+esc(a.beat)+"</p><p style='color:var(--paper-dim)'>"+esc(a.theme)+"</p>", [{t:"להמשיך"}]); }, 400); }
}
function checkActProgress(){
  const beaten=Object.keys(G.bosses||{}).length;
  const arts=(typeof districtCompletion==="function")?districtCompletion():0;
  let target=1;
  if(beaten>=1||arts>=1) target=2;
  if(arts>=2||beaten>=2) target=3;
  if(G.bosses&&G.bosses.judge) target=4;
  if(G.bosses&&G.bosses.shadow) target=5;
  if(target>(G.storyAct||1)) advanceAct(target);
}

/* ---------- תגובות העיר (city-as-character) ---------- */
let _lastCityResp=0;
function maybeCityResponse(){
  if(typeof CITY_RESPONSES==="undefined") return;
  const now=Date.now(); if(now-_lastCityResp<20000) return;
  const art=(typeof artLevel==="function")?artLevel(G.scene):0;
  if(!G.cityResponsesSeen) G.cityResponsesSeen={};
  const pool=CITY_RESPONSES.filter(r=>art>=r.minArt && !G.cityResponsesSeen[r.who+r.minArt]);
  if(!pool.length) return;
  const r=pool[pool.length-1];
  G.cityResponsesSeen[r.who+r.minArt]=true;
  _lastCityResp=now;
  if(typeof toast==="function") toast(r.icon, r.who+": "+r.t);
  // בפעם הראשונה שהעיר מדברת — רגע דמות
  if(Object.keys(G.cityResponsesSeen).length===1 && typeof triggerMoment==="function"){
    setTimeout(()=>triggerMoment("city_responds"), 1200);
  }
}

/* ---------- תגובות אוטומטיות (Party Banter) ---------- */
let _lastBanter=0;
function maybeBanter(eventType){
  if(typeof BANTER==="undefined" || !BANTER[eventType]) return;
  // מניעת הצפה — לא יותר מתגובה אחת כל 8 שניות
  const now=Date.now();
  if(now-_lastBanter < 8000) return;
  // בחר תגובה שלא נאמרה לאחרונה, ורק מדמות בקבוצה אם רלוונטי
  const pool=BANTER[eventType].filter(b=>{
    if(!G.banterSeen) G.banterSeen={};
    // אל תחזור על אותה תגובה מיד
    return G.banterSeen[eventType]!==b.t;
  });
  const choices = pool.length ? pool : BANTER[eventType];
  const pick=choices[Math.floor(Math.random()*choices.length)];
  if(!pick) return;
  // אם הדמות לא בקבוצה, עדיין מותר (הן חלק מהעולם), אבל נעדיף בקבוצה
  _lastBanter=now;
  if(!G.banterSeen) G.banterSeen={};
  G.banterSeen[eventType]=pick.t;
  const who=CHARS[pick.who]?CHARS[pick.who].name:pick.who;
  const face=CHARS[pick.who]?CHARS[pick.who].face:"💬";
  // בקרב — לוג; אחרת טוסט קטן
  if(typeof CB!=="undefined" && CB && CB.foes && CB.foes.some(f=>f.alive) && typeof clog==="function"){
    clog(`<span class='emo'>${face} ${esc(who)}: "${esc(pick.t)}"</span>`);
  } else {
    toast(face, who+": "+pick.t);
  }
}

/* ---------- טוטוריאלים חד-פעמיים ---------- */
const TUTORIALS = {
  sketchbook:{ title:"📓 מחברת סקיצות", text:"נפתחה מחברת הסקיצות. כאן אורי שומר עקבות, אויבים, רעיונות ויצירות מהעיר. תמצא אותה בתפריט." },
  installation:{ title:"🎨 מיצבי אמנות", text:"מיצבים הם יצירות שנשארות בזירה לכמה תורות ומשנות את הקרב — לא רק נזק. חפש אותם בין הסמלים של אורי." },
  creativeBoss:{ title:"💡 פתרון יצירתי", text:"לבוס הזה יש גם דרך יצירתית לפתרון — לא רק להוריד חיים. חפש חולשה, מראה, או תגובה של דמות." },
  artLevel:{ title:"🖼️ נראות אמנותית", text:"כל עין, מראה וקיר שאתה מחזיר לעיר מעלה את הנראות של המחוז. ב-100% המחוז הופך לקיר חי." },
  mp:{ title:"💠 כוח — המשאב של היכולות", text:"כל יכולת עולה כוח (או פיגמנט אצל אורי). המד הכחול מתחת לחיים מראה כמה יש. התקפה רגילה = +2 כוח, מגן = +3. תוקפים כדי לבנות, מוציאים על יכולות." },
  intent:{ title:"👁️ כוונות אויב", text:"מעל כל אויב רואים מה הוא מתכנן לתור הבא — ואפשר להגיב חכם: רון מבטל בירוקרטיה, מגן חוסם מכה, חשיפה מגלה הכול." },
  mask:{ title:"🎭 מסכה", text:"לאויבים חכמים יש מסכה (●●). יכולות חשיפה — עין של אורי, מבט של ניקס, נו באמת של רון — שוברות אותה. אויב חשוף סופג הרבה יותר." },
  swap:{ title:"🔄 החלפת דמויות", text:"אפשר להחליף דמות עם הספסל באמצע קרב. החלפה ראשונה בכל סיבוב חינם — הדמות הנכנסת מקבלת את התור. כל דמות טובה מול בעיה אחרת." },
  timeline:{ title:"⏱️ ציר תורות", text:"הרצועה למעלה מראה מי פועל ומי אחריו. יכולות כבדות (⬛) דוחות את התור הבא שלך; מהירות (⚡) מקדימות אותו." },
};
let _lastTut=0;
function maybeTutorial(id, auto){
  if(!TUTORIALS[id]) return;
  if(!G.tutorialsSeen) G.tutorialsSeen={};
  if(G.tutorialsSeen[id]) return;
  // throttle רק לטוטוריאלים אוטומטיים (נורים מרינדור) כדי לא להציף — כאלה יחזרו בהזדמנות הבאה
  if(auto){ const now=Date.now(); if(now-_lastTut<6000) return; _lastTut=now; }
  else { _lastTut=Date.now(); }
  G.tutorialsSeen[id]=true;
  const t=TUTORIALS[id];
  if(typeof CB!=="undefined" && CB && CB.foes && CB.foes.some(f=>f.alive)){
    toast("💡", t.text.slice(0,70));
  } else {
    modal(t.title, "<p>"+t.text+"</p>", [{t:"הבנתי"}]);
  }
}

/* ---------- מחברת סקיצות ---------- */
function unlockSketchEntry(id){
  if(typeof SKETCH_ENTRIES==="undefined" || !SKETCH_ENTRIES[id]) return;
  if(!G.sketchbook) G.sketchbook={ entries:{}, discovered:[] };
  if(G.sketchbook.entries[id]) return; // כבר פתוח
  G.sketchbook.entries[id]=true;
  if(!G.sketchbook.discovered.includes(id)) G.sketchbook.discovered.push(id);
  window.__newSketch=true; // נקודת "חדש" על טאב הגלריה (בזיכרון בלבד)
  const e=SKETCH_ENTRIES[id];
  toast("📓","נוסף למחברת: "+e.title);
  // טוטוריאל בפעם הראשונה
  if(Object.keys(G.sketchbook.entries).length===1) maybeTutorial("sketchbook");
}

function crystals(n){ G.crystals=Math.max(0,G.crystals+n); if(n>0) toast("💎", "+"+n+" גבישי זיכרון"); if(G.crystals>=60) award("hoarder"); refreshHUD(); }

/* ---------- World State (עולם פתוח שזוכר) ---------- */
function ws(){ if(!G.worldState) G.worldState={ defeatedEnemies:{}, completedHotspots:{}, discoveredSecrets:{}, talkedTo:{}, removedByCityHall:{}, mapMarkers:{} }; return G.worldState; }
function markDefeated(id){ ws().defeatedEnemies[id]=true; }
function isDefeated(id){ return !!ws().defeatedEnemies[id]; }
/* ---------- סיורי עירייה מתחדשים: קרבות RPG חוזרים ----------
   בניגוד ל-defeatedEnemies (חד-פעמי, נשמר), סיורים מתאפסים בכל כניסה לסצנה —
   עוזבים וחוזרים, והסיור חזר. לא נשמר בכוונה. */
let _patrolCleared={};
function patrolCleared(id){ return !!_patrolCleared[id]; }
function resetPatrols(){ _patrolCleared={}; }
function completePatrol(id, opts){
  opts=opts||{};
  _patrolCleared[id]=true;
  if(opts.xp) addXP(opts.xp, opts.reason||"הסיור פוזר");
  if(typeof updateObjective==="function") updateObjective();
  autosave();
}
function markHotspotDone(id){ ws().completedHotspots[id]=true; }
function isHotspotDone(id){ return !!ws().completedHotspots[id]; }
function discoverSecret(id){ if(ws().discoveredSecrets[id]) return false; ws().discoveredSecrets[id]=true; return true; }
function markTalked(id){ ws().talkedTo[id]=true; }
function setMapMarker(id, status){ ws().mapMarkers[id]=status; }
// אירוע מרכזי שמעדכן הכל (שלב 14)
function completeEncounter(id, opts){
  opts=opts||{};
  if(ws().defeatedEnemies[id]) return; // כבר הושלם
  markDefeated(id);
  if(opts.xp) addXP(opts.xp, opts.reason||"");
  if(opts.marker) setMapMarker(opts.marker, opts.markerStatus||"defeated");
  if(opts.quest && opts.step) journal(opts.step);
  if(typeof updateObjective==="function") updateObjective();
  autosave();
}

/* ---------- Gear ---------- */
function grantGear(id){ if(!GEAR[id]) return; if(G.gear[id]) return; G.gear[id]={lvl:1, xp:0}; window.__newGear=true; toast(GEAR[id].icon,"ציוד חדש: "+GEAR[id].name,"quest"); journal("ציוד: "+GEAR[id].name);
  const slot=GEAR[id].slot; if(!G.equipped[slot]) G.equipped[slot]=id; }
function gearData(id){ const g=G.gear[id]; if(g===true) { G.gear[id]={lvl:1,xp:0}; return G.gear[id]; } return g; }
function gearLevel(id){ const d=gearData(id); return d?d.lvl:1; }
function addGearXP(id, n){
  const d=gearData(id); if(!d) return;
  const g=GEAR[id]; if(!g.evolve || !g.evolve.length) return;
  d.xp=(d.xp||0)+n;
  const need=d.lvl*10;
  if(d.xp>=need && d.lvl < 1+g.evolve.length){
    d.xp-=need; d.lvl++;
    const ev=g.evolve.find(e=>e.lvl===d.lvl);
    if(ev){ toast(g.icon, g.name+" עלה לרמה "+d.lvl+"! "+ev.eff, "quest"); journal(g.name+" התפתח: "+ev.eff); }
  }
}
function equipGear(id){ const g=GEAR[id]; if(!g||!G.gear[id]) return; G.equipped[g.slot]=id; SFX.click(); toast(g.icon,"הצטיידת: "+g.name); refreshHUD(); autosave(); }
function unequipGear(slot){ G.equipped[slot]=null; refreshHUD(); autosave(); }
function gearStat(key){ let sum=0; for(const s in G.equipped){ const id=G.equipped[s]; if(id && GEAR[id]){
  const g=GEAR[id]; const lvl=gearLevel(id);
  // סטט בסיס
  if(g.stats && g.stats[key]!=null) sum+=g.stats[key];
  // סטטים מרמות התפתחות (הרמה הגבוהה ביותר שהושגה גוברת)
  if(g.evolve){ let best=null; g.evolve.forEach(e=>{ if(e.lvl<=lvl && e.stats && e.stats[key]!=null) best=e.stats[key]; }); if(best!=null) sum = sum - (g.stats&&g.stats[key]||0) + best; }
} } return sum; }
function hasGearEquipped(id){ for(const s in G.equipped){ if(G.equipped[s]===id) return true; } return false; }
function addItem(id,n){ n=n||1; G.inv[id]=(G.inv[id]||0)+n; toast(ITEMS[id].icon, "קיבלתם: "+ITEMS[id].name); }
function bond(id){
  flag("bond_"+id); addItem("anchor_"+id); journal("שיחה אישית: "+CHARS[id].name);
  qStart("q_bonds");
  const all = ["pablo","latifa","nora","miko","yechiel"].every(c=>hasFlag("bond_"+c));
  if(all){ award("bonds"); qDone("q_bonds"); }
  autosave();
}
function addMural(f,name){
  flag(f); G.murals.push(name); crystals(4); G.pigment=Math.min(G.pigMax,G.pigment+3);
  worldColor(+10); toast("🖼️","מורל שוחזר: "+name);
  journal("מורל שוחזר: "+name);
  if(G.murals.length===1) award("first_mural");
  if(G.murals.length>=6) award("allmurals");
  autosave();
}
function worldColor(d){
  G.colorLevel = clamp((G.colorLevel||20)+d, 10, 100);
  applyWorldColor();
}
function applyWorldColor(){
  const c = G ? (G.colorLevel||20) : 20;
  document.documentElement.style.setProperty("--world-sat", (0.25 + c/100*0.9).toFixed(2));
}
function journal(t){ G.log.unshift(new Date().toLocaleTimeString("he-IL",{hour:"2-digit",minute:"2-digit"})+" · "+t); G.log=G.log.slice(0,12); }

/* ---------- הישגים, טוסטים ---------- */
function award(id){
  if(!G || G.achv[id]) return;
  G.achv[id]=true;
  const a=ACHV[id]; toast(a.icon, "הישג: "+a.name, "achv"); SFX.achv();
  G.sp=(G.sp||0)+1; // הישג = נקודת יכולת (בוסים, קשרים, סודות...)
}
function toast(icon,text,cls){
  const box=$("#toasts"); if(!box) return;
  // אל תערום יותר מדי בועות — הסר ישנות אם יש כבר 3
  while(box.children.length>=3){ box.firstChild.remove(); }
  const t=el("div","toast"+(cls?" "+cls:""), `<span style="font-size:1.3em">${icon}</span><span>${esc(text)}</span>`);
  box.appendChild(t);
  setTimeout(()=>{t.style.opacity="0"; t.style.transition="opacity .4s"; setTimeout(()=>t.remove(),450);}, 3400);
}

/* ---------- משימות ---------- */
function qStart(id){ if(G.quests[id]) return; G.quests[id]="active"; toast(QUESTS[id].icon,"משימה חדשה: "+QUESTS[id].name,"quest"); journal("משימה חדשה: "+QUESTS[id].name); if(typeof resetTalkLoop==="function") resetTalkLoop(); }
function qDone(id){ if(G.quests[id]==="done") return; G.quests[id]="done"; toast("✅","משימה הושלמה: "+QUESTS[id].name,"quest"); journal("הושלם: "+QUESTS[id].name); if(typeof addXP==="function") addXP(30, "משימה הושלמה"); G.sp=(G.sp||0)+1; toast("🌟","נקודת יכולת התקבלה!"); if(typeof resetTalkLoop==="function") resetTalkLoop(); }

/* ---------- משימת עיניים ומראות ---------- */
const EYE_TARGET = 5;
const MIRROR_TARGET = 4;
function placeEye(label, spotId){
  if(!G.inv.eye_stickers || G.inv.eye_stickers<=0){ G.inv.eye_stickers=1; toast("👁️","מצאת מדבקת עין מקופלת בכיס. כנראה יערה."); }
  // מיני-משחק צביעה (אם המודול קיים והנגישות מאפשרת); אחרת הצבה מיידית
  if(typeof MiniGame!=="undefined" && MiniGame.eye && !(G.settings&&G.settings.skipMinigames)){
    try{
      MiniGame.eye(label, (good)=>finishEye(label, good, spotId));
    }catch(e){
      // הגנה רכה: אם המיני-משחק נכשל להיפתח (למשל תקלת קנבס) — לא מקריסים את המשחק,
      // פשוט מציבים את העין מיידית כדי שההתקדמות לא תיתקע
      toast("👁️","משהו נתקע עם העין הזאת. נסה לזוז מעט וללחוץ שוב — או שהעין הודבקה בכל זאת.");
      finishEye(label, false, spotId);
    }
  } else {
    finishEye(label, false, spotId);
  }
}
function finishEye(label, good, spotId){
  if(!G.inv.eye_stickers || G.inv.eye_stickers<=0){ G.inv.eye_stickers=1; }
  // סמן את הנקודה הספציפית כבוצעה כדי שתיעלם ולא תחזור
  if(spotId){ flag("placed_eye_"+G.scene+"_"+spotId); }
  G.inv.eye_stickers--;
  G.eyesPlaced=(G.eyesPlaced||0)+1;
  crystals(good?3:2); // בונוס קטן על ביצוע יפה
  if(typeof addXP==="function") addXP(good?10:8, "הדבקת עין");
  toast("👁️","עין חדשה: "+label+(G.eyesPlaced<=EYE_TARGET?" ("+G.eyesPlaced+"/"+EYE_TARGET+")":""));
  journal("עין חדשה בעיר: "+label);
  addArt(G.scene, good?14:12, "עין חדשה");
  if(typeof unlockSketchEntry==="function" && G.eyesPlaced===1) unlockSketchEntry("first_eye");
  addGallery({title:"עין — "+label, where:districtName(G.scene),
    note:"הוא לא ביקש להסתכל. אבל עכשיו כבר מאוחר מדי.", effect:"+"+(good?14:12)+"% נראות באזור"});
  // בנה מחדש את נקודות האינטראקציה בסצנה כדי שהנקודה שבוצעה תיעלם
  if(typeof rebuildSceneInteractables==="function") rebuildSceneInteractables();
  if(typeof updateObjective==="function") updateObjective();
  // סוד: העין השלישית חושפת משהו על העיר
  if(G.eyesPlaced===3 && !hasFlag("bin_secret")){ flag("bin_secret"); award("knowing_bin");
    say([{s:"n",t:"מאחורי הפח שעליו הדבקת עין מבצבץ פתק ישן, דהוי: 'אם אתה קורא את זה — גם אתה היית פה פעם, ופחדת להיראות. תמשיך לצייר.'"},
         {s:"eilam",t:"מישהו היה פה לפניי. והשאיר לי את זה בדיוק כמו שאני משאיר עיניים לאחרים."}]);
  }
  if(G.eyesPlaced>=EYE_TARGET && G.quests.q_eyes==="active"){
    qDone("q_eyes"); award("city_eyes");
    toast("🕰️","חמש עיניים הושלמו. חזרו לפקח בסמטה, ואחר כך לכיכר המצעד בשוק.");
    journal("העיר שמה לב: חמש עיניים הושלמו");
    say([{s:"dan", t:"עברתי בעיר. יש עכשיו עיניים בכל מקום. קצת מטריד, מאוד יפה. כמו רוב הדברים שאתה עושה."},
         {s:"eilam", t:"אולי בפעם הבאה אצייר אחת גם על המראה שלי."}]);
  }
  autosave();
}
function placeMirror(label, spotId){
  if(!G.inv.mirror_shard || G.inv.mirror_shard<=0){ toast("🪞","אין לך חתיכות מראה. דבר עם אסף."); return; }
  if(typeof MiniGame!=="undefined" && MiniGame.mirror && !(G.settings&&G.settings.skipMinigames)){
    try{
      MiniGame.mirror(label, (good)=>finishMirror(label, good, spotId));
    }catch(e){
      toast("🪞","משהו נתקע עם המראה הזאת. נסה לזוז מעט וללחוץ שוב — או שהמראה הוצבה בכל זאת.");
      finishMirror(label, false, spotId);
    }
  } else {
    finishMirror(label, false, spotId);
  }
}
function finishMirror(label, good, spotId){
  if(!G.inv.mirror_shard || G.inv.mirror_shard<=0){ return; }
  if(spotId){ flag("placed_mirror_"+G.scene+"_"+spotId); }
  G.inv.mirror_shard--;
  G.mirrorsPlaced=(G.mirrorsPlaced||0)+1;
  crystals(good?3:2);
  if(typeof addXP==="function") addXP(good?10:8, "הצבת מראה");
  toast("🪞","הצבת מראה: "+label+" ("+G.mirrorsPlaced+"/"+MIRROR_TARGET+")");
  journal("מראה חדשה בעיר: "+label);
  addArt(G.scene, good?14:12, "מראה חדשה");
  addGallery({title:"מראה — "+label, where:districtName(G.scene),
    note:"לרגע אחד, העיר ראתה את עצמה ולא אהבה את זה.", effect:"+"+(good?14:12)+"% נראות באזור"});
  if(typeof rebuildSceneInteractables==="function") rebuildSceneInteractables();
  if(typeof updateObjective==="function") updateObjective();
  if(G.mirrorsPlaced>=MIRROR_TARGET && G.quests.q_mirrors==="active"){
    qDone("q_mirrors"); award("mirrors");
    toast("🌿","המראות הושלמו — המשיכו לפי היעד הראשי — אחרי שרואים את עצמך, אפשר לעלות.");
    journal("ארבע מראות הוצבו — ממשיכים למגדל השעון");
    say([{s:"andy", t:"לפעמים השתקפות קטנה עושה יותר מרעש גדול. ראית את עצמך היום, אורי. גם אם רק לרגע."}]);
  }
  autosave();
}

/* ---------- שמירה ---------- */
const MEM_STORE = {}; let storageOK = true;
function storSet(k,v){
  try{ localStorage.setItem(k,v); delete MEM_STORE[k]; storageOK=true; return true; }
  catch(e){ storageOK=false; MEM_STORE[k]=v; return false; }
}
function storGet(k){
  if(Object.prototype.hasOwnProperty.call(MEM_STORE,k)) return MEM_STORE[k];
  try{ return localStorage.getItem(k); }catch(e){ storageOK=false; return null; }
}
function storDel(k){ try{ localStorage.removeItem(k); }catch(e){} delete MEM_STORE[k]; }

function slotKey(n){ return "orologia_save_"+n; } // n: 'auto',1,2,3
function saveMeta(){
  const d = DISTRICTS[sceneDistrict(G.scene)] || DISTRICTS.alley;
  return {loc:(SCENES[G.scene]||{}).name||"", lvl:G.level, party:G.party.length, murals:G.murals.length,
    bosses:Object.keys(G.bosses).length, time:new Date().toLocaleString("he-IL"), pct:progressPct()};
}
function sceneDistrict(s){ for(const k in DISTRICTS) if(DISTRICTS[k].scene===s) return k; return "alley"; }
function progressPct(){
  let p=0; p+=Object.keys(G.bosses).length*10; p+=G.murals.length*3; p+=G.party.length*2;
  if(hasFlag("res_shadow")) p=100; return Math.min(100,p);
}
function saveTo(n){
  // Serialize completely before touching storage; a failed encode preserves the last save.
  if(!G)return false;
  const hadSavedAt=Object.prototype.hasOwnProperty.call(G,'savedAt'),previousSavedAt=G.savedAt;
  let payload;
  try{
    G.savedAt=new Date().toISOString();
    payload=JSON.stringify({meta:saveMeta(),state:G});
  }catch(e){
    if(hadSavedAt)G.savedAt=previousSavedAt;else delete G.savedAt;
    console.error('Save encoding failed:',e);
    if(typeof toast==='function')toast('⚠️','השמירה נכשלה. השמירה הקודמת לא הוחלפה.');
    return false;
  }
  const saved=storSet(slotKey(n),payload);
  showSaveIndicator(n==="auto",saved);
  return saved;
}
/* ---------- תאימות שמירות: השלמת שדות חדשים לשמירות ישנות ---------- */
function normalizeState(g){
  if(!g || typeof g!=="object") return g;
  const defaults=freshState();
  for(const [key,value] of Object.entries(defaults)){
    if(Array.isArray(value)){ if(!Array.isArray(g[key])) g[key]=value.slice(); }
    else if(value && typeof value==='object'){
      if(!g[key] || typeof g[key]!=='object' || Array.isArray(g[key])) g[key]={};
      for(const [k,v] of Object.entries(value)) if(g[key][k]==null) g[key][k]=v;
    } else if(typeof value==='number' && !Number.isFinite(g[key])) g[key]=value;
  }
  g.party=[...new Set((g.party||[]).filter(id=>CHARS[id]))];
  if(!g.party.includes('eilam')) g.party.unshift('eilam');
  g.activeParty=[...new Set(g.activeParty||[])];
  g.supportParty=[...new Set(g.supportParty||[])];
  g.level=clamp(Math.floor(g.level),1,99); g.xpNext=Math.max(1,g.xpNext);
  g.pigMax=Math.max(1,g.pigMax); g.pigment=clamp(g.pigment,0,g.pigMax);
  g.anxiety=clamp(g.anxiety,0,100); g.crystals=Math.max(0,g.crystals);
  g.party.forEach(id=>{if(!Number.isFinite(g.hp[id])) g.hp[id]=CHARS[id].hp;});
  // מבנים חיוניים
  if(!g.scene || !SCENES[g.scene]) g.scene="alley";
  if(!Array.isArray(g.party) || !g.party.length) g.party=["eilam"];
  if(!Array.isArray(g.bench)) g.bench=[];
  // מניעת כפילויות בין קבוצה לספסל
  g.bench=g.bench.filter(id=>CHARS[id] && !g.party.includes(id));
  if(!g.difficulty) g.difficulty="normal";
  // הגדרות אשף חדשות — שמירות ישנות מקבלות ברירת מחדל, לא נמחקות
  if(!g.settings) g.settings={};
  if(typeof g.settings.combatTutorials!=="boolean") g.settings.combatTutorials=true;
  if(typeof g.settings.musicVolume!=="number") g.settings.musicVolume=70;
  if(typeof g.settings.sfxVolume!=="number") g.settings.sfxVolume=70;
  if(!g.worldState) g.worldState={ defeatedEnemies:{}, completedHotspots:{}, discoveredSecrets:{}, talkedTo:{}, removedByCityHall:{}, mapMarkers:{} };
  if(!g.gear) g.gear={};
  if(!g.quests) g.quests={};
  if(!g.mp) g.mp={}; // נקודות כוח — שמירות ישנות מקבלות מילוי אוטומטי בקרב הבא
  if(typeof g.crystals!=="number") g.crystals=0;
  // Art Core
  if(!g.artLevel) g.artLevel={};
  if(!g.gallery) g.gallery=[];
  if(!g.artStyle) g.artStyle="pink";
  if(!Array.isArray(g.stylesUnlocked)) g.stylesUnlocked=["pink"];
  // שכבות חוויה חדשות (סבב זה) — כולן אופציונליות ומוגנות
  if(!g.sketchbook) g.sketchbook={ entries:{}, discovered:[] };
  if(!g.sketchbook.entries) g.sketchbook.entries={};
  if(!Array.isArray(g.sketchbook.discovered)) g.sketchbook.discovered=[];
  if(!g.momentsSeen) g.momentsSeen={};
  if(!g.banterSeen) g.banterSeen={};
  if(!g.tutorialsSeen) g.tutorialsSeen={};
  if(!g.creativeBossProgress) g.creativeBossProgress={};
  if(typeof g.prologueSeen!=="boolean") g.prologueSeen=false;
  if(!g.choicesMade) g.choicesMade={};
  if(!g.choiceEchoesSeen) g.choiceEchoesSeen={}; // חיווי "העיר זוכרת"
  if(!g.combatHintsSeen) g.combatHintsSeen={}; // רמזי קרב עדינים
  if(!g.npcTalkCounts) g.npcTalkCounts={}; // כמה פעמים דיברו עם כל דמות (לזיהוי לופ)
  if(!g.dialoguesSeen) g.dialoguesSeen={}; // דיאלוגים ראשיים שהושלמו
  if(typeof g.storyAct!=="number") g.storyAct=1; // מבנה עלילתי
  if(!g.cityResponsesSeen) g.cityResponsesSeen={}; // תגובות העיר שנראו
  syncPartyRoles(g);
  // --- עץ יכולות: "אימוץ בדיעבד" של יכולות ששחקן ותיק כבר "היה אמור" לקבל לפי המערכת הישנה (לפי רמה) ---
  // כדי לא לגרוע יכולות משחקנים קיימים; מיכולות חדשות שנפתחות מעתה יידרש ללמוד דרך העץ.
  if(!g._legacyAbilGrandfathered){
    (g.party||[]).concat(g.bench||[]).forEach(id=>{
      const c=CHARS[id]; if(!c||!c.abil) return;
      c.abil.forEach(a=>{ if(a.lvl<=g.level) g.skills[a.id]=true; });
    });
    g._legacyAbilGrandfathered=true;
  }
  if(typeof g.assistUsed!=="object" || !g.assistUsed) g.assistUsed={}; // מעקב Assist חד-פעמי לקרב הנוכחי (מתאפס בכל קרב)
  return g;
}
// ברירת מחדל: האם דמות מצטרפת כברירת מחדל ל-activeParty (לוחמת) או ל-supportParty (תמיכה)?
// אסף הוא כלי דיבור/תמיכה כברירת מחדל, לא לוחם רגיל — שאר הדמויות פעילות כברירת מחדל.
function combatReadyDefault(id){ return id!=="andy"; }
// מסנכרן activeParty/supportParty מול party בפועל — קורא לזה גם ב-normalizeState (טעינת שמירה)
// וגם בתחילת קרב (battle()), כדי לתמוך גם בקוד/בדיקות שמעדכנות G.party ישירות בלי דרך joinParty().
function syncPartyRoles(g){
  if(!Array.isArray(g.activeParty)) g.activeParty=[];
  if(!Array.isArray(g.supportParty)) g.supportParty=[];
  // ודא שכל מי שב-activeParty/supportParty באמת נמצא ב-party (לא הצטרף/עזב בלי עדכון)
  g.activeParty=g.activeParty.filter(id=>CHARS[id] && g.party.includes(id));
  g.supportParty=g.supportParty.filter(id=>CHARS[id] && g.party.includes(id) && !g.activeParty.includes(id));
  if(g.activeParty.length>3){ // יותר מ-3 פעילים (שמירה ישנה/שינוי חיצוני) — לצמצם בבטחה
    const overflow=g.activeParty.slice(3);
    g.activeParty=g.activeParty.slice(0,3);
    overflow.forEach(id=>{ if(!g.supportParty.includes(id)) g.supportParty.push(id); });
  }
  // מי שב-party אך עדיין לא שובץ בכלל (למשל נוסף ישירות ל-party בלי דרך joinParty) —
  // שבץ לפעילים אם יש מקום (אסף לא כברירת מחדל), אחרת לתמיכה
  const unassigned=g.party.filter(id=>!g.activeParty.includes(id) && !g.supportParty.includes(id));
  unassigned.forEach(id=>{
    if(g.activeParty.length<3 && combatReadyDefault(id)) g.activeParty.push(id);
    else g.supportParty.push(id);
  });
  // עדיין ריק לגמרי (מקרה קצה של שמירה פגומה) — ברירת מחדל בטוחה
  if(!g.activeParty.length){
    g.activeParty=(["eilam","dan","latifa"].filter(id=>g.party.includes(id)).concat(g.party)).slice(0,3);
    g.supportParty=g.party.filter(id=>!g.activeParty.includes(id));
  }
}

function decodeSave(raw){
  const d=JSON.parse(raw);
  if(!d || !d.state || typeof d.state!=='object' || Array.isArray(d.state) ||
     !Number.isInteger(d.state.ver) || d.state.ver<1 || d.state.ver>SAVE_VER ||
     typeof d.state.scene!=='string' || !Array.isArray(d.state.party))
    throw new Error('שמירה לא מזוהה או מגרסה שאינה נתמכת');
  const next=Object.assign(freshState(), d.state);
  next.settings=Object.assign(freshState().settings,d.state.settings||{});
  return normalizeState(next);
}
function validSave(n){ try{ return !!decodeSave(storGet(slotKey(n))); }catch(e){return false;} }
function loadFrom(n){
  const raw = storGet(slotKey(n)); if(!raw) return false;
  try{
    const d = JSON.parse(raw);
    if(!d || !d.state || typeof d.state!=="object") throw new Error("state ריק או פגום");
    G = decodeSave(raw);
    G.started=true;
    applySettings(); applyWorldColor();
    if(!canUse3D()){ show3DLoadError(); return true; }
    enterScene(G.scene, true);
    if(typeof showRecap==="function") showRecap();
    return true;
  }catch(e){
    console.error("load failed:", e);
    modal("השמירה נטענה חלקית","<p>לא הצלחנו לטעון את כל השמירה. אפשר להתחיל משחק חדש כדי לשחק בבטחה.</p>",[{t:"הבנתי"}]);
    return false;
  }
}
function autosave(){
  if(!G || !G.settings.autosave || !G.started) return;
  // A save resumes exploration, not a half-resolved combat turn.
  if(document.body.classList.contains('in-combat') && typeof CB!=='undefined' && !CB.ended)return;
  saveTo("auto");
}
let saveIndTimer=null;
function showSaveIndicator(auto, persisted=true){
  const s=$("#save-indicator");
  s.querySelector(".txt").textContent = !persisted ? "שמירה זמנית בלבד — יש לייצא גיבוי מהתפריט" : auto ? "נשמר אוטומטית ✓" : "נשמר ✓";
  s.classList.add("show");
  clearTimeout(saveIndTimer); saveIndTimer=setTimeout(()=>s.classList.remove("show"), 1600);
}
function exportSave(){
  const blob = new Blob([JSON.stringify({meta:saveMeta(),state:G},null,1)],{type:"application/json"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob);
  a.download="lo-meushar-save.json"; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  toast("📤","קובץ שמירה יוצא");
}
function importSave(file){
  const r=new FileReader();
  r.onload=()=>{ try{
      const d=JSON.parse(r.result);
      if(!d.state||!d.state.ver) throw 0;
      const next=decodeSave(r.result);
      G=next; applySettings(); applyWorldColor();
      G.started=true; closeMenu(); enterScene(G.scene,true); toast("📥","השמירה נטענה"); autosave();
    }catch(e){ toast("⚠️","קובץ לא תקין"); } };
  r.readAsText(file);
}
function showRecap(){
  if(!G.log.length) return;
  modal("📓 איפה היינו?", "<p style='color:var(--paper-dim)'>תזכורת מהיומן — הפעולות האחרונות שלכם:</p>"+
    G.log.slice(0,5).map(l=>"<p>• "+esc(l)+"</p>").join(""),
    [{t:"ממשיכים!", primary:true}]);
}

/* ---------- סאונד (WebAudio) ---------- */
const SFX = (()=>{
  let ctx=null;
  function ac(){ if(!ctx){ try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } return ctx; }
  function beep(f,d,type,vol){
    if(!G||!G.settings.sfx) return; const c=ac(); if(!c) return;
    const o=c.createOscillator(), g=c.createGain();
    o.type=type||"triangle"; o.frequency.value=f;
    g.gain.setValueAtTime(vol||.08,c.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,c.currentTime+(d||.12));
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime+(d||.12)+.02);
  }
  return {
    ctx:()=>ctx,
    click:()=>beep(660,.06,"square",.05),
    talk:()=>beep(440+rnd(120),.04,"sine",.04),
    hit:()=>{beep(180,.12,"sawtooth",.09); setTimeout(()=>beep(120,.1,"sawtooth",.07),40);},
    heal:()=>{beep(520,.1,"sine",.06); setTimeout(()=>beep(780,.14,"sine",.06),80);},
    emo:()=>{beep(392,.12,"sine",.06); setTimeout(()=>beep(494,.12,"sine",.06),100); setTimeout(()=>beep(587,.2,"sine",.07),200);},
    achv:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.14,"triangle",.07),i*90));},
    boss:()=>{beep(98,.5,"sawtooth",.1); setTimeout(()=>beep(92,.6,"sawtooth",.1),300);},
    disco:()=>{[440,554,659,880].forEach((f,i)=>setTimeout(()=>beep(f,.1,"square",.06),i*110));},
  };
})();

/* ---------- מסכים ---------- */
function show(id){
  $$(".screen").forEach(s=>s.classList.add("hidden"));
  $("#"+id).classList.remove("hidden");
}
function modal(title, html, actions){
  const m=$("#modal"); m.classList.remove("hidden");
  m.dataset.requiresAction=String((actions||[]).some(a=>typeof a.fn==='function'));
  let resolved=false;
  $("#modal-box").innerHTML = "<h3>"+title+"</h3>"+html+"<div id='modal-actions'></div>";
  const box=$("#modal-actions");
  (actions||[{t:"סגור"}]).forEach(a=>{
    const b=el("button",a.primary?"primary":"",esc(a.t));
    tapBtn(b, ()=>{ if(resolved)return; resolved=true; m.classList.add("hidden"); if(a.fn)a.fn(); });
    box.appendChild(b);
  });
}

/* ---------- HUD ---------- */
function refreshHUD(){
  if(!G) return;
  const set=(id,v)=>{const e=$(id); if(e)e.textContent=v;};
  set("#hud-crystals",G.crystals);
  set("#hud-pig",G.pigment+"/"+G.pigMax);
  set("#hud-lvl","רמה "+G.level);
  set("#hud-sp",G.sp);
  const ha=$("#hud-anx>i"); if(ha) ha.style.width=G.anxiety+"%";
  set("#hud-loc-name",(SCENES[G.scene]||{}).name||"");
  set("#hud-loc-ic",(SCENES[G.scene]||{}).icon||"");
  const stEl=$("#hud-style"); if(stEl && typeof activeStyle==="function"){ const st=activeStyle(); stEl.textContent=st.icon+" "+st.name; }
  if(typeof refreshHUD3D==="function") try{ refreshHUD3D(); }catch(e){}
}

/* ---------- סצנות ---------- */
function enterScene(id, silent){
  G.scene=id;
  if(!G.visited.includes(id)){ G.visited.push(id); flag("visited_"+sceneDistrict(id)); }
  const sc=SCENES[id];
  $("#scene-bg").innerHTML = BGS[sc.bg]();
  $("#scene-caption").textContent = sc.caption;
  renderHotspots();
  refreshHUD();
  show("scene-screen");
  if(!silent){ journal("הגעה: "+sc.name); autosave(); }
}
function renderHotspots(){
  const sc=SCENES[G.scene]; const box=$("#hotspots"); box.innerHTML="";
  sc.hotspots.forEach(h=>{
    if(h.cond && !h.cond()) return;
    const b=el("button","hotspot"+(h.kind==="exit"?" exit":"")+(h.once&&hasFlag("hs_"+G.scene+"_"+h.id)?" done":""));
    b.style.insetInlineStart=(100-h.x)+"%"; b.style.top=h.y+"%";
    b.innerHTML = `<span>${h.icon}</span><span class="hs-label">${esc(h.label)}</span>`;
    b.setAttribute("aria-label",h.label);
    tapBtn(b, ()=>{ SFX.click(); if(h.once) flag("hs_"+G.scene+"_"+h.id); h.run(); });
    box.appendChild(b);
  });
}

/* ---------- דיאלוגים ---------- */
const Dlg = { steps:null, i:0, typing:false, timer:null, cb:null, logHist:[] };

/* ---------- מנהל שיחות: מונע לופים, מזהה היתקעות ---------- */
// עוקב כמה פעמים דיברו עם דמות; אחרי חזרות בלי התקדמות — רמז ספציפי.
function noteTalk(npcId){
  if(!G.npcTalkCounts) G.npcTalkCounts={};
  G.npcTalkCounts[npcId]=(G.npcTalkCounts[npcId]||0)+1;
  return G.npcTalkCounts[npcId];
}
// מאפס מונה כשיש התקדמות (נקרא מ-qDone/qStart/flag משמעותי)
function resetTalkLoop(){ G.npcTalkCounts={}; }
// רמז היתקעות — מוצג אחרי 3 שיחות עם אותה דמות בלי התקדמות
let _lastStuckHint=0;
function maybeStuckHint(npcId){
  const n=G.npcTalkCounts && G.npcTalkCounts[npcId] || 0;
  if(n<2) return;
  const now=Date.now(); if(now-_lastStuckHint<12000) return; _lastStuckHint=now;
  if(typeof getCurrentObjective!=="function") return;
  try{
    const o=getCurrentObjective();
    if(o && o.short){
      const where = o.scene && o.scene!==G.scene ? " — במפה 🗺️: "+(districtName?districtName(o.scene):o.scene) : " — כאן, חפש נקודה זוהרת ✨";
      setTimeout(()=>{ if(document.body.classList.contains("dialog-open")) return; toast("💡","כבר שוחחתם. המטרה: "+o.short+where); }, 600);
    }
  }catch(e){}
}
// עטיפה נוחה: שיחה ראשית פעם אחת, אחר כך שורת-חזרה קצרה
function talkOnce(dialogueId, mainDlgId, repeatFn){
  if(!G.dialoguesSeen) G.dialoguesSeen={};
  if(G.dialoguesSeen[dialogueId]){
    if(typeof repeatFn==="function") repeatFn();
    return;
  }
  dlg(mainDlgId, ()=>{ G.dialoguesSeen[dialogueId]=true; });
}

function dlg(id, cb){
  // Completed follow-ups use their existing end flags, including older saves.
  // Never mark an interrupted conversation complete or replay its reward callback.
  const followup=id==='d_adi_chat2'?{flag:'adi_chat2_done',speaker:'adi',text:'אני כאן. קח נשימה, ואז תמשיך בקצב שלך.'}:
    (id==='d_dan_chat2'||id==='d_dan_chat')?{flag:'dan_chat2_done',speaker:'dan',text:'אני איתך. בוא נראה מה מחכה לנו בהמשך.'}:null;
  if(followup&&hasFlag(followup.flag)){
    const objective=typeof storyObjective17==='function'?storyObjective17():null;
    const next=objective&&objective.short?'עכשיו: '+objective.short:'אפשר להמשיך לחקור את העיר.';
    startDialogSteps([{s:followup.speaker,t:followup.text},{s:'n',t:next}],cb);
    return;
  }
  // זיהוי לופ: פתיחת שיחת-חזרה (_chat) פירושה שהשיחה הראשית כבר הושלמה
  if(typeof id==="string" && id.endsWith("_chat")){
    const npc=id.replace(/^d_/,"").replace(/_chat$/,"");
    if(typeof noteTalk==="function"){ noteTalk(npc); if(typeof maybeStuckHint==="function") maybeStuckHint(npc); }
  }
  if(!Array.isArray(DIALOGS[id])){console.error('Missing dialogue',id);toast('💬','השיחה אינה זמינה כרגע');if(cb)cb();return;}
  // Only completed ambient chat is summarized; join/quest/boss dialogues retain their route.
  const chat=typeof id==='string'&&/^d_[a-z0-9_]+_chat[0-9]*$/.test(id)&&(id==='d_pablo_chat2'||DIALOGS[id].every(step=>!step.ch&&!step.fn&&!step.end&&!step.cond&&!step.go));
  const doneKey='ambient:'+id;
  const legacyDone=id==='d_pablo_chat2'&&hasFlag('pablo_chat2_done');
  if(chat&&((G.dialoguesSeen&&G.dialoguesSeen[doneKey])||legacyDone)){
    const speaker=id.slice(2).replace(/_chat[0-9]*$/,'');
    const objective=typeof storyObjective17==='function'?storyObjective17():null;
    const line=objective&&objective.short?'עכשיו: '+objective.short:'אפשר להמשיך לחקור את העיר.';
    startDialogSteps([{s:speaker,t:speaker==='pablo'?'את זה כבר סיפרתי לך. בוא נראה מה מחכה לנו בהמשך.':'כבר דיברנו על זה. אני כאן אם תצטרך אותי.'},{s:'n',t:line}],cb);
    return;
  }
  startDialogSteps(DIALOGS[id].slice(),chat?()=>{
    G.dialoguesSeen=G.dialoguesSeen||{};G.dialoguesSeen[doneKey]=true;
    if(cb)cb();
  }:cb);
}
function say(steps, cb){ startDialogSteps(steps.slice(), cb); }
function startDialogSteps(steps, cb){
  clearInterval(Dlg.timer); clearTimeout(Dlg.timer); Dlg.typing=false;
  Dlg.steps=steps; Dlg.i=0; Dlg.cb=cb||null;
  $("#dialog-layer").classList.remove("hidden");
  document.body.classList.add("dialog-open"); // מסתיר את לוח הקרב כדי שלא יתנגש עם הדיאלוג
  // v0.12.17: כיבוי "הליכה בזמן דיאלוג" — הוא גרם לדיאלוג להיתקע אחרי המשפט הראשון
  //           (השכבה הפכה שקופה-לקליקים, אז הקשה על רוב המסך לא קידמה את השיחה).
  //           עכשיו שכבת הדיאלוג קולטת הקשה בכל מקום — השיחה תמיד מתקדמת.
  dlgStep();
}
function dlgFindLabel(lbl){ return Dlg.steps.findIndex(s=>s.lbl===lbl); }
function dlgStep(){
  const st = Dlg.steps[Dlg.i];
  if(st===undefined){ return dlgClose(); }
  if(st.lbl!==undefined){ Dlg.i++; return dlgStep(); }
  if(st.cond && !st.cond()){ Dlg.i++; return dlgStep(); }
  if(st.go){ Dlg.i=dlgFindLabel(st.go); if(Dlg.i<0) return dlgClose(); return dlgStep(); }
  if(st.fn && !st.s && !st.ch){ st.fn(); Dlg.i++; return dlgStep(); }
  if(st.end!==undefined){ const f=st.end; dlgClose(); if(typeof f==="function") f(); return; }
  if(st.ch){ return dlgChoices(st.ch); }
  dlgLine(st);
}
function dlgLine(st){
  const sp=SPEAKERS[st.s]||SPEAKERS.n;
  $("#dlg-portrait").textContent=sp.face;
  $("#dlg-portrait").style.borderColor=sp.color;
  $("#dlg-name").textContent=sp.name;
  $("#dlg-name").style.color=sp.color;
  $("#dlg-choices").innerHTML="";
  $("#dlg-next").classList.add("hidden");
  Dlg.logHist.push({n:sp.name||"·", t:st.t});
  const box=$("#dlg-text"); box.innerHTML="";
  const speed = [0, 34, 18, 8][G.settings.textSpeed] ?? 18; // 0=מיידי
  Dlg.typing=true;
  const chars=[...st.t]; let idx=0;
  clearInterval(Dlg.timer);
  if(speed===0){ box.textContent=st.t; typingDone(); return; }
  const cur=el("span","cursor","▌"); box.appendChild(cur);
  Dlg.timer=setInterval(()=>{
    if(idx<chars.length){
      cur.before(document.createTextNode(chars[idx])); idx++;
      if(idx%3===0) SFX.talk();
    } else { clearInterval(Dlg.timer); cur.remove(); typingDone(); }
  }, speed);
}
function typingDone(){
  Dlg.typing=false;
  $("#dlg-next").classList.remove("hidden");
  if(G.settings.autoAdv){ Dlg.timer=setTimeout(()=>dlgAdvance(), 1400); }
}
function dlgAdvance(){
  if(!Dlg.steps || !Dlg.steps[Dlg.i] || Dlg.steps[Dlg.i].ch) return;
  if(Dlg.typing){ // השלמה מיידית
    clearInterval(Dlg.timer);
    const st=Dlg.steps[Dlg.i];
    $("#dlg-text").textContent=st.t; typingDone(); return;
  }
  clearTimeout(Dlg.timer);
  Dlg.i++; dlgStep();
}
function dlgChoices(ch){
  clearInterval(Dlg.timer); clearTimeout(Dlg.timer); Dlg.typing=false;
  $("#dlg-next").classList.add("hidden");
  const box=$("#dlg-choices"); box.innerHTML="";
  ch.forEach((c,i)=>{
    if(c.cond && !c.cond()) return;
    const b=el("button","choice-btn",`<span class="key">${i+1}</span>${esc(c.t)}`);
    tapBtn(b, ()=>{
      SFX.click();
      Dlg.logHist.push({n:"בחירה", t:c.t});
      // רישום בחירה משמעותית + חיווי "העיר זוכרת"
      if(c.choice){ recordChoice(c.choice[0], c.choice[1]); }
      if(c.fn) c.fn();
      if(c.end){ return dlgClose(); }
      if(c.go){ Dlg.i=dlgFindLabel(c.go); dlgStep(); }
      else { Dlg.i++; dlgStep(); }
    });
    box.appendChild(b);
  });
}
function dlgClose(){
  clearInterval(Dlg.timer); clearTimeout(Dlg.timer);
  $("#dialog-layer").classList.add("hidden");
  document.body.classList.remove("dialog-open");
  document.body.classList.remove("lm-walk-in-dialog"); // v0.12.9
  $("#dlg-choices").innerHTML="";
  Dlg.typing=false;
  const cb=Dlg.cb; Dlg.cb=null; Dlg.steps=null;
  if(cb) cb();
  // v0.12.9: רענן נקודות — משימות שהושלמו ייעלמו מהמפה
  try{ if(typeof refreshWorldTasks==="function") refreshWorldTasks(); }catch(e){}
  // אחרי כל שיחה — רענן והצג לשחקן מה המטרה הבאה, שלא ייתקע
  if(typeof updateObjective==="function") updateObjective();
  nudgeObjective();
}
// The persistent objective already communicates the next step after dialogue.
// Retain the existing callback API without another delayed notification.
function nudgeObjective(){}
function dlgShowLog(){
  const box=$("#dlg-log");
  box.classList.remove("hidden");
  box.innerHTML = "<h3 style='margin-top:0;color:var(--gold)'>📜 יומן שיחה</h3>"+
    Dlg.logHist.slice(-40).map(l=>`<p><b>${esc(l.n)}:</b> ${esc(l.t)}</p>`).join("")+
    "<button class='menu-btn' onclick='this.parentElement.classList.add(\"hidden\")'>סגירה</button>";
  box.scrollTop=box.scrollHeight;
}

/* ---------- מפה ---------- */
function districtUnlocked(id){
  if(typeof storyDistrictAllowed17==='function'){const allowed=storyDistrictAllowed17(id);if(allowed!==null)return allowed;}
  const d=DISTRICTS[id];
  if(!d)return false;
  // ותיקים: מי שכבר ביקר במחוז לא ננעל מחדש אחרי עדכון (הגנת מיגרציה)
  if(G.visited && G.visited.includes(d.scene)) return true;
  if(!d.req) return true;
  if(d.req==="bosses2") return Object.keys(G.bosses).length>=2;
  // השערים מכבדים את המעשה עצמו (עיניים/מראות שהודבקו בפועל), לא רק את רישום המשימה
  if(d.req==="q_eyes_done") return G.quests.q_eyes==="done" || (G.eyesPlaced||0)>=(typeof EYE_TARGET!=="undefined"?EYE_TARGET:5);
  if(d.req==="q_mirrors_done") return G.quests.q_mirrors==="done" || (G.mirrorsPlaced||0)>=(typeof MIRROR_TARGET!=="undefined"?MIRROR_TARGET:4);
  return hasFlag(d.req);
}
function unlockDistrict(id){ if(!G.unlocked.includes(id)) G.unlocked.push(id); }
function openMap(){
  const wrap=$("#map-wrap"); wrap.innerHTML="";
  // הסבר דרישות נעילה
  const reqText={ beat_malbin:"נצחו את המוחק בסמטה", visited_clock:"בקרו במגדל השעון",
    visited_factory:"בקרו במפעל", bosses2:"פתרו 2 בוסים", gate_open:"פתחו את השער בעיר התחתית",
    q_eyes_done:"הדביקו 5 עיניים — שהעיר תשים לב", q_mirrors_done:"הציבו 4 מראות — לראות לפני שעולים",
    ch2_open:"קראו את המודעה העירונית בסמטה", res_uniform:"נצחו את המנהל סרגל בקומה מינוס 106",
    res_eraser:"נצחו את מוחק המדבקות בארכיון הפחים", res_vaad:"פתרו את ועד הבית בבר יוחאי 3",
    fred_named:"גלו מי זה אפר (בבית הדפוס, אחרי מר תיקונים)",
    ch3_open:"סיימו את פרק 2 — אפר עבר למושב האחורי",
    res_director:"נצחו את המנהל עקיפין" };
  // מחוז היעד הנוכחי (מה-Story Director)
  const obj = (typeof getCurrentObjective==="function") ? getCurrentObjective() : null;
  const objScene = obj && obj.scene ? obj.scene : null;
  for(const id in DISTRICTS){
    const d=DISTRICTS[id];
    const unlocked=districtUnlocked(id);
    const isHere=DISTRICTS[sceneDistrict(G.scene)]===d;
    const node=el("div","map-node"+(isHere?" current":""));
    node.style.insetInlineStart=(100-d.x)+"%"; node.style.top=d.y+"%";
    const resolved = Object.keys(G.bosses).some(b=>({parade:"market",judge:"clock",birdking:"roof",mother:"factory",leech:"under",train:"station",malbin:"alley",shadow:"reservoir",uniform:"cityhall_low",eraser:"trash_archive",vaad:"baryohai",client:"printshop",fred:"fredroom",director:"notmydept",bridge_keeper:"bridge"}[b]===id));
    const bossId = {market:"parade",clock:"judge",roof:"birdking",factory:"mother",under:"leech",station:"train",alley:"malbin",reservoir:"shadow",cityhall_low:"uniform",trash_archive:"eraser",baryohai:"vaad",printshop:"client",fredroom:"fred",notmydept:"director",bridge:"bridge_keeper"}[id];
    const peace = bossId && G.bosses[bossId]==="peace";
    // האם זה מחוז היעד הנוכחי?
    const isObjective = objScene && d.scene===objScene && !isHere;
    const hasQuest = unlocked && !resolved && !isHere;
    const lockReason = !unlocked && d.req ? (
      d.req==="q_eyes_done" ? "הדביקו 5 עיניים — שהעיר תשים לב ("+(G.eyesPlaced||0)+"/5)" :
      d.req==="q_mirrors_done" ? "הציבו 4 מראות — לראות לפני שעולים ("+(G.mirrorsPlaced||0)+"/4)" :
      (reqText[d.req]||"עדיין נעול")) : "";
    node.className="map-node"+(isHere?" current":"")+(resolved?" cleared":"")+(isObjective?" objective":"");
    node.innerHTML = `<button ${unlocked?"":"disabled"} aria-label="${esc(d.name)}${unlocked?"":" (נעול)"}${resolved?" (הושלם)":""}${isObjective?" (היעד הנוכחי)":""}">${d.icon}</button>
      ${resolved?`<span class="badge trophy">${peace?"🕊️":"🏆"}</span>`:''}
      ${isHere?'<span class="badge here">📍</span>':''}
      ${isObjective?'<span class="badge quest">🎯</span>':(hasQuest?'<span class="badge quest">❗</span>':'')}
      <div class="mname">${esc(d.name)}${unlocked?"":" 🔒"}</div>
      ${isHere?'<div class="msub">אתה כאן</div>':isObjective?'<div class="msub objtext">🎯 היעד שלך</div>':resolved?'<div class="msub done">✓ הושלם</div>':lockReason?`<div class="msub locked">🔒 ${esc(lockReason)}</div>`:(unlocked&&districtCompletion(id)!=null?`<div class="msub">${districtCompletion(id)}% הושלם</div>`:'')}
      ${unlocked&&artLevel(id)>0?`<div class="msub art">🎨 נראות ${artLevel(id)}%</div>`:''}`;
    if(unlocked) tapBtn(node.querySelector("button"), ()=>{
      SFX.click(); $("#map-screen").classList.add("hidden");
      if(hasFlag("res_train")){ G.party.forEach(p=>G.hp[p]=maxHP(p)); toast("🚂","הנסיעה ריפאה את הקבוצה"); }
      enterScene(d.scene);
    });
    wrap.appendChild(node);
  }
  $("#map-screen").classList.remove("hidden");
}

/* ---------- חנות ---------- */
function openShop(vendorId){
  // אם לא צוין מוכר — הצג בורר מוכרים (שוק הפליז)
  if(!vendorId){ openMarket(); return; }
  const v=VENDORS[vendorId]; if(!v){ openMarket(); return; }
  const gearIds=Object.keys(GEAR).filter(id=>GEAR[id].vendor===vendorId);
  let html=`<p style="color:var(--paper-dim)">${v.icon} <b>${esc(v.name)}</b><br><small>${esc(v.hello)}</small></p>
    <p style="color:var(--gold)">💎 גבישי זיכרון: <b id="shop-cr">${G.crystals}</b></p><div id="shop-list"></div>`;
  modal("🛒 "+v.name, html, [{t:"להתראות"}]);
  const list=$("#shop-list");
  gearIds.sort((a,b)=>(GEAR[a].reqLevel||1)-(GEAR[b].reqLevel||1));
  gearIds.forEach(id=>{
    const g=GEAR[id]; const owned=!!G.gear[id]; const locked=(g.reqLevel||1)>G.level;
    const isNew = !owned && !locked && !G.seenShopItems?.[id];
    const price=g.price||0;
    const row=el("div","row shop-item"+(locked?" locked":""),
      `<span>${g.icon} <b>${esc(g.name)}</b>${isNew?' <span class="tag-new">חדש</span>':''}${owned?' <span class="pill peace">יש לך</span>':''}
       <br><small style="color:var(--paper-dim)">${esc(g.eff)}</small>
       ${locked?`<br><small style="color:var(--red)">🔒 נפתח ברמה ${g.reqLevel}</small>`:''}</span>`);
    if(owned){ /* אין כפתור */ }
    else if(locked){ const b=el("button","pill","🔒"); row.appendChild(b); }
    else {
      const b=el("button","pill gold","💎 "+price); 
      tapBtn(b, ()=>{
        if(G.crystals<price){ toast("💸", v.poor); return; }
        G.crystals-=price; grantGear(id); if(!G.seenShopItems)G.seenShopItems={}; G.seenShopItems[id]=true;
        $("#shop-cr").textContent=G.crystals; toast("✅","נרכש: "+g.name); refreshHUD(); SFX.click(); autosave();
        if(price>=40 && typeof maybeBanter==="function") maybeBanter("shopExpensive");
        openShop(vendorId); // רענון
      });
      row.appendChild(b);
    }
    list.appendChild(row);
  });
  // סמן שנראו הפריטים
  if(!G.seenShopItems)G.seenShopItems={};
  gearIds.forEach(id=>{ if(!((GEAR[id].reqLevel||1)>G.level) && !G.gear[id]) G.seenShopItems[id]=true; });
}
function openMarket(){
  // בורר מוכרים — שוק הפליז
  let html=`<p style="color:var(--paper-dim)">שוק הפליז — דוכן הדברים שלא קיבלו אישור.<br>💎 <b>${G.crystals}</b> גבישי זיכרון · רמה ${G.level}</p><div id="vendor-list"></div>`;
  modal("🏪 שוק הפליז", html, [{t:"יציאה"}]);
  const list=$("#vendor-list");
  for(const vid in VENDORS){
    const v=VENDORS[vid];
    // האם יש פריט חדש זמin אצל המוכר?
    const hasNew=Object.keys(GEAR).some(id=>GEAR[id].vendor===vid && !G.gear[id] && (GEAR[id].reqLevel||1)<=G.level);
    const row=el("div","row",`<span>${v.icon} <b>${esc(v.name)}</b>${hasNew?' <span class="tag-new">מלאי</span>':''}<br><small style="color:var(--paper-dim)">${esc(v.hello)}</small></span>`);
    const b=el("button","pill gold","כניסה");
    tapBtn(b, ()=>{ $("#modal").classList.add("hidden"); openShop(vid); });
    row.appendChild(b); list.appendChild(row);
  }
}

/* ---------- עזרי בוסים ---------- */
function mob(id){ const m=MOBS[id]; return Object.assign({},m,{id, hpNow:m.hp}); }
function bossPeaceOrForceCount(){
  return ["parade","judge","birdking","mother","leech","train"].filter(b=>G.bosses[b]).length;
}
function startBoss(id, opts){
  if(typeof dbg==="function") dbg("⚔️ startBoss("+id+") נקרא");
  const b=BOSSES[id];
  if(!b){ if(typeof dbg==="function") dbg("✗ בוס לא נמצא: "+id); return; }
  const foe=Object.assign({},b,{hpNow:b.hp});
  SFX.boss();
  battle([foe], Object.assign({boss:true},opts||{}));
}
// עטיפה אופציונלית: מציגה בחירת הרכב לפני שקוראת ל-startBoss המקורי (לא משנה את startBoss עצמו,
// כדי לא לשבור קריאות קיימות/בדיקות שמצפות להתחלת קרב מיידית). אפשר לחווט hotspots ספציפיים לזה במידת הצורך.
function startBossWithPartySelect(id, opts){
  const b=BOSSES[id];
  if(!b || typeof showPartySelect!=="function" || G.party.length<=3){ startBoss(id,opts); return; }
  showPartySelect(b.name, ()=>startBoss(id,opts));
}
/* ---------- מסך בחירת הרכב (לפני בוסים) — עד 3 פעילים, השאר תמיכה ---------- */
function showPartySelect(bossName, onConfirm){
  if(typeof syncPartyRoles==="function") syncPartyRoles(G);
  let picked=(G.activeParty||[]).slice(0,3);
  const scr=$("#party-select-screen");
  function render(){
    $("#ps-boss-name").textContent = bossName ? "לקראת: "+bossName : "";
    const activeBox=$("#ps-active"), supBox=$("#ps-support");
    activeBox.innerHTML=""; supBox.innerHTML="";
    const roster=(G.party||[]).filter(id=>CHARS[id]);
    roster.forEach(id=>{
      const c=CHARS[id]; const chosen=picked.includes(id);
      const card=el("div","ps-card"+(chosen?" chosen":""),
        `<div class="ps-face">${c.face}</div><div class="ps-name">${esc(c.name)}</div>
         <div class="ps-role">${esc(c.tag)}</div>`);
      try{ const fc=card.querySelector(".ps-face"); if(window.LM50B&&LM50B.portrait(id)){ LM50B.dress(fc,id); fc.textContent=""; } }catch(e){}
      tapBtn(card, ()=>{
        if(chosen){ picked=picked.filter(x=>x!==id); }
        else { if(picked.length>=3){ toast("⚠️","עד 3 דמויות פעילות — הסר אחת קודם"); return; } picked.push(id); }
        render();
      });
      (chosen?activeBox:supBox).appendChild(card);
    });
    if(!roster.some(id=>!picked.includes(id))) supBox.innerHTML=`<p style="color:var(--paper-dim);font-size:.85em">כל שאר הדמויות שלך כרגע פעילות.</p>`;
  }
  render();
  scr.classList.remove("hidden");
  // tapBtn עוטף את ה-handler, ולכן removeEventListener לא הסיר אותו: כל פתיחה הוסיפה מאזין,
  // ובפתיחה השנייה "התחל קרב" הפעיל גם את הקרב הקודם. מחליפים את הכפתור בעותק נקי.
  const oldBtn=$("#ps-start"), startBtn=oldBtn.cloneNode(true); oldBtn.replaceWith(startBtn);
  const handler=()=>{
    G.activeParty=picked.length?picked:(G.activeParty||[]).slice(0,3);
    G.supportParty=(G.party||[]).filter(id=>!G.activeParty.includes(id));
    scr.classList.add("hidden");
    autosave();
    onConfirm();
  };
  tapBtn(startBtn, handler);
}

/* ---------- תפריט ראשי בתוך משחק ---------- */
let menuTab="party";
let skillTreeChar="eilam"; // איזו דמות מוצגת בטאב היכולות
function openMenu(tab, fromTitle){ menuTab=tab||menuTab; window.__titleMenuMode=!!fromTitle;
  if(fromTitle){ $("#title-screen").classList.add("hidden"); } // הסתר את כפתורי הכותרת
  renderMenu(); $("#menu-screen").classList.remove("hidden");
  // ביצה של פיץ — לפעמים הוא "מפיל" גביש לתוך התפריט
  if(inParty("pablo") && !hasFlag("pablo_drop") && Math.random()<0.15){ flag("pablo_drop"); award("pablo_notguilty");
    setTimeout(()=>{ crystals(3); toast("🐈","פיץ הפיל גביש לתוך התפריט. \"בדקתי את כוח המשיכה. הוא עובד.\""); }, 400);
  }
}
function closeMenu(){ $("#menu-screen").classList.add("hidden");
  if(window.__titleMenuMode){ $("#title-screen").classList.remove("hidden"); } // חזרה למסך הפתיחה
  window.__titleMenuMode=false; }
function renderMenu(){
  const allTabs=[["party","👥 קבוצה"],["quests","📓 משימות"],["gallery","🖼️ גלריה"],["inv","🧪 תיק"],["gear","🎒 ציוד"],["skills","🌳 כישורים"],["codex","🏛️ קודקס"],["achv","🏆 הישגים"],["saves","💾 שמירות"],["set","⚙️ הגדרות"]];
  // מהמסך הראשי — רק הגדרות ושמירות (לא תוכן ספציפי לשמירה)
  const tabs = window.__titleMenuMode ? [["set","⚙️ הגדרות"],["saves","💾 שמירות"]] : allTabs;
  if(window.__titleMenuMode && menuTab!=="set" && menuTab!=="saves") menuTab="set";
  $("#menu-tabs").innerHTML="";
  tabs.forEach(([id,label])=>{
    const b=el("button","tab-btn"+(menuTab===id?" on":""),label);
    // נקודת "חדש" — מחברת/ציוד שנוספו ולא נצפו
    if((id==="gallery"&&window.__newSketch)||(id==="gear"&&window.__newGear)) b.appendChild(el("span","tab-badge",""));
    tapBtn(b, ()=>{menuTab=id; renderMenu();});
    $("#menu-tabs").appendChild(b);
  });
  // פתיחת הטאב מנקה את הנקודה
  if(menuTab==="gallery") window.__newSketch=false;
  if(menuTab==="gear") window.__newGear=false;
  const body=$("#menu-body"); body.innerHTML="";
  MENU_RENDER[menuTab](body);
}
const MENU_RENDER = {
  party(body){
    // בורר סגנון אמנות — מצב יצירה
    const styleCard=el("div","card","<h3>🎨 מצב יצירה</h3><p style='color:var(--paper-dim);font-size:.88em'>הסגנון הפעיל משנה איך אורי נלחם ומשפיע על העיר.</p>");
    const styleGrid=el("div","style-grid");
    for(const sid in ART_STYLES){
      const st=ART_STYLES[sid];
      const unlocked=styleUnlocked(sid);
      const active=G.artStyle===sid;
      const btn=el("button","style-btn"+(active?" active":"")+(unlocked?"":" locked"),
        `<div class="style-ic">${st.icon}</div><div class="style-nm">${esc(st.name)}</div>
         ${unlocked?`<div class="style-fx">${esc(st.combat)}</div>`:`<div class="style-fx">🔒 רמה ${st.reqLevel}</div>`}`);
      if(unlocked) tapBtn(btn, ()=>setStyle(sid));
      styleGrid.appendChild(btn);
    }
    styleCard.appendChild(styleGrid);
    body.appendChild(styleCard);
    if(typeof syncPartyRoles==="function") syncPartyRoles(G);
    function charCard(id, role){
      const c=CHARS[id];
      const abil=c.abil.filter(a=>a.lvl<=G.level && isAbilKnown(a));
      const lockedCount=c.abil.filter(a=>a.lvl<=G.level && !isAbilKnown(a)).length;
      const roleBadge = role==="active" ? `<span class="pill gold">⚔️ פעיל בקרב</span>` : `<span class="pill" style="border-color:var(--cyan);color:var(--cyan)">🧠 תמיכה מאחור</span>`;
      const supportNote = (role==="support" && id==="andy") ? `<p style="color:var(--cyan);font-size:.82em;margin:4px 0">פותח כלי דיבור, מסגור מחדש ו-Assist בקרב — לא צריך להיות לוחם כדי לעזור.</p>` : "";
      const card=el("div","card",`<h3>${c.face} ${esc(c.name)} <small style="color:var(--paper-dim);font-weight:400">· ${esc(c.tag)}</small></h3>
        <div class="row"><span>תפקיד</span>${roleBadge}</div>
        ${supportNote}
        <div class="row"><span>נקודות חיים</span><span>${G.hp[id]||0} / ${maxHP(id)}</span></div>
        ${id==="eilam"?`<div class="row"><span>🎨 פיגמנט (משאב היכולות)</span><span>${G.pigment} / ${G.pigMax}</span></div>`:`<div class="row"><span>💠 כוח (משאב היכולות)</span><span>${mpOf(id)} / ${mpMax(id)}</span></div>`}
        <div class="row"><span>התקפה</span><span>${charAtk(id)}</span></div>
        <div class="row"><span>שיחה אישית</span><span class="pill ${hasFlag("bond_"+id)?"peace":""}">${hasFlag("bond_"+id)?"הושלמה 💛":"עוד לא"}</span></div>
        <div style="margin-top:8px"><b style="color:var(--gold)">יכולות ידועות:</b><br>${abil.length?abil.map(a=>`${a.icon} <b>${esc(a.name)}</b>${a.mp?` <small style="color:#78dce8">(${a.mp} 💠)</small>`:a.pig&&a.pig<0?` <small style="color:var(--pink)">(${-a.pig} 🎨)</small>`:""} — <small style="color:var(--paper-dim)">${esc(a.desc)}</small>`).join("<br>"):`<small style="color:var(--paper-dim)">עדיין רק ההתקפה הבסיסית</small>`}
        ${lockedCount?`<div style="margin-top:6px"><small style="color:var(--pink)">🔒 עוד ${lockedCount} יכולות ממתינות בעץ היכולות</small></div>`:""}</div>`);
      const btnRow=el("div","row",""); btnRow.style.gap="6px"; btnRow.style.flexWrap="wrap";
      if(role==="active"){
        const toSup=el("button","pill","🧠 העבר לתמיכה");
        tapBtn(toSup, ()=>{ moveToSupport(id); toast("🔄",CHARS[id].name+" עבר לתמיכה"); renderMenu(); });
        btnRow.appendChild(toSup);
      } else {
        const toAct=el("button","pill gold","⚔️ העבר לפעילים");
        if(G.activeParty.length>=3){ toAct.disabled=true; toAct.title="יש כבר 3 פעילים — הורד אחד קודם"; }
        tapBtn(toAct, ()=>{ if(moveToActive(id)){ toast("🔄",CHARS[id].name+" הצטרף לפעילים"); renderMenu(); } });
        btnRow.appendChild(toAct);
      }
      if(id!=="eilam" && G.party.length>2){
        const toBench=el("button","pill","⬇️ לספסל");
        tapBtn(toBench, ()=>{ G.party=G.party.filter(x=>x!==id); G.activeParty=(G.activeParty||[]).filter(x=>x!==id); G.supportParty=(G.supportParty||[]).filter(x=>x!==id); if(!G.bench)G.bench=[]; if(!G.bench.includes(id))G.bench.push(id); toast("🔄",CHARS[id].name+" עבר לספסל"); autosave(); renderMenu(); });
        btnRow.appendChild(toBench);
      }
      card.appendChild(btnRow);
      return card;
    }
    body.appendChild(el("h3",null,"⚔️ פעילים בקרב (עד 3)"));
    if(G.party.length>3){
      const psBtn=el("button","pill gold","🎯 סדר הרכב לקרב הבא");
      psBtn.style.marginBottom="8px";
      tapBtn(psBtn, ()=>{ if(typeof showPartySelect==="function") showPartySelect(null, ()=>renderMenu()); });
      body.appendChild(psBtn);
    }
    const gActive=el("div","grid2"); body.appendChild(gActive);
    G.activeParty.forEach(id=>{ if(CHARS[id]) gActive.appendChild(charCard(id,"active")); });
    if(G.supportParty.length){
      body.appendChild(el("h3",null,"🧠 תמיכה מאחור"));
      const gSup=el("div","grid2"); body.appendChild(gSup);
      G.supportParty.forEach(id=>{ if(CHARS[id]) gSup.appendChild(charCard(id,"support")); });
    }
    // ── ספסל: דמויות שגויסו אך לא בהרכב ──
    if(G.bench && G.bench.length){
      const bc=el("div","card","<h3>🪑 ספסל</h3><p style='color:var(--paper-dim);font-size:.85em'>דמויות מחוץ להרכב הפעיל. אפשר להחליף גם באמצע קרב (🔄).</p>");
      G.bench.forEach(id=>{
        if(!CHARS[id]) return;
        const row=el("div","row",`<span>${CHARS[id].face} <b>${esc(CHARS[id].name)}</b> <small style="color:var(--paper-dim)">· ${esc(CHARS[id].tag)}</small></span>`);
        const toParty=el("button","pill gold","⬆️ להרכב");
        if(G.party.length>=4){ toParty.disabled=true; toParty.title="ההרכב מלא (4)"; }
        tapBtn(toParty, ()=>{ if(G.party.length>=4){ toast("⚠️","ההרכב מלא — הורד מישהו קודם"); return; }
          G.bench=G.bench.filter(x=>x!==id); G.party.push(id);
          if(combatReadyDefault(id) && G.activeParty.length<3) G.activeParty.push(id); else G.supportParty.push(id);
          if(!G.hp[id]||G.hp[id]<=0)G.hp[id]=maxHP(id); toast("🔄",CHARS[id].name+" הצטרף להרכב"); autosave(); renderMenu(); });
        row.appendChild(toParty); bc.appendChild(row);
      });
      body.appendChild(bc);
    }
    const st=el("div","card",`<h3>📊 מצב</h3>
      <div class="row"><span>רמה</span><span>${G.level} (נסיון: ${G.xp}/${G.xpNext})</span></div>
      <div class="row"><span>חרדה של eilam</span><span>${G.anxiety}/100 ${G.anxiety>=31&&G.anxiety<=(hasSkill("n2")?80:70)?"· אזור היצירה ✨":""}</span></div>
      <div class="row"><span>התקדמות כללית</span><span>${progressPct()}%</span></div>
      <div class="row"><span>צבע בעיר</span><span>${G.colorLevel||20}%</span></div>`);
    body.appendChild(st);
  },
  skills(body){
    body.appendChild(el("p",null,`נקודות כישורים פנויות: <b style="color:var(--gold)">${G.sp}</b> · נקודות מגיעות מעליות רמה, השלמת משימות והישגים (בוסים, סודות, קשרים).`));
    // ── בורר דמות: עץ יכולות לכל דמות שהצטרפה ──
    const roster=(G.party||[]).concat((G.bench||[]).filter(id=>!G.party.includes(id)));
    if(!roster.includes(skillTreeChar)) skillTreeChar=roster[0]||"eilam";
    const picker=el("div","char-picker");
    roster.forEach(id=>{
      const c=CHARS[id]; if(!c) return;
      const b=el("button","char-tab"+(skillTreeChar===id?" on":""), c.face+" "+esc(c.name));
      tapBtn(b, ()=>{ skillTreeChar=id; renderMenu(); });
      picker.appendChild(b);
    });
    body.appendChild(picker);
    const cc=CHARS[skillTreeChar];
    if(cc && cc.abil && cc.abil.length){
      const roleNote = skillTreeChar==="andy"
        ? `<p style="color:var(--cyan);font-size:.85em">🧠 אסף תומך מאחור כברירת מחדל — פותח כלי דיבור ומסגור מחדש. אפשר גם להעביר אותו לפעילים בטאב "קבוצה".</p>`
        : "";
      const tbox=el("div","card skill-branch branch-char", `<h3>${cc.face} עץ יכולות — ${esc(cc.name)}</h3>${roleNote}`);
      cc.abil.forEach(a=>{
        const owned=isAbilKnown(a);
        const prev=abilPrevReq(cc,a);
        const levelOk=a.lvl<=G.level;
        const prevOk=!prev||isAbilKnown(prev);
        const cost=abilLearnCost(a);
        const canLearn=canLearnAbil(skillTreeChar,a);
        let lockReason="";
        if(!owned){
          if(!levelOk) lockReason="דורש רמה "+a.lvl;
          else if(!prevOk) lockReason="דורש קודם: "+prev.name;
          else if((G.sp||0)<cost) lockReason="דורש "+cost+" נק' יכולת";
        }
        const node=el("div","skill-node"+(owned?" owned":(levelOk&&prevOk)?"":" locked"),
          `<span style="font-size:1.2em">${owned?"✅":(levelOk&&prevOk)?"◻️":"🔒"}</span>
           <span><b>${a.icon} ${esc(a.name)}</b> ${owned?"":`<small style="color:var(--paper-dim)">(${cost} נק')</small>`}<br>
           <small>${esc(a.desc)}</small>${lockReason?`<br><small style="color:var(--pink)">${esc(lockReason)}</small>`:""}</span>`);
        if(!owned){
          const b=el("button","buy","למד יכולת");
          b.disabled=!canLearn;
          tapBtn(b, ()=>{ if(learnAbil(skillTreeChar,a.id)) renderMenu(); });
          node.appendChild(b);
        }
        tbox.appendChild(node);
      });
      body.appendChild(tbox);
    }
    // ── ענפי כוח נוספים של אורי (פסיביים) — מוצגים רק כשאורי נבחר ──
    if(skillTreeChar==="eilam") for(const br of ["p","r","n"]){
      const B=SKILLS[br];
      const box=el("div","card skill-branch "+B.css,`<h3>${B.icon} ${esc(B.name)}</h3>`);
      B.nodes.forEach(nd=>{
        const owned=hasSkill(nd.id);
        const reqOk=!nd.req||hasSkill(nd.req);
        const node=el("div","skill-node"+(owned?" owned":reqOk?"":" locked"),
          `<span style="font-size:1.2em">${owned?"✅":reqOk?"◻️":"🔒"}</span>
           <span><b>${esc(nd.name)}</b> <small style="color:var(--paper-dim)">(${nd.cost} נק')</small><br><small>${esc(nd.desc)}</small></span>`);
        if(!owned){
          const b=el("button","buy","רכישה");
          b.disabled = !reqOk || G.sp<nd.cost;
          tapBtn(b, ()=>{ G.sp-=nd.cost; G.skills[nd.id]=true; SFX.heal(); toast(B.icon,"נלמד: "+nd.name); renderMenu(); autosave(); });
          node.appendChild(b);
        }
        box.appendChild(node);
      });
      body.appendChild(box);
    }
  },
  gear(body){
    // ציוד מצויד — סיכום סלוטים
    const eq=el("div","card","<h3>🎽 מצויד כרגע</h3>");
    let anyEq=false;
    for(const [slot,label] of [["tool","🖌️ כלי"],["wear","🧥 לבוש"],["anchor","💛 עוגן"],["cat","🐈 חתולי"],["cursed","🚫 מקולל"]]){
      const id=G.equipped[slot];
      if(id && GEAR[id]){ anyEq=true;
        const g=GEAR[id];
        const row=el("div","row",`<span>${g.icon} <b>${esc(g.name)}</b> <small style="color:var(--paper-dim)">(${label})</small><br><small style="color:var(--cyan)">${esc(g.eff)}</small></span>`);
        const b=el("button","pill","הסר"); tapBtn(b, ()=>{ unequipGear(slot); renderMenu(); }); row.appendChild(b);
        eq.appendChild(row);
      } else {
        eq.appendChild(el("div","row",`<span style="color:var(--paper-dim)">${label} — ריק</span>`));
      }
    }
    body.appendChild(eq);
    // סמלים מחוברים — בונוסים פעילים מזוגות ציוד
    if(typeof SYMBOL_LINKS!=="undefined"){
      const links=el("div","card","<h3>🔗 סמלים מחוברים</h3><p style='color:var(--paper-dim);font-size:.85em'>ציוד מסוים שמצויד יחד פותח בונוס.</p>");
      const active=activeLinks();
      SYMBOL_LINKS.forEach(l=>{
        const on=active.includes(l);
        const names=l.pair.map(id=>GEAR[id]?GEAR[id].icon:"?").join(" + ");
        links.appendChild(el("div","row"+(on?" link-on":""),
          `<span>${l.icon} <b>${esc(l.name)}</b> ${on?'<span class="pill peace">פעיל</span>':''}<br>
           <small style="color:var(--paper-dim)">${names} — ${esc(l.desc)}</small></span>`));
      });
      body.appendChild(links);
    }
    // ציוד בבעלות — לפי קטגוריה
    const owned=Object.keys(G.gear).filter(id=>GEAR[id]);
    if(!owned.length){ body.appendChild(el("div","card","<p>עדיין אין ציוד. כנראה שהעירייה החרימה גם את זה. נסה קרבות, משימות וחנויות.</p>")); return; }
    GEAR_CATS.forEach(([cat,label])=>{
      const items=owned.filter(id=>GEAR[id].cat===cat);
      if(!items.length) return;
      const c=el("div","card",`<h3>${esc(label)}</h3>`);
      items.forEach(id=>{
        const g=GEAR[id]; const equipped=hasGearEquipped(id); const lvl=gearLevel(id);
        const curEff = g.evolve ? (g.evolve.filter(e=>e.lvl<=lvl).slice(-1)[0]?.eff || g.eff) : g.eff;
        const nextEv = g.evolve ? g.evolve.find(e=>e.lvl===lvl+1) : null;
        const stars = g.evolve ? " "+"★".repeat(lvl)+"☆".repeat(g.evolve.length+1-lvl) : "";
        const row=el("div","row",`<span>${g.icon} <b>${esc(g.name)}</b>${stars}${g.who?` <small style="color:var(--gold)">· ${esc(CHARS[g.who]?CHARS[g.who].name:g.who)}</small>`:""}<br><small style="color:var(--paper-dim)">${esc(g.desc)}</small><br><small style="color:var(--cyan)">${esc(curEff)}</small>${g.lore?`<br><small style="color:var(--purple,#b28dff);font-style:italic">"${esc(g.lore)}"</small>`:""}${nextEv?`<br><small style="color:var(--paper-dim)">↑ רמה ${nextEv.lvl}: ${esc(nextEv.eff)}</small>`:""}</span>`);
        const b=el("button",equipped?"pill peace":"pill gold", equipped?"מצויד ✓":"הצטייד");
        if(!equipped) tapBtn(b, ()=>{ equipGear(id); renderMenu(); });
        row.appendChild(b); c.appendChild(row);
      });
      body.appendChild(c);
    });
  },
  inv(body){
    const card=el("div","card","<h3>🎒 פריטים</h3>");
    const ids=Object.keys(G.inv).filter(k=>G.inv[k]>0);
    if(!ids.length) card.appendChild(el("p",null,"התיק ריק. מרגלית בשוק תשמח לתקן את זה."));
    ids.forEach(id=>{
      const it=ITEMS[id];
      card.appendChild(el("div","row",`<span>${it.icon} <b>${esc(it.name)}</b> ×${G.inv[id]}<br><small style="color:var(--paper-dim)">${esc(it.desc)}</small></span>${it.key?'<span class="pill gold">חפץ עוגן</span>':""}`));
    });
    body.appendChild(card);
    body.appendChild(el("div","card",`<h3>💎 גבישי זיכרון</h3><p>ברשותכם <b>${G.crystals}</b> גבישים. משמשים לקנייה בשוק הפליז.</p>`));
  },
  quests(body){
    // כותרת מבנה עלילתי — מערכה נוכחית
    if(typeof STORY_ACTS!=="undefined"){
      const act=G.storyAct||1; const a=STORY_ACTS[act];
      if(a){
        const sc=el("div","card",`<h3>📖 מערכה ${act} מתוך 5 — ${esc(a.title)}</h3>
          <p style="font-style:italic;color:var(--gold)">"${esc(a.beat)}"</p>
          <p style="color:var(--paper-dim);font-size:.88em">${esc(a.theme)}</p>
          <div class="meter" style="margin-top:6px"><i style="width:${act/5*100}%;background:linear-gradient(90deg,var(--pink),var(--gold))"></i></div>`);
        body.appendChild(sc);
      }
    }
    const cats=[["main","🎯 משימה ראשית"],["art","🎨 אמנות רחוב"],["char","💛 דמות"],["family","👨‍👩‍👧 משפחה"],["therapy","🧠 טיפול"],["city","🚫 עירייה"],["side","📌 צד"]];
    const active=Object.keys(G.quests).filter(q=>G.quests[q]==="active");
    const done=Object.keys(G.quests).filter(q=>G.quests[q]==="done");
    // משימות פעילות מקובצות
    const c1=el("div","card","<h3>📌 משימות פעילות</h3>");
    if(!active.length) c1.appendChild(el("p",null,"אין משימה פעילה. דבר עם רון או פתח את המפה."));
    active.forEach(q=>{
      const Q=QUESTS[q]; if(!Q) return;
      let progress="";
      if(q==="q_eyes") progress=` <span class="pill">${G.eyesPlaced||0}/5</span>`;
      if(q==="q_mirrors") progress=` <span class="pill">${G.mirrorsPlaced||0}/4</span>`;
      c1.appendChild(el("div","row",`<span>${Q.icon} <b>${esc(Q.name)}</b>${progress}<br><small style="color:var(--paper-dim)">${esc(Q.desc)}</small>${Q.hint?`<br><small style="color:var(--gold)">💡 ${esc(Q.hint)}</small>`:""}</span>`));
    });
    body.appendChild(c1);
    const c2=el("div","card","<h3>✅ הושלמו</h3>");
    if(!done.length) c2.appendChild(el("p",null,"עדיין כלום. הכול לפניכם."));
    done.forEach(q=>{ const Q=QUESTS[q]; if(Q) c2.appendChild(el("div","row",`<span>${Q.icon} ${esc(Q.name)}</span><span class="pill peace">הושלמה</span>`)); });
    body.appendChild(c2);
    const c3=el("div","card","<h3>🕐 יומן אחרון</h3>");
    G.log.slice(0,6).forEach(l=>c3.appendChild(el("p",null,esc(l))));
    body.appendChild(c3);
  },
  gallery(body){
    // עקבות האמנות שאורי השאיר בעיר
    const intro=el("div","card","<h3>🖼️ הגלריה של אורי</h3><p style='color:var(--paper-dim)'>כל דבר שציירת, הצבת, או החזרת לעיר. העקבות שלך.</p>");
    body.appendChild(intro);
    const gal=G.gallery||[];
    if(!gal.length){
      const empty=el("div","card","<p>עדיין לא השארת עקבות. צא לעיר — הדבק עין, הצב מראה, החזר צבע לקיר. כל דבר יופיע כאן.</p>");
      body.appendChild(empty);
    } else {
      gal.forEach(e=>{
        const card=el("div","card gallery-item",
          `<h3 style="font-size:1em">${esc(e.title)}</h3>
           <p style="font-style:italic;color:var(--paper)">"${esc(e.note)}"</p>
           <p style="color:var(--paper-dim);font-size:.85em">📍 ${esc(e.where||"")}${e.effect?` · ✨ ${esc(e.effect)}`:""}</p>`);
        body.appendChild(card);
      });
    }
    // סיכום נראות אזורית
    const districts=["alley","market","clock","roof","factory","station","under","reservoir"];
    const withArt=districts.filter(id=>artLevel(id)>0);
    if(withArt.length){
      const sum=el("div","card","<h3>🎨 נראות בעיר</h3>");
      withArt.forEach(id=>{
        const lvl=artLevel(id);
        sum.appendChild(el("div","row",
          `<span>${esc(districtName(id))}</span>
           <span class="pill${lvl>=100?" peace":""}">${lvl}%</span>`));
      });
      body.appendChild(sum);
    }
    // ── מחברת סקיצות ──
    if(typeof SKETCH_ENTRIES!=="undefined"){
      const sk=el("div","card","<h3>📓 מחברת הסקיצות</h3><p style='color:var(--paper-dim);font-size:.85em'>אויבים, יצירות ורעיונות שאורי אסף בדרך.</p>");
      const allIds=Object.keys(SKETCH_ENTRIES);
      const known=(G.sketchbook&&G.sketchbook.entries)||{};
      let anyKnown=false;
      allIds.forEach(id=>{
        const e=SKETCH_ENTRIES[id];
        if(known[id]){
          anyKnown=true;
          sk.appendChild(el("div","sketch-entry",
            `<div class="sketch-head">${e.icon} <b>${esc(e.title)}</b> <small style="color:var(--paper-dim)">· ${esc(e.type)}</small></div>
             <div class="sketch-body">
               <p style="font-style:italic">"${esc(e.sketch)}"</p>
               <p style="color:var(--cyan);font-size:.85em">🎨 אורי: ${esc(e.eilam)}</p>
               ${e.dan?`<p style="color:var(--red);font-size:.85em">❤️ רון: ${esc(e.dan)}</p>`:""}
               ${e.weak?`<p style="color:var(--lime);font-size:.82em">🎯 ${esc(e.weak)}</p>`:""}
             </div>`));
        } else {
          sk.appendChild(el("div","sketch-entry locked",
            `<div class="sketch-head">❔ <b>???</b></div>
             <div class="sketch-body"><p style="color:var(--paper-dim)">עוד לא נתקלת בזה. תמשיך לחקור.</p></div>`));
        }
      });
      if(!anyKnown){ sk.appendChild(el("p",null,"המחברת עוד ריקה. היכנס לקרב או צייר בעיר — אורי יתחיל לרשום.")); }
      body.appendChild(sk);
    }
    // ── עקבות בעיר: יומן בחירות משמעותיות ──
    if(typeof CHOICE_TRACES!=="undefined"){
      const tc=el("div","card","<h3>🏙️ עקבות בעיר</h3><p style='color:var(--paper-dim);font-size:.85em'>הבחירות המשמעותיות שהשארת. העיר זוכרת.</p>");
      const made=G.choicesMade||{};
      const traces=Object.keys(made).map(k=>CHOICE_TRACES[k+":"+made[k]]).filter(Boolean);
      if(traces.length){
        traces.forEach(t=>tc.appendChild(el("div","sketch-entry","<p style='font-style:italic'>"+esc(t)+"</p>")));
      } else {
        tc.appendChild(el("p",null,"עדיין אין עקבות משמעותיים. העיר מחכה שתעשה משהו לא מאושר."));
      }
      body.appendChild(tc);
    }
  },
  codex(body){
    // מילון מושגים — עזרה קצרה
    const glossary=[
      ["✨ אפשרויות חדשות","בחירות נשמרות ומשנות דיאלוגים עתידיים · נראות אזורית משנה איך העיר מגיבה · מיצבים נשארים בזירה לכמה תורות · מחברת הסקיצות שומרת עקבות, אויבים ורעיונות · מסכת אויב 🎭 נשברת ליכולות חשיפה."],
      ["💠 כוח (MP)","המשאב של היכולות. כל יכולת עולה כוח. התקפה רגילה = +2, מגן = +3. כל קרב מתחיל עם כוח מלא."],
      ["🎨 פיגמנט","ה'כוח' של אורי — צבע. עובד אותו דבר: התקפה בונה, יכולות אמנות מוציאות. משמש גם למיצבים ולפתרונות יצירתיים."],
      ["😰 חרדה","מד בקרב. עולה מאויבים, יורד מרון/אסף/הרגעה. גבוה = מסוכן אך פותח יכולות חזקות."],
      ["✨ ניסיון (XP)","נצבר מקרבות, משימות, עיניים, מראות וסודות. ממלא רמה."],
      ["🎒 ציוד","פריטים שמשנים יכולות. מתפתחים ועולים רמות עם השימוש."],
      ["💛 קשרים","מערכת יחסים עם דמויות. נפתחת דרך שיחות וקרבות משותפים."],
      ["✊ רגע אמת","יכולת שיא רגשית. נפתחת כשמד הדמות מתמלא בקרב."],
      ["🎭 התערבות דרמטית","עזרה חד-פעמית מדמות (עד פעמיים בקרב) עם אפקט גדול."],
      ["🚫 חותמת 'לא מאושר'","סטטוס בירוקרטי שחוסם יכולת. רון מבטל עם 'נו באמת'."],
      ["🔻 חשיפת חולשה","האויב סופג יותר נזק. ניקס ואסף טובים בזה."],
      ["💬 הבנה","דרך לסיים קרב בלי כוח. מול בוס ממלאים את מד ההבנה, מול אויב רגיל שלושה לבבות. שניהם דרך 'דיבור'."],
    ];
    const gc=el("div","card","<h3>📖 מילון — מה כל דבר עושה</h3>");
    glossary.forEach(([t,d])=>gc.appendChild(el("div","row",`<span><b>${esc(t)}</b><br><small style="color:var(--paper-dim)">${esc(d)}</small></span>`)));
    body.appendChild(gc);
    // דמויות שנפגשת איתן
    if(typeof CODEX_CHARS!=="undefined"){
      const cc=el("div","card","<h3>👥 דמויות</h3>");
      let any=false;
      for(const id in CODEX_CHARS){
        const ch=CODEX_CHARS[id];
        const met = inParty(id) || hasFlag("met_"+id) || (G.bosses&&G.bosses[id]) || hasFlag("bond_"+id);
        if(!met) continue; any=true;
        cc.appendChild(el("div","row",`<span>${ch.icon} <b>${esc(ch.name)}</b><br><small style="color:var(--paper-dim)">${esc(ch.role)}</small><br><small style="color:var(--paper-dim)">${esc(ch.bond)}</small><br><small style="color:var(--gold)">${esc(ch.quote)}</small>${ch.tip?`<br><small style="color:var(--cyan)">💡 טיפ: ${esc(ch.tip)}</small>`:""}</span>`));
      }
      if(!any) cc.appendChild(el("p",null,"עוד לא פגשת דמויות שנשמרות בקודקס. צא לעיר ותכיר אנשים."));
      body.appendChild(cc);
    }
    const c=el("div","card","<h3>🏛️ בוסים</h3>");
    for(const id in BOSSES){
      const b=BOSSES[id]; const res=G.bosses[id];
      if(b.secret && !res) continue;
      c.appendChild(el("div","row",`<span>${b.icon} <b>${esc(b.name)}</b><br><small style="color:var(--paper-dim)">נושא: ${esc(b.theme)}</small></span>
        <span class="pill ${res==="peace"?"peace":res==="force"?"force":""}">${res==="peace"?"נפתר רגשית 🕊️":res==="force"?"הובס בכוח ⚔️":"טרם"}</span>`));
    }
    body.appendChild(c);
    const m=el("div","card","<h3>🖼️ מורלים ("+G.murals.length+"/6)</h3>");
    if(!G.murals.length) m.appendChild(el("p",null,"עוד לא שוחזרו מורלים. קירות אפורים מחכים בכל מחוז."));
    G.murals.forEach(n=>m.appendChild(el("p",null,"🖼️ "+esc(n))));
    body.appendChild(m);
  },
  achv(body){
    const c=el("div","card","<h3>🏆 הישגים</h3>");
    for(const id in ACHV){
      const a=ACHV[id], got=!!G.achv[id];
      c.appendChild(el("div","row",`<span style="${got?"":"opacity:.45"}">${a.icon} <b>${esc(a.name)}</b><br><small style="color:var(--paper-dim)">${esc(a.desc)}</small></span><span class="pill ${got?"gold":""}">${got?"הושג":"?"}</span>`));
    }
    body.appendChild(c);
  },
  saves(body){
    if(!storageOK) body.appendChild(el("div","card","<p>⚠️ הדפדפן חוסם שמירה מקומית — השמירות יחזיקו רק בזמן החלון הפתוח. השתמשו בייצוא לקובץ כדי לא לאבד התקדמות.</p>"));
    const slots=["auto",1,2,3];
    slots.forEach(n=>{
      const raw=storGet(slotKey(n));
      let meta=null; try{ meta=raw?JSON.parse(raw).meta:null; }catch(e){}
      const card=el("div","card save-slot");
      card.appendChild(el("div",null,`<b>${n==="auto"?"שמירה אוטומטית":"מקום "+n}</b><div class="meta">${meta?`${esc(meta.loc)} · רמה ${meta.lvl} · ${meta.party>1?meta.party+" בחבורה":"לבד בינתיים"} · ${meta.pct}%<br>${esc(String(meta.time).replace(/:\d\d$/,""))}`:"ריק"}</div>`));
      const acts=el("div","slot-actions");
      if(n!=="auto"){
        const sv=el("button",null,"שמירה");
        tapBtn(sv, ()=>{
          const persisted=saveTo(n);renderMenu();
          if(persisted)toast("💾","נשמר. העירייה לא אישרה, אבל זה קרה.");
          else if(Object.prototype.hasOwnProperty.call(MEM_STORE,slotKey(n)))toast("⚠️","השמירה זמנית בלבד. יש לייצא גיבוי לפני סגירת המשחק.");
        });
        acts.appendChild(sv);
      }
      if(meta){
        const ld=el("button",null,"טעינה");
        tapBtn(ld, ()=>modal("טעינת שמירה","<p>לטעון את השמירה? התקדמות שלא נשמרה תאבד.</p>",
          [{t:"טעינה",primary:true,fn:()=>{ closeMenu(); G.started=true; loadFrom(n); }},{t:"ביטול"}]));
        acts.appendChild(ld);
        const dl=el("button","danger","מחיקה");
        tapBtn(dl, ()=>modal("מחיקת שמירה","<p>למחוק לצמיתות?</p>",[{t:"מחיקה",primary:true,fn:()=>{storDel(slotKey(n)); renderMenu();}},{t:"ביטול"}]));
        acts.appendChild(dl);
      }
      card.appendChild(acts); body.appendChild(card);
    });
    const io=el("div","card","<h3>גיבוי לקובץ</h3><p style='color:var(--paper-dim)'>ייצוא וייבוא של קובץ שמירה — להעברה בין מכשירים או לגיבוי.</p>");
    const acts=el("div","slot-actions");
    const ex=el("button",null,"📤 ייצוא לקובץ"); tapBtn(ex, exportSave);
    const im=el("button",null,"📥 ייבוא מקובץ");
    tapBtn(im, ()=>$("#import-file").click());
    acts.appendChild(ex); acts.appendChild(im); io.appendChild(acts); body.appendChild(io);
  },
  set(body){
    const wrap=el("div","settings-wrap"); body.appendChild(wrap);
    function group(title){ const g=el("div","settings-group",`<h3>${title}</h3>`); wrap.appendChild(g); return g; }
    function seg(container,label,opts,cur,fn){
      const row=el("div","set-row",`<span>${label}</span>`);
      const s=el("div","seg");
      opts.forEach(([v,t])=>{
        const b=el("button",v===cur?"on":"",t);
        tapBtn(b, ()=>{fn(v); renderMenu(); applySettings(); autosave();});
        s.appendChild(b);
      });
      row.appendChild(s); container.appendChild(row);
    }
    // ── משחקיות ──
    const gGame=group("🎮 משחקיות");
    seg(gGame,"🎮 סוג חוויה",[["story","סיפור"],["balanced","מאוזן"],["tactical","טקטי"],["pabloChaos","כאוס 🐈"]],G.settings.gameMode||G.gameMode||"balanced",v=>{ G.settings.gameMode=v; G.gameMode=v; });
    seg(gGame,"⚔️ רמת קושי",[["story","קל"],["normal","רגיל"],["hard","קשה"]],G.difficulty||"normal",v=>G.difficulty=v);
    seg(gGame,"⚡ קצב קרב",[["relaxed","מתון"],["normal","רגיל"],["fast","מהיר"]], (G.settings.battleSpeed||(G.settings.battleFast?"fast":"normal")), v=>{ G.settings.battleSpeed=v; G.settings.battleFast=(v==="fast"); });
    seg(gGame,"🎨 מיני-משחקי אמנות",[[false,"מלאים"],[true,"דלג"]],!!G.settings.skipMinigames,v=>G.settings.skipMinigames=v);
    seg(gGame,"🔄 שמירה אוטומטית",[[true,"פעילה"],[false,"כבויה"]],G.settings.autosave,v=>G.settings.autosave=v);
    seg(gGame,"💡 רמזים כשתקועים",[["off","כבוי"],["gentle","עדין"],["full","מלא"]],G.settings.hints||"gentle",v=>G.settings.hints=v);
    // ── דיאלוג וקול ──
    const gAV=group("🔊 דיאלוג וקול");
    seg(gAV,"⌨️ מהירות טקסט",[[1,"איטי"],[2,"רגיל"],[3,"מהיר"],[0,"מיידי"]],G.settings.textSpeed,v=>G.settings.textSpeed=v);
    seg(gAV,"▶️ קידום דיאלוג אוטומטי",[[false,"כבוי"],[true,"פעיל"]],G.settings.autoAdv,v=>G.settings.autoAdv=v);
    seg(gAV,"🔊 אפקטים קוליים",[[true,"פעיל"],[false,"כבוי"]],G.settings.sfx,v=>G.settings.sfx=v);
    seg(gAV,"🎵 מוזיקת רקע",[[true,"פעילה"],[false,"כבויה"]],G.settings.music,v=>G.settings.music=v);
    // ── נגישות ──
    const gAcc=group("♿ נגישות");
    seg(gAcc,"🔤 גודל טקסט",[[0.9,"קטן"],[1,"רגיל"],[1.15,"גדול"],[1.3,"ענק"]],G.settings.fontScale,v=>G.settings.fontScale=v);
    seg(gAcc,"🌀 הפחתת אנימציות",[[false,"כבוי"],[true,"פעיל"]],G.settings.reduceMotion,v=>G.settings.reduceMotion=v);
    seg(gAcc,"🌗 ניגודיות גבוהה",[[false,"כבוי"],[true,"פעיל"]],G.settings.highContrast,v=>G.settings.highContrast=v);
    seg(gAcc,"👆 כפתורים גדולים",[[false,"רגיל"],[true,"גדול"]],G.settings.bigTargets,v=>G.settings.bigTargets=v);
    seg(gAcc,"📳 רעידת מסך בקרב",[[true,"פעילה"],[false,"כבויה"]],G.settings.screenShake!==false,v=>G.settings.screenShake=v);
    seg(gAcc,"📳 רטט מגע",[[true,"פעיל"],[false,"כבוי"]],G.settings.haptics!==false,v=>G.settings.haptics=v);
    // ── גרפיקה ──
    const gGfx=group("🎨 גרפיקה");
    seg(gGfx,"✨ אפקטים גרפיים (זוהר, גרעין)",[[true,"פעילים"],[false,"כבויים"]],G.settings.postfx!==false,v=>G.settings.postfx=v);
    seg(gGfx,"✏️ קווי מתאר (סגנון סקיצה)",[[true,"פעילים"],[false,"כבויים"]],G.settings.outlines!==false,v=>G.settings.outlines=v);
    // ── קיצורים ──
    const help=el("div","settings-group",`<h3>❓ קיצורי מקלדת</h3>
      <div class="set-row" style="display:block"><p style="margin:0;line-height:1.7">· <b>רווח / קליק</b> — קידום דיאלוג · <b>1-9</b> — בחירת אפשרות<br>
      · <b>H</b> (החזקה) — הדגשת נקודות אינטראקציה · <b>קליק ימני + גרירה</b> — סיבוב מצלמה<br>
      · <b>Esc</b> — תפריט · <b>M</b> — מפה</p></div>`);
    wrap.appendChild(help);
  },
};
function applySettings(){
  document.documentElement.style.setProperty("--fs",(16*G.settings.fontScale)+"px");
  document.body.classList.toggle("reduce-motion",G.settings.reduceMotion);
  document.body.classList.toggle("high-contrast",!!G.settings.highContrast);
  document.body.classList.toggle("big-targets",!!G.settings.bigTargets);
  document.body.classList.toggle("no-shake", G.settings.screenShake===false);
  // אפקטים גרפיים
  if(typeof POST!=="undefined") POST.on = G.settings.postfx!==false;
  if(typeof NPR!=="undefined") NPR.outlines = G.settings.outlines!==false;
  if(typeof MUSIC!=="undefined") MUSIC.setEnabled(G.settings.music);
}

/* ---------- סיום ---------- */
/* ---------- ניקוד סיום לפי אמנות (Art Core) ---------- */
function endingScore(){
  const districts=["alley","market","clock","roof","factory","station","under","reservoir"];
  return {
    eyesPlaced: G.eyesPlaced||0,
    mirrorsPlaced: G.mirrorsPlaced||0,
    muralsCreated: (G.murals||[]).length,
    districtsRestored: districts.filter(id=>artLevel(id)>=100).length,
    understandingChoices: Object.values(G.bosses).filter(v=>v==="peace").length,
    forceChoices: Object.values(G.bosses).filter(v=>v==="force").length,
    bondsUnlocked: ["dan","pablo","latifa","nora","miko","yechiel","andy"].filter(c=>hasFlag("bond_"+c)).length,
    cityHallDefeated: Object.keys(G.bosses).length,
    innerFearResolved: G.bosses.shadow==="peace",
    galleryCount: (G.gallery||[]).length,
  };
}
// בוחר איזה סוף להציג לפי הפעולות
function pickEnding(sc){
  // סוף פנימי — הבוס הפנימי נפתר בהבנה/יצירה (הכי משמעותי)
  if(sc.innerFearResolved && (G.creativeBossProgress&&G.creativeBossProgress.shadow || sc.understandingChoices>=sc.forceChoices)){
    return { key:"inner", title:"הקול נשאר קטן",
      text:"הקול לא נעלם. הוא פשוט הפסיק לנהל את החדר. ועל הקיר, במקום תשובה, אורי השאיר עין. היא לא שואלת רשות. היא פשוט מסתכלת בחזרה." };
  }
  // סוף כאוטי — הרבה פיץ ועיניים
  if(hasFlag("bond_pablo") && sc.eyesPlaced>=4 && sc.forceChoices>sc.understandingChoices){
    return { key:"chaos", title:"הפחים התחילו לדבר",
      text:"אף אחד לא יודע איך זה קרה, אבל עכשיו יש בעיר פחים עם דעות. פיץ טוען שזו הייתה התוכנית מההתחלה. אף אחד לא מאמין לו. כולם קצת גאים בו." };
  }
  // סוף אישי — קשר חזק עם רון
  if(hasFlag("bond_dan") && sc.districtsRestored>=1){
    return { key:"dan", title:"רון שמר צילום",
      text:"בטלפון של רון יש תמונה אחת שהוא לא מוחק: קיר שאורי צייר, לפני שהעירייה הגיעה. \"בשביל שנזכור שהיה שם משהו,\" הוא אומר. אורי לא עונה. הוא כבר מצייר את הבא." };
  }
  // סוף טוב — הרבה נראות, קשרים, פנימי נפתר בהבנה
  if(sc.districtsRestored>=3 && sc.bondsUnlocked>=3 && sc.innerFearResolved){
    return { key:"good", title:"העיר לא אישרה, אבל זכרה",
      text:"העיר משוחזרת — לא מושלמת. רועשת, רגשנית, צבעונית, חיה. אורי לא נהיה חסר פחד. הוא נהיה אמיץ יותר. והעיר, שמעולם לא אישרה כלום — זכרה הכול." };
  }
  // סוף מריר — מעט נראות, הרבה כוח
  if(sc.districtsRestored<=1 && sc.forceChoices>=3){
    return { key:"bitter", title:"הכול נמחק, חוץ מהעין",
      text:"העיר שקטה יותר משהייתה. אורי ניצח בכוח — אבל רוב הקירות נשארו לבנים. רק עין אחת נשארה, גבוה, במקום שאי אפשר להגיע. היא עדיין מסתכלת. אולי בפעם הבאה יהיה גם צבע." };
  }
  // ברירת מחדל
  return { key:"neutral", title:"הקיר עוד לא ריק",
    text:"הצבע חוזר לעיר, לאט. חלק מהפינות עוד אפורות — אבל מישהו כבר מצייר עליהן. וזה, בעיר הזאת, כבר הרבה." };
}

function showEnding(){
  const sc=endingScore();
  const chosen=pickEnding(sc);
  show("ending-screen");
  const e=$("#ending-screen");
  e.innerHTML=`
    <h1 class="display" style="color:var(--gold);font-size:2em;margin:8px">${esc(chosen.title)}</h1>
    <div class="mural">🖼️</div>
    <p style="max-width:600px;line-height:1.8">${esc(chosen.text)}</p>
    <p style="max-width:600px;line-height:1.8">אורי מצייר מורל אחרון: לא של גיבור — של אדם שעומד ליד הצל של עצמו, ומחזיק מברשת.</p>
    <div id="ending-stats">
      <span class="hud-chip">👁️ עיניים: ${sc.eyesPlaced}</span>
      <span class="hud-chip">🪞 מראות: ${sc.mirrorsPlaced}</span>
      <span class="hud-chip">🖼️ מחוזות משוחזרים: ${sc.districtsRestored}/8</span>
      <span class="hud-chip">🕊️ פתרונות בהבנה: ${sc.understandingChoices}</span>
      <span class="hud-chip">💛 קשרים: ${sc.bondsUnlocked}</span>
    </div>
    <button class="menu-btn primary" id="end-continue">חזרה לעיר</button>
    <button class="menu-btn" id="end-title">למסך הפתיחה</button>`;
  tapBtn($("#end-continue"), ()=>enterScene("alley"));
  tapBtn($("#end-title"), ()=>titleScreen());
  autosave();
}

/* ---------- מסך פתיחה ---------- */
function titleScreen(){
  const w3=document.getElementById("world3d-screen"); if(w3) w3.classList.add("hidden");
  if(typeof stop3DLoop==="function") stop3DLoop();
  show("title-screen");
  const hasAuto=validSave("auto");
  const hasAny=hasAuto||[1,2,3].some(n=>validSave(n));
  $("#btn-continue").disabled=!hasAuto;
  $("#btn-continue").title=hasAuto?"":"אין עדיין שמירה — התחילו משחק חדש";
  $("#btn-load-title").disabled=!hasAny;
  $("#btn-load-title").title=hasAny?"":"אין עדיין שמירות";
}
/* ════════════════════════════════════════════════════════════
   אשף התחלת משחק חדש (New Game Setup Wizard)
   פותח שער של בחירות לפני שהמשחק מתחיל — לא זורק את השחקן פנימה.
   כותב לתוך G.settings / G.difficulty הקיימים, ומפעיל applySettings+newGame בסוף.
   ════════════════════════════════════════════════════════════ */
let NGS = null; // מצב האשף בזמן ריצה
const NGS_STEPS = ["experience"]; // 0.50: one question; the play style sets the difficulty
const NGS_STEP_NAMES = ["סוג חוויה","דרגת קושי"];

function openNewGameSetup(){
  // התחל מטיוטת הגדרות — או מהקיימות אם כבר יש, אחרת ברירות מחדל טריות
  const base = (G && G.settings) ? G.settings : freshState().settings;
  NGS = {
    step: 0,
    difficulty: (G && G.difficulty) ? G.difficulty : "normal",
    settings: Object.assign({}, freshState().settings, base),
  };
  $("#title-screen").classList.add("hidden");
  const scr=$("#new-game-setup"); scr.classList.remove("hidden");
  ngsRender();
}
function ngsClose(){
  $("#new-game-setup").classList.add("hidden");
  $("#title-screen").classList.remove("hidden");
  NGS=null;
}
function ngsCard(opts){
  // opts: {sel, val, icon, title, desc, onPick}
  const card=el("div","ngs-card"+(opts.sel?" selected":""));
  card.innerHTML=`${opts.sel?'<span class="ngs-check">✓</span>':''}
    <div class="ngs-card-title">${esc(opts.title)}</div>
    ${opts.desc?`<div class="ngs-card-desc">${esc(opts.desc)}</div>`:""}`;
  tapBtn(card, ()=>{ if(typeof SFX!=="undefined")SFX.click(); opts.onPick(); ngsRender(); });
  return card;
}
function ngsToggle(label, desc, val, onToggle){
  const row=el("div","ngs-toggle"+(val?" on":""));
  row.innerHTML=`<div><div class="ngs-toggle-label">${esc(label)}</div>${desc?`<div class="ngs-toggle-desc">${esc(desc)}</div>`:""}</div>
    <div class="ngs-switch"><i></i></div>`;
  tapBtn(row, ()=>{ if(typeof SFX!=="undefined")SFX.click(); onToggle(!val); ngsRender(); });
  return row;
}
function ngsRender(){
  if(!NGS) return;
  const stepKey=NGS_STEPS[NGS.step];
  // Progress
  const pct=Math.round(((NGS.step+1)/NGS_STEPS.length)*100);
  $("#ngs-progress-fill").style.width=pct+"%";
  $("#ngs-step-label").textContent="שלב "+(NGS.step+1)+" מתוך "+NGS_STEPS.length+" — "+NGS_STEP_NAMES[NGS.step];
  const body=$("#ngs-body"); body.innerHTML="";
  const s=NGS.settings;

  if(stepKey==="experience"){
    body.appendChild(el("h3","ngs-q","איך אתה רוצה לשחק?"));
    const grid=el("div","ngs-grid"); body.appendChild(grid);
    grid.appendChild(ngsCard({sel:NGS.difficulty==="story", icon:"📖", title:"סיפור",
      desc:"חוויה רגועה יותר, יותר רמזים, פחות ענישה בקרבות. מתאים למי שרוצה בעיקר עלילה ודמויות.",
      onPick:()=>{ NGS.difficulty="story"; NGS.settings.hints="high"; }}));
    grid.appendChild(ngsCard({sel:NGS.difficulty==="normal", icon:"⚖️", title:"מאוזן",
      desc:"החוויה המומלצת. שילוב של סיפור, חקירה וקרבות בקצב רגיל.",
      onPick:()=>{ NGS.difficulty="normal"; }}));
    grid.appendChild(ngsCard({sel:NGS.difficulty==="hard", icon:"🎯", title:"טקטי",
      desc:"קרבות דורשים יותר תשומת לב. האויבים פחות סלחניים, והרמזים מצומצמים.",
      onPick:()=>{ NGS.difficulty="hard"; NGS.settings.hints="gentle"; }}));
    grid.appendChild(ngsCard({sel:NGS.difficulty==="pabloChaos", icon:"🐈", title:"כאוס של פיץ",
      desc:"כמו מאוזן, אבל עם יותר תגובות כאוטיות, בדיחות והפתעות קטנות. לא מומלץ למי שמחפש שקט.",
      onPick:()=>{ NGS.difficulty="pabloChaos"; }}));
  }
  else if(stepKey==="difficulty"){
    body.appendChild(el("h3","ngs-q","כמה קשים הקרבות צריכים להיות?"));
    body.appendChild(el("p","ngs-hint-line","זה משפיע רק על עוצמת הקרבות — לא על העלילה. אפשר לשנות בכל רגע בהגדרות."));
    const grid=el("div","ngs-grid"); body.appendChild(grid);
    // ממפה לרמת קושי בפועל: קל→story, רגיל→normal, קשה→hard (בלי לגעת ב-pabloChaos אם כבר נבחר)
    const curTier = NGS.difficulty==="story"?"easy":NGS.difficulty==="hard"?"hard":"normal";
    grid.appendChild(ngsCard({sel:curTier==="easy", icon:"🌱", title:"קל",
      desc:"יותר סלחני. מתאים אם אתה רוצה להתקדם בלי להיתקע.",
      onPick:()=>{ if(NGS.difficulty!=="pabloChaos") NGS.difficulty="story"; NGS._tier="easy"; }}));
    grid.appendChild(ngsCard({sel:curTier==="normal", icon:"➖", title:"רגיל",
      desc:"הקושי המומלץ.",
      onPick:()=>{ if(NGS.difficulty!=="pabloChaos") NGS.difficulty="normal"; NGS._tier="normal"; }}));
    grid.appendChild(ngsCard({sel:curTier==="hard", icon:"🔥", title:"קשה",
      desc:"האויבים חזקים יותר, וצריך להדוף בזמן ולדבר בחוכמה.",
      onPick:()=>{ if(NGS.difficulty!=="pabloChaos") NGS.difficulty="hard"; NGS._tier="hard"; }}));
    if(NGS.difficulty==="pabloChaos") body.appendChild(el("p","ngs-hint-line","🐈 בחרת 'כאוס של פיץ' — הקושי נשאר מאוזן, רק עם יותר הפתעות."));
  }
  else if(stepKey==="access"){
    // preview חי — החל את גודל הטקסט הנוכחי מיד עם כניסה לשלב
    document.documentElement.style.setProperty("--fs",(16*s.fontScale)+"px");
    body.appendChild(el("h3","ngs-q","איך נוח לך לקרוא ולשחק?"));
    // גודל טקסט — 4 אפשרויות
    body.appendChild(el("div","ngs-sub-label","גודל טקסט"));
    const fsRow=el("div","ngs-seg"); body.appendChild(fsRow);
    [["small",0.9,"קטן"],["normal",1,"רגיל"],["large",1.15,"גדול"],["xlarge",1.3,"גדול מאוד"]].forEach(([key,val,lbl])=>{
      const b=el("button","ngs-seg-btn"+(Math.abs(s.fontScale-val)<0.01?" on":""),lbl);
      tapBtn(b, ()=>{ if(typeof SFX!=="undefined")SFX.click(); NGS.settings.fontScale=val;
        // preview חי — החל מיד על גוף הדף
        document.documentElement.style.setProperty("--fs",(16*val)+"px"); ngsRender(); });
      fsRow.appendChild(b);
    });
    // תצוגה מקדימה חיה
    body.appendChild(el("div","ngs-preview","<b>תצוגה מקדימה:</b> \"העיר לא ביקשה אישור. גם אתה לא חייב.\""));
    // מתגי נגישות
    body.appendChild(ngsToggle("כפתורים גדולים יותר","קל יותר ללחוץ במובייל", !!s.bigTargets, v=>NGS.settings.bigTargets=v));
    body.appendChild(ngsToggle("ניגודיות גבוהה","צבעים חדים יותר לקריאה טובה יותר", !!s.highContrast, v=>NGS.settings.highContrast=v));
    body.appendChild(ngsToggle("הפחתת אנימציות ותנועה","פחות תנועה על המסך", !!s.reduceMotion, v=>NGS.settings.reduceMotion=v));
    body.appendChild(ngsToggle("ללא רעידות מסך","בלי טלטולים באפקטים", s.screenShake===false, v=>NGS.settings.screenShake=!v));
  }
  else if(stepKey==="audio"){
    body.appendChild(el("h3","ngs-q","כמה הדרכה ואווירה אתה רוצה?"));
    body.appendChild(ngsToggle("מוזיקה","פסקול רקע דינמי", !!s.music, v=>NGS.settings.music=v));
    body.appendChild(ngsToggle("אפקטים קוליים","צלילי לחיצה, קרב ואירועים", !!s.sfx, v=>NGS.settings.sfx=v));
    // רמת רמזים
    body.appendChild(el("div","ngs-sub-label","רמת רמזים"));
    const hintRow=el("div","ngs-seg"); body.appendChild(hintRow);
    [["low","מעט רמזים"],["gentle","רמזים רגילים"],["high","הרבה רמזים"]].forEach(([key,lbl])=>{
      const b=el("button","ngs-seg-btn"+(s.hints===key?" on":""),lbl);
      tapBtn(b, ()=>{ if(typeof SFX!=="undefined")SFX.click(); NGS.settings.hints=key; ngsRender(); });
      hintRow.appendChild(b);
    });
    body.appendChild(ngsToggle("הדרכת קרב","הצג הסברים קצרים בקרבות הראשונים", s.combatTutorials!==false, v=>NGS.settings.combatTutorials=v));
    if(s.combatTutorials!==false) body.appendChild(el("p","ngs-hint-line","💡 בקרב הראשון: \"בהתחלה יש רק שלוש פעולות — דיבור, התקפה ומגן.\""));
  }
  else if(stepKey==="summary"){
    body.appendChild(el("h3","ngs-q","הכול מוכן?"));
    const modeNames={story:"סיפור",normal:"מאוזן",hard:"טקטי",pabloChaos:"כאוס של פיץ"};
    const tierName = NGS.difficulty==="story"?"קל":NGS.difficulty==="hard"?"קשה":NGS.difficulty==="pabloChaos"?"מאוזן":"רגיל";
    const fsName = s.fontScale<=0.9?"קטן":s.fontScale>=1.3?"גדול מאוד":s.fontScale>=1.15?"גדול":"רגיל";
    const hintName = s.hints==="low"?"מעט":s.hints==="high"?"הרבה":"רגילים";
    const rows=[
      ["🎮 סוג חוויה", modeNames[NGS.difficulty]||"מאוזן"],
      ["⚔️ קושי", tierName],
      ["🔤 גודל טקסט", fsName],
      ["💡 רמזים", hintName],
      ["🎵 מוזיקה", s.music?"פעילה":"כבויה"],
      ["🔊 אפקטים", s.sfx?"פעילים":"כבויים"],
      ["🎬 תנועה", s.reduceMotion?"מופחתת":"מלאה"],
    ];
    if(s.highContrast) rows.push(["🌗 ניגודיות","גבוהה"]);
    if(s.bigTargets) rows.push(["👆 כפתורים","גדולים"]);
    const sumBox=el("div","ngs-summary");
    rows.forEach(([k,v])=>{ const r=el("div","ngs-sum-row"); r.innerHTML=`<span>${esc(k)}</span><b>${esc(v)}</b>`; sumBox.appendChild(r); });
    body.appendChild(sumBox);
    // חלק 9: אזהרה על שמירה קיימת — רק כאן, בשלב הסופי
    if(storGet(slotKey("auto"))){
      body.appendChild(el("div","ngs-warn","⚠️ יש שמירה אוטומטית קיימת. התחלת משחק חדש עשויה להחליף אותה בשמירה האוטומטית הבאה."));
    }
    body.appendChild(el("p","ngs-end-line","העיר לא ביקשה אישור. גם אתה לא חייב."));
  }

  // ניווט: כפתור "הבא" הופך ל"התחל את הסיפור" בשלב האחרון
  const nextBtn=$("#ngs-next");
  const backBtn=$("#ngs-back");
  const isLast = NGS.step===NGS_STEPS.length-1;
  nextBtn.textContent = isLast ? "התחל את הסיפור" : "הבא";
  nextBtn.classList.toggle("start", isLast);
  backBtn.style.visibility = NGS.step===0 ? "hidden" : "visible";
}
function ngsNext(){
  if(!NGS) return;
  if(NGS.step < NGS_STEPS.length-1){ NGS.step++; ngsRender(); return; }
  // שלב אחרון — התחל משחק עם ההגדרות שנבחרו
  startNewGameWithSettings();
}
function ngsBack(){ if(!NGS) return; if(NGS.step>0){ NGS.step--; ngsRender(); } }
function startNewGameWithSettings(){
  const chosen = NGS ? { difficulty:NGS.difficulty, settings:NGS.settings } : null;
  $("#new-game-setup").classList.add("hidden");
  NGS=null;
  newGame(); // בונה G טרי
  if(chosen){
    G.difficulty = chosen.difficulty;
    Object.assign(G.settings, chosen.settings);
    if(typeof applySettings==="function") applySettings();
    if(typeof saveSettingsToStorage==="function") saveSettingsToStorage();
    if(typeof autosave==="function") autosave(); // שמור את הבחירות ב-slot
  }
}
// שמירת הגדרות ל-localStorage גלובלי (מעבר ל-slot) — כדי ש-Continue/הגדרות יטענו אותן
function saveSettingsToStorage(){
  try{ if(G && G.settings) storSet("lm_global_settings", JSON.stringify({settings:G.settings, difficulty:G.difficulty})); }catch(e){}
}
function loadGlobalSettings(){
  try{
    const raw=storGet("lm_global_settings"); if(!raw) return null;
    return JSON.parse(raw);
  }catch(e){ return null; }
}

function newGame(){
  if(!canUse3D()){ show3DLoadError(); return; }
  G=freshState(); G.started=true; G.colorLevel=20;
  G._legacyAbilGrandfathered=true; // משחק חדש לומד יכולות דרך העץ בלבד; אימוץ-בדיעבד שמור לשמירות ישנות בלבד
  grantGear("brush_pink"); // כלי הפתיחה של אורי
  applySettings(); applyWorldColor();
  enterScene("alley", true);
  // פרולוג משוחק בפעם הראשונה, אחר כך הפתיחה הרגילה
  if(!G.prologueSeen){ playPrologue(); }
  else { dlg("d_opening"); }
  autosave();
}
function playPrologue(){
  G.prologueSeen=true;
  // רצף פתיחה קצר שמבסס את אורי ורון לפני המשחק
  const lines=[
    {s:"n", t:"— לפני שהכול התחיל —"},
    {s:"n", t:"לילה. אורי עומד מול קיר ריק בסמטה. ביד אחת מברשת, ביד השנייה — הרבה יותר מדי מחשבות."},
    {s:"eilam", t:"אולי לא הלילה. אולי מחר. אולי כשיהיה לי משהו ששווה לצייר."},
    {s:"dan", t:"אתה אומר 'מחר' כבר שבועיים."},
    {s:"eilam", t:"רון? מה אתה עושה פה בשתיים בלילה?"},
    {s:"dan", t:"באתי להחזיק לך את הצבעים. וגם ככה לא הצלחתי לישון בלי לדעת שאתה בסדר."},
    {s:"eilam", t:"ואם זה יֵצא רע? אם ימחקו את זה מחר בבוקר?"},
    {s:"dan", t:"אז נצייר שוב. יאללה. שכבה ראשונה. אני פה."},
    {s:"n", t:"אורי הרים את המברשת. הקו הראשון היה עקום. השני כבר פחות."},
    {s:"n", t:"— וכך, בלי לשים לב, זה התחיל. —"},
  ];
  if(typeof say==="function"){
    say(lines, ()=>{ dlg("d_opening"); });
  } else {
    dlg("d_opening");
  }
}

/* ---------- אתחול ---------- */
function boot(){
  // גלגלי רקע במסך פתיחה
  const tg=$("#title-gears");
  [[5,10],[80,70],[60,15],[15,75],[88,20]].forEach(([x,y],i)=>{
    const g=el("span","gear"+(i%2?" g2":""),"⚙️");
    g.style.insetInlineStart=x+"%"; g.style.top=y+"%"; tg.appendChild(g);
  });
  tapBtn($("#btn-new"), ()=>{ SFX.click();
    if(!canUse3D()){ show3DLoadError(); return; }
    // חלק 2: לא להתחיל משחק מיד — לפתוח את אשף ההגדרות
    openNewGameSetup();
  });
  // אשף התחלת משחק חדש — ניווט
  tapBtn($("#ngs-next"), ()=>{ SFX.click(); ngsNext(); });
  tapBtn($("#ngs-back"), ()=>{ SFX.click(); ngsBack(); });
  tapBtn($("#ngs-cancel"), ()=>{ SFX.click(); ngsClose(); });
  tapBtn($("#btn-continue"), ()=>{ SFX.click();
    if(!canUse3D()){ show3DLoadError(); return; }
    if(!storGet(slotKey("auto"))){ modal("אין עדיין שמירה","<p>התחילו משחק חדש, ואז נוכל להמשיך משם.</p>",[{t:"הבנתי"}]); return; }
    G=freshState(); G.started=true; if(!loadFrom("auto")){ modal("טעינה נכשלה","<p>לא הצלחנו לטעון את השמירה. התחילו משחק חדש.</p>",[{t:"הבנתי"}]); return; }
    if(typeof applySettings==="function") applySettings(); // Continue מחיל את ההגדרות מהשמירה
  });
  tapBtn($("#btn-load-title"), ()=>{ SFX.click(); G=G||freshState(); openMenu("saves", true); });
  tapBtn($("#btn-settings-title"), ()=>{ SFX.click(); G=G||freshState(); openMenu("set", true); });
  tapBtn($("#btn-credits"), ()=>modal("לא מאושר",
    `<p><b>אורי מצייר עיניים על קירות. העיר מוחקת אותן. מישהו צריך להפסיק ראשון, וזה לא יהיה אורי.</b></p>
     <p>הרפתקה עם קרבות בתורות, חבר אחד טוב, שני חתולים עם כובעים, וקול אפור אחד שאומר "אל תתחיל".</p>
     <p>אפשר לנצח כל בוס בכוח. עדיף להבין אותו.</p>
     <p style="color:var(--paper-dim);font-size:.9em">סיפור, עיצוב ומוזיקה: MEA Studio<br>גרסה 0.56</p>`,
    [{t:"סגירה", primary:true}]));
  tapBtn($("#hud-menu"), ()=>{SFX.click(); openMenu();});
  tapBtn($("#hud-map"), ()=>{SFX.click(); openMap();});
  const _hh=$("#hud-help");
  tapBtn(_hh, ()=>{SFX.click(); if(typeof showTutorial==="function") showTutorial();});
  // כפתור אבחון: לחיצה ארוכה על ❔ מפעילה מסך אבחון
  if(_hh){ let pt=null;
    _hh.addEventListener("pointerdown",()=>{ pt=setTimeout(()=>{ if(typeof toggleDbg==="function") toggleDbg(); }, 800); });
    _hh.addEventListener("pointerup",()=>clearTimeout(pt));
    _hh.addEventListener("pointerleave",()=>clearTimeout(pt));
  }
  // תפיסת שגיאות גלובלית — מציג על המסך
  window.addEventListener("error", ev=>{ if(typeof dbg==="function") dbg("שגיאה גלובלית: "+(ev.message||ev.error)); });
  tapBtn($("#menu-close"), ()=>{SFX.click(); closeMenu();});
  tapBtn($("#map-close"), ()=>$("#map-screen").classList.add("hidden"));
  { const lt=$("#log-toggle"); if(lt) tapBtn(lt, ()=>{ const l=$("#combat-log"); if(l) l.classList.toggle("expanded"); }); }
  // התקדמות דיאלוג — pointerdown בלבד (מגיב מיד, בלי חסימת debounce ארוכה)
  (function(){ const box=$("#dlg-box-click"); if(!box) return; let last=0;
    const adv=e=>{ if(e&&e.target&&(e.target.closest(".choice-btn")||e.target.closest(".dlg-ctl")||e.target.closest("#dlg-log")))return;
      const now=Date.now(); if(now-last<180) return; last=now; dlgAdvance(); };
    box.addEventListener("click",adv);
    // v0.12.17: הקשה בכל מקום בשכבת הדיאלוג מקדמת (לא רק על התיבה) — התנהגות JRPG סלחנית
    const layer=$("#dialog-layer");
    if(layer){ layer.addEventListener("click",e=>{
      if(e&&e.target&&(e.target.closest(".choice-btn")||e.target.closest(".dlg-ctl")||e.target.closest("#dlg-log")||e.target.closest("#dlg-box-click")))return;
      const now=Date.now(); if(now-last<180) return; last=now; dlgAdvance();
    }); }
  })();
  tapBtn($("#dlg-skip"), e=>{ if(e)e.stopPropagation(); G.settings.textSpeed=0; toast("⏩","טקסט מיידי (ניתן לשינוי בהגדרות)"); });
  tapBtn($("#dlg-auto"), e=>{ if(e)e.stopPropagation(); G.settings.autoAdv=!G.settings.autoAdv; if(e&&e.target)e.target.classList.toggle("on",G.settings.autoAdv); });
  tapBtn($("#dlg-logbtn"), e=>{ if(e)e.stopPropagation(); dlgShowLog(); });
  $("#import-file").addEventListener("change",e=>{ if(e.target.files[0]) importSave(e.target.files[0]); e.target.value=""; });

  document.addEventListener("keydown",e=>{
    if(!G||!G.started){
      // גם ממסך הפתיחה: Escape סוגר הגדרות/חלון, כמו בתוך המשחק
      if(e.key==="Escape"){
        if(!$("#modal").classList.contains("hidden")){ if($("#modal").dataset.requiresAction!=='true') $("#modal").classList.add("hidden"); }
        else if(!$("#menu-screen").classList.contains("hidden")){ closeMenu(); }
      }
      return;
    }
    if(e.key==="h"||e.key==="H") document.body.classList.add("show-hs");
    if(e.key==="Escape"){
      if(!$("#modal").classList.contains("hidden")){ if($("#modal").dataset.requiresAction!=='true') $("#modal").classList.add("hidden"); }
      else if(!$("#sub-menu").classList.contains("hidden")){ $("#sub-menu").classList.add("hidden"); }
      else if(!$("#map-screen").classList.contains("hidden")){ $("#map-screen").classList.add("hidden"); }
      else if(!$("#menu-screen").classList.contains("hidden")){ closeMenu(); }
      else if($("#dialog-layer").classList.contains("hidden")&&$("#combat-screen").classList.contains("hidden")){ openMenu(); }
    }
    if((e.key==="m"||e.key==="M")&&$("#dialog-layer").classList.contains("hidden")&&$("#combat-screen").classList.contains("hidden")) openMap();
    if(e.key===" "&&!$("#dialog-layer").classList.contains("hidden")){ e.preventDefault(); dlgAdvance(); }
    if(/^[1-9]$/.test(e.key)){
      const c=$$("#dlg-choices .choice-btn")[+e.key-1]; if(c) c.click();
    }
  });
  document.addEventListener("keyup",e=>{ if(e.key==="h"||e.key==="H") document.body.classList.remove("show-hs"); });
  setInterval(()=>{ if(G&&G.started && !document.hidden && $("#title-screen").classList.contains("hidden") && $("#menu-screen").classList.contains("hidden")) G.playSeconds++; },1000);
  // אתחול מנוע תלת-ממד — כשל לא שובר את מסך הפתיחה
  if(isThreeReady()){ try{ init3D(); }catch(e){ console.error("3D init failed:",e); } }
  else { console.warn("THREE not loaded — 3D features disabled until reload with connection"); }
  titleScreen();
  // אם אין תלת-ממד, סמן את כפתור 'משחק חדש' ברמז עדין (לא חוסם — ההודעה תופיע בלחיצה)
  if(!canUse3D()){ const nb=$("#btn-new"); if(nb) nb.title="דורש טעינת ספריית תלת-ממד"; }
  if(typeof startHintLoop==="function") startHintLoop();
}
document.addEventListener("DOMContentLoaded", boot);


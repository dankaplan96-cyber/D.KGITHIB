
/* ==== data2.js ==== */
/* ============ OROLOGIA — סצנות ודיאלוגים ============ */
"use strict";

/* ---- מחולל רקעים (SVG) ---- */
function bgSVG(o){
  // o: {sky:[c1,c2], glow, buildings:[{x,w,h,c}], deco:[{x,y,s,t}], ground}
  const B = (o.buildings||[]).map(b=>{
    const win = [];
    for(let wy=8; wy<b.h-6; wy+=9){ for(let wx=3; wx<b.w-4; wx+=7){
      if(((wx*7+wy*13+b.x)|0)%3!==0) win.push(`<rect x="${b.x+wx}" y="${100-b.h+wy}" width="3" height="4" fill="${o.win||'#ffd166'}" opacity="${.25+((wx+wy)%5)*.12}"/>`);
    }}
    return `<rect x="${b.x}" y="${100-b.h}" width="${b.w}" height="${b.h}" fill="${b.c}"/>`+win.join("");
  }).join("");
  const D = (o.deco||[]).map(d=>`<text x="${d.x}" y="${d.y}" font-size="${d.s}" opacity="${d.o??.85}">${d.t}</text>`).join("");
  return `<svg viewBox="0 0 178 100" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${o.sky[0]}"/><stop offset="1" stop-color="${o.sky[1]}"/></linearGradient>
  <radialGradient id="gl" cx=".5" cy=".2" r=".8"><stop offset="0" stop-color="${o.glow||'#ffd166'}" stop-opacity=".22"/><stop offset="1" stop-opacity="0"/></radialGradient></defs>
  <rect width="178" height="100" fill="url(#sky)"/><rect width="178" height="100" fill="url(#gl)"/>
  ${B}<rect y="90" width="178" height="10" fill="${o.ground||'#241a12'}"/>${D}</svg>`;
}
const BGS = {
  alley: ()=>bgSVG({sky:["#2a1f33","#4a2338"], glow:"#ff4fa3",
    buildings:[{x:0,w:34,h:70,c:"#33261c"},{x:36,w:28,h:55,c:"#3d2c1f"},{x:118,w:30,h:62,c:"#33261c"},{x:150,w:28,h:78,c:"#2b2019"}],
    deco:[{x:70,y:60,s:16,t:"🖼️"},{x:12,y:52,s:9,t:"👁️"},{x:24,y:40,s:8,t:"👁️"},{x:128,y:48,s:9,t:"👁️"},{x:86,y:86,s:12,t:"🗑️"},{x:44,y:84,s:10,t:"📦"},{x:104,y:34,s:8,t:"🪩"},{x:60,y:22,s:7,t:"💡",o:.6},{x:96,y:20,s:7,t:"💡",o:.6}]}),
  market: ()=>bgSVG({sky:["#3a2410","#6b3d17"], glow:"#ffb54a", win:"#ffdf8a",
    buildings:[{x:0,w:40,h:52,c:"#4a321f"},{x:132,w:46,h:58,c:"#453120"}],
    deco:[{x:48,y:78,s:14,t:"⛺"},{x:78,y:80,s:14,t:"🎪"},{x:110,y:78,s:13,t:"⛺"},{x:60,y:50,s:9,t:"🎈"},{x:96,y:44,s:9,t:"🎏"},{x:30,y:82,s:10,t:"🐐"},{x:126,y:56,s:8,t:"🦜"},{x:20,y:30,s:8,t:"🎐"},{x:150,y:36,s:9,t:"🎡"}]}),
  clock: ()=>bgSVG({sky:["#1c2233","#31405c"], glow:"#8fb7ff", win:"#bcd4ff",
    buildings:[{x:8,w:26,h:64,c:"#2b3142"},{x:70,w:36,h:88,c:"#333a4e"},{x:140,w:26,h:60,c:"#2b3142"},{x:38,w:26,h:48,c:"#262c3b"}],
    deco:[{x:80,y:26,s:18,t:"🕰️"},{x:20,y:44,s:9,t:"⚙️"},{x:150,y:40,s:10,t:"⚙️"},{x:52,y:70,s:9,t:"💂"},{x:118,y:74,s:9,t:"💂"},{x:44,y:26,s:7,t:"🕊️",o:.7}]}),
  roof: ()=>bgSVG({sky:["#12303a","#1f5648"], glow:"#9be15d", win:"#d7ffb0", ground:"#183426",
    buildings:[{x:0,w:44,h:40,c:"#24422f"},{x:130,w:48,h:46,c:"#20402c"}],
    deco:[{x:58,y:62,s:15,t:"🛩️"},{x:24,y:56,s:12,t:"🌿"},{x:96,y:70,s:13,t:"🌺"},{x:140,y:52,s:11,t:"🌿"},{x:76,y:36,s:10,t:"🪺"},{x:110,y:28,s:9,t:"🦅"},{x:34,y:26,s:8,t:"☁️",o:.6},{x:150,y:20,s:9,t:"☁️",o:.6}]}),
  factory: ()=>bgSVG({sky:["#23222a","#3c3a44"], glow:"#9aa0ae", win:"#cfd4de",
    buildings:[{x:0,w:60,h:66,c:"#33313a"},{x:64,w:50,h:74,c:"#2d2b34"},{x:118,w:60,h:60,c:"#33313a"}],
    deco:[{x:76,y:20,s:12,t:"🏭"},{x:20,y:22,s:9,t:"💨",o:.6},{x:120,y:18,s:9,t:"💨",o:.6},{x:40,y:76,s:9,t:"🧍"},{x:70,y:78,s:9,t:"🧍"},{x:100,y:78,s:9,t:"🧍"},{x:140,y:76,s:9,t:"🧍"}]}),
  station: ()=>bgSVG({sky:["#1a1f36","#3a2f52"], glow:"#b28dff", win:"#e2d4ff",
    buildings:[{x:0,w:30,h:44,c:"#2b2742"},{x:148,w:30,h:44,c:"#2b2742"}],
    deco:[{x:52,y:56,s:20,t:"🚂"},{x:100,y:56,s:15,t:"🚃"},{x:130,y:56,s:15,t:"🚃"},{x:36,y:30,s:10,t:"🎈",o:.7},{x:80,y:24,s:9,t:"☁️",o:.5},{x:20,y:70,s:9,t:"🧳"},{x:150,y:72,s:9,t:"🕰️"}]}),
  under: ()=>bgSVG({sky:["#0d1418","#15242b"], glow:"#3ad2c6", win:"#7ff0e6", ground:"#0a1013",
    buildings:[{x:14,w:34,h:50,c:"#16262c"},{x:120,w:40,h:56,c:"#132228"}],
    deco:[{x:70,y:66,s:16,t:"🏛️"},{x:40,y:78,s:10,t:"💎"},{x:104,y:80,s:9,t:"💎"},{x:56,y:40,s:9,t:"🦇",o:.7},{x:130,y:36,s:8,t:"🕸️",o:.6},{x:88,y:30,s:9,t:"✨",o:.7}]}),
  reservoir: ()=>bgSVG({sky:["#241a3d","#4d2a5e"], glow:"#ff4fa3", win:"#ffc7e5", ground:"#1c1430",
    buildings:[],
    deco:[{x:76,y:56,s:20,t:"🌀"},{x:30,y:40,s:11,t:"🎈",o:.7},{x:120,y:34,s:10,t:"🪞",o:.8},{x:48,y:74,s:11,t:"🛝",o:.7},{x:104,y:76,s:11,t:"📚",o:.7},{x:140,y:58,s:10,t:"🕰️",o:.6},{x:20,y:66,s:10,t:"🖼️",o:.7},{x:88,y:24,s:8,t:"⭐",o:.8}]}),
};

/* ---- סצנות ---- */
/* hotspot: {x,y (%), icon, label, kind:'ex'|'use'|'talk'|'exit'|'mural'|'shop'|'fight', once, cond, done, run} */
const SCENES = {
  alley: { name:"סמטת הציורים", icon:"🖌️", bg:"alley",
    caption:"הבית של אורי. ריח של צבע טרי, קפה ישן, ועיר שמחכה.",
    hotspots:[
      {id:"patrol_alley", x:20, y:32, icon:"📋", label:"סיור פקחים (קרב)", kind:"fight", cond:()=>!patrolCleared("patrol_alley") && hasFlag("beat_malbin"),
        run(){ battleThen([mob("clerk"),mob("rustling")],{scene:"alley"}, ()=>completePatrol("patrol_alley",{xp:10,reason:"סיור הפקחים פוזר"})); }},
      {id:"wall", x:40, y:52, icon:"🧱", label:"הקיר הגדול", kind:"use",
        run(){ if(!hasFlag("beat_malbin")) dlg("d_malbin_intro"); else if(!hasFlag("mural_alley")){ addMural("mural_alley","המורל של הסמטה"); say([{s:"eilam",t:"הקיר הראשון שלי. עכשיו — עם כל מה שלמדתי מחדש."}]); } else say([{s:"n",t:"המורל של הסמטה זוהר. שכנים באים להצטלם לידו."}]); }},
      {id:"pablo", x:63, y:70, icon:"🐈", label:"פיץ", kind:"talk",
        run(){ if(!inParty("pablo")) dlg("d_pablo_join"); else if(hasFlag("res_parade")&&!hasFlag("bond_pablo")) dlg("d_bond_pablo"); else if(!hasFlag("pablo_seen")){ flag("pablo_seen"); dlg("d_pablo_chat"); } else dlg("d_pablo_chat2"); }},
      {id:"dan", x:52, y:66, icon:"❤️", label:"רון", kind:"talk", cond:()=>hasFlag("beat_malbin"),
        run(){ if(!inParty("dan")){
            if((G.eyesPlaced||0)>=1) dlg("d_dan_join");
            else say([{s:"dan", t:"שמעתי מה קרה עם הקיר. ושמעתי שיערה נתנה לך משימה."},
                      {s:"dan", t:"אז לך. תדביק עין אחת אמיתית ברחוב — לא בראש, ברחוב. ואז אני בא איתך לכל הדרך."},
                      {s:"eilam", t:"אתה מציב לי תנאים?"},
                      {s:"dan", t:"אני מציב לך התחלה. זה שונה."}]);
          } else if(hasFlag("dan_chat2_done")||!hasFlag("dan_seen")){ flag("dan_seen"); dlg("d_dan_chat"); } else dlg("d_dan_chat2"); }},
      {id:"adi", x:22, y:70, icon:"🌻", label:"יערה", kind:"talk", cond:()=>hasFlag("beat_malbin"),
        run(){ flag("met_adi"); if(!hasFlag("q_eyes_started")) dlg("d_adi_eyes"); else if(!hasFlag("adi_seen")){ flag("adi_seen"); dlg("d_adi_chat"); } else dlg("d_adi_chat2"); }},
      {id:"ariela", x:72, y:44, icon:"🌹", label:"דפנה", kind:"talk", cond:()=>hasFlag("beat_malbin"),
        run(){ flag("met_ariela"); if(!hasFlag("ariela_seen")){ flag("ariela_seen"); dlg("d_ariela_chat"); } else dlg("d_ariela_chat2"); }},
      {id:"liron", x:66, y:52, icon:"🗂️", label:"שקד (עובד עירייה מוזר)", kind:"talk", cond:()=>hasFlag("beat_malbin"),
        run(){ if(!hasFlag("met_liron")) dlg("d_liron_meet"); else if(!hasFlag("gym_done")) dlg("d_liron_gym"); else dlg("d_liron_chat"); }},
      {id:"gym_door", x:74, y:38, icon:"💪", label:"חדר הכושר של שקד", kind:"talk", cond:()=>hasFlag("met_liron")&&!hasFlag("gym_done"),
        run(){ dlg("d_liron_gym"); }},
      {id:"daniel", x:38, y:52, icon:"🖋️", label:"יונתן (מקעקע)", kind:"talk", cond:()=>hasFlag("beat_malbin"),
        run(){ if(!hasFlag("daniel_seen")){ flag("daniel_seen"); dlg("d_daniel_chat"); } else dlg("d_daniel_chat2"); }},
      {id:"eyes", x:15, y:45, icon:"👁️", label:"עיניים על ארון חשמל", kind:"ex", 
        run(){ say([{s:"n",t:"עשרות עיניים מצוירות על ארונות החשמל. אורי צייר אותן במקומות שבהם מישהו עמד פעם לבד."},{s:"eilam",t:"ציירתי אותן כדי שמישהו תמיד יראה אותך. גם כשנדמה לך שאתה שקוף."},{s:"eilam",t:"מצחיק. את זה אני יודע לצייר לאחרים. על עצמי — פחות."}]); if(!hasFlag("eyes1")){flag("eyes1"); crystals(3);} }},
      {id:"mailbox", x:84, y:75, icon:"📮", label:"תיבת דואר של העירייה", kind:"ex",
        run(){ say([{s:"n",t:"מכתב מהעירייה: 'בקשתך לצייר על קיר בית המרקחת התקבלה ונמצאת בטיפול. זמן טיפול משוער: כשתפסיק להיות מעניין.'"},{s:"eilam",t:"הם אפילו לא כותבים 'לא'. הם פשוט מחכים שאתעייף."},{s:"pablo",t:"אני מציע לצייר קודם ולהתנצל אחר כך. שיטה שעבדה לי על כל ספה בבית.", cond:()=>inParty("pablo")}]); }},
      {id:"training1", x:28, y:80, icon:"⚔️", label:"מתקתקים חלודים (קרב אימון)", kind:"fight", cond:()=>!isDefeated("training1") && hasFlag("beat_malbin"), 
        run(){ battleThen([mob("rustling"),mob("rustling")],{scene:"alley"}, ()=>completeEncounter("training1",{xp:12,reason:"ניצחת אימון"})); }},
      {id:"eyespot1", x:35, y:38, icon:"👁️", label:"פח שמבקש עין", kind:"ex", cond:()=>G.quests.q_eyes==="active" && !hasFlag("placed_eye_alley_eyespot1"),
        run(){ placeEye("פח הסמטה","eyespot1"); }},
      {id:"eyespot3", x:20, y:52, icon:"👁️", label:"תא טלפון נטוש", kind:"ex", cond:()=>G.quests.q_eyes==="active" && !hasFlag("placed_eye_alley_eyespot3"),
        run(){ placeEye("תא הטלפון בסמטה","eyespot3"); }},
      {id:"mirrorspot1", x:68, y:58, icon:"🪞", label:"מכונת קיטור חשופה", kind:"ex", cond:()=>G.quests.q_mirrors==="active" && !hasFlag("placed_mirror_alley_mirrorspot1"),
        run(){ placeMirror("מכונת הקיטור בסמטה","mirrorspot1"); }},
      {id:"mirrorspot3", x:22, y:64, icon:"🪞", label:"דלת מתכת חלודה", kind:"ex", cond:()=>G.quests.q_mirrors==="active" && !hasFlag("placed_mirror_alley_mirrorspot3"),
        run(){ placeMirror("דלת המתכת בסמטה","mirrorspot3"); }},
      {id:"inspector", x:78, y:60, icon:"📋", label:"פקח חותם", kind:"talk", cond:()=>(G.eyesPlaced||0)>=2 && !hasFlag("met_inspector"),
        run(){ dlg("d_inspector"); }},
      {id:"exit_map", x:92, y:40, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", cond:()=>hasFlag("beat_malbin"), run(){ openMap(); }},
    ]},

  market: { name:"שוק הפליז", icon:"🎪", bg:"market",
    caption:"רעש, ריחות, חיות מכניות, צבע לא חוקי, ולפחות שלושה אנשים שצועקים 'מציאה!'",
    hotspots:[
      {id:"patrol_market", x:86, y:52, icon:"🧹", label:"סיור ניקיון עירוני (קרב)", kind:"fight", cond:()=>!patrolCleared("patrol_market"),
        run(){ battleThen([mob("sweeper"),mob("maskling")],{scene:"market"}, ()=>completePatrol("patrol_market",{xp:10,reason:"סיור הניקיון פוזר"})); }},
      {id:"shop", x:30, y:66, icon:"🛒", label:"דוכן הפיגמנטים של מרגלית", kind:"shop", run(){ openShop(); }},
      {id:"latifa", x:56, y:50, icon:"🐈‍⬛", label:"חתולה שחורה על גג הדוכן", kind:"talk",
        run(){ if(!inParty("latifa")){
            if((G.eyesPlaced||0)>=2) dlg("d_latifa_join");
            else say([{s:"n", t:"החתולה השחורה על גג הדוכן מסתכלת עליך רגע ארוך, ואז מפהקת."},
                      {s:"n", t:"יש תחושה שהיא מחכה לראות משהו — לפני שהיא תטרח לדבר."}]);
          } else if(hasFlag("res_leech")&&!hasFlag("bond_latifa")) dlg("d_bond_latifa"); else dlg("d_latifa_chat"); }},
      {id:"parade_sq", x:75, y:62, icon:"🎺", label:"כיכר המצעד", kind:"fight",
        run(){ if(!hasFlag("res_parade")) dlg("d_parade_intro"); else say([{s:"n",t:"הכיכר שקטה ונעימה. הנגנים יושבים בצד, מנגנים רק כשבא להם. זה נשמע טוב יותר."}]); }},
      {id:"mural_m", x:14, y:42, icon:"🖼️", label:"קיר דהוי מאחורי הדוכנים", kind:"mural", cond:()=>hasFlag("res_parade"),
        run(){ if(!hasFlag("mural_market")){ addMural("mural_market","מורל השוק: קרנבל של חיות מכניות"); say([{s:"eilam",t:"חיות מכניות רוקדות. מרגלית כבר מבקשת שאצייר גם את הדוכן שלה."}]); } else say([{s:"n",t:"מורל השוק צוהל בצבעים."}]); }},
      {id:"training2", x:88, y:78, icon:"⚔️", label:"מסכונות מציקות (קרב)", kind:"fight", cond:()=>!isDefeated("training2"), 
        run(){ battleThen([mob("maskling"),mob("maskling"),mob("sweeper")],{scene:"market"}, ()=>completeEncounter("training2",{xp:16,reason:"ניצחת אימון"})); }},
      {id:"shosh", x:42, y:72, icon:"👑", label:"דליה (ואמא דרמטית)", kind:"talk", cond:()=>hasFlag("beat_malbin"),
        run(){ flag("met_shosh"); if(hasFlag("met_shosh")&&hasFlag("shosh_seen")&&!hasFlag("shirley_chat_done")){ dlg("d_shirley_chat"); } else { flag("shosh_seen"); dlg("d_shosh_chat"); } }},
      {id:"rafi", x:62, y:78, icon:"🌪️", label:"סער", kind:"talk", cond:()=>hasFlag("beat_malbin"),
        run(){ flag("met_rafi"); dlg("d_rafi_chat"); }},
      {id:"chen", x:20, y:78, icon:"🎭", label:"סיון", kind:"talk", cond:()=>hasFlag("beat_malbin"),
        run(){ flag("met_chen"); dlg("d_chen_chat"); }},
      {id:"orot", x:58, y:52, icon:"📐", label:"גפן (אדריכלים)", kind:"talk", cond:()=>hasFlag("beat_malbin"),
        run(){ if(!hasFlag("orot_seen")){ flag("orot_seen"); dlg("d_orot_chat"); } else dlg("d_orot_chat2"); }},
      {id:"hanan", x:30, y:66, icon:"🪑", label:"בועז (יושב)", kind:"talk", cond:()=>hasFlag("beat_malbin"),
        run(){ if(!hasFlag("hanan_seen")){ flag("hanan_seen"); flag("met_hanan"); dlg("d_hanan_chat"); } else dlg("d_hanan_chat2"); }},
      {id:"piris", x:70, y:64, icon:"🕯️", label:"רוזה (על ספסל)", kind:"talk", cond:()=>hasFlag("beat_malbin"),
        run(){ flag("met_piris"); dlg("d_piris_chat"); }},
      {id:"family_moment", x:50, y:82, icon:"💛", label:"כולם ביחד", kind:"talk",
        cond:()=>hasFlag("met_shosh")&&hasFlag("met_rafi")&&hasFlag("met_chen")&&hasFlag("met_hanan")&&!hasFlag("family_moment"),
        run(){ dlg("d_family_together"); }},
      {id:"andy_m", x:48, y:40, icon:"🧠", label:"אסף (על ספסל)", kind:"talk", cond:()=>hasFlag("res_parade"),
        run(){ if(!inParty("andy")) dlg("d_andy_join"); else dlg("d_andy_chat"); }},
      {id:"eyespot2", x:34, y:44, icon:"👁️", label:"ארון חשמל ריק", kind:"ex", cond:()=>G.quests.q_eyes==="active" && !hasFlag("placed_eye_market_eyespot2"),
        run(){ placeEye("ארון החשמל בשוק","eyespot2"); }},
      {id:"eyespot4", x:55, y:36, icon:"👁️", label:"עמוד תאורה עיוור", kind:"ex", cond:()=>G.quests.q_eyes==="active" && !hasFlag("placed_eye_market_eyespot4"),
        run(){ placeEye("עמוד התאורה בשוק","eyespot4"); }},
      {id:"eyespot5", x:44, y:60, icon:"👁️", label:"קיר דוכן ריק", kind:"ex", cond:()=>G.quests.q_eyes==="active" && !hasFlag("placed_eye_market_eyespot5"),
        run(){ placeEye("קיר הדוכן בשוק","eyespot5"); }},
      {id:"mirrorspot2", x:80, y:50, icon:"🪞", label:"גלגל שיניים ישן", kind:"ex", cond:()=>G.quests.q_mirrors==="active" && !hasFlag("placed_mirror_market_mirrorspot2"),
        run(){ placeMirror("גלגל השיניים בשוק","mirrorspot2"); }},
      {id:"mirrorspot4", x:60, y:66, icon:"🪞", label:"מזרקה מיובשת", kind:"ex", cond:()=>G.quests.q_mirrors==="active" && !hasFlag("placed_mirror_market_mirrorspot4"),
        run(){ placeMirror("המזרקה בשוק","mirrorspot4"); }},
      {id:"exit_map", x:92, y:36, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},

  clock: { name:"רובע מגדל השעון", icon:"🕰️", bg:"clock",
    caption:"כאן הזמן מתקתק חזק מדי, והשומרים סופרים גם אותו.",
    hotspots:[
      {id:"patrol_clock", x:32, y:58, icon:"🛸", label:"רחפני ארכיון מסיירים (קרב)", kind:"fight", cond:()=>!patrolCleared("patrol_clock"),
        run(){ battleThen([mob("clerk"),mob("drone")],{scene:"clock"}, ()=>completePatrol("patrol_clock",{xp:12,reason:"הרחפנים גורשו"})); }},
      {id:"yechiel", x:24, y:70, icon:"🤖", label:"רובוט מקולקל ליד הארכיון", kind:"talk",
        run(){ if(!inParty("yechiel")) dlg("d_yechiel_join"); else if(hasFlag("res_train")&&!hasFlag("bond_yechiel")) dlg("d_bond_yechiel"); else dlg("d_yechiel_chat"); }},
      {id:"judge_hall", x:52, y:46, icon:"⚖️", label:"אולם הדין הגדול", kind:"fight",
        run(){ if(!hasFlag("res_judge")) dlg("d_judge_intro"); else say([{s:"n",t:"אולם הדין הפך לאולם תצוגה. המסכות תלויות על הקיר — שקטות, כמו שצריך."}]); }},
      {id:"archive", x:70, y:58, icon:"🚪", label:"שער הארכיון העמוק", kind:"exit",
        run(){
          const k = bossPeaceOrForceCount();
          if(hasFlag("gate_open")) { say([{s:"n",t:"השער למאגר החלומות פתוח. הדרך למטה מחכה."}]); }
          else if(k>=4){ dlg("d_gate_open"); }
          else say([{s:"n",t:"השער נעול בארבעה מנעולי רגש. נפתחו: "+k+" מתוך 4. (פתרו את הבוסים האזוריים כדי לפתוח.)"}]);
        }},
      {id:"mural_c", x:38, y:30, icon:"🖼️", label:"חזית אפורה מעל השער", kind:"mural", cond:()=>hasFlag("res_judge"),
        run(){ if(!hasFlag("mural_clock")){ addMural("mural_clock","מורל השעון: ציפורים במקום מחוגים"); say([{s:"eilam",t:"במקום מחוגים — ציפורים. שהזמן יעוף לאן שבא לו."}]); } else say([{s:"n",t:"הציפורים המצוירות כאילו זזות כשהשעון מצלצל."}]); }},
      {id:"training3", x:86, y:74, icon:"⚔️", label:"רחפני ארכיון עוינים (קרב)", kind:"fight", cond:()=>!isDefeated("training3"), 
        run(){ battleThen([mob("drone"),mob("drone"),mob("gearhound")],{scene:"clock"}, ()=>completeEncounter("training3",{xp:18,reason:"ניצחת אימון"})); }},
      {id:"exit_map", x:92, y:36, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},

  roof: { name:"גני הגגות", icon:"🌿", bg:"roof",
    caption:"למעלה, איפה שהעיר שוכחת להיות עיר. צמחים פראיים, ספינות אוויר שבורות, ושקט ירוק.",
    hotspots:[
      {id:"patrol_roof", x:58, y:66, icon:"🛸", label:"רחפני פיקוח גגות (קרב)", kind:"fight", cond:()=>!patrolCleared("patrol_roof"),
        run(){ battleThen([mob("drone"),mob("rustling")],{scene:"roof"}, ()=>completePatrol("patrol_roof",{xp:12,reason:"הגג נקי מרחפנים"})); }},
      {id:"nora", x:40, y:62, icon:"🔧", label:"מישהי מתקנת ספינת אוויר", kind:"talk",
        run(){ if(!inParty("nora")) dlg("d_nora_join"); else if(hasFlag("res_birdking")&&!hasFlag("bond_nora")) dlg("d_bond_nora"); else dlg("d_nora_chat"); }},
      {id:"nest", x:66, y:38, icon:"🦅", label:"הקן הגדול", kind:"fight",
        run(){ if(!inParty("nora")) say([{s:"n",t:"ציפור מכנית ענקית מקננת שם. הכנפיים שלה תפוסות בחלודה — בלי מכונאית, אין סיכוי להתקרב."}]);
          else if(!hasFlag("res_birdking")) dlg("d_birdking_intro");
          else say([{s:"n",t:"הקן ריק. מדי פעם צל ענק חולף מעל הגגות — ומשאיר נוצת פליז ליד הקן."}]); }},
      {id:"luna_spot", x:82, y:26, icon:"🪩", label:"משהו נוצץ בין הצמחים", kind:"fight", cond:()=>hasFlag("res_birdking"),
        run(){ if(!hasFlag("res_luna")) dlg("d_luna_intro"); else say([{s:"n",t:"העמוד של נובה מתנשא מעל הגגות. בלילות — כל העיר נקודות אור."}]); }},
      {id:"mural_r", x:16, y:48, icon:"🖼️", label:"דופן ספינת אוויר טרושה", kind:"mural", cond:()=>hasFlag("res_birdking"),
        run(){ if(!hasFlag("mural_roof")){ addMural("mural_roof","מורל הגגות: המלך עף"); say([{s:"eilam",t:"ציירתי אותו באוויר. שכולם יזכרו שהוא בחר לעוף."}]); } else say([{s:"n",t:"מורל המלך העף. ילדים באים לגגות רק כדי לראות אותו."}]); }},
      {id:"exit_map", x:92, y:36, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},

  factory: { name:"מפעל האנשים השקטים", icon:"🏭", bg:"factory",
    caption:"כולם כאן מנומסים להחריד. אף אחד לא צוחק. אף אחד לא בוכה. אף אחד לא שואל למה.",
    hotspots:[
      {id:"patrol_factory", x:66, y:42, icon:"🐕", label:"כלבי הילוכים משוחררים (קרב)", kind:"fight", cond:()=>!patrolCleared("patrol_factory"),
        run(){ battleThen([mob("gearhound"),mob("sweeper")],{scene:"factory"}, ()=>completePatrol("patrol_factory",{xp:14,reason:"הכלבים הורגעו"})); }},
      {id:"miko", x:70, y:72, icon:"🌙", label:"ילדה שמסתתרת בין הצינורות", kind:"talk",
        run(){ if(!inParty("miko")) dlg("d_miko_join"); else if(hasFlag("res_mother")&&!hasFlag("bond_miko")) dlg("d_bond_miko"); else dlg("d_miko_chat"); }},
      {id:"mother_hall", x:42, y:44, icon:"🏭", label:"אולם המכונה הגדולה", kind:"fight",
        run(){ if(!inParty("miko")) say([{s:"n",t:"המכונה הגדולה מזמזמת שם. משהו אומר לכם שבלי מישהו שמרגיש את מה שחסר — אי אפשר לגעת בה."}]);
          else if(!hasFlag("res_mother")) dlg("d_mother_intro");
          else say([{s:"n",t:"האולם מלא דיבורים, ויכוחים וצחוק. המכונה הגדולה מגישה תה. מסתבר שהיא מצוינת בזה."}]); }},
      {id:"quiet_people", x:20, y:74, icon:"🧍", label:"האנשים השקטים", kind:"talk",
        run(){ if(hasFlag("res_mother")) say([{s:"n",t:"\"בהתחלה פחדנו מהרעש של עצמנו,\" מספרת אישה. \"עכשיו אנחנו מתווכחים על הכול. זה נהדר.\""}]);
          else say([{s:"n",t:"הם מחייכים חיוך זהה, בבת אחת. \"הכול. בסדר. גמור.\" זה לא נשמע בסדר גמור."}]); }},
      {id:"mural_f", x:56, y:28, icon:"🖼️", label:"ארובה אפורה ענקית", kind:"mural", cond:()=>hasFlag("res_mother"),
        run(){ if(!hasFlag("mural_factory")){ addMural("mural_factory","מורל המפעל: פיות פתוחים שרים"); say([{s:"eilam",t:"על הארובה: מקהלה. שכל העשן שיוצא מכאן יעבור קודם דרך שיר."}]); } else say([{s:"n",t:"מורל המקהלה. עובדים מצביעים עליו בהפסקות."}]); }},
      {id:"training4", x:86, y:78, icon:"⚔️", label:"מטאטאי-על סוררים (קרב)", kind:"fight", cond:()=>!isDefeated("training4"), 
        run(){ battleThen([mob("sweeper"),mob("sweeper"),mob("fog")],{scene:"factory"}, ()=>completeEncounter("training4",{xp:20,reason:"ניצחת אימון"})); }},
      {id:"exit_map", x:92, y:36, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},

  station: { name:"תחנת הרכבת הצפה", icon:"🚉", bg:"station",
    caption:"רציפים באוויר. רכבות שיוצאות בזמן — לכל מקום חוץ מלאן שצריך.",
    hotspots:[
      {id:"patrol_station", x:32, y:66, icon:"🛸", label:"סיור רציפים (קרב)", kind:"fight", cond:()=>!patrolCleared("patrol_station"),
        run(){ battleThen([mob("drone"),mob("gearhound")],{scene:"station"}, ()=>completePatrol("patrol_station",{xp:14,reason:"הרציף שקט"})); }},
      {id:"silent", x:52, y:56, icon:"🚂", label:"הרציף האסור", kind:"fight",
        run(){ if(!hasFlag("res_train")) dlg("d_train_intro"); else say([{s:"n",t:"רכבת הדממה עוצרת עכשיו בכל התחנות. הקברניט החדש — כיסא עם שלט 'שב מי שמוכן לבחור'."}]); }},
      {id:"board", x:76, y:44, icon:"🪧", label:"לוח היעדים", kind:"ex",
        run(){ say([{s:"n",t: hasFlag("res_train") ? "לוח היעדים מציג יעדים אמיתיים. מישהו הוסיף בטוש: 'גם אתה תגיע'." : "הלוח מהבהב: 'לא עכשיו' · 'אולי מחר' · 'עוד תחנה אחת'. אנשים מחכים על הרציף שנים."}]); }},
      {id:"mural_s", x:24, y:40, icon:"🖼️", label:"קיר הרציף הראשי", kind:"mural", cond:()=>hasFlag("res_train"),
        run(){ if(!hasFlag("mural_station")){ addMural("mural_station","מורל התחנה: כרטיס פתוח"); say([{s:"eilam",t:"כרטיס ענק בלי יעד מודפס. שכל אחד ימלא לבד."}]); } else say([{s:"n",t:"נוסעים נוגעים במורל הכרטיס לפני שהם עולים לרכבת. למזל."}]); }},
      {id:"exit_map", x:92, y:36, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},

  under: { name:"העיר התחתית", icon:"🕳️", bg:"under",
    caption:"מתחת לעיר: חורבות של העיר הראשונה, וגבישים שזוהרים כמו זיכרונות של מישהו אחר.",
    hotspots:[
      {id:"patrol_under", x:32, y:62, icon:"🌫️", label:"ערפל מתגנב (קרב)", kind:"fight", cond:()=>!patrolCleared("patrol_under"),
        run(){ battleThen([mob("fog"),mob("maskling")],{scene:"under"}, ()=>completePatrol("patrol_under",{xp:16,reason:"הערפל התפזר"})); }},
      {id:"leech_lair", x:46, y:60, icon:"🪼", label:"מאורת הזוהר החיוור", kind:"fight",
        run(){ if(!hasFlag("res_leech")) dlg("d_leech_intro"); else say([{s:"n",t:"הקונכיות מלאות שוב בזיכרונות — מוחזרים לבעליהם. במרכז: קונכייה אחת חדשה, פרטית, שאסור לגעת בה."}]); }},
      {id:"heart_ruins", x:72, y:70, icon:"🏛️", label:"חורבות בצלת-עד", kind:"ex",
        run(){ say([{s:"n",t:"האקדמיה העתיקה שבה נבנה הלב המכני הראשון. על שער חלוד חרוט: 'מושלם — או גמור. בחרו אחד.'"},{s:"eilam",t:"גמור. תמיד גמור."}]); if(!hasFlag("ruins1")){flag("ruins1"); crystals(6);} }},
      {id:"mural_u", x:20, y:50, icon:"🖼️", label:"קיר מערה חלק", kind:"mural", cond:()=>hasFlag("res_leech"),
        run(){ if(!hasFlag("mural_under")){ addMural("mural_under","מורל המעמקים: שורשים זוהרים"); say([{s:"eilam",t:"שורשים שזוהרים כלפי מעלה. שגם למטה ידעו שיש למעלה."}]); } else say([{s:"n",t:"מורל השורשים מאיר את המערה באור רך."}]); }},
      {id:"training5", x:86, y:76, icon:"⚔️", label:"ערפילים אפורים (קרב)", kind:"fight", cond:()=>!isDefeated("training5"), 
        run(){ battleThen([mob("fog"),mob("fog"),mob("gearhound")],{scene:"under"}, ()=>completeEncounter("training5",{xp:22,reason:"ניצחת אימון"})); }},
      {id:"exit_map", x:92, y:36, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},

  reservoir: { name:"מאגר החלומות", icon:"🌀", bg:"reservoir",
    caption:"כאן הזיכרונות, החלומות והפחדים מעצבים את המרחב. הקירות זזים כשלא מסתכלים.",
    hotspots:[
      {id:"finale", x:50, y:55, icon:"👤", label:"מישהו מחכה שם. הוא נראה מוכר.", kind:"fight",
        run(){ if(!hasFlag("res_shadow")) dlg("d_final_intro"); else showEnding(); }},
      {id:"exit_map", x:92, y:36, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},
};

/* ---- משימות ---- */
/* ---------- קודקס דמויות ---------- */
const CODEX_CHARS = {
  dan:{name:"רון", icon:"❤️", role:"בחיר ליבו של אורי · עוגן רגשי", bond:"האדם שמחזיר את אורי לקרקע כשהוא מתחיל להיעלם לתוך הראש של עצמו.", quote:"\"תנשום. זה רק פח עם עיניים. בשביל זה יש משפחה.\"", tip:"חלש? לא. אבל 'נו באמת' שלו מבטל דרמה בירוקרטית."},
  andy:{name:"אסף", icon:"🧠", role:"מטפל · שואל שאלות טובות", bond:"לא נותן ל-אורי תשובות. נותן לו את השאלות שנתקעות בגרון.", quote:"\"שמת עיניים בעיר. מתי הסכמת שמישהו יראה אותך?\"", tip:"כדאי להשתמש בו כדי להבין שבוס הוא בעצם מנגנון הגנה."},
  pablo:{name:"פיץ", icon:"🐈", role:"חתול · טריקסטר מלכותי", bond:"בטוח שהוא מנהל את הבית, את אורי, ואת כוח המשיכה.", quote:"\"אני לא הפלתי את זה. בדקתי את כוח המשיכה. הוא עובד.\"", tip:"טוב בגילוי חפצים וביצירת כאוס מועיל."},
  latifa:{name:"Latifa", icon:"🐈‍⬛", role:"חתולה · מסתורין", bond:"מופיעה ונעלמת, ותמיד יודעת דבר אחד יותר ממך.", quote:"\"ידעתי שזה יקרה עוד לפני שזה קרה.\""},
  adi:{name:"יערה", icon:"🌻", role:"חברה טובה · קרקע", bond:"מחזיקה את אורי כשהוא מסתבך עם עצמו, ומצחיקה בדיוק ברגע הנכון.", quote:"\"אתה לא חייב להפוך כל פחד לפרויקט אמנותי. למרות שזה יוצא לך יפה.\""},
  ariela:{name:"דפנה", icon:"🌹", role:"חברה טובה · לב", bond:"רואה את הרגש שמתחת לרחוב, ומחברת בין אנשים.", quote:"\"אולי נשים לעיר עין, שתדע שאנחנו עדיין פה.\""},
  chen:{name:"סיון", icon:"🎭", role:"אחות · דרמה", bond:"כל דבר אצלה הוא אירוע. הלב שלה ענק בדיוק כמו התגובות.", quote:"\"מי אישר להדביק עיניים על פח בלי תיאום? זה אירוע!\""},
  shosh:{name:"דליה", icon:"👑", role:"אמא · דרמה מלכותית", bond:"דואגת לכולם, מתלוננת מאהבה, והופכת כל פח למשבר אישי.", quote:"\"הפח הזה מסתכל עליי מהבוקר. אמרתי לכם!\""},
  rafi:{name:"סער", icon:"🌪️", role:"אח · רגוע בקול רם", bond:"בטוח שהוא רגוע. הוא לא. אבל הוא מקסים.", quote:"\"אני רגוע. אני פשוט רגוע בקול רם.\""},
  shirley:{name:"אלה", icon:"☕", role:"אחות · המבוגר האחראי", bond:"הכי פחות דרמטית, ולכן סובלת מכולם. מחזיקה את המשפחה.", quote:"\"אני רק רוצה משמרת אחת בלי שמישהו יתווכח עם פח.\""},
  hanan:{name:"בועז", icon:"🪑", role:"אבא · שקט מסכן", bond:"סופג את הכאוס בשקט, ואומר את המשפט הכי מדויק בשתי מילים.", quote:"\"אני לא מבין מה קורה פה, אבל אם כולם בסדר — אני יושב.\""},
  piris:{name:"רוזה", icon:"🕯️", role:"בת 104 · זיכרון העיר", bond:"מבולבלת ורכה, ולפעמים אומרת את הדבר הכי חכם במשחק.", quote:"\"העין הזאת... אני מכירה אותה. או שהיא מכירה אותי.\""},
  daniel:{name:"יונתן", icon:"🖋️", role:"חבר · מקעקע", bond:"הופך סיפורים לקבע על העור. מבין שיש דברים שצריך לסמן כדי לא לשכוח אותם.", quote:"\"אמנות על קיר אפשר למחוק. על עור — אתה נושא אותה לכל מקום. אף עירייה לא מגיעה לשם.\"", tip:"מזכיר לאורי שמה שחשוב באמת — חורטים, לא מציירים."},
  liron:{name:"שקד", icon:"🗂️", role:"עובד עירייה · אבל מהטובים", bond:"מבפנים של המערכת שמוחקת — והיחיד שם שעדיין רואה אנשים. עוזר לאורי בשקט, מתחת לרדאר.", quote:"\"אני חותם על טפסים כל היום. אבל את הטופס שמאשר למחוק אותך — את זה אני מאבד בכוונה.\"", tip:"ההוכחה שגם בתוך העירייה יש בני אדם. בעל ברית, לא אויב."},
  orot:{name:"גפן", icon:"📐", role:"זוג אדריכלים · חברים", bond:"שניים שבונים מבנים, ומבינים שגם רגש צריך תשתית. רואים את העיר כמו שאורי רואה אותה — רק בקווים.", quote:"\"אתה מצייר על מה שאנחנו בונים. יחד זה נהיה מקום שאנשים רוצים להיות בו.\"", tip:"מראים לאורי שיצירה היא גם הנדסה, לא רק רגש."},
  inspector:{name:"פקח חותם", icon:"📋", role:"אויב · העירייה", bond:"דורש טופס על כל ביטוי. אמנות ללא אישור היא, לדבריו, 'לכלוך עם ביטחון עצמי'.", quote:"\"יש לך אישור לעין הזאת? הפח לא ביקש להיראות.\"", tip:"חלש מול 'נו באמת' של רון."},
  eraser:{name:"קילוף", icon:"⬜", role:"בוס · העירייה", bond:"צובע בלבן כל דבר שבולט. מדבר בדיוק כמו הקול הפנימי של אורי.", quote:"\"אנחנו לא מוחקים אותך. רק את מה שלא ביקשנו לראות.\"", tip:"הקשיבו לו במקום להכות — הפתרון הרגשי חזק יותר."},
  shadow:{name:"הצל של אורי", icon:"👤", role:"הבוס הסופי · החרדה", bond:"נראה כמו אורי, רק דהוי ומאושר מדי. הקול שאומר: אם לא תבלוט, לא ישפטו אותך.", quote:"\"אני לא האויב שלך. אני הסיבה ששרדת.\"", tip:"אי אפשר לנצח בכוח בלבד. רון ואסף הם המפתח."},
};

const QUESTS = {
  main:{name:"הלב המכני", icon:"🌀", main:true, desc:"העיר מאבדת צבע. מישהו — או משהו — מוחק זיכרונות. פתחו 4 מנעולי רגש (בוסים אזוריים) כדי להגיע למאגר החלומות."},
  q_parade:{name:"מוזיקה שלא נגמרת", icon:"🎺", desc:"בכיכר שוק הפליז מצעד שלא מפסיק לנגן. משהו שם עצוב מאוד מתחת לחיוכים."},
  q_judge:{name:"אולם הדין", icon:"⚖️", desc:"השופט של מגדל השעון מאשים את כולם. לא כל אישום שקרי — וזו בדיוק הבעיה."},
  q_bird:{name:"הכלוב הריק", icon:"🦅", desc:"ציפור מכנית ענקית שומרת בגני הגגות על כלוב ריק. תמר אומרת שאפשר לתקן את הכנפיים שלה."},
  q_mother:{name:"האנשים השקטים", icon:"🏭", desc:"המפעל מרדים רגשות. מיקה מרגישה מה חסר שם — צריך לנתק את צינורות ההשקטה."},
  q_leech:{name:"קונכיות ריקות", icon:"🪼", desc:"יצור בעיר התחתית גונב זיכרונות. חפצי עוגן של החברים יגנו עליכם."},
  q_train:{name:"עוד תחנה אחת", icon:"🚂", desc:"רכבת רפאים שלא עוצרת אף פעם. מישהו צריך לבחור יעד."},
  q_luna:{name:"אור שהורידו", icon:"🪩", desc:"משהו נוצץ וזועם מתגלגל בגני הגגות מאז שהמלך עזב."},
  q_bonds:{name:"אנשים שלי", icon:"💛", desc:"לכל חבר קבוצה יש משהו שהוא לא סיפר. אחרי שתעזרו לאזור שלו — דברו איתו שוב."},
  q_eyes:{name:"העיר מסתכלת בחזרה", icon:"👁️", cat:"art", hint:"פחים לא מתלוננים. בדרך כלל.", desc:"יערה ודפנה חושבות שהעיר שכחה שמסתכלים עליה. הדביקו עיניים מצוירות ברחבי העיר — לפני שהעירייה תמחק אותן."},
  q_mirrors:{name:"השתקפות על הברזל", icon:"🪞", cat:"art", hint:"אם משהו מחליד, כנראה שהוא מוכן לדבר על רגשות.", desc:"אסף מציע: הציבו מראות קטנות על ציוד ישן בעיר. שמישהו יראה את עצמו לרגע. גם אם העירייה תדרוש להסיר."},
  q_city:{name:"העיר שבתוך הראש", icon:"🏛️", desc:"העירייה מוחקת כל צבע. אבל ככל שאתה נלחם בהם, אתה שומע שגם קול פנימי אומר את אותם המשפטים. מי באמת מוחק אותך?"},
  q_gym:{name:"חדר הכושר של שקד", icon:"💪", cat:"art", hint:"אין שם מראות. בכוונה.", desc:"שקד, עובד עירייה מוזר ומהטובים, פתח חדר כושר סודי במרתף. לא לשרירים — למקום שבו מתאמנים על להיות נוכח, על לא לברוח מהפחד. לך והרם את המשקל שכתוב עליו 'מה יגידו'."},
};

/* ---- דיאלוגים ---- */
/* step: {s,t} | {ch:[{t,go,fn}]} | {fn:()=>{}} | {lbl:"x"} | {end:fn} */
const DIALOGS = {

d_opening:[
  {s:"n", t:"העיר. עיר של פליז וקיטור, שגלגלי השיניים שלה מסתובבים גם כשאף אחד לא מסתכל."},
  {s:"n", t:"פעם היה בה צבע. בשבועות האחרונים הוא מתחיל להיעלם — מורל דוהה פה, קיר מולבן שם. ואף אחד לא זוכר למה זה מפריע."},
  {s:"eilam", t:"...והבוקר זה הגיע עד הסמטה שלי."},
  {s:"eilam", t:"מישהו מוחק את הקיר הגדול. את הציור שלי. ואני עומד פה ומרגיש שמוחקים גם משהו אחר."},
  {s:"eilam", t:"טוב. די. הולך לצייר את זה בחזרה — לפני שאני מספיק לפחד."},
  {end:()=>{ qStart("main"); }}],

d_pablo_join:[
  {s:"pablo", t:"סוף סוף התעוררת. אני מתאפק לא להעיר אותך כבר... שלוש דקות. גבורה מצדי."},
  {s:"eilam", t:"פיץ, מישהו מוחק את הקיר."},
  {s:"pablo", t:"אני יודע. ניסיתי לעצור אותו בעצמי, אבל החלטתי אסטרטגית לחכות לך. זה נקרא 'עבודת צוות'."},
  {ch:[
    {t:"\"בוא. נעצור אותו ביחד.\"", go:"join"},
    {t:"\"אסטרטגית, אה?\"", go:"strat"}]},
  {lbl:"strat"},
  {s:"pablo", t:"כן. המילה השנייה הכי יפה בשפה, אחרי 'ארוחה'. עכשיו קדימה — הקיר לא יציל את עצמו."},
  {lbl:"join"},
  {s:"n", t:"🐈 פיץ הצטרף לקבוצה!"},
  {end:()=>{ joinParty("pablo"); autosave(); }}],

d_dan_join:[
  {s:"dan", t:"היי. שמעתי שמישהו החליט להילחם בקיר לבד מהבוקר."},
  {s:"eilam", t:"רון. הם מוחקים את הכל. את הציור שלי."},
  {s:"dan", t:"אני יודע. ראיתי. וגם ראיתי את הפרצוף שאתה עושה כשאתה מתחיל להאמין שזה אומר עליך משהו."},
  {s:"dan", t:"אז בוא נסכם: אתה מצייר, הם מוחקים, אתה מצייר שוב. ואני איתך בכל סיבוב. זה לא ויכוח."},
  {ch:[
    {t:"\"תמיד אתה יודע מה להגיד.\"", go:"soft"},
    {t:"\"קצת דרמטי, לא?\"", go:"drama"}]},
  {lbl:"drama"},
  {s:"dan", t:"אני? דרמטי? אני מודע לזה, וזה מה שהופך את זה למקסים. עכשיו תנשום, וקדימה."},
  {go:"join"},
  {lbl:"soft"},
  {s:"dan", t:"לא תמיד. אבל בשבילך אני משתדל. תנשום רגע — ואז נלך."},
  {lbl:"join"},
  {s:"n", t:"❤️ רון הצטרף לקבוצה!"},
  {end:()=>{ joinParty("dan"); flag("bond_dan_start"); grantGear("ring_dan"); autosave(); }}],

d_dan_chat:[
  {s:"dan", t:"תראה אותך. ניצחת בירוקרטיה. זה כמעט רומנטי.", cond:()=>hasFlag("met_inspector")},
  {s:"dan", t:"אתה יודע שאתה לא חייב להוכיח כלום, נכון? אתה כבר פה. זה כבר משהו."},
  {ch:[
    {t:"\"אני יודע.\"", go:"a"},
    {t:"\"עדיין קשה לי להאמין בזה.\"", go:"b"}]},
  {lbl:"b"},
  {s:"dan", t:"זה בסדר. תאמין לי במקומך עד שתצליח בעצמך. יש לי מספיק אמונה לשנינו."},
  {go:"end"},
  {lbl:"a"},
  {s:"dan", t:"יופי. עכשיו לך תעשה משהו ממש לא מאושר. אני אוהב אותך הכי כשאתה בלתי מאושר רשמית."},
  {lbl:"end"},
  {end:()=>{ if(!hasFlag("ach_dan_love")){ flag("ach_dan_love"); award("dan_love"); } }}],

d_andy_join:[
  {s:"andy", t:"שלום, אורי. שב, אם בא לך. או אל תשב. גם עמידה זה מידע."},
  {s:"eilam", t:"אסף. אני באמצע משהו. העיר מוחקת את העבודות שלי."},
  {s:"andy", t:"מעניין. שמת עיניים בכל העיר — מתי בפעם האחרונה הסכמת שמישהו יראה אותך?"},
  {s:"eilam", t:"...זו שאלה או מלכודת?"},
  {s:"andy", t:"כן. שתיהן. בוא איתי — אני לא נותן תשובות, אבל אני טוב בלשאול את הדברים שנתקעים לך בגרון."},
  {s:"n", t:"🧠 אסף הצטרף לקבוצה!"},
  {s:"andy", t:"ורעיון קטן לדרך: קח כמה חתיכות מראה. תניח אותן על ציוד ישן בעיר. שאנשים יראו את עצמם לרגע — כולל אתה."},
  {s:"n", t:"📓 משימה חדשה: השתקפות על הברזל"},
  {end:()=>{ joinParty("andy"); qStart("q_mirrors"); grantGear("notebook_andy"); grantGear("mirror_glue"); if(typeof addItem==="function"){addItem("mirror_shard",4);} autosave(); }}],

d_andy_chat:[
  {s:"andy", t:"החרדה שלך היא לא אויב. היא שומר שפעם הציל אותך, ופשוט לא שם לב שהמלחמה נגמרה."},
  {ch:[
    {t:"\"אז מה עושים איתה?\"", go:"a"},
    {t:"\"קל לך להגיד.\"", go:"b"}]},
  {lbl:"b"},
  {s:"andy", t:"קל? לא. אבל אני לא צריך שזה יהיה קל. אני צריך שזה יהיה שלך."},
  {go:"end"},
  {lbl:"a"},
  {s:"andy", t:"מתחילים בלהודות שהיא שם. לא נלחמים בה. מקשיבים לה, ואז ממשיכים לצייר בכל זאת."},
  {lbl:"end"},
  {end:()=>{}}],

/* ===== חברים ומשפחה ===== */
d_adi_eyes:[
  {s:"adi", t:"אז ראיתי שהעירייה מוחקת לך את הקיר. וראיתי שאתה כבר מתחיל לספר לעצמך סיפור על מה זה אומר עליך."},
  {s:"eilam", t:"אני לא—"},
  {s:"adi", t:"אתה כן. אני מכירה אותך. אז בוא נעשה משהו במקום להתכווץ: נזכיר לעיר שמסתכלים עליה בחזרה."},
  {s:"adi", t:"תדביק עיניים מצוירות ברחבי העיר. על פחים, ארונות חשמל, דלתות ישנות. שכל פינה שקטה תדע שרואים אותה."},
  {ch:[
    {t:"\"בוא נעשה את זה.\"", go:"go"},
    {t:"\"למה דווקא עיניים?\"", go:"why"}]},
  {lbl:"why"},
  {s:"adi", t:"כי אתה טוב בלראות אחרים. אולי אם תפזר מספיק עיניים, תתחיל להאמין שגם מותר לראות אותך."},
  {lbl:"go"},
  {s:"n", t:"📓 משימה חדשה: העיר מסתכלת בחזרה"},
  {s:"adi", t:"קח מדבקות וטוש ורוד. תתחיל מהסמטה. ואם פקח מציק — תזכור שאתה מהיר יותר ממנו."},
  {end:()=>{ flag("q_eyes_started"); qStart("q_eyes"); grantGear("stencil_eye"); grantGear("photo_adi"); if(typeof addItem==="function"){addItem("eye_stickers",5); addItem("pink_marker");} }}],

d_adi_chat:[
  {s:"adi", t:"נו? כמה עיניים כבר הדבקת? ואל תגיד לי 'עוד לא, כי חשבתי על זה יותר מדי'."},
  {ch:[
    {t:"\"עובד על זה.\"", go:"a"},
    {t:"\"חשבתי על זה יותר מדי.\"", go:"b"}]},
  {lbl:"b"},
  {s:"adi", t:"ידעתי. תפסיק לתכנן ותתחיל להדביק. הפחד שלך מאוד יצירתי, אבל הוא לא צריך עוד במה."},
  {go:"end"},
  {lbl:"a"},
  {s:"adi", t:"יופי. אתה יודע שאתה לא חייב להפוך כל פחד לפרויקט אמנותי, נכון? למרות שזה יוצא לך יפה."},
  {lbl:"end"},
  {end:()=>{}}],

d_ariela_chat:[
  {s:"ariela", t:"יש רגעים שהעיר נראית עייפה מאיתנו. כאילו היא מוותרת. ואז מישהו מצייר משהו קטן, והיא נזכרת לנשום."},
  {s:"eilam", t:"את תמיד מדברת על העיר כאילו היא אדם."},
  {s:"ariela", t:"כי היא כן. וגם אתה חלק ממנה. אז כשאתה מוחק את עצמך — גם היא מאבדת פינה. תזכור את זה בפעם הבאה שתרצה להיעלם."},
  {end:()=>{ flag("met_ariela"); }}],

d_shosh_chat:[
  {s:"shosh", t:"אתה! הצייר! תגיד לי בכנות — הפח בפינה, זה שיש עליו עין... הוא מסתכל עליי? כי אני מרגישה שהוא מסתכל עליי."},
  {ch:[
    {t:"\"זה רק ציור, דליה.\"", go:"a"},
    {t:"\"אולי הוא פשוט מעריץ אותך.\"", go:"b"}]},
  {lbl:"a"},
  {s:"shosh", t:"'רק ציור'. אמרת. טוב. אבל אם הוא ימצמץ — אתה הראשון שאני מתקשרת אליו. אחרי אלה."},
  {go:"end"},
  {lbl:"b"},
  {s:"shosh", t:"...טוב, זה בהחלט אפשרי. יש לי פנים שקל להעריץ. אלה! שמעת מה הוא אמר?"},
  {lbl:"end"},
  {s:"shirley", t:"שמעתי, אמא. שמעתי הכל. תמיד.", cond:()=>true},
  {end:()=>{ flag("met_shosh"); flag("met_shirley"); }}],

d_rafi_chat:[
  {s:"rafi", t:"אני רגוע. אני מאוד רגוע. פשוט למה יש השתקפות שלי על מכונת הקיטור באמצע הרחוב? מי שם את זה שם?"},
  {ch:[
    {t:"\"אולי כדאי שתראה את עצמך לרגע.\"", go:"a"},
    {t:"\"אני. אני שמתי את זה.\"", go:"b"}]},
  {lbl:"b"},
  {s:"rafi", t:"...למה? לא, אל תענה. אני רגוע. אני פשוט רגוע בקול רם. אבל הפרצוף שלי במכונה זה הרבה."},
  {go:"end"},
  {lbl:"a"},
  {s:"rafi", t:"לראות את עצמי? עכשיו? באמצע יום? יש גבול לכמה קרבה עצמית אדם צריך לפני קפה."},
  {lbl:"end"},
  {end:()=>{ flag("met_rafi"); }}],

d_chen_chat:[
  {s:"chen", t:"סליחה. סליחה רגע. מי אישר להדביק עין על הפח ליד הבית של אמא בלי לתאם עם המשפחה? זה אירוע. זה לגמרי אירוע."},
  {s:"eilam", t:"זו... מדבקה, סיון."},
  {s:"chen", t:"'מדבקה'. אתה יודע מה עוד התחיל כמדבקה? הכל. הכל התחיל כמדבקה. אני פותחת קבוצה משפחתית על זה."},
  {end:()=>{ flag("met_chen"); }}],

d_hanan_chat:[
  {s:"hanan", t:"אתה זה שמצייר את העיניים?"},
  {s:"eilam", t:"כן."},
  {s:"hanan", t:"יפה. אני לא מבין את זה, אבל זה יפה. אם כולם בסדר — אני יושב."},
  {s:"n", t:"בועז מתיישב. הוא נראה שקט יותר מכל שאר העיר."},
  {end:()=>{ flag("met_hanan"); }}],

d_piris_chat:[
  {s:"piris", t:"בוא הנה, ילד. העין הזאת שציירת... אני מכירה אותה. או שהיא מכירה אותי. אחד מאיתנו בטוח זוכר."},
  {s:"eilam", t:"ציירתי אותה רק אתמול."},
  {s:"piris", t:"אתמול, לפני שמונים שנה. אותו דבר, בעיר הזאת. הכל חוזר. גם אתה תחזור."},
  {s:"piris", t:"רק אל תפסיק לצייר. כשמפסיקים לצייר — מתחילים לשכוח. ואני... אני כבר שכחתי מספיק."},
  {s:"n", t:"רגע של שקט. ואז היא מחייכת אליך כאילו אתה מישהו אחר שהיא אהבה פעם."},
  {end:()=>{ flag("met_piris"); if(!hasFlag("piris_gift")){ flag("piris_gift"); crystals(5); } }}],

d_pablo_chat:[
  {s:"pablo", t:"רק שתדע: כשיכתבו על ההרפתקה הזאת, אני דורש שער נפרד. אולי אלבום."},
  {s:"eilam", t:"נראה קודם שנשרוד את הפרק הראשון."},
  {s:"pablo", t:"'נשרוד'. פסימי. אני מעדיף 'נבריק'. עכשיו לך תעשה משהו, אני שומר על הכיסא."}],

/* ═══════════════════════════════════════════════════════════
   תוכן חדש (v0.12.14) — שיחות שנייה ורגעים נוספים.
   כל דמות "זוכרת" שכבר דיברתם, ונותנת שכבה חדשה.
   ═══════════════════════════════════════════════════════════ */

d_dan_chat2:[
  {s:"dan", t:"שוב אתה. יופי. התחלתי לדאוג שתלך להילחם במשהו בלי להגיד לי שלום."},
  {ch:[
    {t:"\"אני תמיד חוזר אליך.\"", go:"a"},
    {t:"\"מישהו צריך לשמור עליי מעצמי.\"", go:"b"}]},
  {lbl:"b"},
  {s:"dan", t:"נכון. וזה תפקיד במשרה מלאה, בלי חופשות. אבל אתה שווה כל תוספת שעות."},
  {go:"end"},
  {lbl:"a"},
  {s:"dan", t:"אני יודע. זה הדבר האחד שאני אף פעם לא מפחד ממנו. שאתה תחזור — זה כבר לא שאלה."},
  {lbl:"end"},
  {s:"dan", t:"עכשיו לך. תצייר משהו שיעצבן את העירייה. אני אהיה פה כשתסיים, עם קפה ועם 'אמרתי לך'."},
  {end:()=>{ if(!hasFlag("dan_chat2_done")) flag("dan_chat2_done"); }}],

d_pablo_chat2:[
  {s:"pablo", t:"שאלה חשובה: אם אני מנצח בקרב ואף חתול אחר לא רואה — האם באמת ניצחתי?"},
  {ch:[
    {t:"\"כן, פיץ. בהחלט.\"", go:"a"},
    {t:"\"אני ראיתי. זה נחשב?\"", go:"b"}]},
  {lbl:"b"},
  {s:"pablo", t:"אתה? אתה כמעט משפחה, אז זה נחשב חצי. אבל אני צריך קהל אמיתי. תביא את רון. הוא מריע יפה."},
  {go:"end"},
  {lbl:"a"},
  {s:"pablo", t:"תשובה נכונה. אתה לומד. עוד מעט אני אצטרך פחות לתקן אותך, וזה יהיה עצוב מאוד בשבילי."},
  {lbl:"end"},
  {end:()=>{ flag("pablo_chat2_done"); }}],

d_adi_chat2:[
  {s:"adi", t:"היי. עצור רגע. לא בשביל משימה. סתם, כי אתה נראה כאילו לא נשמת מאז אתמול."},
  {s:"eilam", t:"אני בסדר. פשוט הרבה לצייר, הרבה למחוק, הרבה—"},
  {s:"adi", t:"אתה לא חייב להפוך כל פחד לפרויקט אמנותי. אני יודעת שזה יוצא לך יפה. אבל לפעמים פחד זה סתם פחד, ומותר פשוט לשבת איתו."},
  {ch:[
    {t:"\"קשה לי לשבת בשקט.\"", go:"a"},
    {t:"\"תשבי איתי רגע?\"", go:"b"}]},
  {lbl:"b"},
  {s:"adi", t:"בשמחה. אני מביאה את השמש, אתה מביא את הדרמה. כמו תמיד."},
  {s:"n", t:"אתם יושבים רגע בלי לומר כלום. זה עוזר יותר מכל משימה."},
  {go:"end"},
  {lbl:"a"},
  {s:"adi", t:"אני יודעת. אז נתחיל בקטן — נשימה אחת. אני סופרת, אתה נושם. שתיים... שלוש... הנה. עוד רגע אחד שלא נמחק."},
  {lbl:"end"},
  {end:()=>{ flag("adi_chat2_done"); if(!hasFlag("adi_gift")){ flag("adi_gift"); if(typeof crystals==="function") crystals(4); } }}],

d_ariela_chat2:[
  {s:"ariela", t:"אתה יודע מה יפה בעיניים שציירת? אנשים התחילו להסתכל אחד על השני שוב. בתור, בתחנה. כאילו מישהו הזכיר להם שהם לא לבד."},
  {s:"eilam", t:"ציירתי עיניים על פחים. זה הכל."},
  {s:"ariela", t:"לא. נתת לעיר תזכורת שמסתכלים עליה — וזה אומר שאכפת. יש הבדל בין להיות נראה לבין להיות נשפט. אתה מלמד אותם את הראשון."},
  {s:"n", t:"היא מחייכת. משהו ברחוב מרגיש רך יותר לרגע."},
  {end:()=>{ flag("ariela_chat2_done"); }}],

d_shirley_chat:[
  {s:"shirley", t:"תגיד. אתה זה שהתחיל את כל עניין הפחים והעיניים והדרמה המשפחתית?"},
  {ch:[
    {t:"\"...אולי.\"", go:"a"},
    {t:"\"אני מצטער.\"", go:"b"}]},
  {lbl:"b"},
  {s:"shirley", t:"אל תצטער. אמא לא דיברה על שום דבר אחר שלושה ימים. זה הכי מאושרת שראיתי אותה. אז תמשיך. רק... תזהיר אותי לפני האירוע הבא."},
  {go:"end"},
  {lbl:"a"},
  {s:"shirley", t:"'אולי'. אני מכירה את ה'אולי' הזה. זה ה'אולי' של מישהו שגאה במה שעשה אבל מפחד להגיד. זה בסדר. אני גאה במקומך עד שתוכל."},
  {lbl:"end"},
  {s:"shirley", t:"אני רק רוצה משמרת אחת בלי שמישהו יתווכח עם פח. אבל אם זה הפח שלך — אני מרשה."},
  {end:()=>{ flag("met_shirley"); flag("shirley_chat_done"); }}],

d_hanan_chat2:[
  {s:"hanan", t:"עדיין מצייר עיניים?"},
  {s:"eilam", t:"עדיין."},
  {s:"hanan", t:"טוב. שיהיה למישהו מה לראות. אני לא מבין הרבה, אבל אני מבין שכשאתה מצייר, כולם קצת פחות עצבניים."},
  {s:"hanan", t:"וזה יותר ממה שאני עושה, ואני יושב פה כל היום."},
  {s:"n", t:"בועז מנהן. משתי מילים שלו אתה מרגיש נראה יותר מכל נאום."},
  {end:()=>{ flag("hanan_chat2_done"); }}],

d_family_together:[
  {s:"shosh", t:"הנה הוא! הצייר! בואו כולם — הוא הגיע!"},
  {s:"chen", t:"אמרתי לכם שזה אירוע. פתחתי קבוצה. יש כבר ארבעים הודעות."},
  {s:"rafi", t:"אני רגוע לגבי זה. רגוע לחלוטין. פשוט בקול רם."},
  {s:"shirley", t:"מישהו רוצה קפה? לא? רק אני? כרגיל."},
  {s:"hanan", t:"אם כולם בסדר — אני יושב."},
  {s:"eilam", t:"אני... לא ידעתי שכולכם פה."},
  {s:"dan", t:"תמיד היינו פה. פשוט לפעמים אתה נעלם לתוך הראש שלך ולא רואה. אז באנו להזכיר."},
  {s:"n", t:"💛 לרגע, העיר שלמה. הצבע חוזר לרחוב הזה מעצמו."},
  {end:()=>{ if(!hasFlag("family_moment")){ flag("family_moment"); if(typeof crystals==="function") crystals(8); if(typeof award==="function") award("family"); } }}],

/* ═══════════════════════════════════════════════════════════
   דמויות חדשות (v0.12.15) — יונתן, גפן, שקד
   ═══════════════════════════════════════════════════════════ */

d_daniel_chat:[
  {s:"daniel", t:"אורי. שמעתי שהעירייה מוחקת לך קירות. בוא נדבר על משהו שהם לא יכולים למחוק."},
  {s:"eilam", t:"אין דבר כזה. הם מוחקים הכל בסוף."},
  {s:"daniel", t:"קיר — כן. עור — לא. מה שאתה חורט על אדם, הוא נושא איתו לכל מקום. אין להם טופס בשביל זה."},
  {ch:[
    {t:"\"אף פעם לא חשבתי על זה ככה.\"", go:"a"},
    {t:"\"זה כואב, לא?\"", go:"b"}]},
  {lbl:"b"},
  {s:"daniel", t:"קצת. אבל הדברים שחשוב לזכור — כדאי שיכאבו טיפה כשמסמנים אותם. אחרת שוכחים שהם היו שם."},
  {go:"end"},
  {lbl:"a"},
  {s:"daniel", t:"רוב האנשים לא. הם מציירים על העולם. אתה — תתחיל לחשוב מה מספיק חשוב כדי לחרוט. זה ישנה לך את היד."},
  {lbl:"end"},
  {s:"daniel", t:"וכשתהיה מוכן — יש לי מחט ורעיון. משהו קטן, שלך, שאף מחלקת מחיקה לא תיגע בו לעולם."},
  {end:()=>{ flag("met_daniel"); if(!hasFlag("daniel_gift")){ flag("daniel_gift"); if(typeof crystals==="function") crystals(5); } }}],

d_daniel_chat2:[
  {s:"daniel", t:"היד שלך רגועה יותר היום. אני רואה את זה. אתה מצייר פחות מפחד ויותר מבחירה."},
  {s:"eilam", t:"אולי. עדיין קשה לי להאמין שמשהו יישאר."},
  {s:"daniel", t:"אז תסתכל על מה שכבר נשאר. אני. רון. כל האנשים שלא הלכו לשום מקום. הם לא ציור על קיר — הם קעקוע. קבועים."},
  {s:"n", t:"רגע של שקט. אתה מרגיש את המילה 'קבוע' מתיישבת איפשהו עמוק."},
  {end:()=>{ flag("daniel_chat2_done"); }}],

d_orot_chat:[
  {s:"orot", t:"אורי! בדיוק דיברנו עליך. תסתכל על הכיכר הזאת — אנחנו תכננו אותה, אבל היא הרגישה מתה עד שהתחלת לצייר עליה."},
  {s:"eilam", t:"אתם בניתם אותה. אני רק... הוספתי צבע."},
  {s:"orot", t:"'רק צבע'. אתה יודע כמה שנים לומדים איך גורמים לאנשים להרגיש משהו במקום? אתה עושה את זה עם מברשת. אנחנו בונים את השלד — אתה נותן לו נשמה."},
  {ch:[
    {t:"\"אז אנחנו צוות?\"", go:"a"},
    {t:"\"תמיד רציתי לבנות, לא רק לצייר.\"", go:"b"}]},
  {lbl:"b"},
  {s:"orot", t:"אז בוא נלמד אותך. קו ישר זו לא בגידה ברגש — זו תשתית שמחזיקה אותו. הרבה יופי מתחיל במדידה מדויקת."},
  {go:"end"},
  {lbl:"a"},
  {s:"orot", t:"תמיד היינו. אתה מצייר על מה שאנחנו בונים, אנחנו בונים סביב מה שאתה מצייר. ככה נהיה מקום שאנשים רוצים להיות בו."},
  {lbl:"end"},
  {s:"n", t:"📐 גפן מראים לך את התוכניות. פתאום העיר נראית כמו משהו שאפשר לתקן, לא רק להילחם בו."},
  {end:()=>{ flag("met_orot"); if(!hasFlag("orot_gift")){ flag("orot_gift"); if(typeof crystals==="function") crystals(5); } }}],

d_orot_chat2:[
  {s:"orot", t:"רעיון: מה אם נתכנן קיר במיוחד בשבילך? מבנה עם משטח ענק, מואר, שאי אפשר להתעלם ממנו. אמנות שהיא גם ארכיטקטורה."},
  {s:"eilam", t:"והעירייה?"},
  {s:"orot", t:"קיר מאושר בהיתר בנייה זה קיר שהם לא יכולים למחוק. נהפוך את הבירוקרטיה שלהם לנשק שלך. יופי, לא?"},
  {s:"n", t:"אתה מחייך. לראשונה, המערכת מרגישה כמו משהו שאפשר לכופף, לא רק לספוג."},
  {end:()=>{ flag("orot_chat2_done"); }}],

/* ═══════════════════════════════════════════════════════════
   שקד — עובד עירייה מוזר (מהטובים) + משימת חדר הכושר
   ═══════════════════════════════════════════════════════════ */

d_liron_meet:[
  {s:"liron", t:"אתה הצייר. יופי. חיכיתי. לא במובן מפחיד. במובן... טוב, קצת מפחיד. אבל ידידותי."},
  {s:"eilam", t:"אתה מהעירייה. התג."},
  {s:"liron", t:"כן. מחלקת אישורים. אבל תקשיב — יש לי סוד. אני קורא כל בקשה למחוק אמנות, וחלק מהן... פשוט נופלות לי מהשולחן. שוב ושוב. אני מאוד מגושם. באופן אסטרטגי."},
  {ch:[
    {t:"\"אתה עוזר לי?\"", go:"a"},
    {t:"\"למה שעובד עירייה יעזור לי?\"", go:"b"}]},
  {lbl:"b"},
  {s:"liron", t:"כי גם אני פעם ציירתי. על מחברת. ואז מישהו אמר לי שזה 'לא מקצועי', והפסקתי, ונהייתי זה שחותם על טפסים. אני לא רוצה שזה יקרה לך."},
  {go:"gym"},
  {lbl:"a"},
  {s:"liron", t:"אני עוזר לך. בשקט. מתחת לרדאר. אני מוזר, אני יודע — אבל מוזר זה בסדר. מוזר זה מה שנשאר כשמפסיקים לפחד ממה שיגידו."},
  {lbl:"gym"},
  {s:"liron", t:"תשמע, יש לי מקום. חדר כושר ישן בקומת המרתף של העירייה, שאף אחד לא משתמש בו. חשבתי — אולי נהפוך אותו למקום שבו מתאמנים על משהו אחר."},
  {s:"eilam", t:"על מה מתאמנים שם?"},
  {s:"liron", t:"על להיות נוכח. על לא לברוח. כל פעם שאתה נלחם בפחד במקום לצייר אותו מהראש — השריר הזה מתחזק. בוא נאמן אותו בכוונה."},
  {s:"n", t:"📓 משימה חדשה: חדר הכושר של שקד"},
  {end:()=>{ flag("met_liron"); if(typeof qStart==="function") qStart("q_gym"); }}],

d_liron_gym:[
  {s:"liron", t:"ברוך הבא לחדר הכושר. הוא מכוער, מריח כמו טפסים ישנים, ואין בו מראות — כי כאן לא מסתכלים על איך אתה נראה, אלא על כמה זמן אתה מסוגל להישאר."},
  {ch:[
    {t:"\"מה עושים?\"", go:"do"},
    {t:"\"אין מראות בכוונה?\"", go:"mir"}]},
  {lbl:"mir"},
  {s:"liron", t:"בכוונה. מראות זה מה שאסף נותן. פה זה ההפך — לא לראות את עצמך, פשוט להיות. בלי לשפוט. בלי קהל. רק אתה והמשקל."},
  {go:"do"},
  {lbl:"do"},
  {s:"liron", t:"תרים את המשקל שכתוב עליו 'מה יגידו'. הוא כבד רק כי החזקת אותו על הגב שנים. פה אנחנו לומדים להניח אותו — ולהרים אותו רק כשבוחרים."},
  {s:"eilam", t:"...זה כבד באמת."},
  {s:"liron", t:"אני יודע. אבל תראה — הרמת אותו. ועכשיו אתה מחליט מתי להניח. זה כל האימון. לא להיות בלי פחד — להיות זה שמחזיק בו, ולא הפוך."},
  {s:"n", t:"💪 אורי מניח את המשקל. משהו בכתפיים משתחרר. הצבע חוזר קצת חזק יותר."},
  {end:()=>{ if(!hasFlag("gym_done")){ flag("gym_done"); if(typeof qDone==="function") qDone("q_gym"); if(typeof crystals==="function") crystals(6); if(typeof award==="function") award("gym"); } }}],

d_liron_chat:[
  {s:"liron", t:"עוד טופס נפל לי מהשולחן היום. עצוב מאוד. בקשה למחוק עין שציירת ליד התחנה. אופס. איפה היא? אין לי מושג. כזה מגושם."},
  {s:"eilam", t:"תודה, שקד."},
  {s:"liron", t:"אל תודה לי. אני סתם עובד עירייה מוזר שמאבד מסמכים. במקרה. בדיוק את המסמכים הנכונים. כל יום. במשך חודשים."},
  {s:"n", t:"הוא קורץ. או שנכנס לו משהו לעין. עם שקד אף פעם אי אפשר לדעת."},
  {end:()=>{ flag("liron_chat_done"); }}],






d_inspector:[
  {s:"inspector", t:"רגע. עצור. יש לך אישור לעין הזאת שהדבקת על הפח?"},
  {s:"eilam", t:"אישור? זו מדבקה."},
  {s:"inspector", t:"מדבקה ללא אישור היא לכלוך עם ביטחון עצמי. הפח לא ביקש להיראות. אף אחד פה לא ביקש להיראות."},
  {s:"dan", t:"וגם אף אחד לא ביקש ממך לדבר ככה בבוקר. נו באמת.", cond:()=>inParty("dan")},
  {ch:[
    {t:"\"אתה שומע איך אתה נשמע?\"", go:"talk"},
    {t:"\"אני לא מבקש אישור בשביל להתקיים.\"", go:"fight"}]},
  {lbl:"talk"},
  {s:"inspector", t:"אני נשמע... כמו מישהו שמפחד שאם יראו אותו, ישפטו אותו. אז עדיף למחוק את כולם קודם."},
  {s:"eilam", t:"...זה בדיוק מה שאני אומר לעצמי כל בוקר."},
  {s:"n", t:"רגע של הכרה. הפקח משפיל מבט. אולי הוא לא כזה שונה ממך."},
  {fn:()=>{ flag("inspector_talked"); crystals(4); }},
  {end:()=>{ flag("met_inspector"); }},
  {lbl:"fight"},
  {s:"n", t:"הפקח שולף פנקס קנסות בגודל מוגזם. קרב!"},
  {end:()=>{ flag("met_inspector"); if(typeof completeEncounter==="function") completeEncounter("inspector_first", {xp:25, reason:"ניצחת את פקח חותם"}); battle([mob("clerk"),mob("censor")],{scene:"alley"}); }}],


d_malbin_intro:[
  {s:"n", t:"מול הקיר עומדת דמות בלי פנים. רולר ענק. מעיל מטפטף סיד. חצי מהמורל של אורי כבר לבן."},
  {s:"eilam", t:"היי! זה הקיר שלי!"},
  {s:"eraser", t:"אין פה קיר. יש משטח. משטח לא ביקש להיות מעניין."},
  {s:"eilam", t:"מי אתה בכלל?"},
  {s:"eraser", t:"מחלקת המחיקה. אנחנו לא נגד צבע. אנחנו פשוט מעדיפים אותו בלי משמעות."},
  {s:"n", t:"ולרגע — אורי לא בטוח אם הקול הזה בא מהדמות שמולו, או ממקום מוכר בתוך הראש שלו."},
  {s:"pablo", t:"אני מכיר את המבט הזה שלך. טוב. נלחמים. ואם משהו כבד נופל תוך כדי — זה בכוונה, וזה מגניב.", cond:()=>inParty("pablo")},
  {end:()=>{ startBossWithPartySelect("malbin",{scene:"alley"}); }}],

d_parade_intro:[
  {s:"n", t:"בכיכר: תזמורת מכנית מנגנת מארש צוהל. בובות רוקדות. מסכות מחייכות. אף אחד לא מפסיק. אף אחד לא *יכול* להפסיק."},
  {s:"latifa", t:"תקשיבו מתחת למוזיקה.", cond:()=>inParty("latifa")},
  {s:"n", t:"מתחת לתרועות — נשמע בכי. עמוק, מכני, עייף מאוד."},
  {ch:[
    {t:"להתקרב אל הבמה", go:"go"},
    {t:"לסגת בינתיים", fn:()=>{}, end:true}]},
  {lbl:"go"},
  {s:"n", t:"המצעד מבחין בכם. המוזיקה עולה לווליום מאיים. אתם מוזמנים — לרקוד או להיעלם."},
  {end:()=>{ qStart("q_parade"); startBossWithPartySelect("parade",{scene:"market"}); }}],

d_latifa_join:[
  {s:"n", t:"על גג הדוכן יושבת חתולה שחורה ומביטה בכם. יש תחושה שהיא יושבת שם מאז שהשוק קיים."},
  {s:"latifa", t:"אתה הצייר מהסמטה. זה שמצייר עיניים."},
  {s:"eilam", t:"...את מדברת."},
  {s:"latifa", t:"כולם מדברים. אני פשוט בוחרת מתי. העיר מאבדת זיכרונות, צייר. אני יודעת איפה הם הולכים לאיבוד — ואתה תצטרך אותי."},
  {ch:[
    {t:"\"אז בואי איתנו.\"", go:"j"},
    {t:"\"למה שתעזרי לנו?\"", go:"why"}]},
  {lbl:"why"},
  {s:"latifa", t:"כי מישהו צריך לוודא שלא תהרסו הכול. וכי הזיכרונות של העיר הזאת... חלקם שלי."},
  {lbl:"j"},
  {s:"n", t:"🐈‍⬛ ניקס הצטרפה לקבוצה!"},
  {end:()=>{ joinParty("latifa"); autosave(); }}],

d_latifa_chat:[
  {s:"latifa", t:"פיץ שוב סיפר לך שהוא ניצח לבד את הקרב הקודם?"},
  {s:"pablo", t:"עובדות זה לא סיפור, ניקס.", cond:()=>inParty("pablo")},
  {s:"latifa", t:"אכן."}],

d_yechiel_join:[
  {s:"n", t:"ליד הארכיון מוטל רובוט מוזנח, ממלמל חרוזים לעצמו. על החזה שלו לוחית: זמיר-7, יחידת שירה, דגם שהופסק."},
  {s:"yechiel", t:"הו, עוברי אורח! שימו לב, שימו קשב — / גלגל שיניי נתקע, וגם קצת... העצב."},
  {s:"eilam", t:"רגע, אני יכול לעזור. סמל גלגל שיניים, קטן, כאן—"},
  {s:"n", t:"אורי מצייר על המפרק התפוס. משהו מקרקש, משתחרר, ומתחיל לזמזם מנגינה צולעת."},
  {s:"yechiel", t:"נס! פלא! שיר חדש נולד לי בקרביים! מעתה אצעד אחריך אל קצווי... הברזים! (עוד אשפר את החרוז.)"},
  {s:"n", t:"🤖 זמיר-7 הצטרף לקבוצה!"},
  {end:()=>{ joinParty("yechiel"); autosave(); }}],

d_yechiel_chat:[
  {s:"yechiel", t:"חיברתי אודה לרגל היום: 'הו יום, אתה עגול כמו... יום.' עבודה בתהליך."},
  {s:"eilam", t:"אל תשנה כלום."}],

d_nora_join:[
  {s:"n", t:"אישה עם משקפי מגן תלויה מדופן ספינת אוויר שבורה, מבריגה משהו בזעם שיטתי."},
  {s:"nora", t:"אם באתם לגנוב חלקים — הברגתי הכול חזק מדי בכוונה. אם באתם לעזור — תחזיקו את זה. חזק."},
  {s:"eilam", t:"אנחנו מנסים להגיע לקן הגדול. הציפור—"},
  {s:"nora", t:"המלך? הכנפיים שלו גמורות. מפרק ימני תפוס, כבל שמאלי קרוע. אני יודעת לתקן — אבל לא כשמשהו בגודל של בניין מנסה לנקר אותי."},
  {ch:[
    {t:"\"אנחנו נחפה עלייך. בואי איתנו.\"", go:"j"},
    {t:"\"למה בכלל אכפת לך ממנו?\"", go:"why"}]},
  {lbl:"why"},
  {s:"nora", t:"...כי דברים שנבנו לעוף לא אמורים לשמור על כלובים. זה בזבוז הנדסי. וזה עצוב. בסדר? זה גם עצוב."},
  {lbl:"j"},
  {s:"n", t:"🔧 תמר הצטרפה לקבוצה!"},
  {end:()=>{ joinParty("nora"); qStart("q_bird"); autosave(); }}],

d_nora_chat:[
  {s:"nora", t:"בדקתי את המברשת שלך. יעילות אנרגטית מזעזעת. אבל... הפלט יפה. שיהיה."}],

d_miko_join:[
  {s:"n", t:"בין הצינורות מציצה ילדה. היא לא נראית מפוחדת — היא נראית כמו מישהי שמקשיבה למשהו שאתם לא שומעים."},
  {s:"miko", t:"אתם רועשים. בפנים, מתכוונת. במיוחד אתה, צייר. יש לך המון צבעים בפנים והם רבים."},
  {s:"eilam", t:"...זה תיאור מדויק להדאיג."},
  {s:"miko", t:"המכונה הגדולה לוקחת לאנשים את הרעש הפנימי. הם חושבים שזה נעים. אבל בלי הרעש, אין גם... כלום. אני זוכרת איך זה כלום. לא רוצה לחזור."},
  {ch:[
    {t:"\"תישארי איתנו. יחד נעצור את זה.\"", go:"j"},
    {t:"\"את לבד כאן?\"", go:"alone"}]},
  {lbl:"alone"},
  {s:"miko", t:"עכשיו כבר לא.", },
  {lbl:"j"},
  {s:"n", t:"🌙 מיקה הצטרפה לקבוצה!"},
  {end:()=>{ joinParty("miko"); qStart("q_mother"); autosave(); }}],

d_miko_chat:[
  {s:"miko", t:"החרדה שלך שרה בלילה. זה בסדר. גם לפחד יש קול יפה, כשלא נותנים לו לנצח על כל התזמורת."}],

d_judge_intro:[
  {s:"n", t:"אולם ענק. במרכז — דמות קפיצים גבוהה שפניה מסכות מסתובבות. עשרות תושבים עומדים בתור, ממתינים להישפט על... להיות עצמם."},
  {s:"n", t:"המסכות מסתובבות אליכם. \"הנאשם הבא: הצייר.\""},
  {s:"eilam", t:"לא נרשמתי לתור."},
  {s:"n", t:"\"כולם בתור. תמיד. מרגע הלידה.\""},
  {end:()=>{ qStart("q_judge"); startBossWithPartySelect("judge",{scene:"clock"}); }}],

d_birdking_intro:[
  {s:"n", t:"הקן הגדול. המלך החלוד מתרומם מולכם — כנפיים שלא נפתחו שנים, ובחזהו כלוב ריק שדלתו פתוחה."},
  {s:"nora", t:"אני רואה את התקלות מכאן. תעסיקו אותו — אני מטפסת."},
  {s:"miko", t:"הוא לא כועס. הוא שומר. יש הבדל.", cond:()=>inParty("miko")},
  {end:()=>{ startBossWithPartySelect("birdking",{scene:"roof"}); }}],

d_mother_intro:[
  {s:"n", t:"אולם המכונות. במרכז — היא: זרועות ערסול ענקיות, פני פורצלן מחייכות, וצינורות שקט שמתפתלים לכל פינה במפעל."},
  {s:"mother_v", t:"אורחים! שבו. שקטו. אדאג לכם. אדאג *במקומכם*."},
  {s:"miko", t:"הצינורות. ארבעה. תנתקו אותם — ואל תתנו לה לחבק אתכם. החיבוקים שלה לא נגמרים."},
  {end:()=>{ startBossWithPartySelect("mother",{scene:"factory"}); }}],

d_leech_intro:[
  {s:"n", t:"מאורה זוהרת-חיוורת. אלפי קונכיות קריסטל ריקות. במרכז — יצור שקוף שרועד כשהוא מבחין בכם."},
  {s:"latifa", t:"זהירות. הוא לא תוקף גוף. הוא לוקח את מה שאתם — היכולות, השמות, הזיכרון. תחזיקו חזק במי שאתם.", cond:()=>inParty("latifa")},
  {s:"n", t:"(חפצי עוגן של חברי הקבוצה — משיחות אישיות — יחזירו יכולות גנובות בקרב.)"},
  {end:()=>{ qStart("q_leech"); startBossWithPartySelect("leech",{scene:"under"}); }}],

d_train_intro:[
  {s:"n", t:"הרציף האסור. רכבת הדממה חולפת שוב ושוב — לעולם לא עוצרת. מבעד לחלונות המכוסים אפשר לראות צלליות של נוסעים שמזמן שכחו לאן רצו."},
  {s:"pablo", t:"תוכנית: קופצים עליה בנסיעה. אני אנחת ברגליים. אתם — תשתדלו.", cond:()=>inParty("pablo")},
  {s:"n", t:"אתם מזנקים אל הקרון האחורי."},
  {end:()=>{ qStart("q_train"); startBossWithPartySelect("train",{scene:"station"}); }}],

d_luna_intro:[
  {s:"n", t:"בין הצמחים מתגלגל כדור דיסקו ענק, מנפץ אור לרסיסים זועמים."},
  {s:"luna_v", t:"באתם לצחוק? באתם להגיד שאני מוגזם?! כולם אמרו! 'מסנוור'! 'יותר מדי'! אז עכשיו — תרקדו או תסתנוורו!"},
  {s:"yechiel", t:"קרב... ריקוד? סוף סוף. נולדתי לזה. (לא נולדתי. יוצרתי. אבל לזה.)", cond:()=>inParty("yechiel")},
  {end:()=>{ qStart("q_luna"); startBossWithPartySelect("luna",{scene:"roof"}); }}],

d_gate_open:[
  {s:"n", t:"ארבעת מנעולי הרגש נפתחים בזה אחר זה. השער העמוק נאנח — ונפתח. מדרגות יורדות אל מתחת ללב המכני."},
  {s:"latifa", t:"מה שמחכה שם למטה יודע עליך הכול, אורי. הוא היה שם כל הזמן.", cond:()=>inParty("latifa")},
  {s:"eilam", t:"אני יודע. הגיע הזמן שנדבר פנים מול פנים."},
  {end:()=>{ flag("gate_open"); unlockDistrict("reservoir"); toast("🌀","מאגר החלומות נפתח במפה!"); autosave(); }}],

d_final_intro:[
  {s:"n", t:"במרכז המאגר עומד מישהו. אותה תספורת. אותם בגדים מוכתמי צבע. רק שכל הצבעים — דהו לאפור."},
  {s:"shadow", t:"סוף סוף. חיכיתי לך כאן מאז שהיינו קטנים."},
  {s:"eilam", t:"אתה זה ש... מוחק את העיר."},
  {s:"shadow", t:"אני זה ששומר עליה. על שנינו. בלי צבע — אין מה לשפוט. בלי ציור — אין מה שייכשל. בלי לב — שום דבר לא נשבר. אני עושה את זה *בשבילך*."},
  {ch:[
    {t:"\"לא ביקשתי ממך.\"", go:"f"},
    {t:"\"...אני יודע שניסית לעזור.\"", go:"f2"}]},
  {lbl:"f2"},
  {s:"shadow", t:"אז תן לי לסיים. תן לי לצבוע הכול באפור אחד, שקט, בטוח."},
  {s:"eilam", t:"שקט זה לא שלווה."},
  {go:"end"},
  {lbl:"f"},
  {s:"shadow", t:"אף פעם לא צריך לבקש ממני. אני תמיד כאן. אני החלק שמגיע ראשון לכל רעיון שלך — ואומר לו לא."},
  {lbl:"end"},
  {s:"dan", t:"רגע. לפני שאתה נלחם בו — תסתכל עליו טוב. זה לא מפלצת. זה אתה בגרסה מפוחדת. ואני מכיר גם את הגרסה הזאת, וגם אותה אני אוהב.", cond:()=>inParty("dan")},
  {s:"andy", t:"אתה לא חייב לנצח אותו, אורי. אתה יכול פשוט להפסיק לפחד ממנו. יש הבדל.", cond:()=>inParty("andy")},
  {s:"eilam", t:"טוב. בואו נעשה את זה. לא כדי למחוק אותו — כדי ללמד אותו לשבת בשקט."},
  {end:()=>{ startBossWithPartySelect("shadow",{scene:"reservoir"}); }}],

/* ---- שיחות אישיות (Bond) ---- */
d_bond_pablo:[
  {s:"pablo", t:"היי. אז... הכיכר. עם המצעד. אני מכיר את זה. את ההצגה."},
  {s:"eilam", t:"אתה? הרי אתה חי על במה."},
  {s:"pablo", t:"בדיוק. חתול רחוב לומד מהר: תהיה משעשע — יאכילו אותך. תהיה דרמטי — יאהבו אותך. תהיה אתה... פחות בטוח."},
  {s:"pablo", t:"אמא שלי — לא הביולוגית, זקנה אחת ליד השוק — הייתה נותנת לי פסטה גם כשלא עשיתי כלום. סתם כי באתי. לקח לי שנים להבין שזה מותר."},
  {s:"eilam", t:"...אז ה-40 אחוז שאתה תמיד דורש—"},
  {s:"pablo", t:"ביטוח, חבר. אם אני דורש קרדיט, אף אחד לא ישאל אם מגיע לי בכלל להיות פה. אבל איתכם... אולי לא צריך ביטוח."},
  {s:"n", t:"🍝 קיבלתם: פסטה של אמא (חפץ עוגן של פיץ). קומבו 'ציד לילה' נפתח!"},
  {end:()=>{ bond("pablo"); }}],

d_bond_latifa:[
  {s:"latifa", t:"העלוקה. רציתי להגיד... כשהצעת לזכור אותה — זה היה נכון."},
  {s:"eilam", t:"נשמע שיש שם סיפור."},
  {s:"latifa", t:"הייתה פעם ילדה בעיר התחתית שהאכילה חתולה שחורה כל ערב. כולם שכחו את הילדה ההיא. חוץ ממני. אני כל הזיכרון שנשאר ממנה."},
  {s:"latifa", t:"זו המשמעות של לזכור, צייר: להיות המקום שבו מישהו ממשיך להתקיים. המטפחת הזאת הייתה שלה. שמור עליה בקרב הבא."},
  {s:"n", t:"🧣 קיבלתם: מטפחת משי ישנה (חפץ עוגן של ניקס). קומבו 'פורטרט' נפתח!"},
  {end:()=>{ bond("latifa"); }}],

d_bond_nora:[
  {s:"nora", t:"הוא עף. בדקתי את זווית ההמראה — לא אופטימלית. הוא עף בכל זאת."},
  {s:"eilam", t:"מפריע לך שזה לא אופטימלי?"},
  {s:"nora", t:"מפריע לי ש... בניתי פעם משהו למישהו. משהו שאמור היה לעוף. לא סיימתי בזמן, והוא הפסיק לחכות. מאז אני מתקנת דברים של אחרים. זה בטוח יותר."},
  {s:"nora", t:"הנה. הבורג הראשון שהברגתי בחיים. סחבתי אותו בכיס עשרים שנה. תחזיק אותו אתה — אצלך הוא עוגן, אצלי הוא משקולת."},
  {s:"n", t:"🔩 קיבלתם: בורג ראשון (חפץ עוגן של תמר). קומבו 'גרפיטי חי' נפתח!"},
  {end:()=>{ bond("nora"); }}],

d_bond_miko:[
  {s:"miko", t:"המכונה הגדולה חיבקה אותי פעם. הכי חזק. כמעט נשארתי שקטה לתמיד."},
  {s:"eilam", t:"איך יצאת?"},
  {s:"miko", t:"חלמתי בקול. זה כל הכישוף שלי, אתה יודע. לחלום כל כך חזק שזה דולף החוצה. האבן הזאת הייתה בכיס שלי אז — היא עוד חמה מהחלום ההוא."},
  {s:"miko", t:"קח אותה. כשתשכח מי אתה — היא זוכרת. אבנים מצוינות בלזכור."},
  {s:"n", t:"🪨 קיבלתם: אבן חלום (עוגן של מיקה). קומבו 'שיר ערש למכונה' ו'יד ביד' נפתחו!"},
  {end:()=>{ bond("miko"); }}],

d_bond_yechiel:[
  {s:"yechiel", t:"הרכבת עצרה. ואני... כתבתי על זה שיר. בלי חרוזים. אני מתנצל מראש על האיכות הרגשית."},
  {s:"eilam", t:"תקריא."},
  {s:"yechiel", t:"\"יוצרו של דגם שבע כתב בדוח: 'כישלון. הרובוט מרגיש יותר משהוא מועיל.' / ואז, בכתב יד, בתחתית: 'אבל אלוהים, איך הוא כותב.'\""},
  {s:"yechiel", t:"זה הדף. הדוח המקורי. סחבתי אותו 200 שנה כהוכחה שאני טעות — עד שקראתי סוף סוף את השורה האחרונה. קח אותו. שירים צריכים קוראים, לא מגירות."},
  {s:"n", t:"📄 קיבלתם: דף השיר הראשון (עוגן של זמיר-7)."},
  {end:()=>{ bond("yechiel"); }}],
};

/* ════════════════════════════════════════════════════════════
   פרק 2 — מבצע חזות אחידה: רקעים, משימות, סצנות, דיאלוגים
   ════════════════════════════════════════════════════════════ */

/* ---------- רקעים לחמשת האזורים ---------- */
Object.assign(BGS, {
  cityhall_low: ()=>bgSVG({sky:["#1c2530","#2a3540"], glow:"#9db4c0", ground:"#22282e",
    buildings:[{x:0,w:44,h:66,c:"#2e3944"},{x:46,w:40,h:66,c:"#28323c"},{x:88,w:44,h:66,c:"#2e3944"},{x:134,w:44,h:66,c:"#28323c"}]}),
  trash_archive: ()=>bgSVG({sky:["#1a1626","#3a2338"], glow:"#7fbf8e", ground:"#241f18",
    buildings:[{x:0,w:30,h:58,c:"#2b2436"},{x:34,w:26,h:48,c:"#332a3e"},{x:120,w:28,h:55,c:"#2b2436"},{x:150,w:28,h:70,c:"#251f30"}]}),
  baryohai: ()=>bgSVG({sky:["#2d2620","#4a3a28"], glow:"#c9a86b", ground:"#2e2618",
    buildings:[{x:10,w:70,h:78,c:"#3d3226"},{x:96,w:60,h:64,c:"#332a20"}]}),
  printshop: ()=>bgSVG({sky:["#182430","#1f3a44"], glow:"#8fd3ff", ground:"#1c2226",
    buildings:[{x:0,w:50,h:60,c:"#243038"},{x:54,w:46,h:70,c:"#1f2a32"},{x:104,w:50,h:60,c:"#243038"}]}),
  fredroom: ()=>bgSVG({sky:["#232030","#38334a"], glow:"#8a93a6", ground:"#26232f",
    buildings:[{x:20,w:56,h:60,c:"#2e2a3c"},{x:100,w:56,h:60,c:"#2e2a3c"}]}),
});

/* ---------- משימות פרק 2 ---------- */
Object.assign(QUESTS, {
  q_uniform_op:{name:"מבצע חזות אחידה", icon:"🏛️", main:true, desc:"העירייה פתחה תיק על 'עיניים בלתי מאושרות במרחב הציבורי'. רדו לקומה מינוס 106 וגלו מי חתם על זה."},
  q_binmem:{name:"ארכיון הפחים", icon:"🗑️", main:true, desc:"הפחים שקיבלו עיניים התחילו לזכור. מצאו שלושה פחים עם זיכרונות — לפני שהמוחק הראשי יגיע אליהם."},
  q_clause14:{name:"סעיף 14 לחוזה", icon:"📜", main:true, desc:"בבר יוחאי 3 יש סעיף שאוסר על הקיר להביע עמדה. אבנר בעל הבית עומד מאחוריו. הקיר — לא."},
  q_print:{name:"הדפסה לא מאושרת", icon:"🖨️", main:true, desc:"בבית הדפוס אורי בין אמנות לעבודה. מר תיקונים מבקש 'משהו אישי, אבל לא אישי מדי' — ותיקון אחד אחרון. תמיד אחרון."},
  q_fredname:{name:"מי זה אפר", icon:"🌒", main:true, desc:"הקול הפנימי קיבל שם. קשה לפחד ממישהו שקוראים לו אפר. עכשיו צריך להבין מה הוא מנסה למנוע."},
  q_fredroom:{name:"החדר של אפר", icon:"🚪", main:true, desc:"להיכנס לחדר הפנימי. לא כדי להשמיד את אפר — כדי להזיז אותו מההגה."},
  q_lonelybin:{name:"הפח שמרגיש מוזנח", icon:"🥺", desc:"נוצץ בארכיון מפחד שיצבעו אותו לפני שמישהו בכלל יסתכל עליו."},
  q_signcasual:{name:"שלט שרוצה להיות פחות רשמי", icon:"🚏", desc:"חצון בפחים. הוא רוצה להגיד משהו אחד לא-רשמי בחייו."},
  q_lostform:{name:"טופס שאיבד את עצמו", icon:"⏳", desc:"בקומה מינוס 106 מסתובב טופס בלי מספר. בלי מספר, הוא לא קיים. תעזרו לו להתקיים."},
  q_robotheart:{name:"עדכון רגשי לזמיר-7", icon:"🤖", desc:"הרובוט של בעל הבית מבקש לעדכן את מודול הרגש. הוא לא בטוח שיש לו כזה. יש לו."},
  q_pinknopink:{name:"ורוד בלי ורוד", icon:"🎀", desc:"לקוח בבית הדפוס רוצה ורוד אבל מתבייש להגיד ורוד. עזרו לו לצאת מהארון הצבעוני."},
  q_alisa:{name:"נעמי נגד הסטנדאפ", icon:"☕", desc:"נעמי מנסה לגרום לרון להגיד 'אני דואג' בלי פאנץ'. משימה בלתי אפשרית? כנראה. שווה לנסות? בטח."},
});

/* ---------- דיאלוגים פרק 2 ---------- */
Object.assign(DIALOGS, {
/* — פתיחת הפרק: המודעה בסמטה — */
d_ch2_notice:[
  {s:"n", t:"על הקיר ליד הפח — מודעה עירונית חדשה, מיושרת להפליא: 'מבצע חזות אחידה. הוסרו: 3 עיניים. בטיפול: השאר.'"},
  {s:"dan", t:"פתחו עליך תיק. רשמית אתה עכשיו 'חריגה אסתטית מתמשכת'."},
  {s:"eilam", t:"שלוש עיניים הם הורידו. אני הדבקתי חמש. מישהו שם לא יודע לספור — או שהעיניים זזות."},
  {s:"pablo", t:"אני מכיר את הכתובת בתחתית. קומה מינוס 106. הייתי שם פעם. יצאתי עם טופס במקום זנב.", cond:()=>inParty("pablo")},
  {s:"dan", t:"קומה מינוס 106. כמובן שיש קומה מינוס 106. בוא נרד לראות מי חותם על מחיקת מבטים."},
  {end:()=>{ flag("ch2_open"); qStart("q_uniform_op"); unlockSketchEntry("ch2_notice");
    toast("🏛️","קומה מינוס 106 נפתחה במפה — העירייה התחתונה מחכה."); journal("פרק 2: מבצע חזות אחידה נפתח"); autosave(); }}],

/* — קומה מינוס 106 — */
d_clerk106:[
  {s:"clerk106", t:"שלום. כדי לקבל טופס פנייה, יש למלא טופס בקשת טופס."},
  {s:"eilam", t:"ואיפה מקבלים את טופס בקשת הטופס?"},
  {s:"clerk106", t:"בהגשת טופס. את רואה את הבעיה. גם אני רואה את הבעיה. אנחנו לא מדברים על הבעיה."},
  {s:"dan", t:"גברת, מי חתם על מבצע חזות אחידה?"},
  {s:"clerk106", t:"...מנהל האגף. בסוף המסדרון. אם המסדרון נגמר — המשכתם רחוק מדי. תחזרו טופס אחד אחורה."},
  {end:()=>{ flag("met_clerk106"); autosave(); }}],
d_moked106:[
  {s:"moked", t:"מוקד 106 שלום, השיחה מוקלטת. או שאני ההקלטה. רגע... לא, השיחה מוקלטת."},
  {s:"eilam", t:"אתה בן אדם?"},
  {s:"moked", t:"פנייתך בנושא 'האם אתה בן אדם' התקבלה. זמן טיפול משוער: כל החיים."},
  {s:"dan", t:"ומה שלומך?"},
  {s:"moked", t:"..."},
  {s:"moked", t:"אף אחד לא שאל אותי את זה. אין לי נוהל. תודה. אני חושב שתודה."},
  {end:()=>{ flag("met_moked"); qStart("q_lostform"); unlockSketchEntry("moked_entry"); autosave(); }}],
d_archivist:[
  {s:"archivist", t:"אתם מחפשים את טופס אי-אישור המבט. אל תשאלו איך ידעתי. אני יודעת דברים. זה בתיאור התפקיד ובניגוד אליו בו-זמנית."},
  {s:"eilam", t:"מה כתוב בטופס?"},
  {s:"archivist", t:"שדה חובה: 'לאן המבט הסתכל'. ברוב הטפסים כתוב 'החוצה'. בשלך כתוב 'פנימה'. זה מה שהבהיל אותם."},
  {s:"dan", t:"מבט שמסתכל פנימה מפחיד עירייה שלמה. אני שומר את זה לחתונות."},
  {end:()=>{ flag("met_archivist"); unlockSketchEntry("form_gaze"); unlockSketchEntry("floor106"); autosave(); }}],
d_lostform:[
  {s:"n", t:"טופס משוטט במסדרון. אין עליו מספר. בלי מספר — מבחינת הקומה הזאת, הוא לא קיים."},
  {s:"eilam", t:"אני יכול לצייר לך מספר. הוא לא יהיה רשמי."},
  {s:"n", t:"הטופס רועד קלות. זה כנראה 'כן' בשפת הניירת."},
  {s:"n", t:"אורי מצייר בפינה: מספר 1♥. הטופס מתיישר. לראשונה — יש לו זהות. לא מאושרת, אבל שלו."},
  {s:"dan", t:"מזל טוב. אתה עכשיו הטופס הכי אמיתי בקומה."},
  {end:()=>{ flag("lostform_done"); qDone("q_lostform"); crystals(6); autosave(); }}],
d_uniform_intro:[
  {s:"admin", t:"שבו. או אל תשבו. העיקר — באופן אחיד."},
  {s:"admin", t:"אנחנו לא נגד יצירה. אנחנו בעד תיאום."},
  {s:"dan", t:"משפט שאמרו רגע לפני שהרגו כל דבר מעניין."},
  {s:"eilam", t:"אז אני לא מתואם."},
  {s:"admin", t:"רשמתי. 'לא מתואם, מתמשך'. נצטרך לפתוח בהליך יישור."},
  {end:()=>{ startBossWithPartySelect("uniform",{scene:"cityhall_low"}); }}],

/* — ארכיון הפחים — */
d_bin_first:[
  {s:"bin1", t:"בהתחלה חשבתי שזה לכלוך."},
  {s:"eilam", t:"ומה עכשיו?"},
  {s:"bin1", t:"עכשיו אני חושב שזה זיכרון. ילדה עצרה מולי אתמול ואמרה לעין 'לילה טוב'. אף אחד לא אמר לי לילה טוב שלושים שנה."},
  {s:"dan", t:"לא רע לפח. עדיין לא הייתי נותן לו ועד בית."},
  {end:()=>{ flag("bin_mem_1"); unlockSketchEntry("bin_first_back");
    if(hasFlag("bin_mem_2")&&hasFlag("bin_mem_3")){ qDone("q_binmem"); } autosave(); }}],
d_bin_old:[
  {s:"oldbin", t:"מחנה יהודה, ארבעים שנה. ראיתי הכול: אבטיחים, בחירות, הצעות נישואין ליד הדגים. העין רק נתנה לי אישור לזכור בקול."},
  {s:"eilam", t:"מה הזיכרון הכי טוב?"},
  {s:"oldbin", t:"ילד שהחביא בי פתק לילדה. היא לא מצאה. הוא בפנים עד היום. רוצים? ...לא. תנו לו להישאר. חלק מהזיכרונות שמורים גם כשלא נמסרו."},
  {s:"dan", t:"פח עם עקרונות. אני נפעם ומעט מאוים."},
  {end:()=>{ flag("bin_mem_2");
    if(hasFlag("bin_mem_1")&&hasFlag("bin_mem_3")){ qDone("q_binmem"); }
    // מקום שנשכח: הפח הוותיק נותן מדבקות לעין נוספת
    if(!hasFlag("oldbin_gave")){ flag("oldbin_gave"); G.inv.eye_stickers=(G.inv.eye_stickers||0)+2; toast("👁️","הפח הוותיק שמר לכם 2 מדבקות עיניים: 'יש פינה שנשכחה. לכו תזכירו אותה.'"); }
    autosave(); }}],
d_bin_formal:[
  {s:"formalbin", t:"הריני לאשר קבלת מבטכם. פנייתכם תיענה בהתאם לנוהל פחים 4(ב)."},
  {s:"eilam", t:"אתה יכול לדבר רגיל."},
  {s:"formalbin", t:"שלילי. בכפוף לסעיף... בכפוף ל..."},
  {s:"formalbin", t:"...פעם קראו לי 'הפח ליד הפלאפל'. זה היה שם טוב. גיאוגרפי. חם."},
  {s:"dan", t:"תראה אותך. משפט אחד בלי סעיף. אני גאה בך באופן בלתי רשמי בעליל."},
  {end:()=>{ flag("bin_mem_3");
    if(hasFlag("bin_mem_1")&&hasFlag("bin_mem_2")){ qDone("q_binmem"); } autosave(); }}],
d_bin_new:[
  {s:"newbin", t:"אתה זה עם העיניים? אני חדש. עוד לא ציירו עליי כלום ואני כבר שומע שצובעים כאלה כמוני באפור אחיד."},
  {s:"eilam", t:"אף אחד לא נצבע היום. מה היית רוצה שיהיה עליך?"},
  {s:"newbin", t:"...משהו שאומר שאני לא רק פח? זה מטופש?"},
  {s:"eilam", t:"זו בדיוק ההגדרה של אמנות. תעמוד יפה."},
  {s:"n", t:"אורי מצייר על הפח החדש עין קטנה ולידה נקודה — כמו התחלה של משפט."},
  {s:"dan", t:"ברוך הבא לארכיון, ילד. עכשיו אתה זוכר רשמית."},
  {end:()=>{ flag("lonelybin_done"); qDone("q_lonelybin"); addXP(12,"נוצץ קיבל פנים"); autosave(); }}],
d_jsign:[
  {s:"jsign", t:"אני שלט. ארבעים שנה אני אומר 'אין חניה'. הפחים מקבלים עיניים ואני תקוע עם אותו משפט."},
  {s:"eilam", t:"מה היית רוצה להגיד?"},
  {s:"jsign", t:"משהו אחד לא רשמי. פעם אחת בחיים."},
  {s:"n", t:"אורי מוסיף בתחתית השלט, בכתב יד קטן: 'אבל אם כבר עצרת — שיהיה לך יום טוב.'"},
  {s:"jsign", t:"...אנשים מחייכים אליי עכשיו. אני לא יודע איך מתמודדים עם זה. תודה."},
  {s:"dan", t:"שלט עם מרכאות רגשיות. העיר הזאת אבודה ואני מת עליה."},
  {end:()=>{ flag("signcasual_done"); qDone("q_signcasual"); crystals(5); autosave(); }}],
d_eraser_intro:[
  {s:"n", t:"בקצה הסמטה — דמות עם כפפות צהובות ומגרד תעשייתי. ליד רגליה ערימת מדבקות מקולפות. עיניים. הרבה עיניים."},
  {s:"eilam", t:"אתה זה שמוריד אותן."},
  {s:"n", t:"\"יש מספר הזמנה,\" הוא אומר, בלי להסתכל. \"תמיד יש מספר הזמנה.\""},
  {s:"dan", t:"והנה ההבדל בינינו: אצלנו יש סיבה."},
  {end:()=>{ startBossWithPartySelect("eraser",{scene:"trash_archive"}); }}],

/* — בר יוחאי 3 — */
d_yechiel_l:[
  {s:"yechiel_l", t:"אה, הדייר מהקומה השנייה. סעיף 7 לחוזה: ביקורים מתואמים מראש. אבל נעשה חריג. חד-פעמי. לא מהווה תקדים."},
  {s:"eilam", t:"אבנר, על הקיר במסדרון יש עין."},
  {s:"yechiel_l", t:"ידוע לי. סעיף 14: אסור לקיר להביע עמדה. העין מביעה. יש לי טופס הסרה מוכן."},
  {s:"dan", t:"והקיר? שאלת אותו?"},
  {s:"yechiel_l", t:"קירות לא חותמים. בדקתי. פעמיים. אני לא נגד עיניים — אני נגד אחריות ביטוחית על עיניים."},
  {end:()=>{ flag("met_yechiel_l"); qStart("q_clause14"); unlockSketchEntry("yechiel_l_entry"); unlockSketchEntry("clause14_entry"); autosave(); }}],
d_yechiel_r_visit:[
  {s:"yechiel", t:"זוהתה סביבה מוכרת. בר יוחאי 3. נקודת ההפעלה הראשונה שלי. מעבד... נוסטלגיה?"},
  {s:"eilam", t:"רגע. זמיר-7 — אתה מהבניין הזה?"},
  {s:"yechiel", t:"חיובי. הוזמנתי על ידי בעל הבית כדי לענות לדיירים במקומו. משימתי: להגיד 'לא' בנימוס. בחרתי להגיד חרוזים. ברחתי למגדל השעון. שגיאה מוצלחת."},
  {s:"yechiel_l", t:"אז לשם נעלמת! אתה יודע כמה שילמתי עליך?! יש לי קבלה!"},
  {s:"yechiel", t:"זוהתה סתירה: הקבלה על 'משיב אוטומטי'. אני משורר. הפרש המחיר — עליך."},
  {s:"dan", t:"אני מתחיל לחבב את הגרסה עם הברגים."},
  {s:"yechiel_l", t:"גם עליו יש ועד בית."},
  {end:()=>{ flag("yechiel_reunion"); unlockSketchEntry("yechiel_r_entry"); qStart("q_robotheart"); autosave(); }}],
d_robotheart:[
  {s:"yechiel", t:"בקשה: עדכון מודול רגשי. סטטוס נוכחי: לא נמצא מודול. חשד: המודול קיים אך רשום תחת שם אחר."},
  {s:"eilam", t:"איך אתה מרגיש כשאתה כותב חרוז טוב?"},
  {s:"yechiel", t:"...המאווררים מאטים. הזיכרון מתפנה. משהו ב-loop הראשי... שר."},
  {s:"eilam", t:"זה המודול. הוא נקרא שירה. הוא הותקן לבד."},
  {s:"yechiel", t:"מעדכן רישום: מודול רגש — נמצא. יצרן — לא ידוע. אחריות — לכל החיים. תודה, מתקן-של-דברים-שאינם-מקולקלים."},
  {s:"dan", t:"קיבלת עכשיו תודה מרובוט. תרשום ביומן. אני ארשום בשבילך."},
  {end:()=>{ flag("robotheart_done"); qDone("q_robotheart"); addXP(14,"מודול רגש אושר"); autosave(); }}],
d_alisa:[
  {s:"alisa", t:"אז אתה אורי. סוף סוף. רון מדבר עליך בערך... תמיד. בציניות, כמובן. אצלו זה סימן חיבה."},
  {s:"dan", t:"נעמי. חברה ותיקה. מומחית להרוס לי את השיטה."},
  {s:"alisa", t:"רון, אתה יודע שאפשר להגיד 'אני דואג' בלי לעשות מזה מופע סטנדאפ?"},
  {s:"dan", t:"אפשר, אבל למה לפגוע באמנות?"},
  {s:"eilam", t:"זה היה די ברור שאתה דואג."},
  {s:"dan", t:"שניכם לא עוברים ועדת נראות."},
  {end:()=>{ flag("met_alisa"); qStart("q_alisa"); unlockSketchEntry("alisa_entry"); autosave(); }}],
d_alisa_push:[
  {s:"alisa", t:"טוב, רון. תרגיל: משפט אחד על אורי. בלי פאנץ'. אני סופרת."},
  {s:"dan", t:"אורי הוא... בן אדם ש... כשהעירייה מחקה לו את הקיר, משהו בי..."},
  {s:"dan", t:"...אני דואג לו. כל הזמן. גם כשאני צוחק. במיוחד כשאני צוחק."},
  {s:"n", t:"שקט. אפילו הבניין מקשיב."},
  {s:"alisa", t:"שמונה שניות בלי בדיחה. שיא אישי. אני מסגרת את הרגע."},
  {s:"eilam", t:"...גם אני דואג לך, רון."},
  {s:"dan", t:"טוב, די, שניכם, יש גבול כמה רגש נכנס בחדר מדרגות אחד."},
  {end:()=>{ flag("alisa_done"); qDone("q_alisa"); addXP(16,"רון אמר את זה בלי פאנץ'"); autosave(); }}],
d_vaad_intro:[
  {s:"n", t:"מתיבת הדואר של הבניין עולים שלושה קולות בבת אחת. כולם מדברים. אף אחד לא מקשיב. זה הוועד."},
  {s:"n", t:"\"סעיף ראשון: העין במסדרון.\" \"אני מציע להסיר.\" \"אני מתנגד להצעה להסיר.\" \"אני מתנגד להתנגדות.\""},
  {s:"eilam", t:"אפשר לדבר בשם הקיר?"},
  {s:"n", t:"\"...יש לו ייפוי כוח?\""},
  {s:"dan", t:"יש לו טיח. זה יותר ממה שיש לחצי מהחתומים פה."},
  {end:()=>{ startBossWithPartySelect("vaad",{scene:"baryohai"}); }}],
d_stairs_secret:[
  {s:"n", t:"מאחורי ארון החשמל בחדר המדרגות — פתח שלא מופיע בתוכניות הבניין. עליו כתוב בטוש: 'לדיירים שמרגישים יותר מדי'."},
  {s:"eilam", t:"מעבר סודי. בבניין של אבנר. הוא היה מקבל התקף סעיפים."},
  {s:"dan", t:"או שהוא בנה אותו. אנשים שחיים בסעיפים צריכים לפעמים פתח מילוט."},
  {end:()=>{ flag("stairs_secret_found"); crystals(8); unlockSketchEntry("city_remembers"); toast("🚪","מצאתם את המעבר הסודי — משהו בעיר נפתח קצת."); autosave(); }}],

/* — בית הדפוס — */
d_client_first:[
  {s:"client_s", t:"אה, אתה המעצב? מצוין. אני רוצה משהו אמנותי. אבל בלי שזה יהיה מוזר."},
  {s:"eilam", t:"אז אתה רוצה שזה לא ירגיש."},
  {s:"client_s", t:"בדיוק! רגע. לא. שירגיש אישי. אבל לא אישי מדי."},
  {s:"dan", t:"יש לזה מחיר כפול."},
  {end:()=>{ flag("met_client"); qStart("q_print"); qStart("q_pinknopink"); autosave(); }}],
d_shiftmgr:[
  {s:"shiftmgr", t:"אורי! הקובץ של הלקוח מוכן? צריך לסגור לדפוס עד חמש. או ארבע. תגיד שלוש ליתר ביטחון."},
  {s:"eilam", t:"הוא ביקש תיקון שלושים ואחד."},
  {s:"shiftmgr", t:"תעשה תיקון, תסגור, תנשום. בסדר הזה. או בסדר אחר. העיקר לסגור."},
  {s:"dan", t:"האיש הזה מדבר כמו רשימת מטלות עם רגליים ואני מכבד את זה."},
  {end:()=>{ flag("met_shiftmgr"); autosave(); }}],
d_press:[
  {s:"press", t:"פסססש... אתה האמן. אני מריחה את זה. פיגמנט אמיתי, לא CMYK מפוחד."},
  {s:"eilam", t:"מכונת דפוס עם טעם?"},
  {s:"press", t:"ארבעים שנה אני מדפיסה מה שאומרים לי. פיתחתי דעות. הפלייר של הלקוח שלך? הגרסה הראשונה הייתה הכי טובה. הוורודה."},
  {s:"eilam", t:"לא הייתה גרסה ורודה."},
  {s:"press", t:"הייתה בעיניים שלך כשהתחלת. אני מדפיסה גם את מה שלא שולחים לי. מקצועיות."},
  {end:()=>{ flag("met_press"); autosave(); }}],
d_pinknopink:[
  {s:"client_s", t:"תשמע... יש צבע אחד שחשבתי עליו. אבל הוא... איך להגיד. הוא לא רציני."},
  {s:"eilam", t:"תגיד אותו."},
  {s:"client_s", t:"...ו... ורדרד? כהה? כמעט בורדו? בעצם בהיר. טוב. ורוד. אמרתי. ורוד."},
  {s:"eilam", t:"הצבע הכי אמיץ בעיר. מדברים מניסיון."},
  {s:"dan", t:"ברוך הבא למועדון. אין חולצות. יש רק ורוד."},
  {end:()=>{ flag("pinknopink_done"); qDone("q_pinknopink"); crystals(6); autosave(); }}],
d_client_boss:[
  {s:"client_s", t:"זה כמעט מושלם! רק... עוד תיקון קטן. אחרון. באמת אחרון."},
  {s:"eilam", t:"זה התיקון השלושים ושניים."},
  {s:"client_s", t:"אז שלושים ושלוש זה מספר יפה לסיים בו! ואולי הלוגו קצת שמאלה. וקצת ימינה. ובעצם — תחזיר."},
  {s:"dan", t:"אורי. תרשה לי. זה כבר לא לקוח. זה בוס."},
  {end:()=>{ startBossWithPartySelect("client",{scene:"printshop"}); }}],
d_fred_name:[
  {s:"n", t:"בית הדפוס שקט אחרי הלקוח. ואז, מבין המכונות, קול מוכר. הקול שתמיד היה שם."},
  {s:"fred", t:"זה לא היה מספיק טוב. התיקון השלושים ושניים. היית צריך שלושים ושלושה."},
  {s:"eilam", t:"...רון. אתה שומע אותו?"},
  {s:"dan", t:"לא. אבל אני רואה את הפרצוף שלך כשהוא מדבר. כבר שנה וחצי אני רואה."},
  {s:"eilam", t:"הוא תמיד היה בלי שם. קול כזה... שמנהל."},
  {s:"dan", t:"אז ניתן לו שם. משהו לא מפחיד. משהו כמו... אפר."},
  {s:"eilam", t:"אפר?"},
  {s:"fred", t:"אני לא בטוח שאני מסכים להליך הזה."},
  {s:"eilam", t:"...הוא לא בטוח שהוא מסכים. אפר. כן. קשה לפחד ממישהו שקוראים לו אפר."},
  {s:"dan", t:"בדיוק. ועכשיו כשיש לו שם — יש לו גם כתובת. בוא נלך לבקר."},
  {end:()=>{ flag("fred_named"); qDone("q_fredname"); qStart("q_fredroom"); unlockSketchEntry("fred_entry");
    toast("🌒","החדר של אפר נפתח במפה — הפעם הולכים פנימה יחד."); journal("לקול קוראים אפר עכשיו"); autosave(); }}],

/* — החדר של אפר — */
d_fred_walls:[
  {s:"n", t:"על הקירות, בכתב יד מוכר מדי: 'עוד לא.' 'זה לא מספיק.' 'תראה קודם לאחרים.' 'זה לא יצא כמו שדמיינת.'"},
  {s:"eilam", t:"אני כתבתי את כל אלה. בלי יד."},
  {s:"dan", t:"ואנחנו נכתוב מתחת. עם יד. משהו כמו 'ובכל זאת'."},
  {end:()=>{ flag("fred_walls_seen"); autosave(); }}],
d_fred_mirror:[
  {s:"n", t:"מראה מכוסה בסדין. מישהו לא רצה להסתכל."},
  {s:"eilam", t:"...אני מוריד את הסדין."},
  {s:"n", t:"מתחת — לא מפלצת. רק אורי. עייף, אמיתי, עם כתם צבע על הלחי. הכתם הכי יפה בחדר."},
  {s:"dan", t:"נעים מאוד. זה הבחור שאני אוהב."},
  {end:()=>{ flag("fred_mirror_seen"); gainUnd(10); autosave(); }}],
d_fred_sketches:[
  {s:"n", t:"ערימת סקיצות לא גמורות. כל אחת נעצרה בדיוק במקום שבו היא התחילה להיות טובה."},
  {s:"eilam", t:"אפר עצר את כולן. 'עוד לא'. תמיד 'עוד לא'."},
  {s:"dan", t:"קח אחת. הכי לא גמורה. נסיים אותה אחר כך — או שלא. גם ככה היא שלך."},
  {end:()=>{ flag("fred_sketches_seen"); unlockSketchEntry("oneeye_room"); autosave(); }}],
d_fred_boss:[
  {s:"n", t:"במרכז החדר — דמות שנראית כמו הצל של אורי, מחזיקה הגה שלא מחובר לכלום. היא נוהגת בכל זאת."},
  {s:"fred", t:"אולי תחכה שזה יהיה יותר טוב."},
  {s:"eilam", t:"אני מחכה כבר שנים."},
  {s:"fred", t:"אני מנסה לשמור עליך."},
  {s:"eilam", t:"אני יודע. אבל אתה נוהג."},
  {s:"dan", t:"ואתה נוהג גרוע."},
  {s:"fred", t:"...זה לא הוגן. אני היחיד שנשאר ער בלילות איתו."},
  {s:"eilam", t:"נכון. ובגלל זה אתה לא נזרק מהמכונית. אתה רק עובר מושב."},
  {end:()=>{ startBossWithPartySelect("fred",{scene:"fredroom"}); }}],
});

/* ---------- פרק 2: חמש סצנות חדשות ---------- */
Object.assign(SCENES, {
  cityhall_low:{ name:"קומה מינוס 106", icon:"🏛️", bg:"cityhall_low",
    hotspots:[
      {id:"reception", x:22, y:52, icon:"🗂️", label:"דלפק קבלה", kind:"talk",
        run(){ if(!hasFlag("met_clerk106")) dlg("d_clerk106"); else say([{s:"clerk106",t:"עדיין אין טופס לטופס. אבל בין 12:00 ל-12:04 אני לא מסתכלת לכיוון המסדרון. סתם אומרת."}]); }},
      {id:"moked_booth", x:40, y:36, icon:"📞", label:"תא מוקד 106", kind:"talk",
        run(){ if(!hasFlag("met_moked")) dlg("d_moked106"); else say([{s:"moked",t:"פנייתך הקודמת בנושא 'מה שלומך' עדיין פתוחה. אני שומר אותה ככה בכוונה."}]); }},
      {id:"archive_worker", x:64, y:40, icon:"🗃️", label:"עדינה — ארכיון", kind:"talk",
        run(){ if(!hasFlag("met_archivist")) dlg("d_archivist"); else say([{s:"archivist",t:"הטופס שלך? עדיין תקוע על 'פנימה'. המערכת לא בנויה לכיוון הזה. תשאיר אותה ככה."}]); }},
      {id:"lostform_spot", x:52, y:66, icon:"⏳", label:"טופס משוטט", kind:"ex", cond:()=>G.quests.q_lostform==="active" && !hasFlag("lostform_done"),
        run(){ dlg("d_lostform"); }},
      {id:"patrol_cityhall", x:78, y:60, icon:"📎", label:"סיור אכיפה אסתטית (קרב)", kind:"fight", cond:()=>!patrolCleared("patrol_cityhall"),
        run(){ battleThen([mob("permit_jr"),mob("stamper")],{scene:"cityhall_low"}, ()=>completePatrol("patrol_cityhall",{xp:14,reason:"הסיור פוזר"})); }},
      {id:"uniform_hall", x:50, y:20, icon:"🏛️", label:"לשכת מנהל האגף", kind:"fight",
        run(){ if(!hasFlag("res_uniform")) dlg("d_uniform_intro"); else say([{s:"n",t:"הלשכה שקטה. על השולחן — חותמת 'לא מתואם', מושבתת. לידה, מישהו השאיר מפרט של גיטרה."}]); }},
      {id:"exit_map", x:92, y:38, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},
  trash_archive:{ name:"ארכיון הפחים", icon:"🗑️", bg:"trash_archive",
    hotspots:[
      {id:"bin_first", x:24, y:48, icon:"🗑️", label:"פחמון (מהסמטה)", kind:"talk",
        run(){ if(!hasFlag("bin_mem_1")) dlg("d_bin_first"); else say([{s:"bin1",t:"הילדה עברה שוב היום. אמרה 'בוקר טוב' לעין. אנחנו בקשר, אם אתה שואל."}]); }},
      {id:"bin_old", x:46, y:60, icon:"🗑️", label:"חלוד", kind:"talk",
        run(){ if(!hasFlag("bin_mem_2")) dlg("d_bin_old"); else say([{s:"oldbin",t:"הפתק עדיין אצלי. יום אחד היא תעבור פה. אני מזהה אנשים לפי הצעדים."}]); }},
      {id:"bin_formal", x:66, y:44, icon:"🗑️", label:"תקנון", kind:"talk",
        run(){ if(!hasFlag("bin_mem_3")) dlg("d_bin_formal"); else say([{s:"formalbin",t:"היום אמרתי 'שלום' בלי סימוכין. הידיים רעדו. אין לי ידיים. רעד משהו."}]); }},
      {id:"bin_new", x:34, y:26, icon:"🥺", label:"נוצץ ומודאג", kind:"talk", cond:()=>hasFlag("bin_mem_1"),
        run(){ if(!hasFlag("lonelybin_done")){ qStart("q_lonelybin"); dlg("d_bin_new"); } else say([{s:"newbin",t:"שני אנשים צילמו אותי היום! טוב, אחד. טוב, הוא צילם את החתול לידי. אבל אני בפריים!"}]); }},
      {id:"sign_jealous", x:80, y:30, icon:"🚏", label:"חצון", kind:"talk",
        run(){ if(!hasFlag("signcasual_done")){ qStart("q_signcasual"); dlg("d_jsign"); } else say([{s:"jsign",t:"מישהו צילם אותי היום בשביל התוספת למטה. לא בשביל ה'אין חניה'. שינוי קריירה בגיל ארבעים."}]); }},
      {id:"eyespot6", x:58, y:74, icon:"👁️", label:"פינה שנשכחה — פח בלי שם", kind:"ex", cond:()=>hasFlag("oldbin_gave") && !hasFlag("placed_eye_trash_archive_eyespot6"),
        run(){ placeEye("הפינה שנשכחה","eyespot6"); }},
      {id:"patrol_trash", x:14, y:70, icon:"🏷️", label:"צוות הסרת מדבקות (קרב)", kind:"fight", cond:()=>!patrolCleared("patrol_trash"),
        run(){ battleThen([mob("sticker_rm"),mob("aesth_det")],{scene:"trash_archive"}, ()=>completePatrol("patrol_trash",{xp:14,reason:"הצוות פוזר"})); }},
      {id:"eraser_den", x:50, y:14, icon:"🧽", label:"עמדת המוחק הראשי", kind:"fight",
        run(){ if(!hasFlag("res_eraser")) dlg("d_eraser_intro"); else say([{s:"n",t:"המגרד מונח ליד הפח, פורש. על הכפפה הצהובה — עין קטנה מצוירת. הוא לא הוריד אותה."}]); }},
      {id:"exit_map", x:92, y:40, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},
  baryohai:{ name:"בר יוחאי 3", icon:"🏠", bg:"baryohai",
    hotspots:[
      {id:"yechiel_l", x:30, y:40, icon:"🧾", label:"אבנר בעל הבית", kind:"talk",
        run(){ if(!hasFlag("met_yechiel_l")) dlg("d_yechiel_l");
          else if(hasFlag("res_vaad") && !hasFlag("yechiel_l_after")){ flag("yechiel_l_after"); say([{s:"yechiel_l",t:"הוועד אישר את העין. פה אחד. כולל הקיר. אני מעדכן את סעיף 14: 'לקיר מותר עמדה אחת, בכפוף לתחזוקה.' אל תגידו לאף אחד שחייכתי."}]); }
          else say([{s:"yechiel_l",t:"רק תזכרו: כל שינוי במסדרון — בכתב. גם חיוכים. טוב, חיוכים בעל פה. חריג חד-פעמי."}]); }},
      {id:"yechiel_robot", x:52, y:30, icon:"🤖", label:"זמיר-7 (בביקור שורשים)", kind:"talk", cond:()=>hasFlag("met_yechiel_l"),
        run(){ if(!hasFlag("yechiel_reunion")) dlg("d_yechiel_r_visit");
          else if(G.quests.q_robotheart==="active" && !hasFlag("robotheart_done")) dlg("d_robotheart");
          else say([{s:"yechiel",t:"חרוז חדש על הבניין: 'סעיף וקיר, חוזה וגג — / גם בבית של נהלים / מסתתר בפנים חג.' בעל הבית ביקש עותק. חתום."}]); }},
      {id:"alisa", x:72, y:44, icon:"☕", label:"נעמי (עם קפה)", kind:"talk",
        run(){ if(!hasFlag("met_alisa")) dlg("d_alisa");
          else if(G.quests.q_alisa==="active" && !hasFlag("alisa_done")) dlg("d_alisa_push");
          else say([{s:"alisa",t:"מאז המשפט ההוא רון שולח לי הודעות בלי אימוג'ים. אני מודאגת. בקטע טוב."}]); }},
      {id:"clause_wall", x:44, y:62, icon:"📜", label:"לוח המודעות: סעיף 14", kind:"ex",
        run(){ say([{s:"n",t:"'סעיף 14: אסור לקיר להביע עמדה.' מתחת, בעיפרון: 'הקיר לא חתם.' ומתחת לזה, בטוש: עין קטנה — כבר מביעה."}]); }},
      {id:"stairs_secret", x:16, y:66, icon:"🚪", label:"ארון חשמל בחדר המדרגות", kind:"ex", cond:()=>hasFlag("res_vaad") && !hasFlag("stairs_secret_found"),
        run(){ dlg("d_stairs_secret"); }},
      {id:"patrol_bary", x:84, y:66, icon:"💬", label:"קבוצת ואטסאפ של הבניין (קרב)", kind:"fight", cond:()=>!patrolCleared("patrol_bary"),
        run(){ battleThen([mob("clause14"),mob("whatsapp_pa")],{scene:"baryohai"}, ()=>completePatrol("patrol_bary",{xp:15,reason:"הקבוצה הושתקה (בהסכמה)"})); }},
      {id:"vaad_door", x:58, y:14, icon:"🏢", label:"תיבת הדואר של הוועד", kind:"fight", cond:()=>hasFlag("met_yechiel_l"),
        run(){ if(!hasFlag("res_vaad")) dlg("d_vaad_intro"); else say([{s:"n",t:"על תיבת הדואר תלוי פרוטוקול: 'העין אושרה פה אחד. כולל הקיר. מי מביא עוגיות לאסיפה הבאה — רון.'"}]); }},
      {id:"exit_map", x:92, y:42, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},
  printshop:{ name:"בית הדפוס", icon:"🖨️", bg:"printshop",
    hotspots:[
      {id:"client_sp", x:26, y:44, icon:"💼", label:"הלקוח", kind:"talk",
        run(){ if(!hasFlag("met_client")) dlg("d_client_first");
          else if(G.quests.q_pinknopink==="active" && !hasFlag("pinknopink_done")) dlg("d_pinknopink");
          else if(!hasFlag("res_client")) say([{s:"client_s",t:"חשבתי על עוד תיקון... לא! לא חשבתי! אני עובד על עצמי. תתעלם. אולי רק אחד."}]);
          else say([{s:"client_s",t:"תליתי את הגרסה הוורודה במשרד. שלושה אנשים שאלו מי עשה. אמרתי בגאווה: אני הזמנתי."}]); }},
      {id:"shift_desk", x:50, y:56, icon:"🖨️", label:"מנהל המשמרת", kind:"talk",
        run(){ if(!hasFlag("met_shiftmgr")) dlg("d_shiftmgr"); else say([{s:"shiftmgr",t:"סגרנו לדפוס? סגרנו. נשמנו? נו, אחד מתוך שניים."}]); }},
      {id:"press_machine", x:70, y:38, icon:"🖨️", label:"דיו הוותיקה", kind:"talk",
        run(){ if(!hasFlag("met_press")) dlg("d_press"); else say([{s:"press",t:"פסססש... הדפסתי היום שלוש חשבוניות ושיר אחד שאף אחד לא שלח. איזון."}]); }},
      {id:"pdf_corner", x:36, y:70, icon:"📄", label:"פינת הקבצים התקועים (קרב)", kind:"fight", cond:()=>!patrolCleared("pdf_corner"),
        run(){ battleThen([mob("openfile"),mob("formlost")],{scene:"printshop"}, ()=>completePatrol("pdf_corner",{xp:14,reason:"הקבצים נסגרו. סוף סוף."})); }},
      {id:"urgent_sign", x:82, y:62, icon:"🔖", label:"שלט 'דחוף להיום'", kind:"ex",
        run(){ say([{s:"urgent",t:"דחוף! להיום! מאתמול! ...האמת? אף אחד לא זוכר מה היה דחוף. אני צועק מכוח האינרציה."},{s:"dan",t:"סוף סוף שלט שמדבר בשפה של הלו\"ז שלי."}]); }},
      {id:"fred_echo", x:58, y:76, icon:"🌒", label:"קול מוכר בין המכונות", kind:"ex", cond:()=>hasFlag("res_client") && !hasFlag("fred_named"),
        run(){ dlg("d_fred_name"); }},
      {id:"client_desk", x:52, y:16, icon:"💼", label:"שולחן ההגהות — התיקון האחרון", kind:"fight", cond:()=>hasFlag("met_client"),
        run(){ if(!hasFlag("res_client")) dlg("d_client_boss"); else say([{s:"n",t:"על שולחן ההגהות — הגרסה הראשונה, חתומה. בוורוד. מישהו צייר עליה לב קטן. כנראה המכונה."}]); }},
      {id:"exit_map", x:92, y:40, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},
  fredroom:{ name:"החדר של אפר", icon:"🌒", bg:"fredroom",
    hotspots:[
      {id:"sentences_wall", x:26, y:36, icon:"✍️", label:"הקירות עם המשפטים", kind:"ex",
        run(){ if(!hasFlag("fred_walls_seen")) dlg("d_fred_walls"); else say([{s:"n",t:"מתחת ל'עוד לא' מישהו כתב בטוש: 'ובכל זאת.' כתב היד של רון. לא מושלם. מושלם."}]); }},
      {id:"covered_mirror", x:66, y:40, icon:"🪞", label:"מראה מכוסה בסדין", kind:"ex",
        run(){ if(!hasFlag("fred_mirror_seen")) dlg("d_fred_mirror"); else say([{s:"n",t:"המראה גלויה. אורי עובר לידה בלי לעצור — וזה בדיוק השינוי."}]); }},
      {id:"sketch_pile", x:44, y:64, icon:"📚", label:"ערימת הסקיצות הלא-גמורות", kind:"ex",
        run(){ if(!hasFlag("fred_sketches_seen")) dlg("d_fred_sketches"); else say([{s:"n",t:"סקיצה אחת חסרה מהערימה. היא אצל אורי עכשיו. עדיין לא גמורה. עדיין שלו."}]); }},
      {id:"fred_door", x:50, y:14, icon:"🌒", label:"אפר, ליד ההגה", kind:"fight",
        run(){ if(!hasFlag("res_fred")) dlg("d_fred_boss"); else say([{s:"fred",t:"...נסעתם יפה היום. רק תזכור מעיל מחר. אני במושב האחורי אם צריך."},{s:"eilam",t:"תודה, אפר. באמת."}]); }},
      {id:"exit_map", x:90, y:44, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},
});

/* ---------- פרק 2: המודעה בסמטה (נקודת הפתיחה) ---------- */
SCENES.alley.hotspots.push(
  {id:"ch2_notice", x:14, y:44, icon:"📜", label:"מודעה עירונית חדשה", kind:"ex",
    cond:()=>(G.quests.q_eyes==="done" || (G.eyesPlaced||0)>=5) && !hasFlag("ch2_open"),
    run(){ dlg("d_ch2_notice"); }}
);

/* ════════════════════════════════════════════════════════════
   פרק 3 — אחרי אפר: רקעים, משימות, סצנות, דיאלוגים
   ════════════════════════════════════════════════════════════ */

Object.assign(BGS, {
  notmydept: ()=>bgSVG({sky:["#20262e","#2c3540"], glow:"#9db4c0", ground:"#1e242a",
    buildings:[{x:0,w:38,h:70,c:"#2a333d"},{x:42,w:34,h:60,c:"#242c34"},{x:82,w:38,h:70,c:"#2a333d"},{x:126,w:38,h:64,c:"#242c34"}]}),
  bridge: ()=>bgSVG({sky:["#2a2438","#4a3a5c"], glow:"#8fb0c0", ground:"#241f30",
    buildings:[{x:0,w:24,h:50,c:"#2e2842"},{x:132,w:24,h:50,c:"#2e2842"}]}),
});

Object.assign(QUESTS, {
  q_ch3:{name:"בוקר אחרי אפר", icon:"🌆", main:true, desc:"אפר עבר למושב האחורי. העיר נראית אותה — אבל משהו באורי השתנה. יש עוד קצה אחד לפני הסוף: מי שלח את כל הבירוקרטים מלכתחילה?"},
  q_notmydept:{name:"זה לא אצלנו", icon:"🏢", main:true, desc:"כל אויב עירוני הפנה אתכם 'למחלקה אחרת'. הגיע הזמן להגיע למחלקה האחרונה בשרשרת — זו שכל תפקידה לא להיות אחראית לכלום."},
  q_bridge:{name:"הגשר אל הדמיון", icon:"🌉", main:true, desc:"מעבר למחלקה האחרונה יש גשר. מצדו האחד העיר, מצדו האחר הדמיון. שומר עומד עליו ואומר שאי אפשר לעבור."},
  q_citywalk:{name:"סיבוב פרידה", icon:"💛", desc:"לפני הסוף — סיבוב בעיר שהשתנתה. דברו עם מי שאהבתם בדרך, וראו מה הפך המקום הזה."},
  q_notus_help:{name:"נציג שרוצה לעזור", icon:"🤷", desc:"אחד מנציגי 'זה לא אצלנו' עייף מלהפנות. הוא רוצה, בפעם אחת, לטפל במשהו בעצמו."},
});

Object.assign(DIALOGS, {
/* — פתיחת פרק 3: הבוקר אחרי אפר — */
d_ch3_open:[
  {s:"n", t:"בוקר. אורי עומד מול קיר בסמטה — אותו קיר ראשון. אפר עדיין כאן, אבל מהמושב האחורי."},
  {s:"fred", t:"...רק תבדוק שהצבע לא יימרח. אני אומר בשקט. מהמושב האחורי."},
  {s:"eilam", t:"רשמתי, אפר. תודה. אני מצייר בכל זאת."},
  {s:"dan", t:"קמת היום בלי לבדוק שלוש פעמים אם מותר. אני שם לב לדברים כאלה. זה גדול."},
  {s:"eilam", t:"נשאר לי דבר אחד. כל בירוקרט שפגשנו הפנה אותנו 'למחלקה אחרת'. אני רוצה לדעת לאן השרשרת מובילה."},
  {s:"dan", t:"אל המחלקה האחרונה. זו שכל תפקידה להגיד 'זה לא אצלנו'. בוא נלך לפגוש את מי ששולח את כולם."},
  {end:()=>{ flag("ch3_open"); qStart("q_notmydept"); qStart("q_citywalk"); unlockSketchEntry("ch3_open_e");
    toast("🏢","מחלקת 'זה לא אצלנו' נפתחה במפה — הקצה האחרון של השרשרת."); journal("פרק 3: בוקר אחרי אפר"); autosave(); }}],

/* — מחלקת "זה לא אצלנו" — */
d_notus_first:[
  {s:"notus", t:"שלום. אם באתם בנושא — זה לא אצלנו. נסו את המחלקה ליד. או מעל. או מתחת."},
  {s:"eilam", t:"עוד לא אמרתי מה הנושא."},
  {s:"notus", t:"לא משנה. ניסיון של עשרים שנה: זה אף פעם לא אצלנו. ככה אנחנו אף פעם לא טועים."},
  {s:"dan", t:"ואף פעם לא עוזרים."},
  {s:"notus", t:"...זה לא בתחום שלי, השאלה אם אנחנו עוזרים. תפנו אותה למחלקת עזרה. אם יש כזאת. אין."},
  {end:()=>{ flag("met_notus"); qStart("q_notus_help"); autosave(); }}],
d_notus_help:[
  {s:"notus", t:"תשמע... בין שנינו... נמאס לי להפנות. פעם אחת בחיים אני רוצה לטפל במשהו בעצמי."},
  {s:"eilam", t:"אז תטפל. במה שאתה רוצה."},
  {s:"notus", t:"אבל אם אני מטפל — זה עליי. ואם אני טועה?"},
  {s:"eilam", t:"אז תטעה. וזה יהיה שלך. גם טעות שלך שווה יותר מהעברה מושלמת."},
  {s:"notus", t:"...טוב. אני אאשר לך את הבקשה. בעצמי. בלי להפנות. (זה מרגיש... מפחיד. וטוב.)"},
  {s:"dan", t:"ראית? נציג אחד פחות בשרשרת. ככה מפרקים מערכת — נציג-נציג."},
  {end:()=>{ flag("notus_helped"); qDone("q_notus_help"); crystals(7); addXP(14,"נציג טיפל בעצמו"); autosave(); }}],
d_director_intro:[
  {s:"n", t:"המשרד הכי גדול שראיתם — ובלי שום שולחן. רק דלפק, ומאחוריו עוד דלפק, עד האופק. מנהל המחלקה מחייך ומצביע קדימה."},
  {s:"director", t:"ברוכים הבאים למחלקת 'זה לא אצלנו'. איך אני יכול להפנות אתכם הלאה?"},
  {s:"eilam", t:"אני לא רוצה שתפנה. אני רוצה שתטפל."},
  {s:"director", t:"...לטפל? זה... זה עליי אז. אני מעדיף להפנות. תמיד העדפתי."},
  {s:"dan", t:"אורי. זה האיש ששלח עלינו את כל העיר. הוא הסוף של החוט."},
  {end:()=>{ startBossWithPartySelect("director",{scene:"notmydept"}); }}],

/* — הגשר אל הדמיון — */
d_bridge_first:[
  {s:"n", t:"מעבר למחלקה — גשר. מצדו האחד רחובות ירושלים, מצדו האחר משהו רך, נזיל, מצויר. באמצע עומדת דמות של חצי-אבן חצי-ערפל."},
  {s:"keeper", t:"אי אפשר לעבור. אתה עלול להישאר שם, בדמיון. או להישאר פה, במציאות. אף אחד לא בטוח מה מסוכן יותר."},
  {s:"eilam", t:"מה יש בצד השני?"},
  {s:"keeper", t:"אותו דבר שיש בצד הזה. זו הבעיה. אם תעבור, תגלה שהם אף פעם לא היו נפרדים."},
  {s:"dan", t:"אורי, אתה כבר שנים חי משני צדי הגשר הזה. אתה מצייר את הדמיון על קירות אמיתיים."},
  {end:()=>{ flag("met_keeper"); qStart("q_bridge"); unlockSketchEntry("bridge_e"); autosave(); }}],
d_bridge_boss:[
  {s:"keeper", t:"אתה באמת רוצה לעבור? לדעת שאין גבול? שכל מה שדמיינת — אמיתי, וכל מה שאמיתי — אפשר לצייר מחדש?"},
  {s:"eilam", t:"כן. אני מוכן."},
  {s:"keeper", t:"אז תוכיח לי שאין קו. תראה לי איפה נגמרת העיר ומתחיל הדמיון."},
  {end:()=>{ startBossWithPartySelect("bridge_keeper",{scene:"bridge"}); }}],
d_bridge_cross:[
  {s:"n", t:"הגשר יציב עכשיו, אמיתי משני צדדיו. אורי עומד באמצע. מצד אחד עיר מלאת עיניים, מצד שני דמיון שקיבל צורה."},
  {s:"eilam", t:"אין קו. אף פעם לא היה. פשוט פחדתי להסתכל."},
  {s:"dan", t:"אז נעבור יחד. לאט. אין אישור לבקש ואין ועדה לעבור."},
  {s:"fred", t:"...אני אשמור על החגורות. מהמושב האחורי. סתם, ליתר ביטחון."},
  {s:"eilam", t:"תודה, אפר. באמת. בוא נמשיך."},
  {end:()=>{ flag("bridge_crossed"); qDone("q_bridge"); qDone("q_notmydept"); unlockSketchEntry("city_after_e");
    // אחרי הגשר — נפתח השער אל המאגר (הסיום המקורי)
    if(!hasFlag("gate_open")){ flag("gate_open"); if(typeof unlockDistrict==="function") unlockDistrict("reservoir"); toast("🌀","הגשר נחצה — מאגר החלומות נפתח. הקצה האחרון מחכה."); }
    journal("הגשר נחצה: העיר והדמיון הם מקום אחד"); autosave(); }}],

/* — סיבוב הפרידה בעיר — */
d_citywalk_done:[
  {s:"n", t:"אורי עוצר בסמטה הראשונה. הפח עם העין הראשונה עדיין שם. הצבע דהה קצת. זה רק עושה אותו אמיתי יותר."},
  {s:"eilam", t:"התחלתי פה. עין אחת על פח. חשבתי שאני מקשט. הבנתי שאני מזכיר."},
  {s:"dan", t:"העיר הזאת הייתה אפורה כשהגעת. עכשיו היא לא מפסיקה לדבר. עשית את זה."},
  {s:"eilam", t:"עשינו. כולנו. גם אפר, מהמושב האחורי."},
  {end:()=>{ flag("citywalk_done"); qDone("q_citywalk"); addXP(18,"סיבוב פרידה בעיר שהשתנתה"); autosave(); }}],
});

/* ---------- פרק 3: סצנות ---------- */
Object.assign(SCENES, {
  notmydept:{ name:"מחלקת 'זה לא אצלנו'", icon:"🏢", bg:"notmydept",
    hotspots:[
      {id:"notus_desk", x:26, y:46, icon:"🤷", label:"מר הפניה", kind:"talk",
        run(){ if(!hasFlag("met_notus")) dlg("d_notus_first");
          else if(G.quests.q_notus_help==="active" && !hasFlag("notus_helped")) dlg("d_notus_help");
          else say([{s:"notus",t:"מאז שטיפלתי בבקשה שלך בעצמי — אנשים מודים לי. זה מוזר. אני עדיין מתרגל. אבל אני לא מפנה יותר."}]); }},
      {id:"referral_hall", x:50, y:58, icon:"↪️", label:"מסדרון ההפניות (קרב)", kind:"fight", cond:()=>!patrolCleared("referral_hall"),
        run(){ battleThen([mob("referral"),mob("passbuck")],{scene:"notmydept"}, ()=>completePatrol("referral_hall",{xp:16,reason:"מסדרון ההפניות נוקה"})); }},
      {id:"holdmusic_spot", x:72, y:44, icon:"🎵", label:"אזור המתנה (קרב)", kind:"fight", cond:()=>!patrolCleared("holdmusic_spot"),
        run(){ battleThen([mob("holdmusic"),mob("notmydept")],{scene:"notmydept"}, ()=>completePatrol("holdmusic_spot",{xp:16,reason:"מוזיקת ההמתנה הושתקה"})); }},
      {id:"complaint_box", x:36, y:70, icon:"📮", label:"תיבת פניות שלא נפתחת", kind:"ex",
        run(){ say([{s:"n",t:"תיבת פניות ציבור, נעולה, מכוסה אבק. מתחת: 'הפניות מטופלות תוך 4-6 שנות אור.'"},{s:"dan",t:"סוף סוף לוח זמנים שמכבד את המורכבות."}]); }},
      {id:"director_office", x:52, y:18, icon:"🏢", label:"לשכת מנהל המחלקה", kind:"fight",
        run(){ if(!hasFlag("res_director")) dlg("d_director_intro"); else say([{s:"n",t:"הדלפקים האינסופיים נעלמו. נשאר שולחן אחד, ועליו שלט: 'האחראי: אני.' המנהל יושב מאחוריו, ולראשונה — עונה."}]); }},
      {id:"exit_map", x:92, y:40, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},
  bridge:{ name:"הגשר אל הדמיון", icon:"🌉", bg:"bridge",
    hotspots:[
      {id:"bridge_mid", x:44, y:44, icon:"🌉", label:"אמצע הגשר", kind:"ex",
        run(){ if(!hasFlag("bridge_crossed")) say([{s:"n",t:"מאמצע הגשר רואים את שני הצדדים בבת אחת: עיר מכוסה עיניים, ודמיון שקיבל צורה. ההבדל ביניהם הולך ומיטשטש."}]); else dlg("d_bridge_cross"); }},
      {id:"keeper_spot", x:44, y:22, icon:"🌉", label:"סף", kind:"fight",
        run(){ if(!hasFlag("met_keeper")) dlg("d_bridge_first");
          else if(!hasFlag("res_bridge_keeper")) dlg("d_bridge_boss");
          else if(!hasFlag("bridge_crossed")) dlg("d_bridge_cross");
          else say([{s:"keeper",t:"הגשר פתוח לשני הכיוונים עכשיו. הדמיון מבקר בעיר, העיר מבקרת בדמיון. כך זה תמיד היה אמור להיות."}]); }},
      {id:"doubt_edge", x:22, y:60, icon:"🌁", label:"שפת הערפל (קרב)", kind:"fight", cond:()=>hasFlag("met_keeper") && !patrolCleared("doubt_edge"),
        run(){ battleThen([mob("doubt_mist"),mob("half_thought")],{scene:"bridge"}, ()=>completePatrol("doubt_edge",{xp:18,reason:"ערפל הספק התפזר"})); }},
      {id:"daydream_rail", x:66, y:60, icon:"☁️", label:"מעקה החלומות (קרב)", kind:"fight", cond:()=>hasFlag("met_keeper") && !patrolCleared("daydream_rail"),
        run(){ battleThen([mob("daydream"),mob("bridge_toll")],{scene:"bridge"}, ()=>completePatrol("daydream_rail",{xp:18,reason:"המעבר פתוח"})); }},
      {id:"exit_map", x:90, y:44, icon:"🗺️", label:"שער העיר — יציאה למפה", kind:"exit", run(){ openMap(); }},
    ]},
});

/* ---------- פרק 3: נקודת הפתיחה (בסמטה, אחרי אפר) ---------- */
SCENES.alley.hotspots.push(
  {id:"ch3_morning", x:88, y:34, icon:"🌅", label:"הקיר הראשון, בוקר חדש", kind:"ex",
    cond:()=>hasFlag("res_fred") && !hasFlag("ch3_open"),
    run(){ dlg("d_ch3_open"); }},
  {id:"citywalk_spot", x:6, y:56, icon:"💛", label:"סיבוב פרידה — פחמון", kind:"ex",
    cond:()=>hasFlag("bridge_crossed") && !hasFlag("citywalk_done"),
    run(){ dlg("d_citywalk_done"); }}
);


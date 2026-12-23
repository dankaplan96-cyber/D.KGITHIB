
(function(){
  'use strict';
  const LM_VERSION='0.17.0';
  const LM_VERSION_LABEL='גרסה 0.54';
  const GAME_HE='לא מאושר';
  window.LM_GAME_VERSION=LM_VERSION;
  window.LM_GAME_TITLE_HE=GAME_HE;

  function safe(fn,fallback){try{return fn()}catch(e){console.warn('[LM v0.10.0]',e);return fallback}}
  function E(id){return document.getElementById(id)}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
  function ready(fn){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fn,{once:true}); else fn(); }
  function flagSafe(f){ if(typeof flag==='function') flag(f); else if(window.G){G.flags=G.flags||{};G.flags[f]=true;} }
  function hasFlagSafe(f){ return safe(()=> typeof hasFlag==='function'?hasFlag(f):!!(window.G&&G.flags&&G.flags[f]),false); }
  function toastSafe(ic,t,cls){ safe(()=>{ if(typeof toast==='function') toast(ic,t,cls); }); }
  function saySafe(lines,cb){ safe(()=>{ if(typeof say==='function') say(lines,cb); else if(cb) cb(); }); }
  function qStartSafe(id){ safe(()=>{ if(typeof qStart==='function') qStart(id); }); }
  function qDoneSafe(id){ safe(()=>{ if(typeof qDone==='function') qDone(id); }); }
  function addArtSafe(scene,n,why){ safe(()=>{ if(typeof addArt==='function') addArt(scene,n,why); }); }
  function addXPSafe(n,why){ safe(()=>{ if(typeof addXP==='function') addXP(n,why); }); }
  function journalSafe(t){ safe(()=>{ if(typeof journal==='function') journal(t); }); }
  function unlockSketchSafe(id){ safe(()=>{ if(typeof unlockSketchEntry==='function') unlockSketchEntry(id); }); }
  function addGallerySafe(obj){ safe(()=>{ if(typeof addGallery==='function') addGallery(obj); }); }
  function openMapSafe(){ safe(()=>{ if(typeof openMap==='function') openMap(); }); }

  ready(()=>safe(()=>{
    LM_SET_TITLE();
    const logo=E('title-logo'); if(logo) logo.textContent=GAME_HE;
    /* [fix] title subtitle has ONE owner (lm-013-lifecycle); superseded writer removed */
    const pill=E('lm-version-pill');
    if(pill) pill.innerHTML='<span>🎮</span><b>'+esc(GAME_HE)+'</b><span>'+esc(LM_VERSION_LABEL)+'</span>';
    else if(logo){ const p=document.createElement('div'); p.id='lm-version-pill'; p.innerHTML='<span>🎮</span><b>'+esc(GAME_HE)+'</b><span>'+esc(LM_VERSION_LABEL)+'</span>'; logo.insertAdjacentElement('afterend',p); }
    const vb=E('version-badge'); if(vb) vb.textContent=GAME_HE+' · '+LM_VERSION_LABEL;
  }));

  function ch4Toast(title,body){
    if(document.body.classList.contains('reduce-motion')) return;
    const old=document.querySelector('.lm-ch4-reply'); if(old) old.remove();
    const d=document.createElement('div'); d.className='lm-ch4-reply';
    d.innerHTML='<b>'+esc(title)+'</b><br>'+esc(body);
    document.body.appendChild(d); setTimeout(()=>{if(d.parentNode)d.remove();},4200);
  }

  function ensureCh4(){
    if(!window.G) return null;
    G.lm100=G.lm100||{cityReplies:{},replyCount:0,opened:false};
    return G.lm100;
  }
  function ch4ReplyCount(){ const L=ensureCh4(); return L?Object.keys(L.cityReplies||{}).length:0; }
  function ch4Reply(id,label,voice,opts){
    opts=opts||{}; const L=ensureCh4(); if(!L) return;
    if(L.cityReplies[id]){ saySafe([{s:'city_voice',t:'כבר עניתי כאן. לא כל דבר צריך עוד שכבה.'},{s:'dan',t:'משפט שהייתי מדפיס על חולצה, אם לא הייתי מתבייש.'}]); return; }
    L.cityReplies[id]={label,voice,at:Date.now()}; L.replyCount=ch4ReplyCount();
    flagSafe('ch4_reply_'+id);
    qStartSafe('q_ch4_city_voice');
    addArtSafe(window.G&&G.scene?G.scene:'citytalk', opts.art||10, 'העיר ענתה');
    addXPSafe(opts.xp||8,'תגובה של העיר');
    addGallerySafe({title:'העיר ענתה — '+label,where:opts.where||'השכונה שמתחילה לענות',note:voice,effect:'תגובה '+L.replyCount+'/3'});
    unlockSketchSafe('ch4_city_reply_e');
    ch4Toast('העיר ענתה', voice);
    journalSafe('תגובה של העיר: '+label+' — '+voice);
    if(L.replyCount>=3 && !hasFlagSafe('ch4_three_replies')){
      flagSafe('ch4_three_replies');
      unlockSketchSafe('ch4_three_replies_e');
      toastSafe('🎤','משהו בעיר התחיל לשיר. מקור הקול נפתח במפה.','quest');
      saySafe([
        {s:'city_voice',t:'שלוש פינות ענו. עכשיו יש קול שלא בא מקיר אחד.'},
        {s:'eilam',t:'זה יפה או מטריד?'},
        {s:'dan',t:'שאלה מצוינת. אני בוחר יפה, כי כבר יצאנו מהבית.'}
      ],()=>{ if(typeof updateObjective==='function') updateObjective(); if(typeof autosave==='function') autosave(); });
    } else {
      safe(()=>{ if(typeof updateObjective==='function') updateObjective(); if(typeof autosave==='function') autosave(); });
    }
  }
  window.lmCh4Reply=ch4Reply;

  // רקעים חדשים, בלי ספריות חיצוניות.
  safe(()=>{
    if(typeof BGS!=='undefined' && typeof bgSVG==='function'){
      BGS.ch4street = ()=>bgSVG({sky:['#14243b','#3a2447'],glow:'#a9f0ff',win:'#ffd166',ground:'#1b1620',
        buildings:[{x:0,w:32,h:62,c:'#2b2430'},{x:36,w:30,h:48,c:'#33293b'},{x:112,w:34,h:70,c:'#262637'},{x:150,w:28,h:54,c:'#31243a'}],
        deco:[{x:18,y:78,s:13,t:'🗑️'},{x:47,y:58,s:10,t:'👁️'},{x:78,y:50,s:11,t:'💬'},{x:108,y:72,s:12,t:'🚏'},{x:136,y:56,s:11,t:'⚡'},{x:90,y:32,s:9,t:'🪟',o:.65},{x:28,y:34,s:8,t:'🪩',o:.55}]});
      BGS.answerwall = ()=>bgSVG({sky:['#1a1724','#372136'],glow:'#ff6fb2',win:'#a9f0ff',ground:'#21131d',
        buildings:[{x:0,w:44,h:52,c:'#281f2e'},{x:126,w:52,h:58,c:'#2d2235'}],
        deco:[{x:50,y:58,s:22,t:'🧱'},{x:76,y:60,s:13,t:'💬'},{x:102,y:58,s:13,t:'👁️'},{x:126,y:70,s:11,t:'🪧'},{x:28,y:76,s:12,t:'📮'},{x:146,y:38,s:8,t:'✨',o:.6}]});
    }
  });

  // דוברים, משימות, קודקס ומחברת.
  safe(()=>{
    if(typeof SPEAKERS!=='undefined') Object.assign(SPEAKERS,{
      city_voice:{name:'מרחב',face:'🌆',color:'#a9f0ff'},
      child:{name:'ליבי',face:'🧒',color:'#ffd166'},
      choir:{name:'מקהלת ההד',face:'🎤',color:'#ffb3d7'},
      answerwall:{name:'קיר ההדים',face:'🧱',color:'#a9f0ff'},
      busstop:{name:'תחנה תשע',face:'🚏',color:'#b7d7ff'}
    });
    if(typeof QUESTS!=='undefined') Object.assign(QUESTS,{
      q_ch4_city_voice:{name:'מרחב',icon:'🌆',main:true,cat:'story',hint:'מצא שלוש פינות שכבר לא רוצות רק להסתכל — הן רוצות לענות.',desc:'אחרי שהדמיון והעיר התחילו להתערבב, חלקים בעיר התחילו לדבר בחזרה. אסוף שלוש תגובות בלי לבקש אישור.'},
      q_ch4_answerwall:{name:'קיר ההדים',icon:'🧱',main:true,cat:'story',hint:'לך אל הקיר החדש. הפעם הוא לא מחכה שתצייר עליו — הוא מחכה שתענה לו.',desc:'העיר כבר לא רק מקבלת אמנות. היא שואלת מה אורי באמת רוצה לומר.'}
    });
    if(typeof CODEX_CHARS!=='undefined') Object.assign(CODEX_CHARS,{
      city_voice:{name:'מרחב',icon:'🌆',role:'דמות־עולם · תגובה',bond:'בפרק 4 העיר מפסיקה להיות רק רקע. היא מחזירה תשובה לפעולות של אורי.',quote:'"אתה ציירת לי עיניים. עכשיו אני יכולה לענות."'},
      choir:{name:'מקהלת ההד',icon:'🎤',role:'בוס · אישור חיצוני',bond:'קול שמבקש שכל דבר יהיה מרגש, מצולם ומאושר על ידי קהל.',quote:'"אבל מישהו ראה? מישהו אמר שזה טוב?"',tip:'לא צריך להרשים אותה. צריך להמשיך גם כשאין מחיאות כפיים.'},
      answerwall:{name:'קיר ההדים',icon:'🧱',role:'בוס · שיחה עם היצירה',bond:'הקיר הראשון שלא שותק. הוא לא אויב, הוא מבחן: האם אורי מצייר כדי לקבל תשובה, או כי יש לו מה להגיד.',quote:'"אם אני עונה לך — מה תעשה עם זה?"'}
    });
    if(typeof SKETCH_ENTRIES!=='undefined') Object.assign(SKETCH_ENTRIES,{
      ch4_open_e:{type:'פרק',icon:'🌆',title:'פרק 4 — העיר עונה',sketch:'אחרי שהגשר נפתח, העיר הפסיקה להיות תפאורה. היא התחילה להחזיר משפטים קצרים מפחים, שלטים וארונות חשמל.',eilam:'ציירתי כדי שמישהו יראה. לא חשבתי שהעיר תענה.',dan:'אמרתי לך שהפח היה יותר מדי קשוב.'},
      ch4_city_reply_e:{type:'רגע',icon:'💬',title:'תגובה ראשונה של העיר',sketch:'לא עוד רק עין על פח. פינה קטנה בעיר מחזירה משפט משלה.',eilam:'זה לא שלי לגמרי יותר. זה מוזר. טוב מוזר.',dan:'זה הרגע שבו אני מפסיק להתווכח עם פחים. אולי.'},
      ch4_three_replies_e:{type:'התקדמות',icon:'🎤',title:'שלוש תשובות',sketch:'שלושה מקומות ענו, וכל תשובה הייתה קטנה. דווקא בגלל זה היא הרגישה אמיתית.',eilam:'לא קיבלתי פרס גדול. קיבלתי תחושה שהעיר זזה איתי.',dan:'שלוש פינות בעיר אמרו משהו. אף אחת לא ביקשה טופס. התקדמות.'},
      ch4_choir_e:{type:'בוס',icon:'🎤',title:'מקהלת ההד',sketch:'מקהלה שמודדת כל פעולה לפי מחיאות כפיים. כשאף אחד לא מוחא, היא נבהלת.',eilam:'אני רוצה שיראו. אני פשוט לא רוצה שזה יהיה התנאי.',dan:'מחיאות כפיים זה נחמד. נשימה זה דחוף יותר.'},
      ch4_answerwall_e:{type:'מקום',icon:'🧱',title:'קיר ההדים',sketch:'קיר שלא מחכה לצבע. הוא שואל בחזרה, ומכריח את אורי להבין שהיצירה לא תמיד צריכה תגובה כדי להיות אמיתית.',eilam:'אם הקיר שותק, זה לא אומר שנכשלתי.',dan:'סוף סוף קיר שיודע לנהל שיחה. עדיין פחות עקשן ממני.'}
    });
    if(typeof CITY_RESPONSES!=='undefined') CITY_RESPONSES.push(
      {minArt:95,who:'תחנת אוטובוס',icon:'🚏',t:'חיכיתי שנים למישהו שיכתוב עליי משהו שלא קשור ללוחות זמנים. עכשיו אני מחכה יותר יפה.'},
      {minArt:100,who:'העיר',icon:'🌆',t:'אתה לא רק משאיר סימנים. אתה מלמד אותי לענות.'}
    );
  });

  // אויבים ובוסים של הפרק.
  safe(()=>{
    if(typeof MOBS!=='undefined') Object.assign(MOBS,{
      applause_mote:{name:'מחיאת כפיים קטנה מדי',icon:'👏',hp:64,atk:8,xp:18,cr:3,weakTo:['talk']},
      echo_note:{name:'הד חוזר',icon:'💬',hp:76,atk:10,xp:22,cr:4,weakTo:['mirror']}
    });
    if(typeof BOSSES!=='undefined') Object.assign(BOSSES,{
      citychoir:{id:'citychoir',name:'מקהלת ההד',icon:'🎤',hp:330,atk:13,xp:130,cr:16,boss:true,theme:'אישור חיצוני',mechanicHint:'לומד: דיבור והגנה בונים יציבות גם כשאין מחיאות כפיים. התקפה לבד לא מספיקה.',
        intro:'במרכז השכונה עומדת מקהלה של קולות קטנים: וואו? ראיתם? אהבתם? אם אין מחיאות כפיים — אולי זה לא קרה.',
        acts:[{t:'המקהלה מודדת אתכם לפי הקהל. הצורך באישור עולה.',pow:1},{t:'"אבל מי ראה את זה?" — חרדה עולה בגל קטן.',pow:.6,all:true},{t:'היא מוחאת כפיים לעצמה, רק כדי שלא יהיה שקט.',pow:1.1}],
        talks:[
          {t:'"זה קרה גם אם אף אחד לא מחא כפיים."',und:24,reply:'המקהלה מאבדת חצי טון. "אבל... איך יודעים?"'},
          {t:'"אני רוצה שיראו. אני לא רוצה שזה ינהל אותי."',und:30,req:20,reply:'הקולות מתפצלים: חלק רוצים קהל, חלק רק רוצים להמשיך לשיר.'},
          {t:'"גם שיר קטן הוא שיר."',und:36,req:35,reply:'המקהלה שרה שורה אחת בלי לבדוק אם מישהו הקליט.'}
        ],
        peaceText:'המקהלה לא נעלמת. היא פשוט מפסיקה לדרוש וואו אחרי כל נשימה. קול אחד נשאר ואומר: "אפשר לשיר גם בלי לבדוק מי הקשיב."',
        forceText:'הקולות מתפזרים כמו ניירות אחרי הופעה. נשאר שקט לא מושלם — וזה דווקא נעים.',
        creative:{label:'לצייר במה קטנה בלי קהל',icon:'🎤',pigCost:5,reqLevel:7,hint:'המקהלה רוצה אולם מלא. תן לה במה קטנה מספיק כדי לשיר לעצמה.',winText:'אורי מצייר במה בגודל כף יד. אין קהל. אין תאורה. המקהלה עומדת עליה ושרה משפט אחד. זה מספיק.'}
      },
      answerwall:{id:'answerwall',name:'קיר ההדים',icon:'🧱',hp:410,atk:14,xp:150,cr:18,boss:true,theme:'יצירה בלי אישור',mechanicHint:'לומד: דיבור מבהיר כוונה, הגנה שומרת על שקט פנימי, התקפה בונה פיגמנט רק אם לא רודפים אחרי תשובה.',
        intro:'הקיר לא לבן. הוא גם לא צבעוני. הוא בדיוק באמצע — כמו שאלה שלא החליטה אם להיות שאלה.',
        acts:[{t:'הקיר מחזיר לך את המשפט האחרון בקול של מישהו אחר.',pow:.9},{t:'"ומה אם זה לא מספיק טוב?" — הד חוזר מהלבנים.',pow:.7,all:true},{t:'לבנה אחת זזה ומבקשת תשובה ברורה.',pow:1.15}],
        talks:[
          {t:'"אני לא מצייר כדי שתאשר אותי."',und:26,reply:'הקיר שותק. השקט הזה לא מרגיש כמו סירוב.'},
          {t:'"אני מצייר כי אחרת זה נשאר בפנים."',und:32,req:20,reply:'לבנה אחת מתחממת בצבע ורוד. "זו כבר תשובה," הקיר אומר.'},
          {t:'"אם לא תענה לי — אני עדיין אצייר."',und:42,req:38,reply:'הקיר מחזיר רק מילה אחת: "יופי." הפעם היא לא נשמעת כמו ציון.'}
        ],
        peaceText:'הקיר לא נותן אישור. הוא נותן מקום. זה פחות נוצץ, אבל הרבה יותר שימושי.',
        forceText:'הקיר נסדק ונפתח למעבר. אף אחד לא מחא כפיים. אורי ממשיך בכל זאת.',
        creative:{label:'לצייר תשובה בלי סימן שאלה',icon:'🧱',pigCost:6,reqLevel:7,hint:'הקיר מחכה שתבקש תשובה. הפתרון הוא להגיד משהו בלי לחכות לה.',winText:'אורי מצייר משפט קטן בתחתית: "אני פה." הקיר לא עונה. העיר כן.'}
      }
    });
  });

  // אזורי פרק 4.
  safe(()=>{
    if(typeof DISTRICTS!=='undefined') Object.assign(DISTRICTS,{
      citytalk:{name:'השכונה שמתחילה לענות',icon:'💬',x:62,y:8,scene:'citytalk',req:'ch4_open'},
      answerwall:{name:'קיר ההדים',icon:'🧱',x:48,y:5,scene:'answerwall',req:'res_citychoir'}
    });
    if(typeof SCENES!=='undefined'){
      SCENES.citytalk={name:'השכונה שמתחילה לענות',icon:'💬',bg:'ch4street',caption:'פחים, ארונות חשמל ושלטים. אותם דברים כמו קודם — רק שעכשיו הם מחזירים משפט.',hotspots:[
        {id:'ch4_intro',x:50,y:48,icon:'🌆',label:'העיר מנסה לדבר',kind:'talk',cond:()=>!hasFlagSafe('ch4_citytalk_intro'),run(){ if(typeof dlg==='function') dlg('d_ch4_citytalk_intro'); else flagSafe('ch4_citytalk_intro'); }},
        {id:'ch4_bin',x:22,y:72,icon:'🗑️',label:'פח שלא רוצה רק להסתכל',kind:'ex',cond:()=>!hasFlagSafe('ch4_reply_bin'),run(){ ch4Reply('bin','הפח שלא רוצה רק להסתכל','אם כבר נתת לי עין, אז אני רוצה גם דעה: אנשים זורקים יותר מדי דברים לפני שהם בודקים אם הם עדיין חיים.',{art:12,xp:8}); }},
        {id:'ch4_electric',x:68,y:54,icon:'⚡',label:'ארון חשמל עם קול נמוך',kind:'ex',cond:()=>!hasFlagSafe('ch4_reply_electric'),run(){ ch4Reply('electric','ארון החשמל עם הקול הנמוך','כל היום אני מחזיק זרם של אחרים. נחמד שמישהו שם לב שגם לי יש קו.',{art:12,xp:8}); }},
        {id:'ch4_bus',x:82,y:72,icon:'🚏',label:'תחנה שמחכה יותר מדי',kind:'ex',cond:()=>!hasFlagSafe('ch4_reply_bus'),run(){ ch4Reply('bus','תחנת האוטובוס שמחכה','אני לא מאחרת. אני פשוט מקום שמלמד אנשים מה הם עושים כשהם עוד לא הגיעו.',{art:10,xp:8}); }},
        {id:'ch4_child',x:44,y:70,icon:'🧒',label:'ליבי',kind:'talk',run(){ if(typeof dlg==='function') dlg('d_ch4_child'); }},
        {id:'ch4_choir',x:54,y:38,icon:'🎤',label:'מקהלת ההד',kind:'fight',cond:()=>ch4ReplyCount()>=3 && !hasFlagSafe('res_citychoir'),run(){ if(typeof dlg==='function') dlg('d_ch4_choir_intro'); else if(typeof startBoss==='function') startBoss('citychoir',{scene:'citytalk'}); }},
        {id:'ch4_patrol',x:16,y:42,icon:'👏',label:'מחיאות כפיים קטנות מדי',kind:'fight',cond:()=>!hasFlagSafe('ch4_patrol_done'),run(){ if(typeof battleThen==='function'&&typeof mob==='function') battleThen([mob('applause_mote'),mob('echo_note')],{scene:'citytalk'},()=>{flagSafe('ch4_patrol_done');addXPSafe(18,'סיור פרק 4');toastSafe('👏','ההד נרגע קצת.');}); }},
        {id:'exit_map',x:92,y:36,icon:'🗺️',label:'חזרה למפה',kind:'exit',run(){openMapSafe();}}
      ]};
      SCENES.answerwall={name:'קיר ההדים',icon:'🧱',bg:'answerwall',caption:'קיר אחד, שאלה אחת, ושקט שלא נשמע כמו עונש.',hotspots:[
        {id:'answerwall_boss',x:52,y:50,icon:'🧱',label:'קיר ההדים',kind:'fight',cond:()=>!hasFlagSafe('res_answerwall'),run(){ if(typeof dlg==='function') dlg('d_ch4_answerwall_intro'); else if(typeof startBoss==='function') startBoss('answerwall',{scene:'answerwall'}); }},
        {id:'answerwall_dan',x:28,y:72,icon:'❤️',label:'רון מסתכל על הקיר',kind:'talk',run(){ saySafe([{s:'dan',t:'אני אוהב קירות שמדברים. הם לפחות לא מבקשים גרסת PDF.'},{s:'eilam',t:'הוא לא נתן לי אישור.'},{s:'dan',t:'מעולה. התקדמנו. עכשיו אתה לא צריך אותו.'}]); }},
        {id:'answerwall_pablo',x:76,y:70,icon:'🐈',label:'פיץ בודק את הלבנים',kind:'talk',cond:()=>typeof inParty==='function'?inParty('pablo'):true,run(){ saySafe([{s:'pablo',t:'מיאו.'},{s:'dan',t:'הוא אומר שהקיר יציב, אבל דרמטי.'},{s:'answerwall',t:'אני שמעתי את זה.'},{s:'pablo',t:'מיאו.'}]); }},
        {id:'answerwall_mark',x:18,y:50,icon:'👁️',label:'עין קטנה על שולי הקיר',kind:'ex',cond:()=>!hasFlagSafe('ch4_reply_answer_eye'),run(){ ch4Reply('answer_eye','העין בשולי הקיר','אני לא המרכז. אני רק מזכירה שגם מה שבשוליים רואה.',{where:'קיר ההדים',art:12,xp:8}); }},
        {id:'exit_map',x:92,y:36,icon:'🗺️',label:'חזרה למפה',kind:'exit',run(){openMapSafe();}}
      ]};
      if(SCENES.bridge && Array.isArray(SCENES.bridge.hotspots) && !SCENES.bridge.hotspots.some(h=>h.id==='ch4_city_call')){
        SCENES.bridge.hotspots.push({id:'ch4_city_call',x:48,y:62,icon:'🌆',label:'העיר קוראת לך',kind:'talk',cond:()=>hasFlagSafe('res_bridge_keeper')&&!hasFlagSafe('ch4_open'),run(){ if(typeof dlg==='function') dlg('d_ch4_open'); else {flagSafe('ch4_open');qStartSafe('q_ch4_city_voice');} }});
      }
    }
  });

  // דיאלוגים של הפרק.
  safe(()=>{
    if(typeof DIALOGS==='undefined') return;
    Object.assign(DIALOGS,{
      d_ch4_open:[
        {s:'bridge_v',t:'הגשר פתוח. זה לא אומר שהעיר סיימה לדבר.'},
        {s:'eilam',t:'חשבתי שכשפותחים גשר, פשוט עוברים.'},
        {s:'city_voice',t:'עברת. עכשיו תסתכל אחורה. השארת לי מספיק עיניים כדי שאוכל לענות.'},
        {s:'dan',t:'אני רק אומר: אם העיר מתחילה לדבר, אני רוצה שזה יהיה בפרוטוקול.'},
        {s:'city_voice',t:'אין פרוטוקול. יש שלוש פינות שמחכות לתשובה.'},
        {s:'n',t:'פרק 4 נפתח: העיר עונה.'},
        {end:()=>{ flagSafe('ch4_open'); qStartSafe('q_ch4_city_voice'); unlockSketchSafe('ch4_open_e'); toastSafe('🌆','אזור חדש נפתח: השכונה שמתחילה לענות','quest'); if(typeof updateObjective==='function') updateObjective(); if(typeof autosave==='function') autosave(); }}
      ],
      d_ch4_citytalk_intro:[
        {s:'n',t:'השכונה נראית כמעט רגילה. וזה החלק המוזר.'},
        {s:'eilam',t:'אני שומע משהו.'},
        {s:'dan',t:'אם זה הפח, תגיד לו שאני מתנצל על דברים שאמרתי בעבר.'},
        {s:'city_voice',t:'לא פח אחד. שלוש פינות. כל אחת תשובה קטנה. אל תחפש נאום.'},
        {s:'eilam',t:'שלוש תשובות. בלי נאום. נשמע כמו שיפור.'},
        {end:()=>{ flagSafe('ch4_citytalk_intro'); qStartSafe('q_ch4_city_voice'); if(typeof updateObjective==='function') updateObjective(); }}
      ],
      d_ch4_child:[
        {s:'child',t:'אתה זה ששם עיניים על פחים?'},
        {s:'eilam',t:'תלוי מי שואל.'},
        {s:'child',t:'אני שואלת כי הפח ליד הבית שלי נראה פחות עצוב עכשיו.'},
        {s:'dan',t:'ביקורת אמנותית ברמה הכי גבוהה שקיבלנו.'},
        {s:'child',t:'אבל עכשיו הוא כאילו רוצה להגיד משהו. אולי תקשיב לו?'},
        {end:()=>{ flagSafe('ch4_child_hint'); toastSafe('💬','רמז: חפש שלוש פינות שמחזירות תשובה.'); }}
      ],
      d_ch4_choir_intro:[
        {s:'choir',t:'ראינו. שמענו. ספרנו. אבל מי אמר וואו?'},
        {s:'eilam',t:'זה באמת הקריטריון?'},
        {s:'choir',t:'אם אף אחד לא אמר וואו, איך תדע שזה היה שווה?'},
        {s:'dan',t:'אני אמרתי וואו בפנים. יש לי פנים מורכבות.'},
        {s:'andy',t:'שאלה קצרה: האם הצורך שיראו אותך הפך לתנאי להמשיך?',cond:()=>typeof inParty==='function'&&inParty('andy')},
        {end:()=>{ if(typeof startBoss==='function') startBoss('citychoir',{scene:'citytalk'}); }}
      ],
      d_ch4_answerwall_intro:[
        {s:'answerwall',t:'ציירת עליי בראש עוד לפני שהגעת.'},
        {s:'eilam',t:'אתה קיר. איך אתה יודע?'},
        {s:'answerwall',t:'קירות שומעים את כל המשפטים שאנשים לא אומרים.'},
        {s:'dan',t:'זה מלחיץ. אבל גם חוסך טיפול זוגי עם נדל"ן.'},
        {s:'answerwall',t:'אם אני לא אענה לך — תצייר בכל זאת?'},
        {s:'eilam',t:'...בשביל זה באתי לבדוק.'},
        {end:()=>{ if(typeof startBoss==='function') startBoss('answerwall',{scene:'answerwall'}); }}
      ],
      d_ch4_complete:[
        {s:'n',t:'הקיר שותק. הפעם השקט לא אומר כלום רע.'},
        {s:'eilam',t:'רציתי תשובה. קיבלתי מקום.'},
        {s:'dan',t:'מקום זה מעולה. תשובות עושות רעש, מקום נותן לנשום.'},
        {s:'city_voice',t:'אתה לא צריך שכל העיר תענה. מספיק שאתה ממשיך לדבר.'},
        {end:()=>{ flagSafe('ch4_complete'); qDoneSafe('q_ch4_answerwall'); unlockSketchSafe('ch4_answerwall_e'); if(typeof autosave==='function') autosave(); }}
      ]
    });
  });

  // פתיחת פרק 4 לאחר סף, והשלמת בוסים.
  safe(()=>{
    if(typeof afterBoss==='function' && !window.__LM100_AFTER_BOSS__){
      window.__LM100_AFTER_BOSS__=true;
      const raw=afterBoss;
      afterBoss=function(b,peace){
        const r=raw.apply(this,arguments);
        if(b && b.id==='bridge_keeper' && !hasFlagSafe('ch4_open')){
          toastSafe('🌆','משהו בעיר קורא לך מהגשר.','quest');
          unlockSketchSafe('ch4_open_e');
        }
        if(b && b.id==='citychoir'){
          flagSafe('res_citychoir'); qDoneSafe('q_ch4_city_voice'); qStartSafe('q_ch4_answerwall'); unlockSketchSafe('ch4_choir_e');
          toastSafe('🧱','אזור חדש נפתח: קיר ההדים','quest');
        }
        if(b && b.id==='answerwall'){
          flagSafe('res_answerwall'); unlockSketchSafe('ch4_answerwall_e');
          G.flags.ch4_epilogue_pending=true;
        }
        return r;
      };
    }
    if(typeof enterScene==='function' && !window.__LM100_ENTER_SCENE__){
      window.__LM100_ENTER_SCENE__=true;
      const rawEnter=enterScene;
      enterScene=function(id,keep){
        const r=rawEnter.apply(this,arguments);
        if(id==='bridge' && hasFlagSafe('res_bridge_keeper') && !hasFlagSafe('ch4_open')){
          setTimeout(()=>toastSafe('🌆','העיר קוראת לך. חפש את הנקודה הזוהרת על הגשר.'),700);
        }
        return r;
      };
    }
  });

  // Objective patch: פרק 4 לפני fallback של היעד הקיים.
  safe(()=>{
    if(typeof getCurrentObjective==='function' && !window.__LM100_OBJECTIVE__){
      window.__LM100_OBJECTIVE__=true;
      const raw=getCurrentObjective;
      getCurrentObjective=function(){
        if(window.G && G.started){
          if(hasFlagSafe('res_bridge_keeper') && !hasFlagSafe('ch4_open')) return {scene:'bridge',hotspot:'ch4_city_call',short:'העיר קוראת',text:'🌆 חזור לגשר. העיר התחילה לענות.'};
          if(hasFlagSafe('ch4_open') && !hasFlagSafe('res_citychoir')){
            const c=ch4ReplyCount();
            if(c<3) return {scene:'citytalk',hotspot:'ch4_bin',short:'אסוף תשובות מהעיר ('+c+'/3)',text:'💬 לך לשכונה שמתחילה לענות ומצא שלוש פינות שמחזירות משפט.'};
            return {scene:'citytalk',hotspot:'ch4_choir',short:'התמודד עם המקהלה',text:'🎤 שלוש תשובות נאספו. פגוש את מקהלת ההד.'};
          }
          if(hasFlagSafe('res_citychoir') && !hasFlagSafe('res_answerwall')) return {scene:'answerwall',hotspot:'answerwall_boss',short:'קיר ההדים',text:'🧱 לך אל קיר ההדים. הפעם הוא שואל אותך.'};
        }
        return raw.apply(this,arguments);
      };
    }
    if(typeof lmCurrentObjectiveDetail==='function' && !window.__LM100_OBJECTIVE_DETAIL__){
      window.__LM100_OBJECTIVE_DETAIL__=true;
      const rawD=lmCurrentObjectiveDetail;
      lmCurrentObjectiveDetail=function(){
        if(window.G && G.started){
          if(hasFlagSafe('res_bridge_keeper') && !hasFlagSafe('ch4_open')) return {title:'פרק 4 מחכה',next:'חזור לגשר וחפש את הקול של העיר.',where:'הגשר אל הדמיון',scene:'bridge',why:'אחרי שהעיר קיבלה עיניים, היא מתחילה לענות.',hint:'אין כאן ספוילר — רק נקודה חדשה על הגשר.'};
          if(hasFlagSafe('ch4_open') && !hasFlagSafe('res_citychoir')){
            const c=ch4ReplyCount();
            if(c<3) return {title:'העיר עונה',next:'אסוף שלוש תשובות מפחים, ארונות חשמל ותחנות.',where:'השכונה שמתחילה לענות',scene:'citytalk',why:'תחושת התקדמות דרך תגובה של העולם, לא דרך עוד ציוד.',hint:'חפש 💬/🗑️/⚡/🚏. כל תשובה היא מיני הישג.'};
            return {title:'מקהלת ההד',next:'גש למרכז השכונה והתמודד עם הצורך באישור חיצוני.',where:'השכונה שמתחילה לענות',scene:'citytalk',why:'הבוס מלמד להמשיך גם בלי מחיאות כפיים.',hint:'דיבור והגנה חשובים יותר מעוד נזק.'};
          }
          if(hasFlagSafe('res_citychoir') && !hasFlagSafe('res_answerwall')) return {title:'קיר ההדים',next:'לך אל הקיר החדש. אל תחפש אישור — חפש משפט שלך.',where:'קיר ההדים',scene:'answerwall',why:'סיום הפרק בודק אם היצירה עומדת גם בלי תגובה חיצונית.',hint:'נסה לדבר עם הקיר לפני כוח.'};
        }
        return rawD.apply(this,arguments);
      };
    }
  });
})();

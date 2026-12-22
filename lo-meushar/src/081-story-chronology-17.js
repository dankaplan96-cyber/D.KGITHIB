
Object.assign(QUESTS,{q_eye_first:{name:'העין הראשונה',icon:'👁️',desc:'הדביקו עין ראשונה בסמטה.'},q_city_reacts:{name:'העיר שמה לב',icon:'📋',desc:'פגשו את פקח חותם בסמטה לאחר משימת העיניים.'}});
/* One ordered story model drives objectives, travel and encounter prerequisites. */
const STORY17=[];
const storyFlag17=f=>!!G?.flags?.[f];
function storyStep17(id,chapter,scene,hotspot,title,done,extra={}){STORY17.push({id,chapter,scene,hotspot,title,done,...extra});}
const sf17=(id,c,s,h,t,f,e)=>storyStep17(id,c,s,h,t,()=>storyFlag17(f),e);
const party17=id=>G.party.includes(id);
const eyes17=()=>G.quests.q_eyes==='done'||G.eyesPlaced>=EYE_TARGET;
const mirrors17=()=>G.quests.q_mirrors==='done'||G.mirrorsPlaced>=MIRROR_TARGET;
sf17('wall',1,'alley','wall','התמודדו עם סיד — מוחק הצבע בקיר הגדול','beat_malbin',{boss:'malbin'});
sf17('adi',1,'alley','adi','דברו עם יערה וקבלו מדבקות עיניים','q_eyes_started');
storyStep17('first_eye',1,'alley','eyespot1','הדביקו עין ראשונה בסמטה',()=>G.eyesPlaced>=1||eyes17(),{target:()=>nearestEyeSpot()});
storyStep17('dan',1,'alley','dan','חזרו לרון כדי שיצטרף למסע',()=>party17('dan'));
storyStep17('eyes',1,'alley','eyespot3','השלימו חמש עיניים ברחבי הסמטה והשוק',eyes17,{target:()=>nearestEyeSpot(),count:()=>`${Math.min(G.eyesPlaced||0,5)}/5`});
sf17('inspector',1,'alley','inspector','דברו עם פקח חותם בסמטה','met_inspector');
sf17('parade',1,'market','parade_sq','גשו לכיכר המצעד בשוק','res_parade',{boss:'parade'});
storyStep17('andy',1,'market','andy_m','דברו עם אסף וקבלו מראות',()=>party17('andy'));
storyStep17('mirrors',1,'market','mirrorspot2','הציבו ארבע מראות בסמטה ובשוק',mirrors17,{target:()=>nearestMirrorSpot(),count:()=>`${Math.min(G.mirrorsPlaced||0,4)}/4`});
sf17('judge',1,'clock','judge_hall','התמודדו עם השופט במגדל השעון','res_judge',{boss:'judge'});
storyStep17('nora',1,'roof','nora','צרפו את תמר לפני העלייה לקן',()=>party17('nora'));
sf17('bird',1,'roof','nest','גשו עם תמר אל מלך הציפורים','res_birdking',{boss:'birdking'});
storyStep17('miko',1,'factory','miko','צרפו את מיקה לפני הכניסה לאולם המכונות',()=>party17('miko'));
sf17('mother',1,'factory','mother_hall','התמודדו עם גברת קיטור','res_mother',{boss:'mother'});
sf17('train',1,'station','silent','התמודדו עם רכבת הדממה','res_train',{boss:'train'});
sf17('leech',1,'under','leech_lair','השיבו את הזיכרונות בעיר התחתית','res_leech',{boss:'leech'});
sf17('ch2',2,'alley','ch2_notice','חזרו לסמטה וקראו את המודעה העירונית','ch2_open');
sf17('uniform',2,'cityhall_low','uniform_hall','פגשו את המנהל סרגל','res_uniform',{boss:'uniform'});
sf17('eraser',2,'trash_archive','eraser_den','מצאו את מוחק המדבקות בארכיון הפחים','res_eraser',{boss:'eraser'});
sf17('landlord',2,'baryohai','yechiel_l','דברו עם אבנר על דרישות ועד הבית','met_yechiel_l');
sf17('vaad',2,'baryohai','vaad_door','התמודדו עם ועד הבית בבר יוחאי 3','res_vaad',{boss:'vaad'});
sf17('client_meet',2,'printshop','client_sp','שמעו את בקשת הלקוח בבית הדפוס','met_client');
sf17('client',2,'printshop','client_desk','התמודדו עם מר תיקונים בבית הדפוס','res_client',{boss:'client'});
sf17('fred_name',2,'printshop','fred_echo','הקשיבו לקול בין מכונות הדפוס','fred_named');
sf17('fred',2,'fredroom','fred_door','היכנסו יחד לחדר של אפר','res_fred',{boss:'fred'});
sf17('ch3',3,'alley','ch3_morning','חזרו לקיר הראשון לבוקר שאחרי אפר','ch3_open');
sf17('director',3,'notmydept','director_office','הגיעו למנהל מחלקת זה לא אצלנו','res_director',{boss:'director'});
sf17('keeper_meet',3,'bridge','keeper_spot','דברו עם סף','met_keeper');
sf17('keeper',3,'bridge','keeper_spot','התמודדו עם סף','res_bridge_keeper',{boss:'bridge_keeper'});
sf17('bridge_cross',3,'bridge','bridge_mid','גשו לאמצע הגשר וחצו אותו יחד','bridge_crossed');
sf17('ch4',4,'bridge','ch4_city_call','הקשיבו לקריאת העיר בצדו השני של הגשר','ch4_open');
sf17('city_intro',4,'citytalk','ch4_intro','הקשיבו לשכונה שמתחילה לענות','ch4_citytalk_intro');
storyStep17('replies',4,'citytalk','ch4_bin','אספו שלוש תשובות שונות מהעיר',()=>storyFlag17('ch4_three_replies')||Object.keys(G.lm100?.cityReplies||{}).length>=3,{target:()=>{
 const candidates=[['bin','ch4_bin'],['electric','ch4_electric'],['bus','ch4_bus']];
 const next=candidates.find(([key])=>!storyFlag17('ch4_reply_'+key)&&!G.lm100?.cityReplies?.[key]);
 return {scene:'citytalk',id:next?.[1]||'ch4_bin'};
},count:()=>`${Math.min(Object.keys(G.lm100?.cityReplies||{}).length,3)}/3`});
sf17('choir',4,'citytalk','ch4_choir','פגשו את המקהלה לאחר שלוש התשובות','res_citychoir',{boss:'citychoir'});
sf17('answerwall',4,'answerwall','answerwall_boss','התמודדו עם קיר ההדים','res_answerwall',{boss:'answerwall'});
sf17('ch4_close',4,'answerwall','story_ch4_close','סיימו את השיחה ליד הקיר','ch4_complete');
sf17('shadow',5,'reservoir','finale','היכנסו למאגר החלומות ופגשו את הצל','res_shadow',{boss:'shadow'});
function storyIndex17(){if(!G||!G.started)return 0;if(storyFlag17('res_shadow'))return STORY17.length;const i=STORY17.findIndex(s=>!s.done());return i<0?STORY17.length:i;}
function storyReady17(id){const i=STORY17.findIndex(s=>s.id===id);return i>=0&&storyIndex17()>=i;}
function storyDistrictAllowed17(id){
 if(!G||!G.started)return id==='alley';
 if(storyFlag17('res_shadow'))return id!=='kibbutz'||storyFlag17('kibbutz_open');
 const first={alley:'wall',market:'eyes',clock:'judge',roof:'nora',factory:'miko',station:'train',under:'leech',cityhall_low:'uniform',trash_archive:'eraser',baryohai:'landlord',printshop:'client_meet',fredroom:'fred',notmydept:'director',bridge:'keeper_meet',citytalk:'city_intro',answerwall:'answerwall',reservoir:'shadow'};
 return first[id]?storyReady17(first[id]):null;
}
function storyObjective17(){
 const i=storyIndex17(),s=STORY17[i];
 if(!s)return {scene:null,hotspot:null,short:'הסיפור הושלם',text:'הסיפור הושלם. אפשר לחזור לעיר, לצייר ולהשלים משימות צד.',chapter:5,step:i};
 const target=s.target?s.target():{scene:s.scene,id:s.hotspot};
 const title=s.title+(s.count?' ('+s.count()+')':'');
 return {scene:target.scene,hotspot:target.id,short:title,text:(s.chapter===5?'סיום':'פרק '+s.chapter)+' · '+title,chapter:s.chapter,step:i};
}
getCurrentObjective=storyObjective17;
function storyObjectiveDetail17(){const o=storyObjective17();return {title:o.text,next:o.short,scene:o.scene,where:o.scene?SCENES[o.scene].name:'העיר הפתוחה',why:'זה השלב הבא בסיפור הראשי. משימות צד נשארות לבחירתך.',hint:'לחיצה על היעד מפנה למקום המתאים. שיחות מסתיימות לפני שהשלב הבא נפתח.'};}
window.lmCurrentObjectiveDetail=storyObjectiveDetail17;
function storyBlocked17(){const o=storyObjective17();toast('🧭','קודם: '+o.short);return false;}
function refreshStory17(){
 if(!G?.started)return;
 // Recover missing quest initialization in existing saves without granting duplicate rewards.
 if(storyFlag17('q_eyes_started')&&!eyes17()){G.quests.q_eyes='active';G.inv.eye_stickers=Math.max(G.inv.eye_stickers||0,EYE_TARGET-(G.eyesPlaced||0));}
 if(party17('andy')&&!mirrors17()){G.quests.q_mirrors='active';G.inv.mirror_shard=Math.max(G.inv.mirror_shard||0,MIRROR_TARGET-(G.mirrorsPlaced||0));}
 if(storyFlag17('ch4_complete'))G.flags.gate_open=true;
 updateObjective();
 if(typeof refreshWorldTasks==='function'&&!document.body.classList.contains('in-combat'))refreshWorldTasks();
}
function endStoryDialog17(id,fn){const steps=DIALOGS[id];if(!steps)return;const last=steps.findLast(s=>typeof s.end==='function');
 if(last){const raw=last.end;last.end=function(){raw();if(fn)fn();refreshStory17();autosave();};}
 else steps.push({end:()=>{if(fn)fn();refreshStory17();autosave();}});
}
endStoryDialog17('d_inspector',()=>{G.flags.met_inspector=true;if(G.quests.q_city_reacts==='active')qDone('q_city_reacts');});
endStoryDialog17('d_client_first',()=>{G.flags.met_client=true;});
endStoryDialog17('d_yechiel_l');
endStoryDialog17('d_andy_join');
endStoryDialog17('d_adi_eyes');
endStoryDialog17('d_ch4_complete');
['d_dan_join','d_nora_join','d_miko_join','d_ch2_notice','d_ch3_open','d_bridge_first','d_ch4_open','d_ch4_citytalk_intro'].forEach(id=>endStoryDialog17(id));
// Crossing comes BEFORE the city calls, and the final gate opens only after chapter four.
const cross=DIALOGS.d_bridge_cross.find(s=>typeof s.end==='function');
cross.end=()=>{if(!storyReady17('bridge_cross'))return storyBlocked17();G.flags.bridge_crossed=true;qDone('q_bridge');qDone('q_notmydept');unlockSketchEntry('city_after_e');journal('הגשר נחצה — העיר מתחילה לענות');refreshStory17();autosave();};
const midpoint=SCENES.bridge.hotspots.find(h=>h.id==='bridge_mid');
midpoint.run=()=>{if(!storyFlag17('res_bridge_keeper'))return storyBlocked17();if(!storyFlag17('bridge_crossed'))dlg('d_bridge_cross');else say([{s:'n',t:'כבר חציתם את הגשר. הדרך חזרה והדרך קדימה נשארות פתוחות.'}]);};
const archive=SCENES.clock.hotspots.find(h=>h.id==='archive');
archive.run=()=>say([{s:'n',t:storyReady17('shadow')?'מאגר החלומות פתוח במפה.':'השער העתיק מוביל אל סוף המסע. לפניו יש עוד דרך בעיר. '+storyObjective17().short}]);
DIALOGS.d_gate_open=[{s:'n',t:'השער למאגר ייפתח לאחר שהעיר תחזיר תשובה.'}];
const closing={id:'story_ch4_close',x:58,y:65,kind:'talk',icon:'💬',label:'השיחה שאחרי הקיר',cond:()=>storyFlag17('res_answerwall')&&!storyFlag17('ch4_complete'),run:()=>dlg('d_ch4_complete')};
SCENES.answerwall.hotspots.push(closing);HOT3D.answerwall=HOT3D.answerwall||{};HOT3D.answerwall.story_ch4_close=[2,3];
// Avoid a premature post-battle conversation about a wall that has not answered yet.
const wallDan=SCENES.answerwall.hotspots.find(h=>h.id==='answerwall_dan');if(wallDan)wallDan.cond=()=>storyFlag17('res_answerwall');
// Gate story interactions as well as travel, including buttons left open during state changes.
for(const [scene,sc] of Object.entries(SCENES))for(const h of sc.hotspots){
 let matching=STORY17.filter(s=>s.scene===scene&&s.hotspot===h.id);
 if(h.id.startsWith('eyespot'))matching=[STORY17.find(s=>s.id==='first_eye')];
 if(h.id.startsWith('mirrorspot'))matching=[STORY17.find(s=>s.id==='mirrors')];
 if(scene==='citytalk'&&['ch4_bin','ch4_electric','ch4_bus'].includes(h.id))matching=[STORY17.find(s=>s.id==='replies')];
 const raw=h.run,cond=h.cond;
 function ready(){const current=matching.find(s=>!s.done())||matching[matching.length-1];return !current||storyReady17(current.id);}
 h.cond=()=>ready()&&(!cond||cond());
 h.run=function(){if(!districtUnlocked(scene)||!ready()||(cond&&!cond()))return storyBlocked17();return raw.apply(this,arguments);};
}
for(const name of ['startBoss','startBossWithPartySelect']){const raw=window[name];window[name]=function(id,...args){const s=STORY17.find(s=>s.boss===id);if(s&&!storyReady17(s.id))return storyBlocked17();return raw.call(this,id,...args);};}
const enterBefore17=enterScene;
enterScene=function(id,...args){refreshStory17();if(!districtUnlocked(id)){storyBlocked17();id=storyObjective17().scene||'alley';}return enterBefore17.call(this,id,...args);};
// Each placement callback is single-use, even if a minigame reports completion twice.
for(const [name,prefix] of [['finishEye','placed_eye_'],['finishMirror','placed_mirror_']]){
 const raw=window[name];window[name]=function(label,good,spot){if(spot&&storyFlag17(prefix+G.scene+'_'+spot))return;const r=raw.apply(this,arguments);refreshStory17();return r;};
}
// Speakers not yet met should not comment on earlier boss introductions.
for(const [id,steps] of Object.entries(DIALOGS))if(id.endsWith('_intro'))for(const s of steps){
 if(['miko','nora','yechiel','latifa'].includes(s.s)){const cond=s.cond;s.cond=()=>party17(s.s)&&(!cond||cond());}
}
const endingBefore17=showEnding;
showEnding=function(){if(!storyFlag17('res_shadow'))return storyBlocked17();CB.ended=true;CB.phase='ended';CB.epoch=(CB.epoch||0)+1;lockInput(false);document.body.classList.remove('in-combat');return endingBefore17.apply(this,arguments);};
// A compact journey view reuses the existing "what now" entry point.
window.lmShowWhatNow=function(){
 const o=storyObjective17(),idx=storyIndex17(),done=STORY17.slice(0,idx);
 modal('המסע שלך','<p><b>'+esc(o.text)+'</b></p><p>מיקום: '+esc(o.scene?SCENES[o.scene].name:'העיר הפתוחה')+'</p><p>הסיפור הראשי: '+idx+' מתוך '+STORY17.length+' שלבים. משימות צד אינן חובה לסיום.</p><details><summary>מה כבר עברנו</summary><ol>'+done.map(s=>'<li>'+esc(s.title)+'</li>').join('')+'</ol></details>',[{t:'הצג במפה',primary:true,fn:()=>openMap()},{t:'סגור'}]);
};

// Late-added story scenes must also have actual 3D interaction positions.
for(const [id,sc] of Object.entries(SCENES)){
 HOT3D[id]=HOT3D[id]||{};
 sc.hotspots.forEach((h,i)=>{if(!HOT3D[id][h.id])HOT3D[id][h.id]=[-4+(i%3)*4,-6+Math.floor(i/3)*4];});
}
if(!ENV3D.citytalk)ENV3D.citytalk={...ENV3D.alley,sky:0x14243b,fog:0x24233b,accent:0xa9f0ff};
if(!ENV3D.answerwall)ENV3D.answerwall={...ENV3D.alley,sky:0x27172c,fog:0x281e34,accent:0xff6fb2};
const afterBefore17=afterBoss;
afterBoss=function(b,peace){const r=afterBefore17.apply(this,arguments);
 const quests={uniform:'q_uniform_op',vaad:'q_clause14',client:'q_print',fred:'q_fredroom',director:'q_notmydept'};
 if(quests[b.id])qDone(quests[b.id]);return r;
};
// This archive collection is optional exploration, not a hidden story prerequisite.
QUESTS.q_binmem.main=false;
progressPct=function(){return storyFlag17('res_shadow')?100:Math.min(99,Math.floor(storyIndex17()/STORY17.length*100));};

const symbolBefore17=finishSelfSymbol;
finishSelfSymbol=function(){if(storyFlag17('res_shadow'))return;if(!storyReady17('shadow'))return storyBlocked17();return symbolBefore17.apply(this,arguments);};


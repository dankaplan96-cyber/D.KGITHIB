
(function(){
  'use strict';
  const VERSION='0.17.0';
  const LABEL='גרסה 0.38 — סאונד חלק ופתיחה כסרט';
  const GAME='לא מאושר';
  const E=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function setVersion(){
    try{ window.LM_GAME_VERSION=VERSION; }catch(e){}
    LM_SET_TITLE();
    const vb=E('version-badge'); if(vb) vb.textContent=GAME+' · '+LABEL;
    const pill=E('lm-version-pill'); if(pill) pill.innerHTML='<span>🎮</span><b>'+GAME+'</b><span>'+LABEL+'</span>';
  }
  function natural(s){
    return String(s??'')
      .replace(/טקסטים קצרים[^<\n]*/g,'')
      .replace(/דיאלוגים קצרים[^<\n]*/g,'')
      .replace(/כל דמות מגיבה אחרת/g,'')
      .replace(/מכה בסיסית[^<\n]*/g,'פגיעה פשוטה.')
      .replace(/התקפה בסיסית/g,'פגיעה פשוטה')
      .replace(/בונה משאב/g,'מחזירה קצת כוח')
      .replace(/בונה פיגמנט/g,'מחזירה קצת צבע')
      .replace(/פעולה בסיסית/g,'פעולה פשוטה')
      .replace(/מכניקת הבוס/g,'מה שהוא מנסה לעשות')
      .replace(/תוצאה:/g,'זה עושה:')
      .replace(/סיכון:/g,'רק תדע:')
      .replace(/עלות: אין/g,'בלי מחיר')
      .replace(/יעד: אויב אחד/g,'על אויב אחד')
      .replace(/undefined|NaN|effectId|object data|JSON/gi,'')
      .replace(/\s{2,}/g,' ')
      .trim();
  }
  function step(s,t){return {s,t};}
  function setDialogs(){
    try{
      if(typeof DIALOGS==='undefined') return;
      Object.assign(DIALOGS,{
        d_opening:[
          step('n','ירושלים בלילה. פח ירוק. קיר עייף. מדבקה אחת בכיס.'),
          step('eilam','אני שם אחת. רק אחת. אם זה מביך — זה מחקר.'),
          step('dan','מחקר עם דבק. סוף סוף אקדמיה שאני מבין.'),
          step('pablo','מיאו.'),
          step('dan','פיץ אישר. מבחינה משפטית זה לא עוזר, אבל זה מרשים.'),
          step('latifa','...'),
          step('eilam','ניקס שופטת אותי.'),
          step('dan','ניקס שופטת את כולנו. תדביק כבר.'),
          {end:()=>{ try{qStart('main');}catch(e){} }}
        ],
        d_dan_join:[
          step('dan','ראיתי את הקיר.'),
          step('eilam','כן.'),
          step('dan','וגם ראיתי את הפרצוף שלך כשניסית להעמיד פנים שזה רק צבע.'),
          step('eilam','זה לא רק צבע.'),
          step('dan','ברור שלא. אז אתה מצייר. הם מוחקים. אתה מצייר שוב. ואני בא איתך. אין פה הצבעה.'),
          {ch:[{t:'"אתה תמיד מדבר כאילו זה פשוט."',go:'soft'},{t:'"אתה יודע שזה מסובך."',go:'hard'}]},
          {lbl:'hard'},
          step('dan','ברור שזה מסובך. לכן אני פה, כדי להגיד דברים מטופשים בזמן שאתה עושה את הדבר האמיץ.'),
          {go:'join'},
          {lbl:'soft'},
          step('dan','זה לא פשוט. אבל זה שלך. נתחיל מזה.'),
          {lbl:'join'},
          step('n','❤️ רון הצטרף לקבוצה.'),
          {end:()=>{ try{joinParty('dan'); flag('bond_dan_start'); grantGear('ring_dan'); autosave();}catch(e){} }}
        ],
        d_pablo_join:[
          step('pablo','סוף סוף. אני כבר שלוש דקות מתאפק לא להציל את המצב לבד.'),
          step('eilam','פיץ, מישהו מוחק את הקיר.'),
          step('pablo','ראיתי. עמדתי לידו במבט מאיים. הוא לא הבין. בני אדם קשים.'),
          {ch:[{t:'"בוא."',go:'join'},{t:'"מבט מאיים?"',go:'look'}]},
          {lbl:'look'},
          step('pablo','כן. עשיתי גם זנב. זנב זה שלב מתקדם.'),
          {lbl:'join'},
          step('n','🐈 פיץ הצטרף לקבוצה.'),
          {end:()=>{ try{joinParty('pablo'); autosave();}catch(e){} }}
        ],
        d_latifa_join:[
          step('latifa','אתם עושים רעש.'),
          step('eilam','ניקס?'),
          step('latifa','הקיר צורח בלבן. אתם רק איטיים.'),
          step('dan','אני לא בטוח אם היא הצטרפה או העליבה אותנו.'),
          step('latifa','כן.'),
          step('n','🐱 ניקס הצטרפה לקבוצה.'),
          {end:()=>{ try{joinParty('latifa'); autosave();}catch(e){} }}
        ],
        d_adi_eyes:[
          step('adi','ראיתי שמחקו לך את הקיר.'),
          step('eilam','כולם ראו?'),
          step('adi','כן. העיר לא טובה בלהיות עדינה.'),
          step('adi','קח מדבקות. פחים, ארונות חשמל, דלתות ישנות — תן להם להסתכל בחזרה.'),
          step('eilam','זה נשמע לא חוקי.'),
          step('adi','זה נשמע סוף סוף מעניין.'),
          {ch:[{t:'"למה עיניים?"',go:'why'},{t:'"טוב. איפה מתחילים?"',go:'go'}]},
          {lbl:'why'},
          step('adi','כי אתה כל הזמן רואה אחרים. הגיע הזמן שהעיר תרגיש קצת נראית בעצמה.'),
          {lbl:'go'},
          step('n','📓 משימה חדשה: העיר מסתכלת בחזרה.'),
          {end:()=>{ try{flag('q_eyes_started'); qStart('q_eyes'); grantGear('stencil_eye'); grantGear('photo_adi'); if(typeof addItem==='function'){addItem('eye_stickers',5); addItem('pink_marker');}}catch(e){} }}
        ],
        d_dan_chat:[
          step('dan','נו?'),
          step('eilam','אני לא יודע אם זה עובד.'),
          step('dan','זה פח עם עין. אם מישהו שואל שאלות, זה עובד.'),
          step('eilam','אתה אומר את זה כאילו זה אמור להרגיע.'),
          step('dan','אני מרגיע בצורה לא תקנית. זה חלק מהשירות.')
        ],
        d_pablo_chat:[
          step('pablo','הפלתי משהו קטן בדרך.'),
          step('eilam','מה הפלת?'),
          step('pablo','אווירה. היא הייתה כבדה מדי.'),
          step('dan','אני מבקש לציין שהוא גם הפיל כוס.'),
          step('pablo','פרטים טכניים.')
        ],
        d_latifa_chat:[
          step('latifa','אתה רואה את הנקודה הזאת?'),
          step('eilam','כן. היא זוהרת לי מול הפנים.'),
          step('latifa','אז אולי תפסיק לשאול מה היא רוצה ותנסה.'),
          step('dan','ניקס המציאה עכשיו UX. אני מפחד ממנה.')
        ],
        d_andy_join:[
          step('andy','שב רגע. או תעמוד. גם זה מידע.'),
          step('eilam','אין לי זמן, אסף. העיר מוחקת לי דברים.'),
          step('andy','אז בוא נתחיל במשהו קטן: מה מחקו, ומה אתה כבר הספקת להוסיף לזה בראש?'),
          step('eilam','...זו שאלה מעצבנת.'),
          step('andy','כן. בגלל זה היא שימושית.'),
          step('n','🧠 אסף הצטרף לקבוצה.'),
          {end:()=>{ try{joinParty('andy'); qStart('q_mirrors'); grantGear('notebook_andy'); grantGear('mirror_glue'); if(typeof addItem==='function') addItem('mirror_shard',4); autosave();}catch(e){} }}
        ],
        d_andy_chat:[
          step('andy','מה קרה באמת?'),
          step('eilam','מחקו מדבקה.'),
          step('andy','ומה הראש הוסיף?'),
          step('eilam','שאסור לי לעשות כלום.'),
          step('andy','יפה. עובדה אחת, סיפור אחד. עכשיו אפשר לעבוד.')
        ],
        d_shosh_chat:[
          step('shosh','אני לא מתערבת.'),
          step('eilam','זה בדרך כלל המשפט הראשון לפני ההתערבות.'),
          step('shosh','אני רק שואלת אם חשבת איך זה נראה.'),
          step('dan','המילה "נראה" נכנסה לחדר. כולנו הרגשנו.'),
          step('eilam','חשבתי. ואני עדיין עושה את זה.'),
          {end:()=>{ try{qStart('q_shosh_boundary'); flag('shosh_boundary_open'); autosave();}catch(e){} }}
        ],
        d_chen_chat:[
          step('chen','רגע, למה לא אמרתם לי? אני באה.'),
          step('eilam','סיון, לא עכשיו.'),
          step('chen','מה זה לא עכשיו? אני כבר עם נעליים.'),
          step('dan','נעליים הן לא הסכמה, אבל הן בהחלט מחויבות לוגיסטית.'),
          step('eilam','אני רוצה אותך קרובה. פשוט לא בתוך כל דבר.'),
          {end:()=>{ try{qStart('q_chen_boundary'); flag('chen_boundary_open'); autosave();}catch(e){} }}
        ],
        d_ariela_chat:[
          step('ariela','סליחה שנעלמתי.'),
          step('eilam','את לא חייבת להיעלם כדי לנשום.'),
          step('ariela','אני יודעת. פשוט לפעמים אני יודעת מאוחר מדי.'),
          step('dan','זה משפט טוב מדי בשביל חדר מדרגות.'),
          {end:()=>{ try{qStart('q_ariela_absence'); flag('ariela_absence_open'); autosave();}catch(e){} }}
        ],
        d_malbin_intro:[
          step('n','הרולר שלו עובר על הקיר ומשאיר פס לבן. נקי מדי. שקט מדי.'),
          step('malbin','זה לא אישי. צריך לסדר.'),
          step('eilam','בשבילך זה סיד. בשבילי זה לילה שלם.'),
          step('dan','טוב. לא נותנים לו להגיע לקיר.'),
          step('n','דיבור יגרום לו לעצור. הגנה תשמור על הצבע. התקפה תעבוד הכי טוב כשהוא מהסס.'),
          {end:()=>{ try{startBossWithPartySelect('malbin',{scene:'alley'});}catch(e){} }}
        ]
      });
    }catch(e){console.warn('[v107 dialogs]',e);}
  }
  function setBossTalks(){
    try{
      if(typeof BOSSES==='undefined') return;
      const talks={
        malbin:[
          {t:'"תסתכל לפני שאתה מוחק."',und:24,reply:'הרולר עוצר. פתאום יש קיר, לא משימה.'},
          {t:'"זה לא לכלוך. מישהו היה פה."',und:22,reply:'הסיד מחכה באוויר. יש לך רגע.'},
          {t:'"מה כל כך מפחיד בקצת צבע?"',und:18,reply:'היד שלו זזה פחות בטוח.'}
        ],
        uniform:[
          {t:'"מי החליט שמבט צריך אישור?"',und:22,reply:'הפקיד מחפש סעיף. הוא לא מוצא מספיק מהר.'},
          {t:'"אם הכול אחיד, איך יודעים שמישהו היה פה?"',und:20,reply:'הנוהל מקבל קמט קטן.'}
        ],
        shosh:[
          {t:'"אני שומע אותך, אבל זו עדיין בחירה שלי."',und:26,reply:'המשפט נשאר באוויר. הפעם אורי לא מרים אותו מהרצפה.'},
          {t:'"אני לא צריך להסביר את עצמי עד הסוף."',und:24,reply:'הגבול קצר. וזה מספיק.'}
        ],
        chen:[
          {t:'"אני רוצה אותך קרובה. לא בתוך כל דבר."',und:26,reply:'סיון נעצרת. לא מסכימה לגמרי, אבל שומעת.'},
          {t:'"לא עכשיו זה לא לא אותך."',und:22,reply:'המרחב חוזר להיות מרחב, לא מלחמה.'}
        ],
        kibbutz_group:[
          {t:'"רציתי שתשאלו. לא שתאשרו אותי."',und:28,reply:'הקבוצה שותקת. הצורך באישור יורד.'},
          {t:'"כאב לי. זה לא אומר שאני חוזר לבקש מקום."',und:30,reply:'אורי אומר את זה בלי להרים קול. זה מחזיק.'}
        ],
        fred:[
          {t:'"אפר, שמעתי אותך. עכשיו תן לי לשמוע אותי."',und:28,reply:'אפר לא נעלם. הוא פשוט מפסיק לדבר ראשון.'},
          {t:'"לא כל תיקון הוא הצלה."',und:24,reply:'משהו ברעש שלו נחלש.'}
        ]
      };
      Object.keys(talks).forEach(k=>{ if(BOSSES[k]) BOSSES[k].talks=talks[k]; });
    }catch(e){console.warn('[v107 boss talks]',e);}
  }
  function patchTextPipelines(){
    try{
      if(typeof window.clog==='function' && !window.__LM_V107_CLOG){
        const raw=window.clog; window.__LM_V107_CLOG=true;
        window.clog=function(html,clear){ const r=raw.call(this,natural(html),clear); setTimeout(cleanCombatDom,0); return r; };
      }
      if(typeof window.showActionBanner==='function' && !window.__LM_V107_BANNER){
        const raw=window.showActionBanner; window.__LM_V107_BANNER=true;
        window.showActionBanner=function(actor,action){ if(action&&action.desc) action=Object.assign({},action,{desc:natural(action.desc)}); return raw.call(this,actor,action); };
      }
      window.showCorePreview=function(actorId,kind){
        const p=E('action-preview'); if(!p) return;
        let title='', lines=[];
        let foe=null; try{ foe=typeof aliveFoes==='function'?aliveFoes()[0]:null; }catch(e){}
        const foeName=foe?foe.name:'האויב';
        if(kind==='talk'){ title='💬 דיבור'+(foe?' → '+foeName:''); lines=['נסה לפתוח סדק קטן.','לפעמים משפט אחד עושה יותר ממכה.']; }
        else if(kind==='attack'){ title='⚔️ התקפה'+(foe?' → '+foeName:''); lines=['פגיעה פשוטה וברורה.','עוד קצת צבע חוזר לידיים.']; }
        else if(kind==='defend'){ title='🛡️ הגנה'; lines=['עוצר רגע. נושם.','המכה הבאה תפגע פחות.']; }
        p.innerHTML='<div class="ap-title">'+esc(title)+'</div><div class="ap-lines">'+lines.map(l=>'<span class="pv-line">'+esc(l)+'</span>').join('')+'</div>';
      };
      window.getActionPreview=function(actorId,a,target){
        if(!a) return {lines:['רגע.']};
        const lines=[];
        if(a.kind==='atk') lines.push('פגיעה נקייה.');
        else if(a.kind==='heal') lines.push('מחזיר קצת אוויר.');
        else if(a.kind==='buff') lines.push('מחזיק אותך יציב לסיבוב הבא.');
        else if(a.kind==='debuff') lines.push('מוציא לצד השני קצת ביטחון.');
        else if(a.kind==='talk') lines.push('משפט טוב יכול לפתוח סדק.');
        else lines.push(natural(a.desc||'פעולה קצרה.'));
        if(a.mp) lines.push('דורש '+a.mp+' כוח.');
        else if(a.pig&&a.pig<0) lines.push('דורש '+(-a.pig)+' פיגמנט.');
        else if(a.pig&&a.pig>0) lines.push('מחזיר '+a.pig+' פיגמנט.');
        return {lines:lines.slice(0,2)};
      };
    }catch(e){console.warn('[v107 pipelines]',e);}
  }
  function cleanCombatDom(){
    try{
      document.querySelectorAll('#combat-screen .pv-line,#combat-screen .si-sub,#combat-screen .foe-intent,#battle-objective,#combat-log p,.cmd-btn[title]').forEach(n=>{
        if(n.title) n.title=natural(n.title);
        if(n.childElementCount===0) n.textContent=natural(n.textContent);
        else n.innerHTML=natural(n.innerHTML);
      });
      const log=E('combat-log'); if(log){ const ps=[...log.querySelectorAll('p')]; ps.forEach((p,i)=>{p.style.display=i<ps.length-2?'none':'';}); }
    }catch(e){}
  }
  function patchFoeIntent(){
    try{
      if(typeof window.foeIntent==='function' && !window.__LM_V107_FOE){
        const raw=window.foeIntent; window.__LM_V107_FOE=true;
        window.foeIntent=function(f){ const r=raw.call(this,f); if(r&&r.label) r.label=natural(r.label); return r; };
      }
    }catch(e){}
  }
  function addVoiceNotes(){
    try{
      const css=document.createElement('style'); css.id='lm-v107-dialogue-css';
      css.textContent=`
      #dlg-box:not(:where(#combat-screen,#combat-screen *)),#dialog-box:not(:where(#combat-screen,#combat-screen *)){font-size:1.03rem!important;line-height:1.72!important;}
      #dlg-text:not(:where(#combat-screen,#combat-screen *)){max-width:980px!important;margin-inline:auto!important;}
      #combat-log p:not(:where(#combat-screen,#combat-screen *)){letter-spacing:.01em!important;}
      `;
      document.head.appendChild(css);
    }catch(e){}
  }
  function ready(){
    setVersion(); setDialogs(); setBossTalks(); patchTextPipelines(); patchFoeIntent(); addVoiceNotes();
    cleanCombatDom();
    LM_EVERY(900, ()=>{ if(document.body.classList.contains('in-combat')) cleanCombatDom(); }, 'clean-combat-dom');
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();

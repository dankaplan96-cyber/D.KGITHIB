
(function(){
  'use strict';
  const LM_VERSION='0.17.0';
  const LM_VERSION_LABEL='גרסה 0.57';
  const GAME_HE='לא מאושר';
  window.LM_GAME_VERSION=LM_VERSION;
  window.LM_GAME_TITLE_HE=GAME_HE;

  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  function E(id){return document.getElementById(id)}
  function safe(fn){try{return fn()}catch(e){console.warn('[LM v0.9.0]',e)}}
  function ready(fn){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fn,{once:true}); else fn(); }

  ready(()=>safe(()=>{
    LM_SET_TITLE();
    const logo=E('title-logo'); if(logo) logo.textContent=GAME_HE;
    /* [fix] title subtitle has ONE owner (lm-013-lifecycle); superseded writer removed */
    if(!E('lm-version-pill') && logo){
      const pill=document.createElement('div');
      pill.id='lm-version-pill';
      pill.innerHTML='<span>🎮</span><b>'+esc(GAME_HE)+'</b><span>'+esc(LM_VERSION_LABEL)+'</span>';
      logo.insertAdjacentElement('afterend',pill);
    }
    const vb=E('version-badge');
    if(vb) vb.textContent=GAME_HE+' · '+LM_VERSION_LABEL;
  }));

  function hasFlagSafe(f){return (typeof hasFlag==='function') ? hasFlag(f) : !!(window.G&&G.flags&&G.flags[f]);}
  function partyHas(id){return !!(window.G&&Array.isArray(G.party)&&G.party.includes(id));}
  function cityLine(kind,label){
    const options={
      eye:[
        'מישהו יעבור ליד זה מחר ויגיד לעצמו שהוא לא ראה. אבל הוא יראה.',
        'העיר לא השתנתה כולה. רק מילימטר. זה מספיק להתחלה.',
        'הפינה הזאת הייתה שקופה. עכשיו היא עושה קשר עין.'
      ],
      quest:[
        'חלון אחד ברחוב נפתח.',
        'מישהו ברחוב עצר להסתכל.',
        'עוד דבר אחד הפסיק להיות תקוע.'
      ],
      dbt:[
        'המשפט נשאר באוויר. הפעם אורי לא הרים אותו מהרצפה.',
        'לא ניצחת את הרגש. פשוט לא נתת לו לנהוג לבד.',
        'בחירה קטנה. הרבה פחות רעש בפנים.'
      ],
      boss:[
        'הוא לא נעלם. הוא פשוט הפסיק להיות גדול ממך.',
        'העיר שתקה לרגע. לא מתוך פחד — מתוך הקשבה.',
        'זה הרגיש כמו לנצח, אבל יותר חשוב: זה הרגיש כמו להישאר.'
      ]
    };
    const arr=options[kind]||options.quest;
    let seed=0; String(label||kind).split('').forEach(c=>seed+=c.charCodeAt(0));
    return arr[seed%arr.length];
  }
  function characterBanter(kind){
    const lines=[];
    if(partyHas('dan')){
      if(kind==='eye') lines.push('רון: "אני לא אומר שזה חוקי. אני אומר שזה עובד."');
      else if(kind==='dbt') lines.push('רון: "זה היה בוגר. מטריד, אבל בוגר."');
      else lines.push('רון: "יפה. לא מאושר רשמית, אבל יפה."');
    }
    if(partyHas('pablo')){
      if(kind==='eye') lines.push('פיץ הפיל משהו קטן. כנראה מחיאות כפיים בגרסה שלו.');
      else if(kind==='quest') lines.push('פיץ נראה מרוצה, וזה בדרך כלל סימן שמשהו נשבר במקום אחר.');
    }
    if(partyHas('latifa')){
      lines.push('ניקס הסתכלה פעם אחת. זה היה אישור, או כתב אישום. קשה לדעת.');
    }
    if(partyHas('andy') && kind==='dbt') lines.push('אסף: "זה. בדיוק זה. פעולה קטנה, לא נאום."');
    return lines[0]||'';
  }
  function showSuccess(kind,title,label,extra){
    if(window.LM57W){ if(kind!=='quest') LM57W.note(kind,kind==='dbt'?title:label||title,extra||cityLine(kind,label)); return; } // 0.57: one kind of note, see 167
    if(document.body.classList.contains('reduce-motion')) return;
    const old=document.querySelector('.lm-success-card'); if(old) old.remove();
    const card=document.createElement('div'); card.className='lm-success-card';
    const line=extra || cityLine(kind,label);
    const banter=characterBanter(kind);
    card.innerHTML='<div class="k">'+esc(GAME_HE)+'</div><div class="t">'+esc(title)+'</div><div class="l">'+esc(line)+'</div>'+(banter?'<div class="r">'+esc(banter)+'</div>':'');
    document.body.appendChild(card);
    setTimeout(()=>{ if(card&&card.parentNode) card.remove(); },3400);
  }
  window.lmShowSuccess=showSuccess;

  /* Dialogue & Character Voice Pass — פחות הרצאות, יותר קול אישי */
  safe(()=>{
    if(typeof DIALOGS==='undefined') return;
    Object.assign(DIALOGS,{
      d_opening:[
        {s:'n',t:'ירושלים. לילה. קיר אחד שנראה כאילו הוא מחכה למישהו שיפסיק להתנצל.'},
        {s:'eilam',t:'מישהו עבר פה עם צבע לבן. לא מחיקה יפה. מחיקה של "לא היה פה כלום".'},
        {s:'dan',t:'שזה שקר, כי אתה היית פה. וגם כי יש לי תמונות, למקרה שנגיע לבית משפט שלא קיים.'},
        {s:'eilam',t:'אני לא רוצה להתחיל מזה שאני נלחם.'},
        {s:'dan',t:'אז אל תילחם. תעשה קו. זה בדרך כלל יותר מסוכן להם.'},
        {s:'n',t:'בכיס של אורי יש מדבקה אחת, טוש אחד, ופחד שמנסה להיראות כמו היגיון.'},
        {end:()=>{ if(typeof qStart==='function') qStart('main'); }}
      ],
      d_dan_join:[
        {s:'dan',t:'מצאתי אותך עומד מול קיר כאילו הוא אמר לך משהו מעליב.'},
        {s:'eilam',t:'מחקו אותו.'},
        {s:'dan',t:'לא. ניסו. יש הבדל. מחיקה זה כשהצד השני מפסיק לענות.'},
        {s:'eilam',t:'ואם אני עונה גרוע?'},
        {s:'dan',t:'אז נצחק על זה אחר כך. עכשיו תענה.'},
        {s:'n',t:'❤️ רון הצטרף. הוא לא מתקן את הפחד, הוא עומד לידו עד שהוא קטן יותר.'},
        {end:()=>{ if(typeof joinParty==='function') joinParty('dan'); if(typeof flag==='function') flag('bond_dan_start'); if(typeof grantGear==='function') grantGear('ring_dan'); if(typeof autosave==='function') autosave(); }}
      ],
      d_dan_chat:[
        {s:'dan',t:'בדקתי. עדיין אין חוק נגד פח עם מבט. יש חוק נגד רעש אחרי אחת־עשרה, אבל פיץ מסרב להכיר בו.'},
        {ch:[{t:'"אני מפחד שזה נהיה גדול מדי."',go:'fear'},{t:'"זה דווקא מתחיל לעבוד."',go:'work'}]},
        {lbl:'fear'},
        {s:'dan',t:'אז נעשה את זה בגודל של היום. לא של כל החיים. היום: פח אחד, קיר אחד, נשימה אחת.'},
        {go:'end'},
        {lbl:'work'},
        {s:'dan',t:'ברור שזה עובד. העיר לא רגילה שמישהו עונה לה בלי טופס.'},
        {lbl:'end'},
        {end:()=>{ if(typeof flag==='function') flag('dan_grounding_talk'); }}
      ],
      d_pablo_join:[
        {s:'pablo',t:'מיאו.'},
        {s:'eilam',t:'לא עכשיו, פיץ.'},
        {s:'pablo',t:'מיאו.'},
        {s:'dan',t:'הוא אומר "עכשיו". הוא גם אומר שהמדף היה חלש עוד לפני שהוא נגע בו.'},
        {s:'n',t:'🐈 פיץ הצטרף. הוא לא מביא סדר. הוא מביא אפשרויות שלא עברו ועדה.'},
        {end:()=>{ if(typeof joinParty==='function') joinParty('pablo'); else if(typeof addParty==='function') addParty('pablo'); if(typeof autosave==='function') autosave(); }}
      ],
      d_pablo_chat:[
        {s:'pablo',t:'מיאו.'},
        {s:'eilam',t:'זה רמז או איום?'},
        {s:'dan',t:'אצל פיץ אין הבדל. פשוט תבדוק את הפינה שהוא לא מפסיק לשפוט.'}
      ],
      d_latifa_join:[
        {s:'n',t:'ניקס יושבת על ארון חשמל. לא ברור איך היא עלתה. ברור שהיא שופטת את כולם.'},
        {s:'latifa',t:'ראיתי אותך מדביק עיניים על דברים שלא ביקשו.'},
        {s:'eilam',t:'זו ביקורת?'},
        {s:'latifa',t:'זו אבחנה. ביקורת תהיה ארוכה יותר.'},
        {s:'dan',t:'היא איתנו?'},
        {s:'latifa',t:'אני הולכת. אם אתם במקרה בכיוון הנכון, זו לא אשמתי.'},
        {end:()=>{ if(typeof joinParty==='function') joinParty('latifa'); else if(typeof addParty==='function') addParty('latifa'); if(typeof flag==='function') flag('bond_latifa_start'); }}
      ],
      d_latifa_chat:[
        {s:'latifa',t:'הנקודה הזאת זוהרת כי אתה מתעלם ממנה.'},
        {s:'eilam',t:'את יודעת להגיד דברים בלי שזה יישמע כמו פסק דין?'},
        {s:'latifa',t:'יודעת. לא בחרתי.'}
      ],
      d_adi_eyes:[
        {s:'adi',t:'הבאתי לך עיניים.'},
        {s:'eilam',t:'זה משפט שאנשים נורמליים לא אומרים.'},
        {s:'adi',t:'אנשים נורמליים גם נותנים לעירייה להחליט איפה מותר להסתכל. אז הנה אנחנו.'},
        {s:'dan',t:'אני תומך בזה רגשית. משפטית אני לא מכיר אף אחד כאן.'},
        {s:'adi',t:'תתחיל קטן. פח, ארון חשמל, משהו שאף אחד לא שואל אותו מה שלומו.'},
        {s:'n',t:'👁️ קיבלת מדבקות עיניים. לא פרס גדול — התחלה.'},
        {end:()=>{ if(typeof flag==='function'){flag('q_eyes_started'); flag('got_eye_stickers');} if(typeof qStart==='function') qStart('q_eyes'); if(typeof grantGear==='function'){grantGear('stencil_eye'); grantGear('photo_adi');} if(typeof addItem==='function'){addItem('eye_stickers',5); addItem('pink_marker');} if(typeof toast==='function') toast('👁️','קיבלת מדבקות עיניים'); }}
      ],
      d_adi_chat:[
        {s:'adi',t:'כמה הדבקת?'},
        {s:'eilam',t:'אני בודק איפה זה יהיה הכי נכון.'},
        {s:'adi',t:'תרגום: אתה מפחד להרוס. החדשות הטובות — פח זה כבר דבר די הרוס. קדימה.'}
      ],
      d_andy_join:[
        {s:'andy',t:'אני לא בא להסביר לך את עצמך. זה מעצבן וגם לא יעיל.'},
        {s:'eilam',t:'אז למה באת?'},
        {s:'andy',t:'כדי לשאול שאלה אחת בכל פעם. זה פחות דרמטי, אבל עובד יותר טוב.'},
        {s:'andy',t:'הכלי הראשון: לעצור רגע. לא לוותר. לעצור.'},
        {s:'n',t:'🧠 אסף הצטרף. נפתחו כלים לשיחות קשות.'},
        {end:()=>{ if(typeof joinParty==='function') joinParty('andy'); else if(typeof addParty==='function') addParty('andy'); if(typeof flag==='function') flag('dbt_unlocked'); if(typeof qStart==='function') qStart('q_dbt_intro'); if(typeof grantGear==='function') grantGear('notebook_andy'); if(typeof autosave==='function') autosave(); }}
      ],
      d_andy_chat:[
        {s:'andy',t:'מה העובדה?'},
        {s:'eilam',t:'מחקו לי ציור.'},
        {s:'andy',t:'ומה הסיפור שהמוח שלך הוסיף לזה?'},
        {s:'eilam',t:'שאסור לי לתפוס מקום.'},
        {s:'andy',t:'יופי. עם ציור מחוק אפשר לעבוד. עם "אסור לי להתקיים" — קודם מורידים ווליום.'}
      ],
      d_ariela_chat:[
        {s:'ariela',t:'נעלמתי. לא בדרך מסתורית. בדרך פחדנית רגילה.'},
        {s:'eilam',t:'לא ידעתי אם לכעוס או לדאוג.'},
        {s:'ariela',t:'שניהם הוגנים. אני מנסה עכשיו לעשות משהו שלישי: להישאר בשיחה.'},
        {s:'dan',t:'וואו. זה כבר יותר ממה שרוב העירייה עושה.'},
        {end:()=>{ if(typeof qStart==='function') qStart('q_ariela_absence'); if(typeof flag==='function') flag('ariela_spoke_plain'); }}
      ],
      d_shosh_chat:[
        {s:'shosh',t:'אני לא מתערבת. תעשה מה שאתה רוצה.'},
        {s:'eilam',t:'אמא, כשאת אומרת "אני לא מתערבת" זה בדרך כלל אומר שההתערבות כבר התחילה.'},
        {s:'shosh',t:'אני רק שואלת אם חשבת איך זה נראה.'},
        {s:'dan',t:'ידעתי שהמילה "נראה" תגיע. שמתי שעון.'},
        {s:'eilam',t:'חשבתי. ואני עדיין בוחר לעשות את זה.'},
        {end:()=>{ if(typeof qStart==='function') qStart('q_shosh_boundary'); if(typeof flag==='function') flag('shosh_boundary_open'); }}
      ],
      d_chen_chat:[
        {s:'chen',t:'רגע. אתם הולכים? למה אף אחד לא אמר לי? אני באה.'},
        {s:'eilam',t:'סיון, לא עכשיו.'},
        {s:'chen',t:'מה זה "לא עכשיו"? אני כבר עם נעליים.'},
        {s:'dan',t:'זה המשפט הכי סיון ששמעתי בחיים.'},
        {s:'eilam',t:'אני רוצה אותך קרובה. לא בתוך כל החלטה שלי.'},
        {s:'chen',t:'...זה מעצבן, אבל הבנתי מספיק כדי לכעוס בשקט.'},
        {end:()=>{ if(typeof qStart==='function') qStart('q_chen_boundary'); if(typeof flag==='function') flag('chen_boundary_open'); }}
      ],
      d_inspector:[
        {s:'inspector',t:'מי אחראי לפח הזה?'},
        {s:'eilam',t:'הוא היה פח גם לפניי.'},
        {s:'inspector',t:'עכשיו יש לו הבעה. זה שינוי ייעוד.'},
        {s:'dan',t:'אם כבר, הוא סוף סוף עובד עם קהל.'},
        {s:'inspector',t:'זה לא מאושר.'},
        {s:'eilam',t:'שם המשחק, כנראה.'}
      ],
      d_malbin_intro:[
        {s:'n',t:'הרולר עובר על הקיר לאט. לבן על ורוד. שקט על לילה שלם.'},
        {s:'malbin',t:'לא אישי. אני רק מחזיר את הקיר למצב תקין.'},
        {s:'eilam',t:'המצב התקין שלו היה שהוא היה שלי.'},
        {s:'dan',t:'קרב ראשון. לא מסתבכים: דבר, תקוף, או תגן. אם הוא מהסס — זה הזמן.'},
        {s:'n',t:'סיד — מוחק הצבע מוחק צבע. דיבור יכול לעצור אותו לרגע. מגן שומר עליך. התקפה בזמן נכון שוברת קצב.'},
        {end:()=>{ if(typeof startBossWithPartySelect==='function') startBossWithPartySelect('malbin',{scene:'alley'}); }}
      ],
      d_bin_first:[
        {s:'bin1',t:'אתמול מישהו אמר לי "סליחה" כשהוא זרק קפה.'},
        {s:'eilam',t:'בגלל העין?'},
        {s:'bin1',t:'בגלל שלרגע הייתי מישהו. זה מספיק.'},
        {s:'dan',t:'אני מתרגש מפח. זה יום מורכב.'},
        {end:()=>{ if(typeof flag==='function') flag('bin_mem_1'); if(typeof unlockSketchEntry==='function') unlockSketchEntry('bin_first_back'); if(typeof autosave==='function') autosave(); }}
      ]
    });
  });

  /* Boss talk lines: כל בוס מלמד משהו אחר דרך דיבור, לא רק דרך נזק */
  safe(()=>{
    if(typeof BOSSES==='undefined') return;
    const talks={
      malbin:[
        {t:'"רגע. למה הלבן תמיד נשמע לך כמו פתרון?"',und:20,reply:'הרולר נעצר. לא מתוך הסכמה — מתוך בלבול. עכשיו יש חלון.'},
        {t:'"זה קיר. לא דוח תקלה."',und:16,reply:'סיד — מוחק הצבע מחפש סעיף. אין סעיף לקיר שנעלב.'},
        {t:'"תסתכל לפני שאתה מוחק."',und:24,reply:'הוא מסתכל. לרגע אחד הקיר מפסיק להיות משטח והופך למישהו.'}
      ],
      uniform:[
        {t:'"מי החליט שמבט צריך ועדה?"',und:20,reply:'פקיד החזות נתקע על המילה "מבט". פקודה נעולה נפתחת.'},
        {t:'"אם הכול אחיד, איך יודעים שמישהו היה פה?"',und:18,reply:'הנוהל שלו מקבל קמט קטן. זה מספיק.'}
      ],
      kibbutz_group:[
        {t:'"רציתי שתשאלו. לא שתאשרו אותי."',und:24,reply:'הקבוצה שותקת. הצורך באישור יורד, לא נעלם.'},
        {t:'"כאב לי שלא הזמנתם. זה לא אומר שאני חוזר לבקש מקום."',und:28,reply:'אורי אומר את זה בלי לצעוק. זה מה שהופך את זה לחזק.'}
      ],
      fred:[
        {t:'"אפר, אני שומע אותך. עכשיו תן לי לשמוע גם אותי."',und:24,reply:'אפר לא נעלם. הוא פשוט מפסיק לדבר ראשון.'}
      ]
    };
    Object.keys(talks).forEach(id=>{ if(BOSSES[id]) BOSSES[id].talks=talks[id]; });
  });

  /* Success feedback: פעולה -> תגובה -> תחושת התקדמות */
  safe(()=>{
    if(typeof finishEye==='function' && !window.__LM_V090_FINISH_EYE__){
      window.__LM_V090_FINISH_EYE__=true;
      const rawFinishEye=finishEye;
      finishEye=function(label,good,spotId){
        const before=(window.G&&G.eyesPlaced)||0;
        const r=rawFinishEye.apply(this,arguments);
        const after=(window.G&&G.eyesPlaced)||before;
        if(after>before) showSuccess('eye','עין נשארה בעיר',label, good?'הקו יצא חד. לרגע קטן הפינה הזאת נראתה כאילו היא בחרה להישאר.':cityLine('eye',label));
        return r;
      };
    }
    if(typeof qDone==='function' && !window.__LM_V090_QDONE__){
      window.__LM_V090_QDONE__=true;
      const rawQDone=qDone;
      qDone=function(id){
        const was=window.G&&G.quests&&G.quests[id]==='done';
        const r=rawQDone.apply(this,arguments);
        if(!was){
          const name=(typeof QUESTS!=='undefined'&&QUESTS[id])?QUESTS[id].name:id;
          showSuccess('quest','התקדמות: '+name,name);
        }
        return r;
      };
    }
    if(typeof startDBTMiniGame==='function' && !window.__LM_V090_DBT__){
      window.__LM_V090_DBT__=true;
      const rawDBT=startDBTMiniGame;
      startDBTMiniGame=function(contextId,onDone){
        return rawDBT.call(this,contextId,function(good,tool){
          if(good) showSuccess('dbt','בחירה שעבדה',contextId);
          if(typeof onDone==='function') onDone(good,tool);
        });
      };
    }
  });

  /* קצב והכוונה: לא להציף — לתת יעד אחד ומיקרו־מטרה */
  safe(()=>{
    const rawUpdateObjective=(typeof updateObjective==='function')?updateObjective:null;
    if(rawUpdateObjective && !window.__LM_V090_OBJECTIVE_TONE__){
      window.__LM_V090_OBJECTIVE_TONE__=true;
      updateObjective=function(){
        const r=rawUpdateObjective.apply(this,arguments);
        const obj=E('objective-text');
        if(obj && obj.textContent){
          obj.textContent=obj.textContent
            .replace('לחצו על משחק חדש והתחילו את הסיפור.','בחר משחק חדש. העיר תחכה עוד רגע.')
            .replace('מצא עוד משטחי אמנות אמיתיים','מצא פח או ארון חשמל אחד שמתאים לעין')
            .replace('השתמש בדיבור/DBT לפני כוח','נסה קודם דיבור או כלי אחד של אסף');
        }
        return r;
      };
    }
  });

  /* תזכורת עדינה אחרי דיאלוג: לא כל שיחה היא משימה, אבל לכל דמות יש קול */
  ready(()=>safe(()=>{
    if(!document.querySelector('.lm-voice-note') && E('dlg-head')){
      const note=document.createElement('span'); note.className='lm-voice-note'; note.textContent='';
      E('dlg-head').appendChild(note);
    }
  }));
})();


(function(){
  'use strict';
  const VERSION='0.17.0';
  const LABEL='גרסה 0.38 — סאונד חלק ופתיחה כסרט';
  window.LM_GAME_VERSION=VERSION;
  function ready(fn){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fn,{once:true}); else fn(); }
  function E(id){return document.getElementById(id)}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  function cleanText(s){
    return String(s||'')
      .replace(/דיאלוגים קצרים · כל דמות מגיבה אחרת/g,'')
      .replace(/מכה בסיסית — בונה משאב/g,'פגיעה נקייה. עוד קצת צבע חוזר לידיים.')
      .replace(/מכה בסיסית ובטוחה — בונה[^<\n]*/g,'פגיעה פשוטה וברורה. מחזירה קצת צבע לידיים.')
      .replace(/בונוס: חרדה[^<\n]*/g,'חרדה יורדת קצת. התור הבא פחות מפחיד.')
      .replace(/התקפה בונה משאב\. גם פעולה פשוטה מקדמת את אורי\./g,'גם מכה פשוטה יכולה להחזיר לאורי קצת צבע לידיים.')
      .replace(/נסה להבין, להרגיע או לחשוף חולשה — לא רק להרביץ/g,'נסה לדבר רגע. לפעמים זה פותח סדק.')
      .replace(/מפחית נזק בתור הבא \+ מוריד חרדה/g,'עוצר רגע ומקטין את הפגיעה הבאה.');
  }
  function removeVoiceNote(){ document.querySelectorAll('.lm-voice-note').forEach(n=>n.remove()); }

  ready(()=>{
    LM_SET_TITLE();
    const v=E('version-badge'); if(v) v.textContent='לא מאושר · '+LABEL;
    const pill=E('lm-version-pill'); if(pill) pill.innerHTML='<span>🎮</span><b>לא מאושר</b><span>'+LABEL+'</span>';
    removeVoiceNote(); LM_EVERY(1200, removeVoiceNote, 'voice-note');
  });

  // דיאלוגים מרכזיים — יותר כמו אנשים, פחות כמו טקסט מערכת.
  try{
    if(typeof DIALOGS!=='undefined'){
      Object.assign(DIALOGS,{
        d_opening:[
          {s:'n',t:'ירושלים בלילה. פח ירוק. קיר עייף. מדבקה אחת בכיס.'},
          {s:'eilam',t:'אני שם רק אחת. אם זה יוצא מביך, זה מחקר.'},
          {s:'dan',t:'ברור. מחקר עם דבק. הכי אקדמי.'},
          {s:'pablo',t:'מיאו.'},
          {s:'dan',t:'פיץ אישר. לא שזה עוזר משפטית.'},
          {s:'latifa',t:'...'},
          {s:'eilam',t:'ניקס שופטת אותי.'},
          {s:'dan',t:'ניקס שופטת את כולנו. תדביק כבר.'}
        ],
        d_dan_chat:[
          {s:'dan',t:'נו, מה המצב?'},
          {s:'eilam',t:'אני לא יודע אם זה עובד.'},
          {s:'dan',t:'זה פח עם עין. אם מישהו יתעצבן, זה כבר עובד.'},
          {s:'eilam',t:'אתה אומר את זה כאילו זה מרגיע.'},
          {s:'dan',t:'אני מרגיע בדרך לא תקינה.'}
        ],
        d_latifa_chat:[
          {s:'latifa',t:'אתה רואה את הנקודה הזאת?'},
          {s:'eilam',t:'כן. היא זוהרת לי מול הפרצוף.'},
          {s:'latifa',t:'אז אולי תפסיק לשאול מה היא רוצה ותנסה.'}
        ],
        d_adi_chat:[
          {s:'adi',t:'נו?'},
          {s:'eilam',t:'אני עוד חושב.'},
          {s:'adi',t:'זה בסדר לחשוב. רק אל תקרא לזה להתכונן אם אתה בעצם בורח.'}
        ],
        d_andy_chat:[
          {s:'andy',t:'מה קרה באמת?'},
          {s:'eilam',t:'מחקו מדבקה.'},
          {s:'andy',t:'ומה הראש הוסיף לזה?'},
          {s:'eilam',t:'שאסור לי לעשות כלום.'},
          {s:'andy',t:'יופי. עכשיו יש לנו עובדה ויש לנו סיפור. עם מי אתה רוצה לעבוד קודם?'}
        ],
        d_shosh_chat:[
          {s:'shosh',t:'אני לא אומרת לך מה לעשות.'},
          {s:'eilam',t:'זה בדרך כלל הרגע שבו את מתחילה.'},
          {s:'shosh',t:'אני רק שואלת אם חשבת איך זה נראה.'},
          {s:'dan',t:'המילה "נראה" נכנסה לחדר. כולנו הרגשנו.'},
          {s:'eilam',t:'חשבתי. ואני עדיין בוחר לעשות את זה.'},
          {end:()=>{ if(typeof qStart==='function')qStart('q_shosh_boundary'); if(typeof flag==='function')flag('shosh_boundary_open'); }}
        ],
        d_chen_chat:[
          {s:'chen',t:'רגע, למה לא אמרתם לי? אני באה.'},
          {s:'eilam',t:'סיון, לא עכשיו.'},
          {s:'chen',t:'מה זאת אומרת לא עכשיו? אני כבר עם נעליים.'},
          {s:'dan',t:'זו התקדמות לוגיסטית, לא הסכמה.'},
          {s:'eilam',t:'אני רוצה אותך קרובה. פשוט לא בתוך כל דבר.'},
          {end:()=>{ if(typeof qStart==='function')qStart('q_chen_boundary'); if(typeof flag==='function')flag('chen_boundary_open'); }}
        ],
        d_malbin_intro:[
          {s:'n',t:'הרולר שלו משאיר פס לבן על הקיר. שקט מדי. נקי מדי.'},
          {s:'malbin',t:'זה לא אישי. צריך לסדר.'},
          {s:'eilam',t:'בשבילך זה סיד. בשבילי זה לילה שלם.'},
          {s:'dan',t:'טוב. לא נותנים לו להגיע לקיר.'},
          {s:'n',t:'יש לך שלוש פעולות: לדבר, לתקוף, להגן. תראה מתי הוא מהסס.'},
          {end:()=>{ if(typeof startBossWithPartySelect==='function')startBossWithPartySelect('malbin',{scene:'alley'}); }}
        ]
      });
    }
  }catch(e){console.warn('[v104 dialogs]',e)}

  // שורות דיבור לבוסים — קצרות יותר, עם קול אנושי.
  try{
    if(typeof BOSSES!=='undefined'){
      const talks={
        malbin:[
          {t:'"למה הלבן תמיד נשמע לך כמו פתרון?"',und:20,reply:'הרולר נעצר לחצי שנייה. זה מספיק.'},
          {t:'"תסתכל לפני שאתה מוחק."',und:24,reply:'הוא מסתכל. הקיר מפסיק להיות רק משטח.'},
          {t:'"זה לא לכלוך. מישהו היה פה."',und:18,reply:'הסיד מחכה. עכשיו יש חלון לפעול.'}
        ],
        uniform:[
          {t:'"מי החליט שמבט צריך ועדה?"',und:20,reply:'הפקיד מחפש סעיף. אין לו אחד טוב.'},
          {t:'"אם הכול אחיד, איך יודעים שמישהו היה פה?"',und:18,reply:'הנוהל שלו מקבל קמט קטן.'}
        ],
        kibbutz_group:[
          {t:'"רציתי שתשאלו. לא שתאשרו אותי."',und:24,reply:'הקבוצה שותקת. הצורך באישור יורד קצת.'},
          {t:'"כאב לי. זה לא אומר שאני חוזר לבקש מקום."',und:28,reply:'אורי אומר את זה בלי להרים קול. זה מחזיק.'}
        ],
        fred:[
          {t:'"אפר, שמעתי אותך. עכשיו תן לי לשמוע אותי."',und:24,reply:'אפר לא נעלם. הוא פשוט מפסיק לדבר ראשון.'}
        ]
      };
      Object.keys(talks).forEach(id=>{ if(BOSSES[id]) BOSSES[id].talks=talks[id]; });
    }
  }catch(e){console.warn('[v104 boss talks]',e)}

  // ניקוי טקסטים שמופיעים בלוג/תצוגות פעולה.
  try{
    if(typeof clog==='function' && !window.__LM_V104_CLOG__){
      const raw=clog; window.__LM_V104_CLOG__=true;
      window.clog=function(html,clear){ return raw.call(this, cleanText(html), clear); };
    }
    if(typeof showActionBanner==='function' && !window.__LM_V104_BANNER__){
      const raw=showActionBanner; window.__LM_V104_BANNER__=true;
      window.showActionBanner=function(actor,action){ if(action&&action.desc) action=Object.assign({},action,{desc:cleanText(action.desc)}); return raw.call(this,actor,action); };
    }
    window.showCorePreview=function(actorId,kind){
      const p=E('action-preview'); if(!p) return;
      let title='', lines=[];
      let foe=null; try{ foe=typeof aliveFoes==='function'?aliveFoes()[0]:null; }catch(e){}
      const foeName=foe?foe.name:'האויב';
      if(kind==='talk'){
        title='💬 דיבור'+(foe?' → '+foeName:'');
        lines=['האויב אומר משהו, ואתם בוחרים איך לענות.','תשובה נכונה מקרבת לסיום בשלום.'];
      }else if(kind==='attack'){
        title='⚔️ התקפה'+(foe?' → '+foeName:'');
        lines=['פגיעה פשוטה וברורה.','מחזירה קצת צבע לידיים.'];
      }else if(kind==='defend'){
        title='🛡️ הגנה';
        lines=['עוצר רגע. נושם.','הפגיעה הבאה פחות חזקה.'];
      }
      p.innerHTML='<div class="ap-title">'+esc(title)+'</div><div class="ap-lines">'+lines.map(l=>'<span class="pv-line">'+esc(l)+'</span>').join('')+'</div>';
      p.classList.remove('hidden');
    };
    if(typeof showCommands==='function' && !window.__LM_V104_SHOWCOMMANDS__){
      const raw=showCommands; window.__LM_V104_SHOWCOMMANDS__=true;
      window.showCommands=function(id){
        const r=raw.apply(this,arguments);
        try{
          const buttons=document.querySelectorAll('#combat-menu .cmd-btn');
          buttons.forEach(b=>{
            const t=b.textContent||'';
            b.title=cleanText(b.title||'');
            if(t.includes('דיבור')){b.dataset.core='talk'; b.title='נסה לדבר רגע. לפעמים זה פותח סדק.';}
            if(t.includes('התקפה')){b.dataset.core='attack'; b.title='פגיעה פשוטה וברורה. מחזירה קצת צבע לידיים.';}
            if(t.includes('הגנה')){b.dataset.core='defend'; b.title='עוצר רגע, נושם, ומקטין את הפגיעה הבאה.';}
          });
        }catch(e){}
        return r;
      };
    }
  }catch(e){console.warn('[v104 ui text]',e)}
})();

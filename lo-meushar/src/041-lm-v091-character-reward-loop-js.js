
(function(){
  'use strict';
  const LM_VERSION='0.17.0';
  const LM_VERSION_LABEL='גרסה 0.57';
  const GAME_HE='לא מאושר';
  window.LM_GAME_VERSION=LM_VERSION;
  window.LM_GAME_TITLE_HE=GAME_HE;

  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  function E(id){return document.getElementById(id)}
  function safe(fn){try{return fn()}catch(e){console.warn('[LM v0.9.1]',e)}}
  function ready(fn){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fn,{once:true}); else fn(); }
  function hasFlagSafe(f){try{return typeof hasFlag==='function'?hasFlag(f):!!(window.G&&G.flags&&G.flags[f]);}catch(e){return false}}
  function inPartySafe(id){try{return !!(window.G&&Array.isArray(G.party)&&G.party.includes(id));}catch(e){return false}}
  function aliveFoesSafe(){try{return typeof aliveFoes==='function'?aliveFoes():((window.CB&&CB.foes)||[]).filter(f=>f.alive)}catch(e){return []}}
  function log(html){try{ if(typeof clog==='function') clog(html); }catch(e){} }
  function toastSafe(ic,msg,type){try{ if(typeof toast==='function') toast(ic,msg,type); }catch(e){} }
  function addAnxSafe(n){try{ if(typeof addAnx==='function') addAnx(n); else if(window.G) G.anxiety=Math.max(0,Math.min(100,(G.anxiety||0)+n)); }catch(e){} }
  function gainUndSafe(n){try{ if(typeof gainUnd==='function') gainUnd(n); }catch(e){} }

  const ROLE = {
    eilam:{icon:'🎨',role:'יוצר שינוי בעולם',short:'משנה משטחים, בונה פיגמנט, פותח דרך דרך אמנות.'},
    dan:{icon:'❤️',role:'עוגן',short:'מוריד חרדה ומחזיק יציבות כשדברים מתפזרים.'},
    pablo:{icon:'🐈',role:'כאוס מתגמל',short:'מייצר הפתעות קטנות, לפעמים שימושיות מדי.'},
    latifa:{icon:'🐈‍⬛',role:'אמת וחולשות',short:'רואה מה אחרים מסתירים וחושפת חולשות.'},
    andy:{icon:'🧠',role:'כלי DBT',short:'נותן כלי קצר לבחירה עם תוצאה, לא הרצאה.'},
    adi:{icon:'🌻',role:'דחיפה לפעולה',short:'חותכת תירוצים ומחזירה את המשחק לפעולה.'},
    shosh:{icon:'👑',role:'גבולות מול אשמה',short:'בודקת אם אורי נשאר בעצמו מול משפטים עקיפים.'},
    chen:{icon:'🎭',role:'מרחב אישי',short:'בודקת אם אפשר להגיד לא ועדיין להישאר קרובים.'},
    ariela:{icon:'🌫️',role:'חוסר ודאות',short:'בודקת איך נשארים בשיחה גם אחרי היעלמות.'}
  };
  window.LM_CHARACTER_ROLES=ROLE;

  ready(()=>safe(()=>{
    LM_SET_TITLE();
    const logo=E('title-logo'); if(logo) logo.textContent=GAME_HE;
    /* [fix] title subtitle has ONE owner (lm-013-lifecycle); superseded writer removed */
    const pill=E('lm-version-pill');
    if(pill) pill.innerHTML='<span>🎮</span><b>'+esc(GAME_HE)+'</b><span>'+esc(LM_VERSION_LABEL)+'</span>';
    else if(logo){ const p=document.createElement('div'); p.id='lm-version-pill'; p.innerHTML='<span>🎮</span><b>'+esc(GAME_HE)+'</b><span>'+esc(LM_VERSION_LABEL)+'</span>'; logo.insertAdjacentElement('afterend',p); }
    const vb=E('version-badge'); if(vb) vb.textContent=GAME_HE+' · '+LM_VERSION_LABEL;
    if(typeof CHARS!=='undefined') Object.keys(ROLE).forEach(id=>{ if(CHARS[id]) CHARS[id].tag=ROLE[id].role+' · '+ROLE[id].short; });
  }));

  function ensureLoop(){
    if(!window.G) return null;
    G.lm091 = G.lm091 || {basic:{talk:0,attack:0,defend:0}, rewards:{}, bonds:{}, area:{}, dbt:{}, successes:0};
    return G.lm091;
  }
  function miniReward(title,body,reason){
    if(window.LM57W){ if(title==='שלוש עיניים באזור') LM57W.note('eye',title,'העיר מתחילה להחזיר מבט.'); return; } // 0.57: no second window saying the same thing
    if(document.body.classList.contains('reduce-motion')) return;
    const old=document.querySelector('.lm-mini-reward'); if(old) old.remove();
    const d=document.createElement('div'); d.className='lm-mini-reward';
    d.innerHTML='<div class="h">'+esc(title)+'</div><div class="b">'+esc(body)+'</div>'+(reason?'<div class="r">'+esc(reason)+'</div>':'');
    document.body.appendChild(d); setTimeout(()=>{if(d.parentNode)d.remove();},3900);
  }
  function bondFlash(title,sub){
    if(document.body.classList.contains('reduce-motion')) return;
    const old=document.querySelector('.lm-bond-flash'); if(old) old.remove();
    const d=document.createElement('div'); d.className='lm-bond-flash';
    d.innerHTML=esc(title)+(sub?'<small>'+esc(sub)+'</small>':'');
    document.body.appendChild(d); setTimeout(()=>{if(d.parentNode)d.remove();},2900);
  }
  function loopSuccess(kind,label){
    const L=ensureLoop(); if(!L) return;
    const key=kind+':'+(label||'');
    L.successes=(L.successes||0)+1;
    if(L.rewards[key]) return;
    L.rewards[key]=true;
    const text={
      eye:'העיר לא השתנתה כולה. אבל הפינה הזאת כבר לא שקופה.',
      basic:'גם פעולה קטנה נספרת. דיבור, התקפה ומגן בונים דרך.',
      dbt:'הבחירה לא פתרה את הכול. היא רק הורידה יד אחת מההגה.',
      boss:'זה לא היה רק ניצחון. זה היה שיעור קטן על איך להמשיך.',
      quest:'התקדמת בלי לקבל עוד ציוד. לפעמים זה הפרס הנכון.'
    }[kind]||'התקדמות קטנה. המשחק שם לב.';
    miniReward(kind==='eye'?'העיר שמה לב':kind==='dbt'?'כלי שעבד':kind==='boss'?'שיעור של בוס':'התקדמות', text, '');
  }

  function markBasic(kind, actorId){
    const L=ensureLoop(); if(!L) return;
    L.basic[kind]=(L.basic[kind]||0)+1;
    // כל 5 פעולות ליבה — תגובה קטנה, לא ציוד.
    const total=(L.basic.talk||0)+(L.basic.attack||0)+(L.basic.defend||0);
    if(total>0 && total%5===0){
      const msg='חמש פעולות קטנות הצטברו למשהו: פחות רעש, יותר דרך.';
      miniReward('קצב טוב', msg, 'מטרה קטנה → פעולה → תגובה → המשך');
      log('<span class="emo">✨ '+esc(msg)+'</span>');
    }
    // הצגה בלוג כדי שהכפתורים ירגישו מכאניים, לא סתם.
    if(kind==='talk') log('<span class="emo">💬 דיבור בונה הבנה. לפעמים זה חזק יותר ממכה.</span>');
    if(kind==='attack') log('<span class="emo">🎨 גם מכה פשוטה יכולה להחזיר לאורי קצת צבע לידיים.</span>');
    if(kind==='defend') log('<span class="emo">🛡️ מגן הוא לא המתנה. הוא בחירה שמורידה רעש ושומרת על הקצב.</span>');
  }

  function tryBond(event, ctx){
    try{
      if(!window.G || !window.CB) return false;
      CB.lmBondUsed=CB.lmBondUsed||{};
      const foes=aliveFoesSafe(); const f=ctx&&ctx.foe || foes[0];
      // רון + אורי — כשיש חרדה או נעילת כפתור, קשר הופך למכניקה.
      if((event==='talk'||event==='defend') && inPartySafe('dan') && !CB.lmBondUsed.dan_eilam && ((G.anxiety||0)>=48 || (CB.uniqueBossMech&&CB.uniqueBossMech.locked))){
        CB.lmBondUsed.dan_eilam=true; addAnxSafe(-16);
        if(CB.uniqueBossMech) CB.uniqueBossMech.locked=null;
        log('<span class="emo">❤️ רגע קשר — רון + אורי: "לא צריך אישור." החרדה יורדת ונעילה משתחררת.</span>');
        bondFlash('❤️ רון + אורי: לא צריך אישור','חרדה -16 · אם הייתה נעילה, היא נפתחה');
        return true;
      }
      // ניקס + אורי — חושפת חולשה נסתרת בפעם הראשונה.
      if((event==='attack'||event==='talk') && inPartySafe('latifa') && f && !f.revealed && !CB.lmBondUsed.latifa_eilam){
        CB.lmBondUsed.latifa_eilam=true; f.revealed=true; f.weak=true; f._weakShown=false;
        log('<span class="emo">🐈‍⬛ רגע קשר — ניקס + אורי: "היא ראתה את זה קודם." חולשה נסתרת נחשפה.</span>');
        bondFlash('🐈‍⬛ ניקס + אורי','החולשה נחשפה');
        if(typeof renderCombat==='function') renderCombat();
        return true;
      }
      // פיץ + רון — כאוס קטן, לא ציוד משמעותי.
      if(event==='attack' && inPartySafe('pablo') && inPartySafe('dan') && !CB.lmBondUsed.pablo_dan && Math.random()<0.35){
        CB.lmBondUsed.pablo_dan=true;
        if(window.G) G.pigment=Math.min(G.pigMax||12,(G.pigment||0)+2);
        log('<span class="emo">🐈 רגע קשר — פיץ + רון: "זה לא נזק, זה עיצוב מחדש." +2 פיגמנט.</span>');
        bondFlash('פיץ + רון','כאוס קטן · +2 פיגמנט');
        return true;
      }
      // אסף + אורי — בבוס רגשי או שיחה קשה, DBT נהיה מכאני.
      if((event==='talk'||event==='dbt') && inPartySafe('andy') && !CB.lmBondUsed.andy_eilam && f && (f.inner || ['kibbutz_group','fred','shadow','shosh','chen'].includes(f.id))){
        CB.lmBondUsed.andy_eilam=true; gainUndSafe(18); addAnxSafe(-8);
        if(CB.uniqueBossMech && CB.uniqueBossMech.approval!=null) CB.uniqueBossMech.approval=Math.max(0,CB.uniqueBossMech.approval-18);
        log('<span class="emo">🧠 רגע קשר — אסף + אורי: "מה עובדה ומה סיפור?" הבנה +18, חרדה -8.</span>');
        bondFlash('🧠 אסף + אורי','הבנה +18 · חרדה -8');
        return true;
      }
    }catch(e){console.warn('[LM v0.9.1 bond]',e)}
    return false;
  }

  window.LM091={markBasic,tryBond,loopSuccess};
  // תיקון פעולות ליבה — בלי להוסיף עומס למסך.
  safe(()=>{
    if(typeof doTalk==='function' && !window.__LM091_TALK__){
      window.__LM091_TALK__=true;
      const raw=doTalk;
      doTalk=function(id){
        markBasic('talk',id);
        const f=aliveFoesSafe()[0];
        // אויבים רגילים: דיבור תמיד עושה משהו קטן וברור.
        if(!(window.CB&&CB.boss) && f){
          addAnxSafe(-3);
          if(!f.revealed && (f.weakTo||f.city||f.mech||f.inner)){ f.revealed=true; f._weakShown=false; if(typeof hitMask==='function'&&f.mask>0) hitMask(f,1,'דיבור מדויק'); }
          else { f.lmResistance=Math.max(0,(f.lmResistance==null?12:f.lmResistance)-6); }
        }
        const r=raw.apply(this,arguments);
        tryBond('talk',{foe:f});
        if(window.CB&&CB.boss&&CB.boss.id==='uniform'&&CB.uniqueBossMech){ CB.uniqueBossMech.locked=null; log('<span class="emo">📋 הדיבור פתח את הנוהל. כפתור שננעל חוזר לעבוד.</span>'); }
        loopSuccess('basic','talk'+((window.G&&G.scene)||''));
        return r;
      };
    }
    if(typeof doBasicAtk==='function' && !window.__LM091_ATTACK__){
      window.__LM091_ATTACK__=true;
      const raw=doBasicAtk;
      doBasicAtk=function(id,f){
        markBasic('attack',id);
        // התקפה תמיד בונה מעט — לא רק נזק.
        if(window.G){
          if(id==='eilam') G.pigment=Math.min(G.pigMax||12,(G.pigment||0)+1);
          else if(typeof addMP==='function') addMP(id,1);
        }
        const r=raw.apply(this,arguments);
        tryBond('attack',{foe:f});
        return r;
      };
    }
    if(typeof doDefend==='function' && !window.__LM091_DEFEND__){
      window.__LM091_DEFEND__=true;
      const raw=doDefend;
      doDefend=function(id){
        markBasic('defend',id);
        if(window.CB){
          CB.lmGuarded=CB.lmGuarded||{}; CB.lmGuarded[id]=true;
          if(CB.boss&&CB.boss.id==='malbin') log('<span class="emo">🛡️ המגן שומר על שכבת הצבע. סיד — מוחק הצבע מאבד קצב.</span>');
          if(CB.boss&&CB.boss.id==='kibbutz_group'&&CB.uniqueBossMech&&CB.uniqueBossMech.approval!=null){ CB.uniqueBossMech.approval=Math.max(0,CB.uniqueBossMech.approval-8); log('<span class="emo">🛡️ לא עונים מיד לקבוצה. הצורך באישור יורד.</span>'); }
        }
        const r=raw.apply(this,arguments);
        tryBond('defend',{});
        loopSuccess('basic','defend'+((window.G&&G.scene)||''));
        return r;
      };
    }
  });

  // showCommands: סימון core לכפתורים כדי להבין מה בסיסי.
  safe(()=>{
    if(typeof showCommands==='function' && !window.__LM091_COMMAND_MARKS__){
      window.__LM091_COMMAND_MARKS__=true;
      const raw=showCommands;
      showCommands=function(id){
        const r=raw.apply(this,arguments);
        const menu=E('combat-menu');
        if(menu){
          Array.from(menu.querySelectorAll('.cmd-btn')).forEach(btn=>{
            const t=btn.textContent||'';
            if(t.includes('דיבור')) btn.dataset.core='talk';
            if(t.includes('התקפה')) btn.dataset.core='attack';
            if(t.includes('הגנה')) btn.dataset.core='defend';
          });
        }
        return r;
      };
    }
  });

  // DBT 0.9.1 — בחירה עם תוצאה, לא שיעור.
  safe(()=>{
    if(typeof startDBTMiniGame==='function' && !window.__LM091_DBT_CHOICE_RESULT__){
      window.__LM091_DBT_CHOICE_RESULT__=true;
      const tools={
        pause:{icon:'⏸️',name:'לעצור רגע',desc:'לא עונים על האש ברגע שהיא נדלקת.'},
        facts:{icon:'🔎',name:'בדיקת עובדות',desc:'מה קרה בפועל, ומה הראש הוסיף לבד?'},
        wise:{icon:'🧠',name:'מוח חכם',desc:'שני דברים יכולים להיות נכונים יחד.'},
        boundary:{icon:'🧱',name:'גבול קצר',desc:'משפט אחד ברור. בלי נאום.'},
        effective:{icon:'🎯',name:'פעולה יעילה',desc:'מה מקדם עכשיו, לא מה מוכיח שאני צודק.'}
      };
      const ctxs={
        shosh:{setup:'דליה אומרת: "אני לא מתערבת, רק חבל שאתה לא חושב איך זה נראה."',best:'boundary',ok:'pause',win:'אורי לא מסביר את כל חייו. הוא אומר: "שמעתי. ועדיין זו הבחירה שלי."',miss:'אורי כמעט נכנס להסברים. הוא עוצר באמצע המשפט. גם זה ניצחון קטן.'},
        chen:{setup:'סיון: "אני באה. מה זאת אומרת לא עכשיו?"',best:'effective',ok:'boundary',win:'אורי אומר: "אני רוצה אותך קרובה, אבל לא בתוך כל החלטה." היא כועסת פחות מהר מהרגיל.',miss:'השיחה כמעט מתפוצצת. אורי מזהה את זה בזמן ומוריד הילוך.'},
        ariela:{setup:'דפנה נעלמה ואז חזרה כאילו הזמן עמד. עכשיו צריך להחליט איך לדבר.',best:'facts',ok:'wise',win:'אורי אומר: "העובדה היא שנעלמת. הסיפור שלי היה שלא אכפת לך. אני רוצה לבדוק את זה."',miss:'המשפט יוצא עקום, אבל הפעם הם נשארים בשיחה.'},
        kibbutz:{setup:'הקבוצה מדברת כאילו אורי צריך לעבור מבחן כדי להיות שייך.',best:'wise',ok:'boundary',win:'אורי מחזיק שני דברים יחד: זה כאב, והוא לא חייב לחזור לבקש מקום.',miss:'הצורך באישור עולה לרגע. ואז יורד. זה לא קו ישר.'},
        fred:{setup:'אפר מדבר ראשון, חזק, וכמעט לא משאיר לאורי מקום לחשוב.',best:'pause',ok:'facts',win:'אורי עוצר. אפר לא נעלם, אבל הוא מפסיק להחזיק את המיקרופון.',miss:'הווליום עולה, ואז אורי שם לב לווליום. זה כבר שינוי.'}
      };
      startDBTMiniGame=function(contextId,onDone){
        const ctx=ctxs[contextId]||ctxs.fred;
        let html='<div class="lm-dbt-mini-panel"><div class="lm-dbt-situation"><b>המצב:</b><br>'+esc(ctx.setup)+'</div><div class="lm-dbt-consequence"><b>המטרה:</b> לבחור תגובה אחת שמקדמת את השיחה. לא לבחור את הכפתור הכי יפה — לבחור את מה שעובד עכשיו.</div><div class="dbt-tool-grid">';
        Object.keys(tools).forEach(k=>{ const t=tools[k]; const cls=(k===ctx.best?' lm-best':(k===ctx.ok?' lm-recommended':'')); html+='<button class="dbt-tool-btn'+cls+'" data-tool="'+esc(k)+'"><b>'+t.icon+' '+esc(t.name)+'</b><br><small>'+esc(t.desc)+'</small></button>'; });
        html+='</div><p class="dbt-mini-note">מיני־גיים סיפורי. בחירה טובה משנה את הדיאלוג ואת המדדים; בחירה פחות טובה לא תוקעת את המשחק.</p></div>';
        if(typeof modal!=='function') return;
        modal('🧠 בחירה עם תוצאה',html,[{t:'ביטול',fn:()=>{}}]);
        setTimeout(()=>{
          document.querySelectorAll('.dbt-tool-btn').forEach(btn=>btn.addEventListener('click',()=>{
            const tool=btn.getAttribute('data-tool'); const good=tool===ctx.best; const ok=tool===ctx.ok;
            ensureLoop();
            G.dbt=G.dbt||{done:{},tools:{},contextResults:{}};
            G.dbt.done[contextId]=true; G.dbt.tools[tool]=(G.dbt.tools[tool]||0)+1; G.dbt.contextResults=G.dbt.contextResults||{}; G.dbt.contextResults[contextId]={tool,good,at:Date.now()};
            const drop=good?18:(ok?10:4); addAnxSafe(-drop);
            if(window.CB&&CB.uniqueBossMech&&CB.uniqueBossMech.approval!=null) CB.uniqueBossMech.approval=Math.max(0,CB.uniqueBossMech.approval-(good?24:10));
            if(typeof qStart==='function') qStart('q_dbt_intro');
            if(typeof qDone==='function' && Object.keys(G.dbt.done).length>=2 && G.quests && G.quests.q_dbt_intro!=='done') qDone('q_dbt_intro');
            const response=good?ctx.win:(ok?ctx.miss:'זה יצא קצת עקום. בפעם הבאה אפשר לנסות אחרת.');
            const result=good?'החרדה ירדה. גם הכתפיים.':(ok?'החרדה ירדה קצת. זה נחשב.':'לא משהו. אבל הפעם הוא לפחות עצר לשנייה.');
            loopSuccess('dbt',contextId+tool); tryBond('dbt',{});
            // closeModal() never existed, so the choice window stayed up and hid the reply dialogue
            { const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); }
            if(typeof say==='function') say([{s:'dbt',t:response},{s:'n',t:result}],()=>{ if(typeof onDone==='function') onDone(good,tool); if(typeof updateObjective==='function') updateObjective(); if(typeof autosave==='function') autosave(); });
            else { if(typeof onDone==='function') onDone(good,tool); }
          }));
        },40);
      };
      window.startDBTMiniGame=startDBTMiniGame;
    }
  });

  // סיכומי הצלחה וחיזוק קצב תגמולים.
  safe(()=>{
    if(typeof finishEye==='function' && !window.__LM091_EYE_REWARD__){
      window.__LM091_EYE_REWARD__=true;
      const raw=finishEye;
      finishEye=function(label,good,spotId){
        const before=window.G?(G.eyesPlaced||0):0;
        const r=raw.apply(this,arguments);
        const after=window.G?(G.eyesPlaced||0):before;
        if(after>before){
          loopSuccess('eye',spotId||label||after);
          if(after%3===0){
            miniReward('שלוש עיניים באזור','זה כבר לא סימן בודד. העיר מתחילה להחזיר מבט.','נפתחה תגובה חדשה בעיר');
            if(typeof flag==='function') flag('eyes_milestone_'+after);
            if(typeof unlockSketchEntry==='function') unlockSketchEntry('eyes_milestone_'+after);
            if(typeof qStart==='function' && after>=3) qStart('q_city_reacts');
          }
        }
        return r;
      };
    }
    if(typeof victory==='function' && !window.__LM091_VICTORY_SUMMARY__){
      window.__LM091_VICTORY_SUMMARY__=true;
      const raw=victory;
      victory=function(peace){
        const boss=window.CB&&CB.boss?CB.boss:null;
        if(boss){
          let lesson='כל בוס מלמד פעולה אחת.';
          if(boss.id==='malbin') lesson='סיד — מוחק הצבע לימד: מגן בזמן הנכון שומר על צבע.';
          else if(boss.id==='uniform') lesson='פקיד חזות אחידה לימד: דיבור פותח נעילות.';
          else if(boss.id==='kibbutz_group') lesson='הקבוצה לימדה: DBT מוריד צורך באישור.';
          else if(boss.id==='fred') lesson='אפר לימד: עצירה לפני תגובה משנה את הווליום.';
          miniReward('ניצחון עם משמעות',lesson,'לא עוד HP בלבד');
          loopSuccess('boss',boss.id);
        }
        return raw.apply(this,arguments);
      };
    }
    if(typeof qDone==='function' && !window.__LM091_QDONE_REWARD__){
      window.__LM091_QDONE_REWARD__=true;
      const raw=qDone;
      qDone=function(id){
        const was=window.G&&G.quests&&G.quests[id]==='done';
        const r=raw.apply(this,arguments);
        if(!was){ loopSuccess('quest',id); }
        return r;
      };
    }
  });

  // דיאלוגים: עוד שכבת טבעיות קצרה, בלי להוסיף נפח.
  safe(()=>{
    if(typeof DIALOGS==='undefined') return;
    Object.assign(DIALOGS,{
      d_opening:[
        {s:'n',t:'ירושלים בלילה. קיר אחד עומד שם כמו מישהו שבלע משפט ולא אמר.'},
        {s:'eilam',t:'זה לא חייב להיות יפה. אני רק צריך שזה יהיה שלי.'},
        {s:'dan',t:'יופי. סטנדרט מצוין. גם אני לא חייב להיות יפה, ותראה כמה רחוק הגעתי.'},
        {s:'eilam',t:'אני מפחד שזה ייראה מגוחך.'},
        {s:'dan',t:'ברור. כל דבר אמיתי נראה מגוחך בשנייה הראשונה.'},
        {s:'n',t:'בכיס יש מדבקה אחת. בעיר יש אלף סיבות לא להדביק אותה. המשחק מתחיל בסיבה אחת כן.'},
        {end:()=>{ if(typeof qStart==='function') qStart('main'); }}
      ],
      d_dan_chat:[
        {s:'dan',t:'רק לוודא: אנחנו עדיין בשלב של אמנות רחוב, נכון? לא עברנו בטעות להפיכת עירייה?'},
        {s:'eilam',t:'זה תלוי אם פח נחשב מוסד ציבורי.'},
        {s:'dan',t:'אם הוא יודע להקשיב יותר טוב מפקיד, אז כן.'}
      ],
      d_andy_chat:[
        {s:'andy',t:'שאלה אחת.'},
        {s:'eilam',t:'רק אחת? חשוד.'},
        {s:'andy',t:'מה קרה בפועל, ומה הפחד כתב על זה אחר כך?'},
        {s:'eilam',t:'בפועל: מחקו. הפחד: אסור לי להיות שם.'},
        {s:'andy',t:'מעולה. עכשיו אנחנו יודעים עם מי מדברים.'}
      ],
      d_adi_chat:[
        {s:'adi',t:'נו, כמה עיניים כבר השארת?'},
        {s:'eilam',t:'את אומרת את זה כאילו אני מחלק פליירים.'},
        {s:'adi',t:'הלוואי. פליירים אנשים זורקים. עיניים אנשים מנסים לא לראות, וזה הרבה יותר מעניין.'}
      ],
      d_pablo_chat:[
        {s:'pablo',t:'מיאו.'},
        {s:'dan',t:'הוא אומר שהפינה ליד הארון חשמל לא קיבלה מספיק יחס.'},
        {s:'eilam',t:'אתה מתרגם אותו או ממציא?'},
        {s:'dan',t:'כן.'}
      ],
      d_latifa_chat:[
        {s:'latifa',t:'שם.'},
        {s:'eilam',t:'מה שם?'},
        {s:'latifa',t:'הדבר שאתה מעמיד פנים שלא ראית.'},
        {s:'dan',t:'כיף שהיא איתנו. מאוד מרגיע. כמו ביקורת מס הכנסה עם פרווה.'}
      ]
    });
  });

  // בוסים: שורה מנחה אחת, פעולה אחת ללמידה.
  safe(()=>{
    if(typeof BOSSES==='undefined') return;
    const lessons={
      malbin:'לומד: מגן בזמן הנכון שומר על הצבע. דיבור יוצר חלון. התקפה סוגרת אותו.',
      uniform:'לומד: דיבור פותח כפתורים שננעלו. לא כל בעיה פותרים בנזק.',
      kibbutz_group:'לומד: DBT ודיבור מורידים צורך באישור. התקפה לבד רק מאריכה את הרעש.',
      fred:'לומד: לעצור לפני תגובה. לא משתיקים את אפר — מורידים לו ווליום.',
      shadow:'לומד: הקול הפנימי לא נעלם. הוא פשוט מפסיק לנהל את החדר.'
    };
    Object.keys(lessons).forEach(id=>{ if(BOSSES[id]) BOSSES[id].mechanicHint=lessons[id]; });
    const talks={
      malbin:[
        {t:'"תסתכל לפני שאתה מוחק."',und:24,reply:'הרולר עוצר. לרגע הקיר הוא לא משטח — הוא עדות.'},
        {t:'"הלבן שלך לא ניטרלי. הוא פשוט חזק יותר."',und:20,reply:'סיד — מוחק הצבע מתבלבל. הוא רגיל לקרוא לזה תיקון.'}
      ],
      uniform:[
        {t:'"איזה סעיף אומר שאסור לפח להסתכל?"',und:22,reply:'הפקיד מחפש סעיף. הזמן הזה פותח נעילה.'},
        {t:'"אתה מפחד מאי־סדר, לא ממני."',und:18,reply:'הנוהל מתקפל בפינה אחת.'}
      ],
      kibbutz_group:[
        {t:'"לא באתי לבקש מקום. באתי להחזיר לעצמי קול."',und:26,reply:'הקבוצה מחפשת מי יענה ראשון. אף אחד לא ממהר.'},
        {t:'"זה כאב שלא קראתם לי. זה לא אומר שאתם מחליטים עליי."',und:30,reply:'הצורך באישור יורד. לא כי הם השתנו — כי אורי השתנה.'}
      ],
      fred:[
        {t:'"אפר, תודה שניסית להגן. עכשיו זוז קצת."',und:24,reply:'אפר נעלב, אבל זז. זה נחשב.'}
      ]
    };
    Object.keys(talks).forEach(id=>{ if(BOSSES[id]) BOSSES[id].talks=talks[id]; });
  });

  // תוספת קטנה לתפריטים/דיאלוג: תפקיד דמות גלוי, לא עוד NPC גנרי.
  ready(()=>safe(()=>{
    if(typeof CHARS==='undefined') return;
    if(!window.__LM091_MENU_ROLE__){
      window.__LM091_MENU_ROLE__=true;
      LM_AFTER_RENDER_MENU(function(){
        setTimeout(()=>{
          document.querySelectorAll('.card,.ally-card,.ps-card').forEach(c=>{
            const txt=c.textContent||'';
            Object.keys(ROLE).forEach(id=>{
              const nm=CHARS[id]&&CHARS[id].name;
              if(nm && txt.includes(nm) && !c.querySelector('.lm-role-chip')){
                const chip=document.createElement('span'); chip.className='lm-role-chip'; chip.textContent=ROLE[id].icon+' '+ROLE[id].role;
                const h=c.querySelector('h3,.nm,.ps-name,b')||c; h.appendChild(chip);
              }
            });
          });
        },30);
      });
    }
  }));
})();

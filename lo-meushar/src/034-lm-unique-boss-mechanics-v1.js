
/* ════════════════════════════════════════════════════════════
   Unique Boss Mechanics Patch — כל בוס מלמד מכניקה אחרת
   בוסים: סיד — מוחק הצבע, מנהל חזות אחידה, דליה, סיון, חוג הסגורים
   ════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if(window.__LM_UNIQUE_BOSS_MECH_V1__) return;
  window.__LM_UNIQUE_BOSS_MECH_V1__ = true;

  function safe(fn){ try{return fn();}catch(e){ console.warn('[unique boss mech]', e); } }
  function E(id){ return document.getElementById(id); }
  function h(v){ return String(v==null?'':v).replace(/[&<>"']/g, m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[m])); }
  function bId(){ return (typeof CB!=='undefined' && CB && CB.boss && CB.boss.id) ? CB.boss.id : null; }
  function mech(){ return (typeof CB!=='undefined' && CB) ? (CB.uniqueBossMech || null) : null; }
  function log(msg){ if(typeof clog==='function') clog(msg); }
  function obj(text){ if(typeof setBattleObjective==='function') setBattleObjective(text); }
  function qDoneSafe(id){ if(typeof qDone==='function') qDone(id); }
  function qStartSafe(id){ if(typeof qStart==='function') qStart(id); }
  function addCity(icon,text){ if(typeof logCity==='function') logCity(icon,text); if(typeof journal==='function') journal(icon+' '+text); }

  /* ---------- נתוני בוסים: הסבר מכניקה + תיקון טקסטים ---------- */
  safe(()=>{
    if(typeof BOSSES==='undefined') return;
    if(BOSSES.malbin){
      BOSSES.malbin.mechanicTitle='מכניקה: רולר הסיד';
      BOSSES.malbin.mechanicHint='סיד — מוחק הצבע מטעין מחיקה. דיבור גורם לו לעצור ולהסתכל; הגנה שומרת על הצבע; התקפה בזמן שהוא מהסס שוברת את הרולר.';
      BOSSES.malbin.acts=[
        {t:'סיד — מוחק הצבע מרים את הרולר למחיקה!', pow:.65, anx:3},
        {t:'שכבת סיד נמרחת על הזירה.', pow:.8, all:true}
      ];
    }
    if(BOSSES.uniform){
      BOSSES.uniform.mechanicTitle='מכניקה: נוהל אחיד';
      BOSSES.uniform.mechanicHint='המנהל נועל זמנית פקודה אחת. דיבור מולו פותח את הנעילה ומחזיר לשחקן שליטה.';
      BOSSES.uniform.acts=[
        {t:'נוהל אחיד: פעולה אחת תינעל זמנית.', pow:.75, anx:4},
        {t:'גל טפסים מתואמים שוטף את כולם.', pow:.65, all:true}
      ];
    }
    if(BOSSES.kibbutz_group){
      BOSSES.kibbutz_group.mechanicTitle='מכניקה: צורך באישור';
      BOSSES.kibbutz_group.mechanicHint='כל תור מעלה צורך באישור. דיבור ו־DBT מורידים אותו. אם הוא מתמלא — החרדה קופצת.';
      BOSSES.kibbutz_group.acts=[
        {t:'הקבוצה ממשיכה לדבר מסביב לאורי.', pow:.75, anx:5},
        {t:'מבט מוכר מחפש אישור שלא מגיע.', pow:.55, all:true, anx:7}
      ];
    }
  });

  function initBossMechanic(){
    if(typeof CB==='undefined' || !CB || !CB.boss) return;
    const id=CB.boss.id;
    CB.uniqueBossMech=null;
    if(id==='malbin'){
      CB.uniqueBossMech={id, eraseMeter:0, braced:false, exposed:0, rollerBroken:false, taught:false};
      obj('🪣 סיד — מוחק הצבע: דבר כדי לעצור מחיקה, הגן כשהרולר עולה, תקוף כשהוא מהסס');
      log("<span class='emo'>🪣 מכניקה: סיד — מוחק הצבע מנסה למחוק צבע. דיבור עוצר אותו לרגע; הגנה שומרת על השכבה; התקפה בזמן היסוס שוברת את הקצב.</span>");
    } else if(id==='uniform'){
      CB.uniqueBossMech={id, locked:null, lockTurns:0, openedByTalk:0};
      obj('🏛️ חזות אחידה: פקודות יינעלו זמנית. דיבור פותח נעילות');
      log("<span class='emo'>🏛️ מכניקה: מנהל חזות אחידה נועל פקודות. דיבור הוא הדרך לפתוח את הנהלים.</span>");
    } else if(id==='kibbutz_group'){
      CB.uniqueBossMech={id, approval:35, dbtUsed:0, spoken:0};
      obj('👥 הקבוצה: צורך באישור עולה בכל תור. דיבור ו־DBT מורידים אותו');
      log("<span class='emo'>👥 מכניקה: זה לא בוס חזק — זה בוס שמעלה צורך באישור. אל תיתן לו לנהל את אורי.</span>");
    }
    renderMechanicStrip();
  }

  function renderMechanicStrip(){
    const m=mech();
    const old=E('lm-boss-mech-strip'); if(old) old.remove();
    if(!m || typeof document==='undefined') return;
    const host=E('combat-stage') || E('combat-screen'); if(!host) return;
    let html='';
    if(m.id==='malbin'){
      html=`<b>🪣 רולר הסיד</b><span>מחיקה: ${m.eraseMeter}/3</span><span>${m.braced?'🛡️ מוגן':'דיבור / הגנה / התקפה בתזמון'}</span>`;
    } else if(m.id==='uniform'){
      html=`<b>🏛️ נוהל אחיד</b><span>${m.locked?'נעול: '+h(lockName(m.locked)):'אין נעילה כרגע'}</span><span>דיבור פותח נעילות</span>`;
    } else if(m.id==='kibbutz_group'){
      html=`<b>👥 צורך באישור</b><span>${m.approval}/100</span><span>DBT / דיבור מורידים</span>`;
    }
    const div=document.createElement('div');
    div.id='lm-boss-mech-strip';
    div.innerHTML=html;
    host.appendChild(div);
  }

  function lockName(k){ return ({attack:'התקפה', defend:'הגנה', creation:'יצירה', item:'פריט', combo:'קומבו'})[k] || k; }
  function setLock(kind, turns){
    const m=mech(); if(!m || m.id!=='uniform') return;
    m.locked=kind; m.lockTurns=turns||1;
    log(`<span class='anxc'>🏛️ נוהל אחיד: הפקודה "${h(lockName(kind))}" ננעלה זמנית.</span>`);
    obj('🏛️ פקודה נעולה — דיבור עם המנהל יפתח אותה');
    renderMechanicStrip();
  }
  function clearLock(reason){
    const m=mech(); if(!m || m.id!=='uniform' || !m.locked) return false;
    log(`<span class='emo'>💬 ${h(reason||'דיבור פותח את הנוהל')}: הפקודה "${h(lockName(m.locked))}" חזרה לפעולה.</span>`);
    m.locked=null; m.lockTurns=0; m.openedByTalk++;
    if(typeof gainUnd==='function') gainUnd(16);
    if(typeof addAnx==='function') addAnx(-5);
    renderMechanicStrip();
    return true;
  }

  /* ---------- עטיפות לקרב ---------- */
  if(typeof battle==='function'){
    const rawBattle=battle;
    battle=function(){
      const r=rawBattle.apply(this, arguments);
      setTimeout(initBossMechanic, 0);
      return r;
    };
  }
  if(typeof startBoss==='function'){
    const rawStartBoss=startBoss;
    startBoss=function(id, opts){
      const r=rawStartBoss.apply(this, arguments);
      setTimeout(initBossMechanic, 0);
      return r;
    };
  }

  /* ---------- פקודות: נעילות + כפתור DBT לבוס הקיבוץ ---------- */
  if(typeof showCommands==='function'){
    const rawShowCommands=showCommands;
    showCommands=function(id){
      const r=rawShowCommands.apply(this, arguments);
      safe(()=>{
        const menu=E('combat-menu'); if(!menu) return;
        const m=mech();
        if(m && m.id==='uniform' && m.locked){
          const needles={attack:'התקפה', defend:'הגנה', creation:'יצירה', item:'פריט', combo:'קומבו'};
          Array.from(menu.querySelectorAll('button')).forEach(btn=>{
            if(btn.textContent && btn.textContent.includes(needles[m.locked]||'__')){
              btn.disabled=true;
              btn.classList.add('lm-locked-command');
              btn.title='נעול על ידי נוהל אחיד. השתמש בדיבור כדי לפתוח.';
              btn.innerHTML = '🔒 '+btn.innerHTML;
            }
          });
        }
        if(m && m.id==='kibbutz_group' && !menu.querySelector('[data-lm-dbt]')){
          const b=document.createElement('button');
          b.className='cmd-btn lm-dbt-command';
          b.dataset.lmDbt='1';
          b.textContent='🧠 DBT';
          b.title='השתמש בכלי DBT כדי להוריד צורך באישור';
          if(typeof tapBtn==='function') tapBtn(b, ()=>useCombatDBT(id));
          else b.addEventListener('click', ()=>useCombatDBT(id));
          menu.appendChild(b);
        }
        renderMechanicStrip();
      });
      return r;
    };
  }

  function useCombatDBT(actorId){
    const m=mech(); if(!m || m.id!=='kibbutz_group') return;
    const sm=E('sub-menu'); if(!sm) return;
    sm.innerHTML=''; sm.classList.remove('hidden');
    const tools=[
      ['wise','🧠 מוח חכם','זה גם כאב וגם לא קובע את הערך שלי',30],
      ['facts','🔎 בדיקת עובדות','לא הוזמנתי ≠ אני לא שייך לשום מקום',22],
      ['boundary','🧱 גבול קצר','אני לא מבקש אישור להמשיך',26],
      ['pause','⏸️ לעצור רגע','לא לענות מהדחף הראשון',18]
    ];
    tools.forEach(([key,label,desc,drop])=>{
      const btn=document.createElement('button'); btn.className='sub-item lm-dbt-item';
      btn.innerHTML=`<span class="si-main">${h(label)}</span><small class="si-sub">${h(desc)} · צורך באישור ‑${drop}</small>`;
      const run=()=>{
        sm.classList.add('hidden');
        m.approval=Math.max(0, m.approval-drop); m.dbtUsed++;
        log(`<span class='emo'>🧠 ${h(label)}: ${h(desc)}. צורך באישור יורד ל־${m.approval}/100.</span>`);
        if(typeof gainUnd==='function') gainUnd(key==='wise'?26:18);
        if(typeof addAnx==='function') addAnx(key==='wise'?-10:-6);
        addCity('🧠','אורי השתמש ב־'+label.replace(/^..\s*/,'')+' מול חוג הסגורים.');
        renderMechanicStrip();
        if(typeof renderCombat==='function') renderCombat();
        if(typeof endAllyAction==='function') endAllyAction();
      };
      if(typeof tapBtn==='function') tapBtn(btn, run); else btn.addEventListener('click', run);
      sm.appendChild(btn);
    });
    const back=document.createElement('button'); back.className='sub-item'; back.textContent='↩︎ חזרה';
    if(typeof tapBtn==='function') tapBtn(back, ()=>{ sm.classList.add('hidden'); if(typeof showCommands==='function') showCommands(actorId); });
    else back.addEventListener('click', ()=>{ sm.classList.add('hidden'); showCommands(actorId); });
    sm.appendChild(back);
  }

  /* ---------- דיבור: לא רק flavor, אלא פתרון מכני ---------- */
  if(typeof doTalk==='function'){
    const rawDoTalk=doTalk;
    doTalk=function(id){
      const m=mech();
      if(m && CB && CB.boss && !CB.boss.final){
        if(m.id==='malbin'){
          m.exposed=1; m.eraseMeter=Math.max(0,m.eraseMeter-1);
          log("<span class='emo'>💬 אורי שואל את סיד — מוחק הצבע מי לימד אותו למחוק. הרולר נעצר. הוא מהסס — עכשיו התקפה תהיה חזקה יותר.</span>");
          if(typeof gainUnd==='function') gainUnd(18);
          if(typeof addAnx==='function') addAnx(-6);
          obj('🪣 סיד — מוחק הצבע מהסס — זה הזמן להתקיף או להמשיך לדבר');
          renderMechanicStrip();
          if(typeof renderCombat==='function') renderCombat();
          if(typeof endAllyAction==='function') endAllyAction();
          return;
        }
        if(m.id==='uniform' && m.locked){
          clearLock('דיבור מול הבירוקרטיה');
          if(typeof renderCombat==='function') renderCombat();
          if(typeof endAllyAction==='function') endAllyAction();
          return;
        }
        if(m.id==='kibbutz_group'){
          m.approval=Math.max(0,m.approval-18); m.spoken++;
          log(`<span class='emo'>💬 אורי אומר: "אני לא צריך שתזמינו אותי כדי להתקיים." צורך באישור יורד ל־${m.approval}/100.</span>`);
          if(typeof gainUnd==='function') gainUnd(20);
          if(typeof addAnx==='function') addAnx(-5);
          renderMechanicStrip();
          if(typeof renderCombat==='function') renderCombat();
          if(typeof endAllyAction==='function') endAllyAction();
          return;
        }
      }
      return rawDoTalk.apply(this, arguments);
    };
  }

  /* ---------- הגנה והתקפה בתזמון מול סיד — מוחק הצבע ---------- */
  if(typeof doDefend==='function'){
    const rawDoDefend=doDefend;
    doDefend=function(id){
      const m=mech();
      if(m && m.id==='malbin'){
        m.braced=true;
        log("<span class='emo'>🛡️ הגנה מכינה שכבת צבע מתחת לסיד. אם סיד — מוחק הצבע ימחק — לא הכול ייעלם.</span>");
        renderMechanicStrip();
      }
      if(m && m.id==='kibbutz_group'){
        m.approval=Math.max(0,m.approval-5);
        log("<span class='emo'>🛡️ אורי לא עונה מיד. הצורך באישור יורד קצת.</span>");
        renderMechanicStrip();
      }
      return rawDoDefend.apply(this, arguments);
    };
  }
  if(typeof doBasicAtk==='function'){
    const rawDoBasicAtk=doBasicAtk;
    doBasicAtk=function(id, f){
      const m=mech();
      if(m && m.id==='malbin' && f && f===CB.boss){
        if(m.exposed>0){
          f.revealed=true; f.maskBroken=true; f.maskTurns=Math.max(f.maskTurns||0,1);
          m.exposed=0; m.rollerBroken=true;
          log("<span class='emo'>⚔️ תזמון טוב: אורי תוקף כשהרולר מהסס. שכבת הסיד נסדקת.</span>");
          if(typeof dealToFoe==='function') dealToFoe(f, 10, '🪣 הרולר נסדק:');
          // The bonus can be lethal before the base attack's alive-target guard.
          // Finish the committed turn so the existing victory path still runs once.
          if(!f.alive){ endAllyAction(); return; }
        } else {
          log("<span class='emo'>⚔️ ההתקפה פוגעת, אבל בלי לעצור את המחיקה. דיבור לפני התקפה יפתח חלון טוב יותר.</span>");
        }
      }
      return rawDoBasicAtk.apply(this, arguments);
    };
  }

  /* ---------- תור אויב: אפקטים ייחודיים ---------- */
  if(typeof foeTurn==='function'){
    const rawFoeTurn=foeTurn;
    foeTurn=function(f){
      const m=mech();
      if(m && CB && CB.boss && f===CB.boss && !CB.ended){
        if(m.id==='malbin'){
          m.eraseMeter++;
          if(m.eraseMeter>=3){
            m.eraseMeter=0;
            if(m.braced){
              m.braced=false;
              log("<span class='emo'>🛡️ סיד — מוחק הצבע מורח סיד — אבל שכבת ההגנה החזיקה. הצבע לא נעלם.</span>");
              if(typeof addAnx==='function') addAnx(-3);
            } else {
              if(typeof G!=='undefined'){
                G.pigment=Math.max(0,(G.pigment||0)-2);
              }
              if(CB._creativeProg) CB._creativeProg=Math.max(0, CB._creativeProg-1);
              if(typeof addAnx==='function') addAnx(8);
              log("<span class='anxc'>🪣 מחיקה מלאה: שכבת צבע נמחקת. פיגמנט ‑2 וחרדה עולה. בפעם הבאה — דיבור או הגנה בזמן.</span>");
            }
            obj('🪣 המחיקה עברה. דבר/הגן לפני שהרולר מתמלא שוב');
          } else {
            obj(`🪣 הרולר נטען למחיקה (${m.eraseMeter}/3) — הגנה או דיבור יעזרו`);
          }
          renderMechanicStrip();
        }
        if(m.id==='uniform'){
          if(!m.locked){
            const pool=['attack','defend','creation'];
            const kind=pool[Math.floor(Math.random()*pool.length)];
            setLock(kind,1);
          } else if(m.lockTurns>0){
            m.lockTurns--;
            if(m.lockTurns<=0){
              log(`<span class='emo'>🏛️ הנוהל התיישן מעצמו. "${h(lockName(m.locked))}" חוזרת לפעולה.</span>`);
              m.locked=null;
            }
          }
          renderMechanicStrip();
        }
        if(m.id==='kibbutz_group'){
          m.approval=Math.min(100, m.approval+18);
          if(m.approval>=100){
            log("<span class='anxc'>👥 הצורך באישור התמלא. הקבוצה לא תקפה חזק — היא פשוט גרמה לאורי לחפש שוב אישור.</span>");
            if(typeof addAnx==='function') addAnx(18);
            m.approval=70;
          } else {
            log(`<span class='anxc'>👥 צורך באישור עולה: ${m.approval}/100. השתמש בדיבור או DBT.</span>`);
          }
          obj(`👥 צורך באישור ${m.approval}/100 — DBT ודיבור מורידים`);
          renderMechanicStrip();
        }
      }
      return rawFoeTurn.apply(this, arguments);
    };
  }

  if(typeof foeIntent==='function'){
    const rawFoeIntent=foeIntent;
    foeIntent=function(f){
      const m=mech();
      if(m && CB && f===CB.boss){
        if(m.id==='malbin') return {icon:'🧽', label:`מחיקה נטענת ${m.eraseMeter}/3`};
        if(m.id==='uniform') return {icon:'🔒', label:m.locked?'נוהל נעילה פעיל':'ינעל פקודה'};
        if(m.id==='kibbutz_group') return {icon:'👥', label:`צורך באישור ${m.approval}/100`};
      }
      return rawFoeIntent.apply(this, arguments);
    };
  }

  /* ---------- בוסי שיחה: דליה וסיון — לא אלימים, עם מכניקה ברורה ---------- */
  const CONV_BOSSES={
    shosh:{
      title:'דליה — בוס שיחה: לא להיגרר', icon:'👑', q:'q_shosh_boundary', flag:'met_shosh',
      intro:'דליה אומרת משפט שנשמע כמו דאגה, אבל משאיר עקיצה בחדר. המטרה היא לא לנצח אותה — אלא לא לתת למשפט לנהל את השיחה.',
      meter:'גרירה לדרמה', best:'boundary', ok:'pause',
      beats:[
        {line:'"אני רק אומרת, אם אתה כבר מצייר על פחים — לפחות תעשה משהו יפה."', best:'boundary'},
        {line:'"אל תיעלב, אני אומרת את זה מאהבה."', best:'facts'},
        {line:'"טוב, אל תספר לי. אני כבר רגילה שלא משתפים אותי."', best:'boundary'}
      ],
      success:'אורי מציב גבול קצר בלי להפוך את זה למלחמה. דליה לא משתנה לגמרי — אבל השיחה לא מנהלת אותו.',
      reward:'כלי נלמד: גבול קצר'
    },
    chen:{
      title:'סיון — בוס שיחה: מצטרפת בלי לשאול', icon:'🎭', q:'q_chen_boundary', flag:'met_chen',
      intro:'סיון רוצה להיכנס לכל דבר. יש בזה רצון לקשר, אבל זה גם מוחק מקום. המטרה: להגיד כן/לא ברור בלי אשמה שמנהלת.',
      meter:'פלישה למרחב', best:'effective', ok:'boundary',
      beats:[
        {line:'"אני באה איתכם. ברור שאני באה. למה לא אמרתם לי?"', best:'effective'},
        {line:'"אם אתם עושים משהו משפחתי ואני לא שם, זה מעליב."', best:'wise'},
        {line:'"אז מה, פשוט לא מתאים לכם שאני חלק?"', best:'boundary'}
      ],
      success:'אורי אומר משפט יעיל: רצון לקשר מקבל מקום, אבל גם הגבול שלו מקבל מקום.',
      reward:'כלי נלמד: פעולה יעילה'
    }
  };
  const TOOLS={
    pause:{icon:'⏸️', name:'לעצור רגע', desc:'לא לענות מתוך הדחף הראשון.'},
    facts:{icon:'🔎', name:'בדיקת עובדות', desc:'מה נאמר בפועל ומה הראש הוסיף?'},
    wise:{icon:'🧠', name:'מוח חכם', desc:'גם רגש וגם מציאות יכולים להיות נכונים.'},
    boundary:{icon:'🧱', name:'גבול קצר', desc:'משפט קצר, ברור, בלי נאום.'},
    effective:{icon:'🎯', name:'פעולה יעילה', desc:'מה מקדם את המטרה עכשיו?'}
  };
  function startConversationBoss(id, onDone){
    const cfg=CONV_BOSSES[id]; if(!cfg) return;
    if(typeof qStart==='function') qStart(cfg.q);
    if(typeof flag==='function') flag(cfg.flag);
    let step=0, drag=35, good=0;
    function render(){
      const beat=cfg.beats[step] || cfg.beats[cfg.beats.length-1];
      const html=`<div class="lm-conv-boss">
        <p class="lm-conv-intro">${h(cfg.intro)}</p>
        <div class="lm-conv-meter"><span>${h(cfg.meter)}</span><b>${drag}/100</b><i style="width:${drag}%"></i></div>
        <div class="lm-conv-line">${h(beat.line)}</div>
        <div class="lm-conv-tools">${Object.keys(TOOLS).map(k=>`<button class="lm-conv-tool" data-tool="${k}"><b>${TOOLS[k].icon} ${h(TOOLS[k].name)}</b><small>${h(TOOLS[k].desc)}</small></button>`).join('')}</div>
        <p class="lm-conv-note">מטרה: לא להוכיח מי צודק, אלא לבחור תגובה שמקדמת גבול/קשר.</p>
      </div>`;
      if(typeof modal==='function') modal(cfg.icon+' '+cfg.title, html, [{t:'לצאת'}]);
      setTimeout(()=>{
        document.querySelectorAll('.lm-conv-tool').forEach(btn=>{
          const run=()=>{
            const tool=btn.getAttribute('data-tool');
            const exact=tool===beat.best; const partial=tool===cfg.ok;
            if(exact){ good++; drag=Math.max(0, drag-28); if(typeof addAnx==='function') addAnx(-8); }
            else if(partial){ drag=Math.max(0, drag-14); if(typeof addAnx==='function') addAnx(-4); }
            else { drag=Math.min(100, drag+15); if(typeof addAnx==='function') addAnx(5); }
            if(typeof toast==='function') toast(cfg.icon, exact?'תגובה מדויקת: '+TOOLS[tool].name:partial?'תגובה סבירה: '+TOOLS[tool].name:'התגובה פחות יעילה — אבל ממשיכים');
            step++;
            const done = step>=cfg.beats.length || good>=2 || drag>=100;
            const modalEl=E('modal'); if(modalEl) modalEl.classList.add('hidden');
            if(done){
              const success=drag<100;
              if(success){
                if(typeof qDone==='function') qDone(cfg.q);
                if(typeof flag==='function') flag('conv_boss_'+id+'_done');
                addCity(cfg.icon, cfg.success+' '+cfg.reward);
                if(id==='chen'){ safe(()=>{ flag('kibbutz_open'); if(typeof unlockDistrict==='function') unlockDistrict('kibbutz'); if(typeof toast==='function') toast('🌾','נפתח במפה: הקיבוץ שלא הזמין'); }); }
                if(typeof say==='function') say([{s:'dbt', t:cfg.success},{s:'n', t:cfg.reward}], ()=>{ if(typeof onDone==='function') onDone(success); });
              } else {
                if(typeof say==='function') say([{s:'dbt', t:'השיחה נסחפה. זה לא כישלון סופי — זה סימן לעצור ולנסות שוב עם כלי אחר.'}], ()=>{ if(typeof onDone==='function') onDone(false); });
              }
            } else render();
          };
          if(typeof tapBtn==='function') tapBtn(btn, run); else btn.addEventListener('click', run);
        });
      },0);
    }
    render();
  }
  window.startConversationBoss = startConversationBoss;

  // חיווט דליה/סיון להרגיש כמו בוס שיחה, לא עוד מודאל רגיל
  function setHot(scene,id,fn){
    safe(()=>{
      if(typeof SCENES==='undefined' || !SCENES[scene]) return;
      const hspot=(SCENES[scene].hotspots||[]).find(x=>x.id===id);
      if(hspot) hspot.run=fn;
    });
  }
  setHot('market','shosh', function(){
    if(typeof flag==='function') flag('met_shosh');
    if(!G.quests || G.quests.q_shosh_boundary!=='done') startConversationBoss('shosh');
    else if(typeof dlg==='function') dlg('d_shosh_chat');
  });
  setHot('market','chen', function(){
    if(typeof flag==='function') flag('met_chen');
    if(!G.quests || G.quests.q_chen_boundary!=='done') startConversationBoss('chen');
    else if(typeof dlg==='function') dlg('d_chen_chat');
  });

  // סגנון קל, בתוך המשחק, בלי מלבנים כבדים
  const style=document.createElement('style');
  style.id='lm-unique-boss-mechanics-style';
  style.textContent=`
    #lm-boss-mech-strip:not(:where(#combat-screen,#combat-screen *)){position:absolute;top:76px;left:50%;transform:translateX(-50%);z-index:34;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;max-width:min(720px,88vw);padding:7px 12px;border-radius:999px;background:rgba(20,15,10,.62);backdrop-filter:blur(8px);border:1px solid rgba(255,209,102,.42);box-shadow:0 8px 24px rgba(0,0,0,.22);font-size:.78rem;pointer-events:none}
    #lm-boss-mech-strip b:not(:where(#combat-screen,#combat-screen *)){color:var(--gold);font-weight:800} #lm-boss-mech-strip span:not(:where(#combat-screen,#combat-screen *)){border:1px solid rgba(201,154,75,.3);border-radius:999px;padding:2px 8px;background:rgba(255,255,255,.035)}
    .lm-locked-command:not(:where(#combat-screen,#combat-screen *)){filter:grayscale(.5);opacity:.48!important;border-style:dashed!important}.lm-dbt-command:not(:where(#combat-screen,#combat-screen *)){border-color:#7fd6ff!important;color:#dff7ff!important}.lm-dbt-item:not(:where(#combat-screen,#combat-screen *)){border-color:#7fd6ff!important}.lm-conv-intro:not(:where(#combat-screen,#combat-screen *)){color:var(--paper-dim);line-height:1.5}.lm-conv-meter:not(:where(#combat-screen,#combat-screen *)){position:relative;overflow:hidden;border:1px solid rgba(201,154,75,.45);border-radius:18px;padding:8px 12px;margin:10px 0;background:rgba(0,0,0,.28);display:flex;justify-content:space-between;gap:8px}.lm-conv-meter i:not(:where(#combat-screen,#combat-screen *)){position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,rgba(255,79,163,.25),rgba(255,107,107,.45));z-index:0}.lm-conv-meter span:not(:where(#combat-screen,#combat-screen *)),.lm-conv-meter b:not(:where(#combat-screen,#combat-screen *)){position:relative;z-index:1}.lm-conv-line:not(:where(#combat-screen,#combat-screen *)){padding:16px;border-radius:20px;background:rgba(255,255,255,.055);border:1px solid rgba(201,154,75,.25);font-size:1.04em;line-height:1.55;margin:12px 0}.lm-conv-tools:not(:where(#combat-screen,#combat-screen *)){display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.lm-conv-tool:not(:where(#combat-screen,#combat-screen *)){border:1px solid rgba(201,154,75,.55);border-radius:18px;padding:12px;text-align:right;background:rgba(43,33,25,.86);transition:.15s}.lm-conv-tool:hover:not(:where(#combat-screen,#combat-screen *)){transform:translateY(-2px);border-color:var(--gold)}.lm-conv-tool small:not(:where(#combat-screen,#combat-screen *)){display:block;color:var(--paper-dim);font-size:.78em;line-height:1.35;margin-top:4px}.lm-conv-note:not(:where(#combat-screen,#combat-screen *)){font-size:.82em;color:var(--cyan);text-align:center;margin-top:12px}
    @media(max-width:640px){#lm-boss-mech-strip:not(:where(#combat-screen,#combat-screen *)){top:52px;border-radius:18px}.lm-conv-tools:not(:where(#combat-screen,#combat-screen *)){grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);

})();


(function(){
  const VERSION='0.17.0';
  const LABEL='גרסה 0.38 — סאונד חלק ופתיחה כסרט';
  const $=s=>document.querySelector(s);
  function cleanLine(s){
    return String(s||'')
      .replace(/טקסטים קצרים[^<\n]*/g,'')
      .replace(/דיאלוגים קצרים[^<\n]*/g,'')
      .replace(/מכה בסיסית[^<\n]*/g,'פגיעה פשוטה וברורה.')
      .replace(/בונה משאב/g,'מחזירה קצת כוח')
      .replace(/בונה פיגמנט/g,'מחזירה קצת צבע')
      .replace(/התקפה בסיסית/g,'פגיעה פשוטה')
      .replace(/עומד להחתים/g,'עומד ללחוץ עם טופס')
      .replace(/עומד לפגוע בכולם/g,'הולך לפגוע בכולם')
      .replace(/עומד לתקוף/g,'מוכן לתקוף')
      .replace(/עלות: אין · /g,'')
      .replace(/⛔ /g,'אין מספיק ')
      .replace(/\s{2,}/g,' ')
      .trim();
  }
  function updateVersion(){
    LM_SET_TITLE();
    const vb=document.getElementById('version-badge'); if(vb) vb.textContent='לא מאושר · '+LABEL;
    const pill=document.getElementById('lm-version-pill'); if(pill) pill.innerHTML='<span>🎮</span><b>לא מאושר</b><span>'+LABEL+'</span>';
    if(window.LM_GAME_VERSION) window.LM_GAME_VERSION=VERSION;
  }
  function trimCombatLog(){
    const log=document.getElementById('combat-log'); if(!log) return;
    const ps=[...log.querySelectorAll('p')];
    ps.forEach((p,i)=>{ p.style.display = (!log.classList.contains('expanded') && i < ps.length-2) ? 'none' : ''; const cleaned=cleanLine(p.innerHTML); if(p.innerHTML!==cleaned)p.innerHTML=cleaned; });
  }
  function patchClog(){
    if(typeof window.clog==='function' && !window.__LM_V106_CLOG){
      const raw=window.clog; window.__LM_V106_CLOG=true;
      window.clog=function(html,clear){ const out=raw.call(this, cleanLine(html), clear); setTimeout(trimCombatLog,0); return out; };
    }
  }
  function patchPreviews(){
    window.showCorePreview=function(actorId,kind){
      const p=document.getElementById('action-preview'); if(!p) return;
      let title='', lines=[];
      let foe=null; try{ foe=typeof aliveFoes==='function'?aliveFoes()[0]:null; }catch(e){}
      const foeName=foe?foe.name:'האויב';
      if(kind==='talk'){
        title='💬 דיבור'+(foe?' → '+foeName:'');
        lines=['נסה לפתוח סדק קטן.','לפעמים מילה אחת מספיקה.'];
      }else if(kind==='attack'){
        title='⚔️ התקפה'+(foe?' → '+foeName:'');
        lines=['פגיעה פשוטה וברורה.','עוד קצת צבע חוזר לידיים.'];
      }else if(kind==='defend'){
        title='🛡️ הגנה';
        lines=['עוצר רגע ונושם.','המכה הבאה תפגע פחות.'];
      }
      p.innerHTML='<div class="ap-title">'+title+'</div><div class="ap-lines">'+lines.map(l=>'<span class="pv-line">'+l+'</span>').join('')+'</div>';
    };
    window.getActionPreview=function(actorId,a,target){
      if(!a) return {lines:['עוד רגע.']};
      const lines=[];
      if(a.kind==='atk') lines.push('פגיעה ישירה ונקייה.');
      if(a.kind==='heal') lines.push('מרים חזרה קצת אוויר.');
      if(a.kind==='buff') lines.push('מחזיק יציב את הסיבוב הבא.');
      if(a.kind==='debuff') lines.push('מחליש את הצד השני לרגע.');
      if(a.kind==='talk') lines.push('משפט טוב יכול לפתוח סדק.');
      if(!lines.length) lines.push(cleanLine(a.desc||'פעולה קצרה וברורה.'));
      if(a.mp) lines.push('דורש '+a.mp+' כוח.');
      else if(a.pig&&a.pig<0) lines.push('דורש '+(-a.pig)+' פיגמנט.');
      else if(a.pig&&a.pig>0) lines.push('מחזיר '+a.pig+' פיגמנט.');
      return {lines:lines.slice(0,2)};
    };
    if(typeof window.showActionBanner==='function' && !window.__LM_V106_BANNER){
      const raw=window.showActionBanner; window.__LM_V106_BANNER=true;
      window.showActionBanner=function(actor,action){ if(action&&action.desc) action=Object.assign({},action,{desc:cleanLine(action.desc)}); return raw.call(this,actor,action); };
    }
  }
  function humanizeDom(){
    const nodes=document.querySelectorAll('#combat-screen .pv-line,#combat-screen .si-sub,#combat-screen .foe-intent,#battle-objective,#combat-log p,.cmd-btn[title]');
    nodes.forEach(n=>{ if(n.title){const t=cleanLine(n.title);if(n.title!==t)n.title=t;} const t=cleanLine(n.innerHTML);if(n.innerHTML!==t)n.innerHTML=t; });
  }
  function patchEnemyIntent(){
    if(typeof window.foeIntent==='function' && !window.__LM_V106_INTENT){
      const raw=window.foeIntent; window.__LM_V106_INTENT=true;
      window.foeIntent=function(f){ const r=raw.call(this,f); if(r&&r.label) r.label=cleanLine(r.label); return r; };
    }
  }
  function installObservers(){
    if(typeof renderCombat==='function'){
      const raw=renderCombat;
      renderCombat=function(){const r=raw.apply(this,arguments);humanizeDom();trimCombatLog();return r;};
    }
    const toggle=document.getElementById('log-toggle');
    if(toggle)toggle.addEventListener('click',()=>setTimeout(trimCombatLog,0));
  }
  function ready(){
    updateVersion(); patchClog(); patchPreviews(); patchEnemyIntent(); installObservers(); humanizeDom(); trimCombatLog();
    setTimeout(()=>{ humanizeDom(); trimCombatLog(); },400);

  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();

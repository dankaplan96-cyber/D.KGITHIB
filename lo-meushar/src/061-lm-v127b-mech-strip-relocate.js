
/* גרסה 0.12.7: רצועת מכניקת הבוס עוברת לתוך הפאנל המרכזי כדי שלא תחפוף לכפתורים */
(function(){
  function relocate(){
    try{
      const strip=document.getElementById('lm-boss-mech-strip');
      const panel=document.getElementById('center-battle-panel');
      if(strip && panel && strip.parentNode!==panel){ panel.insertBefore(strip, panel.firstChild); }
    }catch(e){}
  }
  LM_EVERY(700, ()=>{ if(document.body.classList.contains('in-combat')) relocate(); }, 'mech-strip-relocate');
  /* במובייל: הדמות שבתור נגללת אוטומטית למרכז רצועת הקבוצה */
  function hookRC(){
    if(typeof window.renderCombat!=='function' || window.__LM_V127_RC) return;
    window.__LM_V127_RC=true;
    const raw=window.renderCombat;
    window.renderCombat=function(){
      const r=raw.apply(this,arguments);
      try{
        if(innerWidth<=760){
          const a=document.querySelector('.ally-card.active');
          if(a && a.scrollIntoView) a.scrollIntoView({block:'nearest', inline:'center', behavior:'smooth'});
        }
      }catch(e){}
      return r;
    };
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',hookRC,{once:true}); else hookRC();
})();

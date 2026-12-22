
/* גרסה 0.12.9 — משימות שהושלמו נעלמות מהעולם + הליכה בזמן דיאלוג */
(function(){
  /* alias נוח שמפעיל את הבנייה-מחדש הקיימת */
  let refreshPending=false;
  window.refreshWorldTasks=function(){
    if(refreshPending)return;refreshPending=true;
    requestAnimationFrame(()=>{refreshPending=false;
    if(!G || !G.started || document.body.classList.contains('in-combat'))return;
    /* v0.12.12: מרעננים גם את שכבת ה-2D (renderHotspots) וגם את המרקרים התלת-ממדיים.
       הבאג הקודם: rebuildSceneInteractables רענן רק את ה-3D, אז כפתור המשימה
       ה-2D נשאר על המפה גם אחרי שהמשימה הושלמה. */
    try{ if(typeof renderHotspots==='function') renderHotspots(); }catch(e){}
    try{ if(canUse3D() && W3.mode==='explore' && typeof rebuildSceneInteractables==='function') rebuildSceneInteractables(); }catch(e){}
    });
  };

  /* עטיפת flag — כל שינוי דגל עשוי להשלים משימה, אז נרענן את הנקודות */
  function wrapFlag(){
    if(typeof window.flag!=='function' || window.__LM_WRAP_FLAG) return;
    window.__LM_WRAP_FLAG=true; const raw=window.flag;
    window.flag=function(f){
      const r=raw.apply(this,arguments);
      try{ if(W3 && W3.mode==='explore') setTimeout(()=>window.refreshWorldTasks(), 60); }catch(e){}
      return r;
    };
  }
  /* עטיפת qDone — השלמת משימה מפורשת */
  function wrapQDone(){
    if(typeof window.qDone!=='function' || window.__LM_WRAP_QDONE) return;
    window.__LM_WRAP_QDONE=true; const raw=window.qDone;
    window.qDone=function(id){
      const r=raw.apply(this,arguments);
      try{ setTimeout(()=>window.refreshWorldTasks(), 60); }catch(e){}
      return r;
    };
  }
  /* אחרי ניצחון בקרב — הנקודה של הקרב אמורה להיעלם */
  function wrapBattleWin(){
    if(typeof window.battle!=='function' || window.__LM_WRAP_BATTLE) return;
    window.__LM_WRAP_BATTLE=true; const raw=window.battle;
    window.battle=function(foes,opts){
      opts=opts||{};
      const origWin=opts.onWin;
      opts.onWin=function(){
        try{ if(typeof origWin==='function') origWin.apply(this,arguments); }catch(e){}
        try{ setTimeout(()=>window.refreshWorldTasks(), 200); }catch(e){}
      };
      return raw.call(this, foes, opts);
    };
  }

  let n=0; const iv=setInterval(()=>{
    wrapFlag(); wrapQDone(); wrapBattleWin();
    if(++n>40 && window.__LM_WRAP_FLAG && window.__LM_WRAP_QDONE) clearInterval(iv);
  }, 400);
  wrapFlag(); wrapQDone(); wrapBattleWin();
})();

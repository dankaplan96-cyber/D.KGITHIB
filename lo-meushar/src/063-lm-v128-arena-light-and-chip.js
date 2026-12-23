
(function(){
  /* תג גרסה קבוע */
  function chip(){
    if(document.getElementById('lm-version-chip')) return;
    const c=document.createElement('div'); c.id='lm-version-chip'; c.textContent='v0.29.0';
    document.body.appendChild(c);
  }
  /* תאורה נוספת בזירת הקרב — נגד "מסך שחור" */
  function patchArenaLight(){
    try{
      if(typeof window.enterCombat3D!=='function' || window.__LM_V128_LIGHT) return;
      window.__LM_V128_LIGHT=true;
      const raw=window.enterCombat3D;
      window.enterCombat3D=function(){
        const r=raw.apply(this,arguments);
        try{
          if(typeof W3!=='undefined' && W3.scene && typeof THREE!=='undefined'){
            const amb=new THREE.AmbientLight(0xffffff, .22); W3.scene.add(amb);
            const front=new THREE.PointLight(0xfff0d8, .4, 45); front.position.set(0,5,11); W3.scene.add(front);
            /* מיסגור מצלמה מחדש: המודלים היו נמוכים מדי — הבוס נבלע והדמויות ירדו מתחת ל-UI.
               מושכים את המצלמה גבוה ואחורה ומכוונים למרכז הזירה כך שהכל ייכנס לפס הנראה. */
            // Camera and formation are owned by frameBattleParty / CombatFullscreen.
            // This late-installed hook is lighting-only; never reset actor positions here.
            /* הבהרה עדינה ומדודה של הדמויות בלבד — רק אם הן כהות מאוד, בלי להלבין */
            function gentleChar(root){
              if(!root) return;
              root.traverse(o=>{
                if(o.isMesh && o.material && !o.material.uniforms){
                  const mats=Array.isArray(o.material)?o.material:[o.material];
                  mats.forEach(m=>{
                    if(m.color && m.emissive){
                      const hsl={}; try{ m.color.getHSL(hsl); }catch(e){ return; }
                      /* רק דמויות כהות מאוד מקבלות זוהר עצמי קל, כדי לא ללבן דמויות בהירות */
                      if(hsl.l < 0.35){ m.emissive.copy(m.color).multiplyScalar(0.18); m.emissiveIntensity=1; m.needsUpdate=true; }
                    }
                  });
                }
              });
            }
            try{
              (CB3.foeMeshes||[]).forEach(gentleChar);
              Object.values(CB3.allyMeshes||{}).forEach(gentleChar);
            }catch(e){}
          }
        }catch(e){}
        return r;
      };
    }catch(e){}
  }
  /* (v0.12.8: ניהול החשיפה הוסר — התיקון האמיתי היה חשיפת הקנבס, לא הגברת בהירות) */
  function ready(){ chip(); patchArenaLight(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();

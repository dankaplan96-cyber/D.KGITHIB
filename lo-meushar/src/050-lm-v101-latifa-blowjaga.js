
(function(){
  const GAME_HE='לא מאושר';
  const LM_VERSION='0.17.0';
  const LM_VERSION_LABEL='גרסה 0.56';
  window.LM_GAME_VERSION=LM_VERSION;
  window.LM_GAME_TITLE_HE=GAME_HE;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  function patch(){
    try{
      if(typeof CHARS!=='undefined' && CHARS.latifa && Array.isArray(CHARS.latifa.abil)){
        const a=CHARS.latifa.abil.find(x=>x&&x.id==='lastword');
        if(a){
          a.name='Blowjaga';
          a.icon='🌪️';
          a.desc='פעם בקרב: ניקס עוצרת את פעולת האויב הבאה במבט חד מדי.';
        }
        CHARS.latifa.tag='אמת וחולשות · Blowjaga';
      }
      LM_SET_TITLE();
      const vb=document.getElementById('version-badge');
      if(vb) vb.textContent=GAME_HE+' · '+LM_VERSION_LABEL;
      const pill=document.getElementById('lm-version-pill');
      if(pill) pill.innerHTML='<span>🎮</span><b>'+esc(GAME_HE)+'</b><span>'+esc(LM_VERSION_LABEL)+'</span>';
      /* [fix] title subtitle has ONE owner (lm-013-lifecycle); superseded writer removed */
    }catch(e){ console.warn('[LM v0.10.1]', e); }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',patch,{once:true}); else patch();
})();

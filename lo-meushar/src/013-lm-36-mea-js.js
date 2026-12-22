
/* 0.36 — MEA Studio splash. A first tap ("tap to start") unlocks sound on phones; then the
   studio logo paints itself in with a sound sting, and the title screen follows with its music.
   Tap again to skip the logo. */
(function(){
  'use strict';
  function build(){
    if(document.getElementById('lm36-mea')) return;
    const o=document.createElement('div'); o.id='lm36-mea'; o.setAttribute('role','button'); o.setAttribute('aria-label','MEA Studio — הקישו כדי להתחיל');
    o.innerHTML='<div class="gate"><div class="dot"><i></i></div><span>הקישו כדי להתחיל</span><small>מומלץ עם סאונד 🎧</small></div>'+
      '<svg class="logo" viewBox="0 0 310 150" aria-hidden="true"><defs><linearGradient id="lm36g" x1="0" x2="1"><stop offset="0" stop-color="#ff4fa3"/><stop offset=".55" stop-color="#ffb36b"/><stop offset="1" stop-color="#6ee7ff"/></linearGradient></defs>'+
      '<path class="m" d="M22 112 L22 26 L62 78 L102 26 L102 112"/><path class="e" d="M198 26 L134 26 L134 112 L198 112 M134 69 L184 69"/><path class="a" d="M216 112 L252 26 L288 112 M229 82 L275 82"/>'+
      '<circle cx="22" cy="118" r="5" style="animation-delay:.9s"/><circle cx="134" cy="118" r="4" style="animation-delay:1.25s"/><circle cx="288" cy="118" r="5" style="animation-delay:1.5s"/></svg>'+
      '<div class="studio">STUDIO</div><div class="pres">סטודיו MEA מציג</div><div class="shine"></div>';
    document.body.appendChild(o);
    let stage=0, timer=null;
    const finish=()=>{ if(stage>=2) return; stage=2; clearTimeout(timer); o.classList.add('out'); setTimeout(()=>{ o.remove(); try{ window.LMAUDIO&&LMAUDIO.play('title'); }catch(e){} },700); };
    o.addEventListener('click',e=>{
      e.preventDefault(); e.stopPropagation();
      if(stage===0){ stage=1; try{ window.LMAUDIO&&LMAUDIO.resume(); setTimeout(()=>{ try{ LMAUDIO.jingle('studio'); LMAUDIO.prep&&LMAUDIO.prep('title'); }catch(e){} },60); }catch(e){} o.classList.add('play'); timer=setTimeout(finish,3600); }
      // 0.38: no skipping the studio logo
    });
    window.LM36MEA={finish};
    document.addEventListener('keydown',function k(e){ if(!document.getElementById('lm36-mea')){ document.removeEventListener('keydown',k,true); return; } e.preventDefault(); e.stopPropagation(); if(stage===0&&(e.key==='Enter'||e.key===' ')) o.click(); },true);
  }
  if(document.body) build(); else document.addEventListener('DOMContentLoaded',build,{once:true});
})();


/* 0.39 — finish pass: title screen with key art and a single column of choices (Continue first
   when there is a save, unavailable options hidden, secondary options as a small row, studio
   footer), haptic tick on taps, duplicate notifications dropped, a "turn your phone" screen in
   landscape, and the game ignores browser gestures (long-press menus, pinch, overscroll). */
(function(){
  'use strict';
  const $id=id=>document.getElementById(id);
  function title(){
    const acts=$id('title-actions'); if(!acts||acts.__lm39) return; acts.__lm39=true;
    const row=document.createElement('div'); row.className='lm39-row';
    const help=[...acts.querySelectorAll('.menu-btn')].find(b=>/איך משחקים/.test(b.textContent));
    [help,$id('btn-credits'),$id('btn-fullscreen')].forEach(b=>{ if(b) row.appendChild(b); });
    const cr=$id('btn-credits');
    const fs=$id('btn-fullscreen'); if(fs){ if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled) fs.style.display='none'; }
    acts.appendChild(row);
    // older title patches rewrite these labels after load; keep ours for the first seconds
    // other title patches rebuild these buttons for a few seconds after load: keep the short labels
    const fix=()=>{ const r=acts.querySelector('.lm39-row')||row;
      [...acts.querySelectorAll(':scope > .menu-btn')].forEach(x=>{ if(/איך משחקים|על המשחק|קרדיטים|מסך מלא/.test(x.textContent)) r.appendChild(x); });
      [...r.querySelectorAll('.menu-btn')].forEach(x=>{ const t=x.id==='btn-credits'?'📜 קרדיטים':x.id==='btn-fullscreen'?'⛶ מסך מלא':/איך משחקים|עזרה/.test(x.textContent)?'❔ עזרה':null; if(t&&x.textContent!==t) x.textContent=t; }); };
    fix(); let n=0; const iv=setInterval(()=>{ fix(); if(++n>20) clearInterval(iv); },400);
    const ts=$id('title-screen'); if(ts&&!$id('lm39-foot')){ const f=document.createElement('div'); f.id='lm39-foot'; f.textContent='MEA STUDIO  ·  v0.52'; ts.appendChild(f); }
  }
  function rotate(){ if($id('lm39-rotate')) return; const d=document.createElement('div'); d.id='lm39-rotate'; d.innerHTML='<i>📱</i><div>המשחק נבנה למסך לאורך.<br>סובבו את הטלפון.</div>'; document.body.appendChild(d); }
  function haptics(){
    document.addEventListener('pointerdown',e=>{
      try{ if(!e.isPrimary||e.pointerType!=='touch') return; const t=e.target.closest&&e.target.closest('button,[role=button],.lm-setting-tile'); if(!t||t.disabled) return;
        if(window.G&&G.settings&&G.settings.haptics===false) return; if(navigator.vibrate) navigator.vibrate(8); }catch(_){}
    },{passive:true,capture:true});
    document.addEventListener('contextmenu',e=>{ if(!(e.target.closest&&e.target.closest('input,textarea'))) e.preventDefault(); });
    ['gesturestart','gesturechange'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault(),{passive:false}));
  }
  function toasts(){
    if(typeof window.toast!=='function') return; const raw=window.toast; const seen=new Map();
    window.toast=function(icon,text){ const k=String(icon)+'|'+String(text), now=Date.now(); if(now-(seen.get(k)||0)<2500) return; seen.set(k,now); return raw.apply(this,arguments); };
  }
  function install(){
    if(window.__LM39__) return; window.__LM39__=true;
    try{ title(); }catch(e){} try{ rotate(); }catch(e){} try{ haptics(); }catch(e){} try{ toasts(); }catch(e){}
  }
  const later=()=>setTimeout(install,0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();

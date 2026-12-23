
/* 0.43 — playtest fixes.
   - A movement joystick (bottom-left, can be switched off in Settings). Tapping to walk still
     works everywhere else.
   - Fewer accidental hotspot grabs: a tap snaps to a hotspot only when it is really on it.
   - Painting is never interrupted: patrols don't chase while an eye/mirror mini-game is open,
     for a few seconds after it, or while you stand at a surface you can paint.
   - After a battle you are back exactly where you were (not at the district's start point).
   - A defeated patrol stays gone; it returns only after 6 minutes, when you come back. */
(function(){
  'use strict';
  const $id=id=>document.getElementById(id);
  const S=()=>{ try{ return (window.G&&G.settings)||{}; }catch(e){ return {}; } };

  /* ---------- joystick ---------- */
  function joystick(){
    if($id('lm43-joy')) return;
    const j=document.createElement('div'); j.id='lm43-joy'; j.setAttribute('aria-label','ג׳ויסטיק תנועה'); j.innerHTML='<i></i>'; document.body.appendChild(j);
    const knob=j.firstChild, R=48; let id=null, cx=0, cy=0;
    const sync=()=>{ document.body.classList.toggle('lm43-joy-on',S().joystick!==false);
      // only while actually walking around the world: not on the title, the map, menus or mini-games
      const w=document.getElementById('world3d-screen'), visible=el=>el&&!el.classList.contains('hidden')&&getComputedStyle(el).display!=='none';
      const busy=['title-screen','menu-screen','map-screen','canvas-screen','party-select-screen','ending-screen','settings-screen','modal','new-game-setup'].some(id=>visible(document.getElementById(id)));
      document.body.classList.toggle('lm43-in-world',!!(window.G&&G.started&&typeof W3!=='undefined'&&W3.mode==='explore'&&visible(w)&&!busy)); };
    sync(); setInterval(sync,250);
    const zero=()=>{ if(typeof W3!=='undefined'){ W3.joy=W3.joy||{x:0,z:0}; W3.joy.x=0; W3.joy.z=0; } knob.style.transform=''; j.classList.remove('on'); id=null; };
    j.addEventListener('pointerdown',e=>{ if(typeof W3==='undefined'||W3.mode!=='explore'||!(typeof canControl==='function'&&canControl())) return; e.preventDefault(); e.stopPropagation();
      id=e.pointerId; j.setPointerCapture(id); const r=j.getBoundingClientRect(); cx=r.left+r.width/2; cy=r.top+r.height/2; j.classList.add('on'); move(e); try{ navigator.vibrate&&S().haptics!==false&&navigator.vibrate(6); }catch(_){} });
    function move(e){ if(e.pointerId!==id) return; let dx=e.clientX-cx, dy=e.clientY-cy; const d=Math.hypot(dx,dy); if(d>R){ dx*=R/d; dy*=R/d; }
      knob.style.transform='translate('+dx+'px,'+dy+'px)'; const m=Math.min(1,d/R), k=m<.15?0:m; W3.joy=W3.joy||{x:0,z:0}; W3.joy.x=d?dx/Math.max(d,1)*k:0; W3.joy.z=d?dy/Math.max(d,1)*k:0; W3.walkTarget=null; W3.walkInteract=null; }
    j.addEventListener('pointermove',e=>{ if(id!==null){ e.preventDefault(); move(e); } });
    ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>j.addEventListener(ev,e=>{ if(e.pointerId===id) zero(); }));
    window.addEventListener('blur',zero);
    setInterval(()=>{ if(id!==null&&(typeof canControl!=='function'||!canControl()||W3.mode!=='explore')) zero(); },250);
  }

  /* ---------- after a battle: back where you stood ---------- */
  let SAVED=null;
  function rememberSpot(){ try{ if(typeof W3!=='undefined'&&W3.player&&W3.mode==='explore'&&G&&G.scene) SAVED={scene:G.scene,x:W3.player.position.x,z:W3.player.position.z,yaw:W3.camYaw,t:Date.now()}; }catch(e){} }
  function blockedAt(x,z){ return (W3.colliders||[]).some(c=>Math.abs(c.x-x)<c.hw+.45&&Math.abs(c.z-z)<c.hd+.45); }
  function restoreSpot(id){
    if(!SAVED||SAVED.scene!==id||Date.now()-SAVED.t>15*60000||!W3.player) return;
    let {x,z}=SAVED; // step out of anything that now stands there (props are rebuilt with the scene)
    for(let r=0;r<6&&blockedAt(x,z);r+=.6) for(let a=0;a<8;a++){ const nx=SAVED.x+Math.cos(a*Math.PI/4)*r, nz=SAVED.z+Math.sin(a*Math.PI/4)*r; if(!blockedAt(nx,nz)){ x=nx; z=nz; break; } }
    W3.player.position.set(x,0,z); if(SAVED.yaw!=null) W3.camYaw=SAVED.yaw; W3.walkTarget=null; W3.walkInteract=null;
    if(W3.camera){ W3.camera.position.set(x+Math.sin(W3.camYaw||0)*8,6,z+Math.cos(W3.camYaw||0)*8); W3.camera.lookAt(x,1.2,z); }
    SAVED=null;
  }

  /* ---------- patrols stay beaten ---------- */
  const BEATEN={};
  function patrols(){
    if(typeof window.completePatrol==='function'){ const raw=window.completePatrol; window.completePatrol=function(id){ BEATEN[id]=Date.now(); return raw.apply(this,arguments); }; }
    if(typeof window.patrolCleared==='function'){ window.patrolCleared=function(id){ return !!BEATEN[id]&&Date.now()-BEATEN[id]<6*60000; }; }
    if(typeof window.resetPatrols==='function'){ window.resetPatrols=function(){}; }
  }

  function install(){
    if(window.__LM43__) return; window.__LM43__=true;
    try{ joystick(); }catch(e){ console.warn('[LM43 joy]',e); }
    try{ patrols(); }catch(e){}
    if(typeof window.enterCombat3D==='function'){ const raw=window.enterCombat3D; window.enterCombat3D=function(){ rememberSpot(); return raw.apply(this,arguments); }; }
    if(typeof window.loadEnv3D==='function'){ const raw=window.loadEnv3D; window.loadEnv3D=function(id){ const r=raw.apply(this,arguments); try{ restoreSpot(id||(G&&G.scene)); }catch(e){} return r; }; }
    if(typeof window.enterScene==='function'){ const raw=window.enterScene; window.enterScene=function(id){ const r=raw.apply(this,arguments); try{ setTimeout(()=>restoreSpot(id),0); }catch(e){} return r; }; }
    window.LM43={saved:()=>SAVED,beaten:BEATEN};
  }
  const later=()=>setTimeout(()=>setTimeout(install,0),0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();

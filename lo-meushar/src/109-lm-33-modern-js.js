
/* 0.33 — phone controls and navigation (phone-only game, tap-to-walk only).
   - forgiving tap targets for hotspots, tap ripple, one-finger drag turns the camera
   - in-game menu tabs become a bottom tab bar (the old phone dropdown never rendered,
     so on phones only the first tab was reachable)
   - one-time controls tip */
(function(){
  'use strict';
  const $id=id=>document.getElementById(id);
  const phone=()=>typeof isPhoneLayout26==='function'?isPhoneLayout26():matchMedia('(max-width:1024px)').matches;
  const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};

  /* ---------- touch: tap where to go (no joystick) ----------
     The original handler raycasts the tapped pixel; small objects are easy to miss with a
     finger. After it runs, a tap within ~56px of a hotspot's on-screen position selects that
     hotspot instead (walk there and act). Drag-to-turn is handled by the build's own
     touch handler; movement stays tap-only. */
  function installTouchControls(){
    const canvas=$id('game3d'); if(!canvas||canvas.__lm33) return; canvas.__lm33=true;
    const ok=()=>typeof W3!=='undefined'&&W3.mode==='explore'&&typeof canControl==='function'&&canControl();
    let touch=null;
    function ripple(x,y,hot){
      const r=document.createElement('div'); r.className='lm33-tap'+(hot?' hot':''); r.style.left=x+'px'; r.style.top=y+'px';
      document.body.appendChild(r); setTimeout(()=>r.remove(),520);
    }
    function nearHotspot(x,y){
      if(!W3.camera||!W3.interactables) return null;
      const rect=canvas.getBoundingClientRect(), v=new THREE.Vector3(); let best=null,bd=36;
      for(const it of W3.interactables){
        if(!it||!it.run) continue;
        for(const h of [.4,1.3,2.4]){ // feet, body and the floating marker all count
          v.set(it.x,h,it.z).project(W3.camera); if(v.z>1||v.z<-1) continue;
          const sx=rect.left+(v.x*.5+.5)*rect.width, sy=rect.top+(-v.y*.5+.5)*rect.height, d=Math.hypot(sx-x,sy-y);
          if(d<bd){ bd=d; best=it; }
        }
      }
      return best;
    }
    canvas.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='touch'||touch) return;
      touch={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,t:Date.now(),drag:false};
    });
    canvas.addEventListener('pointermove',e=>{
      if(!touch||e.pointerId!==touch.id) return;
      if(!touch.drag&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>12) touch.drag=true;
      // camera turning by horizontal drag is already built into bindTouchDestination27 (turnTouchCamera) in this build
      touch.last=e.clientX;
    });
    const end=e=>{
      if(!touch||e.pointerId!==touch.id) return;
      const t=touch; touch=null;
      if(e.type!=='pointerup'||t.drag||Date.now()-t.t>600||!ok()) return;
      // the original tap handler has already set a destination; refine it if a hotspot was near
      const it=nearHotspot(e.clientX,e.clientY);
      if(it&&!W3.walkInteract&&typeof walkTo==="function") walkTo(it.x,it.z,it); // an exact raycast hit wins
      ripple(e.clientX,e.clientY,!!it||!!W3.walkInteract);
      try{ LM_HAPTIC&&LM_HAPTIC(8); }catch(_){}
    };
    canvas.addEventListener('pointerup',end); canvas.addEventListener('pointercancel',end);
  }

  /* ---------- menu tab bar ---------- */
  const emojiRe=/^\s*(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*)\s*/u;
  function decorateMenu(){
    document.querySelectorAll('#menu-tabs button').forEach(b=>{
      if(b.dataset.lm33) return;
      const t=b.textContent; const m=t.match(emojiRe);
      if(m){ b.dataset.lm33='1'; b.textContent=''; const ic=document.createElement('span'); ic.className='lm33-ic'; ic.textContent=m[1];
        const lb=document.createElement('span'); lb.className='lm33-lb'; lb.textContent=t.slice(m[0].length).trim(); b.append(ic,lb); b.setAttribute('aria-label',lb.textContent); }
      else b.dataset.lm33='1';
    });
    // the section header repeats the close button already in the top bar
    document.querySelectorAll('#menu-body .lm-menu-head button').forEach(b=>{ if(/^\s*✕/.test(b.textContent)) b.classList.add('lm33-dupclose'); });
    const on=document.querySelector('#menu-tabs button:is(.on,.active)'); if(on&&phone()) requestAnimationFrame(()=>{ try{ on.scrollIntoView({inline:'center',block:'nearest'}); }catch(e){} });
  }

  /* ---------- first-time controls tip ---------- */
  function coach(){
    if(!phone()||store.get('lm33_coach')) return;
    if(typeof W3==='undefined'||W3.mode!=='explore'||!(typeof canControl==='function'&&canControl())) return;
    if(typeof G==='undefined'||!G||!G.started) return;
    const world=$id('world3d-screen'),title=$id('title-screen');
    if(!world||world.classList.contains('hidden')||(title&&!title.classList.contains('hidden'))) return;
    store.set('lm33_coach','1');
    const o=document.createElement('div'); o.id='lm33-coach';
    o.innerHTML='<div class="card"><h3>איך זזים בעיר</h3>'+
      '<div class="row"><b>👆</b><span>הקישו על מקום במסך, ואורי ילך לשם</span></div>'+
      '<div class="row"><b>💬</b><span>הקישו על דמות או על נקודה זוהרת: אורי ייגש ויפעל לבד</span></div>'+
      '<div class="row"><b>🔄</b><span>גררו אצבע לצדדים כדי לסובב את המצלמה</span></div>'+
      '<div class="row"><b>✨</b><span>כשמשהו קרוב, הכפתור העגול בפינה הופך לפעולה</span></div>'+
      '<button type="button">יאללה</button></div>';
    document.body.appendChild(o);
    const close=()=>o.remove(); o.querySelector('button').addEventListener('click',close); o.addEventListener('click',e=>{ if(e.target===o) close(); });
  }

  function install(){
    if(window.__LM33__) return; window.__LM33__=true;
    if(typeof window.nudgeObjective==='function'){
      const rawNudge=window.nudgeObjective;
      window.nudgeObjective=function(){
        if(!phone()) return rawNudge.apply(this,arguments);
        const t=$id('objective-text'); if(t){ t.classList.remove('lm33-nudge'); void t.offsetWidth; t.classList.add('lm33-nudge'); }
      };
    }
    installTouchControls();
    if(typeof window.renderMenu==='function'){
      const raw=window.renderMenu;
      window.renderMenu=function(){ const r=raw.apply(this,arguments); try{ decorateMenu(); }catch(e){} return r; };
    }
    // show the controls tip the first time the player is free to move (after the opening dialogue/modals)
    
  }
  window.LM33={install,coach,decorateMenu};
  const later=()=>setTimeout(install,0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();

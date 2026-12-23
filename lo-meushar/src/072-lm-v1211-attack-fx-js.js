
/* מודול אפקטי התקפה יחיד — v0.12.11 */
(function(){
  const T=()=>typeof THREE!=='undefined'?THREE:null;
  const reduce=()=>{ try{ return !!(G&&G.settings&&G.settings.reduceMotion); }catch(e){ return false; } };
  const noShake=()=>{ try{ return document.body.classList.contains('no-shake'); }catch(e){ return false; } };
  const inCombat3D=()=>{ try{ return typeof W3!=='undefined' && W3.mode==='combat'; }catch(e){ return false; } };

  function flashEl(){ let f=document.getElementById('lmfx-flash'); if(!f){ f=document.createElement('div'); f.id='lmfx-flash'; document.body.appendChild(f); } return f; }
  // 0.35: in the 3D battle the numbers and sparks belong over the actor, not over a card.
  // The card lookup returned a hidden/legacy card, so on phones they were drawn above the screen.
  function meshRect(mesh){
    try{
      if(!mesh||!W3.camera||!W3.renderer) return null;
      const v=new THREE.Vector3(); mesh.getWorldPosition(v); v.y+=2.0; v.project(W3.camera);
      if(v.z>1||v.z<-1) return null;
      const r=W3.renderer.domElement.getBoundingClientRect();
      const x=r.left+(v.x*.5+.5)*r.width, y=r.top+(-v.y*.5+.5)*r.height;
      return {left:x-45,top:y-45,width:90,height:90,right:x+45,bottom:y+45};
    }catch(e){ return null; }
  }
  function cardRect(sel){
    if(inCombat3D()&&typeof CB3!=='undefined'){
      const f=sel.match(/enemy-card\[data-i="(\d+)"\]/), a=sel.match(/ally-card\[data-aid="([^"]+)"\]/);
      const r=f?meshRect(CB3.foeMeshes[+f[1]]):a?meshRect(CB3.allyMeshes[a[1]]):null;
      if(r) return r;
    }
    const c=document.querySelector(sel); return c?c.getBoundingClientRect():null;
  }

  // ---- אפקטי DOM ----
  function screenShake(level){
    if(noShake()||reduce()) return;
    document.body.classList.remove('lmfx-s','lmfx-m','lmfx-l');
    void document.body.offsetWidth;
    document.body.classList.add('lmfx-'+level);
    setTimeout(()=>document.body.classList.remove('lmfx-'+level), 600);
  }
  function hitFlash(intensity){
    if(reduce()) return;
    const f=flashEl();
    const warm=intensity>1;
    f.style.background='radial-gradient(circle at 50% 45%, rgba(255,'+(warm?'210':'255')+','+(warm?'180':'255')+','+Math.min(.55,.25*intensity)+'), rgba(255,255,255,0) 60%)';
    f.classList.remove('fire'); void f.offsetWidth; f.classList.add('fire');
  }
  function bigNumber(rect, amount, kind){
    if(!rect) return;
    const el=document.createElement('div'); el.className='lmfx-dmg';
    const crit=kind==='crit', heal=kind==='heal';
    el.textContent=(heal?'+':'−')+Math.abs(amount);
    el.style.left=(rect.left+rect.width/2)+'px';
    el.style.top=(rect.top+rect.height*0.4)+'px';
    el.style.color=heal?'#7bd77b':crit?'#ffd94a':'#ff5b5b';
    el.style.fontSize=(crit?46:heal?30:34)+'px';
    if(crit) el.style.webkitTextStroke='1px rgba(120,60,0,.6)';
    el.style.animation=(crit?'lmfxCrit 1.05s':'lmfxRise .95s')+' cubic-bezier(.2,.7,.3,1) forwards';
    document.body.appendChild(el);
    setTimeout(()=>el.remove(), crit?1100:1000);
  }
  function sparks(rect, color, n){
    if(reduce()||!rect) return;
    const cx=rect.left+rect.width/2, cy=rect.top+rect.height/2;
    const glyphs=['✦','✧','★','◆','●'];
    for(let i=0;i<(n||8);i++){
      const s=document.createElement('div'); s.className='lmfx-spark';
      s.textContent=glyphs[i%glyphs.length]; s.style.color=color||'#ffd166';
      s.style.left=cx+'px'; s.style.top=cy+'px';
      const ang=(Math.PI*2*i/(n||8))+Math.random()*0.5, dist=40+Math.random()*50;
      s.style.setProperty('--dx',(Math.cos(ang)*dist)+'px');
      s.style.setProperty('--dy',(Math.sin(ang)*dist-10)+'px');
      s.style.animation='lmfxSpark '+(.45+Math.random()*.25)+'s ease-out forwards';
      document.body.appendChild(s); setTimeout(()=>s.remove(),800);
    }
  }
  function battleCry(text, color){
    if(reduce()) return;
    const el=document.createElement('div'); el.className='lmfx-cry';
    el.textContent=text; el.style.color=color||'#ffd166';
    el.style.fontSize='clamp(28px,5vw,58px)';
    document.body.appendChild(el); setTimeout(()=>el.remove(),1100);
  }
  function struckCard(sel){
    const c=document.querySelector(sel);
    if(c&&!reduce()){ c.classList.remove('lmfx-struck'); void c.offsetWidth; c.classList.add('lmfx-struck'); setTimeout(()=>c.classList.remove('lmfx-struck'),420); }
  }

  // ---- אפקטי 3D על המודלים ----
  // Legacy entry points now share the frame-owned effects and motion queue.
  function meshFlash(mesh,times,color){if(mesh&&typeof LivingFX!=='undefined')LivingFX.ring(mesh.position.x,mesh.position.y+1.3,mesh.position.z,color||0xffffff,true);}
  function meshShake(mesh){if(mesh)queueCombatMotion23(mesh,'hit');}
  function meshKnockback(mesh){/* Hit recovery is owned by queueCombatMotion23. */}
  function attackLunge(mesh,target){if(mesh){target=target||CB3.foeMeshes.find(m=>m.visible);if(target)queueCombatMotion23(mesh,'attack',target);}return Promise.resolve();}
  function bigBurst(x,y,z,color,n){burst3D(x,y,z,color,n);}
  function impactRing(x,y,z,color){if(typeof LivingFX!=='undefined')LivingFX.ring(x,y,z,color||0xffffff);}

  // צבע אפקט לפי סוג ההתקפה
  function fxColor(abilId,label){
    const s=(abilId||'')+' '+(label||'');
    if(/צבע|גרפיטי|ריסוס|spray|paint|🎨/.test(s)) return {c:0xff5c9d,ring:0xffa0d0};
    if(/עין|eye|👁/.test(s)) return {c:0x5cc8ff,ring:0xa0e0ff};
    if(/חותמת|stamp|טופס/.test(s)) return {c:0xffd166,ring:0xffe8a0};
    if(/אמת|הבנה|דיבור|💬/.test(s)) return {c:0x9d7bff,ring:0xc0a0ff};
    if(/כאוס|🐈|🐾/.test(s)) return {c:0xff8a3c,ring:0xffc080};
    return {c:0xffd166,ring:0xffffff};
  }

  // ---- הרצף המלא: אויב נפגע ----
  function foeHit(f, dmg, label){
    try{
      const crit=dmg>=40;
      const la=(typeof CB!=='undefined'&&CB.lastAllyAction)||{};
      // Damage is reported before lastAllyAction is updated: use the current turn only.
      const allyId=(typeof CB!=='undefined'&&CB.activeAlly)||null;
      const abilId=(la.a&&la.a.id)||'';
      const fx=fxColor(abilId,label);
      const sel='.enemy-card[data-i="'+f._i+'"]';
      // 1. מספר נזק + מסך — מיד (לא תלוי בזינוק)
      bigNumber(cardRect(sel), dmg, crit?'crit':'dmg');
      struckCard(sel);
      sparks(cardRect(sel), crit?'#ffd94a':'#ff8a5c', crit?12:8);
      // Local impact particles communicate damage; camera and HUD remain stable.
      // 2. אפקטי המודל בזירה
      if(inCombat3D() && f._mesh){
        const atk=CB3.allyMeshes[allyId]; if(atk) attackLunge(atk,f._mesh);
        const p=f._mesh.position;
        meshFlash(f._mesh, crit?8:5, crit?0xffffff:0xffdddd);
        meshShake(f._mesh, crit?.55:.35, crit?22:16);
        meshKnockback(f._mesh, crit?2:1.3);
        bigBurst(p.x,1.5,p.z, fx.c, crit?32:22);
        impactRing(p.x,0.2,p.z, fx.ring);
        if(crit){const epoch=CB.epoch,scene=W3.scene;setTimeout(()=>{if(CB.epoch!==epoch||W3.scene!==scene||W3.mode!=='combat')return;impactRing(p.x,0.2,p.z,0xffd94a);bigBurst(p.x,1.8,p.z,0xffd94a,20);},120);}
      }
      // 3. הרוג
      if(!f.alive) setTimeout(()=>{ battleCry('הובס!','#7bd77b'); screenShake('m'); },160);
    }catch(e){}
  }
  // ---- הרצף המלא: דמות נפגעת ----
  function allyHit(target, amount, type){
    try{
      const sel='.ally-card[data-aid="'+target.id+'"]';
      if(type==='heal'){ bigNumber(cardRect(sel), amount, 'heal'); sparks(cardRect(sel),'#7bd77b',6); return; }
      bigNumber(cardRect(sel), amount, 'dmg');
      struckCard(sel); sparks(cardRect(sel),'#ff5b5b',6);
      // Player damage uses the same local impact treatment.
      if(inCombat3D()){ const m=CB3.allyMeshes[target.id]; if(m){ const p=m.position; meshFlash(m,5,0xff8888); meshShake(m,.4,16); meshKnockback(m,1.2); bigBurst(p.x,1.4,p.z,0xff5b5b,18); impactRing(p.x,.2,p.z,0xff9090); } }
    }catch(e){}
  }

  // ---- עטיפה יחידה של dealToFoe ----
  function hookFoe(){
    if(typeof window.dealToFoe!=='function' || window.__LMFX_FOE) return;
    window.__LMFX_FOE=true; const raw=window.dealToFoe;
    window.dealToFoe=function(f,dmg,label){
      const r=raw.apply(this,arguments);
      if(f && dmg>0) foeHit(f,dmg,label);
      return r;
    };
  }
  // ---- עטיפה יחידה של spawnDamageNumber (פגיעה בדמות) ----
  function hookAlly(){
    if(typeof window.spawnDamageNumber!=='function' || window.__LMFX_ALLY) return;
    window.__LMFX_ALLY=true; const raw=window.spawnDamageNumber;
    window.spawnDamageNumber=function(target,amount,type){
      // האפקט הישן משמש רק לאויבים (foeHit כבר מטפל בהם דרך dealToFoe); לדמויות — האפקט החדש
      if(target && target.type==='ally' && amount>0){ allyHit(target,amount,type); return; }
      return raw.apply(this,arguments);
    };
  }

  let n=0; const iv=setInterval(()=>{ hookFoe(); hookAlly(); if(++n>50 && window.__LMFX_FOE && window.__LMFX_ALLY) clearInterval(iv); }, 400);
  hookFoe(); hookAlly();
  window.LMFX={screenShake,hitFlash,bigNumber,sparks,battleCry,foeHit,allyHit};
})();

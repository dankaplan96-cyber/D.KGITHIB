
/* 0.32 — FF7-style presentation pass. See lo-meushar/CHANGES.md.
   Gameplay rules stay turn-based; this layer adds choreography, camera direction,
   the limit gauge (built on the existing "רגע אמת" meter), transitions and new mini-games. */
(function(){
  'use strict';
  const $id=id=>document.getElementById(id);
  const reduced=()=>{try{return (typeof LivingFX!=='undefined'&&LivingFX.reduced())||!!(G&&G.settings&&G.settings.reduceMotion);}catch(e){return false;}};
  const clamp01=v=>Math.max(0,Math.min(1,v));
  const easeOut=t=>1-Math.pow(1-t,3);
  const easeInOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const now=()=>performance.now()/1000;
  const hx=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const inCombat=()=>typeof W3!=='undefined'&&W3.mode==='combat'&&typeof CB!=='undefined';

  /* ================= audio stingers (WebAudio, obeys the SFX setting) ================= */
  const AUD={ctx:null};
  function ac(){
    try{ if(!G||!G.settings||G.settings.sfx===false) return null; }catch(e){ return null; }
    if(!AUD.ctx){ try{ AUD.ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; } }
    if(AUD.ctx.state==='suspended') AUD.ctx.resume().catch(()=>{});
    return AUD.ctx;
  }
  document.addEventListener('visibilitychange',()=>{ try{ if(!AUD.ctx) return; if(document.hidden) AUD.ctx.suspend(); else AUD.ctx.resume(); }catch(e){} });
  function tone(f,d,type,vol,when,slide){
    const c=ac(); if(!c) return; const t=c.currentTime+(when||0);
    const o=c.createOscillator(),g=c.createGain(); o.type=type||'triangle'; o.frequency.setValueAtTime(f,t);
    if(slide) o.frequency.exponentialRampToValueAtTime(slide,t+d);
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol||.06,t+.012); g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t+d+.03);
  }
  function noise(d,vol,when,freq,toFreq){
    const c=ac(); if(!c) return; const t=c.currentTime+(when||0);
    const len=Math.max(1,Math.floor(c.sampleRate*d)); const buf=c.createBuffer(1,len,c.sampleRate); const ch=buf.getChannelData(0);
    for(let i=0;i<len;i++) ch[i]=Math.random()*2-1;
    const src=c.createBufferSource(); src.buffer=buf; const bp=c.createBiquadFilter(); bp.type='bandpass'; bp.Q.value=1.2;
    bp.frequency.setValueAtTime(freq||900,t); if(toFreq) bp.frequency.exponentialRampToValueAtTime(toFreq,t+d);
    const g=c.createGain(); g.gain.setValueAtTime(vol||.08,t); g.gain.exponentialRampToValueAtTime(.0001,t+d);
    src.connect(bp).connect(g).connect(c.destination); src.start(t); src.stop(t+d+.02);
  }
  const STING={
    swirl(){ noise(.75,.09,0,300,4200); tone(880,.5,'sawtooth',.025,0,110); tone(660,.55,'triangle',.03,.08,98); },
    slash(){ noise(.16,.11,0,2600,700); tone(220,.12,'square',.03,0,90); },
    thud(){ tone(110,.18,'sine',.09,0,55); noise(.1,.06,0,500,200); },
    limitReady(){ [784,988,1175,1568].forEach((f,i)=>tone(f,.16,'triangle',.045,i*.06)); },
    limit(){ [392,494,587,784].forEach((f,i)=>tone(f,.9,'sawtooth',.022,i*.03)); noise(.6,.07,.05,800,5000); },
    tick(){ tone(1320,.03,'square',.02); },
    rate(r){ const seq=r==='perfect'?[784,988,1175,1568]:r==='great'?[659,784,988]:r==='good'?[587,740]:[330,262];
      seq.forEach((f,i)=>tone(f,.14,r==='miss'?'sawtooth':'triangle',.05,i*.07)); },
    jingle(){ [523,659,784,1047,988,1047].forEach((f,i)=>tone(f,i>3?.22:.12,'triangle',.05,i*.1)); }
  };
  window.LM_FF7_STING=STING;

  /* ================= battle: camera direction ================= */
  const DIR={epoch:null,t0:0,focus:null,shake:0,mode:null,vt0:0};
  function rotateAroundY(v,c,ang){ const x=v.x-c.x,z=v.z-c.z,cs=Math.cos(ang),sn=Math.sin(ang); v.x=c.x+x*cs-z*sn; v.z=c.z+x*sn+z*cs; }
  function partyCenter(){
    const v=new THREE.Vector3(); let n=0;
    Object.values((typeof CB3!=='undefined'&&CB3.allyMeshes)||{}).forEach(m=>{ if(m&&m.visible){ v.add(m.position); n++; } });
    return n?v.multiplyScalar(1/n):null;
  }
  function focusOn(point,amt,dur){ if(!point) return; DIR.focus={point:point.clone(),amt:amt||.4,dur:dur||.9,t0:now()}; }
  function shake(amount){ if(document.body.classList.contains('no-shake')) return; DIR.shake=Math.max(DIR.shake,amount); }
  function battleTightness(fit){
    const none={k:1,ang:0};
    if(innerHeight<=innerWidth) return none;
    const cam=W3.camera, P=cam.position.clone(), Q=cam.quaternion.clone(), v=new THREE.Vector3();
    const foes=(CB3.foeMeshes||[]).filter(m=>m&&m.visible), allies=Object.values(CB3.allyMeshes||{}).filter(m=>m&&m.visible);
    const actors=foes.concat(allies); if(!actors.length) return none;
    const pc=new THREE.Vector3(); allies.forEach(m=>pc.add(m.getWorldPosition(v))); if(allies.length) pc.multiplyScalar(1/allies.length);
    let best=none, bestScore=9;
    for(const a of [.95,-.95,.78,-.78,.62,-.62,.48,-.48,.32,-.32,0]){
      const e0=fit.eye.clone(); if(a) rotateAroundY(e0,fit.target,a);
      if(a&&allies.length){ // only angles that put the camera behind the party
        const fc=new THREE.Vector3(); foes.forEach(m=>fc.add(m.getWorldPosition(v))); if(foes.length) fc.multiplyScalar(1/foes.length);
        if(e0.distanceTo(pc)>=e0.distanceTo(fc)) continue;
      }
      for(const k of [.46,.52,.58,.64,.7,.76,.84,.92,1]){
        const eye=e0.clone().sub(fit.target).multiplyScalar(k).add(fit.target); eye.y-=(1-k)*2.3;
        const tg=fit.target.clone(); tg.y+=.6*(1-k)/.4; cam.position.copy(eye); cam.lookAt(tg); cam.updateMatrixWorld(true);
        const ok=actors.every(m=>{ m.getWorldPosition(v); if(m.userData.battleHeight>3){ for(const dx of [-1.25,1.25]){ const w=v.clone(); w.x+=dx; w.y+=1.4; w.project(cam); if(Math.abs(w.x)>1) return false; } } for(const h of [.1,1.9]){ const w=v.clone(); w.y+=h; w.project(cam); if(Math.abs(w.x)>.78||w.y<-.42||w.y>.8||w.z>1) return false; } return true; });
        if(ok){ // 0.50: nobody hides behind anybody else
          const pts=actors.map(m=>{ m.getWorldPosition(v); const w=v.clone(); w.y+=1; w.project(cam); return w; }); let hide=0; for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){ const dx=Math.abs(pts[i].x-pts[j].x), dy=Math.abs(pts[i].y-pts[j].y); hide+=Math.max(0,.4-dx)*Math.max(0,1-dy/.6); }
          const score=k+Math.abs(a)*.03+hide*.9; if(score<bestScore){ bestScore=score; best={k,ang:a}; } break; }
      }
    }
    cam.position.copy(P); cam.quaternion.copy(Q); cam.updateMatrixWorld(true);
    return best;
  }
  function directCamera(dt){
    if(!inCombat()||reduced()||typeof BattlePresentation==='undefined') return;
    const fit=BattlePresentation.cameraFit20; if(!fit||!W3.camera) return;
    for(const k of ['eye','target']) if(fit[k]&&!fit[k].clone) fit[k]=new THREE.Vector3(fit[k].x,fit[k].y,fit[k].z); // the arena's own first fit is plain numbers
    if(DIR.epoch!==CB.epoch){ DIR.epoch=CB.epoch; DIR.t0=now(); DIR.focus=null; DIR.shot=null; DIR.mode=null; DIR.shake=0; }
    const t=now()-DIR.t0; const eye=fit.eye.clone(), target=fit.target.clone(); let changed=false;
    // closer, lower framing on a portrait phone, as tight as the formation allows
    // measured once the actors have taken their places, then eased in (never a cut)
    if(!DIR.shot&&(DIR.tightFor!==fit||(!DIR.focus&&(t<DIR.tightT||t-DIR.tightT>2)))){ DIR.tightFor=fit; DIR.tightT=t; DIR.tight=battleTightness(fit); if(!DIR.cur||t<.05) DIR.cur={k:1,ang:0}; }
    { const e=1-Math.exp(-3*(dt||.016)); DIR.cur.k+=(DIR.tight.k-DIR.cur.k)*e; DIR.cur.ang+=(DIR.tight.ang-DIR.cur.ang)*e; }
    { const c=DIR.cur; if(c.k<.999||Math.abs(c.ang)>.001){ rotateAroundY(eye,target,c.ang); eye.sub(target).multiplyScalar(c.k).add(target); eye.y-=(1-c.k)*2.3; target.y+=.6*(1-c.k)/.4; changed=true; } }
    // the battle camera never sits perfectly still
    if(t>2.2&&!DIR.focus&&DIR.mode!=='victory'){ rotateAroundY(eye,target,Math.sin((t-2.2)*.28)*.07); eye.y+=Math.sin((t-2.2)*.41)*.08; changed=true; }
    // opening sweep: the camera swings in from the side and settles on the fitted framing
    if(t<2.2){ const k=1-easeOut(clamp01(t/2.2)); rotateAroundY(eye,target,k*1.05); eye.y+=k*2.2; eye.sub(target).multiplyScalar(1+k*.35).add(target); changed=true; }
    // victory: slow orbit around the party
    if(DIR.mode==='victory'){
      const pc=partyCenter(); const vt=now()-DIR.vt0;
      if(pc){ const k=easeInOut(clamp01(vt/1.4)); target.lerp(pc.clone().setY(pc.y+1.1),.55*k); rotateAroundY(eye,target,vt*.22*k); eye.lerp(target,.22*k); changed=true; }
    }
    if(DIR.focus){
      const ft=(now()-DIR.focus.t0)/DIR.focus.dur;
      if(ft>=1) DIR.focus=null;
      else { const k=Math.sin(Math.PI*ft)*DIR.focus.amt; target.lerp(DIR.focus.point,k*.7); eye.lerp(DIR.focus.point,k*(DIR.focus.eye||.32)*(DIR.cur?DIR.cur.k:1)); changed=true; }
    }
    if(DIR.shot){ try{ if(DIR.shot(eye,target,dt||.016)) changed=true; }catch(e){ DIR.shot=null; console.warn('[LM shot]',e); } } // a scene (0.53: talking) may take the camera
    if(DIR.shake>0){
      const s=DIR.shake*.35; eye.x+=(Math.random()-.5)*s; eye.y+=(Math.random()-.5)*s; target.x+=(Math.random()-.5)*s*.5;
      DIR.shake=Math.max(0,DIR.shake-(dt||.016)*3); changed=true;
    }
    if(changed){
      W3.camera.position.copy(eye); W3.camera.lookAt(target); W3.camera.updateMatrixWorld(true);
      if(typeof CombatFullscreen!=='undefined'&&CombatFullscreen.frame) CombatFullscreen.frame(0); // keep name cards on their actors
    }
  }

  /* ================= battle: choreography ================= */
  const DUR={attack:.95,foeAttack:1.0,hit:.45,victory:1.5,limit:1.15,death:1.0};
  let freezeUntil=0; // hit-stop: a few frames of stillness when a blow lands
  function restoreMesh(mesh,a){
    mesh.position.x=a.x; mesh.position.z=a.z; mesh.rotation.y=a.ry; mesh.rotation.z=a.rz; mesh.rotation.x=a.rx||0;
    if(a.sx!=null) mesh.scale.set(a.sx,a.sy,a.sz);
    const p=mesh.userData&&mesh.userData.parts; if(p&&a.armR!=null){ p.armR.rotation.x=a.armR; p.armL.rotation.x=a.armL; }
  }
  function sideCenter(mesh){
    // the opposite formation's centre, for knock-back direction
    const isFoe=(CB3.foeMeshes||[]).includes(mesh);
    if(isFoe) return partyCenter();
    const v=new THREE.Vector3(); let n=0; (CB3.foeMeshes||[]).forEach(m=>{ if(m.visible){ v.add(m.position); n++; } });
    return n?v.multiplyScalar(1/n):null;
  }
  function queueMotion(mesh,kind,target,opts){
    if(window.LM50M) return window.LM50M.queue(mesh,kind,target,opts); // 0.50: the motion module owns battle movement
    if(!mesh||!inCombat()||reduced()||typeof CombatMotion23==='undefined') return;
    const old=CombatMotion23.get(mesh);
    if(old){
      // the hit handler re-requests a lunge at the first foe; keep the real one already running
      if((kind==='attack'||kind==='foeAttack')&&(old.kind==='attack'||old.kind==='foeAttack'||old.kind==='limit')&&old.time<old.lead+old.duration*.85) return;
      if(kind==='hit'&&(old.kind==='attack'||old.kind==='foeAttack'||old.kind==='limit'||old.kind==='death')) return;
      if(old.kind==='death') return;
      restoreMesh(mesh,old);
    }
    const p=mesh.userData&&mesh.userData.parts;
    const a={kind,epoch:CB.epoch,time:0,lead:(opts&&opts.lead)||0,duration:DUR[kind]||.5,x:mesh.position.x,z:mesh.position.z,ry:mesh.rotation.y,rz:mesh.rotation.z,rx:mesh.rotation.x,sx:mesh.scale.x,sy:mesh.scale.y,sz:mesh.scale.z,
      armR:p?p.armR.rotation.x:null,armL:p?p.armL.rotation.x:null,fired:false};
    if(target){
      const dx=target.position.x-a.x,dz=target.position.z-a.z,len=Math.hypot(dx,dz)||1;
      const stop=Math.max(0,len-(kind==='foeAttack'?1.6:1.25));
      a.tx=a.x+dx/len*stop; a.tz=a.z+dz/len*stop; a.face=Math.atan2(dx,dz); a.target=target;
    } else if(kind==='hit'){
      const c=sideCenter(mesh); let dx=0,dz=1; if(c){ dx=a.x-c.x; dz=a.z-c.z; const l=Math.hypot(dx,dz)||1; dx/=l; dz/=l; }
      a.kx=dx*.42; a.kz=dz*.42;
    }
    CombatMotion23.set(mesh,a);
    if(kind==='attack'&&target) setTimeout(()=>{ if(CB.epoch===a.epoch) focusOn(target.position.clone().setY(1.2),.42,.95); },0);
    if(kind==='foeAttack'){ const pc=partyCenter(); if(pc) setTimeout(()=>{ if(CB.epoch===a.epoch) focusOn(pc.setY(1.2),.3,1.1); },a.lead*1000); }
    if(kind==='hit'){ shake(.5); freezeUntil=now()+.07; }
  }
  function stepMotion(dt){
    if(typeof CombatMotion23==='undefined') return;
    const frozen=now()<freezeUntil;
    for(const [mesh,a] of CombatMotion23){
      if(!frozen||a.kind==='death') a.time+=Math.min(Math.max(dt||0,0),.05);
      const T=a.time-a.lead;
      if(a.epoch!==CB.epoch||!inCombat()||reduced()||T>=a.duration){
        restoreMesh(mesh,a); CombatMotion23.delete(mesh);
        if(a.kind==='death'){ mesh.visible=false; mesh.userData.ff7Gone=true; }
        if(a.kind==='victory'&&DIR.mode==='victory'&&a.epoch===CB.epoch&&inCombat()&&!reduced()) setTimeout(()=>{ if(DIR.mode==='victory') queueMotion(mesh,'victory'); },500);
        continue;
      }
      if(T<0) continue;
      const t=T/a.duration, p=mesh.userData&&mesh.userData.parts;
      if(a.kind==='attack'||a.kind==='foeAttack'){
        if(a.face!=null) mesh.rotation.y=a.face;
        if(t<.28){ const u=easeOut(t/.28); mesh.position.x=a.x+(a.tx-a.x)*u; mesh.position.z=a.z+(a.tz-a.z)*u; mesh.position.y+=Math.sin(Math.PI*u)*.22; }
        else if(t<.52){
          const u=(t-.28)/.24; mesh.position.x=a.tx; mesh.position.z=a.tz;
          if(p){ p.armR.rotation.x=-2.7+u*3.4; p.armL.rotation.x=.5*u; }
          mesh.rotation.z=a.rz+Math.sin(u*Math.PI)*.08;
          if(!a.fired&&u>.35){ a.fired=true; STING.slash(); if(a.target&&typeof LivingFX!=='undefined') LivingFX.ring(a.target.position.x,1.3,a.target.position.z,a.kind==='foeAttack'?0xff6b6b:0xffffff,true); shake(a.kind==='foeAttack'?.7:.45); }
        } else {
          const u=easeInOut((t-.52)/.48); mesh.position.x=a.tx+(a.x-a.tx)*u; mesh.position.z=a.tz+(a.z-a.tz)*u;
          mesh.position.y+=Math.sin(Math.PI*u)*.85; mesh.rotation.z=a.rz;
          if(p){ p.armR.rotation.x=a.armR*u+(.7)*(1-u); }
          if(u>.85) mesh.rotation.y=a.ry;
        }
      } else if(a.kind==='hit'){
        const k=Math.sin(Math.PI*t)*(1-t*.3);
        mesh.position.x=a.x+a.kx*k+Math.sin(t*Math.PI*8)*.06*(1-t); mesh.position.z=a.z+a.kz*k; mesh.rotation.z=a.rz+Math.sin(t*Math.PI*5)*.12*(1-t);
        // squash on impact, then spring back
        const q=t<.18?t/.18:Math.max(0,1-(t-.18)/.5), sq=Math.sin(q*Math.PI/2)*.16;
        mesh.scale.set(a.sx*(1+sq),a.sy*(1-sq),a.sz*(1+sq));
      } else if(a.kind==='death'){
        // defeated: a last stagger, a spin, then shrink and sink out
        mesh.visible=true;
        const u=easeInOut(t); mesh.rotation.y=a.ry+u*Math.PI*1.5; mesh.rotation.z=a.rz+Math.sin(t*Math.PI)*.25;
        mesh.position.y+=Math.sin(Math.min(1,t*2.2)*Math.PI)*.6-(t>.5?(t-.5)*2.2:0);
        const k=t<.45?1:Math.max(.02,1-(t-.45)/.55); mesh.scale.set(a.sx*k,a.sy*k,a.sz*k);
      } else if(a.kind==='victory'){
        const hop=Math.abs(Math.sin(t*Math.PI*2)); mesh.position.y+=hop*.55;
        mesh.rotation.y=a.ry+(t<.5?easeInOut(t*2)*Math.PI*2:0);
        if(p){ p.armR.rotation.x=-2.9; p.armL.rotation.x=t>.5?-2.9:a.armL; }
      } else if(a.kind==='limit'){
        mesh.position.y+=Math.sin(Math.PI*t)*2.1; mesh.rotation.y=a.ry+easeInOut(t)*Math.PI*4;
        if(p){ p.armR.rotation.x=-2.9; p.armL.rotation.x=-2.9; }
      }
    }
  }

  function battleLife(dt){
    if(!inCombat()||reduced()||typeof CB3==='undefined') return;
    const t=now(), moving=m=>CombatMotion23&&CombatMotion23.has(m);
    // a foe that has just been defeated plays its exit instead of vanishing
    (CB.foes||[]).forEach(f=>{ const m=f._mesh; if(m&&!f.alive&&!m.userData.ff7Gone&&!m.userData.ff7Dying){ m.userData.ff7Dying=true; m.visible=true; const old=CombatMotion23.get(m); if(old){ if(!window.LM50M) restoreMesh(m,old); else { m.position.x=old.x; m.position.z=old.z; m.scale.set(old.sx,old.sy,old.sz); m.rotation.set(0,old.ry,0); } CombatMotion23.delete(m); } queueMotion(m,'death'); } });
    (CB3.foeMeshes||[]).forEach((m,i)=>{ if(!m||!m.visible||moving(m)||(window.LM50M&&LM50M.rigOf(m))) return;
      m.position.y+=Math.sin(t*2.1+i*1.3)*.07; m.rotation.z=Math.sin(t*1.3+i)*.035; });
    const pc=(CB3.foeMeshes||[]).find(m=>m&&m.visible);
    Object.keys(CB3.allyMeshes||{}).forEach(id=>{
      const m=CB3.allyMeshes[id]; if(!m) return; const u=m.userData;
      const want=(CB.phase==='choice'&&CB.activeAlly===id&&pc)?1:0;
      u.ff7Step=u.ff7Step||0; if(moving(m)) return;
      const next=u.ff7Step+(want-u.ff7Step)*(1-Math.exp(-(dt||.016)*9));
      if(pc){ const dx=pc.position.x-m.position.x, dz=pc.position.z-m.position.z, l=Math.hypot(dx,dz)||1, d=(next-u.ff7Step)*.75;
        m.position.x+=dx/l*d; m.position.z+=dz/l*d; }
      u.ff7Step=next;
    });
  }

  /* ================= battle: limit gauge (built on רגע אמת) ================= */
  const LIMIT_LABEL='לימיט';
  function hasLimit(id){ return typeof MOMENTS!=='undefined'&&!!MOMENTS[id]; }
  function limitUnlocked(){ try{ return Object.keys(G.bosses||{}).length>=1; }catch(e){ return false; } }
  function trackLimit(){
    if(typeof CB==='undefined'||!CB.allies) return;
    if(CB._ff7Epoch!==CB.epoch){ CB._ff7Epoch=CB.epoch; CB._ff7hp={}; CB._ff7ready={}; }
    CB.allies.forEach(a=>{
      const hp=G.hp[a.id]||0, prev=CB._ff7hp[a.id];
      // FF7 rule of thumb: taking damage fills the gauge, on top of each character's own triggers
      if(prev!=null&&hp<prev&&a.alive&&hasLimit(a.id)&&typeof addMoment==='function') addMoment(a.id,Math.round((prev-hp)/Math.max(1,maxHP(a.id))*120));
      CB._ff7hp[a.id]=hp;
      if(hasLimit(a.id)&&typeof momentOf==='function'&&momentOf(a.id)>=100&&!CB._ff7ready[a.id]){
        CB._ff7ready[a.id]=true;
        if(limitUnlocked()){ STING.limitReady(); setTimeout(()=>{ const c=document.querySelector('.ally-card[data-aid="'+a.id+'"]'); if(c){ c.classList.remove('ff7-limit-pop'); void c.offsetWidth; c.classList.add('ff7-limit-pop'); } },30); }
      }
      if(typeof momentOf==='function'&&momentOf(a.id)<100) CB._ff7ready[a.id]=false;
    });
  }
  function decorateCards(){
    document.querySelectorAll('#party-zone .ally-card[data-aid]').forEach(c=>c.classList.toggle('ff7-has-limit',hasLimit(c.dataset.aid)&&limitUnlocked()));
  }
  function addLimitButton(id){
    if(!id||CB.ended||CB.activeAlly!==id||CB.phase!=='choice'||!hasLimit(id)||!limitUnlocked()) return;
    if(typeof momentOf!=='function'||momentOf(id)<100) return;
    const menu=$id('combat-menu'); if(!menu) return;
    let b=menu.querySelector('.cmd-btn.moment,button.moment');
    if(!b){
      b=document.createElement('button'); b.type='button'; b.className='cmd-btn moment';
      b.textContent='⚡ '+LIMIT_LABEL+': '+MOMENTS[id].name;
      b.title=MOMENTS[id].line||'';
      if(typeof tapBtn==='function') tapBtn(b,()=>useMoment(id)); else b.addEventListener('click',()=>useMoment(id));
      menu.prepend(b);
    } else if(!/לימיט/.test(b.textContent)) b.textContent='⚡ '+LIMIT_LABEL+': '+MOMENTS[id].name;
    b.classList.add('ff7-limit-btn');
  }
  function limitBanner(name){
    const old=$id('ff7-limit-banner'); if(old) old.remove();
    const el=document.createElement('div'); el.id='ff7-limit-banner';
    el.innerHTML='<div class="bar"><small>LIMIT BREAK</small><b>'+hx(name)+'</b></div>';
    document.body.appendChild(el); setTimeout(()=>el.remove(),1300);
  }

  /* ================= battle: transition into combat ================= */
  function battleSwirl(){
    if(reduced()) return;
    let snap=null;
    try{
      const world=$id('world3d-screen');
      if(W3&&W3.renderer&&W3.mode==='explore'&&world&&!world.classList.contains('hidden')){
        W3.renderer.render(W3.scene,W3.camera); // capture the field exactly as the player sees it
        snap=W3.renderer.domElement.toDataURL('image/jpeg',.72);
      }
    }catch(e){ snap=null; }
    const old=$id('ff7-swirl'); if(old) old.remove();
    const o=document.createElement('div'); o.id='ff7-swirl';
    o.innerHTML=(snap?'<div class="snap" style="background-image:url('+snap+')"></div>':'')+'<div class="rays"></div><div class="flash"></div>';
    document.body.appendChild(o); STING.swirl();
    setTimeout(()=>o.remove(),1250);
  }

  /* ================= field: run cycle, dust, location card ================= */
  /* The walk/idle cycle itself is owned by lmIdleLife31 (flow-clarity layer); this only adds
     dust puffs behind the hero, measured from his own movement. */
  let dustT=0, lastPX=null, lastPZ=null;
  function fieldLife(dt){
    if(typeof W3==='undefined'||W3.mode!=='explore'||!W3.player||reduced()||typeof LivingFX==='undefined'||!W3.scene) return;
    const p=W3.player.position, moved=lastPX==null?0:Math.hypot(p.x-lastPX,p.z-lastPZ); lastPX=p.x; lastPZ=p.z;
    const speed=dt>0?moved/dt:0;
    if(speed<2||moved>2) return;
    dustT-=dt; if(dustT>0) return; dustT=.2;
    const node=new THREE.Mesh(new THREE.CircleGeometry(.16,10),new THREE.MeshBasicMaterial({color:0xd8cdb8,transparent:true,opacity:.5,depthWrite:false}));
    const yaw=W3.player.rotation.y; node.rotation.x=-Math.PI/2;
    node.position.set(p.x-Math.sin(yaw)*.35+(Math.random()-.5)*.25,.06,p.z-Math.cos(yaw)*.35);
    LivingFX.add(node,.55,(f,t)=>{ f.node.scale.setScalar(1+t*1.8); f.node.position.y=.06+t*.25; f.node.material.opacity=.5*(1-t); });
  }
  let lastScene=null;
  function locationCard(id){
    if(reduced()||typeof SCENES==='undefined'||!SCENES[id]) return;
    const f=document.createElement('div'); f.id='ff7-fade'; document.body.appendChild(f); setTimeout(()=>f.remove(),750);
    const old=$id('ff7-loc'); if(old) old.remove();
    const c=document.createElement('div'); c.id='ff7-loc'; c.className='ff7-win';
    c.innerHTML='<b>'+hx(SCENES[id].name)+'</b>'+(SCENES[id].caption?'<small>'+hx(String(SCENES[id].caption).split('.')[0])+'</small>':'');
    document.body.appendChild(c); setTimeout(()=>c.remove(),2900);
  }

  /* ================= mini-games ================= */
  const RATE=[
    {key:'perfect',he:'מושלם!',score:100,color:'#ffd166'},
    {key:'great',he:'מצוין',score:82,color:'#6ee7ff'},
    {key:'good',he:'טוב',score:62,color:'#a8f0b9'},
    {key:'miss',he:'כמעט',score:30,color:'#ff8fa3'}
  ];
  function rateFor(dist,zone){ return dist<=zone*.18?RATE[0]:dist<=zone*.38?RATE[1]:dist<=zone*.5?RATE[2]:RATE[3]; }
  function rankOf(avg){ return avg>=92?'S':avg>=76?'A':avg>=58?'B':'C'; }
  const MG={active:null};
  function mgOpen(title,desc){
    show('canvas-screen'); const scr=$id('canvas-screen'); scr.classList.add('ff7-mg');
    $id('canvas-title').textContent=title; $id('canvas-desc').innerHTML=desc;
    const cv=$id('final-canvas'); const css=Math.round(Math.min((innerWidth||800)*.8,(innerHeight||700)*.48,480)); const dpr=Math.min(2,devicePixelRatio||1);
    cv.width=css*dpr; cv.height=css*dpr; cv.style.width=css+'px'; cv.style.height=css+'px';
    const ctx=cv.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0);
    return {scr,cv,ctx,size:css};
  }
  function mgActions(list){
    let row=$id('ff7-mg-actions'); if(!row){ row=document.createElement('div'); row.id='ff7-mg-actions'; $id('canvas-screen').appendChild(row); }
    row.innerHTML='';
    list.forEach(b=>{ const el=document.createElement('button'); el.type='button'; el.textContent=b.t; if(b.primary) el.className='primary';
      el.addEventListener('click',e=>{ e.preventDefault(); try{ SFX.click(); }catch(_){} b.fn(); }); row.appendChild(el); });
    const first=row.querySelector('button.primary'); if(first&&!matchMedia('(pointer:coarse)').matches) setTimeout(()=>first.focus({preventScroll:true}),30);
  }
  function mgClose(){
    const row=$id('ff7-mg-actions'); if(row) row.remove();
    const scr=$id('canvas-screen'); if(scr) scr.classList.remove('ff7-mg');
    const cv=$id('final-canvas'); if(cv){ cv.style.width=''; cv.style.height=''; cv.onpointerdown=null; }
    MG.active=null; try{ show('world3d-screen'); }catch(e){}
  }
  function mgShake(cv){ if(reduced()) return; cv.classList.remove('ff7-shake'); void cv.offsetWidth; cv.classList.add('ff7-shake'); }
  // particles + pop text drawn on the mini-game canvas
  function fx(){ return {parts:[],pops:[]}; }
  function burst(F,x,y,color,n){ if(reduced()) n=Math.min(n,6); for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2,s=60+Math.random()*170; F.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,life:.6+Math.random()*.4,t:0,color,r:2+Math.random()*3}); } }
  function pop(F,x,y,text,color,S){ const m=70; if(S) x=Math.max(m,Math.min(S-m,x)); F.pops.push({x,y,text,color,t:0}); }
  function drawFx(F,ctx,dt){
    for(let i=F.parts.length-1;i>=0;i--){ const p=F.parts[i]; p.t+=dt; if(p.t>=p.life){ F.parts.splice(i,1); continue; }
      p.vy+=320*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; ctx.globalAlpha=1-p.t/p.life; ctx.fillStyle=p.color; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill(); }
    ctx.globalAlpha=1;
    for(let i=F.pops.length-1;i>=0;i--){ const q=F.pops[i]; q.t+=dt; if(q.t>1.1){ F.pops.splice(i,1); continue; }
      const s=q.t<.15?1+(.15-q.t)*3:1; ctx.save(); ctx.globalAlpha=q.t>.8?(1.1-q.t)/.3:1; ctx.translate(q.x,q.y-q.t*26); ctx.scale(s,s);
      ctx.font='900 30px "Heebo",Arial,sans-serif'; ctx.textAlign='center'; ctx.lineWidth=4; ctx.lineJoin='round'; ctx.strokeStyle='#0a1035'; ctx.strokeText(q.text,0,0); ctx.fillStyle=q.color; ctx.fillText(q.text,0,0); ctx.restore(); }
  }
  function onKey(e){ if(!MG.active||!MG.active.key) return; if(e.key===' '||e.key==='Enter'){ e.preventDefault(); e.stopPropagation(); MG.active.key(); } }
  document.addEventListener('keydown',onKey,true);

  /* --- eye: choose a spot, then three timing layers (outline, colour, shine) --- */
  function eyeGame(label,onDone){
    const {cv,ctx,size}=mgOpen('👁️ איפה העין תשב?','<p>בחרו מקום על המשטח. אחר כך עוצרים את המכחול שלוש פעמים: קו, צבע וברק. ככל שעוצרים קרוב יותר למרכז הזוהר, העין חדה יותר.</p><p><b>'+hx(label||'נקודת אמנות')+'</b></p>');
    const spots=[{x:.27,y:.5,name:'שקט'},{x:.5,y:.42,name:'באמצע'},{x:.73,y:.52,name:'אמיץ'}];
    const layers=[{name:'קו מתאר',speed:1.0,zone:.30},{name:'צבע',speed:1.45,zone:.24},{name:'ברק',speed:1.95,zone:.18}];
    const F=fx(); let choice=1, phase='pick', li=0, u=0, dir=1, results=[], last=now(), raf=0, closed=false;
    const S=size, eyeW=S*.36, eyeH=S*.2;
    function anchor(){ return {x:spots[choice].x*S,y:spots[choice].y*S}; }
    function draw(){
      const t=now(), dt=Math.min(.05,t-last); last=t;
      const g=ctx.createLinearGradient(0,0,S,S); g.addColorStop(0,'#2a2f4f'); g.addColorStop(1,'#141833'); ctx.fillStyle=g; ctx.fillRect(0,0,S,S);
      ctx.globalAlpha=.25; ctx.strokeStyle='#8a93c4'; ctx.lineWidth=2; for(let y=28;y<S;y+=34){ ctx.beginPath(); ctx.moveTo(14,y); ctx.bezierCurveTo(S*.3,y+10,S*.6,y-8,S-14,y+6); ctx.stroke(); } ctx.globalAlpha=1;
      if(phase==='pick'){
        spots.forEach((s,i)=>{ const x=s.x*S,y=s.y*S, on=i===choice, pulse=on?1+Math.sin(t*6)*.06:1;
          ctx.beginPath(); ctx.arc(x,y,S*.085*pulse,0,Math.PI*2); ctx.fillStyle=on?'rgba(255,79,163,.35)':'rgba(255,255,255,.07)'; ctx.fill();
          ctx.lineWidth=on?4:2; ctx.strokeStyle=on?'#ff4fa3':'#9aa3d6'; ctx.stroke();
          ctx.fillStyle='#fff'; ctx.font='700 15px "Heebo",sans-serif'; ctx.textAlign='center'; ctx.fillText(s.name,x,y+S*.085+22); });
      } else {
        const a=anchor();
        // painted layers so far
        ctx.save(); ctx.translate(a.x,a.y); ctx.rotate(-.1);
        const q=i=>results[i]?results[i].score/100:0;
        ctx.setLineDash([6,8]); ctx.lineWidth=2; ctx.strokeStyle='rgba(200,206,240,.35)'; ctx.beginPath(); ctx.ellipse(0,0,eyeW/2,eyeH/2,0,0,Math.PI*2); ctx.stroke(); ctx.setLineDash([]);
        if(results[0]){ const wob=(1-q(0))*6; ctx.lineWidth=7; ctx.strokeStyle='#ff4fa3'; ctx.beginPath();
          for(let k=0;k<=48;k++){ const an=k/48*Math.PI*2, r=1+Math.sin(an*5)*wob/eyeW; const x=Math.cos(an)*eyeW/2*r, y=Math.sin(an)*eyeH/2*r; k?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.closePath(); ctx.stroke(); }
        if(results[1]){ ctx.beginPath(); ctx.ellipse(0,0,eyeW/2-4,eyeH/2-4,0,0,Math.PI*2); ctx.fillStyle='rgba(245,232,208,'+(.55+q(1)*.4)+')'; ctx.fill();
          ctx.beginPath(); ctx.arc(0,0,eyeH*.36,0,Math.PI*2); ctx.fillStyle='#3ad2c6'; ctx.fill(); ctx.beginPath(); ctx.arc(0,0,eyeH*.18,0,Math.PI*2); ctx.fillStyle='#120d0b'; ctx.fill(); }
        if(results[2]){ ctx.beginPath(); ctx.arc(-eyeH*.12,-eyeH*.12,eyeH*(.05+q(2)*.06),0,Math.PI*2); ctx.fillStyle='#fff'; ctx.shadowColor='#fff'; ctx.shadowBlur=12*q(2); ctx.fill(); ctx.shadowBlur=0; }
        ctx.restore();
        if(phase==='run'){
          // timing track under the eye
          const L=layers[li], trackW=S*.78, x0=(S-trackW)/2, ty=a.y+eyeH/2+S*.13, zone=trackW*L.zone;
          u+=dir*dt*L.speed; if(u>=1){ u=1; dir=-1; STING.tick(); } if(u<=0){ u=0; dir=1; STING.tick(); }
          const pos=x0+trackW*(.5-.5*Math.cos(u*Math.PI)); // eased ping-pong: fast in the middle, slows at the ends
          ctx.fillStyle='rgba(6,10,36,.8)'; ctx.fillRect(x0,ty-9,trackW,18);
          const gz=ctx.createLinearGradient(S/2-zone/2,0,S/2+zone/2,0); gz.addColorStop(0,'rgba(110,231,255,0)'); gz.addColorStop(.5,'rgba(255,209,102,.95)'); gz.addColorStop(1,'rgba(110,231,255,0)');
          ctx.fillStyle=gz; ctx.fillRect(S/2-zone/2,ty-9,zone,18); ctx.strokeStyle='#e8ebf4'; ctx.lineWidth=2; ctx.strokeRect(x0,ty-9,trackW,18);
          ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(pos,ty-14); ctx.lineTo(pos-8,ty-26); ctx.lineTo(pos+8,ty-26); ctx.closePath(); ctx.fill(); ctx.fillRect(pos-2,ty-12,4,24);
          ctx.fillStyle='#d7dcf0'; ctx.font='700 15px "Heebo",sans-serif'; ctx.textAlign='center'; ctx.fillText('שכבה '+(li+1)+'/3 · '+L.name,S/2,ty+34);
          MG.eyeState={pos,zone,trackW};
        }
      }
      drawFx(F,ctx,dt);
      if(!closed) raf=requestAnimationFrame(draw);
    }
    function finish(good){ if(closed) return; closed=true; cancelAnimationFrame(raf); mgClose(); onDone&&onDone(!!good); }
    function stopLayer(){
      if(phase!=='run'||!MG.eyeState) return;
      const {pos,zone}=MG.eyeState, r=rateFor(Math.abs(pos-S/2),zone); results.push(r);
      const a=anchor(); burst(F,a.x,a.y,r.color,r.key==='perfect'?36:r.key==='miss'?8:20); pop(F,a.x,a.y-eyeH*.7,r.he,r.color,S); STING.rate(r.key);
      if(r.key==='perfect') mgShake(cv);
      li++; u=0; dir=1;
      if(li>=layers.length){
        phase='done'; const avg=Math.round(results.reduce((s,x)=>s+x.score,0)/results.length), rank=rankOf(avg);
        $id('canvas-title').textContent=rank==='S'||rank==='A'?'👁️ העין מסתכלת בחזרה':'👁️ העין קצת עקומה. זה גם משהו.';
        $id('canvas-desc').innerHTML='<p>דירוג: <b style="color:#ffd166;font-size:1.3em">'+rank+'</b> · '+results.map(x=>x.he).join(' · ')+'</p>';
        setTimeout(()=>{ if(!closed) STING.jingle(); },350);
        MG.active={key:()=>finish(avg>=58)};
        mgActions([{t:'להשאיר אותה שם',primary:true,fn:()=>finish(avg>=58)}]);
      }
    }
    function start(){
      phase='run'; li=0; results=[]; u=0; dir=1;
      $id('canvas-title').textContent='👁️ עצרו את המכחול';
      $id('canvas-desc').innerHTML='<p>לחצו "עצור" (או רווח) כשהסמן במרכז הזוהר. שלוש פעמים, וכל פעם קצת יותר מהר.</p>';
      MG.active={key:stopLayer};
      mgActions([{t:'🖌️ עצור',primary:true,fn:stopLayer},{t:'דלג והדבק',fn:()=>finish(false)}]);
    }
    cv.onpointerdown=e=>{
      if(phase==='run'){ stopLayer(); return; }
      if(phase!=='pick') return;
      const r=cv.getBoundingClientRect(), x=(e.clientX-r.left)*(S/r.width), y=(e.clientY-r.top)*(S/r.height);
      let best=0,bd=1e9; spots.forEach((s,i)=>{ const d=Math.hypot(x-s.x*S,y-s.y*S); if(d<bd){ bd=d; best=i; } }); choice=best; try{ SFX.click(); }catch(_){}
    };
    MG.active={key:start};
    mgActions([{t:'כאן — ממשיכים',primary:true,fn:start},{t:'דלג והדבק',fn:()=>finish(false)}]);
    draw();
  }

  /* --- mirror: three beams, the sweet spot moves and shrinks each round --- */
  function mirrorGame(label,onDone){
    const {cv,ctx,size}=mgOpen('🪞 יישור המראה','<p>האור נע על המראה. עצרו אותו על הנקודה הבוהקת, שלוש פעמים. הנקודה זזה ומצטמצמת בכל סיבוב.</p><p><b>'+hx(label||'מראה')+'</b></p>');
    const S=size, F=fx(); const rounds=[{speed:.85,zone:.22,c:.5},{speed:1.2,zone:.17,c:.34+Math.random()*.32},{speed:1.6,zone:.13,c:.28+Math.random()*.44}];
    let ri=0,u=0,dir=1,results=[],last=now(),raf=0,closed=false,phase='run',beam=0;
    const fx0=S*.12,fw=S*.76,fy=S*.3,fh=S*.4;
    function draw(){
      const t=now(),dt=Math.min(.05,t-last); last=t;
      const g=ctx.createLinearGradient(0,0,0,S); g.addColorStop(0,'#1b2150'); g.addColorStop(1,'#0c1030'); ctx.fillStyle=g; ctx.fillRect(0,0,S,S);
      // sun
      ctx.beginPath(); ctx.arc(S*.14,S*.12,S*.05,0,Math.PI*2); ctx.fillStyle='#ffd166'; ctx.shadowColor='#ffd166'; ctx.shadowBlur=24; ctx.fill(); ctx.shadowBlur=0;
      // mirror glass + shimmer
      const gl=ctx.createLinearGradient(fx0,fy,fx0+fw,fy+fh); gl.addColorStop(0,'#5b6fb8'); gl.addColorStop(.5,'#b9c6f2'); gl.addColorStop(1,'#4a5aa0'); ctx.fillStyle=gl; ctx.fillRect(fx0,fy,fw,fh);
      ctx.save(); ctx.beginPath(); ctx.rect(fx0,fy,fw,fh); ctx.clip(); ctx.globalAlpha=.25; ctx.fillStyle='#fff'; const sh=((t*.35)%1.6-.3)*fw; ctx.beginPath(); ctx.moveTo(fx0+sh,fy); ctx.lineTo(fx0+sh+40,fy); ctx.lineTo(fx0+sh-20,fy+fh); ctx.lineTo(fx0+sh-60,fy+fh); ctx.fill(); ctx.restore(); ctx.globalAlpha=1;
      ctx.strokeStyle='#c99a4b'; ctx.lineWidth=6; ctx.strokeRect(fx0,fy,fw,fh); ctx.strokeStyle='#8a6428'; ctx.lineWidth=2; ctx.strokeRect(fx0+5,fy+5,fw-10,fh-10);
      // reflected beams already landed
      results.forEach((r,i)=>{ if(r.key==='miss') return; const x=fx0+fw*r.at; ctx.strokeStyle=r.color; ctx.globalAlpha=.85; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(S*.14,S*.12); ctx.lineTo(x,fy+fh/2); ctx.lineTo(S*(.2+i*.3),S*.95); ctx.stroke(); ctx.globalAlpha=1; });
      if(beam>0){ beam-=dt; }
      if(phase==='run'){
        const R=rounds[ri]; u+=dir*dt*R.speed; if(u>=1){u=1;dir=-1;STING.tick();} if(u<=0){u=0;dir=1;STING.tick();}
        const at=.5-.5*Math.cos(u*Math.PI), zx=fx0+fw*R.c, zw=fw*R.zone;
        const gz=ctx.createRadialGradient(zx,fy+fh/2,2,zx,fy+fh/2,zw*.7); gz.addColorStop(0,'rgba(255,240,180,.95)'); gz.addColorStop(1,'rgba(255,240,180,0)'); ctx.fillStyle=gz; ctx.fillRect(zx-zw,fy,zw*2,fh);
        ctx.strokeStyle='rgba(255,209,102,.9)'; ctx.setLineDash([5,5]); ctx.lineWidth=2; ctx.strokeRect(zx-zw/2,fy+6,zw,fh-12); ctx.setLineDash([]);
        const x=fx0+fw*at; ctx.fillStyle='#fff'; ctx.shadowColor='#fff'; ctx.shadowBlur=16; ctx.beginPath(); ctx.arc(x,fy+fh/2,9,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
        ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(S*.14,S*.12); ctx.lineTo(x,fy+fh/2); ctx.stroke();
        ctx.fillStyle='#d7dcf0'; ctx.font='700 15px "Heebo",sans-serif'; ctx.textAlign='center'; ctx.fillText('קרן '+(ri+1)+'/3',S/2,fy+fh+30);
        MG.mirState={at,zx,zw,x};
      }
      drawFx(F,ctx,dt);
      if(!closed) raf=requestAnimationFrame(draw);
    }
    function finish(good){ if(closed) return; closed=true; cancelAnimationFrame(raf); mgClose(); onDone&&onDone(!!good); }
    function stopBeam(){
      if(phase!=='run'||!MG.mirState) return;
      const {at,zx,zw,x}=MG.mirState, r=Object.assign({},rateFor(Math.abs(x-zx),zw),{at});
      results.push(r); burst(F,x,fy+fh/2,r.color,r.key==='perfect'?34:r.key==='miss'?6:18); pop(F,x,fy-14,r.he,r.color,S); STING.rate(r.key); if(r.key==='perfect') mgShake(cv);
      ri++; u=0; dir=1;
      if(ri>=rounds.length){
        phase='done'; const hits=results.filter(x=>x.key!=='miss').length, avg=Math.round(results.reduce((s,x)=>s+x.score,0)/results.length), rank=rankOf(avg);
        $id('canvas-title').textContent=hits>=2?'🪞 העיר רואה את עצמה':'🪞 קצת עקום. עדיין משקף.';
        $id('canvas-desc').innerHTML='<p>דירוג: <b style="color:#ffd166;font-size:1.3em">'+rank+'</b> · '+hits+'/3 קרניים פגעו</p>';
        setTimeout(()=>{ if(!closed) STING.jingle(); },350);
        MG.active={key:()=>finish(hits>=2)};
        mgActions([{t:hits>=2?'✨ הצב':'הצב בכל זאת',primary:true,fn:()=>finish(hits>=2)}]);
      }
    }
    cv.onpointerdown=()=>stopBeam();
    MG.active={key:stopBeam};
    mgActions([{t:'🛑 עצור',primary:true,fn:stopBeam},{t:'לדלג',fn:()=>finish(false)}]);
    draw();
  }

  /* ================= install (after every older patch has hooked in) ================= */
  function install(){
    if(window.__LM_FF7_32__) return; window.__LM_FF7_32__=true;
    // combat motion + camera
    if(typeof queueCombatMotion23==='function'){ queueCombatMotion23=queueMotion; }
    if(typeof updateCombatMotion23==='function'){ updateCombatMotion23=stepMotion; }
    if(typeof W3!=='undefined'&&typeof W3.animateCombat3D==='function'){
      const rawAnim=W3.animateCombat3D;
      W3.animateCombat3D=function(dt){ const r=rawAnim.apply(this,arguments); try{ battleLife(dt); directCamera(dt); }catch(e){} return r; };
    }
    // enemy run-in, timed to land with the existing strike delay
    if(typeof foeTurn==='function'){
      const rawFoe=foeTurn;
      foeTurn=function(f){
        try{
          if(f&&f.alive&&!(f.stunned>0)&&!(f.sleep>0)&&f._mesh&&!CB.ended){
            const target=CB.allies.filter(a=>a.alive).map(a=>CB3.allyMeshes[a.id]).find(Boolean);
            const strikeAt=(G.settings.reduceMotion?300:700*(typeof battlePace==='function'?battlePace():1))/1000;
            if(target&&!window.LM50M) queueMotion(f._mesh,'foeAttack',target,{lead:Math.max(0,strikeAt-.36)});
          }
        }catch(e){}
        return rawFoe.apply(this,arguments);
      };
    }
    // limit gauge
    if(typeof renderCombat==='function'){
      const rawRender=renderCombat;
      renderCombat=function(){ try{ trackLimit(); }catch(e){} const r=rawRender.apply(this,arguments); try{ decorateCards(); if(CB.activeAlly&&CB.phase==='choice') addLimitButton(CB.activeAlly); }catch(e){} return r; };
    }
    if(typeof showCommands==='function'){
      const rawCmd=window.showCommands||showCommands;
      window.showCommands=function(id){ const r=rawCmd.apply(this,arguments); try{ addLimitButton(id); }catch(e){} return r; };
    }
    if(typeof useMoment==='function'){
      const rawMoment=useMoment;
      useMoment=function(id){
        if(reduced()||!inCombat()||typeof MOMENTS==='undefined'||!MOMENTS[id]||momentOf(id)<100||CB._ff7LimitBusy) return rawMoment.apply(this,arguments);
        CB._ff7LimitBusy=true; const epoch=CB.epoch;
        lockInput(true); CB.phase='action'; const scr=$id('combat-screen'); if(scr) scr.dataset.phase='action';
        limitBanner(MOMENTS[id].name); STING.limit();
        const hero=CB3.allyMeshes[id]; if(hero){ queueMotion(hero,'limit'); focusOn(hero.position.clone().setY(1.6),.55,1.2); }
        setTimeout(()=>{
          CB._ff7LimitBusy=false;
          if(CB.epoch!==epoch||CB.ended) return;
          const foe=(CB3.foeMeshes||[]).find(m=>m.visible); if(foe){ focusOn(foe.position.clone().setY(1.2),.5,.9); shake(1.1); }
          CB.phase='choice'; lockInput(false); rawMoment.call(this,id);
        },1150);
      };
    }
    // battle start swirl + victory poses
    if(typeof window.battle==='function'){
      const rawBattle=window.battle;
      window.battle=function(){ try{ battleSwirl(); }catch(e){} return rawBattle.apply(this,arguments); };
    }
    if(typeof victory==='function'){
      const rawVictory=victory;
      victory=function(){
        const before=CB._resultShown; const r=rawVictory.apply(this,arguments);
        try{ if(!before&&CB._resultShown&&!(CB.boss&&CB.boss.final)&&!reduced()){ DIR.mode='victory'; DIR.vt0=now(); CB.allies.forEach(a=>{ if(a.alive) queueMotion(CB3.allyMeshes[a.id],'victory'); }); } }catch(e){}
        return r;
      };
    }
    // field
    if(typeof lmIdleLife==='function'){
      const rawLife=lmIdleLife;
      lmIdleLife=function(dt){ const r=rawLife.apply(this,arguments); try{ fieldLife(dt); }catch(e){} return r; };
    }
    if(typeof window.enterScene==='function'){
      const rawEnter=window.enterScene;
      window.enterScene=function(id){
        const r=rawEnter.apply(this,arguments);
        try{ if(G&&G.started&&G.scene&&G.scene!==lastScene){ if(!document.body.classList.contains('lm-cinematic-active')) locationCard(G.scene); lastScene=G.scene; } }catch(e){}
        return r;
      };
    }
    // mini-games
    window.placeEye=function(label,spotId){
      try{ if(!G.inv.eye_stickers||G.inv.eye_stickers<=0){ G.inv.eye_stickers=1; if(typeof toast==='function') toast('👁️','מצאת מדבקת עין מקופלת בכיס. ברור שזה יערה.'); } }catch(e){}
      if(G.settings&&G.settings.skipMinigames){ return finishEye(label,false,spotId); }
      const paint=window.LM55A&&typeof MiniGame!=='undefined'&&MiniGame.eye||eyeGame; paint(label,good=>finishEye(label,good,spotId));
    };
    if(typeof MiniGame!=='undefined') try{ MiniGame.mirror=mirrorGame; }catch(e){}
  }
  window.LM_FF7={install,eyeGame,mirrorGame,DIR,STING};
  function later(){ setTimeout(install,0); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();

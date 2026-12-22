
/* 0.35 — the opening is now an in-engine animated cinematic (letterbox, scripted camera,
   Uri walking to the wall, Ron and the cats, the first line on the wall), replacing the slide
   cards. Tap = next shot, "דלג" = skip. Falls back to the slides if the 3D alley isn't ready.
   Also: battle top bar shows turn icons instead of bare numbers and a readable understanding meter. */
(function(){
  'use strict';
  const $id=id=>document.getElementById(id);
  const reduced=()=>{ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const L3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  /* ================= battle top bar ================= */
  function charIcon(id){ try{ return (CHARS[id]&&CHARS[id].face)||'🙂'; }catch(e){ return '🙂'; } }
  // legacy 2D effects (bursts, projectiles, numbers) anchor to the hidden cards at the top of
  // the screen in 3D combat; re-anchor them to the 3D fighters
  function installAnchors(){
    if(typeof window.centerIn!=='function') return;
    const raw=window.centerIn, v=new THREE.Vector3();
    window.centerIn=function(elm,sr){
      try{
        if(elm&&sr&&typeof W3!=='undefined'&&W3.mode==='combat'&&typeof CB3!=='undefined'&&elm.closest){
          const fc=elm.closest('.enemy-card'), al=elm.closest('.ally-card');
          const mesh=fc?CB3.foeMeshes&&CB3.foeMeshes[+fc.dataset.i]:al?CB3.allyMeshes&&CB3.allyMeshes[al.dataset.aid]:null;
          if(mesh){
            mesh.getWorldPosition(v); v.y+=1.3; v.project(W3.camera);
            const r=W3.renderer.domElement.getBoundingClientRect();
            return {x:r.left+(v.x+1)/2*r.width-sr.left, y:r.top+(1-v.y)/2*r.height-sr.top, w:90, h:110};
          }
        }
      }catch(e){}
      return raw.apply(this,arguments);
    };
  }
  function installBattleBar(){
    installAnchors();
    if(typeof window.renderTurnQueue==='function'){
      window.renderTurnQueue=function(){
        const bar=$id('turn-queue'); if(!bar||typeof CB==='undefined') return;
        const up=(CB.turnOrder||[]).slice(CB.turnIdx).filter(u=>u.type==='ally'?CB.allies.some(a=>a.id===u.id&&a.alive):CB.foes[u.i]&&CB.foes[u.i].alive);
        bar.innerHTML=up.slice(0,5).map((u,i)=>{
          const ally=u.type==='ally', name=ally?CHARS[u.id].name:CB.foes[u.i].name, ic=ally?charIcon(u.id):(CB.foes[u.i].icon||'👾');
          return '<span class="tq-item lm35-tq '+(ally?'ally':'foe')+(i===0?' now':'')+'" title="'+esc(name)+'" aria-label="'+esc((i===0?'עכשיו: ':'')+name)+'">'+esc(ic)+'</span>';
        }).join('');
      };
    }
    if(typeof window.battleBeat==='function'){
      const raw=window.battleBeat;
      // one short line: the action name or the enemy's intent; nothing for "whose turn" / "result"
      window.battleBeat=function(title,detail,kind){
        if(kind==='choice'||kind==='result') return raw.call(this,'','',kind);
        if(kind==='enemy') return raw.call(this,detail||title,'',kind);
        // an enemy move already starts with its name: 'Sid · Sid raises the roller' -> 'Sid raises the roller'
        const m=String(title||'').match(/^(.+?) · (.+)$/); if(m&&m[2].indexOf(m[1])===0) title=m[2];
        return raw.call(this,title,'',kind);
      };
    }
    if(typeof window.renderCombat==='function'){
      const rc=window.renderCombat;
      window.renderCombat=function(){
        const r=rc.apply(this,arguments);
        try{
          const ex=$id('boss-extra');
          if(ex&&ex.querySelector('.meter.und')&&typeof CB!=='undefined'){
            const v=Math.round(clamp(CB.understanding||0,0,100));
            ex.innerHTML='<div class="lm35-und"><span class="lbl">🔮 הבנה</span><span class="bar"><i style="width:'+v+'%"></i></span><span class="pct">'+v+'%</span></div>';
          }
        }catch(e){}
        return r;
      };
    }
  }

  /* ================= audio (soft, obeys SFX setting) ================= */
  let AC=null;
  function ac(){ try{ if(!G||!G.settings||G.settings.sfx===false) return null; if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==='suspended') AC.resume().catch(()=>{}); return AC; }catch(e){ return null; } }
  function pad(freqs,dur,vol){
    const c=ac(); if(!c) return; const t=c.currentTime;
    freqs.forEach((f,i)=>{ const o=c.createOscillator(),g=c.createGain(); o.type=i?'sine':'triangle'; o.frequency.value=f;
      g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol||.025,t+1.2); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t+dur+.05); });
  }
  function chime(f,when){ const c=ac(); if(!c) return; const t=c.currentTime+(when||0); const o=c.createOscillator(),g=c.createGain(); o.type='sine'; o.frequency.value=f;
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.05,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+1.4); o.connect(g).connect(c.destination); o.start(t); o.stop(t+1.5); }
  function spray(d){ const c=ac(); if(!c) return; const t=c.currentTime; const len=Math.floor(c.sampleRate*d); const b=c.createBuffer(1,len,c.sampleRate); const ch=b.getChannelData(0);
    for(let i=0;i<len;i++) ch[i]=(Math.random()*2-1)*(1-i/len*.3); const s=c.createBufferSource(); s.buffer=b; const f=c.createBiquadFilter(); f.type='highpass'; f.frequency.value=2600;
    const g=c.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.03,t+.08); g.gain.exponentialRampToValueAtTime(.0001,t+d); s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t+d); }

  /* ================= opening ================= */
  const BEATS=[
    {who:'ירושלים, לילה', text:'הרחוב כמעט ריק. פחים בשורה, ארונות חשמל מזמזמים, והקירות נראים כאילו ביקשו מהם לא למשוך תשומת לב.', dur:7},
    {who:'אורי', text:'מדבקה אחת בכיס, מברשת ביד. לא יצירת מופת, לא הצהרה גדולה. רק סימן קטן שאומר: הייתי כאן.', dur:7},
    {who:'רון', text:'“זה כנראה לא מאושר,” הוא אומר עם חיוך עייף. “אבל גם העיר הזאת לא בדיוק מאושרת בעצמה.”', dur:6.5},
    {who:'פיץ וניקס', text:'פיץ מפיל משהו שלא היה צריך ליפול. ניקס מסתכלת על כולם כאילו כבר קראה את הסוף.', dur:6},
    {who:'הקו הראשון', text:'הקו הראשון יוצא קצת עקום. השני כבר פחות. ואז, לרגע קצר, הקיר האפור מחזיר מבט.', dur:11.5}
  ];
  const WALL_Z=-6.6, URI_STOP=[0,0,-4.7], URI_FROM=[0,0,9];
  let OP=null;

  function mat(c,e){ return new THREE.MeshStandardMaterial({color:c,roughness:.85,emissive:e||0x000000}); }
  function buildProps(){
    const g=new THREE.Group(); g.name='lm35-props';
    // the grey wall (sits in front of the old beacon, which is hidden during the shot)
    const wall=new THREE.Mesh(new THREE.BoxGeometry(7.2,3.8,.4),mat(0x5f6168)); wall.position.set(0,1.9,WALL_Z); g.add(wall);
    const cap=new THREE.Mesh(new THREE.BoxGeometry(7.5,.18,.6),mat(0x6d6f75)); cap.position.set(0,3.85,WALL_Z); g.add(cap);
    // a crooked first line: segments that "draw" in
    const pink=new THREE.MeshBasicMaterial({color:0xff4fa3});
    const pts=[[-1.9,1.25],[-1.1,1.65],[-.4,1.4],[.35,1.9],[1.05,1.6],[1.85,2.05]];
    const segs=[];
    for(let i=0;i<pts.length-1;i++){
      const a=pts[i],b=pts[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const geo=new THREE.BoxGeometry(1,.13,.04); geo.translate(.5,0,0);
      const m=new THREE.Mesh(geo,pink); m.position.set(a[0],a[1],WALL_Z+.23); m.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0]);
      m.userData.len=len+.04; m.scale.x=.001; m.visible=false; g.add(m); segs.push(m);
    }
    // the wall "looks back": two eyes that open
    const eyeMat=new THREE.MeshBasicMaterial({color:0xffe3f1,transparent:true,opacity:0});
    const eyes=[-.75,.75].map(x=>{ const e=new THREE.Mesh(new THREE.CircleGeometry(.26,24),eyeMat); e.position.set(x,2.75,WALL_Z+.22); e.scale.y=.05; g.add(e); return e; });
    const glow=new THREE.PointLight(0xff4fa3,0,9); glow.position.set(0,2,WALL_Z+1.2); g.add(glow);
    // a can that Fitz knocks over
    const can=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.3,12),mat(0xd9d9e0,0x221a10)); can.position.set(2.15,1.05,-4.55); g.add(can);
    const crate=new THREE.Mesh(new THREE.BoxGeometry(.8,.8,.8),mat(0x6a4a2e)); crate.position.set(2.2,.4,-4.75); g.add(crate);
    // paint particles
    const N=70, pos=new Float32Array(N*3), vel=[];
    for(let i=0;i<N;i++){ pos[i*3+1]=-50; vel.push([0,0,0,0]); }
    const pg=new THREE.BufferGeometry(); pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const pm=new THREE.PointsMaterial({color:0xff7cc0,size:.09,transparent:true,opacity:.95,depthWrite:false});
    const parts=new THREE.Points(pg,pm); parts.frustumCulled=false; g.add(parts);
    // actors
    const spec=k=>(typeof CHAR_SPECS!=='undefined'&&CHAR_SPECS[k])||{};
    const ron=buildChar(spec('dan')); ron.position.set(-2.35,0,-4.15); ron.rotation.y=Math.atan2(0- -2.35,-4.7- -4.15)*-1; g.add(ron);
    ron.rotation.y=Math.PI*.62;
    const fitz=buildChar(spec('pablo')); fitz.scale.setScalar(.85); fitz.position.set(2.2,.8,-4.75); fitz.rotation.y=Math.PI*.15; g.add(fitz);
    const nyx=buildChar(spec('latifa')); nyx.scale.setScalar(.85); nyx.position.set(3.1,0,-3.5); nyx.rotation.y=-Math.PI*.3; g.add(nyx);
    return {g,segs,pts,eyes,eyeMat,glow,can,parts,pos,vel,N,ron,fitz,nyx,canV:[0,0,0],canFell:false};
  }

  function overlay(){
    const o=document.createElement('div'); o.id='lm35-op'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','פתיחה');
    o.innerHTML='<div class="vig"></div><div class="flash"></div><div class="bar t"></div><div class="bar b"></div>'+
      '<div class="loc"><span>ירושלים · 23:47</span><b>סמטת הציורים</b></div>'+
      '<div class="ttl"><b>לא מאושר</b><span>מכאן מתחיל הסיפור</span></div>'+
      '<div class="sub"><div class="who"></div><div class="txt"></div></div>'+
      '<div class="fade"></div>';
    document.body.appendChild(o); return o;
  }

  function setSub(i){
    const o=OP.o, b=BEATS[i], sub=o.querySelector('.sub');
    sub.classList.remove('on');
    clearInterval(OP.typer);
    setTimeout(()=>{ if(!OP) return; sub.querySelector('.who').textContent=b.who; const t=sub.querySelector('.txt'); t.textContent=''; sub.classList.add('on');
      let n=0; const s=b.text; if(!OP||!t.isConnected) return; OP.typer=setInterval(()=>{ if(!OP) return; n+=2; t.textContent=s.slice(0,n); if(n>=s.length) clearInterval(OP.typer); },28); },OP.shot===0&&OP.t<.1?600:200);
  }

  function partsEmit(P,at,n){
    for(let k=0;k<n;k++){ const i=(P.pi=(P.pi||0)+1)%P.N; P.pos[i*3]=at[0]; P.pos[i*3+1]=at[1]; P.pos[i*3+2]=at[2];
      P.vel[i]=[(Math.random()-.5)*1.6,Math.random()*1.4+.2,Math.random()*1.2+.2,.9+Math.random()*.6]; }
  }
  function partsStep(P,dt){
    for(let i=0;i<P.N;i++){ const v=P.vel[i]; if(v[3]<=0){ P.pos[i*3+1]=-50; continue; } v[3]-=dt; v[1]-=3.2*dt;
      P.pos[i*3]+=v[0]*dt; P.pos[i*3+1]+=v[1]*dt; P.pos[i*3+2]+=v[2]*dt; if(P.pos[i*3+1]<.02){ P.pos[i*3+1]=.02; v[0]*=.3; v[2]*=.3; v[1]=0; } }
    P.parts.geometry.attributes.position.needsUpdate=true;
  }
  function breathe(m,t,k){ const p=m&&m.userData&&m.userData.parts; if(!p) return; p.torso.scale.y=1+Math.sin(t*1.8+k)*.03; p.head.rotation.y=Math.sin(t*.6+k)*.18; }

  // per-shot camera + action. u = shot progress 0..1, t = seconds into the shot
  const SHOTS=[
    function(u,t,P,dt){ // crane down over the night city
      const e=ease(u); OP.eye=L3([-30,34,46],[-5,6.5,15],e); OP.look=L3([0,0,0],[0,1.4,-3],e);
      if(t>1.2) OP.o.querySelector('.loc').classList.add('on');
      setUri(URI_FROM,Math.PI);
    },
    function(u,t,P,dt){ // Uri walks to the wall
      OP.o.querySelector('.loc').classList.remove('on');
      const w=clamp(u/.85,0,1), p=L3(URI_FROM,URI_STOP,ease(w)); setUri(p,Math.PI);
      const off=L3([3.0,1.5,-4.8],[1.5,2.4,5.0],ease(u));
      OP.eye=[p[0]+off[0],off[1],p[2]+off[2]]; OP.look=[p[0],1.25,p[2]-1.5*u];
    },
    function(u,t,P,dt){ // Ron leaning, smiling
      setUri(URI_STOP,Math.PI);
      OP.eye=L3([-.4,1.7,-.5],[-1.0,1.55,-1.3],ease(u)); OP.look=[-2.35,1.2,-4.15];
      const p=P.ron.userData.parts; if(p){ p.torso.rotation.z=.12; p.head.rotation.z=Math.sin(t*1.2)*.08-.06; p.armR.rotation.x=-.4; }
    },
    function(u,t,P,dt){ // the cats; Fitz knocks the can off the crate
      setUri(URI_STOP,Math.PI);
      const a=lerp(-.25,.4,ease(u)); OP.eye=[2.6+Math.sin(a)*4.4,1.35,-4.2+Math.cos(a)*4.4]; OP.look=[2.6,.95,-4.1];
      if(t>1.6&&!P.canFell){ P.canFell=true; P.canV=[.9,1.2,.5]; chime(330); }
      if(t>1.1&&t<1.6){ P.fitz.rotation.y=Math.PI*.15+Math.sin((t-1.1)*12)*.25; }
      if(P.canFell){ const c=P.can; P.canV[1]-=9*dt; c.position.x+=P.canV[0]*dt; c.position.y+=P.canV[1]*dt; c.position.z+=P.canV[2]*dt; c.rotation.z-=4*dt;
        if(c.position.y<.11){ c.position.y=.11; P.canV[1]=Math.abs(P.canV[1])>1?-P.canV[1]*.35:0; P.canV[0]*=.7; P.canV[2]*=.7; c.rotation.z=-Math.PI/2; } }
      P.nyx.rotation.y=lerp(P.nyx.rotation.y,Math.atan2(OP.eye[0]-P.nyx.position.x,OP.eye[2]-P.nyx.position.z),1-Math.exp(-2*dt));
    },
    function(u,t,P,dt){ // the first line; the wall looks back; pull back to the title
      setUri(URI_STOP,Math.PI);
      const draw=clamp((u-.05)/.5,0,1), total=P.segs.length;
      P.segs.forEach((m,i)=>{ const k=clamp(draw*total-i,0,1); m.visible=k>0; m.scale.x=Math.max(.001,k*m.userData.len); });
      const up=W3.player.userData.parts;
      if(draw>0&&draw<1){
        const seg=Math.min(total-1,Math.floor(draw*total)), m=P.segs[seg], k=draw*total-seg;
        const tip=[m.position.x+Math.cos(m.rotation.z)*m.userData.len*k, m.position.y+Math.sin(m.rotation.z)*m.userData.len*k, WALL_Z+.3];
        if(Math.random()<.8) partsEmit(P,tip,2);
        if(up){ up.armR.rotation.x=-2.3+Math.sin(t*9)*.25; up.armR.rotation.z=-.25+tip[0]*.08; }
        if(!OP.sprayOn){ OP.sprayOn=true; spray(3.6); }
      } else if(up){ up.armR.rotation.x=lerp(up.armR.rotation.x,draw>=1?-.3:-1.2,1-Math.exp(-4*dt)); }
      const look=clamp((u-.6)/.12,0,1);
      P.eyeMat.opacity=look; P.eyes.forEach(e=>{ e.scale.y=lerp(.05,1,ease(look)); });
      P.glow.intensity=look*2.2+Math.max(0,draw*.6);
      if(look>0&&!OP.flashed){ OP.flashed=true; const f=OP.o.querySelector('.flash'); f.classList.add('go'); if(window.LMAUDIO) LMAUDIO.jingle('magic'); else { chime(523,0); chime(659,.15); chime(784,.3); } try{ navigator.vibrate&&navigator.vibrate(30); }catch(e){} }
      if(u>.6){ OP.o.querySelector('.ttl').classList.add('on'); OP.o.querySelector('.sub').classList.remove('on'); }
      const back=ease(clamp((u-.55)/.45,0,1));
      OP.eye=L3([2.0,2.0,-.8],[0,4.6,7.5],back); OP.look=L3([-.1,1.7,WALL_Z],[0,2.2,WALL_Z],back);
    }
  ];
  function setUri(p,yaw){ const pl=W3.player; pl.position.set(p[0],p[1],p[2]); pl.rotation.y=yaw; if(W3.playerVel){ W3.playerVel.x=0; W3.playerVel.z=0; } W3.walkTarget=null; }

  function hideNear(){ (W3.interactables||[]).forEach(it=>{ if(it.group&&it.group.visible&&Math.hypot(it.x,it.z+5)<9){ it.group.visible=false; OP.hidden.push(it.group); } }); }
  function startShot(i){
    OP.shot=i; OP.t=0; setSub(i); if(window.LM50VOICE) LM50VOICE.say(i);
    if(window.LMAUDIO){ if(i===0){ LMAUDIO.play('title'); LMAUDIO.amb('alley'); } if(i===4) LMAUDIO.play('calm'); }
    else { if(i===0) pad([110,165,220],8,.02); if(i===2) pad([147,220],6,.018); if(i===4) pad([131,196,262,330],9,.022); }
  }
  function frame(dt){
    if(!OP||OP.ending) return;
    OP.t+=dt; OP.total+=dt;
    const b=BEATS[OP.shot]; const dur=Math.max(b.dur,window.LM50VOICE?LM50VOICE.len(OP.shot)+(OP.shot===4?5.5:1.1):0); const u=clamp(OP.t/dur,0,1);
    SHOTS[OP.shot](u,OP.t,OP.P,dt);
    hideNear();
    partsStep(OP.P,dt); breathe(OP.P.ron,OP.total,0); breathe(OP.P.fitz,OP.total,1.3); breathe(OP.P.nyx,OP.total,2.1);
    if(u>=1){ if(OP.shot<BEATS.length-1){ startShot(OP.shot+1); OP.snap=true; } else finish(); }
  }
  function applyCam(){
    if(!OP||!OP.eye) return;
    const c=W3.camera; const k=OP.snap?1:1-Math.exp(-6*OP.lastDt);
    OP.cam=OP.cam||OP.eye.slice(); OP.lk=OP.lk||OP.look.slice();
    for(let i=0;i<3;i++){ OP.cam[i]=lerp(OP.cam[i],OP.eye[i],k); OP.lk[i]=lerp(OP.lk[i],OP.look[i],k); }
    OP.snap=false; c.position.set(OP.cam[0],OP.cam[1],OP.cam[2]); c.lookAt(OP.lk[0],OP.lk[1],OP.lk[2]); c.updateMatrixWorld(true);
  }
  function next(){
    if(!OP||OP.ending) return;
    if(OP.shot<BEATS.length-1){ startShot(OP.shot+1); OP.snap=true; }
    else if(OP.t<BEATS[OP.shot].dur*.75) OP.t=BEATS[OP.shot].dur*.75;
    else finish();
  }
  function finish(){
    if(!OP||OP.ending) return; OP.ending=true; clearInterval(OP.typer);
    const o=OP.o, f=o.querySelector('.fade'); f.style.transition='opacity 1.4s ease'; f.style.opacity='1'; o.querySelector('.sub').classList.remove('on');
    setTimeout(cleanup,1500);
  }
  function cleanup(){
    if(!OP) return; const S=OP; OP=null;
    try{ S.P.g.parent&&S.P.g.parent.remove(S.P.g); S.P.g.traverse(n=>{ if(n.geometry) n.geometry.dispose(); }); }catch(e){}
    try{ S.hidden.forEach(n=>{ n.visible=true; }); }catch(e){}
    try{ const pl=W3.player; pl.position.copy(S.home.pos); pl.rotation.y=S.home.rot; const up=pl.userData.parts; if(up){ up.armR.rotation.set(0,0,0); } W3.camYaw=S.home.yaw; }catch(e){}
    document.removeEventListener('keydown',S.onKey,true);
    document.body.classList.remove('lm35-op','lm-cinematic-active');
    S.o.classList.remove('on'); S.o.style.transition='opacity .6s'; S.o.style.opacity='0'; S.o.style.pointerEvents='none';
    setTimeout(()=>S.o.remove(),650);
    try{ window.LMAUDIO&&LMAUDIO.play('town'); }catch(e){}
    try{ S.done&&S.done(); }catch(e){ console.error(e); }
  }

  function canAnimate(){
    return !reduced()&&typeof W3!=='undefined'&&W3.scene&&W3.camera&&W3.player&&W3.current==='alley'&&W3.mode==='explore'&&typeof buildChar==='function'&&typeof THREE!=='undefined';
  }
  function play(done,fallback){
    if(OP) return;
    if(!canAnimate()){ if(fallback) return fallback(done); return done&&done(); }
    const P=buildProps(); W3.scene.add(P.g);
    const hidden=[];
    (W3.interactables||[]).forEach(it=>{ if(it.group&&it.group.visible&&Math.hypot(it.x,it.z+5)<9){ it.group.visible=false; hidden.push(it.group); } });
    OP={o:overlay(),P,hidden,done,shot:0,t:0,total:0,lastDt:.016,snap:true,
      home:{pos:W3.player.position.clone(),rot:W3.player.rotation.y,yaw:W3.camYaw}};
    // 0.38: the opening is a film that must be watched — every key and tap is swallowed until it ends
    OP.onKey=e=>{ if(!OP) return; e.preventDefault(); e.stopPropagation(); };
    document.addEventListener('keydown',OP.onKey,true);
    document.body.classList.add('lm35-op','lm-cinematic-active');
    ['click','pointerdown','touchstart','dblclick','contextmenu'].forEach(ev=>OP.o.addEventListener(ev,e=>{ e.stopPropagation(); if(ev!=='touchstart'&&ev!=='pointerdown') e.preventDefault(); },{passive:false}));
    requestAnimationFrame(()=>{ if(!OP) return; OP.o.classList.add('on'); OP.o.querySelector('.fade').style.opacity='0'; });
    startShot(0); frame(0); applyCam();
  }

  function install(){
    if(window.__LM35__) return; window.__LM35__=true;
    if(typeof window.toast==='function'){ const tst=window.toast, held=[]; window.toast=function(){ if(OP){ held.push([this,arguments]); return; } return tst.apply(this,arguments); };
      setInterval(()=>{ if(!OP&&held.length){ const [t,a]=held.shift(); try{ tst.apply(t,a); }catch(e){} } },900); }
    try{ installBattleBar(); }catch(e){ console.warn('[lm35 battle bar]',e); }
    // camera: while the opening runs, it owns the camera
    if(typeof window.updateCamera==='function'){ const uc=window.updateCamera; window.updateCamera=function(dt){ if(OP) return; return uc.apply(this,arguments); }; }
    if(typeof window.renderWithPost==='function'){
      const rw=window.renderWithPost;
      window.renderWithPost=function(){ if(OP){ try{ const now=performance.now(); OP.lastDt=Math.min(.1,OP.prev?(now-OP.prev)/1000:.016); OP.prev=now; frame(OP.lastDt); applyCam(); }catch(e){ console.error('[lm35 opening]',e); finish(); } } return rw.apply(this,arguments); };
    }
    const slides=typeof window.playCinematicOpening==='function'?window.playCinematicOpening:null;
    window.playCinematicOpening=function(done){ return play(done,slides); };
    const prevPrologue=window.playPrologue;
    window.playPrologue=function(){
      try{ if(window.G) G.prologueSeen=true; }catch(e){}
      window.playCinematicOpening(function(){ if(typeof window.dlg==='function') window.dlg('d_opening'); else if(prevPrologue) prevPrologue(); });
    };
    window.LM35={play:(d)=>play(d||function(){},slides),skip:finish,next,state:()=>OP&&{shot:OP.shot,t:OP.t}};
  }
  const later=()=>setTimeout(install,0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();

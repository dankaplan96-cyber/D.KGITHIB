
/* 0.37 — enemies live in the open world instead of being a glowing point.
   - Every battle hotspot shows its real enemies standing there: the boss model for boss
     fights, the actual mob line-up for patrols and training fights.
   - Patrols wander around their post, notice you ("!"), chase you, and the battle starts
     when they reach you (only where the story allows that fight; otherwise they lose interest).
   - Bosses stand their ground, breathe, and turn to watch you as you approach.
   - The big grey wall from the opening now really stands in the alley, with Sid in front of it
     until he's beaten; after that the wall keeps Uri's pink line, and once the mural is painted
     its eyes glow.
   - New models for every regular enemy (rusty clicker, super-sweeper, maskling, gear hound,
     archive drone, grey fog, forms clerk, junior whitewasher, visibility censor), used both in
     the world and in battle (they used to be the same grey box). */
(function(){
  'use strict';
  const FW={list:[],t:0,graceUntil:0,wall:null};
  window.LM_FOES37=FW;
  const reduced=()=>{ try{ return (typeof LivingFX!=='undefined'&&LivingFX.reduced())||!!(G&&G.settings&&G.settings.reduceMotion); }catch(e){ return false; } };
  const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7},o||{}));
  const glow=c=>new THREE.MeshBasicMaterial({color:c});
  function bx(w,h,d,m){ return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); }
  function cy(rt,rb,h,m,s){ return new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,s||12),m); }
  function sp(r,m,s){ return new THREE.Mesh(new THREE.SphereGeometry(r,s||12,s?Math.max(6,s-2):10),m); }
  function eyes(g,y,z,dx,col,r){ const a=sp(r||.09,glow(col||0xff4040),8), b=a.clone(); a.position.set(-dx,y,z); b.position.set(dx,y,z); g.add(a,b); return [a,b]; }

  /* ================= regular enemy models ================= */
  const MODELS={
    rustling(){ const g=new THREE.Group(), rust=std(0x8a4b2a,{metalness:.5,roughness:.6});
      const body=bx(.9,.5,1.3,rust); body.position.y=.65; g.add(body);
      const head=bx(.55,.45,.5,std(0x6e3b22,{metalness:.5})); head.position.set(0,.85,.8); g.add(head); eyes(g,.92,1.06,.14,0xffd84a,.07);
      const legs=[]; for(let i=0;i<3;i++) for(const s of [-1,1]){ const l=bx(.08,.08,.75,std(0x3a2a20,{metalness:.6})); l.position.set(s*.55,.4,-.35+i*.35); l.rotation.set(0,0,s*.9); g.add(l); legs.push(l); }
      const key=cy(.05,.05,.5,std(0xc9a227,{metalness:.8})); key.rotation.z=Math.PI/2; key.position.set(0,.95,-.4); const bow=new THREE.Mesh(new THREE.TorusGeometry(.18,.05,6,12),std(0xc9a227,{metalness:.8})); bow.position.set(.4,.95,-.4); bow.rotation.y=Math.PI/2; g.add(key,bow);
      g.userData.f37=(t,m)=>{ legs.forEach((l,i)=>l.rotation.x=Math.sin(t*(m?16:4)+i)*.35); key.rotation.x=t*3; bow.rotation.x=t*3; body.position.y=.65+Math.abs(Math.sin(t*(m?16:3)))*.05; };
      return g; },
    sweeper(){ const g=new THREE.Group(), m=std(0x2f6b8a,{metalness:.3});
      const base=cy(.55,.65,.35,std(0x1f2a33),16); base.position.y=.25; g.add(base);
      const body=cy(.42,.5,1.2,m,14); body.position.y=1.0; g.add(body);
      const head=sp(.38,std(0xd8dde2,{metalness:.4})); head.position.y=1.85; g.add(head); const visor=bx(.5,.12,.2,glow(0x6ee7ff)); visor.position.set(0,1.88,.3); g.add(visor);
      const arm=cy(.05,.05,1.6,std(0x888888,{metalness:.6})); arm.position.set(.6,1.0,.25); arm.rotation.z=.3; g.add(arm);
      const broom=bx(.7,.35,.2,std(0xd9b44a)); broom.position.set(.85,.22,.3); g.add(broom);
      g.userData.f37=(t,mv)=>{ arm.rotation.z=.3+Math.sin(t*(mv?8:3))*.35; broom.position.x=.85+Math.sin(t*(mv?8:3))*.3; head.rotation.y=Math.sin(t*.9)*.5; };
      return g; },
    maskling(){ const g=new THREE.Group();
      const cloak=new THREE.Mesh(new THREE.ConeGeometry(.6,1.5,10,1,true),std(0x4a2a5a,{side:THREE.DoubleSide})); cloak.position.y=.95; g.add(cloak);
      const mask=new THREE.Mesh(new THREE.CircleGeometry(.42,20),std(0xf3ead6,{side:THREE.DoubleSide})); mask.position.set(0,1.75,.12); g.add(mask);
      const smile=new THREE.Mesh(new THREE.TorusGeometry(.17,.03,6,12,Math.PI),glow(0x222222)); smile.position.set(0,1.67,.14); smile.rotation.z=Math.PI; g.add(smile);
      eyes(g,1.85,.14,.13,0x111111,.06);
      const ribbons=[]; for(const s of [-1,1]){ const r=bx(.06,.6,.02,std(0xff4fa3)); r.position.set(s*.38,1.5,.05); g.add(r); ribbons.push(r); }
      g.userData.f37=(t)=>{ g.children.forEach(c=>{}); cloak.position.y=.95+Math.sin(t*2.4)*.08; mask.position.y=1.75+Math.sin(t*2.4)*.08; smile.position.y=1.67+Math.sin(t*2.4)*.08; mask.rotation.z=Math.sin(t*1.3)*.15; ribbons.forEach((r,i)=>r.rotation.z=Math.sin(t*4+i)*.4); };
      return g; },
    gearhound(){ const g=new THREE.Group(), m=std(0x6b6f76,{metalness:.7,roughness:.35});
      const body=bx(.7,.6,1.4,m); body.position.y=.8; g.add(body);
      const head=bx(.55,.5,.6,m); head.position.set(0,1.1,.9); g.add(head); eyes(g,1.18,1.21,.15,0xff3030,.07);
      const jaw=bx(.45,.12,.4,std(0x3a3d42,{metalness:.7})); jaw.position.set(0,.85,1.0); g.add(jaw);
      const gear=new THREE.Mesh(new THREE.TorusGeometry(.32,.09,6,10),std(0xc9a227,{metalness:.9})); gear.position.set(.38,.85,0); gear.rotation.y=Math.PI/2; g.add(gear);
      const legs=[[-.25,.5],[.25,.5],[-.25,-.5],[.25,-.5]].map(([x,z])=>{ const l=bx(.16,.55,.16,std(0x2a2c30,{metalness:.6})); l.position.set(x,.3,z); g.add(l); return l; });
      const tail=bx(.08,.08,.6,m); tail.position.set(0,1.05,-.9); tail.rotation.x=.6; g.add(tail);
      g.userData.f37=(t,mv)=>{ legs.forEach((l,i)=>l.rotation.x=mv?Math.sin(t*14+i*Math.PI)*.6:0); gear.rotation.x=t*4; tail.rotation.y=Math.sin(t*(mv?14:5))*.5; jaw.position.y=.85-Math.max(0,Math.sin(t*2))*.06; };
      return g; },
    drone(){ const g=new THREE.Group(), m=std(0x9aa7b4,{metalness:.6,roughness:.3});
      const body=sp(.42,m,14); body.position.y=1.7; body.scale.y=.7; g.add(body);
      const eye=sp(.15,glow(0xff4040),10); eye.position.set(0,1.7,.38); g.add(eye);
      const drawer=bx(.4,.18,.3,std(0xc8b890)); drawer.position.set(0,1.38,0); g.add(drawer);
      const props=[]; [[-.55,-.55],[.55,-.55],[-.55,.55],[.55,.55]].forEach(([x,z])=>{ const a=bx(.5,.04,.06,std(0x333)); a.position.set(x*.5,1.85,z*.5); a.rotation.y=Math.atan2(z,x); g.add(a);
        const p=bx(.5,.02,.07,std(0x222)); p.position.set(x,1.92,z); g.add(p); props.push(p); });
      const beam=new THREE.Mesh(new THREE.ConeGeometry(.5,1.4,12,1,true),new THREE.MeshBasicMaterial({color:0xff6060,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide})); beam.position.y=.75; g.add(beam);
      g.userData.f37=(t)=>{ props.forEach((p,i)=>p.rotation.y=t*30+i); const b=Math.sin(t*2)*.12; [body,eye,drawer].forEach(o=>o.position.y+=0); body.position.y=1.7+b; eye.position.y=1.7+b; drawer.position.y=1.38+b; beam.rotation.y=t; beam.material.opacity=.08+Math.abs(Math.sin(t*3))*.08; };
      return g; },
    fog(){ const g=new THREE.Group(), m=new THREE.MeshStandardMaterial({color:0xb8bcc4,transparent:true,opacity:.55,roughness:1,depthWrite:false});
      const puffs=[]; [[0,1.2,0,.7],[.45,1.0,.1,.5],[-.45,1.05,0,.55],[.1,1.65,-.1,.5],[-.2,.6,.1,.45],[.3,.55,-.1,.4]].forEach(([x,y,z,r])=>{ const p=sp(r,m,12); p.position.set(x,y,z); g.add(p); puffs.push([p,y]); });
      eyes(g,1.3,.62,.18,0xe8f0ff,.08);
      g.userData.f37=(t)=>{ puffs.forEach(([p,y],i)=>{ p.position.y=y+Math.sin(t*1.5+i)*.08; const s=1+Math.sin(t*1.2+i*1.7)*.08; p.scale.set(s,s,s); }); g.rotation.y+=0; };
      return g; },
    clerk(){ const g=(typeof buildChar==='function')?buildChar({skin:0xd7c4a8,shirt:0xe9e4d4,pants:0x3a3a44,hair:0x5a5a5a,accent:0x8a8a8a,glasses:true}):new THREE.Group();
      const board=bx(.5,.65,.05,std(0x8a5a3a)); board.position.set(.35,1.15,.35); board.rotation.x=-.3; g.add(board); const paper=bx(.42,.52,.02,std(0xffffff)); paper.position.set(.35,1.17,.38); paper.rotation.x=-.3; g.add(paper);
      const stack=bx(.5,.4,.4,std(0xf2efe6)); stack.position.set(0,2.15,0); g.add(stack); const stamp=cy(.12,.12,.3,std(0xd94b3c)); stamp.position.set(-.45,1.1,.3); g.add(stamp);
      g.userData.f37=(t)=>{ stamp.position.y=1.1+Math.max(0,Math.sin(t*3))*.25; stack.rotation.z=Math.sin(t*2)*.05; };
      return g; },
    whitewasher(){ const g=new THREE.Group();
      const bucket=cy(.5,.4,.9,std(0xeeeeee),16); bucket.position.y=.75; g.add(bucket);
      const paint=new THREE.Mesh(new THREE.CircleGeometry(.47,16),std(0xffffff,{emissive:0x444444})); paint.rotation.x=-Math.PI/2; paint.position.y=1.21; g.add(paint);
      eyes(g,.85,.47,.15,0x3399ff,.08);
      const arm=cy(.05,.05,1.1,std(0x777,{metalness:.6})); arm.position.set(.45,1.3,.2); arm.rotation.z=-.5; g.add(arm);
      const roller=cy(.15,.15,.6,std(0xf4f4f4),12); roller.rotation.z=Math.PI/2; roller.position.set(.8,1.8,.2); g.add(roller);
      for(const s of [-1,1]){ const l=bx(.14,.35,.14,std(0x555)); l.position.set(s*.22,.17,0); g.add(l); }
      g.userData.f37=(t,mv)=>{ arm.rotation.z=-.5+Math.sin(t*(mv?7:2.5))*.4; roller.position.y=1.8+Math.sin(t*(mv?7:2.5))*.3; roller.rotation.x=t*5; bucket.position.y=.75+Math.abs(Math.sin(t*(mv?10:2)))*.05; };
      return g; },
    censor(){ const g=new THREE.Group();
      const pole=cy(.07,.07,2.2,std(0x8a8f99,{metalness:.6})); pole.position.y=1.1; g.add(pole);
      const sign=cy(.62,.62,.08,std(0xffffff),24); sign.rotation.x=Math.PI/2; sign.position.y=2.35; g.add(sign);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.55,.08,8,24),std(0xd92b2b)); ring.position.set(0,2.35,.05); g.add(ring);
      const slash=bx(1.0,.14,.04,std(0xd92b2b)); slash.position.set(0,2.35,.07); slash.rotation.z=Math.PI/4; g.add(slash);
      eyes(g,2.55,.09,.2,0x111111,.07);
      const base=cy(.35,.4,.15,std(0x444)); base.position.y=.08; g.add(base);
      g.userData.f37=(t,mv)=>{ const k=Math.sin(t*(mv?9:2))*.12; [pole,sign,ring,slash].forEach(o=>o.rotation.z=(o===slash?Math.PI/4:o===sign?0:0)+k); sign.rotation.x=Math.PI/2; g.position.y=0; };
      return g; },
  };
  function mobModel(id){ try{ if(window.LM41&&LM41.mob){ const m=LM41.mob(id); if(m){ m.userData.mob37=id; return m; } } }catch(e){ console.warn('[LM41 mob]',e); }
    const f=MODELS[id]; if(!f) return null; const g=f(); g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; } }); g.userData.mob37=id; return g; }

  /* ================= which enemies stand at each hotspot ================= */
  let SRC=null;
  function scanSources(){
    if(SRC) return SRC; SRC={};
    const txt=[...document.querySelectorAll('script:not([src])')].map(s=>s.textContent).join('\n');
    const re=/\{id:"([a-z0-9_]+)"[^{}\n]*?kind:"fight"[\s\S]{0,300}?run\(\)\{([\s\S]*?)\}\},/g; let m;
    while((m=re.exec(txt))){ const hid=m[1], body=m[2]; if(SRC[hid]) continue;
      const mobs=[...body.matchAll(/mob\("([a-z0-9_]+)"\)/g)].map(x=>x[1]); const boss=(body.match(/startBoss(?:WithPartySelect)?\("([a-z0-9_]+)"/)||[])[1];
      SRC[hid]={mobs,boss}; }
    return SRC;
  }
  function bossFor(hid){
    const fl=(typeof BOSS_HOTSPOT_FLAG!=='undefined'&&BOSS_HOTSPOT_FLAG[hid])||null, src=scanSources()[hid];
    if(src&&src.boss) return src.boss;
    if(!fl) return null; const c=fl.replace(/^(res_|beat_)/,'');
    if(typeof BOSSES!=='undefined'){ if(BOSSES[c]) return c; const k=Object.keys(BOSSES).find(k=>c.indexOf(k)===0||k.indexOf(c)===0); if(k) return k; }
    return c;
  }
  function lineupFor(it){
    const hid=it.hotspotId||it.hid; if(!hid) return null;
    if(hid==='wall') return hasF('beat_malbin')?null:{boss:'malbin'};
    if(it.kind!=='fight'||it.dim) return null;
    const b=bossFor(hid); if(b) return {boss:b};
    const src=scanSources()[hid]; let mobs=src&&src.mobs&&src.mobs.length?src.mobs:null;
    if(!mobs){ mobs=/רחפן/.test(it.label||'')?['drone','drone']:/ערפל/.test(it.label||'')?['fog','fog']:['clerk','censor']; }
    return {mobs:mobs.slice(0,3),patrol:/^patrol_|^ch4_patrol|^pdf_corner|^referral|^holdmusic|^doubt|^daydream/.test(hid)||/training/.test(hid)};
  }
  const hasF=f=>{ try{ return typeof hasFlag==='function'&&hasFlag(f); }catch(e){ return false; } };

  /* ================= the alley wall ================= */
  function buildWall(it){
    const g=new THREE.Group(); g.name='lm37-wall';
    const wall=bx(7.2,3.8,.4,std(0x6a6c72,{roughness:.95})); wall.position.set(0,1.9,-.6); g.add(wall);
    const cap=bx(7.5,.18,.6,std(0x55575d)); cap.position.set(0,3.85,-.6); g.add(cap);
    // weathering: a few lighter patches of fresh whitewash
    for(let i=0;i<5;i++){ const p=new THREE.Mesh(new THREE.PlaneGeometry(.8+Math.random()*1.2,.5+Math.random()*.8),std(0xd8d8d2,{roughness:1})); p.position.set(-3+i*1.5,.8+Math.random()*2.2,-.39); g.add(p); }
    const beaten=hasF('beat_malbin'), painted=hasF('mural_alley');
    let eyesM=null;
    if(beaten){
      const pts=[[-1.9,1.25],[-1.1,1.65],[-.4,1.4],[.35,1.9],[1.05,1.6],[1.85,2.05]], pink=glow(0xff4fa3);
      for(let i=0;i<pts.length-1;i++){ const a=pts[i],b=pts[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]); const geo=new THREE.BoxGeometry(len+.04,.13,.04); geo.translate((len+.04)/2,0,0);
        const s=new THREE.Mesh(geo,pink); s.position.set(a[0],a[1],-.38); s.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0]); g.add(s); }
      if(painted){ eyesM=[-.75,.75].map(x=>{ const e=new THREE.Mesh(new THREE.CircleGeometry(.26,24),glow(0xffe3f1)); e.position.set(x,2.75,-.38); g.add(e); return e; }); }
    }
    it.group.add(g);
    W3.colliders=(W3.colliders||[]).filter(c=>!c.f37); W3.colliders.push({x:it.x,z:it.z-.6,hw:3.6,hd:.3,f37:true});
    FW.wall={g,eyes:eyesM};
  }

  /* ================= populate ================= */
  function quiet(it){ // the glow column and floating gem give way to the enemy; keep a red ring under it
    if(it.beam) it.beam.visible=false; if(it.marker) it.marker.visible=false; if(it.light) it.light.visible=false;
    if(it.ringBase&&it.ringBase.material){ it.ringBase.material.color.set(0xff4060); it.ringBase.material.opacity=.35; it.ringBase.scale.setScalar(1.6); }
  }
  function populate(){
    FW.list.forEach(e=>{ try{ e.root.parent&&e.root.parent.remove(e.root); }catch(_){} }); FW.list=[]; FW.wall=null;
    if(typeof W3==='undefined'||W3.mode!=='explore'||!W3.interactables) return;
    FW.graceUntil=performance.now()+3500;
    W3.interactables.forEach(it=>{
      const hid=it.hotspotId||it.hid;
      if(hid==='wall'&&W3.current==='alley'){ try{ buildWall(it); }catch(e){} }
      const L=lineupFor(it); if(!L) return;
      const root=new THREE.Group(); root.name='lm37-foes';
      const actors=[];
      if(L.boss){
        let m=null; try{ m=typeof buildBoss==='function'?buildBoss(L.boss):null; }catch(e){ m=null; }
        if(!m||!m.children.length){ m=mobModel('censor'); }
        // keep huge bosses readable in the street
        try{ const bb=new THREE.Box3().setFromObject(m), h=bb.max.y-bb.min.y, w=Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z); const k=Math.min(1,3.6/Math.max(h,.01),3.4/Math.max(w,.01)); m.scale.multiplyScalar(k); }catch(e){}
        if(hid==='wall') m.position.z=.7;
        // a boss is solid: the hero stops in front of it instead of walking into the model
        W3.colliders=(W3.colliders||[]).filter(c=>!(c.f37boss&&c.hid===hid)); W3.colliders.push({x:it.x,z:it.z+(hid==='wall'?.7:0),hw:.75,hd:.75,f37:true,f37boss:true,hid});
        root.add(m); actors.push({m,base:m.scale.clone(),ph:Math.random()*6,boss:true});
      } else {
        L.mobs.forEach((id,i)=>{ const m=mobModel(id)||(typeof buildEnemy3D==='function'?buildEnemy3D(Object.assign({},(typeof MOBS!=='undefined'&&MOBS[id])||{},{id})):new THREE.Group());
          m.position.set((i-(L.mobs.length-1)/2)*1.3,0,(i%2)*.4); root.add(m); actors.push({m,base:m.scale.clone(),ph:i*1.7,offX:m.position.x,offZ:m.position.z}); });
      }
      const bang=new THREE.Mesh(new THREE.PlaneGeometry(.5,.9),new THREE.MeshBasicMaterial({map:bangTex(),transparent:true,depthWrite:false})); bang.position.y=3.0; bang.visible=false; root.add(bang);
      it.group.add(root); quiet(it);
      const calm=FW.recent&&performance.now()-(FW.recent[hid]||-1e9)<25000; // just fled from this one: leave the hero alone for a while
      FW.list.push({it,root,actors,bang,boss:!!L.boss,patrol:!!L.patrol&&!reduced(),home:{x:it.x,z:it.z},state:'idle',wander:{x:it.x,z:it.z,t:0},noticed:0,passive:calm,trig:0});
    });
  }
  let BANG=null;
  function bangTex(){ if(BANG) return BANG; const c=document.createElement('canvas'); c.width=64; c.height=112; const g=c.getContext('2d');
    g.fillStyle='#ffd23f'; g.strokeStyle='#3a1a00'; g.lineWidth=6; g.font='900 96px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.strokeText('!',32,58); g.fillText('!',32,58);
    BANG=new THREE.CanvasTexture(c); return BANG; }

  /* ================= behaviour ================= */
  function alert(){ try{ const c=window.LMAUDIO&&LMAUDIO.ctx(); if(!c||c.state!=='running'||(G&&G.settings&&G.settings.sfx===false)) return; const t=c.currentTime+.01, v=.07*((G.settings.sfxVolume==null?70:G.settings.sfxVolume)/100);
    [[0,880],[.09,1320]].forEach(([d,f])=>{ const o=c.createOscillator(),g=c.createGain(); o.type='square'; o.frequency.value=f; g.gain.setValueAtTime(.0001,t+d); g.gain.exponentialRampToValueAtTime(v,t+d+.01); g.gain.exponentialRampToValueAtTime(.0001,t+d+.12); o.connect(g); g.connect(c.destination); o.start(t+d); o.stop(t+d+.14); }); }catch(e){} }
  function blocked(x,z){ return (W3.colliders||[]).some(c=>Math.abs(c.x-x)<c.hw+.4&&Math.abs(c.z-z)<c.hd+.4); }
  function moveGroup(e,tx,tz,speed,dt){
    const it=e.it, dx=tx-it.x, dz=tz-it.z, d=Math.hypot(dx,dz); if(d<.05) return false;
    const st=Math.min(d,speed*dt), nx=it.x+dx/d*st, nz=it.z+dz/d*st;
    if(blocked(nx,nz)&&!blocked(it.x,it.z)) return false; // free to step out of a tight spot, never into one
    it.x=nx; it.z=nz; it.group.position.x=nx; it.group.position.z=nz; { const r=e.root.rotation, q=Math.atan2(dx,dz)-r.y; r.y+=Math.atan2(Math.sin(q),Math.cos(q))*Math.min(1,dt*9); } return true;
  }
  function tick(dt){
    if(typeof W3==='undefined'||W3.mode!=='explore'||!FW.list.length&&!FW.wall) return;
    dt=Math.min(.05,dt||.016); FW.t+=dt; const t=FW.t, P=W3.player&&W3.player.position; if(!P) return;
    const mgEl=document.getElementById('canvas-screen'), mg=!!(mgEl&&!mgEl.classList.contains('hidden'));
    if(mg) FW.graceUntil=performance.now()+5000; // a mini-game is open: and a moment after it closes
    const atArt=(W3.interactables||[]).some(i=>/^(eyespot|mirrorspot)|_eye$|art/.test(i.hotspotId||i.hid||'')&&Math.hypot(i.x-P.x,i.z-P.z)<3.5)||!!(window.LM45&&LM45.race);
    const free=typeof canControl==='function'&&canControl()&&!document.body.classList.contains('lm35-op')&&!mg&&!atArt;
    if(FW.wall&&FW.wall.eyes) FW.wall.eyes.forEach(e=>{ e.scale.y=.85+Math.sin(t*1.3)*.15; });
    // walking up to an enemy: its body is solid, so act as soon as the hero is within reach
    const wi=W3.walkInteract;
    if(wi&&free&&(FW.list.some(e=>e.it===wi)||wi.hotspotId==='wall')&&Math.hypot(wi.x-P.x,wi.z-P.z)<(wi.radius||2.8)-.2){
      W3.walkTarget=null; W3.walkInteract=null; try{ SFX.click(); }catch(e){} try{ wi.run(); }catch(e){ console.warn(e); }
    }
    FW.list.forEach(e=>{
      if(!e.it.group.parent) return;
      const d=Math.hypot(e.it.x-P.x,e.it.z-P.z); let moving=false;
      // bosses watch you; patrols wander, notice, chase
      if(e.patrol&&!e.passive&&free&&performance.now()>FW.graceUntil){
        if(e.state!=='chase'&&d<6){ e.state='chase'; e.noticed=t; e.bang.visible=true; alert(); }
        if(e.state==='chase'){
          if(d>12){ e.state='return'; e.bang.visible=false; }
          else { moving=moveGroup(e,P.x,P.z,2.3,dt); if(d<1.7&&!e.trig){ e.trig=t; FW.recent=FW.recent||{}; FW.recent[e.it.hotspotId||e.it.hid]=performance.now(); try{ e.it.run(); }catch(err){}
              setTimeout(()=>{ if(!document.body.classList.contains('in-combat')&&!(typeof W3!=='undefined'&&W3.mode==='combat')){ e.passive=true; e.state='return'; e.bang.visible=false; } },1400); } }
        }
      } else if(e.patrol&&e.state==='chase'){ e.state='return'; e.bang.visible=false; }
      if(e.patrol&&(e.state==='idle'||e.state==='return')){
        if(e.state==='return'){ moving=moveGroup(e,e.home.x,e.home.z,1.6,dt); if(!moving) e.state='idle'; }
        else { e.wander.t-=dt; if(e.wander.t<=0){ const a=Math.random()*Math.PI*2, r=Math.random()*3; e.wander={x:e.home.x+Math.cos(a)*r,z:e.home.z+Math.sin(a)*r,t:3+Math.random()*4}; }
          moving=moveGroup(e,e.wander.x,e.wander.z,.8,dt); }
      }
      if(!moving&&d<12&&(e.boss||e.state!=='return')){ const want=Math.atan2(P.x-e.it.x,P.z-e.it.z); let k=want-e.root.rotation.y; k=Math.atan2(Math.sin(k),Math.cos(k)); e.root.rotation.y+=k*Math.min(1,dt*3); }
      if(e.bang.visible){ e.bang.position.y=3.0+Math.sin(t*10)*.08; e.bang.quaternion.copy(W3.camera.quaternion); if(t-e.noticed>1.6) e.bang.visible=false; }
      e.actors.forEach(a=>{ const m=a.m;
        if(m.userData.f37) m.userData.f37(t+a.ph,moving);
        else { const s=1+Math.sin(t*1.8+a.ph)*.025; m.scale.set(a.base.x*(2-s),a.base.y*s,a.base.z*(2-s)); m.position.y=a.boss?Math.max(0,Math.sin(t*1.2+a.ph)*.05):0;
          const w=m.userData.wings; if(w){ w.wingL.rotation.z=.45+Math.sin(t*3)*.25; w.wingR.rotation.z=-.45-Math.sin(t*3)*.25; }
          if(m.userData.masks) m.userData.masks.rotation.y=t*.6;
          const p=m.userData.parts; if(p){ p.armL.rotation.x=Math.sin(t*2+a.ph)*.15; p.armR.rotation.x=-Math.sin(t*2+a.ph)*.15; } }
        if(moving&&a.offX!=null){ m.position.y=Math.abs(Math.sin(t*10+a.ph))*.06; } });
    });
  }

  function install(){
    if(window.__LM37__) return; window.__LM37__=true;
    // battle uses the new mob models too
    if(typeof window.buildEnemy3D==='function'){ const raw=window.buildEnemy3D; window.buildEnemy3D=function(f){ try{ const m=f&&mobModel(f.id); if(m) return m; }catch(e){} return raw.apply(this,arguments); }; }
    if(typeof window.buildScene3DInteractables==='function'){ const raw=window.buildScene3DInteractables; window.buildScene3DInteractables=function(){ const r=raw.apply(this,arguments); try{ populate(); }catch(e){ console.warn('[LM 0.37 foes]',e); } return r; }; }
    if(typeof window.animate3DBody==='function'){ const raw=window.animate3DBody; window.animate3DBody=function(dt){ const r=raw.apply(this,arguments); try{ tick(dt); }catch(e){ if(!FW._err){ FW._err=1; console.warn('[LM 0.37 tick]',e); } } return r; }; }
    try{ if(typeof W3!=='undefined'&&W3.mode==='explore'&&W3.interactables&&W3.interactables.length) populate(); }catch(e){}
  }
  FW.populate=()=>populate(); FW.models=Object.keys(MODELS); FW.mobModel=mobModel; FW.lineupFor=lineupFor;
  const later=()=>setTimeout(()=>setTimeout(install,0),0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();

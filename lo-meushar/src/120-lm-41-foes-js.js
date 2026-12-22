
/* 0.41 — enemies at the same quality as the heroes, and studio lighting in battle.
   - City enforcers are people on the new skeleton: forms clerk (grey suit, glasses, clipboard,
     stamp), junior whitewasher (white overalls, cap, roller on a pole), visibility censor
     (black suit, black bar over the eyes, prohibition sign), super-sweeper (hi-vis vest, cap,
     push broom).
   - Creatures rebuilt with real anatomy and metal/fabric shading: rusty clicker (clockwork
     beetle with jointed legs, mandibles and a turning wind-up key), gear hound (jointed metal
     dog), archive drone, maskling (theatre mask over a layered cloak), grey fog.
   - Sid, the first boss: a whitewash golem — dripping bucket body, glowing eyes, arms and a
     giant roller.
   - Battle lighting: soft fill, warm key from the side, cool rim light from behind (it used to
     be one flat bright ambient that washed everyone out). */
(function(){
  'use strict';
  function ready(){ return window.LM40&&LM40.Kit; }
  let K,G,V,MAT,SHINY,lathe,faceTex;
  function bind(){ ({Kit:K,G,V,MAT,MAT_SHINY:SHINY,lathe,faceTex}=LM40); }
  const C=c=>new THREE.Color(c);
  const darker=(c,k)=>C(c).multiplyScalar(k||.7).getHex();

  /* ---------- people ---------- */
  function person(spec,look,extra){
    const g=LM40.build(Object.assign({},spec,{look}));
    const p=g.userData.parts;
    if(extra) extra(g,p);
    g.userData.battleHeight=2.55;
    // walking legs for the world (the secondary pass bends the knees)
    g.userData.f37=(t,moving)=>{ const w=moving?Math.sin(t*9)*.55:0; p.legL.rotation.x=w; p.legR.rotation.x=-w; p.armL.rotation.x=-w*.6; if(!g.userData.holdR) p.armR.rotation.x=w*.6; };
    return g;
  }
  function holdR(g,p,angle){ g.userData.holdR=true; p.armR.rotation.x=angle; }
  const PEOPLE={
    clerk(){ return person({skin:0xe0c4a2,shirt:0x6d7480,pants:0x4a4f58,hair:0x4a4038,accent:0x8a8a8a,glasses:true},
      {hair:'slick',top:'uniform',eye:0x4a4a4a,feet:'shoe'},(g,p)=>{
        const k=new K().add(G.box,0x8a5a3a,V(0,-.02,.05),[0,0,0],V(.2,.27,.015)).add(G.box,0xffffff,V(0,-.01,.06),null,V(.17,.23,.006)).add(G.box,0x9aa0a8,V(0,.11,.065),null,V(.06,.02,.012));
        for(let i=0;i<4;i++) k.add(G.box,0x777777,V(0,.05-i*.04,.064),null,V(.12,.006,.003));
        const b=k.mesh(LM40.MAT); b.position.set(0,-.12,.04); b.rotation.x=-.35; p.handL.add(b);
        const st=new K().add(G.cyl(.03,.035,.07),0x3a2a22,V(0,0,0)).add(G.cyl(.05,.05,.025),0xd94b3c,V(0,-.05,0)).mesh(); st.position.set(0,-.09,.02); p.handR.add(st);
        holdR(g,p,-.5); p.armL.rotation.x=-.6;
      }); },
    whitewasher(){ return person({skin:0xd9b48c,shirt:0xf2f0ea,pants:0xe8e4da,hair:0x3a2a1a,accent:0xd0d0d0},
      {hair:'short',top:'uniform',eye:0x5a4a3a,feet:'boot',cap:true},(g,p)=>{
        const pole=new K().add(G.cyl(.018,.018,1.3),0x8a6a4a,V(0,.25,0)).add(G.cyl(.05,.05,.32),0xf8f8f6,V(0,.92,0),[0,0,Math.PI/2]).add(G.box,0x9aa0a8,V(0,.86,0),null,V(.02,.08,.02));
        const m=pole.mesh(); m.position.set(0,-.08,.02); m.rotation.x=.25; p.handR.add(m); holdR(g,p,-.35);
        // splashes of whitewash
        
      }); },
    censor(){ return person({skin:0xcdb9a4,shirt:0x1f2026,pants:0x18191e,hair:0x111114,accent:0x444444},
      {hair:'slick',top:'uniform',eye:0x222222,feet:'shoe'},(g,p)=>{
        const bar=new K().add(G.box,0x050505,V(0,.032,.128),null,V(.25,.05,.035)).mesh(); p.head.add(bar);
        const sign=new K().add(G.cyl(.016,.016,1.1),0x8a8f99,V(0,.35,0)).add(G.cyl(.2,.2,.02,24),0xffffff,V(0,.95,0),[Math.PI/2,0,0]).add(new THREE.TorusGeometry(.18,.028,8,24),0xd92b2b,V(0,.95,.012)).add(G.box,0xd92b2b,V(0,.95,.016),[0,0,Math.PI/4],V(.34,.045,.01));
        const m=sign.mesh(); m.position.set(0,-.08,.03); p.handR.add(m); holdR(g,p,-.25);
      }); },
    sweeper(){ return person({skin:0xc9a07a,shirt:0xff8a2a,pants:0x2a3038,hair:0x2a2018,accent:0xff8a2a},
      {hair:'short',top:'vest',eye:0x4a3a2a,feet:'boot',cap:true},(g,p)=>{
        
        const br=new K().add(G.cyl(.018,.018,1.35),0x6a4a2e,V(0,.15,0)).add(G.box,0x3a2a22,V(0,-.52,0),null,V(.42,.05,.08)); for(let i=0;i<9;i++) br.add(G.box,0xd9b44a,V(-.18+i*.045,-.59,0),null,V(.012,.08,.05));
        const m=br.mesh(); m.position.set(0,-.12,.05); m.rotation.x=.35; p.handR.add(m); holdR(g,p,-.3);
      }); },
  };

  /* ---------- creatures ---------- */
  function rustling(){
    const g=new THREE.Group(), rust=0x8a4b2a, dark=0x4a2a1a, brass=0xc9a227;
    const body=new K().add(G.sph,rust,V(0,0,0),null,V(.34,.22,.46)).add(G.sph,darker(rust,.8),V(0,.04,-.12),null,V(.3,.2,.3));
    for(let i=0;i<3;i++) body.add(new THREE.TorusGeometry(.3-i*.02,.018,6,20),dark,V(0,0,-.2+i*.18),[0,0,0],V(1,.68,1));
    for(let i=0;i<6;i++) body.add(G.sphLo,brass,V((i%2?1:-1)*.22,.12,-.25+Math.floor(i/2)*.22),null,V(.02,.02,.02));
    const bm=body.mesh(SHINY); bm.position.y=.42; g.add(bm);
    const head=new THREE.Group(); head.position.set(0,.45,.46); g.add(head);
    head.add(new K().add(G.sph,darker(rust,.85),V(0,0,0),null,V(.18,.14,.16)).add(G.cone(.03,.16,5),brass,V(-.07,-.06,.14),[Math.PI/2.4,0,.3]).add(G.cone(.03,.16,5),brass,V(.07,-.06,.14),[Math.PI/2.4,0,-.3]).add(G.cyl(.008,.008,.3),dark,V(-.06,.16,.04),[-.6,0,.3]).add(G.cyl(.008,.008,.3),dark,V(.06,.16,.04),[-.6,0,-.3]).mesh(SHINY));
    const eyeM=new THREE.MeshBasicMaterial({color:0xffc23a}); [-1,1].forEach(sd=>{ const e=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),eyeM); e.position.set(sd*.08,.04,.13); head.add(e); });
    const key=new THREE.Group(); key.position.set(0,.66,-.12); g.add(key);
    key.add(new K().add(G.cyl(.02,.02,.16),brass,V(0,.06,0)).add(new THREE.TorusGeometry(.08,.022,8,16),brass,V(-.08,.16,0),[0,Math.PI/2,0]).add(new THREE.TorusGeometry(.08,.022,8,16),brass,V(.08,.16,0),[0,Math.PI/2,0]).mesh(SHINY));
    const legs=[]; for(let i=0;i<3;i++) for(const sd of [-1,1]){ const hip=new THREE.Group(); hip.position.set(sd*.28,.42,-.22+i*.22); hip.rotation.z=sd*1.0; g.add(hip);
      hip.add(new K().add(G.cyl(.022,.018,.3),dark,V(0,-.15,0)).mesh(SHINY)); const kn=new THREE.Group(); kn.position.y=-.3; kn.rotation.z=-sd*1.7; hip.add(kn); kn.add(new K().add(G.cyl(.016,.008,.32),dark,V(0,-.16,0)).mesh(SHINY)); legs.push([hip,kn,sd,i]); }
    g.userData.f37=(t,mv)=>{ legs.forEach(([h,k,sd,i])=>{ const ph=t*(mv?16:3)+i*2.1+(sd>0?Math.PI:0); h.rotation.x=Math.sin(ph)*(mv?.35:.06); k.rotation.z=-sd*(1.7+Math.max(0,Math.sin(ph))*(mv?.4:.05)); }); key.rotation.z=t*2.5; bm.position.y=.42+Math.abs(Math.sin(t*(mv?16:2.5)))*.03; head.rotation.y=Math.sin(t*.9)*.3; };
    g.scale.setScalar(1.1); g.userData.battleHeight=1.15; return g;
  }
  function gearhound(){
    const g=new THREE.Group(), steel=0x6b6f76, dark=0x2a2c30, brass=0xc9a227;
    const body=new K().add(G.sph,steel,V(0,0,0),null,V(.26,.24,.5)).add(G.sph,darker(steel,.85),V(0,.02,.3),null,V(.24,.26,.22));
    for(let i=0;i<4;i++) body.add(G.box,dark,V(0,.22,-.3+i*.18),null,V(.08,.05,.1));
    body.add(new THREE.TorusGeometry(.17,.045,6,12),brass,V(.24,.0,.05),[0,Math.PI/2,0]);
    const bm=body.mesh(SHINY); bm.position.y=.72; g.add(bm);
    const head=new THREE.Group(); head.position.set(0,.92,.62); g.add(head);
    head.add(new K().add(G.box,steel,V(0,0,0),null,V(.26,.22,.28)).add(G.box,steel,V(0,-.04,.2),null,V(.18,.12,.2)).add(G.cone(.06,.14,4),steel,V(-.09,.16,-.04),[0,Math.PI/4,0]).add(G.cone(.06,.14,4),steel,V(.09,.16,-.04),[0,Math.PI/4,0]).mesh(SHINY));
    const jaw=new K().add(G.box,dark,V(0,0,.08),null,V(.17,.04,.2)); for(let i=0;i<5;i++) jaw.add(G.cone(.012,.04,4),0xe8e8e8,V(-.06+i*.03,.03,.16)); const jm=jaw.mesh(SHINY); jm.position.set(0,-.12,.1); head.add(jm);
    const em=new THREE.MeshBasicMaterial({color:0xff3030}); [-1,1].forEach(sd=>{ const e=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),em); e.position.set(sd*.07,.04,.14); head.add(e); });
    const legs=[]; [[-.15,.32],[.15,.32],[-.15,-.32],[.15,-.32]].forEach(([x,z],i)=>{ const hip=new THREE.Group(); hip.position.set(x,.66,z); g.add(hip);
      hip.add(new K().add(G.cyl(.05,.04,.34),steel,V(0,-.17,0)).add(G.sph,dark,V(0,0,0),null,V(.06,.06,.06)).mesh(SHINY)); const kn=new THREE.Group(); kn.position.y=-.34; hip.add(kn);
      kn.add(new K().add(G.cyl(.035,.03,.3),dark,V(0,-.15,0)).add(G.box,dark,V(0,-.31,.04),null,V(.07,.03,.12)).mesh(SHINY)); legs.push([hip,kn,i]); });
    const tail=new THREE.Group(); tail.position.set(0,.86,-.48); tail.rotation.x=-.8; g.add(tail); tail.add(new K().add(G.cyl(.02,.015,.4),steel,V(0,.2,0)).mesh(SHINY));
    g.userData.battleHeight=1.55;
    g.userData.f37=(t,mv)=>{ legs.forEach(([h,k,i])=>{ const ph=t*(mv?12:2)+(i===0||i===3?0:Math.PI); h.rotation.x=Math.sin(ph)*(mv?.55:.04); k.rotation.x=Math.max(0,Math.sin(ph+1))*(mv?.7:.05)+.1; }); tail.rotation.z=Math.sin(t*(mv?14:5))*.5; jm.rotation.x=Math.max(0,Math.sin(t*2))*.25; head.rotation.y=Math.sin(t*.7)*.25; bm.rotation.y=0; };
    return g;
  }
  function drone(){
    const g=new THREE.Group();
    const body=new K().add(G.sph,0x9aa7b4,V(0,0,0),null,V(.34,.22,.34)).add(G.cyl(.36,.36,.05,24),0x5a6470,V(0,0,0)).add(G.box,0xc8b890,V(0,-.2,0),null,V(.3,.12,.22)).add(G.box,0x8a7a5a,V(0,-.2,.115),null,V(.08,.03,.01));
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z])=>body.add(G.box,0x333840,V(x*.3,.05,z*.3),[0,Math.atan2(z,x),0],V(.36,.04,.05)).add(G.cyl(.06,.06,.06),0x2a2e34,V(x*.45,.08,z*.45)));
    const bm=body.mesh(SHINY); bm.position.y=1.7; g.add(bm);
    const eye=new THREE.Mesh(new THREE.SphereGeometry(.09,14,10),new THREE.MeshBasicMaterial({color:0xff4040})); eye.position.set(0,1.68,.3); g.add(eye);
    const props=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>{ const pr=new THREE.Mesh(new THREE.BoxGeometry(.34,.01,.05),new THREE.MeshStandardMaterial({color:0x111111,transparent:true,opacity:.6})); pr.position.set(x*.45,1.82,z*.45); g.add(pr); return pr; });
    const beam=new THREE.Mesh(new THREE.ConeGeometry(.55,1.5,16,1,true),new THREE.MeshBasicMaterial({color:0xff6060,transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide})); beam.position.y=.85; g.add(beam);
    g.userData.battleHeight=2.3;
    g.userData.f37=(t)=>{ props.forEach((pr,i)=>pr.rotation.y=t*40+i); const b=Math.sin(t*2)*.1; bm.position.y=1.7+b; eye.position.y=1.68+b; props.forEach(pr=>pr.position.y=1.82+b); beam.material.opacity=.06+Math.abs(Math.sin(t*3))*.08; bm.rotation.z=Math.sin(t*1.3)*.08; };
    return g;
  }
  let MASK=null;
  function maskTex(){ if(MASK) return MASK; const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d');
    x.fillStyle='#f3ead6'; x.beginPath(); x.ellipse(128,128,110,122,0,0,Math.PI*2); x.fill();
    x.fillStyle='#1a1018'; [-1,1].forEach(s=>{ x.beginPath(); x.ellipse(128+s*42,108,26,16,s*.25,0,Math.PI*2); x.fill(); });
    x.strokeStyle='#1a1018'; x.lineWidth=10; x.lineCap='round'; x.beginPath(); x.arc(128,150,52,.2*Math.PI,.8*Math.PI); x.stroke();
    x.fillStyle='rgba(255,79,163,.55)'; [-1,1].forEach(s=>{ x.beginPath(); x.arc(128+s*70,150,16,0,Math.PI*2); x.fill(); });
    x.strokeStyle='#c9a227'; x.lineWidth=6; x.beginPath(); x.ellipse(128,128,106,118,0,0,Math.PI*2); x.stroke();
    MASK=new THREE.CanvasTexture(c); return MASK; }
  function maskling(){
    const g=new THREE.Group();
    const cloak=new K().add(G.cone(.42,1.25,14),0x4a2a5a,V(0,.62,0)).add(G.cone(.36,1.0,14),0x6a3a7a,V(0,.8,.02)).add(G.sph,0x2a1a32,V(0,1.32,-.02),null,V(.2,.2,.2));
    [-1,1].forEach(sd=>cloak.add(G.cone(.08,.5,6),0x4a2a5a,V(sd*.3,.95,0),[0,0,sd*2.4]));
    const cm=cloak.mesh(); g.add(cm);
    const mask=new THREE.Mesh(new THREE.SphereGeometry(.24,24,16,Math.PI/2-.9,1.8,.5,2.1),new THREE.MeshStandardMaterial({map:maskTex(),roughness:.4,metalness:.1,side:THREE.DoubleSide}));
    mask.position.set(0,1.36,.06); g.add(mask);
    const ribbons=[-1,1].map(sd=>{ const r=new THREE.Mesh(new THREE.BoxGeometry(.05,.6,.01),new THREE.MeshStandardMaterial({color:0xff4fa3})); r.position.set(sd*.2,1.05,-.08); g.add(r); return r; });
    g.userData.battleHeight=2.2;
    g.userData.f37=(t)=>{ const b=Math.sin(t*2.4)*.08; cm.position.y=b; mask.position.y=1.36+b; mask.rotation.z=Math.sin(t*1.3)*.15; ribbons.forEach((r,i)=>{ r.position.y=1.05+b; r.rotation.z=Math.sin(t*4+i)*.4; }); };
    return g;
  }
  const CREATURES={rustling,gearhound,drone,maskling};

  /* ---------- Sid: the whitewash golem ---------- */
  function sid(){
    const g=new THREE.Group(), white=0xeeeeea, steel=0x8a9098;
    const body=new K().add(G.cyl(.82,.68,1.5,28),white,V(0,1.0,0)).add(new THREE.TorusGeometry(.82,.08,10,28),0xd8d8d2,V(0,1.75,0),[Math.PI/2,0,0]).add(new THREE.TorusGeometry(.7,.06,8,24,Math.PI),steel,V(0,1.85,0),[Math.PI/2,0,0]);
    for(let i=0;i<10;i++){ const a=i/10*Math.PI*2+.3, l=.18+((i*37)%7)*.05; body.add(G.cone(.07,l,8),0xfafaf6,V(Math.sin(a)*.8,1.72-l/2,Math.cos(a)*.8),[Math.PI,0,0]); body.add(G.sph,0xfafaf6,V(Math.sin(a)*.8,1.72-l,Math.cos(a)*.8),null,V(.05,.06,.05)); }
    body.add(G.box,0x2a2a30,V(0,1.02,.7),null,V(.5,.05,.04));
    [-1,1].forEach(sd=>body.add(G.cyl(.14,.17,.5),steel,V(sd*.35,.25,0)).add(G.box,0x4a4f58,V(sd*.35,.03,.08),null,V(.3,.06,.42)));
    const bm=body.mesh(SHINY); g.add(bm);
    const em=new THREE.MeshBasicMaterial({color:0x7fe9ff}); [-1,1].forEach(sd=>{ const e=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),em); e.position.set(sd*.22,1.3,.7); e.scale.y=.6; g.add(e); });
    const armR=new THREE.Group(); armR.position.set(.85,1.3,0); g.add(armR);
    armR.add(new K().add(G.sph,steel,V(0,0,0),null,V(.16,.16,.16)).add(G.cyl(.1,.09,.6),white,V(0,-.3,0)).add(G.cyl(.04,.04,1.5),0x8a6a4a,V(0,-.3,.6),[Math.PI/2.2,0,0]).add(G.cyl(.22,.22,.9,20),0xf8f8f6,V(0,.25,1.3),[0,0,Math.PI/2]).add(G.cyl(.05,.05,.95),steel,V(0,.25,1.3),[0,0,Math.PI/2]).mesh(SHINY));
    const armL=new THREE.Group(); armL.position.set(-.85,1.3,0); g.add(armL);
    armL.add(new K().add(G.sph,steel,V(0,0,0),null,V(.16,.16,.16)).add(G.cyl(.1,.09,.6),white,V(0,-.3,0)).add(G.sph,white,V(0,-.65,0),null,V(.13,.13,.13)).mesh(SHINY));
    g.userData.f37=(t)=>{ armR.rotation.x=-.2+Math.sin(t*1.6)*.15; armL.rotation.z=.2+Math.sin(t*1.2)*.08; bm.position.y=Math.sin(t*1.8)*.03; };
    g.userData.wings=null; g.userData.lm41sid=true; return g;
  }

  /* ---------- battle lighting ---------- */
  function relight(){
    if(typeof W3==='undefined'||!W3.scene) return;
    // the dressed arena was near-white plaster under strong light: bring the scenery down so the actors read
    const actors=new Set([...Object.values(CB3.allyMeshes||{}),...(CB3.foeMeshes||[])]);
    W3.scene.children.forEach(o=>{ if(actors.has(o)) return; o.traverse(m=>{ const mt=m.material; if(!m.isMesh||!mt||Array.isArray(mt)||!mt.color||m.userData.lm41dim) return;
      const c=mt.color, lum=c.r*.3+c.g*.59+c.b*.11; if(lum>.45&&!mt.isMeshBasicMaterial){ m.material=mt.clone(); m.material.color.multiplyScalar(lum>.7?.58:.75); m.userData.lm41dim=true; } }); });
    // several layers each added their own lights (two ambients, two keys...): rebuild one balanced rig
    let keyDone=false;
    W3.scene.traverse(o=>{ if(!o.isLight||o.userData.lm41) return;
      if(o.isAmbientLight) o.intensity=.14;
      else if(o.isDirectionalLight){ if(!keyDone&&o.castShadow!==undefined&&o.position.y>5){ keyDone=true; o.intensity=1.7; o.color.set(0xffe0c0); o.position.set(7,11,6); } else o.intensity=0; }
      else if(o.isPointLight) o.intensity=Math.min(o.intensity,.3);
      else if(o.isHemisphereLight) o.intensity=0; });
    const hemi=new THREE.HemisphereLight(0xb8ccff,0x5a4038,.85); hemi.userData.lm41=true; W3.scene.add(hemi);
    const rim=new THREE.DirectionalLight(0x8fb4ff,.75); rim.position.set(-6,7,-9); rim.userData.lm41=true; W3.scene.add(rim);
    const rim2=new THREE.DirectionalLight(0xff9fd0,.35); rim2.position.set(6,5,-8); rim2.userData.lm41=true; W3.scene.add(rim2);
  }
  function install(){
    if(window.__LM41__) return; if(!ready()){ setTimeout(install,50); return; } window.__LM41__=true; bind();
    window.LM41={ mob(id){ if(PEOPLE[id]) return PEOPLE[id](); if(CREATURES[id]) return CREATURES[id](); return null; } };
    if(typeof window.buildBoss==='function'){ const raw=window.buildBoss; window.buildBoss=function(id){ try{ if(id==='malbin') return sid(); }catch(e){ console.warn('[LM41 sid]',e); } return raw.apply(this,arguments); }; }
    if(typeof window.enterCombat3D==='function'){ const raw=window.enterCombat3D; window.enterCombat3D=function(){ const r=raw.apply(this,arguments); try{ relight(); }catch(e){} return r; }; }
    // Sid's model also drives his own idle in battle
    if(typeof window.renderWithPost==='function'){ const rw=window.renderWithPost; let t=0, last=performance.now(); window.renderWithPost=function(){ const n=performance.now(); t+=Math.min(.05,(n-last)/1000); last=n;
      try{ if(typeof W3!=='undefined'&&W3.mode==='combat'&&typeof CB3!=='undefined') (CB3.foeMeshes||[]).forEach((m,i)=>{ if(m&&m.visible&&m.userData.f37) m.userData.f37(t+i*1.3,false); }); }catch(e){}
      return rw.apply(this,arguments); }; }
  }
  const later=()=>setTimeout(install,0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();

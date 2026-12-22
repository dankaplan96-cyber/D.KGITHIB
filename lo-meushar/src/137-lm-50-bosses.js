/* 0.50 — the ten later bosses that were still a yellow box: the Ruler Director, the Peeler, the
   Plaster Council, Mr. Revisions, Ash, Director Bypass, the Threshold, the Closed Circle, the Echo
   Choir and the Echo Wall. People wear the 0.50 cast bodies; the rest is built from the 0.40 kit. */
(function(){
  'use strict';
  let K,G,SH,V,P,L; const B={};
  const person=(spec,look,s)=>{ const m=window.buildChar(Object.assign({look:Object.assign({feet:'shoe',eye:0x40342c},look)},spec)); m.scale.setScalar(s||1); return m; };
  const joints=m=>m.userData.parts;
  const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o||{}));
  const grp=(par,x,y,z)=>{ const g=new THREE.Group(); g.position.set(x||0,y||0,z||0); par.add(g); return g; };
  const breathe=(m,t,k)=>{ const p=joints(m); p.torso.rotation.z=Math.sin(t*1.1+(k||0))*.03; p.head.rotation.y=Math.sin(t*.7+(k||0))*.18; };

  /* the Ruler Director: an immaculate grey suit, a two-metre ruler, set squares turning like a halo */
  B.uniform=()=>{ const g=new THREE.Group(), m=person({skin:0xe6cdb8,shirt:0x7c818c,pants:0x5e636e,hair:0x3b3d45,accent:0xc0392b},{hair:'slick',top:'jacket',tee:0xf4f4f6},1.75), p=joints(m); g.add(m);
    const r=grp(p.handR,0,-.06,.02), k=new K().add(G.box,0xe8c15a,V(0,0,.55),null,V(.13,.025,1.5)); for(let i=0;i<15;i++) k.add(G.box,0x3a2a14,V(.04,.016,-.12+i*.095),null,V(i%5?.035:.07,.006,.01)); r.add(k.mesh(SH));
    const halo=grp(g,0,3.15,-.55), hs=[]; for(let i=0;i<6;i++){ const h=grp(halo), q=new K(), c=i%2?0x9fd8ff:0xe8c15a; q.add(G.box,c,V(0,0,0),null,V(.42,.05,.03)).add(G.box,c,V(-.19,.19,0),null,V(.05,.42,.03)).add(G.box,c,V(.01,.2,0),[0,0,-Math.PI/4],V(.56,.05,.03)); h.add(q.mesh(SH)); hs.push(h); }
    g.userData.f37=t=>{ breathe(m,t); p.armR.rotation.x=-.75+Math.sin(t*1.2)*.12; p.elbowR.rotation.x=-.5; p.armL.rotation.x=.15; p.elbowL.rotation.x=-.3; hs.forEach((h,i)=>{ const a=t*.5+i/6*6.283; h.position.set(Math.cos(a)*1.0,Math.sin(a)*.5,0); h.rotation.z=a; }); };
    return P.fin(g,{battleHeight:3.7,focus50:p.head,hide50:[p.handL,p.handR]}); };

  /* the Peeler: yellow rubber gloves the size of pillows, an industrial scraper, strips of torn stickers */
  B.eraser=()=>{ const g=new THREE.Group(), m=person({skin:0xe2b998,shirt:0x3f8f8a,pants:0x33414a,hair:0x4a3528,accent:0xffd23f},{hair:'bald',top:'uniform',feet:'boot'},1.7), p=joints(m); g.add(m);
    [p.handL,p.handR].forEach(h=>{ const k=new K().add(G.sph,0xffd23f,V(0,-.1,.02),null,V(.17,.2,.14)).add(G.cyl(.13,.16,.14,16),0xf2b91f,V(0,.08,0)); [-.1,-.035,.035,.1].forEach((x,i)=>k.add(G.sph,0xffd23f,V(x,-.27,.03),null,V(.045,.12,.05))); k.add(G.sph,0xffd23f,V(.16,-.1,.06),[0,0,.8],V(.05,.11,.05)); h.add(k.mesh(SH)); });
    const s=grp(p.handR,0,-.2,.06); s.add(new K().add(G.cyl(.035,.035,.55,10),0xc0392b,V(0,0,.25),[Math.PI/2,0,0]).add(G.box,0xc8ced6,V(0,0,.62),null,V(.5,.03,.28)).add(G.box,0x8a9098,V(0,0,.77),null,V(.52,.012,.04)).mesh(SH));
    p.head.add(new K().add(G.box,0x9fd8ff,V(0,.17,.19),null,V(.27,.09,.05)).add(G.box,0x2a2f36,V(0,.17,.17),null,V(.31,.12,.05)).mesh(SH));
    const st=[]; ['#ff4fa3','#ffe066','#6ee7ff','#7ef0a6','#ffb36b','#b18cff'].forEach((c,i)=>{ const q=grp(g,Math.sin(i*2.4)*1.1,1+i*.35,.25+Math.cos(i*1.9)*.45); q.add(new THREE.Mesh(new THREE.PlaneGeometry(.3,.2),std(c,{side:THREE.DoubleSide}))); st.push(q); });
    g.userData.f37=t=>{ breathe(m,t); const k=Math.sin(t*2.4); p.armR.rotation.x=-1.05+k*.35; p.elbowR.rotation.x=-.4; p.armL.rotation.x=-.45-k*.15; p.armL.rotation.z=-.2; p.elbowL.rotation.x=-.7; st.forEach((q,i)=>{ q.position.y=.4+((3.1-(t*.45+i*.55)%3.1)); q.rotation.set(t*1.3+i,t*.9+i*2,Math.sin(t+i)); }); };
    return P.fin(g,{battleHeight:3.4,focus50:p.head,hide50:[p.handL,p.handR]}); };

  /* the Plaster Council: one bank of mailboxes, three voices, none of them agreeing */
  B.vaad=()=>{ const g=new THREE.Group(), body=grp(g,0,.55,0), k=new K();
    k.add(G.box,0xb8ae9c,V(0,1.15,-.1),null,V(2.5,2.4,.55)).add(G.box,0xb8ae9a,V(0,2.42,-.1),null,V(2.7,.18,.7)).add(G.box,0x8a8272,V(0,-.08,-.1),null,V(2.6,.14,.62));
    [[-1,2.6,.3],[-.5,2.62,.24],[.3,2.6,.34],[.95,2.62,.26],[1.3,1.7,.16],[-1.3,.8,.18]].forEach(([x,y,r])=>k.add(G.sph,0xeae4d8,V(x,y,-.05),null,V(r,r*.6,r))); body.add(k.mesh());
    const doors=[[-.78,0x4c7a9a,'מתנגד'],[0,0xa8503c,'גם אני'],[.78,0x5e8a56,'לא יחד']].map(([x,c,t],i)=>{ const d=grp(body,x,1.2,.2), q=new K().add(G.box,c,V(0,0,0),null,V(.7,1.75,.08)).add(G.box,0x201a1e,V(0,-.28,.03),null,V(.5,.2,.06)).add(G.sph,0xc9a23a,V(.27,-.6,.06),null,V(.04,.04,.03)); P.eyes(q,{y:.22,z:.05,r:.12,x:.15,sq:i===1?.7:1}); P.brows(q,{y:.42,z:.09,x:.15,w:.18,ang:[-.4,.4,-.15][i]}); d.add(q.mesh());
      P.plate(P.label(t,{w:192,h:64,font:36,border:'#2a1e14'}),.5,.16,V(0,.68,.06),null,d); const flap=grp(d,0,-.17,.07); const f=new THREE.Mesh(new THREE.BoxGeometry(.52,.17,.03),std(c)); f.position.y=-.085; flap.add(f); const env=new THREE.Mesh(new THREE.BoxGeometry(.36,.03,.24),std(0xfbf5e4)); env.position.set(0,-.31,.12); d.add(env); return {d,flap}; });
    const F=P.feet(g,0x5a5248,{x:.75,y:.58,len:.5,r:.08,shoe:0x2a2228}); F.forEach(f=>f.scale.set(1.8,1,1.8));
    g.userData.f37=(t,mv)=>{ body.rotation.z=Math.sin(t*1.3)*.025; const who=Math.floor(t/1.1)%3; doors.forEach((o,i)=>{ const on=i===who||mv; o.flap.rotation.x=on?-.55-Math.abs(Math.sin(t*9))*.6:-.06; o.d.position.z=.2+(on?.06:0); o.d.rotation.z=on?Math.sin(t*7)*.03:0; }); };
    return P.fin(g,{battleHeight:3.5}); };

  /* Mr. Revisions: tie, briefcase, a red marker as long as a spear, and version after version of the same page */
  B.client=()=>{ const g=new THREE.Group(), m=person({skin:0xf0c4a0,shirt:0x34548a,pants:0x2a3a5c,hair:0x7a5230,accent:0xe63946},{hair:'side',top:'jacket',tee:0xffffff},1.7), p=joints(m); g.add(m);
    p.handR.add((()=>{ const q=grp(new THREE.Group(),0,-.06,0); q.add(new K().add(G.cyl(.045,.045,1.05,14),0xe63946,V(0,0,.3),[Math.PI/2,0,0]).add(G.cyl(.05,.05,.24,14),0xf4f4f4,V(0,0,-.05),[Math.PI/2,0,0]).add(G.cone(.04,.13,12),0x8a1420,V(0,0,.89),[Math.PI/2,0,0]).mesh(SH)); return q; })());
    p.handL.add(new K().add(G.box,0x6a4026,V(0,-.3,0),null,V(.12,.34,.48)).add(G.box,0xc9a23a,V(.065,-.22,0),null,V(.01,.05,.07)).add(new THREE.TorusGeometry(.07,.016,6,14,Math.PI),0x4a2c18,V(0,-.13,0),[0,Math.PI/2,0]).mesh(SH));
    const pg=['סופי','סופי 2','באמת סופי','אחרון','אחרון!!'].map((t,i)=>{ const q=grp(g); P.plate(P.label(t,{w:200,h:256,bg:'#fffdf5',fg:'#c0392b',font:t.length>7?36:50,border:'#c0392b'}),.5,.64,V(0,0,0),null,q,{side:THREE.DoubleSide}); return q; });
    g.userData.f37=t=>{ breathe(m,t); p.armR.rotation.x=-1.15+Math.sin(t*3)*.18; p.armR.rotation.z=Math.sin(t*1.5)*.12; p.elbowR.rotation.x=-.35; p.armL.rotation.x=.05; pg.forEach((q,i)=>{ const a=Math.PI*(.02+.96*((i+.5)/5)); q.position.set(Math.cos(a)*1.25,1.75+Math.sin(a)*1.35+Math.sin(t*1.6+i)*.07,-.4); q.rotation.z=(a-Math.PI/2)*.5+Math.sin(t*1.2+i)*.06; }); };
    return P.fin(g,{battleHeight:3.7,focus50:p.head,hide50:[p.handL,p.handR]}); };

  /* Ash: Uri burnt down to grey, embers in the cracks, holding a steering wheel that steers nothing */
  B.fred=()=>{ const g=new THREE.Group(), m=person({skin:0x8c8a90,shirt:0x47454e,pants:0x34323a,hair:0x1c1a20,accent:0xff7a3a},{hair:'spiky',top:'hoodie',eye:0xff8a3a,feet:'sneaker',tee:0x5a3a34,bag:true},1.7), p=joints(m); g.add(m);
    const w=grp(p.torso,0,.28,.46); w.rotation.x=-.45; w.add(new K().add(new THREE.TorusGeometry(.24,.028,10,30),0x201c22,V(0,0,0)).add(G.cyl(.06,.06,.04,16),0x6a666e,V(0,0,0),[Math.PI/2,0,0]).add(G.box,0x4a464e,V(0,0,0),null,V(.44,.035,.02)).add(G.box,0x4a464e,V(0,-.11,0),null,V(.035,.22,.02)).mesh(SH));
    const cable=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,0,-.02),V(.05,-.2,.02),V(-.06,-.45,.06),V(.04,-.62,.1)]),14,.014,6),std(0x18161a)); w.add(cable);
    const N=46, pos=new Float32Array(N*3), sd=[]; for(let i=0;i<N;i++) sd.push([Math.random()*6.28,.35+Math.random()*.9,Math.random(),.25+Math.random()*.3]); const pgx=new THREE.BufferGeometry(); pgx.setAttribute('position',new THREE.BufferAttribute(pos,3)); const em=new THREE.Points(pgx,new THREE.PointsMaterial({color:0xff8a4a,size:.075,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending})); em.frustumCulled=false; g.add(em);
    const smoke=[0,1,2,3].map(i=>{ const s=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshBasicMaterial({color:0x55525c,transparent:true,opacity:.2,depthWrite:false})); g.add(s); return s; });
    g.userData.f37=t=>{ breathe(m,t); p.head.rotation.x=.16; const s=Math.sin(t*.9)*.7; w.rotation.z=s; [['armL','elbowL',-1],['armR','elbowR',1]].forEach(([a,e,d])=>{ p[a].rotation.x=-.75+d*s*.12; p[a].rotation.z=-d*.12; p[e].rotation.x=-.75; });
      for(let i=0;i<N;i++){ const [a,r,ph,sp]=sd[i], q=(t*sp+ph)%1; pos[i*3]=Math.cos(a+t*.4)*r*(1-q*.5); pos[i*3+1]=q*3.6; pos[i*3+2]=Math.sin(a+t*.4)*r*.7; } pgx.attributes.position.needsUpdate=true;
      smoke.forEach((o,i)=>{ const q=(t*.12+i/4)%1; o.position.set(Math.sin(i*2.2+t*.3)*.7,.15+q*.7,Math.cos(i*1.8)*.45); o.scale.set(.6+q*.5,.18+q*.2,.5+q*.4); o.material.opacity=.24*(1-q); }); };
    return P.fin(g,{battleHeight:3.4,focus50:p.head,hide50:[p.handL,p.handR]}); };

  /* Director Bypass: a counter, behind it another counter, and a man pointing past you */
  B.director=()=>{ const g=new THREE.Group(), m=person({skin:0xe8c09a,shirt:0x5a3d6e,pants:0x2f2a3a,hair:0xb8b4b0,accent:0xffd23f},{hair:'slick',top:'vest',tee:0xf4efe2,glasses:true},1.55), p=joints(m); m.position.set(0,.75,-.75); g.add(m); const k=new K();
    [[0,.55,.55,2.5,0x8a5a36],[0,.95,-.15,2.1,0x74482a]].forEach(([x,h,z,w,c])=>{ k.add(G.box,c,V(x,h/2+.02,z),null,V(w,h,.42)).add(G.box,0xc99a62,V(x,h+.05,z),null,V(w+.14,.08,.54)); for(let i=0;i<4;i++) k.add(G.box,0x5a3820,V(x-w*.36+i*w*.24,h*.5,z+.22),null,V(w*.19,h*.66,.02)); });
    k.add(G.cyl(.1,.12,.05,16),0xc9a23a,V(-.8,.64,.55)).add(G.sph,0xe8c15a,V(-.8,.68,.55),null,V(.09,.07,.09)); for(let i=0;i<7;i++) k.add(G.box,i%2?0xfaf6ea:0xeadfc4,V(.75+(i%3-1)*.02,1.05+i*.035,-.15),[0,(i%3-1)*.12,0],V(.34,.03,.26)); g.add(k.mesh(SH));
    P.plate(P.label('הבא בתור',{w:256,h:72,bg:'#2a1e34',fg:'#ffd23f',font:42}),.95,.27,V(0,.34,.785),null,g); P.plate(P.label('לא כאן',{w:200,h:72,bg:'#c0392b',fg:'#fff',font:42}),.6,.21,V(-.55,.72,.075),null,g);
    const ar=[-1,1].map(s=>{ const q=grp(g,s*1.05,2.35,-.8); q.add(new K().add(G.box,0xffd23f,V(0,0,0),null,V(.5,.16,.06)).add(G.cone(.2,.3,3),0xffd23f,V(s*.38,0,0),[0,0,-s*Math.PI/2],V(1,1,.3)).mesh(SH)); return q; });
    g.userData.f37=t=>{ breathe(m,t); p.armR.rotation.x=-1.5+Math.sin(t*2)*.1; p.armR.rotation.z=.25; p.elbowR.rotation.x=-.05; p.armL.rotation.x=-.5; p.elbowL.rotation.x=-.9; ar.forEach((q,i)=>{ const s=i?1:-1; q.position.x=s*(1.05+Math.abs(Math.sin(t*2.4))*.16); q.rotation.y=Math.sin(t*.8+i)*.25; }); };
    return P.fin(g,{battleHeight:3.7,focus50:p.head,hide50:[p.handL,p.handR]}); };

  /* the Threshold: half cut stone, half fog, and a lantern in the stone hand */
  B.bridge_keeper=()=>{ const g=new THREE.Group(), body=grp(g,0,.1,0), k=new K(), st=[0xb9a88a,0xa39274,0xcbbb9c,0x94846a];
    const blk=(x,y,z,w,h,d,i,r)=>k.add(G.box,st[i%4],V(x,y,z),[0,(i%3-1)*.06,r||((i%5-2)*.02)],V(w,h,d));
    for(let r=0;r<5;r++) for(let c=0;c<2;c++) blk(-.72+c*.46+(r%2)*.08,1.45+r*.33,0,.46,.31,.72-Math.abs(r-2)*.05,r*2+c); [0,1,2,3].forEach(i=>blk(-.5,.18+i*.33,0,.5-i*.02,.31,.56,i+3)); blk(-.24,3.2,.02,.5,.55,.56,1); blk(-.34,3.52,0,.4,.16,.5,2); for(let i=0;i<7;i++) k.add(G.sph,0x5e7a44,V(-.9+i*.13,3.08-(i%3)*.75,.33),null,V(.11,.05,.06));
    body.add(k.mesh()); const arm=grp(body,-1.02,2.85,0), ak=new K(); [0,1,2,3].forEach(i=>ak.add(G.box,st[(i+1)%4],V(0,-.2-i*.34,0),[0,i*.1,0],V(.34,.32,.36))); arm.add(ak.mesh());
    const lan=grp(arm,0,-1.45,.24); lan.add(new K().add(G.cyl(.16,.18,.05,8),0x3a2f24,V(0,-.42,0)).add(G.cone(.2,.16,8),0x3a2f24,V(0,-.02,0)).add(G.cyl(.012,.012,.36,4),0x3a2f24,V(.13,-.24,0)).add(G.cyl(.012,.012,.36,4),0x3a2f24,V(-.13,-.24,0)).mesh(SH)); const fl=new THREE.Mesh(new THREE.SphereGeometry(.1,12,10),P.basic(0xffd27a)); fl.position.y=-.25; lan.add(fl);
    const mat=()=>new THREE.MeshStandardMaterial({color:0xcfe0ff,emissive:0x5a6aa8,emissiveIntensity:.5,transparent:true,opacity:.4,roughness:1,depthWrite:false}), fog=[]; [[.3,3.2,.34],[.5,2.75,.5],[.45,2.2,.55],[.42,1.65,.5],[.45,1.1,.42],[.48,.6,.38],[.55,.2,.5],[1.0,2.6,.32],[1.2,2.1,.28],[1.3,1.65,.24]].forEach(([x,y,r],i)=>{ const s=new THREE.Mesh(new THREE.SphereGeometry(1,18,14),mat()); body.add(s); fog.push({s,x,y,r,i}); });
    const e=[[-.2,0xffd27a],[.24,0x9fd0ff]].map(([x,c])=>{ const o=new THREE.Mesh(new THREE.SphereGeometry(.075,14,10),P.basic(c)); o.position.set(x,3.22,.33); body.add(o); return o; });
    g.userData.f37=t=>{ body.rotation.z=Math.sin(t*.7)*.025; arm.rotation.x=-.45+Math.sin(t*.9)*.12; lan.rotation.x=.45+Math.sin(t*1.7)*.15; fog.forEach(f=>{ const q=f.r*(1+Math.sin(t*1.3+f.i)*.09); f.s.scale.set(q*1.15,q,q); f.s.position.set(f.x+Math.sin(t*.8+f.i*1.4)*.09,f.y+Math.cos(t*.7+f.i)*.05,Math.sin(f.i*2.1)*.12); }); e.forEach(o=>o.scale.y=Math.sin(t*.9)>.985?.1:1); fl.scale.setScalar(1+Math.sin(t*11)*.1); };
    return P.fin(g,{battleHeight:3.8}); };

  /* the Closed Circle: a dining-hall table and three familiar people talking around you, not to you */
  B.kibbutz_group=()=>{ const g=new THREE.Group(), k=new K(); const W=[[{skin:0xd9a77c,shirt:0x5e7a4a,pants:0x4a4236,hair:0x3a2a20},{hair:'short',top:'flannel',feet:'boot'},-1.0,-.35,.5],[{skin:0xf0c8a4,shirt:0xb86a8a,pants:0x4a4a66,hair:0x8a4a2a},{hair:'bun',top:'cardigan',lash:true},0,-.75,0],[{skin:0xc8926a,shirt:0x4a78a0,pants:0x3a3a42,hair:0x1e1a1c},{hair:'messy',top:'tee',feet:'sneaker'},1.0,-.35,-.5]];
    const ms=W.map(([s,l,x,z,r])=>{ const m=person(s,l,1.3); m.position.set(x,0,z); m.rotation.y=r; g.add(m); return m; });
    k.add(G.box,0xd8c8a4,V(0,.92,.45),null,V(2.5,.09,.85)).add(G.box,0xf4efe2,V(0,.972,.45),null,V(2.3,.012,.7)); [[-1.1,.15],[1.1,.15],[-1.1,.75],[1.1,.75]].forEach(([x,z])=>k.add(G.cyl(.04,.05,.9,8),0x7a7f86,V(x,.45,z))); [-.75,0,.75].forEach((x,i)=>{ k.add(G.box,0xd98a3a,V(x,1.0,.45),null,V(.5,.03,.34)).add(G.cyl(.12,.09,.06,18),0xffffff,V(x-.08,1.04,.45)).add(G.sph,[0x8a3a2a,0x5e8a3a,0xe8b84a][i],V(x-.08,1.07,.45),null,V(.09,.05,.09)).add(G.cyl(.04,.035,.13,12),0x9fd8ff,V(x+.16,1.08,.42)); }); g.add(k.mesh());
    const bub=['אתה יודע…','כולם אומרים','לא אמרנו כלום'].map((t,i)=>{ const q=grp(g,(i-1)*1.0,2.85+(i%2)*.32,-.2); P.plate(P.label(t,{w:300,h:84,bg:'#fff',fg:'#2a1e34',font:38}),.98,.27,V(0,0,0),null,q,{transparent:true}); return q; });
    g.userData.f37=t=>{ const who=Math.floor(t/1.4)%3; ms.forEach((m,i)=>{ breathe(m,t,i*2); const p=joints(m); p.head.rotation.y=(who-i)*.55; p.armR.rotation.x=-.55-(i===who?Math.abs(Math.sin(t*4))*.5:0); p.elbowR.rotation.x=-.9; p.armL.rotation.x=-.5; p.elbowL.rotation.x=-.8; }); bub.forEach((q,i)=>{ const s=i===who?1:.001; q.scale.setScalar(q.scale.x+(s-q.scale.x)*.2); }); };
    return P.fin(g,{battleHeight:3.3}); };

  /* the Echo Choir: small houses in choir robes, windows for eyes, doors for mouths */
  B.citychoir=()=>{ const g=new THREE.Group(), C=[0xe76f51,0xf4a261,0x2a9d8f,0x8a6fb8,0xe9c46a,0x5e9ad0], hs=[]; const step=new K().add(G.box,0x5a4030,V(0,.12,.2),null,V(3.1,.24,1.0)).add(G.box,0x6a4c38,V(0,.36,-.35),null,V(3.1,.72,.7)); g.add(step.mesh());
    for(let i=0;i<6;i++){ const back=i>2, x=((i%3)-1)*1.0+(back?0:0), h=grp(g,x,back?.72:.24,back?-.35:.3), b=grp(h), s=back?1.12:.95, k=new K().add(G.box,C[i],V(0,.6*s,0),null,V(.74,1.2*s,.5)).add(G.cone(.62,.5,4),0x9a3b2c,V(0,1.42*s,0),[0,Math.PI/4,0],V(1,1,.75)).add(G.box,0xf4efe2,V(0,.3*s,.26),[0,0,0],V(.5,.36,.03)).add(G.box,0x4a3a5a,V(0,.3*s,.28),null,V(.02,.34,.02)); P.eyes(k,{y:.95*s,z:.25,r:.1,x:.17}); P.brows(k,{y:1.1*s,z:.28,x:.17,w:.13,ang:.35}); b.add(k.mesh());
      const mo=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),P.basic(0x3a1218)); mo.position.set(0,.68*s,.25); b.add(mo); hs.push({b,mo,i}); }
    const nt=['וואו?','ראיתם?','אהבתם?','♪','♫'].map((t,i)=>{ const q=grp(g); P.plate(P.tex('ch50'+t,192,80,(c)=>{ c.clearRect(0,0,192,80); c.font='900 46px system-ui'; c.textAlign='center'; c.textBaseline='middle'; c.lineWidth=9; c.strokeStyle='#1a1024'; c.strokeText(t,96,42); c.fillStyle=['#ffe066','#ff9ad0','#8af0ff','#fff','#ffe066'][i]; c.fillText(t,96,42); }),.75,.31,V(0,0,0),null,q,{transparent:true,depthWrite:false}); return q; });
    g.userData.f37=(t,mv)=>{ hs.forEach(o=>{ const s=Math.max(0,Math.sin(t*3.2+o.i*1.05)); o.mo.scale.set(.7+s*.25,.18+s*1.05,.3); o.b.scale.y=1+s*.06; o.b.rotation.z=Math.sin(t*1.6+(o.i%3))*.05; }); nt.forEach((q,i)=>{ const k=(t*.22+i/5)%1; q.position.set(Math.sin(i*2.5+t*.4)*1.2,2.5+k*1.1,.3); q.children[0].material.opacity=Math.sin(k*Math.PI); }); };
    return P.fin(g,{battleHeight:3.8}); };

  /* the Echo Wall: neither white nor painted, exactly in between, and it looks back */
  B.answerwall=()=>{ const g=new THREE.Group(), body=grp(g), k=new K(); for(let r=0;r<6;r++) for(let c=0;c<5;c++){ const x=(c-2)*.62+(r%2?.15:-.15), n=(c*7+r*5)%4; k.add(G.box,[0xb9b0a0,0xa89e8d,0xa0978a,0xc6bdad][n],V(x,.28+r*.52,0),null,V(.6,.5,.5+n*.03)); } k.add(G.box,0x9a917f,V(0,.03,0),null,V(3.4,.1,.75)); body.add(k.mesh());
    const art=P.tex('wall50',512,480,(c,w,h)=>{ c.clearRect(0,0,w,h); const col=['#ff4fa3','#ffb36b','#6ee7ff','#b18cff','#7ef0a6','#ffe066']; for(let i=0;i<26;i++){ const x=w*.5+(i%7)*w*.075, y=30+((i*83)%(h-60)); c.strokeStyle=col[i%6]; c.lineWidth=16+(i*7)%22; c.lineCap='round'; c.globalAlpha=.85; c.beginPath(); c.moveTo(x,y); c.bezierCurveTo(x+40,y-50,x+60,y+60,x+110,y-10+(i%3)*20); c.stroke(); if(i%3===0){ c.beginPath(); c.moveTo(x+20,y); c.lineTo(x+20,y+50+(i*11)%60); c.lineWidth=5; c.stroke(); } } c.globalAlpha=1; }); const pl=P.plate(art,3.0,2.85,V(.05,1.62,.33),null,body,{transparent:true,depthWrite:false}); pl.renderOrder=1;
    const ek=[-1,1].map(s=>{ const e=grp(body,s*.68,2.05,.34); e.add(new K().add(G.sph,0xfbf8f0,V(0,0,0),null,V(.4,.3,.12)).mesh()); const ir=grp(e,0,0,.09); ir.add(new K().add(G.sph,s<0?0x6a6a72:0xff4fa3,V(0,0,0),null,V(.17,.17,.05)).add(G.sph,0x100c14,V(0,0,.035),null,V(.09,.09,.03)).add(G.sph,0xffffff,V(-.05,.06,.06),null,V(.035,.035,.015)).mesh(SH)); const lid=new THREE.Mesh(new THREE.BoxGeometry(.86,.34,.14),std(s<0?0xd6cdbd:0xcfa6c8)); lid.position.set(0,.36,.04); e.add(lid); return {e,ir,lid}; });
    const mo=grp(body,0,1.05,.34), lip=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),P.basic(0x2a1424)); mo.add(lip); const q=grp(body,0,3.55,0); P.plate(P.tex('q50',128,160,c=>{ c.clearRect(0,0,128,160); c.font='900 140px system-ui'; c.textAlign='center'; c.textBaseline='middle'; c.lineWidth=14; c.strokeStyle='#2a1434'; c.strokeText('?',64,84); c.fillStyle='#ffe066'; c.fillText('?',64,84); }),.55,.69,V(0,0,0),null,q,{transparent:true});
    g.userData.f37=t=>{ body.rotation.z=Math.sin(t*.8)*.012; ek.forEach((o,i)=>{ o.ir.position.x=Math.sin(t*.8)*.12; o.ir.position.y=Math.sin(t*.5)*.05; o.lid.position.y=Math.sin(t*.9)>.98?.1:.36; }); const s=.5+.5*Math.sin(t*4.2)*Math.sin(t*.9); lip.scale.set(.42-s*.08,.05+s*.15,.05); q.position.y=3.55+Math.sin(t*1.7)*.09; q.rotation.y=Math.sin(t*1.1)*.5; };
    return P.fin(g,{battleHeight:4.2}); };

  // in battle a foe faces the party, side-on to the camera: the flat ones open towards the player
  const TURN={vaad:-.95,citychoir:-.95,answerwall:-1.0,director:-.8,bridge_keeper:-.85,client:-.7,kibbutz_group:-.75,uniform:-.5,eraser:-.45,fred:-.45};
  function install(){ if(window.__LM50X__) return; if(!(window.__LM50C__&&window.__LM46_parts&&window.LM40&&typeof window.buildBoss==='function')){ setTimeout(install,60); return; } window.__LM50X__=true;
    P=window.__LM46_parts; P.init(); L=window.LM40; ({Kit:K,G,V}=L); SH=L.MAT_SHINY; const raw=window.buildBoss; window.buildBoss=function(id){ if(B[id]){ try{ const m=B[id](), o=new THREE.Group(); m.rotation.y=TURN[id]||-.35; o.add(m); Object.assign(o.userData,m.userData); o.userData.turn50=m.rotation.y; return o; }catch(e){ console.warn('[LM50 boss '+id+']',e); } } return raw.apply(this,arguments); }; window.LM50X=B; }
  const later=()=>setTimeout(()=>setTimeout(install,30),0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();

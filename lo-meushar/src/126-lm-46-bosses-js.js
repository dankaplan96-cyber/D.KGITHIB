
/* 0.46 — the bosses and Zamir-7 (see lm-46-cast-js). */
(function(){
  'use strict';
  let K,G,MAT,SH,V,P;
  const PAL=['#ff4fa3','#ffb36b','#6ee7ff','#b18cff','#7ef0a6','#ffe066','#ff6b6b'];
  function glowSprite(col,s,op){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:P.tex('glow46',64,64,(c)=>{ const gr=c.createRadialGradient(32,32,1,32,32,31); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.35,'rgba(255,255,255,.45)'); gr.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=gr; c.fillRect(0,0,64,64); }),color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:op==null?.8:op})); sp.scale.set(s,s,1); return sp; }
  const lamp=(col,r)=>new THREE.Mesh(new THREE.SphereGeometry(r,14,10),new THREE.MeshBasicMaterial({color:col}));
  function puffs(parent,n,col,op){ const a=[]; for(let i=0;i<n;i++){ const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,10),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false})); parent.add(m); a.push({m,ph:i/n}); } return a; }
  function runPuffs(list,t,x,y,z,rise,spread,size){ list.forEach((p,i)=>{ const k=(t*.35+p.ph)%1; p.m.position.set(x+Math.sin(i*2.3+t)*spread*k,y+k*rise,z+Math.cos(i*1.7)*spread*k*.5); const s=size*(.4+k*1.2); p.m.scale.set(s,s,s); p.m.material.opacity=(1-k)*.42; }); }

  /* ---------- the Iron Raven: rusted wings, broken cages, old flight engines, an empty cage in the chest ---------- */
  function birdking(){
    const g=new THREE.Group(), body=new THREE.Group(); body.position.y=1.55; g.add(body);
    const iron=0x3a3e46, rust=0x8a4a2a, brass=0xb08a3a;
    const k=new K().add(window.LM40.lathe([[0,-.9],[.5,-.75],[.72,-.3],[.7,.2],[.5,.7],[.2,.95],[0,1.0]],0,0,22),iron,V(0,0,0),null,V(1,1,.85));
    [[-.4,.1,.5,.18],[.45,-.3,.45,.15],[.1,.55,.4,.12],[-.3,-.55,.45,.14]].forEach(([x,y,z,r])=>k.add(G.sph,rust,V(x,y,z),null,V(r,r*.8,r*.3)));
    for(let i=0;i<14;i++){ const a=-.9+i/13*1.8; k.add(G.cone(.09,.34,4),i%3?0x4a4f58:rust,V(Math.sin(a)*.55,.05-Math.abs(a)*.2,Math.cos(a)*.42+.05),[1.2,a,0],V(1,1,.35)); }
    // the empty cage in the chest, door hanging open
    k.add(new THREE.TorusGeometry(.32,.025,6,20),brass,V(0,.32,.35),[Math.PI/2,0,0]).add(new THREE.TorusGeometry(.32,.025,6,20),brass,V(0,-.38,.35),[Math.PI/2,0,0]);
    for(let i=0;i<9;i++){ const a=i/9*Math.PI*2; if(i===0) continue; k.add(G.cyl(.014,.014,.7,6),brass,V(Math.sin(a)*.32,-.03,.35+Math.cos(a)*.32)); }
    k.add(G.box,brass,V(.2,-.03,.78),[0,-.9,0],V(.02,.66,.3));
    body.add(k.mesh(SH));
    const perch=lamp(0xffd36a,.04); perch.position.set(0,-.1,.4); body.add(perch); const pg=glowSprite(0xffc36a,.6,.5); pg.position.copy(perch.position); body.add(pg);
    // head: crown, beak, ember eyes
    const head=new THREE.Group(); head.position.set(0,1.05,.25); body.add(head);
    const hk=new K().add(G.sph,iron,V(0,0,0),null,V(.34,.32,.34)).add(G.cone(.13,.6,8),brass,V(0,-.06,.44),[Math.PI/2,0,0],V(1,1,.7)).add(G.cone(.09,.3,8),0x8a6a2a,V(0,-.14,.36),[Math.PI/2+.25,0,0],V(1,1,.6))
      .add(G.cyl(.2,.24,.1,14),brass,V(0,.3,0));
    for(let i=0;i<5;i++){ const a=i/5*Math.PI*2; hk.add(G.cone(.05,.18,4),brass,V(Math.sin(a)*.19,.43,Math.cos(a)*.19)); }
    for(let i=0;i<5;i++) hk.add(G.cone(.05,.3,4),0x2a2e34,V(0,.15-i*.02,-.3-i*.05),[-1.1-i*.1,0,(i-2)*.25]);
    head.add(hk.mesh(SH)); [-1,1].forEach(s=>{ const e=lamp(0xff5a2a,.05); e.position.set(s*.17,.06,.27); head.add(e); const eg=glowSprite(0xff6a2a,.35,.7); eg.position.copy(e.position); head.add(eg); });
    // wings: fanned rusty blades with an old engine on each
    const wings=[-1,1].map(s=>{ const w=new THREE.Group(); w.position.set(s*.62,.35,-.05); body.add(w); const wk=new K();
      for(let i=0;i<7;i++){ const l=1.0+i*.22, a=.15+i*.13; wk.add(G.box,i%2?0x4a4f58:iron,V(s*(Math.cos(a)*l*.5),Math.sin(a)*l*.5-.1,-i*.02),[0,0,s*a],V(l,.12,.05)); wk.add(G.box,rust,V(s*(Math.cos(a)*l*.95),Math.sin(a)*l*.95-.1,-i*.02+.03),[0,0,s*a],V(.18,.1,.04)); }
      wk.add(G.cyl(.14,.16,.5,12),0x5a5f68,V(s*.9,.12,.12),[Math.PI/2,0,0]).add(G.cyl(.16,.16,.06,12),brass,V(s*.9,.12,.38),[Math.PI/2,0,0]);
      w.add(wk.mesh(SH)); const prop=new THREE.Group(); prop.position.set(s*.9,.12,.42); w.add(prop);
      prop.add(new K().add(G.box,0x2a2e34,V(0,0,0),null,V(.5,.06,.02)).add(G.box,0x2a2e34,V(0,0,0),null,V(.06,.5,.02)).mesh(SH)); w.userData.prop=prop; return w; });
    // tail and talons
    const tk=new K(); for(let i=0;i<5;i++) tk.add(G.box,i%2?rust:iron,V((i-2)*.12,-.75,-.55-Math.abs(i-2)*.04),[-.6,0,(i-2)*.3],V(.12,.7,.04)); body.add(tk.mesh(SH));
    const legs=[-1,1].map(s=>{ const l=new THREE.Group(); l.position.set(s*.3,-.75,0); body.add(l); const lk=new K().add(G.cyl(.08,.06,.7,10),0x5a5f68,V(0,-.35,0)).add(G.sph,brass,V(0,0,0),null,V(.11,.11,.11));
      [-.5,0,.5].forEach(a=>lk.add(G.cone(.04,.28,6),0x2a2e34,V(Math.sin(a)*.12,-.76,Math.cos(a)*.14),[Math.PI/2+.4,a,0])); lk.add(G.cone(.04,.22,6),0x2a2e34,V(0,-.76,-.14),[-Math.PI/2-.4,0,0]); l.add(lk.mesh(SH)); return l; });
    g.userData.f37=(t,mv)=>{ const f=Math.sin(t*(mv?5:2.2)); wings.forEach((w,i)=>{ const s=i?1:-1; w.rotation.z=s*(.15+f*.35); w.rotation.y=s*Math.sin(t*1.1)*.1; w.userData.prop.rotation.z=t*25*(i?1:-1); });
      body.position.y=1.55+Math.sin(t*2.2)*.06; head.rotation.y=Math.sin(t*.7)*.35; head.rotation.z=Math.sin(t*1.3)*.1; pg.material.opacity=.35+Math.sin(t*3)*.2; legs.forEach((l,i)=>l.rotation.x=Math.sin(t*2.2+i)*.05); };
    return P.fin(g,{battleHeight:4.6}); }

  /* ---------- Judge Pendulum: a tall spring figure; the face is a carousel of masks ---------- */
  function judge(){
    const g=new THREE.Group(), robeCol=0x1d1a24, brass=0xb89040;
    const sk=new K(); for(let i=0;i<9;i++) sk.add(new THREE.TorusGeometry(.32-i*.01,.04,8,24),0x8a8f96,V(Math.sin(i)*.02,.12+i*.11,0),[Math.PI/2,0,0]); const spring=new THREE.Group(); spring.add(sk.mesh(SH)); g.add(spring);
    const body=new THREE.Group(); body.position.y=1.1; g.add(body);
    const k=new K().add(window.LM40.lathe([[0,0],[.62,0],[.58,.4],[.46,1.0],[.34,1.5],[.3,1.75],[0,1.8]],0,0,24),robeCol,V(0,0,0))
      .add(window.LM40.lathe([[0,1.62],[.42,1.62],[.44,1.7],[0,1.76]],0,0,20),0xf4f1ea,V(0,0,0)).add(G.box,0xf4f1ea,V(0,1.5,.3),[.2,0,0],V(.14,.3,.04)).add(G.box,0xf4f1ea,V(-.07,1.42,.31),[.2,0,.15],V(.08,.18,.03)).add(G.box,0xf4f1ea,V(.07,1.42,.31),[.2,0,-.15],V(.08,.18,.03))
      .add(G.box,0x3a2f4a,V(0,.9,.5),null,V(.5,.7,.03)).add(G.box,brass,V(0,.9,.51),null,V(.54,.74,.01));
    for(let i=0;i<6;i++) k.add(G.sph,brass,V(0,1.25-i*.17,.42-i*.015),null,V(.035,.035,.02));
    body.add(k.mesh());
    const pend=new THREE.Group(); pend.position.set(0,1.2,.53); body.add(pend); pend.add(new K().add(G.cyl(.015,.015,.5,6),brass,V(0,-.25,0)).add(G.cyl(.1,.1,.03,20),brass,V(0,-.52,0),[Math.PI/2,0,0]).mesh(SH));
    const glass=new THREE.Mesh(new THREE.PlaneGeometry(.5,.7),P.ghost(0xbfe9ff,.18)); glass.position.set(0,.9,.54); body.add(glass);
    // head: a powdered wig and three masks on a turning hub (teacher, critic, stranger)
    const head=new THREE.Group(); head.position.y=2.05; body.add(head);
    const wk=new K().add(G.sph,0xeae6dc,V(0,.12,-.02),null,V(.3,.26,.28)); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; wk.add(G.sph,0xf4f1ea,V(Math.sin(a)*.28,-.05-(i%2)*.06,Math.cos(a)*.24-.04),null,V(.1,.11,.1)); } head.add(wk.mesh());
    const hub=new THREE.Group(); head.add(hub);
    [['teacher',0xf2e6d0],['critic',0xe9d4d4],['stranger',0xdcdce4]].forEach(([kind,col],i)=>{ const m=new THREE.Group(); m.rotation.y=i*Math.PI*2/3; hub.add(m); const mk=new K().add(G.sph,col,V(0,0,.24),null,V(.2,.24,.1));
      if(kind==='teacher'){ P.eyes(mk,{y:.04,z:.31,r:.04,x:.08}); [-1,1].forEach(s=>mk.add(new THREE.TorusGeometry(.055,.01,6,16),0x2a2a2a,V(s*.08,.04,.34))); mk.add(G.box,0x2a2a2a,V(0,.04,.34),null,V(.05,.01,.01)); P.mouth(mk,{y:-.1,z:.33,r:.04,smile:false}); }
      if(kind==='critic'){ P.eyes(mk,{y:.04,z:.31,r:.045,x:.08,sq:.6}); P.brows(mk,{y:.12,z:.33,ang:-.5,x:.08,w:.08}); P.mouth(mk,{y:-.1,z:.33,r:.05,smile:false,col:0x6a1a1a}); }
      if(kind==='stranger'){ [-1,1].forEach(s=>mk.add(G.sph,0x1a1a22,V(s*.08,.04,.32),null,V(.035,.02,.01))); mk.add(G.box,0x4a4a52,V(0,-.1,.33),null,V(.08,.012,.01)); }
      m.add(mk.mesh()); });
    // arms: gavel and scales
    const armR=new THREE.Group(); armR.position.set(.5,1.6,.05); body.add(armR); armR.add(new K().add(G.cyl(.08,.06,.7,10),robeCol,V(0,-.35,0)).add(G.sph,0xeae6dc,V(0,-.72,0),null,V(.08,.08,.08)).mesh());
    const gavel=new THREE.Group(); gavel.position.set(0,-.74,.05); armR.add(gavel); gavel.add(new K().add(G.cyl(.025,.025,.45,8),0x6a3a20,V(0,0,.2),[Math.PI/2,0,0]).add(G.cyl(.08,.08,.26,14),0x5a2e18,V(0,0,.45),[0,0,Math.PI/2]).add(G.cyl(.085,.085,.04,14),brass,V(.1,0,.45),[0,0,Math.PI/2]).add(G.cyl(.085,.085,.04,14),brass,V(-.1,0,.45),[0,0,Math.PI/2]).mesh(SH));
    const armL=new THREE.Group(); armL.position.set(-.5,1.6,.05); body.add(armL); armL.add(new K().add(G.cyl(.08,.06,.6,10),robeCol,V(0,-.3,0)).add(G.sph,0xeae6dc,V(0,-.62,0),null,V(.08,.08,.08)).mesh()); armL.rotation.set(-.9,0,-.3);
    const scale=new THREE.Group(); scale.position.set(0,-.7,.1); armL.add(scale); const beam=new THREE.Group(); scale.add(beam);
    beam.add(new K().add(G.box,brass,V(0,.2,0),null,V(.8,.03,.03)).add(G.cyl(.015,.015,.2,6),brass,V(0,.1,0)).mesh(SH));
    const pans=[-1,1].map(s=>{ const p=new THREE.Group(); p.position.set(s*.38,.2,0); beam.add(p); p.add(new K().add(G.cyl(.006,.006,.3,4),brass,V(0,-.15,0)).add(G.cyl(.14,.1,.04,16),brass,V(0,-.32,0)).mesh(SH)); return p; });
    g.userData.f37=(t)=>{ hub.rotation.y=t*.8; pend.rotation.z=Math.sin(t*2.4)*.5; const hit=Math.max(0,Math.sin(t*1.6)); armR.rotation.x=-.3-hit*1.1; body.rotation.z=Math.sin(t*.9)*.04; spring.scale.y=1-hit*.08; body.position.y=1.1-hit*.08;
      beam.rotation.z=Math.sin(t*1.1)*.25; pans.forEach(p=>p.rotation.z=-beam.rotation.z); };
    return P.fin(g,{battleHeight:4.6}); }

  /* ---------- Mrs. Steam: a vast caring machine, cradle arms, warm pipes, a smiling porcelain face ---------- */
  function mother(){
    const g=new THREE.Group(), body=new THREE.Group(); g.add(body); const cream=0xe9dcc6, copper=0xb5653d, brass=0xc9a23a;
    const k=new K().add(window.LM40.lathe([[0,0],[.95,.05],[1.15,.5],[1.1,1.3],[.85,2.0],[.6,2.3],[0,2.35]],0,0,26),cream,V(0,.35,0))
      .add(G.cyl(1.0,1.05,.18,26),copper,V(0,.45,0)).add(G.cyl(.92,.95,.12,26),copper,V(0,1.55,0)).add(G.cyl(1.1,1.1,.3,26),0x3a3036,V(0,.2,0));
    for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; k.add(G.cyl(.18,.18,.14,14),0x2a2226,V(Math.sin(a)*.95,.14,Math.cos(a)*.95),[0,0,Math.PI/2],V(1,1,1)); }
    k.add(G.box,0xffffff,V(0,1.0,.98),[-.08,0,0],V(1.0,1.0,.04)); for(let i=0;i<4;i++) k.add(G.box,0xf2c4d0,V(0,.62+i*.24,1.01),[-.08,0,0],V(.9,.03,.01));
    [[-.45,1.95],[.45,1.95]].forEach(([x,y])=>{ k.add(G.cyl(.16,.16,.05,20),brass,V(x,y-.35,.78),[Math.PI/2-.3,0,0]).add(G.cyl(.13,.13,.06,20),0xf8f4ea,V(x,y-.35,.8),[Math.PI/2-.3,0,0]); });
    // smokestacks and steam pipes behind
    [-.45,.45].forEach(x=>k.add(G.cyl(.14,.18,1.1,14),copper,V(x,2.6,-.4)).add(G.cyl(.2,.16,.12,14),brass,V(x,3.18,-.4)));
    for(let i=0;i<4;i++) k.add(new THREE.TorusGeometry(.35,.06,8,16,Math.PI),brass,V(i<2?-.98:.98,.9+(i%2)*.6,-.1),[0,Math.PI/2,0]);
    body.add(k.mesh(SH));
    const needles=[-.45,.45].map(x=>{ const n=new THREE.Mesh(new THREE.BoxGeometry(.015,.11,.01),P.basic(0xc0392b)); n.position.set(x,1.6,.86); n.rotation.x=-.3; body.add(n); return n; });
    // porcelain face and a nurse's cap
    const head=new THREE.Group(); head.position.set(0,2.75,.15); body.add(head);
    const hk=new K().add(G.sph,0xf8f4ee,V(0,0,0),null,V(.5,.55,.45)).add(G.sph,0xf6b6c4,V(-.26,-.12,.36),null,V(.1,.07,.04)).add(G.sph,0xf6b6c4,V(.26,-.12,.36),null,V(.1,.07,.04))
      .add(G.box,0xffffff,V(0,.5,-.02),[-.2,0,0],V(.55,.22,.32)).add(G.box,0xd62828,V(0,.53,.13),[-.2,0,0],V(.12,.04,.01)).add(G.box,0xd62828,V(0,.53,.13),[-.2,0,0],V(.04,.12,.01));
    P.closedEyes(hk,{y:.06,z:.42,r:.08,x:.18}); P.mouth(hk,{y:-.2,z:.42,r:.11,smile:true,col:0xb04a5a,t:.02});
    for(let i=0;i<6;i++){ const a=-1.2+i*.48; hk.add(G.sph,0x8a5a3c,V(Math.sin(a)*.5,.2+Math.cos(a)*.1,-.1+Math.cos(a)*.2),null,V(.14,.14,.14)); }
    head.add(hk.mesh());
    // cradle arms
    const arms=[-1,1].map(s=>{ const a=new THREE.Group(); a.position.set(s*1.05,1.85,.2); body.add(a); const up=new K().add(G.sph,brass,V(0,0,0),null,V(.2,.2,.2)).add(G.cyl(.09,.08,.9,10),copper,V(s*.2,-.4,.25),[.6,0,s*.4]); a.add(up.mesh(SH));
      const fore=new THREE.Group(); fore.position.set(s*.4,-.78,.5); a.add(fore); fore.add(new K().add(G.sph,brass,V(0,0,0),null,V(.13,.13,.13)).add(G.cyl(.07,.07,.6,10),copper,V(0,-.1,.3),[Math.PI/2-.2,0,0]).mesh(SH));
      const cradle=new THREE.Group(); cradle.position.set(0,-.2,.65); fore.add(cradle);
      cradle.add(new K().add(new THREE.SphereGeometry(1,18,10,0,Math.PI*2,Math.PI/2,Math.PI/2),0xd9c9a8,V(0,0,0),null,V(.38,.22,.26)).add(new THREE.TorusGeometry(.38,.03,6,24),brass,V(0,0,0),[Math.PI/2,0,0],V(1,.68,1))
        .add(G.sph,[0xf4a6c8,0xa8d8f4][s>0?1:0],V(0,.02,0),null,V(.3,.08,.2)).add(G.sph,0xf3d6c0,V(.12,.08,0),null,V(.08,.08,.08)).mesh()); return {a,fore,cradle}; });
    const steam=puffs(body,8,0xf4f4f6,.5);
    g.userData.f37=(t)=>{ arms.forEach(({cradle,a},i)=>{ cradle.rotation.z=Math.sin(t*1.6+i*Math.PI)*.3; a.rotation.x=Math.sin(t*.8+i)*.08; }); head.rotation.z=Math.sin(t*.9)*.08; head.rotation.y=Math.sin(t*.5)*.15;
      needles.forEach((n,i)=>n.rotation.z=Math.sin(t*(1.5+i))*.8); runPuffs(steam,t,(Math.floor(t*.35+.5)%2?-.45:.45),3.35,-.4,2.2,.6,.35); body.position.y=Math.abs(Math.sin(t*1.6))*.03; };
    return P.fin(g,{battleHeight:4.8}); }

  /* ---------- the Memory Drinker: a pale glowing bell, trailing tentacles and empty crystal shells ---------- */
  function leech(){
    const g=new THREE.Group(), body=new THREE.Group(); body.position.y=2.2; g.add(body);
    const bell=new THREE.Mesh(window.LM40.lathe([[0,.9],[.5,.82],[.85,.55],[1.0,.15],[.95,-.05],[.8,-.12],[0,-.05]],0,0,28),new THREE.MeshStandardMaterial({color:0xcfe9f2,transparent:true,opacity:.55,roughness:.15,emissive:0x2a6a7a,emissiveIntensity:.55,side:THREE.DoubleSide,depthWrite:false}));
    body.add(bell); const core=lamp(0xe8fbff,.3); core.position.y=.35; body.add(core); const cg=glowSprite(0x9ff0ff,2.4,.6); cg.position.y=.35; body.add(cg);
    const rk=new K(); for(let i=0;i<18;i++){ const a=i/18*Math.PI*2; rk.add(G.sph,i%2?0xa8d8e8:0xdff4fa,V(Math.sin(a)*.92,-.08,Math.cos(a)*.92),null,V(.09,.07,.09)); } body.add(rk.mesh());
    // memories caught inside: tiny glowing orbs
    const mem=[0,1,2,3,4].map(i=>{ const o=lamp(new THREE.Color(PAL[i%PAL.length]).getHex(),.07); body.add(o); return o; });
    // eyes along the rim
    [-.35,-.12,.12,.35].forEach(x=>{ const e=lamp(0x2a1a3a,.05); e.position.set(x,.1,Math.sqrt(Math.max(0,.86-x*x))); body.add(e); });
    const tents=[]; for(let i=0;i<8;i++){ const a=i/8*Math.PI*2, root=new THREE.Group(); root.position.set(Math.sin(a)*.6,-.1,Math.cos(a)*.6); body.add(root); let par=root; const segs=[];
      for(let s=0;s<6;s++){ const sg=new THREE.Group(); sg.position.y=s?-.3:0; par.add(sg); const m=new THREE.Mesh(new THREE.CylinderGeometry(.06-s*.008,.055-s*.008,.32,8),new THREE.MeshStandardMaterial({color:0xbfe4f0,transparent:true,opacity:.7,roughness:.2,emissive:0x1a4a5a,emissiveIntensity:.5}));
        m.position.y=-.15; sg.add(m); segs.push(sg); par=sg; } tents.push({segs,ph:i}); }
    // the trail of empty shells
    const shells=[0,1,2,3,4,5].map(i=>{ const s=new THREE.Mesh(new THREE.ConeGeometry(.18,.45,7,1,true),new THREE.MeshStandardMaterial({color:0xe8f4ff,transparent:true,opacity:.45,roughness:.05,metalness:.3,side:THREE.DoubleSide,depthWrite:false})); g.add(s); return s; });
    g.userData.f37=(t)=>{ const p=1+Math.sin(t*2.2)*.07; bell.scale.set(p,2-p,p); body.position.y=2.2+Math.sin(t*1.1)*.15; cg.material.opacity=.45+Math.sin(t*2.2)*.2;
      tents.forEach(T=>T.segs.forEach((s,j)=>{ s.rotation.x=Math.sin(t*2-j*.6+T.ph)*.25; s.rotation.z=Math.cos(t*1.7-j*.5+T.ph*1.3)*.2; }));
      mem.forEach((m,i)=>{ const a=t*.9+i*1.25; m.position.set(Math.cos(a)*.45,.3+Math.sin(t*1.5+i)*.15,Math.sin(a)*.45); });
      shells.forEach((s,i)=>{ const a=t*.3+i*.7; s.position.set(Math.cos(a)*(1.5+i*.15),1.0+Math.sin(t+i)*.3+i*.12,Math.sin(a)*(1.0+i*.1)-.6); s.rotation.set(t*.5+i,a,.4); }); };
    return P.fin(g,{battleHeight:4.4}); }

  /* ---------- the Silent Train: a ghost locomotive whose board flickers "not now" ---------- */
  function train(){
    const g=new THREE.Group(), body=new THREE.Group(); g.add(body); const dark=0x1f2a2e, brass=0xc9a23a, ghostG=0x9ff5d0;
    const k=new K().add(G.cyl(.75,.75,3.0,24),dark,V(0,1.45,.3),[Math.PI/2,0,0]).add(G.cyl(.8,.8,.25,24),0x151c20,V(0,1.45,1.82),[Math.PI/2,0,0]).add(G.box,0x2a363a,V(0,1.55,-1.55),null,V(1.7,1.9,1.5)).add(G.box,0x151c20,V(0,2.6,-1.55),null,V(1.9,.12,1.7))
      .add(G.cyl(.2,.28,.9,16),0x151c20,V(0,2.45,1.2)).add(G.cyl(.32,.22,.18,16),brass,V(0,2.95,1.2)).add(G.sph,brass,V(0,2.3,.1),null,V(.25,.22,.25)).add(G.box,0x151c20,V(0,.62,.3),null,V(1.3,.3,3.6));
    [-.6,.4,1.3].forEach(z=>k.add(G.cyl(.77,.77,.07,24),brass,V(0,1.45,z),[Math.PI/2,0,0]));
    for(let i=0;i<5;i++) k.add(G.box,0x5a6a6a,V((i-2)*.26,.35,2.1),[-.5,0,0],V(.08,.08,.7)); k.add(G.box,0x3a4a4a,V(0,.55,2.05),[-.5,0,0],V(1.3,.06,.6));
    [-1,1].forEach(s=>{ k.add(G.box,0x9ff5d0,V(s*.86,1.85,-1.35),null,V(.02,.55,.6)); k.add(G.box,0x151c20,V(s*.8,.95,.3),null,V(.06,.12,3.2)); });
    body.add(k.mesh(SH));
    const head=lamp(0xfff3c0,.17); head.position.set(0,1.45,1.96); body.add(head); const hg=glowSprite(0xfff3c0,1.6,.8); hg.position.copy(head.position); body.add(hg);
    // a face: two pale lamp eyes over the smokebox door
    [-1,1].forEach(s=>{ const e=lamp(ghostG,.08); e.position.set(s*.36,1.82,1.9); body.add(e); });
    // the destination board, flickering between three wishes
    const msgs=['לא עכשיו','אולי מחר','עוד תחנה אחת'].map(m=>P.label(m,{w:256,h:72,bg:'#0b1214',fg:'#ffb000',font:36}));
    const board=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.34),new THREE.MeshBasicMaterial({map:msgs[0]})); board.position.set(0,2.35,1.53); board.rotation.x=-.15; body.add(board);
    body.add(new K().add(G.box,0x151c20,V(0,2.35,1.5),[-.15,0,0],V(1.3,.42,.05)).mesh());
    const wheels=[]; [-1,1].forEach(s=>[1.1,.1,-.9].forEach(z=>{ const w=new THREE.Group(); w.position.set(s*.78,.55,z); body.add(w);
      const wk=new K().add(G.cyl(.5,.5,.12,20),0x2a2a2e,V(0,0,0),[0,0,Math.PI/2]).add(new THREE.TorusGeometry(.48,.04,6,24),brass,V(s*.07,0,0),[0,Math.PI/2,0]);
      for(let i=0;i<6;i++) wk.add(G.box,0x5a5f68,V(s*.07,0,0),[i*Math.PI/6,0,0],V(.03,.86,.05)); w.add(wk.mesh(SH)); wheels.push(w); }));
    const rods=[-1,1].map(s=>{ const r=new THREE.Mesh(new THREE.BoxGeometry(.05,.07,2.1),new THREE.MeshStandardMaterial({color:0x8a8f96,metalness:.6,roughness:.3})); r.position.set(s*.9,.55,.1); body.add(r); return r; });
    const aura=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,3.4,20,1,true),P.ghost(ghostG,.08,{side:THREE.DoubleSide,emissive:0x2a6a5a})); aura.rotation.x=Math.PI/2; aura.position.set(0,1.45,.1); body.add(aura);
    const smoke=puffs(body,8,0xcfe9e0,.45);
    let mi=0;
    g.userData.f37=(t,mv)=>{ const sp=mv?6:2.2; wheels.forEach(w=>w.rotation.x=-t*sp); rods.forEach((r,i)=>{ r.position.y=.55+Math.sin(t*sp+i*Math.PI/2)*.22; r.position.z=.1+Math.cos(t*sp+i*Math.PI/2)*.22; });
      body.rotation.z=Math.sin(t*3)*.012; body.position.y=Math.abs(Math.sin(t*sp*2))*.015; const n=Math.floor(t/1.8)%3; if(n!==mi){ mi=n; board.material.map=msgs[n]; board.material.needsUpdate=true; }
      board.material.color.setScalar(Math.sin(t*23)>-.7?1:.35); aura.material.opacity=.06+Math.abs(Math.sin(t*1.3))*.06; hg.material.opacity=.6+Math.sin(t*5)*.15; runPuffs(smoke,t,0,3.1,1.2,2.4,.7,.42); };
    return P.fin(g,{battleHeight:4.2}); }

  /* ---------- the Nail Orchestra: a parade float of smiling puppets that may not stop playing ---------- */
  function parade(){
    const g=new THREE.Group(), gold=0xc9a23a, red=0xa8323e;
    const k=new K().add(G.box,red,V(0,.55,0),null,V(3.2,.5,1.5)).add(G.box,gold,V(0,.82,0),null,V(3.3,.06,1.6)).add(G.box,gold,V(0,.3,.76),null,V(3.2,.05,.02));
    for(let i=0;i<9;i++) k.add(G.cone(.12,.22,3),i%2?gold:0xf4f1ea,V(-1.45+i*.36,.2,.77),[Math.PI,0,0],V(1,1,.2));
    [-1.2,1.2].forEach(x=>[-.6,.6].forEach(z=>k.add(G.cyl(.25,.25,.1,16),0x2a2226,V(x,.2,z),[0,0,Math.PI/2])));
    // the crossbars of the puppeteer above
    k.add(G.box,0x6a4428,V(0,3.4,0),null,V(3.0,.08,.08)).add(G.cyl(.04,.04,2.6,8),0x6a4428,V(-1.55,2.1,-.6)).add(G.cyl(.04,.04,2.6,8),0x6a4428,V(1.55,2.1,-.6)).add(G.box,0x6a4428,V(0,3.4,-.3),null,V(3.2,.06,.6));
    g.add(k.mesh());
    // the big brass drum
    const drum=new THREE.Group(); drum.position.set(0,1.35,-.2); g.add(drum); drum.add(new K().add(G.cyl(.55,.55,.55,24),gold,V(0,0,0),[Math.PI/2,0,0]).add(G.cyl(.56,.56,.04,24),0xf4ede0,V(0,0,.28),[Math.PI/2,0,0]).add(new THREE.TorusGeometry(.56,.03,6,24),red,V(0,0,.29)).mesh(SH));
    // the metronome
    const met=new THREE.Group(); met.position.set(-1.15,.85,-.2); g.add(met); met.add(new K().add(G.cone(.4,1.5,4),0x5a3a22,V(0,.75,0),[0,Math.PI/4,0]).add(G.box,0xf4ede0,V(0,.6,.21),null,V(.28,.7,.02)).mesh());
    const arm=new THREE.Group(); arm.position.set(0,.25,.24); met.add(arm); arm.add(new K().add(G.box,gold,V(0,.55,0),null,V(.04,1.1,.02)).add(G.box,gold,V(0,.75,0),null,V(.14,.12,.04)).mesh(SH));
    // three puppet players with smiling masks screwed on too tight, on strings
    const pups=[[-.4,'trumpet',0xd96a3a],[.75,'violin',0x3a7ab5],[1.25,'cymbal',0x6a9a4a]].map(([x,inst,col],i)=>{ const p=new THREE.Group(); p.position.set(x,.85,.35); g.add(p);
      const pk=new K().add(G.sph,col,V(0,.55,0),null,V(.2,.28,.16)).add(G.cyl(.04,.04,.4,8),0x6a4428,V(-.08,.2,0)).add(G.cyl(.04,.04,.4,8),0x6a4428,V(.08,.2,0)).add(G.sph,0xf4ede0,V(0,1.0,0),null,V(.17,.19,.16))
        .add(G.cone(.17,.3,10),col,V(0,1.27,0)).add(G.sph,0xf4f1ea,V(0,1.42,0),null,V(.05,.05,.05));
      [-1,1].forEach(s=>pk.add(G.sph,0x1a1418,V(s*.06,1.03,.14),null,V(.025,.018,.01))); P.mouth(pk,{y:.93,z:.15,r:.07,smile:true,col:0x8a1f1a,t:.014});
      if(inst==='trumpet') pk.add(G.cyl(.02,.02,.35,8),gold,V(.05,.95,.3),[Math.PI/2,0,0]).add(G.cone(.08,.14,12),gold,V(.05,.95,.5),[-Math.PI/2,0,0]);
      if(inst==='violin') pk.add(G.sph,0x8a4a22,V(-.12,.75,.12),null,V(.1,.16,.04)).add(G.box,0x3a2214,V(-.2,.92,.12),[0,0,.5],V(.03,.3,.02));
      if(inst==='cymbal') [-1,1].forEach(s=>pk.add(G.cyl(.15,.15,.015,16),gold,V(s*.28,.65,.1),[0,0,Math.PI/2]));
      p.add(pk.mesh()); for(let s=0;s<3;s++){ const st=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,2,4),P.basic(0xdddddd)); st.position.set((s-1)*.14,2.0,0); p.add(st); } return p; });
    const conf=[]; for(let i=0;i<14;i++){ const c=new THREE.Mesh(new THREE.PlaneGeometry(.06,.1),new THREE.MeshBasicMaterial({color:new THREE.Color(PAL[i%PAL.length]),side:THREE.DoubleSide})); g.add(c); conf.push(c); }
    g.userData.f37=(t,mv)=>{ arm.rotation.z=Math.sin(t*3.2)*.5; const beat=Math.max(0,Math.sin(t*6.4)); drum.scale.set(1+beat*.04,1+beat*.04,1); pups.forEach((p,i)=>{ p.position.y=.85+Math.abs(Math.sin(t*3.2+i))*.15; p.rotation.z=Math.sin(t*3.2+i)*.12; });
      conf.forEach((c,i)=>{ const k2=((t*.4+i/14)%1); c.position.set(-1.5+((i*0.23)%3),3.2-k2*2.6,-.4+((i*.37)%1)); c.rotation.set(t*3+i,t*2,i); }); g.position.y=0; if(mv) g.rotation.z=Math.sin(t*8)*.02; };
    return P.fin(g,{battleHeight:4.0}); }

  /* ---------- Nova, the falling disco ball: furious, cracked, breaking light into shards ---------- */
  function luna(){
    const g=new THREE.Group(), body=new THREE.Group(); body.position.y=1.9; g.add(body);
    const geo=new THREE.IcosahedronGeometry(1.35,3).toNonIndexed(); const n=geo.attributes.position.count, col=new Float32Array(n*3); const c=new THREE.Color();
    for(let f=0;f<n/3;f++){ const r=Math.random(); c.set(r<.08?0xff8fc7:r<.14?0x8fd8ff:r<.2?0x3a3a46:0xd8dce4).multiplyScalar(.8+Math.random()*.35); for(let v=0;v<3;v++){ col[(f*3+v)*3]=c.r; col[(f*3+v)*3+1]=c.g; col[(f*3+v)*3+2]=c.b; } }
    geo.setAttribute('color',new THREE.BufferAttribute(col,3)); geo.computeVertexNormals();
    const ball=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,metalness:.55,roughness:.18,emissive:0x1a1a2a})); ball.castShadow=true; body.add(ball);
    // an angry face on a dark band
    const fk=new K().add(G.sph,0x1a1622,V(0,.05,1.18),null,V(.75,.38,.2));
    [-1,1].forEach(s=>fk.add(G.box,0x1a1622,V(s*.3,.42,1.16),[0,0,s*-.45],V(.4,.08,.08))); body.add(fk.mesh());
    const eyesM=[-1,1].map(s=>{ const e=lamp(0xff4fa3,.1); e.position.set(s*.28,.12,1.36); body.add(e); const eg=glowSprite(0xff4fa3,.6,.8); eg.position.copy(e.position); body.add(eg); return eg; });
    const mouthM=new THREE.Mesh(new THREE.TorusGeometry(.18,.03,6,14,Math.PI),P.basic(0xff4fa3)); mouthM.position.set(0,-.12,1.35); body.add(mouthM);
    // the broken chain it fell from, and shards on the floor
    const ck=new K(); for(let i=0;i<6;i++) ck.add(new THREE.TorusGeometry(.08,.02,6,12),0x8a8f96,V(.15*Math.sin(i),1.45+i*.15,0),[0,i%2?Math.PI/2:0,0]); body.add(ck.mesh(SH));
    const sh=new K(); for(let i=0;i<14;i++){ const a=i/14*Math.PI*2; sh.add(G.box,i%3?0xd8dce4:0xff8fc7,V(Math.cos(a)*(1.3+(i%3)*.25),.03,Math.sin(a)*(1.1+(i%2)*.3)),[0,a,(i%2)*.4],V(.18,.03,.12)); } g.add(sh.mesh(SH));
    // beams of shattered light
    const beams=new THREE.Group(); body.add(beams); for(let i=0;i<7;i++){ const b=new THREE.Mesh(new THREE.ConeGeometry(.28,3.4,10,1,true),new THREE.MeshBasicMaterial({color:new THREE.Color(PAL[i%PAL.length]),transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
      b.position.y=1.7; const piv=new THREE.Group(); piv.rotation.set(Math.PI/2+.3*Math.sin(i),i*Math.PI*2/7,0); piv.add(b); beams.add(piv); }
    const halo=glowSprite(0xd8c8ff,4.5,.25); body.add(halo);
    g.userData.f37=(t)=>{ ball.rotation.y=t*.35; beams.rotation.y=t*.5; body.position.y=1.9+Math.abs(Math.sin(t*1.6))*.12; const a=.6+Math.sin(t*4)*.3; eyesM.forEach(e=>e.material.opacity=a); mouthM.scale.set(1,1+Math.sin(t*3)*.15,1); halo.material.opacity=.18+Math.sin(t*2)*.08; };
    return P.fin(g,{battleHeight:4.6}); }

  /* ---------- Uri's Shadow: exactly Uri, but without colour, and a taller dark self behind him ---------- */
  function shadow(){
    const g=new THREE.Group(); const me=P.memoryTint(window.buildChar(CHAR_SPECS.eilam),0x8a8a92,1); g.add(me);
    me.traverse(o=>{ if(o.isMesh&&o.material){ o.material.transparent=false; o.material.opacity=1; o.material.depthWrite=true; o.material.emissive=new THREE.Color(0x0a0a0e); } });
    const tall=window.buildChar(CHAR_SPECS.eilam); tall.traverse(o=>{ if(o.isMesh) o.material=new THREE.MeshBasicMaterial({color:0x0a0810,skinning:!!o.isSkinnedMesh,transparent:true,opacity:.55,depthWrite:false}); });
    tall.scale.setScalar(1.55); tall.position.set(0,0,-.9); g.add(tall);
    [-1,1].forEach(s=>{ const e=lamp(0xf4f4ff,.045); e.position.set(s*.075,1.72*1.55,-.9+.2*1.55); g.add(e); });
    const floor=new THREE.Mesh(new THREE.CircleGeometry(1.4,32),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.5,depthWrite:false})); floor.rotation.x=-Math.PI/2; floor.position.y=.02; floor.scale.set(1,1.6,1); g.add(floor);
    const motes=[]; for(let i=0;i<10;i++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(.08,.08),new THREE.MeshBasicMaterial({color:0x6a6a72,transparent:true,opacity:.6,side:THREE.DoubleSide})); g.add(m); motes.push(m); }
    const TP=tall.userData.parts||{};
    g.userData.f37=(t)=>{ tall.rotation.y=Math.sin(t*.6)*.12; if(TP.armL) TP.armL.rotation.z=-.3-Math.sin(t*.8)*.25; if(TP.armR) TP.armR.rotation.z=.3+Math.sin(t*.8)*.25; if(TP.head) TP.head.rotation.x=.25;
      motes.forEach((m,i)=>{ const k=((t*.25+i/10)%1); m.position.set(Math.sin(i*2.1)*.6,.4+k*2.6,Math.cos(i*1.3)*.4); m.material.opacity=.6*(1-k); m.rotation.set(t+i,t*.7,0); }); };
    return P.fin(g,{battleHeight:4.8}); }

  /* ---------- Zamir-7: a brass poet robot on the party rig ---------- */
  function robot(spec){
    const g=window.LM40.build(Object.assign({},spec,{robot:false,noHead:true,skin:0xc99a4b,shirt:0x2c5a63,pants:0x3b2d27,accent:0xffd166,look:{hair:'bald',top:'vest',feet:'boot',eye:0x4a4a4a,tee:0xc99a4b}}));
    const p=g.userData.parts||{}; const brass=new THREE.Color(0xc99a4b), bronze=new THREE.Color(0x8a6a3a); const inTorso=new Set(); if(p.torso) p.torso.traverse(o=>inTorso.add(o));
    g.traverse(o=>{ if(!o.isMesh||o.isSkinnedMesh||!o.geometry||!o.geometry.attributes.color) return; if(p.head&&p.head.getObjectById(o.id)) return; const a=o.geometry.attributes.color, base=inTorso.has(o)?brass:bronze, c=new THREE.Color();
      for(let i=0;i<a.count;i++){ const l=a.getX(i)*.3+a.getY(i)*.59+a.getZ(i)*.11; c.copy(o.isSkinnedMesh&&Math.abs(o.geometry.attributes.position.getX(i))>.17?bronze:base).multiplyScalar(.55+Math.min(1,l*1.4)*.6); a.setXYZ(i,c.r,c.g,c.b); } a.needsUpdate=true; if(o.isSkinnedMesh){ o.material=SH.clone(); o.material.skinning=true; } else o.material=SH; });
    if(p.head){ while(p.head.children.length) p.head.remove(p.head.children[0]);
      const hk=new K().add(G.box,0xc99a4b,V(0,.02,0),null,V(.3,.27,.27)).add(G.sph,0xc99a4b,V(0,.14,0),null,V(.15,.06,.135)).add(G.box,0x1a1622,V(0,.04,.135),null,V(.25,.09,.02))
        .add(G.cyl(.05,.05,.04,12),0x8a6a3a,V(-.16,.02,0),[0,0,Math.PI/2]).add(G.cyl(.05,.05,.04,12),0x8a6a3a,V(.16,.02,0),[0,0,Math.PI/2]).add(G.cyl(.012,.012,.2,6),0x8a6a3a,V(0,.27,0));
      for(let i=0;i<4;i++) hk.add(G.box,0x5a4a2a,V(0,-.07,.137),null,V(.12,.012,.01)).add(G.box,0x5a4a2a,V(-.045+i*.03,-.07,.137),null,V(.012,.05,.01));
      [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([x,y])=>hk.add(G.sphLo,0x8a6a3a,V(x*.13,y*.11,.137),null,V(.012,.012,.008)));
      p.head.add(hk.mesh(SH)); const eyes=[-1,1].map(s=>{ const e=lamp(0x6ee7ff,.03); e.position.set(s*.06,.04,.15); p.head.add(e); return e; });
      const bulb=lamp(0xff4fa3,.035); bulb.position.y=.38; p.head.add(bulb); const bg=glowSprite(0xff4fa3,.22,.7); bg.position.y=.38; p.head.add(bg);
      g.userData.lm46eyes=eyes; g.userData.lm46bulb=bg; }
    if(g.userData.ffx) g.userData.ffx.face=null;
    // a gauge on the chest and a quill in the pocket (the poet part)
    const chest=new THREE.Group(); (p.torso||g).add(chest);
    const ck=new K().add(G.cyl(.075,.075,.02,20),0xf4ede0,V(0,0,0),[Math.PI/2,0,0]).add(new THREE.TorusGeometry(.078,.012,6,20),0x8a6a3a,V(0,0,.01)).add(G.box,0x5a4a2a,V(.09,-.12,0),null,V(.06,.05,.02)).add(G.cone(.012,.22,6),0xf4f1ea,V(.1,-.02,.005),[0,0,-.25]);
    chest.add(ck.mesh(SH)); const needle=new THREE.Mesh(new THREE.BoxGeometry(.008,.06,.005),P.basic(0xc0392b)); needle.position.set(0,.02,.015); chest.add(needle);
    g.userData.lm46robot={chest,needle};
    // place the gauge on the front of the chest once the rig has its world positions
    try{ g.updateMatrixWorld(true); const head=p.head?new THREE.Vector3().setFromMatrixPosition(p.head.matrixWorld):new THREE.Vector3(0,1.7,0); const local=(p.torso||g).worldToLocal(new THREE.Vector3(-.07,head.y-.42,.2)); chest.position.copy(local); }catch(e){}
    g.userData.robot46=true; g.userData.lm46=true; ROBOTS.add(g);
    return g; }
  const RT={t:0}, ROBOTS=new Set();
  function robotTick(dt){ RT.t+=dt||.016; ROBOTS.forEach(o=>{ if(!o.parent){ if((o.userData.lm46gone=(o.userData.lm46gone||0)+1)>600) ROBOTS.delete(o); return; } o.userData.lm46gone=0; const r=o.userData.lm46robot; if(!r) return; r.needle.rotation.z=Math.sin(RT.t*1.3)*1.2; const b=o.userData.lm46bulb; if(b) b.material.opacity=.4+Math.abs(Math.sin(RT.t*2.5))*.5; }); }

  const BOSS={birdking,judge,mother,leech,train,parade,luna,shadow};
  window.__LM46B_install=function(){
    P=window.__LM46_parts; P.init(); ({Kit:K,G,MAT,MAT_SHINY:SH,V}=window.LM40);
    if(typeof window.buildBoss==='function'){ const raw=window.buildBoss; window.buildBoss=function(id){ if(BOSS[id]){ try{ return BOSS[id](); }catch(e){ console.warn('[LM46 boss '+id+']',e); } } return raw.apply(this,arguments); }; }
    if(typeof window.buildChar==='function'){ const rawC=window.buildChar; window.buildChar=function(spec){ if(spec&&spec.robot){ try{ return robot(spec); }catch(e){ console.warn('[LM46 robot]',e); } } return rawC.apply(this,arguments); }; }
    if(typeof window.animate3DBody==='function'){ const raw=window.animate3DBody; window.animate3DBody=function(dt){ const r=raw.apply(this,arguments); try{ robotTick(dt); }catch(e){} return r; }; }
    if(typeof window.renderWithPost==='function'){ const raw=window.renderWithPost; let last=performance.now(); window.renderWithPost=function(){ const n=performance.now(); try{ if(typeof W3!=='undefined'&&W3.mode==='combat') robotTick(Math.min(.05,(n-last)/1000)); }catch(e){} last=n; return raw.apply(this,arguments); }; }
    window.LM46.BOSS=BOSS; window.LM46.robot=robot;
  };
})();

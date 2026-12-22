
/* 0.46 — everyone who still looked like a placeholder gets a real model.
   - 27 enemies that were the default blue box with two eyes: the paperwork creatures
     (permits, stamps, clauses, stickers, forms, folders), the phone-line ones (hold music,
     the call centre, the passive-aggressive message), the "not my department" crowd, and the
     mind ones (half thoughts, doubt mist, daydreams, form fog, echoes, a small applause).
   - The grey fog, rebuilt.
   - Eight bosses: the Iron Raven, Judge Pendulum, Mrs. Steam, the Memory Drinker, the Silent
     Train, the Nail Orchestra, Nova the falling disco ball, and Uri's Shadow.
   - Zamir-7, the poet robot, on the same rig as the rest of the party (so every battle pose
     and walk cycle works), in brass with a lit visor.
   All built from the 0.40 kit (merged vertex-coloured meshes with the rim light), each with
   its own idle animation and battle height. */
(function(){
  'use strict';
  let K,G,MAT,SH,V,lathe;
  const ready=()=>!!(window.LM40&&window.LM41&&typeof THREE!=='undefined');
  function init(){ ({Kit:K,G,MAT,MAT_SHINY:SH,V,lathe}=window.LM40); }
  const PAL=['#ff4fa3','#ffb36b','#6ee7ff','#b18cff','#7ef0a6','#ffe066','#ff6b6b'];
  const basic=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
  const ghost=(c,op,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,transparent:true,opacity:op,roughness:.35,depthWrite:false},o||{}));
  const TEX={};
  function tex(key,w,h,draw){ if(TEX[key]) return TEX[key]; const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.anisotropy=2; if(THREE.sRGBEncoding&&'encoding' in t) t.encoding=THREE.sRGBEncoding; TEX[key]=t; return t; }
  function label(text,{w=256,h=96,bg='#fff6d8',fg='#2a1e14',font=40,border=null}={}){ return tex('lbl|'+text+bg+fg+w+h,w,h,(g)=>{ g.fillStyle=bg; g.fillRect(0,0,w,h); if(border){ g.strokeStyle=border; g.lineWidth=8; g.strokeRect(4,4,w-8,h-8); }
    g.fillStyle=fg; g.font=`900 ${font}px system-ui,sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.direction='rtl'; g.fillText(text,w/2,h/2+2); }); }
  function plate(t,w,h,pos,rot,parent,o){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.8},o||{}))); m.position.copy(pos); if(rot) m.rotation.set(rot[0],rot[1],rot[2]); parent.add(m); return m; }

  /* ---------- face and limb helpers ---------- */
  function eyes(k,o){ o=Object.assign({x:.12,y:0,z:.2,r:.07,iris:0x3a2a1a,sq:1},o||{}); const {x,y,z,r,iris,sq}=o;
    [-1,1].forEach(s=>{ k.add(G.sph,0xf7f3ea,V(s*x,y,z),null,V(r,r*1.1*sq,r*.7)); k.add(G.sph,iris,V(s*x,y-r*.05,z+r*.42),null,V(r*.56,r*.62*sq,r*.42)); k.add(G.sphLo,0x0d0a10,V(s*x,y-r*.05,z+r*.6),null,V(r*.3,r*.33*sq,r*.24)); k.add(G.sphLo,0xffffff,V(s*x-r*.22,y+r*.28*sq,z+r*.7),null,V(r*.15,r*.15,r*.1)); }); return k; }
  function brows(k,o){ o=Object.assign({x:.12,y:.1,z:.22,w:.1,ang:.35,col:0x1a1418},o||{}); [-1,1].forEach(s=>k.add(G.box,o.col,V(s*o.x,o.y,o.z),[0,0,s*o.ang],V(o.w,.026,.03))); return k; }
  function mouth(k,o){ o=Object.assign({y:-.08,z:.22,r:.06,smile:true,col:0x2a1418,t:.013},o||{}); k.add(new THREE.TorusGeometry(o.r,o.t,6,14,Math.PI),o.col,V(0,o.y,o.z),[0,0,o.smile?Math.PI:0]); return k; }
  function closedEyes(k,o){ o=Object.assign({x:.12,y:0,z:.2,r:.05,col:0x2a1418},o||{}); [-1,1].forEach(s=>k.add(new THREE.TorusGeometry(o.r,.011,6,12,Math.PI),o.col,V(s*o.x,o.y,o.z),[0,0,Math.PI])); return k; }
  function limb(parent,x,y,z,len,r,col,end,endS){ const p=new THREE.Group(); p.position.set(x,y,z); const k=new K().add(G.cyl(r,r*.85,len,8),col,V(0,-len/2,0));
    if(end!==null) k.add(G.sph,end==null?col:end,V(0,-len,0),null,endS||V(r*1.9,r*1.6,r*2.3)); p.add(k.mesh()); parent.add(p); return p; }
  function feet(g,col,o){ o=Object.assign({x:.13,y:.32,len:.3,r:.035,shoe:0x2a2228},o||{}); return [-1,1].map(s=>limb(g,s*o.x,o.y,0,o.len,o.r,col,o.shoe,V(.07,.045,.11))); }
  function arms(g,col,o){ o=Object.assign({x:.32,y:.8,len:.34,r:.03,hand:0xf2efe8},o||{}); return [-1,1].map(s=>{ const a=limb(g,s*o.x,o.y,0,o.len,o.r,col,o.hand,V(.055,.06,.055)); a.rotation.z=s*.5; return a; }); }
  function sheet(k,w,h,col,pos,rot,lines){ k.add(G.box,col,pos,rot,V(w,h,.05)); if(lines){ for(let i=0;i<lines;i++){ const yy=pos.y+h*.28-i*h*.12; k.add(G.box,0x5a5048,V(pos.x-w*.05+((i%3)*.03),yy,pos.z+.03),rot,V(w*(.55+((i*7)%4)*.07),h*.025,.01)); } } return k; }
  function fin(g,o){ g.traverse(m=>{ if(m.isMesh) m.castShadow=true; }); g.userData.lm46=true; g.userData.lm41sid=true; Object.assign(g.userData,o||{}); try{ g.userData.f37&&g.userData.f37(0,false); }catch(e){} return g; }
  const hop=(t,mv,sp)=>Math.abs(Math.sin(t*(mv?10:sp||2.2)))*(mv?.12:.05);

  /* ================= the paperwork ================= */
  const MOB={};
  // a paper person: sheet body, face on top, stick arms and legs; extras(k,g) dresses it
  function paperPerson(paper,extra,o){ o=o||{}; const g=new THREE.Group(), body=new THREE.Group(); body.position.y=.62; g.add(body);
    const k=new K(); sheet(k,.62,.82,paper,V(0,.4,0),null,6); k.add(G.box,0xd8ceb4,V(.25,.76,.03),[0,0,Math.PI/4],V(.14,.14,.02));
    eyes(k,{y:.62,z:.05,r:.065,x:.11}); if(o.angry) brows(k,{y:.72,z:.07,ang:-.4}); mouth(k,{y:.5,z:.05,r:.05,smile:!o.frown});
    if(extra) extra(k,body); body.add(k.mesh());
    const A=arms(body,0x2a2a30,{x:.33,y:.5,len:.32}), F=feet(g,0x2a2a30,{x:.14,y:.64,len:.6});
    g.userData.f37=(t,mv)=>{ body.position.y=.62+hop(t,mv); body.rotation.z=Math.sin(t*1.6)*.05; A[0].rotation.x=Math.sin(t*(mv?9:2))*.4; A[1].rotation.x=-Math.sin(t*(mv?9:2))*.4; F.forEach((f,i)=>f.rotation.x=mv?Math.sin(t*10+i*Math.PI)*.5:0); if(o.anim) o.anim(t,mv,body,A); };
    return fin(g,{battleHeight:o.h||1.7}); }
  MOB.permit_jr=()=>paperPerson(0xf5edc0,(k)=>{ // a giant paperclip and an inspector's cap
    k.add(new THREE.TorusGeometry(.1,.018,6,16,Math.PI),0xb8bec6,V(-.1,.96,0),[0,0,0]); k.add(G.box,0xb8bec6,V(-.2,.88,0),null,V(.036,.16,.036)); k.add(G.box,0xb8bec6,V(0,.86,0),null,V(.036,.2,.036));
    k.add(G.cyl(.2,.22,.08,16),0x2f3a52,V(.05,.9,0)); k.add(G.box,0x1f283a,V(.05,.87,.16),[-.2,0,0],V(.32,.03,.14)); k.add(G.box,0xe8c15a,V(.05,.92,.2),null,V(.08,.05,.01)); },{h:1.6,angry:true});
  MOB.clauser=()=>paperPerson(0xfaf6ea,(k)=>{ // a stack with coloured tabs and a monocle
    for(let i=0;i<4;i++) k.add(G.box,0xf0e8d2,V(-.02+i*.012,.4-i*.015,-.04-i*.05),null,V(.62,.82,.04)); ['#ff6b6b','#ffe066','#6ee7ff','#7ef0a6'].forEach((c,i)=>k.add(G.box,new THREE.Color(c).getHex(),V(.33,.7-i*.14,-.05-i*.04),null,V(.07,.08,.03)));
    k.add(new THREE.TorusGeometry(.075,.012,6,18),0xc9a23a,V(.11,.62,.08)); k.add(G.box,0xc9a23a,V(.2,.48,.08),[0,0,.3],V(.008,.22,.008)); },{h:1.7,angry:true});
  MOB.formlost=()=>{ let ring=null, glass=null; const g=paperPerson(0xe8e8ee,(k,body)=>{ // a page that never loaded: grey placeholder bars and a spinner
      for(let i=0;i<4;i++) k.add(G.box,0xc4c4cc,V(-.05,.32-i*.1,.03),null,V(.45-(i%2)*.15,.05,.01));
      ring=new THREE.Group(); ring.position.set(0,.98,0); for(let i=0;i<8;i++){ const d=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),basic(new THREE.Color().setHSL(.6,.6,.35+i*.07))); d.position.set(Math.cos(i/8*Math.PI*2)*.13,Math.sin(i/8*Math.PI*2)*.13,0); ring.add(d); } body.add(ring);
      glass=new THREE.Group(); const hk=new K().add(G.cone(.1,.16,12),0xe8d9a8,V(0,.08,0),[Math.PI,0,0]).add(G.cone(.1,.16,12),0xe8d9a8,V(0,-.08,0)).add(G.cyl(.12,.12,.03,12),0x8a5a3c,V(0,.17,0)).add(G.cyl(.12,.12,.03,12),0x8a5a3c,V(0,-.17,0));
      glass.add(hk.mesh(SH)); glass.position.set(-.42,.8,0); body.add(glass); },{h:1.6,frown:true,anim:(t)=>{ if(ring) ring.rotation.z=-t*5; if(glass) glass.rotation.z=Math.floor(t/1.5)%2?Math.PI:0; }}); return g; };
  MOB.stamper=()=>{ const g=new THREE.Group(), body=new THREE.Group(); body.position.y=.15; g.add(body); // a walking rubber stamp
    const k=new K().add(G.box,0x8a5a3c,V(0,.42,0),null,V(.7,.5,.55)).add(G.box,0x6a4428,V(0,.7,0),null,V(.74,.08,.6)).add(G.cyl(.09,.12,.4,12),0x5a3a22,V(0,.95,0)).add(G.sph,0xc0392b,V(0,1.22,0),null,V(.2,.18,.2))
      .add(G.box,0xc0392b,V(0,.12,0),null,V(.76,.16,.6)).add(G.box,0x8a1f1a,V(0,.03,0),null,V(.72,.03,.56));
    eyes(k,{y:.46,z:.29,r:.075,x:.15}); brows(k,{y:.57,z:.3,ang:-.45,w:.13}); mouth(k,{y:.3,z:.29,r:.07,smile:false});
    body.add(k.mesh()); const A=arms(body,0x3a2a1e,{x:.4,y:.55,len:.3});
    const pen=new THREE.Group(); pen.add(new K().add(G.cyl(.025,.025,.36,8),0x2a4a8a,V(0,-.18,0)).add(G.cone(.025,.07,8),0xdddddd,V(0,-.4,0),[Math.PI,0,0]).mesh(SH)); A[1].add(pen); pen.position.y=-.34;
    for(let i=0;i<3;i++){ const d=new THREE.Mesh(new THREE.SphereGeometry(.04,8,6),new THREE.MeshStandardMaterial({color:0xc0392b,roughness:.3})); d.position.set(-.25+i*.25,.02,.3); d.scale.y=.4; g.add(d); }
    g.userData.f37=(t,mv)=>{ const s=Math.max(0,Math.sin(t*(mv?9:2.6))); body.position.y=.15+s*.25; body.rotation.x=-s*.08; A[0].rotation.x=-s*.6; A[1].rotation.x=-1+Math.sin(t*3)*.2; };
    return fin(g,{battleHeight:1.55}); };
  MOB.clause14=()=>{ const g=new THREE.Group(), body=new THREE.Group(); body.position.y=.25; g.add(body); // a contract scroll with a wax seal
    const k=new K().add(G.box,0xf1e2bc,V(0,.75,0),null,V(.7,1.0,.04)).add(G.cyl(.08,.08,.86,14),0x9a6a3a,V(0,1.27,0),[0,0,Math.PI/2]).add(G.cyl(.08,.08,.86,14),0x9a6a3a,V(0,.23,0),[0,0,Math.PI/2])
      .add(G.sph,0x7a4a26,V(-.45,1.27,0),null,V(.05,.05,.05)).add(G.sph,0x7a4a26,V(.45,1.27,0),null,V(.05,.05,.05)).add(G.cyl(.11,.11,.04,18),0xb02a2a,V(.2,.42,.04),[Math.PI/2,0,0]);
    for(let i=0;i<5;i++) k.add(G.box,0x6a5040,V(-.05,.62-i*.07,.025),null,V(.5-(i%2)*.1,.018,.01));
    eyes(k,{y:.98,z:.04,r:.07,x:.13}); brows(k,{y:1.08,z:.05,ang:-.3}); mouth(k,{y:.86,z:.04,r:.05,smile:false}); body.add(k.mesh());
    plate(label('14',{w:96,h:96,bg:'#b02a2a',fg:'#ffe9c0',font:56}),.16,.16,V(.2,.42,.065),null,body);
    const rib=[-1,1].map(s=>{ const r=new THREE.Mesh(new THREE.BoxGeometry(.05,.42,.01),new THREE.MeshStandardMaterial({color:0xb02a2a})); r.position.set(.2+s*.05,.22,.05); body.add(r); return r; });
    const A=arms(body,0x6a4a2a,{x:.42,y:.85,len:.3,hand:0xf1e2bc});
    g.userData.f37=(t,mv)=>{ body.position.y=.25+Math.sin(t*1.8)*.06; body.rotation.y=Math.sin(t*.9)*.15; rib.forEach((r,i)=>r.rotation.z=Math.sin(t*3+i)*.25); A[0].rotation.x=Math.sin(t*2)*.3; A[1].rotation.x=-.8+Math.sin(t*2.4)*.15; };
    return fin(g,{battleHeight:1.7}); };
  MOB.sticker_rm=()=>{ const g=new THREE.Group(), body=new THREE.Group(); body.position.y=.55; g.add(body); // "removed without notice": a peeling yellow sticker
    const k=new K().add(G.box,0xffd23f,V(0,.45,0),null,V(.82,.62,.03)).add(G.box,0x1a1a1a,V(0,.45,-.02),null,V(.86,.66,.01)).add(G.box,0xfff3b0,V(.38,.13,.04),[.5,0,-.6],V(.18,.16,.01));
    eyes(k,{y:.56,z:.03,r:.06,x:.2}); brows(k,{y:.65,z:.04,ang:-.35,x:.2}); mouth(k,{y:.3,z:.03,r:.05,smile:false,col:0x8a1f1a}); body.add(k.mesh());
    plate(label('יוסר ללא התראה',{w:256,h:64,bg:'#ffd23f',fg:'#8a1f1a',font:30}),.62,.16,V(0,.44,.022),null,body);
    const A=arms(body,0x2a2a30,{x:.44,y:.45,len:.28}), F=feet(g,0x2a2a30,{x:.18,y:.56,len:.52});
    g.userData.f37=(t,mv)=>{ body.position.y=.55+hop(t,mv); body.rotation.z=Math.sin(t*2.2)*.07; A.forEach((a,i)=>a.rotation.x=Math.sin(t*(mv?9:2)+i*Math.PI)*.4); F.forEach((f,i)=>f.rotation.x=mv?Math.sin(t*10+i*Math.PI)*.5:0); };
    return fin(g,{battleHeight:1.45}); };
  MOB.openfile=()=>{ const g=new THREE.Group(), body=new THREE.Group(); body.position.y=.5; g.add(body); // an unclosed folder, papers spilling, a loading ring
    const back=new K().add(G.box,0xd9a84e,V(0,.45,-.08),null,V(.85,.7,.04)).add(G.box,0xd9a84e,V(-.28,.83,-.08),null,V(.28,.08,.04));
    for(let i=0;i<4;i++) sheet(back,.66,.6,0xfbf8f0,V(.02*i-.03,.52+i*.03,-.04+i*.01),[0,0,(i-1.5)*.08],3);
    body.add(back.mesh()); const flap=new THREE.Group(); flap.position.set(0,.1,-.02); body.add(flap);
    const fk=new K().add(G.box,0xe8b85e,V(0,.33,0),null,V(.85,.66,.04)); eyes(fk,{y:.42,z:.03,r:.075,x:.17}); brows(fk,{y:.53,z:.04,ang:.25,x:.17}); mouth(fk,{y:.24,z:.03,r:.06,smile:false}); flap.add(fk.mesh());
    const spin=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,8,24,Math.PI*1.4),basic(0x6ee7ff)); spin.position.set(0,1.2,0); body.add(spin);
    const F=feet(g,0x2a2a30,{x:.2,y:.52,len:.48});
    g.userData.f37=(t,mv)=>{ flap.rotation.x=.25+Math.sin(t*(mv?6:1.6))*.18; spin.rotation.z=-t*4; body.position.y=.5+hop(t,mv); F.forEach((f,i)=>f.rotation.x=mv?Math.sin(t*10+i*Math.PI)*.5:0); };
    return fin(g,{battleHeight:1.6}); };
  MOB.bridge_toll=()=>{ const g=new THREE.Group(); // a toll booth for the imagination: striped barrier, a ticket for a tongue
    const k=new K().add(G.box,0x3d5a80,V(0,.7,0),null,V(.8,1.1,.7)).add(G.box,0x2a3f5c,V(0,1.32,0),null,V(1.0,.12,.9)).add(G.box,0x9fd8ff,V(0,.95,.36),null,V(.6,.4,.02)).add(G.box,0xffd23f,V(0,1.45,0),null,V(.5,.14,.4));
    eyes(k,{y:.98,z:.38,r:.085,x:.15}); brows(k,{y:1.12,z:.39,ang:-.3,x:.15}); k.add(G.box,0xffd23f,V(0,.58,.38),[.35,0,0],V(.26,.04,.22)); g.add(k.mesh());
    plate(label('אגרה',{w:192,h:64,bg:'#ffd23f',fg:'#2a1e14',font:38}),.48,.13,V(0,1.45,.205),null,g);
    const bar=new THREE.Group(); bar.position.set(.42,.75,.1); const bk=new K(); for(let i=0;i<6;i++) bk.add(G.box,i%2?0xffffff:0xe63946,V(.12+i*.2,0,0),null,V(.2,.08,.08)); bar.add(bk.mesh()); g.add(bar);
    const F=feet(g,0x22303f,{x:.25,y:.16,len:.14,shoe:0x111111});
    g.userData.f37=(t,mv)=>{ bar.rotation.z=(Math.sin(t*1.3)>.2?1.1:0)*.9+Math.sin(t*6)*.02; g.children[0].position.y=hop(t,mv,1.5); };
    return fin(g,{battleHeight:1.7}); };
  MOB.temp_vaad=()=>{ const g=new THREE.Group(), body=new THREE.Group(); g.add(body); // the temporary house committee: a door with opinions
    const k=new K().add(G.box,0x6a4428,V(0,1.0,0),null,V(.82,1.8,.12)).add(G.box,0x4a2e1a,V(0,1.0,-.02),null,V(.96,1.94,.1)).add(G.sph,0xc9a23a,V(.3,.95,.09),null,V(.05,.05,.05))
      .add(G.box,0x8a6a4a,V(0,1.48,.065),null,V(.6,.5,.01)).add(G.box,0x8a6a4a,V(0,.55,.065),null,V(.6,.6,.01)).add(G.box,0x2a2a2a,V(0,.92,.07),null,V(.3,.05,.02));
    eyes(k,{y:1.3,z:.08,r:.08,x:.15}); brows(k,{y:1.42,z:.09,ang:-.3,x:.15}); body.add(k.mesh());
    plate(label('ועד הבית',{w:256,h:64,bg:'#fff6d8',fg:'#2a1e14',font:34,border:'#2a1e14'}),.5,.13,V(0,1.68,.075),null,body);
    plate(label('הודעה!',{w:128,h:160,bg:'#fff',fg:'#c0392b',font:30}),.22,.28,V(-.22,.6,.075),[0,0,.08],body);
    const A=arms(body,0x2a2a30,{x:.44,y:1.05,len:.42}); A.forEach(a=>a.rotation.z*=1.6);
    g.userData.f37=(t,mv)=>{ body.rotation.y=Math.sin(t*.8)*.2; body.position.y=hop(t,mv,1.2); A[0].rotation.x=Math.sin(t*2.2)*.5; A[1].rotation.x=-Math.max(0,Math.sin(t*1.4))*1.3; };
    return fin(g,{battleHeight:1.9}); };
  MOB.referral=()=>{ const g=new THREE.Group(); // a signpost that points everywhere but here
    const k=new K().add(G.cyl(.06,.08,1.9,10),0x7a5a3a,V(0,.95,0)).add(G.cyl(.25,.3,.08,16),0x5a4028,V(0,.04,0)).add(G.sph,0xe8dcc0,V(0,1.95,0),null,V(.2,.2,.2));
    eyes(k,{y:1.98,z:.15,r:.06,x:.08}); brows(k,{y:2.08,z:.17,ang:.4,x:.08}); mouth(k,{y:1.86,z:.17,r:.04,smile:false}); g.add(k.mesh());
    const signs=['מחלקה ב׳','קומה 3','חלון 7','לא כאן'].map((s,i)=>{ const p=new THREE.Group(); p.position.y=1.65-i*.32; const sk=new K().add(G.box,[0x2e86de,0x44bd32,0xe1b12c,0xc0392b][i],V(.4,0,0),null,V(.72,.2,.04)).add(G.cone(.14,.2,3),[0x2e86de,0x44bd32,0xe1b12c,0xc0392b][i],V(.82,0,0),[0,0,-Math.PI/2],V(1,1,.3));
      p.add(sk.mesh()); plate(label(s,{w:256,h:64,bg:['#2e86de','#44bd32','#e1b12c','#c0392b'][i],fg:'#fff',font:34}),.62,.16,V(.4,0,.025),null,p); p.rotation.y=i*1.7; g.add(p); return p; });
    g.userData.f37=(t)=>{ signs.forEach((s,i)=>s.rotation.y=i*1.7+t*(.4+i*.25)*(i%2?-1:1)); };
    return fin(g,{battleHeight:2.1}); };
  MOB.notmydept=()=>{ const g=new THREE.Group(), body=new THREE.Group(); body.position.y=.35; g.add(body); // "not my department": a no-entry sign with crossed arms
    const k=new K().add(G.cyl(.04,.05,.9,8),0x8a8f96,V(0,.45,0)).add(G.cyl(.42,.42,.08,28),0xd62828,V(0,1.25,0),[Math.PI/2,0,0]).add(G.box,0xffffff,V(0,1.25,.05),null,V(.56,.12,.02)).add(G.cyl(.44,.44,.05,28),0xf2f2f2,V(0,1.25,-.02),[Math.PI/2,0,0]);
    eyes(k,{y:1.43,z:.05,r:.06,x:.14,sq:.6}); brows(k,{y:1.51,z:.06,ang:-.5,x:.14}); body.add(k.mesh());
    [-1,1].forEach(s=>{ const a=limb(body,s*.3,1.0,.08,.42,.035,0x2a2a30,0xf2efe8); a.rotation.set(-1.2,0,-s*1.1); });
    const tape=new THREE.Mesh(new THREE.BoxGeometry(1.6,.08,.01),new THREE.MeshStandardMaterial({map:tex('tape',256,16,(c,w,h)=>{ for(let x=0;x<w;x+=32){ c.fillStyle='#ffd23f'; c.fillRect(x,0,16,h); c.fillStyle='#111'; c.fillRect(x+16,0,16,h); } })})); tape.position.set(0,.5,.12); g.add(tape);
    const F=feet(g,0x2a2a30,{x:.12,y:.36,len:.34});
    g.userData.f37=(t,mv)=>{ body.rotation.y=Math.sin(t*1.1)*.35; body.position.y=.35+hop(t,mv,1.6); tape.rotation.z=Math.sin(t*2)*.03; F.forEach((f,i)=>f.rotation.x=mv?Math.sin(t*10+i*Math.PI)*.5:0); };
    return fin(g,{battleHeight:1.8}); };
  MOB.aesth_det=()=>{ const g=new THREE.Group(), body=new THREE.Group(); g.add(body); // an aesthetic-violation detector: a walking magnifying glass
    const k=new K().add(new THREE.TorusGeometry(.42,.06,10,32),0x2a2a30,V(0,1.35,0)).add(G.cyl(.05,.07,.6,10),0x6a3a20,V(0,.68,0)).add(G.box,0xc0392b,V(0,.98,.04),null,V(.18,.08,.04))
      .add(G.sph,0xc0392b,V(-.08,.98,.05),null,V(.06,.06,.04)).add(G.sph,0xc0392b,V(.08,.98,.05),null,V(.06,.06,.04));
    const eye=new K(); eye.add(G.sph,0xf7f3ea,V(0,1.35,0),null,V(.3,.3,.06)).add(G.sph,0x3a7a5a,V(0,1.33,.04),null,V(.16,.16,.04)).add(G.sph,0x0d0a10,V(0,1.33,.06),null,V(.08,.08,.03)).add(G.sph,0xffffff,V(-.06,1.4,.08),null,V(.035,.035,.02));
    body.add(k.mesh()); const em=eye.mesh(); body.add(em); const lens=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.04,32),ghost(0xbfe9ff,.25)); lens.rotation.x=Math.PI/2; lens.position.set(0,1.35,.06); body.add(lens);
    const lid=new THREE.Mesh(new THREE.BoxGeometry(.66,.05,.04),basic(0x2a2a30)); lid.position.set(0,1.56,.1); lid.rotation.z=-.15; body.add(lid);
    const F=feet(g,0x2a2a30,{x:.1,y:.4,len:.38}); const A=arms(body,0x2a2a30,{x:.12,y:.92,len:.3});
    g.userData.f37=(t,mv)=>{ body.rotation.z=Math.sin(t*1.5)*.08; em.position.x=Math.sin(t*.9)*.08; body.position.y=hop(t,mv,1.4); F.forEach((f,i)=>f.rotation.x=mv?Math.sin(t*10+i*Math.PI)*.5:0); A[1].rotation.x=-1.2+Math.sin(t*2)*.2; };
    return fin(g,{battleHeight:1.9}); };
  MOB.gaze_subcom=()=>{ const g=new THREE.Group(); // a subcommittee on looking: a desk and three eyes on stalks
    const k=new K().add(G.box,0x5a3a22,V(0,.6,0),null,V(1.4,.08,.6)).add(G.box,0x4a2e1a,V(0,.32,.25),null,V(1.4,.56,.05));
    [-.6,.6].forEach(x=>k.add(G.box,0x4a2e1a,V(x,.3,0),null,V(.06,.6,.5))); g.add(k.mesh());
    const stalks=[-.45,0,.45].map((x,i)=>{ const p=new THREE.Group(); p.position.set(x,.64,-.05); const sk=new K().add(G.cyl(.03,.04,.6,8),0x8a6a9a,V(0,.3,0)).add(G.sph,0xf7f3ea,V(0,.72,0),null,V(.17,.17,.17)).add(G.sph,[0x3a7a5a,0x6a4426,0x4a5a8a][i],V(0,.72,.11),null,V(.09,.09,.07)).add(G.sph,0x0d0a10,V(0,.72,.16),null,V(.045,.045,.03)).add(G.sph,0xffffff,V(-.04,.77,.17),null,V(.02,.02,.015));
      p.add(sk.mesh()); g.add(p); plate(label(['יו״ר','חבר','חבר'][i],{w:128,h:48,bg:'#fff6d8',fg:'#2a1e14',font:28}),.3,.11,V(x,.7,.29),[-.3,0,0],g); return p; });
    g.userData.f37=(t)=>{ stalks.forEach((s,i)=>{ s.rotation.z=Math.sin(t*1.2+i*2)*.25; s.rotation.x=Math.sin(t*.9+i)*.15; }); };
    return fin(g,{battleHeight:1.6}); };
  MOB.notus_clerk=()=>{ const m=window.buildChar(Object.assign({},CHAR_SPECS.inspector||{},{shirt:0x9a8a7a,pants:0x4a4038,look:{hair:'side',top:'uniform',feet:'shoe',eye:0x4a4a4a}})); // "Mr. Referral" shrugs
    const g=new THREE.Group(); g.add(m); const P=m.userData.parts||{};
    const q=plate(label('?',{w:96,h:96,bg:'#ffe066',fg:'#2a1e14',font:76}),.34,.34,V(0,2.25,0),null,g,{transparent:true});
    g.userData.f37=(t)=>{ const s=Math.max(0,Math.sin(t*1.4)); if(P.armL&&P.armR){ P.armL.rotation.z=-.4-s*.7; P.armR.rotation.z=.4+s*.7; P.armL.rotation.x=-.4; P.armR.rotation.x=-.4; } if(P.head) P.head.rotation.z=Math.sin(t*1.4)*.12; q.position.y=2.25+Math.sin(t*2)*.08; q.rotation.y=Math.sin(t)*.4; };
    return fin(g,{battleHeight:2.3}); };
  MOB.revisions=()=>{ const m=window.buildChar(Object.assign({},CHAR_SPECS.andy||{},{shirt:0x2f3a52,pants:0x1f2430,look:{hair:'slick',top:'jacket',feet:'shoe',eye:0x4a4a4a}})); // the client with endless revisions
    const g=new THREE.Group(); g.add(m); const P=m.userData.parts||{};
    if(P.handR){ const pen=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.3,8),new THREE.MeshStandardMaterial({color:0xd62828})); pen.position.y=-.12; P.handR.add(pen); }
    if(P.handL){ const pg=new THREE.Mesh(new THREE.BoxGeometry(.3,.4,.01),new THREE.MeshStandardMaterial({map:label('V2_סופי_באמת',{w:256,h:340,bg:'#fff',fg:'#d62828',font:26})})); pg.position.set(0,-.15,.08); P.handL.add(pg); }
    const loop=new THREE.Group(); loop.position.y=1.2; g.add(loop); for(let i=0;i<3;i++){ const a=new THREE.Mesh(new THREE.TorusGeometry(.9,.03,6,40,Math.PI*.55),basic(0xff6b6b)); a.rotation.z=i*Math.PI*2/3; const tip=new THREE.Mesh(new THREE.ConeGeometry(.07,.16,8),basic(0xff6b6b)); const ang=i*Math.PI*2/3+Math.PI*.55; tip.position.set(Math.cos(ang)*.9,Math.sin(ang)*.9,0); tip.rotation.z=ang; loop.add(a,tip); }
    loop.rotation.x=Math.PI/2-.55;
    g.userData.f37=(t)=>{ loop.rotation.z=t*1.5; if(P.armR) P.armR.rotation.x=-1.1+Math.sin(t*5)*.25; if(P.armL) P.armL.rotation.x=-1.0; };
    return fin(g,{battleHeight:2.4}); };

  /* ================= the phone line ================= */
  MOB.whatsapp_pa=()=>{ const g=new THREE.Group(), body=new THREE.Group(); body.position.y=.4; g.add(body); // a passive-aggressive message: green bubble, blue ticks, typing dots
    const k=new K().add(G.sph,0x25d366,V(0,.6,0),null,V(.55,.42,.3)).add(G.cone(.14,.3,4),0x25d366,V(-.32,.2,0),[0,0,.7]).add(G.sph,0xdcf8c6,V(0,.62,.18),null,V(.42,.3,.14));
    eyes(k,{y:.7,z:.3,r:.07,x:.15,sq:.55}); brows(k,{y:.78,z:.32,ang:-.4,x:.15}); k.add(G.box,0x2a1418,V(0,.52,.31),null,V(.16,.02,.02));
    [0,.07].forEach(o=>{ k.add(G.box,0x34b7f1,V(.24+o,.4,.29),[0,0,.8],V(.03,.1,.02)); k.add(G.box,0x34b7f1,V(.3+o,.44,.29),[0,0,-.6],V(.03,.18,.02)); }); body.add(k.mesh());
    const dots=[0,1,2].map(i=>{ const d=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),basic(0x667781)); d.position.set(-.12+i*.12,1.15,0); body.add(d); return d; });
    const F=feet(g,0x2a2a30,{x:.14,y:.42,len:.4});
    g.userData.f37=(t,mv)=>{ body.position.y=.4+hop(t,mv); body.rotation.z=Math.sin(t*1.7)*.06; dots.forEach((d,i)=>d.position.y=1.15+Math.max(0,Math.sin(t*6-i*.8))*.08); F.forEach((f,i)=>f.rotation.x=mv?Math.sin(t*10+i*Math.PI)*.5:0); };
    return fin(g,{battleHeight:1.6}); };
  MOB.echo_note=()=>{ const g=MOB.whatsapp_pa(); g.traverse(m=>{ if(m.isMesh&&m.material===MAT){ m.material=ghost(0xb8c4ff,.7,{vertexColors:true}); } }); return fin(g,{battleHeight:1.6}); };
  MOB.moked106=()=>{ const g=new THREE.Group(), body=new THREE.Group(); g.add(body); // "Amos — call centre": an old rotary phone
    const k=new K().add(G.box,0x2a2a2e,V(0,.35,0),null,V(.9,.5,.7)).add(G.box,0x1f1f22,V(0,.62,-.05),null,V(.8,.12,.6)).add(G.cyl(.25,.25,.05,24),0xe8e0d0,V(0,.62,.2),[1.1,0,0])
      .add(new THREE.TorusGeometry(.18,.025,6,18),0x2a2a2e,V(0,.63,.23),[1.1,0,0]);
    for(let i=0;i<10;i++){ const a=i/10*Math.PI*1.6+.6; k.add(G.cyl(.025,.025,.06,8),0x2a2a2e,V(Math.cos(a)*.17,.63+Math.sin(a)*.17*.45,.23+Math.sin(a)*.17*.9),[1.1,0,0]); }
    eyes(k,{y:.42,z:.36,r:.07,x:.25}); brows(k,{y:.52,z:.37,ang:.3,x:.25}); body.add(k.mesh());
    const rec=new THREE.Group(); rec.position.set(0,.8,-.05); rec.add(new K().add(G.box,0x2a2a2e,V(0,0,0),null,V(.9,.1,.16)).add(G.sph,0x2a2a2e,V(-.45,-.04,0),null,V(.14,.1,.14)).add(G.sph,0x2a2a2e,V(.45,-.04,0),null,V(.14,.1,.14)).mesh(SH)); body.add(rec);
    const cord=new K(); for(let i=0;i<12;i++) cord.add(new THREE.TorusGeometry(.05,.012,5,10),0x2a2a2e,V(.5+i*.035,.45-i*.03,-.1),[0,1.4,0]); body.add(cord.mesh());
    plate(label('106',{w:128,h:64,bg:'#ffe066',fg:'#2a1e14',font:40}),.26,.13,V(0,.22,.355),null,body);
    g.userData.f37=(t)=>{ const ring=Math.sin(t*1.2)>.6; rec.position.y=.8+(ring?Math.abs(Math.sin(t*40))*.06:0); rec.rotation.z=ring?Math.sin(t*40)*.05:0; body.rotation.y=Math.sin(t*.7)*.2; };
    return fin(g,{battleHeight:1.3}); };
  MOB.holdmusic=()=>{ const g=new THREE.Group(), body=new THREE.Group(); body.position.y=.2; g.add(body); // hold music: a smug little radio and notes that never stop
    const k=new K().add(G.box,0x8a5a3c,V(0,.55,0),null,V(.9,.7,.4)).add(G.box,0xd9c9a8,V(-.15,.55,.21),null,V(.5,.5,.02)).add(G.cyl(.06,.06,.05,14),0xc9a23a,V(.3,.68,.22),[Math.PI/2,0,0]).add(G.cyl(.06,.06,.05,14),0xc9a23a,V(.3,.45,.22),[Math.PI/2,0,0])
      .add(G.cyl(.012,.012,.8,6),0x8a8f96,V(.3,1.25,0),[0,0,-.3]).add(G.sph,0xff4fa3,V(.42,1.63,0),null,V(.04,.04,.04));
    for(let i=0;i<6;i++) k.add(G.box,0x6a5a48,V(-.15,.36+i*.075,.225),null,V(.46,.02,.01));
    eyes(k,{y:.72,z:.23,r:.06,x:.11,sq:.6}); mouth(k,{y:.5,z:.23,r:.06,smile:true}); body.add(k.mesh());
    const notes=[0,1,2,3].map(i=>{ const n=new THREE.Group(); n.add(new K().add(G.sph,0x2a1e14,V(0,0,0),null,V(.08,.06,.05)).add(G.box,0x2a1e14,V(.07,.14,0),null,V(.018,.28,.018)).add(G.box,0x2a1e14,V(.11,.26,0),[0,0,-.6],V(.09,.02,.018)).mesh()); body.add(n); return n; });
    const F=feet(g,0x2a2a30,{x:.3,y:.22,len:.2});
    g.userData.f37=(t)=>{ body.rotation.z=Math.sin(t*3)*.05; body.position.y=.2+Math.abs(Math.sin(t*3))*.04; notes.forEach((n,i)=>{ const a=t*.8+i*Math.PI/2; n.position.set(Math.cos(a)*.75,1.0+Math.sin(t*2+i)*.2,Math.sin(a)*.5); n.rotation.y=-a; }); };
    return fin(g,{battleHeight:1.35}); };
  MOB.passbuck=()=>{ const g=new THREE.Group(), ball=new THREE.Group(); g.add(ball); // passing the buck: a volleyball and four gloved hands
    const k=new K().add(G.sph,0xf4f1e8,V(0,0,0),null,V(.42,.42,.42)); [0,1.05,2.1].forEach(r=>k.add(new THREE.TorusGeometry(.42,.02,6,30,Math.PI),[0x2e86de,0xe1b12c,0x2e86de][r?1:0],V(0,0,0),[r,r*.7,0]));
    eyes(k,{y:.06,z:.36,r:.075,x:.13}); brows(k,{y:.17,z:.39,ang:.35,x:.13}); mouth(k,{y:-.12,z:.39,r:.06,smile:true}); ball.add(k.mesh());
    const hands=[0,1,2,3].map(i=>{ const h=new THREE.Group(); h.add(new K().add(G.sph,0xffffff,V(0,0,0),null,V(.11,.09,.06)).add(G.cyl(.05,.05,.08,10),0xffffff,V(0,-.1,0)).mesh()); g.add(h); return h; });
    g.userData.f37=(t,mv)=>{ const b=Math.abs(Math.sin(t*(mv?7:2.6))); ball.position.y=.55+b*.55; ball.rotation.y=t*2; ball.rotation.x=t*1.3; hands.forEach((h,i)=>{ const a=i*Math.PI/2+t*.5; h.position.set(Math.cos(a)*.75,.3+(i%2)*.2,Math.sin(a)*.4); h.lookAt(0,ball.position.y,0); }); };
    return fin(g,{battleHeight:1.5}); };

  /* ================= the mind ================= */
  function cloud(k,col,n,R,flat,seed){ let s=seed||1; const r=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
    for(let i=0;i<n;i++){ const a=r()*Math.PI*2, d=r()*R, rr=R*(.45+r()*.4); k.add(G.sph,col,V(Math.cos(a)*d,(r()-.3)*R*flat,Math.sin(a)*d*.6),null,V(rr,rr*.85,rr*.8)); } return k; }
  function mistMob(col,op,o){ o=o||{}; const g=new THREE.Group(), body=new THREE.Group(); body.position.y=o.y||.9; g.add(body);
    const puffs=[]; for(let i=0;i<(o.n||7);i++){ const p=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),ghost(i%2?col:new THREE.Color(col).offsetHSL(0,0,.06).getHex(),op)); const a=i/(o.n||7)*Math.PI*2; const r=(o.R||.5)*(.5+((i*37)%5)*.12);
      p.position.set(Math.cos(a)*r,((i*13)%5)*.08-.1,Math.sin(a)*r*.6); const s=(o.s||.42)*(.75+((i*7)%4)*.12); p.scale.set(s,s*(o.flat||.85),s); body.add(p); puffs.push([p,p.position.y,s]); }
    const k=new K(); if(o.sleepy) closedEyes(k,{y:.05,z:.45,r:.06,x:.14,col:0x3a2a4a}); else { eyes(k,{y:.05,z:.42,r:o.er||.07,x:.14,iris:o.iris||0x3a3a4a}); if(o.angry) brows(k,{y:.15,z:.45,ang:-.35,x:.14,col:0x3a3a4a}); }
    if(o.mouth!==false) mouth(k,{y:-.1,z:.44,r:.05,smile:!!o.smile,col:0x3a3a4a}); const face=k.mesh(); body.add(face);
    g.userData.f37=(t,mv)=>{ body.position.y=(o.y||.9)+Math.sin(t*1.6)*.08; puffs.forEach(([p,y,s],i)=>{ p.position.y=y+Math.sin(t*1.4+i)*.06; const k2=1+Math.sin(t*1.2+i*1.7)*.07; p.scale.set(s*k2,s*k2*(o.flat||.85),s*k2); }); if(o.anim) o.anim(t,mv,body); };
    return {g,body}; }
  MOB.fog=()=>{ const {g,body}=mistMob(0x9aa0aa,.55,{n:9,R:.6,s:.45,angry:true,iris:0x2a2a30});
    const tend=[0,1,2,3].map(i=>{ const t=new THREE.Mesh(new THREE.ConeGeometry(.12,.7,10),ghost(0x8a909a,.4)); t.rotation.x=Math.PI; t.position.set(-.35+i*.23,-.45,.05); body.add(t); return t; });
    const old=g.userData.f37; g.userData.f37=(t,mv)=>{ old(t,mv); tend.forEach((x,i)=>{ x.rotation.z=Math.sin(t*2+i)*.3; }); };
    return fin(g,{battleHeight:1.8}); };
  MOB.doubt_mist=()=>{ const {g,body}=mistMob(0xb8d4e8,.35,{n:8,R:.75,s:.5,flat:.35,iris:0x4a6a8a,mouth:false});
    const qs=[0,1].map(i=>{ const q=plate(label('?',{w:96,h:96,bg:'rgba(0,0,0,0)',fg:'#7a9ab8',font:80}),.3,.3,V(i?.45:-.5,.45+i*.15,0),null,body,{transparent:true,depthWrite:false}); return q; });
    const old=g.userData.f37; g.userData.f37=(t,mv)=>{ old(t,mv); qs.forEach((q,i)=>{ q.material.opacity=.3+Math.abs(Math.sin(t*1.3+i))*.6; q.position.y=.45+i*.15+Math.sin(t+i)*.1; }); };
    return fin(g,{battleHeight:1.6}); };
  MOB.daydream=()=>{ const {g,body}=mistMob(0xf3d6ff,.8,{n:8,R:.55,s:.42,sleepy:true,smile:true});
    const orbit=new THREE.Group(); body.add(orbit); const moon=new THREE.Mesh(new THREE.SphereGeometry(.12,14,10),basic(0xfff3a0)); moon.position.set(.8,.3,0); orbit.add(moon);
    for(let i=0;i<5;i++){ const s=new THREE.Mesh(new THREE.OctahedronGeometry(.07,0),basic(PAL[i%PAL.length])); const a=i/5*Math.PI*2; s.position.set(Math.cos(a)*.75,.2+Math.sin(i)*.2,Math.sin(a)*.75); orbit.add(s); }
    const old=g.userData.f37; g.userData.f37=(t,mv)=>{ old(t,mv); orbit.rotation.y=t*.6; };
    return fin(g,{battleHeight:1.7}); };
  MOB.half_thought=()=>{ const g=new THREE.Group(), body=new THREE.Group(); body.position.y=1.0; g.add(body); // half a thought: one side drawn, the other only dashed
    const k=new K(); cloud(k,0xe8e4f4,6,.45,.8,7); body.add(k.mesh()); body.children[0].position.x=-.2;
    const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(.55,1),new THREE.MeshBasicMaterial({color:0x9a8ab8,wireframe:true,transparent:true,opacity:.5})); wire.position.x=.35; body.add(wire);
    const fk=new K(); eyes(fk,{y:.05,z:.42,r:.07,x:.13}); brows(fk,{y:.16,z:.45,ang:.3,x:.13}); fk.add(G.box,0x3a2a4a,V(.02,-.12,.44),null,V(.1,.018,.01)); body.add(fk.mesh());
    const bubs=[0,1,2].map(i=>{ const b=new THREE.Mesh(new THREE.SphereGeometry(.07+i*.03,12,10),new THREE.MeshStandardMaterial({color:0xe8e4f4,roughness:.5})); b.position.set(-.2-i*.12,-.55-i*.18,0); g.add(b); return b; });
    g.userData.f37=(t)=>{ body.position.y=1.0+Math.sin(t*1.5)*.08; wire.rotation.y=t*.5; wire.material.opacity=.25+Math.abs(Math.sin(t*2))*.4; bubs.forEach((b,i)=>b.position.y=.45-i*.18+Math.sin(t*2+i)*.04); };
    bubs.forEach((b,i)=>b.position.set(-.2-i*.12,.45-i*.18,0));
    return fin(g,{battleHeight:1.7}); };
  MOB.formfog=()=>{ const {g,body}=mistMob(0x8f949c,.6,{n:8,R:.6,s:.45,angry:true});
    const papers=[0,1,2,3,4].map(i=>{ const p=new THREE.Mesh(new THREE.BoxGeometry(.26,.34,.01),new THREE.MeshStandardMaterial({map:label('טופס',{w:96,h:128,bg:'#fbf8f0',fg:'#5a5048',font:24})})); body.add(p); return p; });
    const old=g.userData.f37; g.userData.f37=(t,mv)=>{ old(t,mv); papers.forEach((p,i)=>{ const a=t*1.1+i*Math.PI*2/5; p.position.set(Math.cos(a)*.95,Math.sin(t*1.7+i)*.3,Math.sin(a)*.6); p.rotation.set(t+i,a,t*.7); }); };
    return fin(g,{battleHeight:1.8}); };
  MOB.applause_mote=()=>{ const g=new THREE.Group(), body=new THREE.Group(); body.position.y=.8; g.add(body); // applause that's too small: a pair of tiny clapping hands with a face
    const k=new K().add(G.sph,0xffd9a8,V(0,0,0),null,V(.3,.3,.28)); eyes(k,{y:.05,z:.24,r:.06,x:.1}); mouth(k,{y:-.08,z:.26,r:.05,smile:true}); body.add(k.mesh());
    const H=[-1,1].map(s=>{ const h=new THREE.Group(); h.add(new K().add(G.box,0xffd9a8,V(0,0,0),null,V(.05,.2,.16)).add(G.box,0xffd9a8,V(0,.16,0),null,V(.05,.12,.04)).mesh()); h.position.set(s*.42,.05,.15); body.add(h); return h; });
    const sp=[0,1,2].map(i=>{ const s=new THREE.Mesh(new THREE.OctahedronGeometry(.05,0),basic(0xffe066)); body.add(s); return s; });
    g.userData.f37=(t)=>{ const c=Math.abs(Math.sin(t*5)); H.forEach((h,i)=>h.position.x=(i?1:-1)*(.08+c*.34)); body.position.y=.8+Math.sin(t*2)*.08; sp.forEach((s,i)=>{ s.position.set(Math.sin(t*3+i*2)*.2,.35+((t*.8+i/3)%1)*.4,.15); s.scale.setScalar(1-((t*.8+i/3)%1)); }); };
    return fin(g,{battleHeight:1.15}); };
  function memoryTint(m,col,op){ m.traverse(o=>{ if(!o.isMesh||!o.material) return; const a=o.geometry&&o.geometry.attributes&&o.geometry.attributes.color;
      if(a){ for(let i=0;i<a.count;i++){ const l=a.getX(i)*.3+a.getY(i)*.59+a.getZ(i)*.11; const c=new THREE.Color(col).multiplyScalar(.55+l*.8); a.setXYZ(i,c.r,c.g,c.b); } a.needsUpdate=true; }
      o.material=new THREE.MeshStandardMaterial({vertexColors:!!a,color:a?0xffffff:col,map:o.material.map||null,skinning:!!o.isSkinnedMesh,transparent:true,opacity:op,roughness:.5,emissive:new THREE.Color(col).multiplyScalar(.25),depthWrite:op>.8}); }); return m; }
  MOB.old_friend=()=>{ const m=memoryTint(window.buildChar(Object.assign({},CHAR_SPECS.rafi||{},{look:{hair:'messy',top:'hoodie',feet:'sneaker',eye:0x4a4a6a}})),0x9fb4e8,.82);
    const g=new THREE.Group(); g.add(m); const aura=new THREE.Sprite(new THREE.SpriteMaterial({map:tex('aura46',64,64,(c)=>{ const gr=c.createRadialGradient(32,32,2,32,32,31); gr.addColorStop(0,'rgba(190,210,255,.8)'); gr.addColorStop(1,'rgba(190,210,255,0)'); c.fillStyle=gr; c.fillRect(0,0,64,64); }),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.45})); aura.scale.set(1.6,2.4,1); aura.position.y=1.1; g.add(aura);
    g.userData.f37=(t)=>{ aura.material.opacity=.3+Math.sin(t*1.5)*.12; m.position.y=Math.sin(t*1.2)*.03; };
    return fin(g,{battleHeight:2.35}); };
  MOB.group_echo=()=>{ const g=new THREE.Group(); const keys=['adi','rafi','chen']; const ms=keys.map((k,i)=>{ const m=memoryTint(window.buildChar(Object.assign({},CHAR_SPECS[k]||{})),0xb8a8e8,.55+i*.1); m.position.set((i-1)*.75,0,-Math.abs(i-1)*.35); m.rotation.y=(1-i)*.3; m.scale.setScalar(i===1?1:.9); g.add(m); return m; });
    g.userData.f37=(t)=>{ ms.forEach((m,i)=>{ m.position.y=Math.sin(t*1.6+i*.5)*.04; m.rotation.y=(1-i)*.3+Math.sin(t*1.6-i*.5)*.1; }); };
    return fin(g,{battleHeight:2.3}); };

  window.LM46={MOB};
  window.__LM46_parts={K:()=>K,G:()=>G,eyes,brows,mouth,closedEyes,limb,feet,arms,label,plate,tex,ghost,basic,fin,memoryTint,cloud,init};

  function install(){
    if(window.__LM46__) return; if(!ready()){ setTimeout(install,60); return; } window.__LM46__=true; init();
    const raw=LM41.mob; LM41.mob=function(id){ if(MOB[id]){ try{ return MOB[id](); }catch(e){ console.warn('[LM46 mob '+id+']',e); } } return raw.apply(this,arguments); };
    if(window.__LM46B_install) window.__LM46B_install();
  }
  const later=()=>setTimeout(()=>setTimeout(install,0),0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();


/* 0.36 — a livelier open world. On top of the 0.34 outer city, every district gets:
   murals and torn posters on the walls, glowing shop signs that flicker, sidewalk curbs and
   crosswalks, street furniture (bins, electric cabinets, planters, café tables, scooters,
   kiosks), laundry lines that sway between buildings, steam rising from manholes, drifting
   leaves and paper, windows that switch on and off, cats that wander and run from you, pigeons
   that take off when you walk into them, and a street musician whose song gets louder as you
   come close (the first visit in each district gives a pigment). All cheap: instancing, small
   canvas textures, no extra lights. */
(function(){
  'use strict';
  const AV=4.5;
  const reduced=()=>{ try{ return (typeof LivingFX!=='undefined'&&LivingFX.reduced())||!!(G&&G.settings&&G.settings.reduceMotion); }catch(e){ return false; } };
  let seed=1; const rand=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
  const pick=a=>a[Math.floor(rand()*a.length)];
  const WD={scene:null,root:null,t:0,cats:[],flock:[],steam:null,leaves:null,signs:[],cloth:[],win:null,busker:null,spawnT:0};
  window.LM_WORLD36=WD;
  const PAL=['#ff4fa3','#ffb36b','#6ee7ff','#b18cff','#7ef0a6','#ffe066','#ff6b6b'];

  /* ---------- canvas textures (cached across districts) ---------- */
  const TEX={};
  function canvasTex(key,w,h,draw){
    if(TEX[key]) return TEX[key];
    const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); draw(g,w,h);
    const t=new THREE.CanvasTexture(c); t.anisotropy=2; if(THREE.sRGBEncoding&&'encoding' in t) t.encoding=THREE.sRGBEncoding; TEX[key]=t; return t;
  }
  function blob(g,x,y,r,col){ g.fillStyle=col; g.beginPath(); for(let a=0;a<=Math.PI*2+.01;a+=.5){ const rr=r*(.75+Math.random()*.4); g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); } g.closePath(); g.fill(); }
  const MURALS=[
    (g,w,h)=>{ g.fillStyle='#2b1d3a'; g.fillRect(0,0,w,h); for(let i=0;i<9;i++) blob(g,Math.random()*w,Math.random()*h,20+Math.random()*30,PAL[i%PAL.length]);
      g.strokeStyle='#fff'; g.lineWidth=7; g.beginPath(); g.ellipse(w/2,h/2,58,30,0,0,Math.PI*2); g.stroke(); g.fillStyle='#111'; g.beginPath(); g.arc(w/2,h/2,17,0,Math.PI*2); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(w/2+6,h/2-6,5,0,Math.PI*2); g.fill(); },
    (g,w,h)=>{ const gr=g.createLinearGradient(0,0,w,0); gr.addColorStop(0,'#ff4fa3'); gr.addColorStop(1,'#6ee7ff'); g.fillStyle=gr; g.fillRect(0,0,w,h);
      g.font='900 46px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.direction='rtl'; g.lineWidth=8; g.strokeStyle='#1a1022'; g.strokeText('לא מאושר',w/2,h/2); g.fillStyle='#fff'; g.fillText('לא מאושר',w/2,h/2); },
    (g,w,h)=>{ g.fillStyle='#173a3a'; g.fillRect(0,0,w,h); for(let i=0;i<14;i++){ g.strokeStyle=PAL[i%PAL.length]; g.lineWidth=6+Math.random()*8; g.beginPath(); g.moveTo(-10,Math.random()*h); g.bezierCurveTo(w*.3,Math.random()*h,w*.7,Math.random()*h,w+10,Math.random()*h); g.stroke(); } },
    (g,w,h)=>{ g.fillStyle='#3a2230'; g.fillRect(0,0,w,h); g.font='900 40px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.direction='rtl';
      g.fillStyle='#ffe066'; g.fillText('הייתי כאן',w/2,h/2-8); g.fillStyle='#ff4fa3'; for(let i=0;i<5;i++){ g.beginPath(); g.arc(30+i*48,h-22,8,0,Math.PI*2); g.fill(); } },
    (g,w,h)=>{ g.fillStyle='#1d2742'; g.fillRect(0,0,w,h); g.fillStyle='#ffe066'; g.beginPath(); g.arc(w*.75,h*.35,26,0,Math.PI*2); g.fill();
      for(let i=0;i<7;i++){ g.fillStyle=PAL[(i+2)%PAL.length]; const bw=20+Math.random()*24, bh=40+Math.random()*60; g.fillRect(i*38,h-bh,bw,bh); } },
    (g,w,h)=>{ g.fillStyle='#ffd1e6'; g.fillRect(0,0,w,h); g.fillStyle='#1a1022'; g.font='900 30px system-ui,sans-serif'; g.textAlign='center'; g.direction='rtl'; g.fillText('צבע זה לא פשע',w/2,h/2+10);
      for(let i=0;i<6;i++) blob(g,Math.random()*w,Math.random()<.5?14:h-14,12,PAL[i%PAL.length]); },
    (g,w,h)=>{ g.fillStyle='#24361f'; g.fillRect(0,0,w,h); for(let i=0;i<5;i++){ const x=30+i*52, y=h/2+Math.sin(i)*14; g.fillStyle=PAL[i%PAL.length]; g.beginPath(); g.arc(x,y,20,0,Math.PI*2); g.fill(); g.fillStyle='#111'; g.beginPath(); g.arc(x,y,7,0,Math.PI*2); g.fill(); } },
    (g,w,h)=>{ g.fillStyle='#402020'; g.fillRect(0,0,w,h); g.strokeStyle='#ffb36b'; g.lineWidth=10; g.lineCap='round'; g.beginPath(); g.moveTo(40,h-30); g.lineTo(90,30); g.lineTo(140,h-30); g.lineTo(190,30); g.lineTo(240,h-30); g.stroke(); g.fillStyle='#6ee7ff'; g.font='800 22px system-ui'; g.fillText('MEA',12,30); },
  ];
  const POSTERS=['אסור לצייר!','חתול אבוד — ניקס','דרוש: צבע','הופעה הלילה','הודעה מהעירייה','למסירה: ספה','שיעורי גיטרה','מי ראה את פיץ?'];
  const SIGNS=[['קפה','#ffb36b'],['פלאפל','#7ef0a6'],['מכולת','#6ee7ff'],['ספרים','#b18cff'],['צבעים','#ff4fa3'],['פיצה','#ff6b6b'],['מאפייה','#ffe066'],['כלי בית','#6ee7ff']];
  function muralTex(i){ return canvasTex('mural'+i,256,128,MURALS[i%MURALS.length]); }
  function posterTex(i){ return canvasTex('poster'+i,96,128,(g,w,h)=>{ g.fillStyle=['#f3ead6','#fff3a8','#d8f1ff','#ffd9e8'][i%4]; g.fillRect(0,0,w,h);
    g.fillStyle='#222'; g.font='800 15px system-ui,sans-serif'; g.textAlign='center'; g.direction='rtl'; const words=POSTERS[i%POSTERS.length].split(' '); words.forEach((wd,k)=>g.fillText(wd,w/2,30+k*20));
    g.strokeStyle='#999'; g.setLineDash([3,3]); for(let k=0;k<5;k++){ g.beginPath(); g.moveTo(12+k*17,h-26); g.lineTo(12+k*17,h-4); g.stroke(); }
    g.fillStyle='rgba(0,0,0,.08)'; g.beginPath(); g.moveTo(w,h*.65); g.lineTo(w*.7,h); g.lineTo(w,h); g.fill(); }); }
  function signTex(i){ const [txt,col]=SIGNS[i%SIGNS.length]; return canvasTex('sign'+i,192,64,(g,w,h)=>{ g.fillStyle='#120c18'; g.fillRect(0,0,w,h);
    g.font='900 38px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.direction='rtl'; g.shadowColor=col; g.shadowBlur=14; g.fillStyle=col; g.fillText(txt,w/2,h/2+2); g.shadowBlur=0; g.fillStyle='#fff'; g.globalAlpha=.55; g.fillText(txt,w/2,h/2+2); }); }
  const clothTex=()=>canvasTex('cloth',64,64,(g,w,h)=>{ g.fillStyle='#fff'; g.fillRect(0,0,w,h); g.fillStyle='rgba(0,0,0,.12)'; for(let y=0;y<h;y+=8) g.fillRect(0,y,w,3); });
  const leafTex=()=>canvasTex('leaf',32,32,(g)=>{ g.fillStyle='#d9a441'; g.beginPath(); g.ellipse(16,16,12,6,.6,0,Math.PI*2); g.fill(); });
  const steamTex=()=>canvasTex('steam',64,64,(g,w,h)=>{ const gr=g.createRadialGradient(32,32,2,32,32,30); gr.addColorStop(0,'rgba(255,255,255,.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); });

  /* ---------- helpers ---------- */
  function outerBuildings(){ return (W3.colliders||[]).filter(c=>c.outer34&&c.hw>2&&c.hd>2); }
  function freeSpot(x,z,r){
    if((W3.colliders||[]).some(c=>Math.abs(c.x-x)<c.hw+r&&Math.abs(c.z-z)<c.hd+r)) return false;
    if((W3.interactables||[]).some(i=>Math.hypot(i.x-x,i.z-z)<r+3.2)) return false;
    return true;
  }
  // the face of a building that looks at the nearest avenue: {x,z,ry,span}
  function faceToAvenue(c){
    if(Math.abs(c.x)<Math.abs(c.z)){ const s=-Math.sign(c.x)||1; return {x:c.x+s*(c.hw+.04),z:c.z,ry:s>0?Math.PI/2:-Math.PI/2,span:c.hd*2}; }
    const s=-Math.sign(c.z)||1; return {x:c.x,z:c.z+s*(c.hd+.04),ry:s>0?0:Math.PI,span:c.hw*2};
  }
  const box=new THREE.BoxGeometry(1,1,1), plane=new THREE.PlaneGeometry(1,1);
  const O=new THREE.Object3D();
  function M(x,y,z,sx,sy,sz,ry,rx,rz){ O.position.set(x,y,z); O.rotation.set(rx||0,ry||0,rz||0); O.scale.set(sx,sy,sz); O.updateMatrix(); return O.matrix.clone(); }
  function inst(geo,mat,list,root){ if(!list.length) return null; const m=new THREE.InstancedMesh(geo,mat,list.length); list.forEach((mx,i)=>m.setMatrixAt(i,mx)); m.instanceMatrix.needsUpdate=true; m.receiveShadow=true; root.add(m); return m; }
  const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{}));

  /* ---------- build ---------- */
  function build(id){
    clear();
    if(typeof W3==='undefined'||!W3.scene||(window.LM55&&LM55.own&&LM55.own(id))) return;
    seed=0; for(const ch of id) seed=(seed*33+ch.charCodeAt(0))>>>0; seed=(seed^0x5bd1e995)>>>0;
    const root=new THREE.Group(); root.name='World details (0.36)'; WD.root=root; WD.scene=id;
    const BW=window.LM_BIGWORLD||{}; const B=(id==='alley')?{x:44,z:42}:{x:50,z:50};
    const blds=outerBuildings();

    // murals, posters and shop signs on the avenue-facing walls
    let mi=0,pi=0,si=0;
    blds.forEach(c=>{
      const f=faceToAvenue(c), r=rand();
      const nx=Math.sin(f.ry), nz=Math.cos(f.ry);
      if(r<.5&&f.span>4){ const w=Math.min(f.span-1,6.2), m=new THREE.Mesh(plane,new THREE.MeshStandardMaterial({map:muralTex(mi++),roughness:.9}));
        m.scale.set(w,w/2,1); m.position.set(f.x,1.3+w/4,f.z); m.rotation.y=f.ry; root.add(m); }
      else if(r<.75){ const sm=new THREE.MeshBasicMaterial({map:signTex(si++),transparent:true});
        const m=new THREE.Mesh(plane,sm); m.scale.set(2.6,.87,1); m.position.set(f.x+nx*.08,3.3,f.z+nz*.08); m.rotation.y=f.ry; root.add(m); WD.signs.push({m,ph:rand()*10,flick:rand()<.35});
        const aw=new THREE.Mesh(box,std(new THREE.Color(pick(PAL)).getHex())); aw.scale.set(3.2,.12,1.1); aw.position.set(f.x+nx*.55,2.55,f.z+nz*.55); aw.rotation.y=f.ry; aw.rotation.x=0; root.add(aw); }
      if(rand()<.45){ // a second mural on a side wall, seen from the side streets
        const side=Math.abs(f.ry)<.1||Math.abs(Math.abs(f.ry)-Math.PI)<.1, sx=rand()<.5?-1:1, span=side?c.hd*2:c.hw*2;
        if(span>4){ const w=Math.min(span-1.2,5.6), m=new THREE.Mesh(plane,new THREE.MeshStandardMaterial({map:muralTex(mi++),roughness:.9}));
          m.scale.set(w,w/2,1); if(side){ m.position.set(c.x+sx*(c.hw+.04),1.4+w/4,c.z); m.rotation.y=sx>0?Math.PI/2:-Math.PI/2; } else { m.position.set(c.x,1.4+w/4,c.z+sx*(c.hd+.04)); m.rotation.y=sx>0?0:Math.PI; } root.add(m); } }
      const np=rand()<.6?1:0;
      for(let k=0;k<np;k++){ const off=(rand()-.5)*(f.span-1.5), px=f.x+Math.cos(f.ry)*off+nx*.06, pz=f.z-Math.sin(f.ry)*off+nz*.06;
        const pm=new THREE.Mesh(plane,new THREE.MeshStandardMaterial({map:posterTex(pi++),roughness:1,side:THREE.DoubleSide})); pm.scale.set(.6,.8,1); pm.position.set(px,1.1+rand()*.5,pz); pm.rotation.set(0,f.ry,(rand()-.5)*.15); root.add(pm); }
    });

    // curbs along both avenues + crosswalk stripes where the avenues meet the plaza
    const curbs=[], stripes=[], inner=18;
    for(const s of [-1,1]){ for(let k=-B.z;k<B.z;k+=6){ if(Math.abs(k)<inner) continue; curbs.push(M(s*AV,.08,k+3,.25,.16,6)); }
                            for(let k=-B.x;k<B.x;k+=6){ if(Math.abs(k)<inner) continue; curbs.push(M(k+3,.08,s*AV,6,.16,.25)); } }
    for(const s of [-1,1]) for(let k=-3.5;k<=3.5;k+=1){ stripes.push(M(k,.025,s*(inner+1),.55,.02,2.2)); stripes.push(M(s*(inner+1),.025,k,2.2,.02,.55)); }
    inst(box,std(0x8e8a86),curbs,root); inst(box,new THREE.MeshStandardMaterial({color:0xece6dc,roughness:.9}),stripes,root);

    // street furniture on the sidewalks
    const bins=[],binLids=[],cabs=[],planters=[],flowers=[],tables=[],umbrellas=[],scooters=[],wheels=[],kiosks=[],hydrants=[];
    const slots=[], bt=window.LM55&&LM55.ready()?new LM55.Batch(root):null, fol=bt&&LM55.foliage();
    for(let k=inner+3;k<Math.max(B.x,B.z)-6;k+=4.5) for(const s of [-1,1]) for(const side of [-1,1]){ slots.push([side*(AV+1.9),s*k,'v']); slots.push([s*k,side*(AV+1.9),'h']); }
    slots.forEach(([x,z,o])=>{
      if(Math.abs(x)>B.x-3||Math.abs(z)>B.z-3) return; if(rand()<.38) return;
      const ry=o==='v'?(x>0?-Math.PI/2:Math.PI/2):(z>0?Math.PI:0);
      const kind=pick(['bin','bin','cab','planter','planter','cafe','scooter','kiosk','hydrant']);
      if(!freeSpot(x,z,kind==='kiosk'||kind==='cafe'?1.4:.8)) return;
      if(bt){ const T={bin:['bin',1,.55],cab:['cab',1,.65],planter:['planter',1.15,.7],cafe:['cafe',1,1.1],scooter:['scooter',1.15,0],kiosk:['kiosk',.95,1.15],hydrant:['hydrant',1,0]}[kind], C=pick([0xe85d75,0x3fb6a8,0xf2b134,0x6c7ae0]);
        bt.put(T[0],x,z,{s:T[1],ry:ry+(kind==='scooter'?.5:0),pal:kind==='planter'?Object.assign({GLOW2:new THREE.Color(pick(PAL)).getHex()},fol):kind==='cafe'||kind==='scooter'||kind==='kiosk'?{GLOW2:C}:null}); if(kind==='planter'&&freeSpot(x+(o==='v'?0:1.2),z+(o==='v'?1.2:0),.5)) bt.put('planter',x+(o==='v'?0:1.2),z+(o==='v'?1.2:0),{s:.85,pal:fol}); if(T[2]) W3.colliders.push({x,z,hw:T[2],hd:T[2],w36:true}); return; }
      if(kind==='bin'){ bins.push(M(x,.5,z,.7,1,.7,ry)); binLids.push(M(x,1.05,z,.8,.1,.8,ry)); W3.colliders.push({x,z,hw:.4,hd:.4,w36:true}); }
      if(kind==='cab'){ cabs.push(M(x,.75,z,1.1,1.5,.5,ry)); W3.colliders.push({x,z,hw:.6,hd:.6,w36:true}); }
      if(kind==='planter'){ planters.push(M(x,.35,z,1.4,.7,.7,ry)); for(let f=0;f<5;f++) flowers.push(M(x+(rand()-.5)*1.1,.8+rand()*.15,z+(rand()-.5)*.5,.22,.22,.22)); W3.colliders.push({x,z,hw:.7,hd:.7,w36:true}); }
      if(kind==='cafe'){ tables.push(M(x,.75,z,.9,.06,.9)); tables.push(M(x,.38,z,.1,.75,.1)); umbrellas.push(M(x,2.2,z,2.2,.5,2.2)); tables.push(M(x,1.2,z,.06,2,.06));
        [[.8,0],[-.8,0]].forEach(([dx,dz])=>{ const cx=o==='v'?x+dz:x+dx, cz=o==='v'?z+dx:z+dz; tables.push(M(cx,.45,cz,.45,.06,.45)); tables.push(M(cx,.7,cz+(o==='v'?0:.2),.45,.5,.06,o==='v'?Math.PI/2:0)); });
        W3.colliders.push({x,z,hw:1.1,hd:1.1,w36:true}); }
      if(kind==='scooter'){ scooters.push(M(x,.45,z,.35,.35,1.4,ry+Math.PI/2)); scooters.push(M(x,.95,z,.12,.9,.12,ry+Math.PI/2)); wheels.push(M(x+(o==='v'?0:.55),.22,z+(o==='v'?.55:0),.44,.44,.12,ry)); wheels.push(M(x-(o==='v'?0:.55),.22,z-(o==='v'?.55:0),.44,.44,.12,ry)); }
      if(kind==='kiosk'){ kiosks.push(M(x,1.1,z,1.8,2.2,1.4,ry)); umbrellas.push(M(x,2.35,z,2.2,.2,1.8,ry)); W3.colliders.push({x,z,hw:1,hd:1,w36:true}); }
      if(kind==='hydrant'){ hydrants.push(M(x,.35,z,.3,.7,.3)); }
    });
    if(bt) bt.done();
    inst(box,std(0x2f6b45),bins,root); inst(box,std(0x23503a),binLids,root);
    inst(box,std(0x9aa3a8,{metalness:.3}),cabs,root); inst(box,std(0x8a5a3c),planters,root);
    const fl=inst(new THREE.IcosahedronGeometry(.6,0),new THREE.MeshStandardMaterial({roughness:.6}),flowers,root); if(fl&&fl.setColorAt){ flowers.forEach((_,i)=>fl.setColorAt(i,new THREE.Color(pick(PAL)))); fl.instanceColor.needsUpdate=true; }
    inst(box,std(0x3a3a40),tables,root);
    const um=inst(new THREE.ConeGeometry(.5,1,8),std(0xffffff),umbrellas,root); if(um&&um.setColorAt){ umbrellas.forEach((_,i)=>um.setColorAt(i,new THREE.Color(pick(['#e85d75','#3fb6a8','#f2b134','#6c7ae0'])))); um.instanceColor.needsUpdate=true; }
    const sc=inst(box,std(0xffffff),scooters,root); if(sc&&sc.setColorAt){ scooters.forEach((_,i)=>sc.setColorAt(i,new THREE.Color(pick(['#e84a5f','#2a9d8f','#f4a261','#3d5a80'])))); sc.instanceColor.needsUpdate=true; }
    inst(new THREE.CylinderGeometry(.5,.5,1,12),std(0x1a1a1a),wheels,root);
    inst(box,std(0x3d5a80),kiosks,root); inst(new THREE.CylinderGeometry(.5,.6,1,8),std(0xd94b3c),hydrants,root);

    // laundry lines across the side streets (between buildings that face each other)
    const cloths=[];
    for(let i=0;i<blds.length&&WD.cloth.length<10;i++){ const a=blds[i]; const b=blds.find(c=>c!==a&&Math.abs(c.z-a.z)<1.5&&Math.abs(c.x-a.x)>8&&Math.abs(c.x-a.x)<12);
      if(!b||rand()<.5) continue; const y=5.2+rand()*2, x0=Math.min(a.x,b.x)+(a.x<b.x?a.hw:b.hw), x1=Math.max(a.x,b.x)-(a.x<b.x?b.hw:a.hw), z=a.z+(rand()-.5)*2;
      const line=new THREE.Mesh(box,std(0x222222)); line.scale.set(x1-x0,.03,.03); line.position.set((x0+x1)/2,y,z); root.add(line);
      const n=3+Math.floor(rand()*4); for(let k=0;k<n;k++){ const cm=new THREE.Mesh(plane,new THREE.MeshStandardMaterial({map:clothTex(),color:new THREE.Color(pick(PAL)),side:THREE.DoubleSide,roughness:1}));
        const w=.6+rand()*.5,h=.7+rand()*.5; cm.geometry=plane; cm.scale.set(w,h,1); const px=x0+(k+.5)*(x1-x0)/n; cm.position.set(px,y-h/2,z); root.add(cm); WD.cloth.push({m:cm,ph:rand()*6}); } }

    // windows that switch on and off (the 0.34 instanced windows)
    WD.win=null; W3.scene.traverse(o=>{ if(!WD.win&&o.isInstancedMesh&&o.instanceColor&&o.parent&&/0\.34/.test(o.parent.name||'')&&o.count>20) WD.win=o; });

    // steam from manholes
    if(!reduced()){
      const vents=[]; for(let k=0;k<4;k++){ const along=inner+6+rand()*(Math.max(B.x,B.z)-inner-14), s=rand()<.5?-1:1; const x=rand()<.5?(rand()-.5)*3:s*along, z=Math.abs(x)<2?s*along:(rand()-.5)*3; if(freeSpot(x,z,.6)) vents.push([x,z]); }
      vents.forEach(([x,z])=>{ const cov=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.04,16),std(0x2c2c30,{metalness:.5})); cov.position.set(x,.03,z); root.add(cov); });
      if(vents.length){ const N=vents.length*10, sp=new THREE.InstancedMesh(plane,new THREE.MeshBasicMaterial({map:steamTex(),transparent:true,depthWrite:false,opacity:.5}),N); sp.frustumCulled=false; root.add(sp);
        WD.steam={m:sp,vents,parts:Array.from({length:N},(_,i)=>({v:i%vents.length,age:rand()*3}))}; }
      // drifting leaves / paper around the hero
      const LN=26, lv=new THREE.InstancedMesh(plane,new THREE.MeshBasicMaterial({map:leafTex(),transparent:true,side:THREE.DoubleSide,depthWrite:false}),LN); lv.frustumCulled=false; root.add(lv);
      WD.leaves={m:lv,p:Array.from({length:LN},()=>({x:(rand()-.5)*30,y:rand()*4,z:(rand()-.5)*30,s:rand()*6,sz:.25+rand()*.2}))};
    }

    // cats and a pigeon flock
    const catSpecs=['pablo','latifa'];
    if(typeof buildChar==='function'&&typeof CHAR_SPECS!=='undefined'&&!reduced()){
      for(let k=0;k<3;k++){ const spec=Object.assign({},CHAR_SPECS[catSpecs[k%2]]||{cat:true}); if(k===2){ spec.fur=0xd98c3a; spec.hair=0xd98c3a; spec.shirt=0xc77a2a; }
        const m=buildChar(spec); m.scale.setScalar(.42); const p=randomWalkable(B,inner); m.position.set(p[0],0,p[1]); root.add(m); WD.cats.push({m,tx:p[0],tz:p[1],wait:rand()*3,flee:0,meowed:0}); }
      const plazas=(BW.lastPlazas)||[];
      const fx=[[AV+2.2,inner+8],[-(inner+10),-AV-2.2],[inner+14,AV+2]];
      fx.forEach(([x,z],gi)=>{ if(!freeSpot(x,z,1)) return; const n=7, pg=new THREE.InstancedMesh(new THREE.SphereGeometry(.16,8,6),std(0x8a8f99),n), hd=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,8,6),std(0x5d6470),n);
        pg.frustumCulled=false; hd.frustumCulled=false; root.add(pg,hd); const birds=Array.from({length:n},()=>({x:x+(rand()-.5)*3,z:z+(rand()-.5)*3,y:0,vy:0,vx:0,vz:0,ph:rand()*6,ry:rand()*6}));
        WD.flock.push({body:pg,head:hd,birds,x,z,state:'ground',t:0}); });
    }

    // street musician in a plaza near the centre
    if(typeof buildChar==='function'&&typeof CHAR_SPECS!=='undefined'){
      const spots=[[AV+3,inner+4],[-(AV+3),-(inner+4)],[inner+4,-(AV+3)],[-(inner+4),AV+3]];
      const sp=spots.find(([x,z])=>freeSpot(x,z,1.2));
      if(sp){ const spec=Object.assign({},CHAR_SPECS.rafi||CHAR_SPECS.adi||{},{shirt:0x3f6fb5,accent:0xffe066});
        const m=buildChar(spec); m.position.set(sp[0],0,sp[1]); m.rotation.y=Math.atan2(-sp[0],-sp[1]); root.add(m);
        const guitar=new THREE.Group(); const body=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.14,14),std(0xb5651d)); body.rotation.x=Math.PI/2; const neck=new THREE.Mesh(box,std(0x5a3a1a)); neck.scale.set(.08,.08,.9); neck.position.set(0,0,.5);
        guitar.add(body,neck); guitar.position.set(0,1.05,.35); guitar.rotation.y=-.9; guitar.rotation.z=.3; m.add(guitar);
        const hat=new THREE.Mesh(new THREE.CylinderGeometry(.3,.22,.12,12),std(0x6a4a2a)); hat.position.set(.7,.06,.5); m.add(hat);
        const notes=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.09,0),new THREE.MeshBasicMaterial({color:0xffe066}),6); notes.frustumCulled=false; root.add(notes);
        WD.busker={m,x:sp[0],z:sp[1],notes,arm:0};
        W3.colliders.push({x:sp[0],z:sp[1],hw:.5,hd:.5,w36:true}); }
    }
    W3.scene.add(root);
  }
  function randomWalkable(B,inner){
    for(let k=0;k<30;k++){ const s=rand()<.5?-1:1, along=inner+2+rand()*(Math.max(B.x,B.z)-inner-8), off=(rand()-.5)*(AV*2-1.5);
      const p=rand()<.5?[off,s*along]:[s*along,off]; if(Math.abs(p[0])<B.x-3&&Math.abs(p[1])<B.z-3&&freeSpot(p[0],p[1],.5)) return p; }
    return [AV-1,inner+4];
  }
  function clear(){
    if(WD.root&&WD.root.parent) WD.root.parent.remove(WD.root);
    if(typeof W3!=='undefined'&&W3.colliders) W3.colliders=W3.colliders.filter(c=>!c.w36);
    Object.assign(WD,{root:null,cats:[],flock:[],steam:null,leaves:null,signs:[],cloth:[],win:null,busker:null});
    try{ window.LMAUDIO&&LMAUDIO.busker(0); }catch(e){}
  }

  /* ---------- per-frame life ---------- */
  const tmp=new THREE.Object3D(), col=new THREE.Color();
  function tick(dt){
    if(typeof W3==='undefined'||W3.mode!=='explore'||!WD.root||WD.scene!==W3.current) { if(WD.busker) try{ LMAUDIO.busker(0); }catch(e){} return; }
    dt=Math.min(.05,dt||.016); WD.t+=dt; const t=WD.t, P=W3.player&&W3.player.position; if(!P) return;
    // signs flicker
    WD.signs.forEach(s=>{ const on=!s.flick||Math.sin(t*23+s.ph)>-.85||Math.sin(t*1.3+s.ph)>-.2; s.m.material.opacity=on?1:.35; });
    // laundry sways
    WD.cloth.forEach(c=>{ c.m.rotation.x=Math.sin(t*1.7+c.ph)*.25; c.m.rotation.y=Math.sin(t*1.1+c.ph)*.12; });
    // windows switch on/off
    if(WD.win&&rand()<dt*1.5){ const i=Math.floor(rand()*WD.win.count); WD.win.getColorAt(i,col); const lit=col.r>.5; WD.win.setColorAt(i,col.set(lit?0x27303b:pick([0xffc77a,0xf2a65a,0xbfe3ff]))); WD.win.instanceColor.needsUpdate=true; }
    // steam
    if(WD.steam){ const S=WD.steam; S.parts.forEach((p,i)=>{ p.age+=dt; if(p.age>3) p.age=0; const v=S.vents[p.v], k=p.age/3;
      tmp.position.set(v[0]+Math.sin(p.age*2+i)*.3*k,.2+k*3,v[1]+Math.cos(p.age*1.7+i)*.3*k); tmp.quaternion.copy(W3.camera.quaternion); const sz=.5+k*1.6; tmp.scale.set(sz,sz,sz); tmp.updateMatrix(); S.m.setMatrixAt(i,tmp.matrix); });
      S.m.instanceMatrix.needsUpdate=true; S.m.material.opacity=.38; }
    // leaves drift with the wind around the hero
    if(WD.leaves){ const L=WD.leaves; L.p.forEach((l,i)=>{ l.s+=dt; l.x+=dt*(1.1+Math.sin(l.s*.7)*.6); l.z+=dt*Math.sin(l.s*.5+i)*.5; l.y+=Math.sin(l.s*2+i)*dt*.6-dt*.25;
      if(l.y<.03){ l.y=.03; } if(l.x-P.x>16||l.y<.05&&rand()<dt*.2){ l.x=P.x-16+rand()*4; l.z=P.z+(rand()-.5)*28; l.y=1+rand()*4; }
      if(Math.abs(l.z-P.z)>16) l.z=P.z+(rand()-.5)*28;
      tmp.position.set(l.x,l.y,l.z); tmp.rotation.set(l.s*2,l.s*3,l.s); tmp.scale.set(l.sz,l.sz,l.sz); tmp.updateMatrix(); L.m.setMatrixAt(i,tmp.matrix); }); L.m.instanceMatrix.needsUpdate=true; }
    // cats: wander, sit, run from the hero; meow when close
    const B=(WD.scene==='alley')?{x:44,z:42}:{x:50,z:50};
    WD.cats.forEach(c=>{ const m=c.m, d=Math.hypot(m.position.x-P.x,m.position.z-P.z);
      if(d<2.4&&c.flee<=0){ c.flee=1.6; const a=Math.atan2(m.position.x-P.x,m.position.z-P.z); c.tx=m.position.x+Math.sin(a)*6; c.tz=m.position.z+Math.cos(a)*6;
        if(t-c.meowed>6){ c.meowed=t; meow(); } }
      c.flee-=dt; const dx=c.tx-m.position.x, dz=c.tz-m.position.z, dd=Math.hypot(dx,dz);
      if(dd<.2){ c.wait-=dt; if(c.wait<=0){ const p=randomWalkable(B,18); c.tx=p[0]; c.tz=p[1]; c.wait=2+rand()*5; } }
      else { const sp=c.flee>0?3.6:.9, st=Math.min(dd,sp*dt), nx=m.position.x+dx/dd*st, nz=m.position.z+dz/dd*st;
        if(!(W3.colliders||[]).some(k=>Math.abs(k.x-nx)<k.hw+.2&&Math.abs(k.z-nz)<k.hd+.2)&&Math.abs(nx)<B.x-1&&Math.abs(nz)<B.z-1){ m.position.x=nx; m.position.z=nz; } else { c.tx=m.position.x; c.tz=m.position.z; }
        m.rotation.y=Math.atan2(dx,dz); }
      const p=m.userData.parts; if(p){ const moving=dd>.2, g=moving?Math.sin(t*(c.flee>0?18:9))*.6:0; p.legL.rotation.x=g; p.legR.rotation.x=-g; p.armL.rotation.x=-g; p.armR.rotation.x=g; p.head.rotation.y=moving?0:Math.sin(t*.8+m.id)*.4; } });
    // pigeons: peck on the ground; burst into the air when the hero comes close
    WD.flock.forEach(f=>{ const d=Math.hypot(f.x-P.x,f.z-P.z);
      if(f.state==='ground'&&d<3.4){ f.state='fly'; f.t=0; f.birds.forEach(b=>{ const a=Math.atan2(b.x-P.x,b.z-P.z)+(rand()-.5); b.vx=Math.sin(a)*4; b.vz=Math.cos(a)*4; b.vy=4+rand()*2; }); flap(); }
      if(f.state==='fly'){ f.t+=dt; if(f.t>14&&d>9){ f.state='ground'; f.birds.forEach(b=>{ b.x=f.x+(rand()-.5)*3; b.z=f.z+(rand()-.5)*3; b.y=0; }); } }
      f.birds.forEach((b,i)=>{
        if(f.state==='fly'){ b.x+=b.vx*dt; b.z+=b.vz*dt; b.y+=b.vy*dt; b.vy=Math.max(.5,b.vy-dt*1.5); }
        else { b.ph+=dt; if(rand()<dt*.6){ b.ry+=(rand()-.5)*2; } b.x+=Math.sin(b.ry)*dt*.12; b.z+=Math.cos(b.ry)*dt*.12; }
        const peck=f.state==='ground'?Math.max(0,Math.sin(b.ph*5))*.08:0;
        tmp.position.set(b.x,.16+b.y,b.z); tmp.rotation.set(0,b.ry,0); tmp.scale.set(1,f.state==='fly'?.7+Math.abs(Math.sin(t*20+i))*.5:1,1.4); tmp.updateMatrix(); f.body.setMatrixAt(i,tmp.matrix);
        tmp.position.set(b.x+Math.sin(b.ry)*.18,.3+b.y-peck,b.z+Math.cos(b.ry)*.18); tmp.scale.set(1,1,1); tmp.updateMatrix(); f.head.setMatrixAt(i,tmp.matrix); });
      f.body.instanceMatrix.needsUpdate=true; f.head.instanceMatrix.needsUpdate=true; });
    // busker: strum, music notes, spatial song, a tip on the first visit
    const bk=WD.busker;
    if(bk){ const d=Math.hypot(bk.x-P.x,bk.z-P.z), p=bk.m.userData.parts; if(p){ p.armR.rotation.x=-.9+Math.sin(t*9)*.35; p.armL.rotation.x=-1.2; p.head.rotation.z=Math.sin(t*2.2)*.12; }
      for(let i=0;i<6;i++){ const k=((t*.5+i/6)%1); tmp.position.set(bk.x+Math.sin(i*2.1+t)*.5*k,1.6+k*2.2,bk.z+Math.cos(i*1.3)*.4*k); tmp.rotation.set(0,t,0); const s=(1-k)*1.2; tmp.scale.set(s,s,s); tmp.updateMatrix(); bk.notes.setMatrixAt(i,tmp.matrix); } bk.notes.instanceMatrix.needsUpdate=true;
      const lvl=d<22?Math.pow(1-d/22,1.6):0; try{ window.LMAUDIO&&LMAUDIO.busker(lvl); }catch(e){}
      const flag='lm36_busk_'+WD.scene;
      if(d<3.2&&G&&G.flags&&!G.flags[flag]&&typeof canControl==='function'&&canControl()){ G.flags[flag]=true; try{ G.pigment=Math.min(G.pigMax,(G.pigment||0)+1); refreshHUD(); }catch(e){}
        if(typeof toast==='function') toast('🎸','נגן רחוב: "שיר על קירות שלא שואלים רשות." +1 פיגמנט'); try{ LMAUDIO.jingle('item'); }catch(e){} } }
  }
  function meow(){ try{ const c=window.LMAUDIO&&LMAUDIO.ctx(); if(!c||c.state!=='running'||(G&&G.settings&&G.settings.sfx===false)) return; const t=c.currentTime+.01;
    const o=c.createOscillator(), g=c.createGain(), bp=c.createBiquadFilter(); o.type='sawtooth'; o.frequency.setValueAtTime(520,t); o.frequency.linearRampToValueAtTime(820,t+.12); o.frequency.linearRampToValueAtTime(480,t+.45);
    bp.type='bandpass'; bp.Q.value=4; bp.frequency.setValueAtTime(900,t); bp.frequency.linearRampToValueAtTime(1600,t+.15); bp.frequency.linearRampToValueAtTime(800,t+.45);
    g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.08*((G.settings.sfxVolume||70)/100),t+.05); g.gain.exponentialRampToValueAtTime(.0001,t+.5); o.connect(bp); bp.connect(g); g.connect(c.destination); o.start(t); o.stop(t+.55); }catch(e){} }
  function flap(){ try{ const c=window.LMAUDIO&&LMAUDIO.ctx(); if(!c||c.state!=='running'||(G&&G.settings&&G.settings.sfx===false)) return; const t=c.currentTime;
    for(let k=0;k<10;k++){ const tt=t+k*.05+Math.random()*.03, len=Math.floor(c.sampleRate*.05), b=c.createBuffer(1,len,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
      const s=c.createBufferSource(); s.buffer=b; const bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=700+Math.random()*500; const g=c.createGain(); g.gain.value=.12*((G.settings.sfxVolume||70)/100); s.connect(bp); bp.connect(g); g.connect(c.destination); s.start(tt); } }catch(e){} }

  function install(){
    if(window.__LM36W__) return; window.__LM36W__=true;
    if(typeof window.loadEnv3D==='function'){ const raw=window.loadEnv3D; window.loadEnv3D=function(id){ const r=raw.apply(this,arguments); try{ build(id||W3.current); }catch(e){ console.warn('[LM 0.36 world]',e); } return r; }; }
    if(typeof window.animate3DBody==='function'){ const raw=window.animate3DBody; window.animate3DBody=function(dt){ const r=raw.apply(this,arguments); try{ tick(dt); }catch(e){ if(!WD._err){ WD._err=1; console.warn('[LM 0.36 world tick]',e); } } return r; }; }
    // a district already on screen (loaded before this ran)
    try{ if(typeof W3!=='undefined'&&W3.scene&&W3.current&&!WD.root) build(W3.current); }catch(e){}
  }
  window.LM_WORLD36.rebuild=()=>build(W3.current);
  const later=()=>setTimeout(()=>setTimeout(install,0),0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();

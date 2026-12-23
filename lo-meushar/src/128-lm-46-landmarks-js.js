
/* 0.46 — the landmarks each district is named after, rebuilt in the story plaza:
   the clock tower gets a real face that tells the time, a balcony and a spire; the factory
   gets three tall smoking brick chimneys and its sign; the station a locomotive with a
   carriage on the rails, a platform canopy and a departure board; the roof gardens a proper
   broken airship; the city below glowing crystal clusters at the old columns. The flat
   placeholders they replace are hidden. */
(function(){
  'use strict';
  let K,G,V,SH;
  const L={root:null,scene:null,anim:[],t:0};
  const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{}));
  const basic=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
  const TEX={};
  function tex(key,w,h,draw){ if(TEX[key]) return TEX[key]; const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); if(THREE.sRGBEncoding) t.encoding=THREE.sRGBEncoding; TEX[key]=t; return t; }
  // hide the scene's own top-level placeholder meshes that match a test
  function hide(test){ let n=0; W3.scene.children.forEach(o=>{ if(o.isMesh&&o.visible&&test(o)){ o.visible=false; n++; } }); return n; }
  const near=(o,x,y,z,e)=>Math.abs(o.position.x-x)<(e||.3)&&Math.abs(o.position.y-y)<(e||.3)&&Math.abs(o.position.z-z)<(e||.3);
  function puffs(g,n,col){ const a=[]; for(let i=0;i<n;i++){ const m=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),basic(col,{transparent:true,opacity:.3,depthWrite:false})); g.add(m); a.push(m); } return a; }

  const SETS={
    clock(g){ hide(o=>(o.geometry.type==='CircleGeometry'&&near(o,0,14,-7))||(o.geometry.type==='BoxGeometry'&&near(o,0,14.4,-6.9)));
      const face=new THREE.Mesh(new THREE.CircleGeometry(2.3,48),basic(0xffffff,{map:tex('cf',256,256,(c)=>{ c.fillStyle='#f4ead2'; c.beginPath(); c.arc(128,128,124,0,Math.PI*2); c.fill(); c.lineWidth=10; c.strokeStyle='#6b4a22'; c.stroke(); c.fillStyle='#3a2a1a';
        for(let i=0;i<60;i++){ const a=i/60*Math.PI*2; c.save(); c.translate(128+Math.sin(a)*108,128-Math.cos(a)*108); c.rotate(a); c.fillRect(-1.5,-4,3,i%5?6:16); c.restore(); } c.font='700 26px serif'; c.textAlign='center'; c.textBaseline='middle'; ['XII','III','VI','IX'].forEach((n,i)=>{ const a=i*Math.PI/2; c.fillText(n,128+Math.sin(a)*82,128-Math.cos(a)*82); }); })}));
      face.position.set(0,14,-6.86); g.add(face);
      const k=new K().add(new THREE.TorusGeometry(2.4,.18,10,48),0xc9a23a,V(0,14,-6.84)).add(G.box,0x2a3142,V(0,11.4,-6.7),null,V(5.4,.25,.6)).add(G.box,0xc9a23a,V(0,11.6,-6.45),null,V(5.4,.06,.06));
      for(let i=0;i<9;i++) k.add(G.box,0xc9a23a,V(-2.6+i*.65,11.85,-6.45),null,V(.05,.45,.05));
      k.add(G.cone(4.3,5.5,4),0x223040,V(0,23.2,-10),[0,Math.PI/4,0]).add(G.box,0x2a3142,V(0,20.6,-10),null,V(6.4,.5,6.4)).add(G.cyl(.08,.08,1.6,8),0xc9a23a,V(0,26.6,-10)).add(G.sph,0xc9a23a,V(0,27.5,-10),null,V(.25,.25,.25));
      [[-3,-7],[3,-7],[-3,-13],[3,-13]].forEach(([x,z])=>k.add(G.cone(.45,2.2,4),0x223040,V(x,21.9,z),[0,Math.PI/4,0]).add(G.sph,0xc9a23a,V(x,23.1,z),null,V(.12,.12,.12)));
      [[-1.9,16.6],[1.9,16.6]].forEach(([x,y])=>{ k.add(G.box,0x1a2232,V(x,y-.2,-6.9),null,V(.7,1.3,.08)).add(new THREE.TorusGeometry(.35,.05,6,14,Math.PI),0xc9a23a,V(x,y+.45,-6.86)); });
      g.add(k.mesh(SH));
      const hand=(len,w,col)=>{ const p=new THREE.Group(); p.position.set(0,14,-6.78); const m=new THREE.Mesh(new THREE.BoxGeometry(w,len,.05),basic(col)); m.position.y=len/2-.15; p.add(m); g.add(p); return p; };
      const H=hand(1.3,.16,0x2a1a10), M=hand(1.9,.1,0x2a1a10), S=hand(2.0,.04,0xc0392b);
      L.anim.push(()=>{ const d=new Date(), s=d.getSeconds()+d.getMilliseconds()/1000, m=d.getMinutes()+s/60, h=(d.getHours()%12)+m/60; S.rotation.z=-s/60*Math.PI*2; M.rotation.z=-m/60*Math.PI*2; H.rotation.z=-h/12*Math.PI*2; }); },
    factory(g){ hide(o=>(o.geometry.type==='CylinderGeometry'&&Math.abs(o.position.z+10)<.3&&Math.abs(o.position.y-3)<.3)||(o.geometry.type==='SphereGeometry'&&Math.abs(o.position.z+10)<.3&&Math.abs(o.position.y-7)<.3));
      const k=new K(), tops=[];
      [[-8,-14.5,19],[0,-16,23],[8,-14.5,18]].forEach(([x,z,h])=>{ k.add(G.cyl(.9,1.25,h,18),0x7a3a2a,V(x,h/2,z)); for(let b=0;b<3;b++) k.add(G.cyl(1.0-b*.03,1.0-b*.03,.4,18),b===1?0xe8e0d0:0x5a2a1e,V(x,h-1.2-b*2.4,z)); k.add(G.cyl(1.05,.95,.5,18),0x3a2a22,V(x,h+.2,z)); tops.push([x,h+.5,z]); });
      k.add(G.cyl(.35,.35,16,12),0xb5653d,V(0,9,-13.6),[0,0,Math.PI/2]); [-6,-2,2,6].forEach(x=>k.add(G.cyl(.45,.45,.3,12),0xc9a23a,V(x,9,-13.6),[0,0,Math.PI/2]));
      k.add(G.box,0x1a1820,V(0,10.6,-6.4),null,V(7.4,1.3,.2)).add(G.box,0xc9a23a,V(0,10.6,-6.33),null,V(7.6,1.5,.05));
      g.add(k.mesh(SH));
      const sign=new THREE.Mesh(new THREE.PlaneGeometry(7,1.1),basic(0xffffff,{map:tex('fsign',512,80,(c,w,h)=>{ c.fillStyle='#1a1820'; c.fillRect(0,0,w,h); c.fillStyle='#e8d9a8'; c.font='900 44px system-ui,sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.direction='rtl'; c.fillText('מפעל האנשים השקטים',w/2,h/2+2); })}));
      sign.position.set(0,10.6,-6.26); g.add(sign);
      const sm=tops.map(()=>puffs(g,7,0xb8b8bc));
      L.anim.push(t=>sm.forEach((list,j)=>{ const [x,y,z]=tops[j]; list.forEach((m,i)=>{ const k2=(t*.1+i/list.length)%1; m.position.set(x+k2*4+Math.sin(i+t)*.4,y+k2*8,z-k2); const s=.9+k2*2.6; m.scale.set(s,s,s); m.material.opacity=(1-k2)*.32; }); })); },
    station(g){ hide(o=>o.geometry.type==='BoxGeometry'&&near(o,-12,1.5,-6,.4));
      const k=new K(), red=0x7a2a2a, dark=0x1f2a2e, brass=0xc9a23a;
      // locomotive (front facing +x) and a carriage, on the rails at z = -6
      k.add(G.cyl(.85,.85,3.4,20),dark,V(-10.2,1.85,-6),[0,0,Math.PI/2]).add(G.box,0x2a363a,V(-12.6,2.0,-6),null,V(1.8,2.4,1.9)).add(G.box,0x151c20,V(-12.6,3.3,-6),null,V(2.1,.15,2.2))
        .add(G.cyl(.25,.32,1.0,14),0x151c20,V(-9.2,3.1,-6)).add(G.cyl(.36,.28,.2,14),brass,V(-9.2,3.65,-6)).add(G.box,0x151c20,V(-10.6,.8,-6),null,V(4.6,.35,1.5)).add(G.cyl(.9,.9,.2,20),0x151c20,V(-8.45,1.85,-6),[0,0,Math.PI/2]);
      [-11.4,-10.2,-9.0].forEach(x=>k.add(G.cyl(.87,.87,.07,20),brass,V(x,1.85,-6),[0,0,Math.PI/2]));
      [[-12.2,.55],[-10.8,.55],[-9.4,.55]].forEach(([x,r])=>[-1,1].forEach(s=>k.add(G.cyl(r,r,.12,18),0x2a2a2e,V(x,.55,-6+s*.78),[Math.PI/2,0,0]).add(new THREE.TorusGeometry(r-.03,.04,6,18),brass,V(x,.55,-6+s*.86))));
      k.add(G.box,red,V(-5.6,1.9,-6),null,V(4.6,2.2,1.9)).add(G.box,0x3a1a1a,V(-5.6,3.1,-6),null,V(4.8,.2,2.0)).add(G.box,0x151c20,V(-5.6,.65,-6),null,V(4.4,.3,1.6));
      for(let i=0;i<4;i++) k.add(G.box,0xffe2a8,V(-7.3+i*1.15,2.2,-5.04),null,V(.75,.7,.02));
      [-7.2,-4.0].forEach(x=>[-1,1].forEach(s=>k.add(G.cyl(.4,.4,.12,16),0x2a2a2e,V(x,.45,-6+s*.78),[Math.PI/2,0,0])));
      // platform canopy and departure board
      k.add(G.box,0x3a4a56,V(0,4.3,-2),null,V(20,.2,4.6)).add(G.box,brass,V(0,4.18,.3),null,V(20,.12,.1));
      [-9,-3,3,9].forEach(x=>k.add(G.cyl(.12,.14,4.1,10),0x2a3438,V(x,2.15,-4.1)).add(G.box,0x2a3438,V(x,4.0,-3.2),[.6,0,0],V(.1,.1,1.8)));
      k.add(G.cyl(.04,.04,.8,6),0x2a2a2a,V(4.4,3.8,-1.6)).add(G.cyl(.04,.04,.8,6),0x2a2a2a,V(7.6,3.8,-1.6));
      g.add(k.mesh(SH));
      const lamp=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),basic(0xfff3c0)); lamp.position.set(-8.3,1.85,-6); g.add(lamp);
      const board=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.2),basic(0xffffff,{map:tex('dep46',512,170,(c,w,h)=>{ c.fillStyle='#0b1214'; c.fillRect(0,0,w,h); c.fillStyle='#ffb000'; c.font='700 26px monospace'; c.textAlign='right'; c.direction='rtl'; c.fillText('יציאות',w-14,30);
        c.font='600 22px system-ui'; [['17:40','הרכבת שלא קיימת','בוטלה'],['--:--','הלוך-חזור לאתמול','בזמן'],['07:07','תחנה הבאה: אולי','מתעכבת']].forEach(([t,d,s],i)=>{ const y=68+i*36; c.fillStyle='#ffd25a'; c.textAlign='right'; c.fillText(t+'   '+d,w-14,y); c.textAlign='left'; c.fillStyle=s==='בוטלה'?'#ff6b6b':'#7ef0a6'; c.fillText(s,14,y); }); })}));
      board.position.set(6,3.15,-1.6); g.add(board);
      if(W3.colliders) W3.colliders.push({x:-9.2,z:-6,hw:4.6,hd:1.05,l46:true});
      const steam=puffs(g,6,0xe8eef0); L.anim.push(t=>steam.forEach((m,i)=>{ const k2=(t*.15+i/6)%1; m.position.set(-9.2+k2*2,3.8+k2*4,-6-k2); const s=.4+k2*1.6; m.scale.set(s,s,s); m.material.opacity=(1-k2)*.35; })); },
    roof(g){ hide(o=>(o.geometry.type==='BoxGeometry'&&near(o,6,1.5,-4,.4))||(o.geometry.type==='SphereGeometry'&&near(o,6,4.5,-4,.4)));
      const ship=new THREE.Group(); ship.position.set(6,0,-4); ship.rotation.y=-.4; g.add(ship); if(W3.colliders) W3.colliders.push({x:6,z:-4,hw:2,hd:1.3,l46:true});
      const k=new K().add(G.sph,0x9a5a42,V(0,4.6,0),[0,0,.18],V(3.2,1.25,1.25)).add(G.sph,0x7a4434,V(-1.2,4.9,.7),null,V(.8,.4,.5)).add(G.sph,0xb07a5a,V(.9,4.2,-.8),null,V(.6,.35,.4));
      for(let i=0;i<5;i++) k.add(new THREE.TorusGeometry(1.25,.04,6,24),0x5a3428,V(-2+i,4.6+i*.18-.36,0),[0,Math.PI/2,0],V(1,1-Math.abs(i-2)*.12,1-Math.abs(i-2)*.12));
      k.add(G.box,0x7a4434,V(-3.1,4.2,0),[0,0,.3],V(.8,.08,1.6)).add(G.box,0x7a4434,V(-3.1,4.2,0),[0,0,.3],V(.8,1.2,.08));
      k.add(G.box,0xb5653d,V(.2,1.4,0),[0,0,.2],V(3.6,1.0,1.3)).add(G.box,0x5a3a22,V(.2,1.95,0),[0,0,.2],V(3.8,.1,1.4));
      for(let i=0;i<4;i++) k.add(G.box,0xffe2a8,V(-1+i*.75,1.5+i*.15,.66),[0,0,.2],V(.35,.35,.02));
      [[-1.4,.5],[1.6,.5],[-1.4,-.5],[1.6,-.5]].forEach(([x,z])=>k.add(G.cyl(.02,.02,2.6,4),0x3a2a22,V(x,3.0,z),[0,0,.2]));
      k.add(G.cyl(.05,.05,.6,8),0x3a3a3a,V(2.2,1.2,0),[0,0,Math.PI/2+.2]);
      ship.add(k.mesh());
      const prop=new THREE.Group(); prop.position.set(2.55,1.28,0); ship.add(prop); prop.add(new K().add(G.box,0x2a2a2a,V(0,0,0),null,V(.05,1.1,.12)).add(G.box,0x2a2a2a,V(0,0,0),null,V(.05,.12,1.1)).mesh());
      L.anim.push(t=>{ prop.rotation.x=Math.sin(t*.7)*.6; ship.position.y=Math.sin(t*.9)*.06; }); },
    under(g){ const cols=['#6ee7ff','#b18cff','#7ef0d6'];
      for(let c=0;c<4;c++){ const x=-9+c*6, col=new THREE.Color(cols[c%3]);
        for(let j=0;j<5;j++){ const m=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:col,emissive:col.clone().multiplyScalar(.6),roughness:.15,transparent:true,opacity:.88})); const a=j/5*Math.PI*2; m.scale.set(.22,.6+(j%3)*.3,.22); m.position.set(x+Math.cos(a)*.95,.5+(j%3)*.15,-8+Math.sin(a)*.95); m.rotation.set(Math.sin(a)*.5,0,Math.cos(a)*.5); g.add(m); }
        for(let j=0;j<3;j++){ const st=new THREE.Mesh(new THREE.CylinderGeometry(.05,.08,.4,8),std(0xe8e0d0)); const cap=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:col,emissive:col.clone().multiplyScalar(.4),roughness:.4}));
          st.position.set(x+1.4+j*.3,.2,-6.8+j*.2); cap.position.set(st.position.x,.4,st.position.z); cap.scale.y=.7; g.add(st,cap); } } },
  };

  function build(id){
    clear(); if(typeof W3==='undefined'||!W3.scene||!SETS[id]) return;
    const g=new THREE.Group(); g.name='Landmarks (0.46)'; L.root=g; L.scene=id; L.anim=[];
    SETS[id](g); g.traverse(o=>{ if(o.isMesh){ o.castShadow=o.castShadow||false; o.receiveShadow=true; } }); W3.scene.add(g);
  }
  function clear(){ if(L.root&&L.root.parent) L.root.parent.remove(L.root); if(typeof W3!=='undefined'&&W3.colliders) W3.colliders=W3.colliders.filter(c=>!c.l46); L.root=null; L.anim=[]; }
  function install(){
    if(window.__LM46D__) return; if(!(window.LM40&&typeof window.loadEnv3D==='function')){ setTimeout(install,80); return; } window.__LM46D__=true; ({Kit:K,G,V,MAT_SHINY:SH}=window.LM40);
    const raw=window.loadEnv3D; window.loadEnv3D=function(id){ const r=raw.apply(this,arguments); try{ build(id||W3.current); }catch(e){ console.warn('[LM46 landmarks]',e); } return r; };
    if(typeof window.animate3DBody==='function'){ const rawA=window.animate3DBody; window.animate3DBody=function(dt){ const r=rawA.apply(this,arguments); try{ if(L.root&&L.scene===W3.current){ L.t+=Math.min(.05,dt||.016); L.anim.forEach(f=>f(L.t)); } }catch(e){} return r; }; }
    try{ if(typeof W3!=='undefined'&&W3.scene&&W3.current&&W3.mode==='explore') build(W3.current); }catch(e){}
    window.LM46L={build,L};
  }
  const later=()=>setTimeout(()=>setTimeout(install,0),0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();


/* 0.46 — every district fights in its own place. Until now every battle stood in front of the
   same street wall with the painted eyes (that one stays for the alley). Now:
   market stalls under striped awnings; the clock tower's huge face (it tells the real time)
   between turning gears; a rooftop with a parapet, water tanks and the night skyline; the
   factory's ribbed steel, pipes, gauges and smoke; a station platform with rails and a
   departure board; a crystal cave under the city; and floating islands in the dream reservoir.
   Built after the battle is dressed, converted to linear colour like the rest of the battle. */
(function(){
  'use strict';
  let K,G,V,SH;
  const PAL=['#ff4fa3','#ffb36b','#6ee7ff','#b18cff','#7ef0a6','#ffe066','#ff6b6b'];
  const S={set:null,anim:[],t:0};
  const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{}));
  const basic=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
  function box(g,w,h,d,x,y,z,mat,ry){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(x,y,z); if(ry) m.rotation.y=ry; m.receiveShadow=true; g.add(m); return m; }
  const TEX={};
  function tex(key,w,h,draw){ if(TEX[key]) return TEX[key]; const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); if(THREE.sRGBEncoding) t.encoding=THREE.sRGBEncoding; TEX[key]=t; return t; }
  function glow(col,s,op){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex('g',64,64,(c)=>{ const gr=c.createRadialGradient(32,32,1,32,32,31); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.35,'rgba(255,255,255,.4)'); gr.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=gr; c.fillRect(0,0,64,64); }),color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:op})); sp.scale.set(s,s,1); return sp; }
  function stringLights(g,y,z,x0,x1,n,cols){ const pts=[]; for(let i=0;i<=n;i++){ const u=i/n, x=x0+(x1-x0)*u, yy=y-Math.sin(u*Math.PI)*.8; pts.push(new THREE.Vector3(x,yy,z)); if(i&&i<n){ const b=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),basic(new THREE.Color(cols[i%cols.length]).getHex())); b.position.set(x,yy-.12,z); g.add(b); } }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x1a1a1a}))); }
  function smoke(g,x,y,z,n,col){ const list=[]; for(let i=0;i<n;i++){ const m=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),basic(col,{transparent:true,opacity:.3,depthWrite:false})); g.add(m); list.push(m); }
    S.anim.push(t=>list.forEach((m,i)=>{ const k=(t*.12+i/n)%1; m.position.set(x+k*3+Math.sin(i+t)*.3,y+k*7,z-k); const s=.6+k*2.2; m.scale.set(s,s,s); m.material.opacity=(1-k)*.3; })); }
  function brickTex(base,mortar){ return tex('brick'+base+mortar,256,256,(c,w,h)=>{ c.fillStyle=mortar; c.fillRect(0,0,w,h); for(let r=0;r<8;r++) for(let k=-1;k<5;k++){ const v=(r*31+k*17)%20-10; const col=new THREE.Color(base).offsetHSL(0,0,v/200); c.fillStyle='#'+col.getHexString(); c.fillRect(k*64+(r%2)*32+2,r*32+2,60,28); } }); }

  const SETS={
    market(g){ const wall=std(0xffffff,{map:brickTex('#8a5a3c','#4a3428')}); wall.map.wrapS=wall.map.wrapT=THREE.RepeatWrapping; wall.map.repeat.set(9,2.5); box(g,40,9,.6,0,4.5,-10,wall);
      for(let i=0;i<5;i++){ const x=-12+i*6, k=new K();
        k.add(G.box,0x6a4428,V(x,.55,-7.6),null,V(4.4,1.1,1.4)).add(G.box,0x8a5a3c,V(x,1.15,-7.4),null,V(4.6,.1,1.6));
        [-2.1,2.1].forEach(dx=>k.add(G.box,0x4a2e1a,V(x+dx,1.9,-6.9),null,V(.12,3.8,.12)));
        for(let s=0;s<8;s++) k.add(G.box,s%2?0xffffff:[0xd62828,0x2e86de,0x44bd32,0xe1b12c,0x8c7ae6][i],V(x-1.95+s*.56,3.6,-7.4),[.45,0,0],V(.56,.08,2.2));
        for(let f=0;f<18;f++) k.add(G.sph,new THREE.Color(['#ff9f1c','#e63946','#8ac926','#ffd23f','#c1121f'][(f+i)%5]).getHex(),V(x-1.8+(f%9)*.45,1.32+Math.floor(f/9)*.2,-7.6+Math.floor(f/9)*.3),null,V(.16,.16,.16));
        [-1.2,1.2].forEach(dx=>k.add(G.box,0x9a6a3a,V(x+dx,.35,-6.2),null,V(.8,.7,.6)));
        g.add(k.mesh()); }
      stringLights(g,5.6,-6.6,-15,15,22,['#ffe2a8','#ffd166','#ffc4dd']);
      for(let i=0;i<4;i++){ const l=new THREE.Mesh(new THREE.CylinderGeometry(.25,.32,.5,10),std(0xc9a23a,{metalness:.5,emissive:0x5a3a10})); l.position.set(-9+i*6,4.6,-6.8); g.add(l); const gl=glow(0xffc36a,1.6,.5); gl.position.copy(l.position); g.add(gl); }
      return {floor:0xb09a80,sky:[0x2a1a2a,0x6a3a2a],fog:0x3a2a28}; },
    clock(g){ const stone=std(0x6e685c); box(g,40,12,.6,0,6,-10,stone); for(let i=0;i<7;i++) box(g,1.2,12,1,-15+i*5,6,-9.4,std(0x5e584c));
      const face=new THREE.Mesh(new THREE.CircleGeometry(3.2,48),basic(0xffffff,{map:tex('cf',256,256,(c)=>{ c.fillStyle='#f4ead2'; c.beginPath(); c.arc(128,128,124,0,Math.PI*2); c.fill(); c.lineWidth=10; c.strokeStyle='#6b4a22'; c.stroke(); c.fillStyle='#3a2a1a';
        for(let i=0;i<60;i++){ const a=i/60*Math.PI*2; c.save(); c.translate(128+Math.sin(a)*108,128-Math.cos(a)*108); c.rotate(a); c.fillRect(-1.5,-4,3,i%5?6:16); c.restore(); } c.font='700 26px serif'; c.textAlign='center'; c.textBaseline='middle'; ['XII','III','VI','IX'].forEach((n,i)=>{ const a=i*Math.PI/2; c.fillText(n,128+Math.sin(a)*82,128-Math.cos(a)*82); }); })}));
      face.position.set(0,6.2,-9.25); g.add(face); const ring=new THREE.Mesh(new THREE.TorusGeometry(3.3,.22,10,48),std(0xc9a23a,{metalness:.6,roughness:.3})); ring.position.copy(face.position); g.add(ring);
      const hand=(len,w,col)=>{ const p=new THREE.Group(); p.position.set(0,6.2,-9.15); const m=new THREE.Mesh(new THREE.BoxGeometry(w,len,.05),basic(col)); m.position.y=len/2-.2; p.add(m); g.add(p); return p; };
      const H=hand(1.8,.22,0x2a1a10), Mi=hand(2.6,.14,0x2a1a10), Se=hand(2.8,.05,0xc0392b);
      S.anim.push(()=>{ const d=new Date(), s=d.getSeconds()+d.getMilliseconds()/1000, m=d.getMinutes()+s/60, h=(d.getHours()%12)+m/60; Se.rotation.z=-s/60*Math.PI*2; Mi.rotation.z=-m/60*Math.PI*2; H.rotation.z=-h/12*Math.PI*2; });
      [[-9,5,2.2,1],[9.5,3.5,1.6,-1],[-12.5,8.5,1.2,-1],[12,8,1.4,1]].forEach(([x,y,r,dir])=>{ const gear=new THREE.Group(); gear.position.set(x,y,-9.1); const k=new K().add(new THREE.TorusGeometry(r,r*.18,8,32),0xb08a3a,V(0,0,0)).add(G.cyl(r*.25,r*.25,.2,16),0x8a6a2a,V(0,0,0),[Math.PI/2,0,0]);
        const teeth=Math.round(r*10); for(let i=0;i<teeth;i++){ const a=i/teeth*Math.PI*2; k.add(G.box,0xb08a3a,V(Math.cos(a)*r*1.18,Math.sin(a)*r*1.18,0),[0,0,a],V(r*.22,r*.16,.18)); }
        for(let i=0;i<4;i++){ const a=i*Math.PI/2; k.add(G.box,0x8a6a2a,V(Math.cos(a)*r*.5,Math.sin(a)*r*.5,0),[0,0,a],V(r,r*.1,.1)); } gear.add(k.mesh(SH)); g.add(gear); S.anim.push(t=>{ gear.rotation.z=t*.3*dir/r; }); });
      return {floor:0x8a8a94,sky:[0x0f1a2e,0x3a4a6a],fog:0x1c2638}; },
    roof(g){ const k=new K(); k.add(G.box,0x6a6a62,V(0,.6,-8),null,V(36,1.2,.5)).add(G.box,0x7a7a70,V(0,1.25,-8),null,V(36.4,.12,.7));
      for(let i=0;i<9;i++){ const x=-16+i*4; k.add(G.box,0x8a5a3c,V(x,1.55,-7.9),null,V(1.2,.5,.5)); for(let f=0;f<4;f++) k.add(G.sph,new THREE.Color(PAL[(i+f)%PAL.length]).getHex(),V(x-.4+f*.27,1.9,-7.9),null,V(.15,.15,.15)); }
      [[-10,-11],[11,-12]].forEach(([x,z])=>{ k.add(G.cyl(1.2,1.2,2.2,16),0x8a8f96,V(x,2.6,z)).add(G.cone(1.3,.8,16),0x6a6f76,V(x,4.1,z)); [-1,1].forEach(a=>[-1,1].forEach(b=>k.add(G.box,0x3a3a3a,V(x+a*.8,.75,z+b*.8),null,V(.12,1.5,.12)))); });
      g.add(k.mesh(SH));
      const sky=new K(); for(let i=0;i<22;i++){ const x=-44+i*4.2, h=6+((i*37)%11), z=-26-((i*13)%8); sky.add(G.box,0x1a1e2e,V(x,h/2-2,z),null,V(3.6,h,3)); }
      const sm=sky.mesh(); g.add(sm);
      const win=new THREE.InstancedMesh(new THREE.PlaneGeometry(.45,.6),basic(0xffffff),160); let n=0; const O=new THREE.Object3D();
      for(let i=0;i<22&&n<160;i++){ const x=-44+i*4.2, h=6+((i*37)%11), z=-26-((i*13)%8)+1.52; for(let r=0;r<Math.floor(h/1.6)&&n<160;r++) for(let c=0;c<3&&n<160;c++){ if(((i+r*3+c)*7)%5<2) continue; O.position.set(x-1+c,r*1.6-1,z); O.updateMatrix(); win.setMatrixAt(n,O.matrix); win.setColorAt(n,new THREE.Color(((i+r+c)%3)?0xffc77a:0xbfe3ff)); n++; } }
      win.count=n; g.add(win); stringLights(g,4.6,-7.6,-16,16,24,['#ffe2a8','#bfe3ff','#ffc4dd']);
      return {floor:0x5a6e5a,sky:[0x0a1024,0x2a2a52],fog:0x141a30}; },
    factory(g){ const steel=std(0x4a5058,{metalness:.4,roughness:.6}); box(g,40,11,.6,0,5.5,-10,steel); const k=new K();
      for(let i=0;i<40;i++) k.add(G.box,0x5a6068,V(-19.5+i,5.5,-9.6),null,V(.2,11,.2));
      [3,6.5].forEach((y,j)=>k.add(G.cyl(.45,.45,40,16),j?0xb5653d:0x7a8088,V(0,y,-9.1),[0,0,Math.PI/2]));
      [-11,-4,5,12].forEach((x,i)=>{ k.add(G.cyl(.35,.35,11,14),0x8a9098,V(x,5.5,-8.9)); k.add(G.cyl(.5,.5,.3,14),0xc9a23a,V(x,3,-8.9)); k.add(G.cyl(.5,.5,.3,14),0xc9a23a,V(x,6.5,-8.9)); });
      [-7.5,1,8.5].forEach(x=>{ k.add(G.cyl(.7,.7,.12,24),0xc9a23a,V(x,4.8,-9.25),[Math.PI/2,0,0]).add(G.cyl(.6,.6,.13,24),0xf4ede0,V(x,4.8,-9.22),[Math.PI/2,0,0]); });
      for(let i=0;i<20;i++) k.add(G.box,i%2?0x111111:0xffd23f,V(-19+i*2,.4,-9.25),[0,0,.5],V(1.4,.5,.05));
      k.add(G.box,0x2a2e34,V(0,1.1,-7.6),null,V(16,.2,1.4)); for(let i=0;i<8;i++) k.add(G.box,0x9a7a5a,V(-7+i*2,1.45,-7.6),null,V(.7,.5,.7)); for(let i=0;i<9;i++) k.add(G.cyl(.18,.18,1.4,10),0x5a5f68,V(-8+i*2,1.0,-7.6),[Math.PI/2,0,0]);
      [-14,14].forEach(x=>k.add(G.cyl(.9,1.1,14,16),0x7a3a2a,V(x,7,-12)));
      g.add(k.mesh(SH));
      const needles=[-7.5,1,8.5].map(x=>{ const n=new THREE.Mesh(new THREE.BoxGeometry(.06,.5,.02),basic(0xc0392b)); n.position.set(x,4.8,-9.12); g.add(n); return n; }); S.anim.push(t=>needles.forEach((n,i)=>n.rotation.z=Math.sin(t*(1+i*.4))*1.1));
      const boxes=[]; S.anim.push(t=>{});
      smoke(g,-14,14,-12,6,0xb0b0b4); smoke(g,14,14,-12,6,0xb0b0b4);
      const warn=[-16,16].map(x=>{ const l=new THREE.Mesh(new THREE.SphereGeometry(.25,10,8),basic(0xff7b29)); l.position.set(x,8,-9.2); g.add(l); const gl=glow(0xff7b29,1.8,.6); gl.position.copy(l.position); g.add(gl); return gl; }); S.anim.push(t=>warn.forEach((w,i)=>w.material.opacity=Math.sin(t*4+i*Math.PI)>0?.7:.1));
      return {floor:0x5a5a58,sky:[0x1a1414,0x4a3428],fog:0x2a2220}; },
    station(g){ const wall=std(0x7e725e); box(g,40,11,.6,0,5.5,-12,wall); const k=new K();
      for(let i=0;i<7;i++){ const x=-15+i*5; k.add(G.box,0x5e5442,V(x,5.5,-11.4),null,V(1,11,.8)); }
      for(let i=0;i<6;i++){ const x=-12.5+i*5; k.add(G.box,0x2a3a4a,V(x,6,-11.65),null,V(3,4,.1)); k.add(new THREE.TorusGeometry(1.5,.15,8,24,Math.PI),0x8a7a62,V(x,8,-11.6)); }
      k.add(G.box,0x6a6a72,V(0,.5,-8.6),null,V(40,1,3.2)).add(G.box,0xffd23f,V(0,1.02,-7.1),null,V(40,.03,.2));
      [-5.2,-4.0].forEach(z=>k.add(G.box,0x8a8f96,V(0,.14,z),null,V(40,.12,.1))); for(let i=0;i<34;i++) k.add(G.box,0x4a3a2a,V(-19+i*1.15,.06,-4.6),null,V(.3,.08,1.9));
      [-8,8].forEach(x=>{ k.add(G.box,0x876047,V(x,1.45,-9.2),null,V(2.4,.1,.5)).add(G.box,0x876047,V(x,1.8,-9.4),null,V(2.4,.6,.08)); });
      k.add(G.cyl(.08,.08,3,8),0x2a2a2a,V(4,2.5,-7.8)).add(G.cyl(.8,.8,.2,24),0x2a2a2a,V(4,4.2,-7.8),[Math.PI/2,0,0]);
      g.add(k.mesh(SH));
      const board=new THREE.Mesh(new THREE.PlaneGeometry(7,2.4),basic(0xffffff,{map:tex('dep',512,176,(c,w,h)=>{ c.fillStyle='#0b1214'; c.fillRect(0,0,w,h); c.fillStyle='#ffb000'; c.font='700 26px monospace'; c.textAlign='right'; c.direction='rtl'; c.fillText('יציאות',w-16,32);
        c.font='600 22px system-ui'; [['17:40','הרכבת שלא קיימת','בוטלה'],['--:--','הלוך-חזור לאתמול','בזמן'],['07:07','תחנה הבאה: אולי','מתעכבת']].forEach(([t,d,s],i)=>{ const y=70+i*36; c.fillStyle='#ffd25a'; c.textAlign='right'; c.fillText(t+'   '+d,w-16,y); c.textAlign='left'; c.fillStyle=s==='בוטלה'?'#ff6b6b':'#7ef0a6'; c.fillText(s,16,y); }); })}));
      board.position.set(-3,4.2,-11.6); g.add(board);
      const clockF=new THREE.Mesh(new THREE.CircleGeometry(.7,24),basic(0xf4ead2)); clockF.position.set(4,4.2,-7.68); g.add(clockF);
      const lamps=[-12,-4,4,12].map(x=>{ const gl=glow(0xffe2a8,2.4,.45); gl.position.set(x,9.4,-11); g.add(gl); return gl; }); S.anim.push(t=>lamps.forEach((l,i)=>l.material.opacity=.35+Math.sin(t*1.3+i)*.08));
      return {floor:0x8a8a90,sky:[0x101a28,0x3a4a5a],fog:0x1a2430}; },
    under(g){ const k=new K(); let s=7; const r=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
      for(let i=0;i<70;i++){ const x=-20+r()*40, y=r()*10, z=-9-r()*3, sz=1.2+r()*2; k.add(new THREE.IcosahedronGeometry(1,0),new THREE.Color(0x2a3236).offsetHSL(0,0,(r()-.5)*.06).getHex(),V(x,y,z),[r()*3,r()*3,0],V(sz,sz*.8,sz)); }
      for(let i=0;i<14;i++){ const x=-16+r()*32, z=-7-r()*2; k.add(new THREE.IcosahedronGeometry(1,0),0x323a3e,V(x,.2,z),[r(),r(),0],V(.8+r(),.5,.8+r())); }
      g.add(k.mesh());
      const crys=[]; for(let c=0;c<9;c++){ const x=-15+c*3.7+Math.sin(c)*1.2, y=c%3===0?.2:1+((c*7)%5), z=-8.2-(c%2); const col=new THREE.Color(['#6ee7ff','#b18cff','#7ef0d6'][c%3]);
        for(let j=0;j<4;j++){ const m=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:col,emissive:col.clone().multiplyScalar(.55),roughness:.2,transparent:true,opacity:.9})); m.scale.set(.25,.8+j*.25,.25); m.position.set(x+(j-1.5)*.3,y+.6,z); m.rotation.z=(j-1.5)*.35; g.add(m); }
        const gl=glow(col.getHex(),3,.35); gl.position.set(x,y+.9,z+.5); g.add(gl); crys.push(gl); }
      S.anim.push(t=>crys.forEach((c,i)=>c.material.opacity=.25+Math.abs(Math.sin(t*1.2+i))*.25));
      const pipe=new K().add(G.cyl(.3,.3,30,12),0x5a4a3a,V(0,7.5,-7.8),[0,0,Math.PI/2]); for(let i=0;i<6;i++) pipe.add(G.cyl(.38,.38,.25,12),0x8a6a3a,V(-12+i*5,7.5,-7.8),[0,0,Math.PI/2]); g.add(pipe.mesh(SH));
      const drops=[0,1,2].map(i=>{ const d=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),basic(0x9fd8ff)); g.add(d); return d; }); S.anim.push(t=>drops.forEach((d,i)=>{ const k=((t*.6+i/3)%1); d.position.set(-10+i*9,7.2-k*7,-7.8); }));
      return {floor:0x2e3a3c,sky:[0x05080a,0x101a1e],fog:0x0a1214}; },
    reservoir(g){ const isl=[]; [[-11,3,-12,3],[10,5,-14,3.6],[-2,8,-18,2.6],[15,2,-10,2],[-16,7,-16,2.2]].forEach(([x,y,z,r],i)=>{ const p=new THREE.Group(); p.position.set(x,y,z);
        const k=new K().add(G.cyl(r,r*.8,.6,24),0x8a6a9a,V(0,0,0)).add(G.cone(r*.8,r*1.4,10),0x5a4a6a,V(0,-1,0),[Math.PI,0,0]).add(G.cyl(r*1.02,r*1.02,.08,24),0x9fd8a0,V(0,.32,0));
        for(let j=0;j<3;j++) k.add(G.cone(.18,.9,6),0xd6b8ff,V((j-1)*.6,.7,(j%2)*.4),[0,0,(j-1)*.2]); p.add(k.mesh()); g.add(p); isl.push([p,y,i]); });
      S.anim.push(t=>isl.forEach(([p,y,i])=>p.position.y=y+Math.sin(t*.6+i)*.4));
      const bub=[]; for(let i=0;i<12;i++){ const b=new THREE.Mesh(new THREE.SphereGeometry(.6+(i%4)*.3,18,14),new THREE.MeshStandardMaterial({color:[0xffc4ec,0xc9b8ff,0xbfe9ff][i%3],transparent:true,opacity:.28,roughness:.05,metalness:.2,emissive:0x3a2a5a,emissiveIntensity:.5,depthWrite:false})); g.add(b); bub.push(b); }
      S.anim.push(t=>bub.forEach((b,i)=>{ const k=((t*.04+i/12)%1); b.position.set(-16+((i*7)%12)*2.8+Math.sin(t*.5+i),k*14-1,-8-(i%4)*2.5); }));
      const moon=new THREE.Mesh(new THREE.SphereGeometry(2.4,24,16),basic(0xfff0f8)); moon.position.set(8,13,-30); g.add(moon); const mg=glow(0xffc4ec,14,.35); mg.position.copy(moon.position); g.add(mg);
      return {floor:0x3a4a7a,floorMetal:.45,sky:[0x1a0f2e,0x6a3a7a],fog:0x2a1a3a}; },
  };

  function build(){
    clear(); const id=typeof CB!=='undefined'&&CB.opts&&CB.opts.scene; const mk=SETS[id]; if(!mk||typeof W3==='undefined'||!W3.scene) return;
    const street=W3.scene.getObjectByName('Battle street 21'); let floor=null;
    if(street){ street.children.forEach((c,i)=>{ if(c.geometry&&c.geometry.type==='PlaneGeometry'&&!floor){ floor=c; return; } c.visible=false; }); }
    const g=new THREE.Group(); g.name='Battle set 46'; S.set=g; S.anim=[];
    const look=mk(g,S)||{};
    if(floor&&look.ownFloor) floor.visible=false;
    if(floor&&look.floor!=null){ floor.material=floor.material.clone(); floor.material.color.setHex(look.floor); if(look.floorMetal){ floor.material.metalness=look.floorMetal; floor.material.roughness=.35; } }
    W3.scene.children.forEach(o=>{ if(look.sky&&o.material&&o.material.uniforms&&o.material.uniforms.top&&o.material.uniforms.bot){ o.material.uniforms.top.value.setHex(look.sky[0]); o.material.uniforms.bot.value.setHex(look.sky[1]); } });
    if(look.fog&&W3.scene.fog){ W3.scene.fog.color.setHex(look.fog); }
    g.traverse(o=>{ if(o.isMesh){ o.receiveShadow=true; } }); W3.scene.add(g);
  }
  function clear(){ if(S.set&&S.set.parent) S.set.parent.remove(S.set); if(S.set) S.set.traverse(o=>{ if(o.geometry&&!o.geometry.userData.shared) try{ o.geometry.dispose(); }catch(e){} }); S.set=null; S.anim=[]; }

  function install(){
    if(window.__LM46C__) return; if(!(window.LM40&&typeof window.enterCombat3D==='function'&&typeof W3!=='undefined')){ setTimeout(install,80); return; } window.__LM46C__=true; ({Kit:K,G,V,MAT_SHINY:SH}=window.LM40);
    const raw=window.enterCombat3D; window.enterCombat3D=function(){ const r=raw.apply(this,arguments); try{ build(); }catch(e){ console.warn('[LM46 arena]',e); } return r; };
    const rawA=W3.animateCombat3D; W3.animateCombat3D=function(dt){ const r=rawA.apply(this,arguments); try{ if(W3.mode==='combat'&&S.set&&!(G&&G.settings&&G.settings.reduceMotion)){ S.t+=Math.min(.05,dt||.016); S.anim.forEach(f=>f(S.t)); } else if(W3.mode!=='combat'&&S.set) clear(); }catch(e){} return r; };
    window.LM46ARENA={build,clear,S,SETS};
  }
  const later=()=>setTimeout(()=>setTimeout(install,0),0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();

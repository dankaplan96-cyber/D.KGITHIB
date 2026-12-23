/* 0.50 — the cast. Every person and cat is now one continuous skinned body (cloth folds, fingers,
   strands of hair, baked shading) instead of a dozen rigid pieces. The parts come from
   tools/cast.py; this file assembles them per character, colours them from the character's own
   palette and binds them to the joints of the 0.40 rig, so every walk cycle, battle pose and
   cutscene keeps working. Two draw calls per character instead of about nineteen. */
(function(){
  'use strict';
  const P={}; ['SKIN','SHIRT','PANTS','HAIR','ACCENT','TEE','SHOE','SOLE','LEATHER','METAL','SHIRT_D','HAIR_L','GLOVE','DARK','WHITE','FUR','FUR_L','NOSE','PINK','CYAN','YELLOW','PANTS_D','CAPE','CAPE_D','GLOW','HAIR_T','TRIM'].forEach((k,i)=>P[k]=i);
  const BONES=['torso','head','armL','elbowL','handL','armR','elbowR','handR','pelvis','legL','kneeL','ankleL','legR','kneeR','ankleR','hair'];
  const C=x=>new THREE.Color(x), mix=(a,b,t)=>C(a).lerp(C(b),t), dk=(a,k)=>C(a).multiplyScalar(k);
  let raw40=null, MATS=null;

  /* ---------- modules ---------- */
  const MOD={};
  function mod(name){
    if(MOD[name]) return MOD[name]; const D=window.LM50CAST[name]; if(!D) throw new Error('no part '+name);
    const s=atob(D.d), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i);
    const n=D.v, b=u.buffer; let o=0; const pos=new Int16Array(b,0,n*3); o=n*6; const nor=new Int8Array(b,o,n*3); o+=n*3; const pal=u.subarray(o,o+n); o+=n; const sh=u.subarray(o,o+n); o+=n; const bi=u.subarray(o,o+n*2); o+=n*2; const wb=u.subarray(o,o+n); o+=n; if(o%2) o++;
    return MOD[name]={n,pos,nor,pal,sh,bi,wb,idx:new Uint16Array(b,o,D.t*3)};
  }
  const GEO={}; // merged parts, shared by everyone who wears the same outfit
  function merged(names,tail){
    const key=names.join('+')+(tail?'~':''); if(GEO[key]) return GEO[key];
    const ms=names.map(mod); if(tail) ms.push(tail); let n=0,t=0; ms.forEach(m=>{ n+=m.n; t+=m.idx.length; });
    const p=new Float32Array(n*3), nr=new Int8Array(n*3), pal=new Uint8Array(n), sh=new Uint8Array(n), mk=new Uint8Array(n), si=new Uint8Array(n*4), sw=new Uint8Array(n*4), ix=new (n>65535?Uint32Array:Uint16Array)(t); let a=0,b=0;
    ms.forEach((m,mi)=>{ const coat=names[mi]==='tails'; for(let i=0;i<m.n*3;i++) p[a*3+i]=m.pos[i]/8000; nr.set(m.nor,a*3); pal.set(m.pal,a); sh.set(m.sh,a); for(let i=0;i<m.n;i++){ si[(a+i)*4]=m.bi[i*2]; si[(a+i)*4+1]=m.bi[i*2+1]; sw[(a+i)*4]=255-m.wb[i]; sw[(a+i)*4+1]=m.wb[i]; if(coat) for(let k=0;k<2;k++){ const o=(a+i)*4, q=si[o+k]; if(q!==9&&q!==12) continue; si[o+k]=q===9?19:20; const w=Math.min(255,Math.round(sw[o+k]/.62)); sw[o+k]=w; sw[o+1-k]=255-w; } } for(let i=0;i<m.idx.length;i++) ix[b+i]=m.idx[i]+a; a+=m.n; b+=m.idx.length; });
    const ring=!names.some(x=>/spiky|pony|messy/.test(x)), hat=names.some(x=>/^(witch|ranger|cap)$/.test(x)); for(let i=0;i<n;i++){ const q=pal[i]; mk[i]=q===P.HAIR||q===P.HAIR_T||q===P.HAIR_L?(ring?2:6):q===P.SKIN?1:q===P.METAL||q===P.TRIM?3:q===P.GLOW?4:q===P.FUR||q===P.FUR_L?5:0;
      if(hat&&(mk[i]===2||mk[i]===6)&&p[i*3+1]>1.84){ const x=p[i*3],y=p[i*3+1]-1.757,z=p[i*3+2]+.012,k=Math.min(1,.138/Math.hypot(x,y,z)); p[i*3]=x*k; p[i*3+1]=1.757+y*k; p[i*3+2]=z*k-.012; } } // hair is tucked under a hat
    return GEO[key]={n,pal,sh,si,p,kind:new THREE.BufferAttribute(mk,1),pos:new THREE.BufferAttribute(p,3),nor:new THREE.BufferAttribute(nr,3,true),sIdx:new THREE.BufferAttribute(si,4),sW:new THREE.BufferAttribute(sw,4,true),idx:new THREE.BufferAttribute(ix,1)};
  }
  function tailMod(tail,root){ // a tapered tube through the tail joints, one joint per ring
    const R=8, N=9, pts=[], v=new THREE.Vector3(); tail.forEach(j=>{ j.getWorldPosition(v); pts.push(root.worldToLocal(v.clone())); }); const last=pts[pts.length-1].clone().multiplyScalar(2).sub(pts[pts.length-2]); pts.push(last);
    const cv=new THREE.CatmullRomCurve3(pts), n=(N+1)*R+1, pos=new Int16Array(n*3), nor=new Int8Array(n*3), pal=new Uint8Array(n), sh=new Uint8Array(n), bi=new Uint8Array(n*2), wb=new Uint8Array(n), ix=[], X=new THREE.Vector3(1,0,0), a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3();
    for(let i=0;i<=N;i++){ const u=i/N; cv.getPointAt(u,c); cv.getTangentAt(u,a); b.crossVectors(a,X).normalize(); const r=.05-.012*u+(i===N?-.012:0), f=u*(pts.length-1), j=Math.min(4,Math.floor(f)), j2=Math.min(4,j+1);
      for(let k=0;k<R;k++){ const w=k/R*Math.PI*2, q=i*R+k, nx=Math.cos(w), nb=Math.sin(w), d=[nx,b.y*nb,b.z*nb]; pos.set([(c.x+d[0]*r)*8000,(c.y+d[1]*r)*8000,(c.z+d[2]*r)*8000],q*3); nor.set(d.map(z=>z*127),q*3); pal[q]=u>.8?P.FUR_L:(i%2?P.SHIRT_D:P.FUR); sh[q]=235; bi[q*2]=16+j; bi[q*2+1]=16+j2; wb[q]=Math.round((f-j)*(j2>j?255:0)*.9);
        if(i<N){ const k2=(k+1)%R; ix.push(q,i*R+k2,q+R, i*R+k2,(i+1)*R+k2,q+R); } } }
    const e=n-1; cv.getPointAt(1,c); cv.getTangentAt(1,a); c.addScaledVector(a,.03); pos.set([c.x*8000,c.y*8000,c.z*8000],e*3); nor.set([a.x*127,a.y*127,a.z*127],e*3); pal[e]=P.FUR_L; sh[e]=235; bi[e*2]=bi[e*2+1]=20; for(let k=0;k<R;k++) ix.push(N*R+k,N*R+(k+1)%R,e);
    return {n,pos,nor,pal,sh,bi,wb,idx:ix}; }

  /* ---------- faces ---------- */
  const WIN={h:{x:.115,y:1.6,s:.23},c:{x:.17,y:1.47,s:.34}}, FG={};
  function faceGeo(kind,head,py){ // the front of the head itself, lifted a hair's breadth, with a flat projection
    if(FG[head]) return FG[head]; const m=mod(head), W=WIN[kind], map={}, p=[],n=[],uv=[],ix=[]; const ok=i=>m.nor[i*3+2]>12&&m.pos[i*3+2]>0&&Math.abs(m.pos[i*3]/8000)<W.x*1.02&&m.pos[i*3+1]/8000>W.y-.002&&m.pos[i*3+1]/8000<W.y+W.s;
    for(let t=0;t<m.idx.length;t+=3){ const q=[m.idx[t],m.idx[t+1],m.idx[t+2]]; if(!q.every(ok)) continue; q.forEach(i=>{ if(map[i]==null){ map[i]=p.length/3; const x=m.pos[i*3]/8000,y=m.pos[i*3+1]/8000,z=m.pos[i*3+2]/8000,a=m.nor[i*3]/127,b=m.nor[i*3+1]/127,c=m.nor[i*3+2]/127; p.push(x+a*.0012,y+b*.0012-py,z+c*.0012); n.push(a,b,c); uv.push(.5+x/(W.x*2),(y-W.y)/W.s); } ix.push(map[i]); }); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ix); return FG[head]=g; }
  const FT={};
  function tex(key,draw){ if(FT[key]) return FT[key]; const c=document.createElement('canvas'); c.width=c.height=512; draw(c.getContext('2d')); const t=new THREE.CanvasTexture(c); t.anisotropy=4; return FT[key]=t; }
  const hex=c=>'#'+C(c).getHexString();
  function humanFace(o,m){ // m: open | shut | happy | mad | hurt | talk. Anime: big painted eyes low on the face, small mouth, almost no nose
    return tex(['h',o.eye,o.eye2,o.brow,o.skin,o.lash?1:0,o.age?1:0,m].join('|'),g=>{ const ey=292, ex=116, fem=o.lash, line=hex(mix(dk(o.brow,.35),0x1a0c16,.6)), H=fem?53:44, Wd=fem?47:46;
      g.lineCap='round'; g.lineJoin='round';
      [-1,1].forEach(s=>{ const cx=256+s*ex, X=v=>cx+s*v; // X(+) goes outward
        let r=g.createRadialGradient(256+s*150,376,4,256+s*150,376,46); r.addColorStop(0,'rgba(255,96,104,.42)'); r.addColorStop(1,'rgba(255,96,104,0)'); g.fillStyle=r; g.fillRect(256+s*150-50,326,100,100);
        if(fem||m==='happy'){ g.strokeStyle='rgba(214,60,70,.45)'; g.lineWidth=3; [-14,0,14].forEach(k=>{ g.beginPath(); g.moveTo(256+s*150+k+4,367); g.lineTo(256+s*150+k-4,382); g.stroke(); }); }
        const bd=m==='mad'?[22,-10]:m==='hurt'?[-18,12]:m==='happy'?[-10,-8]:[0,0], by=ey-H-30; g.fillStyle=hex(o.brow); const bw=fem?7:12; g.beginPath(); g.moveTo(X(-42),by+6+bd[0]); g.quadraticCurveTo(X(6),by-16+bd[0]*.4,X(56),by+4+bd[1]); g.quadraticCurveTo(X(6),by-16+bw+bd[0]*.4,X(-42),by+6+bw+bd[0]); g.closePath(); g.fill();
        if(m==='shut'||m==='happy'||m==='hurt'){ g.strokeStyle=line; g.lineWidth=11; const u=m==='happy'?-1:1, y0=ey+(u<0?16:10); if(m==='hurt'){ g.beginPath(); g.moveTo(X(-34),ey-20); g.lineTo(X(26),ey+4); g.lineTo(X(-34),ey+26); g.stroke(); return; } g.beginPath(); g.moveTo(X(-42),y0); g.quadraticCurveTo(cx,y0+u*38,X(46),y0-(u>0?4:0)); g.stroke(); if(fem){ g.lineWidth=6; g.beginPath(); g.moveTo(X(42),y0); g.lineTo(X(58),y0-u*10); g.stroke(); } return; }
        const low=m==='mad'?H*.62:H, eye=()=>{ g.beginPath(); g.moveTo(X(-Wd+6),ey+8); g.bezierCurveTo(X(-Wd+2),ey-low*(m==='mad'?.5:.95),X(-14),ey-low*(m==='mad'?.8:1.18),X(12),ey-low*1.12); g.bezierCurveTo(X(36),ey-low*1.04,X(Wd+4),ey-low*.5,X(Wd),ey-2); g.bezierCurveTo(X(Wd-4),ey+H*.66,X(20),ey+H*.86,X(-4),ey+H*.84); g.bezierCurveTo(X(-28),ey+H*.8,X(-Wd+8),ey+H*.5,X(-Wd+6),ey+8); g.closePath(); };
        eye(); g.fillStyle='#fffdf8'; g.fill(); g.save(); eye(); g.clip();
        const ix=X(-3), rx=fem?33:29, ry=H*.93; r=g.createLinearGradient(0,ey-ry,0,ey+ry); r.addColorStop(0,hex(dk(o.eye,.22))); r.addColorStop(.42,hex(dk(o.eye,.75))); r.addColorStop(.72,hex(o.eye)); r.addColorStop(1,hex(mix(o.eye2??o.eye,0xffffff,.35)));
        g.fillStyle=r; g.beginPath(); g.ellipse(ix,ey-3,rx,ry,0,0,7); g.fill(); g.strokeStyle=hex(dk(o.eye,.18)); g.lineWidth=5; g.stroke();
        g.fillStyle=hex(dk(o.eye,.1)); g.beginPath(); g.ellipse(ix,ey-6,rx*.42,ry*.46,0,0,7); g.fill();
        g.fillStyle='rgba(255,255,255,.34)'; g.beginPath(); g.ellipse(ix,ey+ry*.56,rx*.62,ry*.24,0,0,7); g.fill(); // light gathered in the lower iris
        g.fillStyle='rgba(40,16,48,.34)'; g.beginPath(); g.ellipse(cx,ey-H*1.02,70,H*.52,0,0,7); g.fill();
        g.fillStyle='#fff'; g.beginPath(); g.ellipse(ix-11,ey-H*.42,11.5,14.5,-.25,0,7); g.fill(); g.beginPath(); g.ellipse(ix+13,ey+H*.36,6,7,0,0,7); g.fill(); g.restore();
        // the upper lid: one heavy brush stroke with a wing
        g.fillStyle=line; g.beginPath(); const T=m==='mad'?low*.98:H*1.13; g.moveTo(X(-Wd+3),ey+6); g.bezierCurveTo(X(-Wd-2),ey-T*.86,X(-16),ey-T*1.1,X(12),ey-T*1.06); g.bezierCurveTo(X(40),ey-T*1.0,X(Wd+7),ey-T*.55,X(Wd+(fem?17:11)),ey-(fem?20:10)); g.lineTo(X(Wd+2),ey+4); g.bezierCurveTo(X(Wd-6),ey-T*.5,X(34),ey-T*.8,X(12),ey-T*.85); g.bezierCurveTo(X(-14),ey-T*.88,X(-Wd+12),ey-T*.62,X(-Wd+9),ey+4); g.closePath(); g.fill();
        if(fem){ g.strokeStyle=line; g.lineWidth=7; [[36,-.86,54,-1.12],[47,-.58,66,-.76]].forEach(([a,b,c,d])=>{ g.beginPath(); g.moveTo(X(a),ey+T*b); g.lineTo(X(c),ey+T*d); g.stroke(); }); }
        g.strokeStyle=line; g.globalAlpha=.75; g.lineWidth=5; g.beginPath(); g.moveTo(X(-10),ey+H*.87); g.quadraticCurveTo(X(22),ey+H*.92,X(Wd-5),ey+H*.34); g.stroke(); g.globalAlpha=.4; g.lineWidth=4; g.beginPath(); g.moveTo(X(-26),ey-T*1.12); g.quadraticCurveTo(X(12),ey-T*1.36,X(44),ey-T*.98); g.stroke(); g.globalAlpha=1; });
      const sk=hex(mix(o.skin,0xa03a30,.42)); g.fillStyle=sk; g.beginPath(); g.moveTo(259,352); g.quadraticCurveTo(268,368,254,372); g.quadraticCurveTo(258,364,259,352); g.fill();
      if(o.age){ g.strokeStyle='rgba(120,50,45,.35)'; g.lineWidth=4; [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(256+s*46,392); g.quadraticCurveTo(256+s*66,412,256+s*58,436); g.stroke(); g.beginPath(); g.moveTo(256+s*90,352); g.quadraticCurveTo(256+s*116,362,256+s*142,350); g.stroke(); }); }
      const my=424; g.strokeStyle='#5a1c22'; g.lineWidth=5.5;
      if(m==='oh'){ g.fillStyle='#7a1c2a'; g.beginPath(); g.ellipse(256,my+7,11,15,0,0,7); g.fill(); g.stroke(); } else if(m==='ee'){ g.fillStyle='#8a2230'; g.beginPath(); g.ellipse(256,my+3,24,9,0,0,7); g.fill(); g.save(); g.clip(); g.fillStyle='#fff'; g.fillRect(230,my-7,52,8); g.restore(); g.stroke(); }
      else if(m==='happy'||m==='talk'||m==='hurt'){ const w=m==='talk'?17:m==='hurt'?20:30, h=m==='happy'?40:m==='talk'?26:22; g.fillStyle='#8a2230'; g.beginPath(); if(m==='hurt') g.ellipse(256,my+4,w,h*.7,0,0,7); else { g.moveTo(256-w,my-7); g.quadraticCurveTo(256,my-1,256+w,my-7); g.quadraticCurveTo(256+w*.55,my+h*.85,256,my+h*.85); g.quadraticCurveTo(256-w*.55,my+h*.85,256-w,my-7); } g.fill(); g.save(); g.clip(); g.fillStyle='#ff8a90'; g.beginPath(); g.ellipse(256,my+h*.85,w*.7,h*.36,0,0,7); g.fill(); if(m==='happy'){ g.fillStyle='#fff'; g.fillRect(256-w,my-12,w*2,13); } g.restore(); g.stroke(); }
      else { g.beginPath(); if(m==='mad'){ g.moveTo(236,my+5); g.quadraticCurveTo(256,my-8,277,my+5); } else { g.moveTo(236,my-2); g.quadraticCurveTo(252,my+7,278,my-5); } g.stroke(); g.fillStyle='rgba(150,50,50,.28)'; g.beginPath(); g.ellipse(257,my+17,9,3,0,0,7); g.fill(); } }); }
  function catFace(o,m){ return tex(['c',o.eye,o.fur,m].join('|'),g=>{ const ey=196, ex=118; g.lineCap='round';
      [-1,1].forEach(s=>{ const cx=256+s*ex; if(m==='shut'||m==='happy'||m==='hurt'){ g.strokeStyle='#17120f'; g.lineWidth=11; g.beginPath(); const u=m==='happy'?-1:1; g.moveTo(cx-46,ey+4); g.quadraticCurveTo(cx,ey+u*26,cx+46,ey+4); g.stroke(); return; }
        g.fillStyle='#17120f'; g.beginPath(); g.ellipse(cx,ey,61,62,s*.12,0,7); g.fill(); const r=g.createLinearGradient(0,ey-44,0,ey+44); r.addColorStop(0,hex(dk(o.eye,.45))); r.addColorStop(.6,hex(o.eye)); r.addColorStop(1,hex(mix(o.eye,0xffffff,.55))); g.fillStyle=r; g.beginPath(); g.ellipse(cx,ey,53,54,s*.12,0,7); g.fill();
        g.fillStyle='#0b0808'; g.beginPath(); g.ellipse(cx,ey,m==='talk'?30:25,42,0,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(cx-17,ey-22,15,0,7); g.fill(); g.globalAlpha=.7; g.beginPath(); g.arc(cx+17,ey+22,8,0,7); g.fill(); g.globalAlpha=1;
        if(m==='mad'){ g.fillStyle=hex(o.fur); g.beginPath(); g.moveTo(cx-s*64,ey-10); g.lineTo(cx+s*64,ey-56); g.lineTo(cx-s*64,ey-70); g.fill(); g.strokeStyle='#17120f'; g.lineWidth=9; g.beginPath(); g.moveTo(cx-s*50,ey-12); g.lineTo(cx+s*46,ey-42); g.stroke(); } });
      g.strokeStyle='#2a1c18'; g.lineWidth=7; const y=346; g.beginPath(); g.moveTo(256,y-8); g.lineTo(256,y+8); g.stroke(); if(m==='talk'||m==='hurt'||m==='oh'||m==='ee'){ g.fillStyle='#7a2a30'; g.beginPath(); g.ellipse(256,y+(m==='ee'?20:26),m==='oh'?13:m==='ee'?25:20,m==='ee'?9:18,0,0,7); g.fill(); g.stroke(); } else { g.beginPath(); g.moveTo(256,y+8); g.quadraticCurveTo(238,y+28,218,y+14); g.moveTo(256,y+8); g.quadraticCurveTo(274,y+28,294,y+14); g.stroke(); }
      g.strokeStyle='rgba(245,240,230,.85)'; g.lineWidth=4; [-1,1].forEach(s=>[0,1,2].forEach(k=>{ g.beginPath(); g.moveTo(256+s*92,y-26+k*17); g.lineTo(256+s*196,y-48+k*30); g.stroke(); })); }); }

  /* ---------- who is made of what ---------- */
  const TOP={hoodie:'hoodie',flannel:'flannel',jacket:'jacket',cardigan:'cardigan',tee:'tee',vest:'vest',uniform:'uniform',apron:'apron'}, HAIRS=['spiky','short','side','messy','long','bob','pony','bun','slick'];
  function look(s){ const K=window.LM40.LOOK; if(s.look) return s.look; if(s.id&&K[s.id]) return K[s.id]; for(const k in K){ const t=typeof CHAR_SPECS!=='undefined'&&CHAR_SPECS[k]; if(t&&t.shirt===s.shirt&&t.skin===s.skin) return K[k]; } return null; }
  /* what each one wears on the road: hair and its tips, eyes, cloth, and the gear modelled in tools/cast.py */
  const GOLD=0xf0c050, STYLE={
    eilam:{hair:0x231c48,tip:0xff3f9c,eye:0x18b8d8,eye2:0x8affea,cape:0xff2f8c,shirt:0x2a2a5c,pants:0x2b2438,glow:0x5af2ff,gear:['scarf','tails','pauldron','bracer','greaves'],feet:'boot'},
    dan:{hair:0x5a2418,tip:0xd8642c,eye:0xc87820,eye2:0xffd070,cape:0x9a2036,capeD:0x3c1024,shirt:0xb0453a,glow:0xffa03a,gear:['ranger','halfcape','bracer','pouches']},
    nora:{hair:0xd85a20,tip:0xffb84a,eye:0x1fae78,eye2:0xb8ff9a,shirt:0x148a86,pants:0x2c3350,glow:0x5affd8,gear:['goggles','pauldron','tails','bracer','greaves','pouches']},
    miko:{hair:0x7a48d8,tip:0xff86d8,eye:0xe88a18,eye2:0xffe27a,cape:0x4a2aa8,capeD:0x24104e,shirt:0xf4ecff,pants:0x2e2250,glow:0xffe066,gear:['witch','cape','skirt','bracer','greaves'],feet:'boot'},
    andy:{hair:0x36508c,tip:0x86c4ff,eye:0x3a78d8,cape:0x2a5aa0,gear:['halfcape','bracer','pouches']},
    adi:{hair:0xf0a040,tip:0xffe08a,eye:0x3a9a4a,cape:0x2f7a52,gear:['elf','cape','bracer','greaves'],feet:'boot'},
    ariela:{hair:0xb82a5a,tip:0xff86a8,eye:0x9a3ad0,cape:0x7a2050,gear:['elf','halfcape','skirt','greaves'],feet:'boot'},
    chen:{hair:0xff86b0,tip:0xffd0e4,eye:0xd83a78,cape:0xff5a92,gear:['scarf','skirt','bracer']},
    shosh:{hair:0xa8582a,tip:0xe8a050,eye:0x7a5a20,cape:0xd9a03a,gear:['skirt','pouches']},
    rafi:{hair:0x2a7ab0,tip:0x8ae8ff,eye:0x1890c0,cape:0x1f6a9a,gear:['scarf','pauldron','bracer','greaves']},
    shirley:{hair:0x3f9a6a,tip:0xb8f0a0,eye:0x2a9a5a,cape:0x3a7a5a,gear:['elf','cape','skirt']},
    hanan:{cape:0x6a5230,gear:['ranger','cape','pouches','bracer']},
    piris:{hair:0xeae6f4,tip:0xc8b0f0,eye:0x8a5ad0,cape:0x7a4aa0,gear:['cape','skirt']},
    inspector:{cape:0x33405a,gear:['cape','pauldron','greaves']},
    pablo:{cape:0xc02838,capeD:0x5a1020,glow:0xffd050,gear:['cat_hat','cat_cape']},
    latifa:{cape:0x5a34b8,capeD:0x24124e,glow:0x9af0ff,gear:['cat_witch','cat_cape']} };
  const TINT=[0x3a5ab0,0xc83a5a,0x2f9a8a,0xe0903a,0x7a4ac8,0xe8e0f4,0x3f8a4a,0xe86aa0,0x2a2448,0xb05a28], CLOTH=[0x9a2a3a,0x24568a,0x2f7a5a,0x6a3a9a,0xb86a24,0x3a3f70], SETS=[['halfcape','bracer'],['scarf','pouches'],['ranger','pouches','greaves'],['cape','bracer'],['tails','bracer'],['elf','cape'],['pouches','greaves'],['elf','scarf','bracer']];
  function styleOf(s,L){ if(s.style) return s.style; if(s.id&&STYLE[s.id]) return STYLE[s.id]; for(const k in STYLE){ const t=typeof CHAR_SPECS!=='undefined'&&CHAR_SPECS[k]; if(t&&t.shirt===s.shirt&&(t.cat?t.fur===s.fur:t.skin===s.skin)) return STYLE[k]; }
    const h=Math.abs(Math.round((s.shirt||0)*13+(s.hair||0)*7+(s.pants||0)*3+(s.fur||0)))>>>0; if(s.cat) return {cape:CLOTH[h%6],gear:h%3===0?['cat_scarf']:[]};
    if(L.top==='uniform'||L.cap) return {cape:mix(s.shirt||0x444444,0x1a1c30,.55).getHex(),trim:0xd8dce8,glow:0xff4a5a,gear:L.cap?['pauldron','bracer','greaves']:['cape','pauldron']}; // the city's enforcers
    if(s.look&&!s.id) return {cape:mix(s.shirt||0x444444,0x1a1030,.5).getHex(),tip:mix(s.hair??0x2a1c14,s.accent??0xffffff,.45).getHex(),glow:s.accent,gear:['cape','bracer','greaves']}; // bosses keep their own colours
    let gear=SETS[h%SETS.length]; if(L.lash&&h%2) gear=gear.concat('skirt'); if(['spiky','pony','bun'].includes(L.hair)) gear=gear.filter(x=>x!=='ranger'); return {hair:mix(TINT[h%10],s.hair??0x2a1c14,.25).getHex(),tip:mix(TINT[h%10],0xffffff,.45).getHex(),eye:TINT[(h>>3)%10===5?0:(h>>3)%10],cape:CLOTH[(h>>2)%6],gear}; }
  const tag=(g,s)=>{ if(g&&s&&typeof CHAR_SPECS!=='undefined') for(const k in CHAR_SPECS) if(CHAR_SPECS[k]===s) g.userData.who=k; return g; };
  function build(spec){
    const s=spec||{}, g=tag(raw40(spec),spec), L=look(s)||{hair:'short',top:'jacket',feet:'shoe'}; if(!g||s.robot) return g; const cat=!!s.cat, p=g.userData.parts, F=g.userData.ffx, f=!cat&&L.lash?'_f':'', Y=styleOf(s,L), has=k=>window.LM50CAST[k];
    // the rig stays, its rigid pieces go
    const old=[]; g.traverse(o=>{ if((o.isMesh||o.isLine)&&o!==F.weapon) old.push(o); }); old.forEach(o=>{ if(o===p.pelvis) return; o.parent.remove(o); if(o.geometry) o.geometry.dispose(); });
    const pg=new THREE.Group(); pg.position.copy(p.pelvis.position); g.remove(p.pelvis); g.add(pg); p.pelvis=pg; if(!p.hair){ const h=new THREE.Group(); p.head.add(h); p.hairBone=h; }
    let names; if(cat) names=['cat_body','cat_head']; else { let top=TOP[L.top]||'jacket'; names=['legs_'+(L.feet||'shoe'),window.LM50CAST[top+f]?top+f:top]; if(!s.noHead){ names.push('head'+f); if(HAIRS.includes(L.hair)) names.push('hair_'+L.hair); if(s.beard) names.push('beard'); if(s.glasses) names.push('glasses'); if(L.cap) names.push('cap'); } if(L.bag) names.push('bag'); }
    if(Y.feet&&!cat) names[0]='legs_'+Y.feet; names.push(...Y.gear.filter(k=>has(k)&&!(s.noHead&&/witch|ranger|goggles|elf|hat/.test(k)))); if(names.includes('greaves')&&names[0]==='legs_shoe') names[0]='legs_boot';
    g.updateMatrixWorld(true);
    const G0=merged(names,cat&&p.tail?tailMod(p.tail,g):null);
    // palette
    const skin=mix(s.skin??0xf0c8a0,0xffd2b0,.3).getHex(), shirt=Y.shirt??s.shirt??0xff4fa3, pants=Y.pants??s.pants??0x3a3a44, hair=Y.hair??s.hair??0x2a1c14, acc=s.accent??0xffb36b, fur=s.fur??hair, pal=[];
    pal[P.SKIN]=C(skin); pal[P.SHIRT]=C(shirt); pal[P.PANTS]=C(pants); pal[P.HAIR]=C(hair); pal[P.ACCENT]=C(acc); pal[P.TEE]=C(L.tee??mix(shirt,0xffffff,.6)); pal[P.SHOE]=mix(shirt,0xffffff,.0).lerp(C(0x2a2730),.55); pal[P.SOLE]=C(0xf2efe8); pal[P.LEATHER]=C(0x5a3a26); pal[P.METAL]=C(0xd8b25a); pal[P.SHIRT_D]=cat?dk(fur,.62):dk(shirt,.72); pal[P.HAIR_L]=mix(hair,0xffe0c0,.16); pal[P.GLOVE]=C(L.gloves??0x231f2b); pal[P.DARK]=C(0x1c1a20); pal[P.WHITE]=C(0xf4efe4); pal[P.FUR]=C(fur); pal[P.FUR_L]=mix(fur,0xfff4e4,.62); pal[P.NOSE]=C(0xf08a98); pal[P.PINK]=C(0xff4fa3); pal[P.CYAN]=C(0x45c8e8); pal[P.YELLOW]=C(0xf4c542); pal[P.PANTS_D]=dk(pants,.72); const cp=Y.cape??dk(shirt,.8).getHex(); pal[P.CAPE]=C(cp); pal[P.CAPE_D]=C(Y.capeD??mix(cp,0x140a28,.6)); pal[P.TRIM]=C(Y.trim??GOLD); pal[P.GLOW]=C(Y.glow??0x7af0ff); pal[P.HAIR_T]=C(Y.tip??mix(hair,0xffffff,.22)); if(Y.gear.includes('pauldron')) pal[P.METAL]=C(Y.trim?0x9aa2b8:0x8792b0);
    if(L.top==='tee'||L.top==='apron') pal[P.TEE]=C(shirt);
    const col=new Float32Array(G0.n*3); for(let i=0;i<G0.n;i++){ let q=G0.pal[i]; const y=G0.p[i*3+1]; if(L.gloves&&q===P.SKIN&&(G0.si[i*4]===4||G0.si[i*4]===7)&&y>.835) q=P.GLOVE; const c=pal[q], h=G0.sh[i]/255; col[i*3]=c.r*(h*.86+.14); col[i*3+1]=c.g*h; col[i*3+2]=c.b*(h*.94+.06); }
    if(L.splat) for(let i=0;i<G0.n;i++){ const q=G0.pal[i]; if(q!==P.SHIRT&&q!==P.PANTS) continue; const x=G0.p[i*3]*27,y=G0.p[i*3+1]*27,z=G0.p[i*3+2]*27, k=Math.sin(x+1.7*Math.sin(y*.7))*Math.sin(y*1.13+z)*Math.sin(z*.9-x*.6); if(k>.52||k<-.6){ const c=pal[k>.7?P.CYAN:k>0?P.PINK:P.YELLOW], h=G0.sh[i]/255; col[i*3]=c.r*h; col[i*3+1]=c.g*h; col[i*3+2]=c.b*h; } } // Uri's clothes never quite came clean
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',G0.pos); geo.setAttribute('normal',G0.nor); geo.setAttribute('color',new THREE.BufferAttribute(col,3)); geo.setAttribute('kind',G0.kind); geo.setAttribute('skinIndex',G0.sIdx); geo.setAttribute('skinWeight',G0.sW); geo.setIndex(G0.idx); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.6); geo.boundingBox=new THREE.Box3(new THREE.Vector3(-.35,0,-.3),new THREE.Vector3(.35,cat?1.87:s.noHead?1.95:1.93,.3));
    const bones=BONES.map(k=>k==='hair'?(p.hair||p.hairBone):p[k]); if(cat&&p.tail) bones.push(...p.tail); if(!cat||p.tail){ const c1=new THREE.Group(), c2=new THREE.Group(), c3=new THREE.Group(), y=cat?[1.30,1.04,.78]:[1.42,1.12,.82]; c1.position.set(0,y[0]-p.torso.position.y,-.1-p.torso.position.z); c2.position.set(0,y[1]-y[0],-.04); c3.position.set(0,y[2]-y[1],-.03); p.torso.add(c1); c1.add(c2); c2.add(c3); bones.push(c1,c2,c3); if(names.some(k=>/cape|scarf/.test(k))) p.cloth=[c1,c2,c3];
      if(!cat&&names.includes('tails')){ p.coat=[-1,1].map(sd=>{ const q=new THREE.Group(); q.position.set(sd*.06,.02,-.02); pg.add(q); bones.push(q); return q; }); } }
    const me=new THREE.SkinnedMesh(geo,MATS); me.name='body'; me.castShadow=true; me.receiveShadow=true; me.frustumCulled=true; me.raycast=()=>{}; g.add(me); g.updateMatrixWorld(true); me.bind(new THREE.Skeleton(bones)); p.torsoMesh=me; p.head.scale.setScalar(cat?1.3:1.27);
    const ink=new THREE.SkinnedMesh(geo,INK); ink.name='ink'; ink.raycast=()=>{}; ink.castShadow=false; g.add(ink); ink.bind(me.skeleton,me.bindMatrix); p.ink=ink;
    if(!s.noHead){ const hd=cat?'cat_head':'head'+f, py=p.head.position.y, o=cat?{eye:acc,fur}:{eye:Y.eye??L.eye??0x5a4030,eye2:Y.eye2,brow:mix(hair,0x2a1a24,.45).getHex(),skin,lash:!!L.lash,age:L.hair==='bald'||s.id==='piris'}, mk=m=>cat?catFace(o,m):humanFace(o,m);
      const face=new THREE.Mesh(faceGeo(cat?'c':'h',hd,py),faceMat(mk('open'))); face.renderOrder=2; face.raycast=()=>{}; p.head.add(face); F.face=face; F.faceOpen=mk('open'); F.faceShut=mk('shut'); F.mood=(m,ms)=>{ F.faceOpen=mk(m||'open'); face.material.map=F.faceOpen; clearTimeout(F._mt); if(ms) F._mt=setTimeout(()=>{ F.faceOpen=mk('open'); face.material.map=F.faceOpen; },ms); }; }
    if(s.small&&!cat) g.userData.battleHeight=2.05; g.userData.cast50=true; return g; }

  // the drawn line: the same body, a hair larger, seen from the inside
  const INK=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,skinning:true}); INK.onBeforeCompile=sh=>{ sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*.0062;'); sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.rgb=gl_FragColor.rgb*.3+vec3(.012,.004,.03);\n#include <dithering_fragment>'); }; INK.customProgramCacheKey=()=>'lm50ink';
  function faceMat(map){ const m=new THREE.MeshStandardMaterial({map,transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}); m.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.42;'); }; m.customProgramCacheKey=()=>'lm50face'; return m; } // eyes stay bright in the shade

  /* ---------- cloth: capes and scarves trail behind the motion and ride the wind ---------- */
  const v0=new THREE.Vector3(), v1=new THREE.Vector3(), cam=new THREE.Vector3(); let ct=0;
  function cloth(rigs,dt){ ct+=dt; if(!W3.camera) return; W3.camera.getWorldPosition(cam);
    rigs.forEach(g=>{ const p=g.userData.parts; if(!p||!g.visible||!g.parent) return; g.getWorldPosition(v0); if(p.ink) p.ink.visible=v0.distanceToSquared(cam)<(W3.mode==='combat'?1600:210); if(!p.cloth&&!p.coat) return;
      const c=g.userData.cl||(g.userData.cl={x:v0.x,y:v0.y,z:v0.z,f:0,s:0,vf:0,vs:0}); v1.set(v0.x-c.x,v0.y-c.y,v0.z-c.z).divideScalar(Math.max(dt,.004)); c.x=v0.x; c.y=v0.y; c.z=v0.z; if(v1.lengthSq()>900) v1.set(0,0,0);
      const a=g.rotation.y, fw=v1.x*Math.sin(a)+v1.z*Math.cos(a), sd=v1.x*Math.cos(a)-v1.z*Math.sin(a), wind=.09+.06*Math.sin(ct*1.1+g.id), tf=Math.max(-.02,Math.min(1.15,fw*.13+Math.max(0,-v1.y)*.12+wind)), ts=Math.max(-.6,Math.min(.6,sd*.09));
      c.vf+=((tf-c.f)*60-c.vf*9)*dt; c.vs+=((ts-c.s)*50-c.vs*8)*dt; c.f+=c.vf*dt; c.s+=c.vs*dt; const w=Math.sin(ct*(3.2+c.f*5)+g.id), amp=.03+c.f*.1, lean=p.torso.rotation.x, [a1,a2,a3]=p.cloth||[];
      if(p.coat){ // each half swings with its own leg, late, and flies up behind a run
        [[p.coat[0],p.legL,-1],[p.coat[1],p.legR,1]].forEach(([q,L,sd],i)=>{ const h=c['h'+i]||(c['h'+i]={x:0,v:0}), fl=Math.max(0,c.f-.12), t=L.rotation.x*(L.rotation.x<0?.62:.5)+fl*.42+Math.max(0,p.pelvis.rotation.x)*-.6, s=Math.min(dt,.033); h.v+=((t-h.x)*190-h.v*17)*s; h.x+=h.v*s; q.rotation.x=Math.max(-.9,Math.min(1.1,h.x))+Math.sin(ct*(4+c.f*7)+i*1.7)*(.012+fl*.07); q.rotation.z=sd*(.02+fl*.1)-c.s*.35; q.rotation.y=-sd*fl*.12; }); }
      if(!a1) return;
      a1.rotation.x=Math.max(-.04,c.f*.75-lean*.8); a2.rotation.x=Math.max(-.12,c.f*.3)+w*amp; a3.rotation.x=c.f*.18+Math.sin(ct*(3.2+c.f*5)+g.id-1.1)*amp*1.6; a1.rotation.z=c.s*.7; a2.rotation.z=c.s*.4+Math.sin(ct*1.7+g.id)*.03; a3.rotation.z=c.s*.3+Math.sin(ct*2.3+g.id)*.05; }); }

  function install(){
    if(window.__LM50C__) return; if(!(window.LM40&&window.LM46&&window.__LM46__&&window.LM50CAST)){ setTimeout(install,40); return; } window.__LM50C__=true; raw40=window.LM40.build;
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,skinning:true}); m.onBeforeCompile=sh=>{
      sh.vertexShader='attribute float kind;\nvarying float vKind;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvKind=kind;');
      sh.fragmentShader='varying float vKind;\n'+sh.fragmentShader
        .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(vKind>3.5&&vKind<4.5) totalEmissiveRadiance+=diffuseColor.rgb*.8;')
        .replace('#include <dithering_fragment>',`vec3 lmN=normalize(normal), lmV=normalize(vViewPosition); float lmRim=1.0-clamp(dot(lmN,lmV),0.0,1.0); vec3 lmBase=pow(max(diffuseColor.rgb,vec3(0.0)),vec3(.4545));
        gl_FragColor.rgb+=(lmBase*.42+vec3(.06,.07,.12))*smoothstep(.60,.68,lmRim)*smoothstep(-.1,.45,lmN.y+lmN.x*.35);
        vec3 lmH=normalize(lmV+vec3(0.0,1.15,.1)); float lmS=dot(lmN,lmH);
        if(vKind>1.5&&vKind<2.5){ float j=sin(atan(lmN.x,lmN.z)*22.0)*.012; gl_FragColor.rgb+=(lmBase*.42+.05)*smoothstep(.948,.955,lmS+j)*(1.0-smoothstep(.985,.99,lmS+j*1.6)); }
        else if(vKind>2.5&&vKind<3.5){ gl_FragColor.rgb+=(lmBase*.45+.08)*smoothstep(.95,.965,lmS)-gl_FragColor.rgb*.3*smoothstep(.25,.2,abs(lmS-.45)); }
        if(vKind>.5&&vKind<1.5){ float t=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)); vec3 hue=lmBase/max(lmBase.r,max(lmBase.g,lmBase.b)); gl_FragColor.rgb=mix(gl_FragColor.rgb,hue*min(t,.97),.62); } // skin keeps its colour in strong light
        #include <dithering_fragment>`); }; m.customProgramCacheKey=()=>'lm50anime'; MATS=m; window.LM40.MAT_SKIN=m;
    const safe=s=>{ try{ return build(s); }catch(e){ console.warn('[LM50 cast]',e); return raw40(s); } };
    window.LM40.build=safe; const wrap=window.buildChar; window.buildChar=function(s){ return s&&s.robot?wrap.apply(this,arguments):safe(s); };
    window.LM50={build:safe,cloth,STYLE,mod,merged,P,WIN};
    // whoever was built before this ran
    try{ if(W3.player&&W3.mode==='explore'&&!W3.player.userData.cast50){ const o=W3.player,n=window.buildChar(CHAR_SPECS.eilam); n.position.copy(o.position); n.rotation.copy(o.rotation); o.children.filter(c=>c.geometry&&c.geometry.type==='CircleGeometry').forEach(c=>n.add(c)); o.parent.add(n); o.parent.remove(o); W3.player=n; } }catch(e){}
  }
  const later=()=>setTimeout(()=>setTimeout(install,0),0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();

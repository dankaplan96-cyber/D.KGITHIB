/* 0.50 — the cast. Every person and cat is now one continuous skinned body (cloth folds, fingers,
   strands of hair, baked shading) instead of a dozen rigid pieces. The parts come from
   tools/cast.py; this file assembles them per character, colours them from the character's own
   palette and binds them to the joints of the 0.40 rig, so every walk cycle, battle pose and
   cutscene keeps working. Two draw calls per character instead of about nineteen. */
(function(){
  'use strict';
  const P={}; ['SKIN','SHIRT','PANTS','HAIR','ACCENT','TEE','SHOE','SOLE','LEATHER','METAL','SHIRT_D','HAIR_L','GLOVE','DARK','WHITE','FUR','FUR_L','NOSE','PINK','CYAN','YELLOW','PANTS_D'].forEach((k,i)=>P[k]=i);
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
    const p=new Float32Array(n*3), nr=new Int8Array(n*3), pal=new Uint8Array(n), sh=new Uint8Array(n), si=new Uint8Array(n*4), sw=new Uint8Array(n*4), ix=new (n>65535?Uint32Array:Uint16Array)(t); let a=0,b=0;
    ms.forEach(m=>{ for(let i=0;i<m.n*3;i++) p[a*3+i]=m.pos[i]/8000; nr.set(m.nor,a*3); pal.set(m.pal,a); sh.set(m.sh,a); for(let i=0;i<m.n;i++){ si[(a+i)*4]=m.bi[i*2]; si[(a+i)*4+1]=m.bi[i*2+1]; sw[(a+i)*4]=255-m.wb[i]; sw[(a+i)*4+1]=m.wb[i]; } for(let i=0;i<m.idx.length;i++) ix[b+i]=m.idx[i]+a; a+=m.n; b+=m.idx.length; });
    return GEO[key]={n,pal,sh,si,p,pos:new THREE.BufferAttribute(p,3),nor:new THREE.BufferAttribute(nr,3,true),sIdx:new THREE.BufferAttribute(si,4),sW:new THREE.BufferAttribute(sw,4,true),idx:new THREE.BufferAttribute(ix,1)};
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
  function humanFace(o,m){ // m: open | shut | happy | mad | hurt | talk
    return tex(['h',o.eye,o.brow,o.skin,o.lash?1:0,o.age?1:0,m].join('|'),g=>{ const ey=242, ex=112, line=hex(dk(o.brow,.4));
      g.lineCap='round'; g.lineJoin='round';
      [-1,1].forEach(s=>{ const cx=256+s*ex; g.save(); g.translate(cx,ey); g.scale(1.16,1.2); g.translate(-cx,-ey);
        // soft colour around the eye, and blush
        let r=g.createRadialGradient(cx,ey,6,cx,ey,66); r.addColorStop(0,'rgba(120,50,40,.30)'); r.addColorStop(1,'rgba(120,50,40,0)'); g.fillStyle=r; g.fillRect(cx-70,ey-66,140,132);
        r=g.createRadialGradient(256+s*150,342,4,256+s*150,342,50); r.addColorStop(0,'rgba(232,90,80,.30)'); r.addColorStop(1,'rgba(232,90,80,0)'); g.fillStyle=r; g.fillRect(256+s*150-52,290,104,104);
        // brow: a tapered stroke, thick at the nose
        const bd=m==='mad'?[16,-6]:m==='hurt'?[-14,8]:m==='happy'?[-4,-4]:[0,0]; g.fillStyle=hex(o.brow); g.beginPath(); g.moveTo(cx-s*44,ey-60+bd[0]); g.quadraticCurveTo(cx+s*6,ey-84+bd[0]*.4,cx+s*56,ey-56+bd[1]); g.quadraticCurveTo(cx+s*6,ey-70+bd[0]*.4,cx-s*42,ey-44+bd[0]); g.closePath(); g.fill();
        if(m==='shut'||m==='happy'||m==='hurt'){ g.strokeStyle=line; g.lineWidth=9; g.beginPath(); const up=m==='happy'?-1:1; g.moveTo(cx-44,ey+8*(up>0?0:1)); g.quadraticCurveTo(cx,ey+up*22,cx+44,ey+8*(up>0?0:1)); g.stroke(); if(o.lash){ g.lineWidth=5; g.beginPath(); g.moveTo(cx+s*42,ey+6); g.lineTo(cx+s*56,ey+1); g.stroke(); } g.restore(); return; }
        const top=m==='mad'?-26:-36, almond=()=>{ g.beginPath(); g.moveTo(cx-s*42,ey+10); g.bezierCurveTo(cx-s*34,ey+top,cx+s*22,ey+top-6,cx+s*46,ey-4); g.bezierCurveTo(cx+s*34,ey+30,cx-s*18,ey+34,cx-s*42,ey+10); g.closePath(); };
        almond(); g.fillStyle='#fffaf3'; g.fill(); g.save(); almond(); g.clip();
        const ix=cx-s*1; r=g.createLinearGradient(0,ey-30,0,ey+28); r.addColorStop(0,hex(dk(o.eye,.38))); r.addColorStop(.55,hex(o.eye)); r.addColorStop(1,hex(mix(o.eye,0xffffff,.42))); g.fillStyle=r; g.beginPath(); g.ellipse(ix,ey-1,25,29,0,0,7); g.fill();
        g.strokeStyle=hex(dk(o.eye,.3)); g.lineWidth=4; g.stroke(); g.fillStyle='#120b0c'; g.beginPath(); g.ellipse(ix,ey-1,11,14,0,0,7); g.fill();
        g.fillStyle='rgba(30,14,24,.42)'; g.fillRect(cx-60,ey-46,120,24); g.fillStyle='#fff'; g.beginPath(); g.ellipse(ix-9,ey-12,8,9,0,0,7); g.fill(); g.globalAlpha=.7; g.beginPath(); g.ellipse(ix+10,ey+12,4.5,4.5,0,0,7); g.fill(); g.restore();
        g.strokeStyle=line; g.lineWidth=o.lash?11:9; g.beginPath(); g.moveTo(cx-s*43,ey+9); g.bezierCurveTo(cx-s*34,ey+top,cx+s*22,ey+top-6,cx+s*48,ey-5); g.stroke();
        if(o.lash){ g.lineWidth=6; [[46,-5,62,-16],[38,-18,52,-32]].forEach(([a,b,c,d])=>{ g.beginPath(); g.moveTo(cx+s*a,ey+b); g.lineTo(cx+s*c,ey+d); g.stroke(); }); }
        g.strokeStyle='rgba(110,50,40,.45)'; g.lineWidth=3; g.beginPath(); g.moveTo(cx-s*30,ey-38); g.quadraticCurveTo(cx+s*8,ey-52,cx+s*44,ey-26); g.stroke(); g.globalAlpha=.6; g.beginPath(); g.moveTo(cx-24,ey+36); g.quadraticCurveTo(cx,ey+42,cx+26,ey+33); g.stroke(); g.globalAlpha=1; g.restore(); });
      if(o.age){ g.strokeStyle='rgba(90,45,35,.35)'; g.lineWidth=4; [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(256+s*58,352); g.quadraticCurveTo(256+s*84,384,256+s*74,420); g.stroke(); }); }
      // mouth
      const my=430, lip=hex(mix(o.skin,o.lash?0xc23a4a:0x9a3f34,o.lash?.75:.55)); g.strokeStyle='#5a221e'; g.lineWidth=6;
      if(m==='happy'||m==='talk'||m==='hurt'){ const h=m==='happy'?26:m==='talk'?20:14, w=m==='talk'?26:40; g.fillStyle='#6a1f24'; g.beginPath(); if(m==='hurt'){ g.ellipse(256,my+4,24,h,0,0,7); } else { g.moveTo(256-w,my-6); g.quadraticCurveTo(256,my+4,256+w,my-6); g.quadraticCurveTo(256,my+h*1.7,256-w,my-6); } g.fill(); g.stroke(); if(m==='happy'){ g.fillStyle='#fff'; g.beginPath(); g.moveTo(256-w+8,my-3); g.quadraticCurveTo(256,my+6,256+w-8,my-3); g.quadraticCurveTo(256,my+15,256-w+8,my-3); g.fill(); } }
      else { g.beginPath(); if(m==='mad'){ g.moveTo(224,my+6); g.quadraticCurveTo(256,my-8,288,my+6); } else { g.moveTo(222,my-3); g.quadraticCurveTo(250,my+9,290,my-7); } g.stroke(); g.strokeStyle=lip; g.globalAlpha=.65; g.lineWidth=8; g.beginPath(); g.moveTo(238,my+15); g.quadraticCurveTo(256,my+21,274,my+14); g.stroke(); g.globalAlpha=1; } }); }
  function catFace(o,m){ return tex(['c',o.eye,o.fur,m].join('|'),g=>{ const ey=196, ex=118; g.lineCap='round';
      [-1,1].forEach(s=>{ const cx=256+s*ex; if(m==='shut'||m==='happy'||m==='hurt'){ g.strokeStyle='#17120f'; g.lineWidth=11; g.beginPath(); const u=m==='happy'?-1:1; g.moveTo(cx-46,ey+4); g.quadraticCurveTo(cx,ey+u*26,cx+46,ey+4); g.stroke(); return; }
        g.fillStyle='#17120f'; g.beginPath(); g.ellipse(cx,ey,53,49,s*.12,0,7); g.fill(); const r=g.createLinearGradient(0,ey-44,0,ey+44); r.addColorStop(0,hex(dk(o.eye,.45))); r.addColorStop(.6,hex(o.eye)); r.addColorStop(1,hex(mix(o.eye,0xffffff,.55))); g.fillStyle=r; g.beginPath(); g.ellipse(cx,ey,45,41,s*.12,0,7); g.fill();
        g.fillStyle='#0b0808'; g.beginPath(); g.ellipse(cx,ey,m==='talk'?22:16,34,0,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(cx-16,ey-16,11,0,7); g.fill(); g.globalAlpha=.7; g.beginPath(); g.arc(cx+14,ey+16,6,0,7); g.fill(); g.globalAlpha=1;
        if(m==='mad'){ g.fillStyle=hex(o.fur); g.beginPath(); g.moveTo(cx-s*64,ey-10); g.lineTo(cx+s*64,ey-56); g.lineTo(cx-s*64,ey-70); g.fill(); g.strokeStyle='#17120f'; g.lineWidth=9; g.beginPath(); g.moveTo(cx-s*50,ey-12); g.lineTo(cx+s*46,ey-42); g.stroke(); } });
      g.strokeStyle='#2a1c18'; g.lineWidth=7; const y=346; g.beginPath(); g.moveTo(256,y-8); g.lineTo(256,y+8); g.stroke(); if(m==='talk'||m==='hurt'){ g.fillStyle='#7a2a30'; g.beginPath(); g.ellipse(256,y+26,20,18,0,0,7); g.fill(); g.stroke(); } else { g.beginPath(); g.moveTo(256,y+8); g.quadraticCurveTo(238,y+28,218,y+14); g.moveTo(256,y+8); g.quadraticCurveTo(274,y+28,294,y+14); g.stroke(); }
      g.strokeStyle='rgba(245,240,230,.85)'; g.lineWidth=4; [-1,1].forEach(s=>[0,1,2].forEach(k=>{ g.beginPath(); g.moveTo(256+s*92,y-26+k*17); g.lineTo(256+s*196,y-48+k*30); g.stroke(); })); }); }

  /* ---------- who is made of what ---------- */
  const TOP={hoodie:'hoodie',flannel:'flannel',jacket:'jacket',cardigan:'cardigan',tee:'tee',vest:'vest',uniform:'uniform',apron:'apron'}, HAIRS=['spiky','short','side','messy','long','bob','pony','bun','slick'];
  function look(s){ const K=window.LM40.LOOK; if(s.look) return s.look; if(s.id&&K[s.id]) return K[s.id]; for(const k in K){ const t=typeof CHAR_SPECS!=='undefined'&&CHAR_SPECS[k]; if(t&&t.shirt===s.shirt&&t.skin===s.skin) return K[k]; } return null; }
  function build(spec){
    const s=spec||{}, g=raw40(spec), L=look(s)||{hair:'short',top:'jacket',feet:'shoe'}; if(!g||s.robot) return g; const cat=!!s.cat, p=g.userData.parts, F=g.userData.ffx, f=!cat&&L.lash?'_f':'';
    // the rig stays, its rigid pieces go
    const old=[]; g.traverse(o=>{ if((o.isMesh||o.isLine)&&o!==F.weapon) old.push(o); }); old.forEach(o=>{ if(o===p.pelvis) return; o.parent.remove(o); if(o.geometry) o.geometry.dispose(); });
    const pg=new THREE.Group(); pg.position.copy(p.pelvis.position); g.remove(p.pelvis); g.add(pg); p.pelvis=pg; if(!p.hair){ const h=new THREE.Group(); p.head.add(h); p.hairBone=h; }
    let names; if(cat) names=['cat_body','cat_head']; else { let top=TOP[L.top]||'jacket'; names=['legs_'+(L.feet||'shoe'),window.LM50CAST[top+f]?top+f:top]; if(!s.noHead){ names.push('head'+f); if(HAIRS.includes(L.hair)) names.push('hair_'+L.hair); if(s.beard) names.push('beard'); if(s.glasses) names.push('glasses'); if(L.cap) names.push('cap'); } if(L.bag) names.push('bag'); }
    g.updateMatrixWorld(true);
    const G0=merged(names,cat&&p.tail?tailMod(p.tail,g):null);
    // palette
    const skin=s.skin??0xf0c8a0, shirt=s.shirt??0xff4fa3, pants=s.pants??0x3a3a44, hair=s.hair??0x2a1c14, acc=s.accent??0xffb36b, fur=s.fur??hair, pal=[];
    pal[P.SKIN]=C(skin); pal[P.SHIRT]=C(shirt); pal[P.PANTS]=C(pants); pal[P.HAIR]=C(hair); pal[P.ACCENT]=C(acc); pal[P.TEE]=C(L.tee??mix(shirt,0xffffff,.6)); pal[P.SHOE]=mix(shirt,0xffffff,.0).lerp(C(0x2a2730),.55); pal[P.SOLE]=C(0xf2efe8); pal[P.LEATHER]=C(0x5a3a26); pal[P.METAL]=C(0xd8b25a); pal[P.SHIRT_D]=cat?dk(fur,.62):dk(shirt,.72); pal[P.HAIR_L]=mix(hair,0xffe0c0,.16); pal[P.GLOVE]=C(L.gloves??0x231f2b); pal[P.DARK]=C(0x1c1a20); pal[P.WHITE]=C(0xf4efe4); pal[P.FUR]=C(fur); pal[P.FUR_L]=mix(fur,0xfff4e4,.62); pal[P.NOSE]=C(0xf08a98); pal[P.PINK]=C(0xff4fa3); pal[P.CYAN]=C(0x45c8e8); pal[P.YELLOW]=C(0xf4c542); pal[P.PANTS_D]=dk(pants,.72);
    if(L.top==='tee'||L.top==='apron') pal[P.TEE]=C(shirt);
    const col=new Float32Array(G0.n*3); for(let i=0;i<G0.n;i++){ let q=G0.pal[i]; const y=G0.p[i*3+1]; if(L.gloves&&q===P.SKIN&&(G0.si[i*4]===4||G0.si[i*4]===7)&&y>.835) q=P.GLOVE; const c=pal[q], h=G0.sh[i]/255; col[i*3]=c.r*(h*.86+.14); col[i*3+1]=c.g*h; col[i*3+2]=c.b*(h*.94+.06); }
    if(L.splat) for(let i=0;i<G0.n;i++){ const q=G0.pal[i]; if(q!==P.SHIRT&&q!==P.PANTS) continue; const x=G0.p[i*3]*27,y=G0.p[i*3+1]*27,z=G0.p[i*3+2]*27, k=Math.sin(x+1.7*Math.sin(y*.7))*Math.sin(y*1.13+z)*Math.sin(z*.9-x*.6); if(k>.52||k<-.6){ const c=pal[k>.7?P.CYAN:k>0?P.PINK:P.YELLOW], h=G0.sh[i]/255; col[i*3]=c.r*h; col[i*3+1]=c.g*h; col[i*3+2]=c.b*h; } } // Uri's clothes never quite came clean
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',G0.pos); geo.setAttribute('normal',G0.nor); geo.setAttribute('color',new THREE.BufferAttribute(col,3)); geo.setAttribute('skinIndex',G0.sIdx); geo.setAttribute('skinWeight',G0.sW); geo.setIndex(G0.idx); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.6); geo.boundingBox=new THREE.Box3(new THREE.Vector3(-.35,0,-.3),new THREE.Vector3(.35,cat?1.87:s.noHead?1.95:1.93,.3));
    const bones=BONES.map(k=>k==='hair'?(p.hair||p.hairBone):p[k]); if(cat&&p.tail) bones.push(...p.tail);
    const me=new THREE.SkinnedMesh(geo,MATS); me.name='body'; me.castShadow=true; me.receiveShadow=true; me.frustumCulled=true; me.raycast=()=>{}; g.add(me); g.updateMatrixWorld(true); me.bind(new THREE.Skeleton(bones)); p.torsoMesh=me; p.head.scale.setScalar(cat?1.04:1.13);
    if(!s.noHead){ const hd=cat?'cat_head':'head'+f, py=p.head.position.y, o=cat?{eye:acc,fur}:{eye:L.eye||0x5a4030,brow:mix(hair,0x2a1a14,.35).getHex(),skin,lash:!!L.lash,age:L.hair==='bald'||s.id==='piris'}, mk=m=>cat?catFace(o,m):humanFace(o,m);
      const face=new THREE.Mesh(faceGeo(cat?'c':'h',hd,py),new THREE.MeshStandardMaterial({map:mk('open'),transparent:true,roughness:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})); face.renderOrder=2; face.raycast=()=>{}; p.head.add(face); F.face=face; F.faceOpen=mk('open'); F.faceShut=mk('shut'); F.mood=(m,ms)=>{ F.faceOpen=mk(m||'open'); face.material.map=F.faceOpen; clearTimeout(F._mt); if(ms) F._mt=setTimeout(()=>{ F.faceOpen=mk('open'); face.material.map=F.faceOpen; },ms); }; }
    if(s.small&&!cat) g.userData.battleHeight=2.05; g.userData.cast50=true; return g; }

  function install(){
    if(window.__LM50C__) return; if(!(window.LM40&&window.LM46&&window.__LM46__&&window.LM50CAST)){ setTimeout(install,40); return; } window.__LM50C__=true; raw40=window.LM40.build;
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,skinning:true}); m.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','float lmRim=1.0-clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0);\ngl_FragColor.rgb+=(gl_FragColor.rgb*.55+vec3(.05,.06,.09))*smoothstep(.55,1.0,lmRim)*(.55+.45*normal.y);\n#include <dithering_fragment>'); }; m.customProgramCacheKey=()=>'lm50cast'; MATS=m; window.LM40.MAT_SKIN=m;
    const safe=s=>{ try{ return build(s); }catch(e){ console.warn('[LM50 cast]',e); return raw40(s); } };
    window.LM40.build=safe; const wrap=window.buildChar; window.buildChar=function(s){ return s&&s.robot?wrap.apply(this,arguments):safe(s); };
    window.LM50={build:safe,mod,merged,P,WIN};
    // whoever was built before this ran
    try{ if(W3.player&&W3.mode==='explore'&&!W3.player.userData.cast50){ const o=W3.player,n=window.buildChar(CHAR_SPECS.eilam); n.position.copy(o.position); n.rotation.copy(o.rotation); o.children.filter(c=>c.geometry&&c.geometry.type==='CircleGeometry').forEach(c=>n.add(c)); o.parent.add(n); o.parent.remove(o); W3.player=n; } }catch(e){}
  }
  const later=()=>setTimeout(()=>setTimeout(install,0),0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
